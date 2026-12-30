import {
  computed,
  Directive,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  Renderer2,
  untracked,
} from '@angular/core';
import { tooltipClasses as classes } from '@mezzanine-ui/core/tooltip';

/** 對齊 React Tooltip 的 `useId()`，給提示節點一個穩定且唯一的 id。 */
let tooltipIdSequence = 0;
import {
  computePosition,
  autoUpdate,
  flip,
  shift,
  offset,
  arrow as arrowMiddleware,
  type Placement,
} from '@floating-ui/dom';

const SVG_NS = 'http://www.w3.org/2000/svg';
const ARROW_WIDTH = 12;
const ARROW_HEIGHT = 6;
/**
 * Padding passed to floating-ui's `arrow` middleware when the tooltip
 * placement is `-start` or `-end`. Mirrors React's value —
 * `padding-horizontal-comfort` token (12px) — so the arrow never sits
 * exactly at the corner of the tooltip's edge-aligned side.
 */
const ARROW_EDGE_PADDING = 12;

const SIDE_TO_ROTATION: Record<string, number> = {
  top: 0,
  right: 90,
  bottom: 180,
  left: -90,
};

function toElement(
  value: HTMLElement | ElementRef<HTMLElement> | null | undefined,
): HTMLElement | null | undefined {
  return value instanceof ElementRef ? value.nativeElement : value;
}

/** Whether the browser would draw a focus ring, as it does for keyboard focus. */
function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    // Without the pseudo-class, keyboard users must still get the tooltip.
    return true;
  }
}

/**
 * 提示工具 directive，滑鼠 hover 時顯示浮動提示文字。
 *
 * 使用 `@floating-ui/dom` 進行定位，支援自動翻轉與偏移。
 * 預設渲染箭頭指示器。預設透過 portal（`document.body`）掛載，
 * 可透過 `tooltipDisablePortal` 改為在原位渲染。
 * `tooltipContainer` sets where it is mounted instead, and `tooltipAnchor` the element it is
 * placed against instead of the trigger.
 *
 * @example
 * ```html
 * import { MznTooltip } from '@mezzanine-ui/ng/tooltip';
 *
 * <button [mznTooltip]="'提示文字'" tooltipPlacement="top">Hover me</button>
 *
 * <span #price>NT$ 100</span>
 * <button mznTooltip="Tax included" [tooltipAnchor]="price">?</button>
 * ```
 */
@Directive({
  selector: '[mznTooltip]',
  standalone: true,
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
    '(focus)': 'onFocus()',
    '(blur)': 'onBlur()',
    '[attr.aria-describedby]': 'describedBy()',
  },
})
export class MznTooltip implements OnInit {
  private readonly elRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly renderer = inject(Renderer2);

  private tooltipEl: HTMLDivElement | null = null;
  private arrowEl: HTMLDivElement | null = null;
  private cleanupAutoUpdate: (() => void) | null = null;
  private leaveTimer: ReturnType<typeof setTimeout> | null = null;

  /**
   * The element the tooltip is placed against, as React's `anchor`. Without it
   * the tooltip follows its trigger. Hovering and focusing the trigger still
   * open it.
   */
  readonly tooltipAnchor = input<
    HTMLElement | ElementRef<HTMLElement> | null | undefined
  >();

  /**
   * 是否顯示箭頭。
   * @default true
   */
  readonly tooltipArrow = input(true);

  /**
   * The element the tooltip is portalled into, as React's `container`. Without
   * it that is `document.body`. Has no effect with `tooltipDisablePortal`.
   */
  readonly tooltipContainer = input<
    HTMLElement | ElementRef<HTMLElement> | null | undefined
  >();

  /**
   * Whether the tooltip ignores the pointer. When `true` it takes no pointer
   * events: a click on the spot it covers reaches the control underneath, and
   * hovering it no longer keeps it open, so it closes once the pointer leaves
   * the trigger. Mirrors React `Tooltip.disableInteractive`.
   * @default false
   */
  readonly tooltipDisableInteractive = input(false);

  /**
   * 是否禁用 Portal。若為 `true`，tooltip 將渲染在原位（不掛載至 `document.body`）。
   * 若為 `false`，tooltip 透過 portal 掛載至 `document.body`。
   * @default false
   */
  readonly tooltipDisablePortal = input(false);

