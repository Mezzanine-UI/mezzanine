import {
  afterEveryRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  autoUpdate,
  computePosition,
  flip,
  hide,
  offset,
  arrow as arrowMiddleware,
  type Middleware,
  type Placement,
  type Strategy,
} from '@floating-ui/dom';
import { MznPortalRegistry } from '@mezzanine-ui/ng/portal';

/** Popper 支援的定位方向。 */
export type PopperPlacement = Placement;

/** Popper 定位策略。 */
export type PopperPositionStrategy = Strategy;

/** Popper 箭頭設定。 */
export interface PopperArrowOptions {
  /** 箭頭額外 CSS class。 */
  readonly className?: string;
  /** 是否顯示箭頭。 */
  readonly enabled: boolean;
  /** 箭頭內邊距（防止箭頭超出圓角）。 */
  readonly padding?: number;
}

/** Popper 位移設定。 */
export interface PopperOffsetOptions {
  /** 交叉軸偏移。 */
  readonly crossAxis?: number;
  /** 主軸偏移（anchor 到 floating 的距離）。 */
  readonly mainAxis?: number;
}

const ARROW_WIDTH = 12;
const ARROW_HEIGHT = 6;

/**
 * 根據 placement 的主方向決定箭頭的旋轉角度。
 * 對應 React 實作：top=0deg、right=90deg、bottom=180deg、left=-90deg。
 */
const SIDE_TO_ROTATION: Record<string, number> = {
  bottom: 180,
  left: -90,
  right: 90,
  top: 0,
};

/**
 * 根據 placement 的主方向決定箭頭需設置的靜態側邊偏移屬性。
 * 對應 React 實作中的 staticSide 計算。
 */
const SIDE_TO_STATIC: Record<string, { property: string; value: string }> = {
  bottom: { property: 'top', value: '-6px' },
  left: { property: 'right', value: '-8px' },
  right: { property: 'left', value: '-8px' },
  top: { property: 'bottom', value: '-6px' },
};

/**
 * 以 `@floating-ui/dom` 為基礎的浮動定位元件。
 *
 * 接收 `anchor` 參考元素，將投影內容定位於其周圍。
 * 支援自動翻轉、偏移、箭頭、以及 anchor 隱藏時自動隱藏。
 *
 * @example
 * ```html
 * import { MznPopper } from '@mezzanine-ui/ng/popper';
 *
 * <button #anchor>Toggle</button>
 * <div mznPopper [anchor]="anchor" [open]="isOpen" placement="bottom-start">
 *   <div>Popper content</div>
 * </div>
 * ```
 *
 * While closed the host is not in the document. The projected content stays alive and keeps
 * its state, and the host returns to its place on opening.
 * So do not make a popper the first node of an `@for` item: inserting an item before it makes
 * Angular throw `NotFoundError`. Write the trigger before the popper.
 *
 * @see MznPortal
 */
@Component({
  selector: '[mznPopper]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.position]': 'strategy()',
    '[style.top.px]': '0',
    '[style.left.px]': '0',
    '[style.transform]': 'floatingTransform()',
    '[style.will-change]': 'floatingWillChange()',
    '[style.display]': 'open() ? null : "none"',
    '[style.visibility]': 'referenceHidden() ? "hidden" : null',
    '[attr.data-popper-placement]': 'currentPlacement()',
    '[attr.anchor]': 'null',
    '[attr.arrowOptions]': 'null',
    '[attr.container]': 'null',
    '[attr.disableFlip]': 'null',
    '[attr.disablePortal]': 'null',
    '[attr.middleware]': 'null',
    '[attr.offsetOptions]': 'null',
    '[attr.open]': 'null',
    '[attr.placement]': 'null',
    '[attr.strategy]': 'null',
  },
  template: `
    @if (arrowOptions()?.enabled) {
      <svg
        #arrowEl
        [attr.class]="arrowOptions()?.className ?? null"
        viewBox="0 0 12 6"
        fill="none"
        [style]="arrowStyle()"
        [attr.width]="arrowWidth"
        [attr.height]="arrowHeight"
      >
        <path
          d="M6.70711 5.29289C6.31658 5.68342 5.68342 5.68342 5.29289 5.29289L0 0L12 6.05683e-07L6.70711 5.29289Z"
          fill="currentColor"
        />
      </svg>
    }
    <ng-content />
  `,
})
export class MznPopper {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElRef = inject(ElementRef<HTMLElement>);
  private readonly portalRegistry = inject(MznPortalRegistry);

  /** Marks the host's original place while it is closed or portalled. */
  private placeholder: Comment | null = null;

  /** Where the host is portalled to. */
  private portalTarget: HTMLElement | null = null;

  protected readonly arrowWidth = ARROW_WIDTH;
  protected readonly arrowHeight = ARROW_HEIGHT;

