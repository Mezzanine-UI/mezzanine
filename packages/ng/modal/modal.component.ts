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
  viewChild,
} from '@angular/core';
import {
  modalClasses as classes,
  ModalSize,
  ModalStatusType,
  ModalType,
} from '@mezzanine-ui/core/modal';
import clsx from 'clsx';
import { MznBackdrop } from '@mezzanine-ui/ng/backdrop';
import { MznClearActions } from '@mezzanine-ui/ng/clear-actions';
import { MznScale } from '@mezzanine-ui/ng/transition';
import { EscapeKeyService, FocusTrapService } from '@mezzanine-ui/ng/services';
import { TopStackService } from '@mezzanine-ui/ng/services';
import { MZN_MODAL_CONTEXT, ModalContextValue } from './modal-context';

/**
 * Shared sequence for the default modal title id (`aria-labelledby` target).
 * @internal
 */
let modalTitleSeq = 0;

/**
 * 對話框元件，以 Backdrop 遮罩呈現需要使用者互動或確認的浮動視窗。
 *
 * 使用 content projection 組合 `mzn-modal-header` 與 `mzn-modal-footer`，
 * 並透過 DI token 向子元件提供 `modalStatusType` 和 `loading` 狀態。
 * 支援 Escape 鍵關閉（搭配 TopStackService 確保只關閉最上層）與
 * 點擊遮罩關閉。
 *
 * @example
 * ```html
 * import { MznModal, MznModalHeader, MznModalFooter } from '@mezzanine-ui/ng/modal';
 *
 * <div mznModal [open]="isOpen" (close)="isOpen = false">
 *   <div mznModalHeader title="確認刪除" supportingText="此操作無法復原"></div>
 *   <div class="mzn-modal__body-container">
 *     <p>確定要刪除嗎？</p>
 *   </div>
 *   <div mznModalFooter>
 *     <button mznButton variant="base-secondary" (click)="isOpen = false">取消</button>
 *     <button mznButton variant="base-primary" (click)="onConfirm()">確認</button>
 *   </div>
 * </div>
 * ```
 *
 * @see MznModalHeader
 * @see MznModalFooter
 * @see MznBackdrop
 */