  /**
   * 滑鼠離開後的延遲關閉時間（毫秒）。
   * @default 100
   */
  readonly tooltipMouseLeaveDelay = input(100);

  /**
   * 提示文字內容。空字串或 undefined 時不顯示。
   */
  readonly mznTooltip = input<string>();

  /**
   * 主軸偏移距離（px）。對齊 React `Tooltip.offsetMainAxis` 預設 —
   * `gap-base` token (8px)。
   * @default 8
   */
  readonly tooltipOffset = input(8);

  /**
   * 強制開啟（受控模式）。
   */
  readonly tooltipOpen = input<boolean>();

  /**
   * 定位方向。
   * @default 'top'
   */
  readonly tooltipPlacement = input<Placement>('top');

  /**
   * Emits the placement the tooltip ends up with, each time it opens and
   * whenever it changes while open, e.g. when it flips to stay in view.
   */
  readonly tooltipPlacementChange = output<Placement>();

  private lastPlacement: Placement | null = null;

  private readonly isHovered = signal(false);
  /** 鍵盤 focus 與 hover 並列為開啟來源。 */
  private readonly isFocused = signal(false);
  /**
   * Escape 需要能在不移動指標與焦點的情況下關閉提示（WCAG 1.4.13）；
   * 重新 hover／focus 時解除。
   */
  private readonly isDismissed = signal(false);
  private readonly tooltipId = `mzn-tooltip-${(tooltipIdSequence += 1)}`;

  /** 提示開啟時指向提示節點，讓輔助科技唸得到內容。 */
  protected readonly describedBy = computed((): string | null =>
    this.isVisible() ? this.tooltipId : null,
  );

  private readonly isVisible = computed((): boolean => {
    const controlledOpen = this.tooltipOpen();

    if (controlledOpen !== undefined) {
      return controlledOpen;
    }

    if (this.isDismissed()) {
      return false;
    }

    return Boolean(this.mznTooltip()) && (this.isHovered() || this.isFocused());
  });

  constructor() {
    // Reactively update tooltip text when mznTooltip input changes (e.g. during drag)
    effect(() => {
      const title = this.mznTooltip();

      if (this.tooltipEl && this.tooltipEl.style.display !== 'none') {
        this.updateTooltipText(title ?? '');

        // Without text there is nothing to show, even while still hovered.
        if (!title) untracked(() => this.hideTooltip());
      }
    });

    // Move an open tooltip along with its anchor and container.
    effect(() => {
      this.tooltipAnchor();
      this.tooltipContainer();

      untracked(() => {
        if (!this.cleanupAutoUpdate) return;

        this.mountTooltipElement();
        this.startPositioning();
      });
    });

    // Keep the modifier in step with the input while the element exists, so
    // the styling never disagrees with the hover behaviour, which reads the
    // input live.
    effect(() => {
      const disableInteractive = this.tooltipDisableInteractive();

      this.tooltipEl?.classList.toggle(
        classes.disableInteractive,
        disableInteractive,
      );
    });
  }

  ngOnInit(): void {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      // 只關掉 hover/focus 驅動的提示；受控的 `tooltipOpen` 交給消費端。
      if (this.tooltipOpen() !== undefined) return;
      if (!this.isHovered() && !this.isFocused()) return;

      event.preventDefault();
      this.isDismissed.set(true);
      this.hideTooltip();
    };

    document.addEventListener('keydown', onKeyDown);