  private readonly arrowElRef = viewChild<ElementRef<HTMLElement>>('arrowEl');

  private cleanupAutoUpdate: (() => void) | null = null;

  /** Set once the popper is destroyed, to drop late position results. */
  private destroyed = false;

  /**
   * 參考（錨定）元素。可傳入 `HTMLElement`、`ElementRef` 或 `null`（未設定時不啟動定位）。
   * @default null
   */
  readonly anchor = input<HTMLElement | ElementRef<HTMLElement> | null>(null);

  /**
   * 箭頭設定。
   */
  readonly arrowOptions = input<PopperArrowOptions>();

  /**
   * Element to portal into when `disablePortal` is `false`, as React's
   * `container`. Without it the Mezzanine portal container
   * (`#mzn-portal-container`) is used.
   * @default null
   */
  readonly container = input<HTMLElement | ElementRef<HTMLElement> | null>(
    null,
  );

  /**
   * Whether the popper stays where it is declared instead of moving into a
   * portal container. React portals by default (`disablePortal = false`);
   * the Angular Popper keeps its existing in-place rendering by default, so
   * existing layouts do not change. Set `false` to portal like React — for
   * example when an ancestor's `overflow: hidden` would clip the popper.
   * @default true
   */
  readonly disablePortal = input(true);

  /**
   * 額外的 floating-ui middleware。
   */
  readonly middleware = input<ReadonlyArray<Middleware>>();

  /**
   * 偏移設定。
   */
  readonly offsetOptions = input<PopperOffsetOptions>();

  /**
   * Whether the popper is shown. While closed the host is not in the document.
   * @default false
   */
  readonly open = input(false);

  /**
   * 定位方向。
   * @default 'bottom'
   */
  readonly placement = input<PopperPlacement>('bottom');

  /**
   * CSS 定位策略。
   * @default 'absolute'
   */
  readonly strategy = input<PopperPositionStrategy>('absolute');

  /**
   * 是否停用 floating-ui `flip` middleware。關閉後 popper 始終維持使用者
   * 指定的 placement(例如 `top` 不會因為上方空間不足而翻到 `bottom`),
   * 對齊 React `<Popper>` 的行為 —— React 預設沒有套 flip。
   * @default false
   */
  readonly disableFlip = input(false);

  /**
   * 位置更新事件。
   */
  readonly positionUpdated = output<Placement>();

  // ─── Internal state ────────────────────────────────────────────

  readonly floatingX = signal(0);
  readonly floatingY = signal(0);
  readonly arrowX = signal<number | undefined>(undefined);
  readonly arrowY = signal<number | undefined>(undefined);
  readonly currentPlacement = signal<Placement>('bottom');
  readonly referenceHidden = signal(false);

  /** The position as floating-ui's `floatingStyles` writes it in React. */
  protected readonly floatingTransform = computed(
    (): string =>
      `translate(${this.roundByDpr(this.floatingX())}px, ${this.roundByDpr(this.floatingY())}px)`,
  );

  /** Read with the position, so it follows a move to another screen. */
  protected readonly floatingWillChange = computed((): string | null => {
    this.floatingTransform();

    return this.getDpr() >= 1.5 ? 'transform' : null;
  });

  /**
   * 箭頭完整 style 物件（對應 React getArrowStyles 計算結果）。
   * 包含定位、旋轉、尺寸及靜態側邊偏移。
   */
  protected readonly arrowStyle = computed((): Record<string, string> => {
    const side = this.currentPlacement().split('-')[0];
    const deg = SIDE_TO_ROTATION[side] ?? 0;
    const staticSide = SIDE_TO_STATIC[side];
    const arrowX = this.arrowX();
    const arrowY = this.arrowY();

    const style: Record<string, string> = {
      height: `${ARROW_HEIGHT}px`,
      position: 'absolute',
      transform: `rotate(${deg}deg)`,
      transformOrigin: 'center',
      width: `${ARROW_WIDTH}px`,
    };

    if (typeof arrowX === 'number') {
      style['left'] = `${arrowX}px`;
    }

    if (typeof arrowY === 'number') {
      style['top'] = `${arrowY}px`;
    }

    if (staticSide) {
      style[staticSide.property] = staticSide.value;
    }

    return style;
  });