@Component({
  selector: '[mznModal]',
  host: {
    '[attr.backdropClassName]': 'null',
    '[attr.container]': 'null',
    '[attr.dialogStyle]': 'null',
    '[attr.disableCloseOnBackdropClick]': 'null',
    '[attr.disableCloseOnEscapeKeyDown]': 'null',
    '[attr.disablePortal]': 'null',
    '[attr.disableScrollLock]': 'null',
    '[attr.fullScreen]': 'null',
    '[attr.loading]': 'null',
    '[attr.modalStatusType]': 'null',
    '[attr.modalType]': 'null',
    '[attr.open]': 'null',
    '[attr.showDismissButton]': 'null',
    '[attr.showModalFooter]': 'null',
    '[attr.showModalHeader]': 'null',
    '[attr.size]': 'null',
  },
  standalone: true,
  imports: [MznBackdrop, MznClearActions, MznScale],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MZN_MODAL_CONTEXT,
      useFactory: (): ModalContextValue => {
        const statusType = signal<ModalStatusType>('info');
        const loading = signal(false);
        const modalType = signal<ModalType>('standard');
        const titleCount = signal(0);

        return {
          modalStatusType: statusType.asReadonly(),
          loading: loading.asReadonly(),
          modalType: modalType.asReadonly(),
          titleId: `mzn-modal-title-${(modalTitleSeq += 1)}`,
          titleCount: titleCount.asReadonly(),
          registerTitle: (): (() => void) => {
            titleCount.update((count) => count + 1);

            return (): void => titleCount.update((count) => count - 1);
          },
          _setStatusType: statusType.set.bind(statusType),
          _setLoading: loading.set.bind(loading),
          _setModalType: modalType.set.bind(modalType),
        } as ModalContextValue & {
          _setStatusType: (v: ModalStatusType) => void;
          _setLoading: (v: boolean) => void;
          _setModalType: (v: ModalType) => void;
        };
      },
    },
  ],
  template: `
    @if (mounted()) {
      <div
        mznBackdrop
        [open]="open()"
        [className]="backdropClassName()"
        [container]="container()"
        [disableCloseOnBackdropClick]="disableCloseOnBackdropClick()"
        [disablePortal]="disablePortal()"
        [disableScrollLock]="disableScrollLock()"
        (close)="onBackdropClose()"
        (backdropClick)="backdropClick.emit()"
      >
        <div
          #contentWrapper
          mznScale
          [in]="open()"
          [class]="contentWrapperClass"
          tabindex="-1"
          (entered)="exited.set(false)"
          (exited)="exited.set(true)"
        >
          <div
            [class]="hostClasses()"
            [style]="dialogStyle() ?? null"
            role="dialog"
            [attr.aria-labelledby]="ariaLabelledBy()"
            [attr.aria-modal]="open() ? 'true' : null"
          >
            @if (showModalHeader()) {
              <ng-content select="[mznModalHeader]" />
            }
            <ng-content />
            @if (showModalFooter()) {
              <ng-content select="[mznModalFooter]" />
            }
            @if (showDismissButton()) {
              <button
                mznClearActions
                [class]="closeIconClass"
                variant="base"
                (clicked)="emitClose()"
              ></button>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class MznModal {
  private readonly escapeKey = inject(EscapeKeyService);
  private readonly focusTrap = inject(FocusTrapService);
  private readonly topStack = inject(TopStackService);
  private readonly modalContext = inject(
    MZN_MODAL_CONTEXT,
  ) as ModalContextValue & {
    _setStatusType: (v: ModalStatusType) => void;
    _setLoading: (v: boolean) => void;
    _setModalType: (v: ModalType) => void;
  };

  /** 套用在 Backdrop 容器上的自訂 CSS class。 */
  readonly backdropClassName = input<string>();

  /**
   * Custom portal container for the backdrop; forwarded to `MznBackdrop`.
   * Accepts an `HTMLElement` or `ElementRef<HTMLElement>`; falls back to the
   * global portal container when unset. Mirrors React `container`.
   * @default null
   */
  readonly container = input<HTMLElement | ElementRef<HTMLElement> | null>(
    null,
  );

  /** 是否禁用點擊遮罩關閉。 */
  readonly disableCloseOnBackdropClick = input(false);

  /** 是否禁用 Escape 鍵關閉。 */
  readonly disableCloseOnEscapeKeyDown = input(false);

  /** 是否禁用 Portal。 */
  readonly disablePortal = input(false);

  /**
   * Whether to disable body scroll locking while open. Keep the lock for
   * modal overlays: a scrollable background contradicts `aria-modal`.
   * @default false
   */
  readonly disableScrollLock = input(false);

  /** 是否全螢幕。 */
  readonly fullScreen = input(false);

  /** 是否載入中。 */
  readonly loading = input(false);

  /** Modal 狀態類型。 */
  readonly modalStatusType = input<ModalStatusType>('info');

  /** Modal 版面配置類型。 */
  readonly modalType = input<ModalType>('standard');

  /** 是否開啟 Modal。 */
  readonly open = input(false);

  /** 是否顯示關閉按鈕。 */
  readonly showDismissButton = input(true);

  /** 是否顯示 footer slot。 */
  readonly showModalFooter = input(false);

  /** 是否顯示 header slot。 */
  readonly showModalHeader = input(false);

  /** Modal 尺寸。 */
  readonly size = input<ModalSize>('regular');

  /**
   * 套用在 Modal dialog 節點上的 inline style。對應 React `ModalProps.style`。
   * 常見用例是在 `size='wide'`（`width: max-content`）時鎖定固定寬度，
   * 例如 `{ width: '640px', maxWidth: '640px' }`。
   */
  readonly dialogStyle = input<Record<string, string>>();

  /**
   * Points the dialog at the header title once one is rendered. Projected
   * headers are instantiated even when the header slot is hidden, so the
   * slot must be shown too.
   */
  protected readonly ariaLabelledBy = computed((): string | null =>
    this.showModalHeader() && this.modalContext.titleCount() > 0
      ? this.modalContext.titleId
      : null,
  );

  /** 遮罩點擊事件。 */
  readonly backdropClick = output<void>();

  /**
   * Emitted when the modal asks to close: backdrop click, Escape key or the
   * dismiss button. Mirrors React `onClose`.
   */
  readonly close = output<void>();

  /**
   * 關閉事件。
   * @deprecated Use `(close)` instead.
   */
  readonly closed = output<void>();

  protected readonly hostClasses = computed((): string =>
    clsx(
      classes.host,
      classes.modalStatusType(this.modalStatusType()),
      classes.size(this.size()),
      {
        [classes.fullScreen]: this.fullScreen(),
        [classes.withCloseIcon]: this.showDismissButton(),
      },
    ),
  );

  /** Whether the exit transition has finished, or it never opened. */
  protected readonly exited = signal(true);

  /** The overlay leaves nothing behind once closed, as in React. */
  protected readonly mounted = computed(
    (): boolean => this.open() || !this.exited(),
  );

  protected readonly closeIconClass = classes.closeIcon;
  protected readonly contentWrapperClass = classes.contentWrapper;

  /** 焦點陷阱的容器；開啟後才存在，故以 signal viewChild 取得。 */
  private readonly contentWrapper =
    viewChild<ElementRef<HTMLElement>>('contentWrapper');

  constructor() {
    // Sync inputs to context for child components
    effect(() => {
      this.modalContext._setStatusType(this.modalStatusType());
    });

    effect(() => {
      this.modalContext._setLoading(this.loading());
    });

    effect(() => {
      this.modalContext._setModalType(this.modalType());
    });

    // Manage top stack, escape key and the dialog focus model
    effect((onCleanup) => {
      const isOpen = this.open();

      if (isOpen) {
        const entry = this.topStack.register();

        const escapeCleanup = this.escapeKey.listen(() => {
          if (!this.disableCloseOnEscapeKeyDown() && entry.isTop()) {
            this.emitClose();
          }
        });

        /**
         * Focus moves into the dialog, Tab cycles inside it and focus returns
         * to the previously focused element on close. Only the topmost dialog
         * traps Tab, reusing the same stack entry as the escape handler.
         */
        const releaseFocusTrap = this.focusTrap.trap({
          container: () => this.contentWrapper()?.nativeElement,
          isTop: entry.isTop,
        });

        onCleanup(() => {
          releaseFocusTrap();
          escapeCleanup();
          entry.unregister();
        });
      }
    });
  }

  protected onBackdropClose(): void {
    this.emitClose();
  }

  /** Emits `close` and its deprecated twin `closed` at the same moment. */
  protected emitClose(): void {
    this.close.emit();
    this.closed.emit();
  }
}