    this.destroyRef.onDestroy(() => {
      document.removeEventListener('keydown', onKeyDown);
      if (this.leaveTimer) clearTimeout(this.leaveTimer);
      this.stopPositioning();
      this.removeTooltipElement();
    });
  }

  protected onMouseEnter(): void {
    if (this.leaveTimer) {
      clearTimeout(this.leaveTimer);
      this.leaveTimer = null;
    }

    this.isDismissed.set(false);
    this.isHovered.set(true);
    this.showTooltip();
  }

  protected onMouseLeave(): void {
    if (this.leaveTimer) {
      clearTimeout(this.leaveTimer);
    }

    this.leaveTimer = setTimeout(() => {
      this.isHovered.set(false);
      this.hideTooltip();
    }, this.tooltipMouseLeaveDelay());
  }

  protected onFocus(): void {
    // A mouse click focuses the trigger too; opening then would leave the
    // tooltip up after the pointer has left, until the trigger loses focus.
    if (!isFocusVisible(this.elRef.nativeElement)) return;

    if (this.leaveTimer) {
      clearTimeout(this.leaveTimer);
      this.leaveTimer = null;
    }

    this.isDismissed.set(false);
    this.isFocused.set(true);
    this.showTooltip();
  }

  protected onBlur(): void {
    this.isFocused.set(false);
    this.hideTooltip();
  }

  private updateTooltipText(text: string): void {
    if (!this.tooltipEl) return;

    this.tooltipEl.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent = text;
      }
    });
  }

  private showTooltip(): void {
    const title = this.mznTooltip();

    if (!title) {
      return;
    }

    if (!this.tooltipEl) {
      this.createTooltipElement();
    }

    const tooltipEl = this.tooltipEl;

    // `createTooltipElement` always assigns it; this only narrows the type.
    if (!tooltipEl) return;

    tooltipEl.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent = title;
      }
    });

    // If there's no text node yet, insert one before the arrow
    if (
      !Array.from(tooltipEl.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE,
      )
    ) {
      tooltipEl.insertBefore(
        document.createTextNode(title),
        tooltipEl.firstChild,
      );
    }

    tooltipEl.style.display = '';
    this.mountTooltipElement();
    this.startPositioning();
  }

  private hideTooltip(): void {
    // hover 與 focus 是兩個獨立來源，其中一個還在（或 `tooltipOpen` 受控為
    // true）就不能關；`isVisible()` 已經把三者收攏。
    if (this.isVisible()) {
      return;
    }

    this.stopPositioning();

    if (this.tooltipEl) {
      this.tooltipEl.style.display = 'none';
    }
  }

  private stopPositioning(): void {
    this.cleanupAutoUpdate?.();
    this.cleanupAutoUpdate = null;
    this.lastPlacement = null;
  }

  private createTooltipElement(): void {
    this.tooltipEl = this.renderer.createElement('div') as HTMLDivElement;
    this.tooltipEl.className = classes.host;
    this.tooltipEl.classList.toggle(
      classes.disableInteractive,
      this.tooltipDisableInteractive(),
    );
    this.tooltipEl.setAttribute('role', 'tooltip');
    this.tooltipEl.id = this.tooltipId;
    this.tooltipEl.style.position = this.tooltipDisablePortal()
      ? 'absolute'
      : 'fixed';
    this.tooltipEl.style.top = '0';
    this.tooltipEl.style.left = '0';
    this.tooltipEl.style.display = 'none';

    this.tooltipEl.addEventListener('mouseenter', () => {
      // A non-interactive tooltip is not a place to rest the pointer:
      // entering it must not cancel the pending close.
      if (this.tooltipDisableInteractive()) return;

      if (this.leaveTimer) {
        clearTimeout(this.leaveTimer);
        this.leaveTimer = null;
      }
    });

    this.tooltipEl.addEventListener('mouseleave', () => {
      this.onMouseLeave();
    });

    if (this.tooltipArrow()) {
      this.arrowEl = this.renderer.createElement('div') as HTMLDivElement;
      this.arrowEl.className = classes.arrow;
      this.arrowEl.style.position = 'absolute';
      this.arrowEl.style.lineHeight = '0';

      const svg = document.createElementNS(SVG_NS, 'svg');

      svg.setAttribute('width', String(ARROW_WIDTH));
      svg.setAttribute('height', String(ARROW_HEIGHT));
      svg.setAttribute('viewBox', `0 0 ${ARROW_WIDTH} ${ARROW_HEIGHT}`);

      const path = document.createElementNS(SVG_NS, 'path');

      path.setAttribute('d', 'M0 0L6 6L12 0');
      path.setAttribute('fill', 'currentColor');
      svg.appendChild(path);
      this.arrowEl.appendChild(svg);
      this.tooltipEl.appendChild(this.arrowEl);
    }
  }

  private mountTooltipElement(): void {
    const { tooltipEl } = this;

    if (!tooltipEl) return;

    const parent = this.tooltipDisablePortal()
      ? this.elRef.nativeElement
      : (toElement(this.tooltipContainer()) ?? document.body);

    if (tooltipEl.parentNode !== parent) parent.appendChild(tooltipEl);
  }

  private removeTooltipElement(): void {
    if (this.tooltipEl?.parentNode) {
      this.tooltipEl.parentNode.removeChild(this.tooltipEl);
      this.tooltipEl = null;
      this.arrowEl = null;
    }
  }

  private startPositioning(): void {
    if (this.cleanupAutoUpdate) {
      this.cleanupAutoUpdate();
    }

    const floating = this.tooltipEl;

    if (!floating) return;

    const reference =
      toElement(this.tooltipAnchor()) ?? this.elRef.nativeElement;
    const arrowElement = this.arrowEl;
    const placementVal = this.tooltipPlacement();
    const offsetVal = this.tooltipOffset();
    const isPlacementAtEdge =
      placementVal.endsWith('-start') || placementVal.endsWith('-end');
    // The tooltip element's `style.position` is set in
    // `createTooltipElement` based on `tooltipDisablePortal` — portal
    // mode uses `fixed` (viewport-relative), inline mode uses
    // `absolute` (offsetParent-relative). `computePosition` must be
    // told the matching strategy, otherwise the returned `{x, y}` is
    // computed against the wrong coordinate space and the tooltip
    // drifts (most visibly: it doesn't follow the anchor when an
    // overflow ancestor scrolls, because the absolute-strategy
    // coordinates include scroll offset but a `position: fixed`
    // element ignores it).
    const strategyVal = this.tooltipDisablePortal() ? 'absolute' : 'fixed';

    // Mirror React `Tooltip.tsx` middleware composition:
    //   - Base: `offset(mainAxis: gap-base)`.
    //   - `flip({ crossAxis: 'alignment', fallbackAxisSideDirection: 'end' })`
    //     keeps the `-start` / `-end` alignment when flipping sides.
    //   - `shift` and `flip` conflict, so edge placements
    //     (`-start` / `-end`) run `[offset, flip, shift]`;
    //     centered placements run `[offset, shift, flip]`
    //     (https://floating-ui.com/docs/flip#combining-with-shift).
    //   - Arrow middleware gets `padding: 12` for edge placements so
    //     the arrow never sits at the very corner (mirrors React's
    //     `padding-horizontal-comfort` token).
    const offsetMw = offset(offsetVal);
    const flipMw = flip({
      crossAxis: 'alignment',
      fallbackAxisSideDirection: 'end',
    });
    const shiftMw = shift();
    const middlewares = isPlacementAtEdge
      ? [offsetMw, flipMw, shiftMw]
      : [offsetMw, shiftMw, flipMw];

    if (arrowElement) {
      middlewares.push(
        arrowMiddleware({
          element: arrowElement,
          padding: isPlacementAtEdge ? ARROW_EDGE_PADDING : 0,
        }),
      );
    }

    this.cleanupAutoUpdate = autoUpdate(reference, floating, () => {
      // Sync tooltip text on every frame (handles out-of-zone signal updates during drag)
      const currentTitle = this.mznTooltip();

      if (currentTitle) {
        this.updateTooltipText(currentTitle);
      }

      void computePosition(reference, floating, {
        placement: placementVal,
        strategy: strategyVal,
        middleware: middlewares,
      }).then(({ x, y, placement, middlewareData }) => {
        // The tooltip may have closed in the meantime.
        if (this.cleanupAutoUpdate && placement !== this.lastPlacement) {
          this.lastPlacement = placement;
          this.tooltipPlacementChange.emit(placement);
        }

        Object.assign(floating.style, {
          left: `${x}px`,
          top: `${y}px`,
        });

        if (arrowElement && middlewareData['arrow']) {
          const { x: arrowX, y: arrowY } = middlewareData['arrow'];
          const side = placement.split('-')[0];
          const rotation = SIDE_TO_ROTATION[side] ?? 0;

          // Reset all sides, then set the correct ones
          Object.assign(arrowElement.style, {
            left: '',
            right: '',
            top: '',
            bottom: '',
          });

          // Position arrow at the opposite edge of the tooltip
          const staticSide: Record<string, string> = {
            top: 'bottom',
            right: 'left',
            bottom: 'top',
            left: 'right',
          };

          Object.assign(arrowElement.style, {
            left: arrowX != null ? `${arrowX}px` : '',
            top: arrowY != null ? `${arrowY}px` : '',
            [staticSide[side]]: `-${ARROW_HEIGHT}px`,
            transform: `rotate(${rotation}deg)`,
          });
        }
      });
    });
  }
}