  constructor() {
    effect(() => {
      const containerRaw = this.container();

      if (!this.open()) {
        this.detach();

        return;
      }

      if (this.disablePortal()) {
        this.restore();

        return;
      }

      const target =
        containerRaw instanceof ElementRef
          ? containerRaw.nativeElement
          : (containerRaw ?? this.portalRegistry.getContainer('default'));

      this.moveIntoPortal(target);
    });

    afterEveryRender({ write: () => this.followMovedView() });

    this.destroyRef.onDestroy(() => {
      // Only a closed or portalled host is ours to remove (it no longer sits
      // inside the view Angular tears down), together with the placeholder
      // left at its original place. A host in its original place is left to
      // Angular, which may keep it for a leave animation.
      if (!this.placeholder) return;

      this.placeholder.remove();
      this.placeholder = null;
      this.hostElRef.nativeElement.remove();
    });

    // Ensure host bindings update when open/position signals change
    effect(() => {
      this.open();
      this.floatingX();
      this.floatingY();
      this.referenceHidden();
      this.currentPlacement();
      this.cdr.markForCheck();
    });

    effect(() => {
      const isOpen = this.open();
      const anchorRaw = this.anchor();
      const placementVal = this.placement();
      const strategyVal = this.strategy();
      const offsetOpts = this.offsetOptions();
      const arrowOpts = this.arrowOptions();
      const extraMiddleware = this.middleware();

      // Read arrow element ref inside the effect to track it
      const arrowElRef = this.arrowElRef();

      this.cleanup();

      if (!isOpen || anchorRaw === null) {
        return;
      }

      const reference =
        anchorRaw instanceof ElementRef ? anchorRaw.nativeElement : anchorRaw;

      const floating = this.hostElRef.nativeElement;

      const middlewares: Middleware[] = [];

      if (offsetOpts) {
        middlewares.push(offset(offsetOpts));
      }

      if (!this.disableFlip()) {
        middlewares.push(flip());
      }

      if (arrowOpts?.enabled && arrowElRef) {
        middlewares.push(
          arrowMiddleware({
            element: arrowElRef.nativeElement,
            padding: arrowOpts.padding,
          }),
        );
      }

      middlewares.push(hide());

      if (extraMiddleware) {
        middlewares.push(...extraMiddleware);
      }

      this.cleanupAutoUpdate = autoUpdate(reference, floating, () => {
        void computePosition(reference, floating, {
          placement: placementVal,
          strategy: strategyVal,
          middleware: middlewares,
        }).then(({ x, y, placement: resolvedPlacement, middlewareData }) => {
          // The position resolves asynchronously; skip it once the popper is
          // destroyed so we never emit on a destroyed output (NG0953).
          if (this.destroyed) return;

          this.floatingX.set(x);
          this.floatingY.set(y);
          this.currentPlacement.set(resolvedPlacement);
          this.referenceHidden.set(
            middlewareData['hide']?.referenceHidden ?? false,
          );
          this.positionUpdated.emit(resolvedPlacement);

          if (middlewareData['arrow']) {
            this.arrowX.set(middlewareData['arrow'].x);
            this.arrowY.set(middlewareData['arrow'].y);
          }
        });
      });
    });

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.cleanup();
    });
  }

  /**
   * Takes the closed host out of the document, as React unmounts a closed
   * popper. The projected content stays alive, so it keeps its state.
   */
  private detach(): void {
    if (this.leavePlaceholder()) this.hostElRef.nativeElement.remove();
  }

  /**
   * Angular moves the host along with its view, e.g. when a `@for` reorders,
   * which puts it back into the document. Its original place is there now.
   */
  private followMovedView(): void {
    const { placeholder } = this;
    const host = this.hostElRef.nativeElement;
    const parent = this.open() ? this.portalTarget : null;

    if (!placeholder || !host.parentNode || host.parentNode === parent) return;

    host.parentNode.insertBefore(placeholder, host);

    if (parent) {
      parent.appendChild(host);
    } else {
      host.remove();
    }
  }

  private moveIntoPortal(target: HTMLElement): void {
    const host = this.hostElRef.nativeElement;

    this.portalTarget = target;

    if (this.leavePlaceholder() && host.parentNode !== target) {
      target.appendChild(host);
    }
  }

  /** @returns Whether the original place of the host is marked. */
  private leavePlaceholder(): boolean {
    if (this.placeholder) return true;

    const host = this.hostElRef.nativeElement;

    if (!host.parentNode) return false;

    this.placeholder = document.createComment('mzn-popper');
    host.parentNode.insertBefore(this.placeholder, host);

    return true;
  }

  private restore(): void {
    const { placeholder } = this;

    if (!placeholder) return;

    placeholder.parentNode?.insertBefore(
      this.hostElRef.nativeElement,
      placeholder,
    );
    placeholder.remove();
    this.placeholder = null;
  }

  private getDpr(): number {
    return (
      this.hostElRef.nativeElement.ownerDocument.defaultView
        ?.devicePixelRatio || 1
    );
  }

  /** Snaps to a device pixel, so a translated popper keeps sharp text. */
  private roundByDpr(value: number): number {
    const dpr = this.getDpr();

    return Math.round(value * dpr) / dpr;
  }

  private cleanup(): void {
    if (this.cleanupAutoUpdate) {
      this.cleanupAutoUpdate();
      this.cleanupAutoUpdate = null;
    }
  }
}
