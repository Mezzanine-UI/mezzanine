import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  NgZone,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import clsx from 'clsx';
import { layoutClasses } from '@mezzanine-ui/core/layout';
import { MznScrollbar } from '@mezzanine-ui/ng/scrollbar';

const DEFAULT_MIN_PANEL_WIDTH = 240;
const CONTENT_WRAPPER_MIN_WIDTH = 480;
const ARROW_KEY_STEP = 10;

/**
 * 佈局左側可調整寬度面板。
 *
 * 包含可拖曳的分隔線（divider），使用者可透過滑鼠拖曳調整面板寬度。
 * 面板寬度會限制在 `minWidth`（預設 240px）與 `maxWidth` 之間，上限另會留給
 * 主要區域至少 480px。
 *
 * Put it on an `<aside>`, the element React renders: the host is the landmark
 * that carries the panel's fixed `aria-label`. While closed the host has no
 * class and is `display: none`, so it takes no space.
 *
 * @example
 * ```html
 * import { MznLayout, MznLayoutMain, MznLayoutLeftPanel } from '@mezzanine-ui/ng/layout';
 *
 * <div mznLayout>
 *   <aside mznLayoutLeftPanel [open]="true" [defaultWidth]="320" (widthChange)="onWidthChange($event)">
 *     <p>Side panel content</p>
 *   </aside>
 *   <div mznLayoutMain>Main Content</div>
 * </div>
 * ```
 *
 * @see MznLayout
 * @see MznLayoutRightPanel
 */
@Component({
  selector: '[mznLayoutLeftPanel]',
  standalone: true,
  imports: [MznScrollbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[style.display]': 'open() ? null : "none"',
    '[attr.aria-label]': 'open() ? "Left panel" : null',
    '[style.inline-size.px]': 'open() ? clampedWidth() : null',
    '[attr.defaultWidth]': 'null',
    '[attr.maxWidth]': 'null',
    '[attr.minWidth]': 'null',
    '[attr.open]': 'null',
    '[attr.scrollbarDisabled]': 'null',
    '[attr.scrollbarMaxHeight]': 'null',
    '[attr.scrollbarMaxWidth]': 'null',
  },
  template: `
    @if (open()) {
      <div [class]="sidePanelContentClass">
        <div
          mznScrollbar
          [disabled]="scrollbarDisabled()"
          [maxHeight]="scrollbarMaxHeight()"
          [maxWidth]="scrollbarMaxWidth()"
        >
          <ng-content />
        </div>
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        [attr.aria-valuemax]="resolvedMaxWidth() ?? null"
        [attr.aria-valuemin]="resolvedMinWidth()"
        [attr.aria-valuenow]="clampedWidth()"
        aria-label="Resize left panel"
        [tabIndex]="0"
        [class]="dividerClasses()"
        (mousedown)="onDividerMouseDown($event)"
        (keydown)="onDividerKeyDown($event)"
      ></div>
    }
  `,
})
export class MznLayoutLeftPanel implements OnInit {
  private readonly document = inject(DOCUMENT);
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Initial width (in px) of the panel, read once on init.
   * Clamped to `minWidth` / `maxWidth`.
   * @default 320
   */
  readonly defaultWidth = input(320);

  /**
   * Largest width (in px) the panel can be resized to, by dragging or with the
   * arrow keys. Also announced as the divider's `aria-valuemax`. The panel never
   * grows past the space the main area can give up, whatever this is set to.
   */
  readonly maxWidth = input<number>();

  /**
   * Smallest width (in px) the panel can be resized to. Also announced as the
   * divider's `aria-valuemin`.
   * @default 240
   */
  readonly minWidth = input<number | undefined>(DEFAULT_MIN_PANEL_WIDTH);

  /**
   * 是否顯示面板。
   * @default false
   */
  readonly open = input(false);

  /**
   * 是否停用內建的捲軸元件，退回原生捲軸行為。
   * @default false
   */
  readonly scrollbarDisabled = input(false);

  /**
   * 捲軸容器最大高度。
   */
  readonly scrollbarMaxHeight = input<string>();

  /**
   * 捲軸容器最大寬度。
   */
  readonly scrollbarMaxWidth = input<string>();

  /** 寬度變更時發出的事件。 */
  readonly widthChange = output<number>();

