import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  backdropClasses as classes,
  BackdropVariant,
} from '@mezzanine-ui/core/backdrop';
import { MOTION_DURATION, MOTION_EASING } from '@mezzanine-ui/system/motion';
import clsx from 'clsx';
import { MznPortal } from '@mezzanine-ui/ng/portal';
import { MznFade } from '@mezzanine-ui/ng/transition';
import { ScrollLockService } from '@mezzanine-ui/ng/services';

/**
 * 全螢幕遮罩元件，常用於 Modal / Drawer 等覆蓋式 UI。
 *
 * 支援深色/淺色變體，自動鎖定 body 捲軸，並透過 Portal 渲染至全域容器。
 * 點擊遮罩區域時觸發 `backdropClick` 事件，可選擇禁用關閉行為。
 * 關閉時只有遮罩層會卸載，投影的內容仍留在 DOM；需要卸載內容時請自行加上 `@if`。
 *
 * @example
 * ```html
 * import { MznBackdrop } from '@mezzanine-ui/ng/backdrop';
 *
 * <div mznBackdrop [open]="isOpen" (close)="onClose()">
 *   @if (isOpen) {
 *     <div>Modal content</div>
 *   }
 * </div>
 * ```
 *
 * @see MznPortal
 */
@Component({
  selector: '[mznBackdrop]',
  host: {
    // The host only marks the place in the caller's tree; the `.mzn-backdrop`
    // root owns the box. It holds that root when `disablePortal` is set, so it
    // cannot be `display: none`.
    '[style.display]': "'contents'",
    '[attr.className]': 'null',
    '[attr.container]': 'null',
    '[attr.open]': 'null',
    '[attr.variant]': 'null',
    '[attr.disableScrollLock]': 'null',
    '[attr.disableCloseOnBackdropClick]': 'null',
    '[attr.disablePortal]': 'null',
  },
  standalone: true,
  imports: [MznPortal, MznFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      mznPortal
      [container]="resolvedContainer()"
      [disablePortal]="disablePortal()"
    >
      <div
        [class]="hostClasses()"
        [style]="style()"
        role="presentation"
        [attr.aria-hidden]="!open()"
      >
        <div [class]="mainClass">
          @if (open() || !exited()) {
            <div
              mznFade
              [in]="open()"
              [class]="backdropClasses()"
              [duration]="fadeDuration"
              [easing]="fadeEasing"
              aria-hidden="true"
              (exited)="exited.set(true)"
              (enter)="exited.set(false)"
              (click)="onBackdropClick()"
            ></div>
          }
          <div [class]="contentClass">
            <ng-content />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class MznBackdrop {
  /** Whether the overlay's fade-out has finished, or it never opened. */
  protected readonly exited = signal(true);

  /** Same timing as React's `<Backdrop>`. */
  protected readonly fadeDuration = {
    enter: MOTION_DURATION.fast,
    exit: MOTION_DURATION.fast,
  };

  protected readonly fadeEasing = {
    enter: MOTION_EASING.standard,
    exit: MOTION_EASING.standard,
  };

  private readonly scrollLock = inject(ScrollLockService);

  /**
   * Class of the `.mzn-backdrop` root. A class on the host does not reach it.
   */
  readonly className = input<string>();

  /**
   * 是否開啟遮罩。
   * @default false
   */
  readonly open = input(false);

  /**
   * 遮罩顏色變體。
   * @default 'dark'
   */
  readonly variant = input<BackdropVariant>('dark');

  /**
   * 是否禁用 scroll lock。
   * @default false
   */
  readonly disableScrollLock = input(false);

  /**
   * 是否禁用點擊遮罩關閉。
   * @default false
   */
  readonly disableCloseOnBackdropClick = input(false);

  /**
   * 是否禁用 Portal（內容渲染在原位置）。
   * @default false
   */
  readonly disablePortal = input(false);

  /**
   * 自訂 Portal 目標容器元素；對齊 React `container` prop。
   * 接受 `HTMLElement` 或 `ElementRef<HTMLElement>`；未設定時使用全域 portal
   * 容器（body 底下的 `#mzn-portal-container`）。設定後 backdrop 會被渲染於
   * 指定容器內（結合 `position: absolute` 的 `.mzn-backdrop--absolute` 效果，
   * 可讓遮罩限縮在特定區塊而非全螢幕）。
   */
  readonly container = input<HTMLElement | ElementRef<HTMLElement> | null>(
    null,
  );

  /**
   * Inline style of the `.mzn-backdrop` root. A style on the host does not
   * reach it.
   */
  readonly style = input<string | Record<string, string | number>>();

  /** 遮罩被點擊時觸發。 */
  readonly backdropClick = output<void>();

  /**
   * Emitted when the backdrop is clicked and `disableCloseOnBackdropClick` is
   * not set. Mirrors React `onClose`.
   */
  readonly close = output<void>();

  /**
   * 關閉事件（點擊遮罩且未禁用關閉時觸發）。
   * @deprecated Use `(close)` instead.
   */
  readonly closed = output<void>();

  protected readonly hostClasses = computed((): string =>
    clsx(
      classes.host,
      classes.hostAbsolute,
      {
        [classes.hostOpen]: this.open(),
      },
      this.className(),
    ),
  );

  protected readonly backdropClasses = computed((): string =>
    clsx(classes.backdrop, classes.backdropVariant(this.variant())),
  );

  /**
   * 將 `container` input 正規化為 `MznPortal` 所需的 `HTMLElement | undefined`。
   * 接受 `HTMLElement` 或 `ElementRef<HTMLElement>`；`null` / `undefined` 回傳
   * `undefined` 讓 Portal 使用預設全域容器。
   */
  protected readonly resolvedContainer = computed(
    (): HTMLElement | undefined => {
      const raw = this.container();

      if (!raw) return undefined;

      return raw instanceof ElementRef ? raw.nativeElement : raw;
    },
  );

  protected readonly mainClass = classes.main;
  protected readonly contentClass = classes.content;

  constructor() {
    effect((onCleanup) => {
      if (!this.open() || this.disableScrollLock()) return;

      this.scrollLock.lock();
      onCleanup(() => this.scrollLock.unlock());
    });
  }

  protected onBackdropClick(): void {
    this.backdropClick.emit();

    if (!this.disableCloseOnBackdropClick()) {
      this.close.emit();
      this.closed.emit();
    }
  }
}