  /** `minWidth` made usable: non-finite falls back to 240, negative to 0. */
  protected readonly resolvedMinWidth = computed((): number => {
    const value = this.minWidth();

    return value !== undefined && Number.isFinite(value)
      ? Math.max(0, value)
      : DEFAULT_MIN_PANEL_WIDTH;
  });

  /** `maxWidth` made usable: anything non-finite means no limit. */
  protected readonly resolvedMaxWidth = computed((): number | undefined => {
    const value = this.maxWidth();

    return value !== undefined && Number.isFinite(value) ? value : undefined;
  });

  /** The width as last set by the user, before the current limits apply. */
  private readonly width = signal(0);

  /**
   * The width actually rendered. Clamped on read, so new `minWidth` /
   * `maxWidth` values apply at once without interrupting a drag.
   */
  protected readonly clampedWidth = computed((): number =>
    this.clamp(this.width(), this.resolvedMaxWidth()),
  );

  protected readonly isDragging = signal(false);
  protected readonly sidePanelContentClass = layoutClasses.sidePanelContent;

  /** React renders nothing while closed, so the host then carries no class. */
  protected readonly hostClasses = computed((): string | null =>
    this.open()
      ? clsx(layoutClasses.sidePanel, layoutClasses.sidePanelLeft)
      : null,
  );

  protected readonly dividerClasses = computed((): string =>
    clsx(layoutClasses.divider, {
      [layoutClasses.dividerDragging]: this.isDragging(),
    }),
  );

  private cleanupListeners: (() => void) | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.removeDragListeners();
    });
  }

  ngOnInit(): void {
    this.width.set(this.clamp(this.defaultWidth(), this.resolvedMaxWidth()));
  }

  /** Clamps to `[minWidth, max]`; when the bounds cross, `max` wins, as in React. */
  private clamp(value: number, max: number | undefined): number {
    return Math.min(
      max ?? Number.POSITIVE_INFINITY,
      Math.max(this.resolvedMinWidth(), value),
    );
  }

  /**
   * Computes the maximum panel width using the same algorithm as React's
   * LayoutLeftPanel: current panel width + the slack the main content area
   * has above CONTENT_WRAPPER_MIN_WIDTH (480px). Falls back to viewport width
   * when no MznLayoutMain element is found in the document.
   */
  private computeMaxWidth(currentWidth: number): number {
    const mainEl = this.document.querySelector(
      `.${layoutClasses.main}`,
    ) as HTMLElement | null;
    const mainWidth =
      mainEl?.offsetWidth ?? this.document.documentElement.clientWidth;
    return Math.min(
      this.resolvedMaxWidth() ?? Number.POSITIVE_INFINITY,
      currentWidth + Math.max(0, mainWidth - CONTENT_WRAPPER_MIN_WIDTH),
    );
  }

  protected onDividerKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    event.preventDefault();

    const currentWidth = this.clampedWidth();
    const maxWidth = this.computeMaxWidth(currentWidth);
    const step = event.key === 'ArrowRight' ? ARROW_KEY_STEP : -ARROW_KEY_STEP;
    const newWidth = this.clamp(currentWidth + step, maxWidth);

    this.width.set(newWidth);
    this.widthChange.emit(newWidth);
  }

  protected onDividerMouseDown(event: MouseEvent): void {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = this.clampedWidth();
    const maxWidth = this.computeMaxWidth(startWidth);

    this.isDragging.set(true);

    this.ngZone.runOutsideAngular(() => {
      const onMouseMove = (moveEvent: MouseEvent): void => {
        const delta = moveEvent.clientX - startX;
        const newWidth = this.clamp(startWidth + delta, maxWidth);

        this.width.set(newWidth);
        this.widthChange.emit(newWidth);
      };

      const onMouseUp = (): void => {
        this.ngZone.run(() => {
          this.isDragging.set(false);
          this.widthChange.emit(this.clampedWidth());
        });
        this.removeDragListeners();
      };

      this.document.addEventListener('mousemove', onMouseMove);
      this.document.addEventListener('mouseup', onMouseUp);

      this.cleanupListeners = (): void => {
        this.document.removeEventListener('mousemove', onMouseMove);
        this.document.removeEventListener('mouseup', onMouseUp);
      };
    });
  }

  private removeDragListeners(): void {
    if (this.cleanupListeners) {
      this.cleanupListeners();
      this.cleanupListeners = null;
    }
  }
}
