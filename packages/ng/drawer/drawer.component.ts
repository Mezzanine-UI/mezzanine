import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  ButtonIconType,
  ButtonSize,
  ButtonVariant,
} from '@mezzanine-ui/core/button';
import {
  drawerClasses as classes,
  DrawerSize,
} from '@mezzanine-ui/core/drawer';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { DotHorizontalIcon, IconDefinition } from '@mezzanine-ui/icons';
import { MOTION_DURATION, MOTION_EASING } from '@mezzanine-ui/system/motion';
import clsx from 'clsx';
import { MznBackdrop } from '@mezzanine-ui/ng/backdrop';
import { MznButton } from '@mezzanine-ui/ng/button';
import { MznClearActions } from '@mezzanine-ui/ng/clear-actions';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { FormsModule } from '@angular/forms';
import { MznRadio, MznRadioGroup } from '@mezzanine-ui/ng/radio';
import { MznSlide } from '@mezzanine-ui/ng/transition';
import {
  EscapeKeyService,
  FocusTrapService,
  TopStackService,
} from '@mezzanine-ui/ng/services';

/**
 * 從螢幕右側滑入的抽屜面板元件。
 *
 * 使用 `MznBackdrop` 作為遮罩層，並以 slide-right 動畫過渡。
 * 支援標題列、篩選區域、底部操作按鈕等皆為 flat props，嚴格對齊 React。
 * 當多個 Drawer 同時開啟時，Escape 鍵只會關閉最上層的 Drawer。
 * 面板以 `role="dialog"` 呈現：開啟時焦點移入面板、Tab 在面板內環繞，
 * 關閉後焦點還原給開啟前的元素；巢狀時只有最上層困住 Tab。
 *
 * @example
 * ```html
 * import { MznDrawer } from '@mezzanine-ui/ng/drawer';
 *
 * <div mznDrawer
 *   [open]="isOpen"
 *   isHeaderDisplay
 *   headerTitle="編輯資料"
 *   isBottomDisplay
 *   bottomPrimaryActionText="確認"
 *   bottomSecondaryActionText="取消"
 *   (bottomPrimaryActionClick)="onSubmit()"
 *   (bottomSecondaryActionClick)="isOpen = false"
 *   (closed)="isOpen = false"
 * >
 *   <p>Drawer 內容</p>
 * </div>
 * ```
 *
 * @see MznModal
 * @see MznBackdrop
 */
@Component({
  selector: '[mznDrawer]',
  host: {
    // The host only marks the place in the caller's tree; the panel owns the box.
    '[style.display]': "'contents'",
    '[attr.bottomGhostActionDisabled]': 'null',
    '[attr.bottomGhostActionIcon]': 'null',
    '[attr.bottomGhostActionIconType]': 'null',
    '[attr.bottomGhostActionLoading]': 'null',
    '[attr.bottomGhostActionSize]': 'null',
    '[attr.bottomGhostActionText]': 'null',
    '[attr.bottomGhostActionVariant]': 'null',
    '[attr.bottomPrimaryActionDisabled]': 'null',
    '[attr.bottomPrimaryActionIcon]': 'null',
    '[attr.bottomPrimaryActionIconType]': 'null',
    '[attr.bottomPrimaryActionLoading]': 'null',
    '[attr.bottomPrimaryActionSize]': 'null',
    '[attr.bottomPrimaryActionText]': 'null',
    '[attr.bottomPrimaryActionVariant]': 'null',
    '[attr.bottomSecondaryActionDisabled]': 'null',
    '[attr.bottomSecondaryActionIcon]': 'null',
    '[attr.bottomSecondaryActionIconType]': 'null',
    '[attr.bottomSecondaryActionLoading]': 'null',
    '[attr.bottomSecondaryActionSize]': 'null',
    '[attr.bottomSecondaryActionText]': 'null',
    '[attr.bottomSecondaryActionVariant]': 'null',
    '[attr.className]': 'null',
    '[attr.contentKey]': 'null',
    '[attr.container]': 'null',
    '[attr.disableCloseOnBackdropClick]': 'null',
    '[attr.disableCloseOnEscapeKeyDown]': 'null',
    '[attr.disablePortal]': 'null',
    '[attr.filterAreaAllRadioLabel]': 'null',
    '[attr.filterAreaCustomButtonLabel]': 'null',
    '[attr.filterAreaDefaultValue]': 'null',
    '[attr.filterAreaIsEmpty]': 'null',
    '[attr.filterAreaOptions]': 'null',
    '[attr.filterAreaReadRadioLabel]': 'null',
    '[attr.filterAreaShow]': 'null',
    '[attr.filterAreaShowUnreadButton]': 'null',
    '[attr.filterAreaUnreadRadioLabel]': 'null',
    '[attr.filterAreaValue]': 'null',
    '[attr.headerTitle]': 'null',
    '[attr.isBottomDisplay]': 'null',
    '[attr.isHeaderDisplay]': 'null',
    '[attr.open]': 'null',
    '[attr.size]': 'null',
  },
  standalone: true,
  imports: [
    FormsModule,
    MznBackdrop,
    MznButton,
    MznClearActions,
    MznDropdown,
    MznIcon,
    MznRadio,
    MznRadioGroup,
    MznSlide,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (mounted()) {
      <div
        mznBackdrop
        [className]="overlayClass"
        [container]="container() ?? null"
        [open]="open()"
        [disableCloseOnBackdropClick]="disableCloseOnBackdropClick()"
        [disablePortal]="disablePortal()"
        (close)="emitClose()"
        (backdropClick)="backdropClick.emit()"
      >
        <div
          #panel
          mznSlide
          [in]="open()"
          from="right"
          [duration]="slideDuration"
          [easing]="slideEasing"
          [class]="hostClasses()"
          role="dialog"
          [attr.aria-modal]="open() ? 'true' : null"
          tabindex="-1"
          (entered)="exited.set(false)"
          (exited)="exited.set(true)"
        >
          @if (isHeaderDisplay()) {
            <div [class]="headerClass">
              {{ headerTitle() }}
              <button mznClearActions (clicked)="emitClose()"></button>
            </div>
          }

          @if (shouldRenderFilterArea()) {
            <div [class]="filterAreaClass()">
              @if (hasFilterRadios()) {
                <div
                  mznRadioGroup
                  size="minor"
                  type="segment"
                  [ngModel]="resolvedFilterValue()"
                  (valueChange)="filterAreaRadioChange.emit($event)"
                >
                  @if (filterAreaAllRadioLabel()) {
                    <div mznRadio type="segment" value="all">{{
                      filterAreaAllRadioLabel()
                    }}</div>
                  }
                  @if (filterAreaReadRadioLabel()) {
                    <div mznRadio type="segment" value="read">{{
                      filterAreaReadRadioLabel()
                    }}</div>
                  }
                  @if (
                    filterAreaShowUnreadButton() && filterAreaUnreadRadioLabel()
                  ) {
                    <div mznRadio type="segment" value="unread">{{
                      filterAreaUnreadRadioLabel()
                    }}</div>
                  }
                </div>
              }
              @if (hasFilterButton()) {
                @if ((filterAreaOptions()?.length ?? 0) > 0) {
                  <div
                    mznDropdown
                    [anchor]="filterDropdownAnchor"
                    [open]="filterDropdownOpen()"
                    [options]="filterAreaOptions()!"
                    placement="bottom-end"
                    zIndex="var(--mzn-z-index-popover)"
                    (select)="onFilterOptionSelected($event)"
                    (close)="filterDropdownOpen.set(false)"
                    (visibilityChange)="filterDropdownOpen.set($event)"
                  >
                    <button
                      #filterDropdownAnchor
                      mznButton
                      variant="base-ghost"
                      size="minor"
                      type="button"
                      iconType="icon-only"
                      (click)="filterDropdownOpen.set(!filterDropdownOpen())"
                    >
                      <i mznIcon [icon]="dotHorizontalIcon"></i>
                    </button>
                  </div>
                } @else {
                  <button
                    mznButton
                    variant="base-ghost"
                    size="minor"
                    type="button"
                    [disabled]="filterAreaIsEmpty()"
                    (click)="filterAreaCustomButtonClick.emit()"
                  >
                    {{ filterAreaCustomButtonLabel() }}
                  </button>
                }
              }
            </div>
          }

          @for (instance of contentInstances(); track instance) {
            <div [class]="contentClass">
              <ng-content />
            </div>
          }

          @if (isBottomDisplay()) {
            <div [class]="bottomClass">
              <div>
                @if (bottomGhostActionText()) {
                  <button
                    mznButton
                    type="button"
                    [variant]="bottomGhostActionVariant()"
                    [size]="bottomGhostActionSize()"
                    [disabled]="bottomGhostActionDisabled()"
                    [loading]="bottomGhostActionLoading()"
                    (click)="bottomGhostActionClick.emit()"
                  >
                    @if (
                      bottomGhostActionIcon() &&
                      bottomGhostActionIconType() === 'leading'
                    ) {
                      <i mznIcon [icon]="bottomGhostActionIcon()!"></i>
                    }
                    {{ bottomGhostActionText() }}
                    @if (
                      bottomGhostActionIcon() &&
                      bottomGhostActionIconType() === 'trailing'
                    ) {
                      <i mznIcon [icon]="bottomGhostActionIcon()!"></i>
                    }
                  </button>
                }
              </div>
              <div [class]="bottomActionsClass">
                @if (bottomSecondaryActionText()) {
                  <button
                    mznButton
                    type="button"
                    [variant]="bottomSecondaryActionVariant()"
                    [size]="bottomSecondaryActionSize()"
                    [disabled]="bottomSecondaryActionDisabled()"
                    [loading]="bottomSecondaryActionLoading()"
                    (click)="bottomSecondaryActionClick.emit()"
                  >
                    @if (
                      bottomSecondaryActionIcon() &&
                      bottomSecondaryActionIconType() === 'leading'
                    ) {
                      <i mznIcon [icon]="bottomSecondaryActionIcon()!"></i>
                    }
                    {{ bottomSecondaryActionText() }}
                    @if (
                      bottomSecondaryActionIcon() &&
                      bottomSecondaryActionIconType() === 'trailing'
                    ) {
                      <i mznIcon [icon]="bottomSecondaryActionIcon()!"></i>
                    }
                  </button>
                }
                @if (bottomPrimaryActionText()) {
                  <button
                    mznButton
                    type="button"
                    [variant]="bottomPrimaryActionVariant()"
                    [size]="bottomPrimaryActionSize()"
                    [disabled]="bottomPrimaryActionDisabled()"
                    [loading]="bottomPrimaryActionLoading()"
                    (click)="bottomPrimaryActionClick.emit()"
                  >
                    @if (
                      bottomPrimaryActionIcon() &&
                      bottomPrimaryActionIconType() === 'leading'
                    ) {
                      <i mznIcon [icon]="bottomPrimaryActionIcon()!"></i>
                    }
                    {{ bottomPrimaryActionText() }}
                    @if (
                      bottomPrimaryActionIcon() &&
                      bottomPrimaryActionIconType() === 'trailing'
                    ) {
                      <i mznIcon [icon]="bottomPrimaryActionIcon()!"></i>
                    }
                  </button>
                }
              </div>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class MznDrawer {
  private readonly escapeKey = inject(EscapeKeyService);
  private readonly focusTrap = inject(FocusTrapService);
  private readonly topStack = inject(TopStackService);

  /** Whether the exit transition has finished, or it never opened. */
  protected readonly exited = signal(true);

  /** The overlay leaves nothing behind once closed, as in React. */
  protected readonly mounted = computed(
    (): boolean => this.open() || !this.exited(),
  );

  protected readonly overlayClass = classes.overlay;

  /** Same timing as React's `<Drawer>`. */
  protected readonly slideDuration = {
    enter: MOTION_DURATION.moderate,
    exit: MOTION_DURATION.moderate,
  };

  protected readonly slideEasing = {
    enter: MOTION_EASING.entrance,
    exit: MOTION_EASING.exit,
  };

  /** 焦點陷阱的容器；開啟後才存在，故以 signal viewChild 取得。 */
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  // ─── Bottom ghost action flat props ──────────────────────────────────────

  /** Ghost 按鈕 disabled 狀態。 */
  readonly bottomGhostActionDisabled = input(false, {
    transform: booleanAttribute,
  });

  /** Ghost 按鈕圖示。 */
  readonly bottomGhostActionIcon = input<IconDefinition>();

  /** Ghost 按鈕圖示排列方式。 */
  readonly bottomGhostActionIconType = input<ButtonIconType>();

  /** Ghost 按鈕 loading 狀態。 */
  readonly bottomGhostActionLoading = input(false, {
    transform: booleanAttribute,
  });

  /** Ghost 按鈕尺寸。 */
  readonly bottomGhostActionSize = input<ButtonSize>();

  /** Ghost 按鈕文字。有值時才會渲染此按鈕。 */
  readonly bottomGhostActionText = input<string>();

  /**
   * Ghost 按鈕 variant。
   * @default 'base-ghost'
   */
  readonly bottomGhostActionVariant = input<ButtonVariant>('base-ghost');

  // ─── Bottom primary action flat props ────────────────────────────────────

  /** Primary 按鈕 disabled 狀態。 */
  readonly bottomPrimaryActionDisabled = input(false, {
    transform: booleanAttribute,
  });

  /** Primary 按鈕圖示。 */
  readonly bottomPrimaryActionIcon = input<IconDefinition>();

  /** Primary 按鈕圖示排列方式。 */
  readonly bottomPrimaryActionIconType = input<ButtonIconType>();

  /** Primary 按鈕 loading 狀態。 */
  readonly bottomPrimaryActionLoading = input(false, {
    transform: booleanAttribute,
  });

  /** Primary 按鈕尺寸。 */
  readonly bottomPrimaryActionSize = input<ButtonSize>();

  /** Primary 按鈕文字。有值時才會渲染此按鈕。 */
  readonly bottomPrimaryActionText = input<string>();

  /**
   * Primary 按鈕 variant。
   * @default 'base-primary'
   */
  readonly bottomPrimaryActionVariant = input<ButtonVariant>('base-primary');

  // ─── Bottom secondary action flat props ──────────────────────────────────

  /** Secondary 按鈕 disabled 狀態。 */
  readonly bottomSecondaryActionDisabled = input(false, {
    transform: booleanAttribute,
  });

  /** Secondary 按鈕圖示。 */
  readonly bottomSecondaryActionIcon = input<IconDefinition>();

  /** Secondary 按鈕圖示排列方式。 */
  readonly bottomSecondaryActionIconType = input<ButtonIconType>();

  /** Secondary 按鈕 loading 狀態。 */
  readonly bottomSecondaryActionLoading = input(false, {
    transform: booleanAttribute,
  });

  /** Secondary 按鈕尺寸。 */
  readonly bottomSecondaryActionSize = input<ButtonSize>();

  /** Secondary 按鈕文字。有值時才會渲染此按鈕。 */
  readonly bottomSecondaryActionText = input<string>();

  /**
   * Secondary 按鈕 variant。
   * @default 'base-secondary'
   */
  readonly bottomSecondaryActionVariant =
    input<ButtonVariant>('base-secondary');

  // ─── Filter area flat props ──────────────────────────────────────────────

  /** 「全部」radio 的標籤文字。 */
  readonly filterAreaAllRadioLabel = input<string>();

  /**
   * 自訂按鈕文字。
   * @default '全部已讀'
   */
  readonly filterAreaCustomButtonLabel = input<string>('全部已讀');

  /** radio 群組的預設值。 */
  readonly filterAreaDefaultValue = input<string>();

  /**
   * 是否為空（用於禁用自訂按鈕）。
   * @default false
   */
  readonly filterAreaIsEmpty = input(false, { transform: booleanAttribute });

  /**
   * Dropdown 選項列表。有值時取代自訂按鈕，改以 Dropdown 形式呈現。
   */
  readonly filterAreaOptions = input<ReadonlyArray<DropdownOption>>();

  /** 「已讀」radio 的標籤文字。 */
  readonly filterAreaReadRadioLabel = input<string>();

  /**
   * 是否顯示篩選區域。
   * @default false
   */
  readonly filterAreaShow = input(false, { transform: booleanAttribute });

  /**
   * 是否顯示未讀 radio。
   * @default false
   */
  readonly filterAreaShowUnreadButton = input(false, {
    transform: booleanAttribute,
  });

  /** 「未讀」radio 的標籤文字。 */
  readonly filterAreaUnreadRadioLabel = input<string>();

  /** radio 群組目前的值（受控模式）。 */
  readonly filterAreaValue = input<string>();

  // ─── Core inputs ─────────────────────────────────────────────────────────

  /**
   * 自訂 Backdrop portal 容器。
   */
  readonly container = input<HTMLElement>();

  /**
   * 強制重新掛載內容的 key。
   * 當資料異動（例如清單筆數減少）時，可透過此 input 清除 DOM 殘留。
   */
  readonly contentKey = input<string | number>();

  /** 是否禁用點擊遮罩關閉。 */
  readonly disableCloseOnBackdropClick = input(false, {
    transform: booleanAttribute,
  });

  /** 是否禁用 Escape 鍵關閉。 */
  readonly disableCloseOnEscapeKeyDown = input(false, {
    transform: booleanAttribute,
  });

  /** 是否禁用 Portal。 */
  readonly disablePortal = input(false, { transform: booleanAttribute });

  /** 標題文字。 */
  readonly headerTitle = input<string>();

  /**
   * 是否顯示底部操作按鈕區域。
   * @default false
   */
  readonly isBottomDisplay = input(false, { transform: booleanAttribute });

  /**
   * 是否顯示標題列區域。
   * @default false
   */
  readonly isHeaderDisplay = input(false, { transform: booleanAttribute });

  /** 是否開啟 Drawer。 */
  readonly open = input(false, { transform: booleanAttribute });

  /**
   * 寬度尺寸。
   * @default 'medium'
   */
  readonly size = input<DrawerSize>('medium');

  /**
   * 附加於 drawer 根元素（`.mzn-drawer`）的額外 class；對齊 React `className` prop。
   * 消費者應以 `[className]="..."` 綁定，class 會與 `mzn-drawer` / `mzn-drawer--right` /
   * size modifier 合併在同一個 DOM 元素上，與 React `cx(classes.host, ..., className)` 行為一致。
   */
  readonly className = input<string>();

  // ─── Outputs ─────────────────────────────────────────────────────────────

  /** 遮罩點擊事件。 */
  readonly backdropClick = output<void>();

  /** Ghost 按鈕點擊事件。對應 React `bottomOnGhostActionClick`。 */
  readonly bottomGhostActionClick = output<void>();

  /** Primary 按鈕點擊事件。對應 React `bottomOnPrimaryActionClick`。 */
  readonly bottomPrimaryActionClick = output<void>();

  /** Secondary 按鈕點擊事件。對應 React `bottomOnSecondaryActionClick`。 */
  readonly bottomSecondaryActionClick = output<void>();

  /**
   * Emitted when the drawer asks to close: backdrop click, Escape key or the
   * header close button. Mirrors React `onClose`.
   */
  readonly close = output<void>();

  /**
   * 關閉事件（遮罩點擊或 Escape 鍵）。對應 React `onClose`。
   * @deprecated Use `(close)` instead.
   */
  readonly closed = output<void>();

  /** 篩選區域自訂按鈕點擊事件。對應 React `filterAreaOnCustomButtonClick`。 */
  readonly filterAreaCustomButtonClick = output<void>();

  /** 篩選區域 radio 變更事件。對應 React `filterAreaOnRadioChange`。 */
  readonly filterAreaRadioChange = output<string>();

  /** 篩選區域 Dropdown 選項選取事件。對應 React `filterAreaOnSelect`。 */
  readonly filterAreaSelect = output<DropdownOption>();

  // ─── Internal state ──────────────────────────────────────────────────────

  /**
   * 記錄 drawer 開啟次數。在 `contentKey` 未提供時用來觸發內容 remount
   * （對齊 React `openCount`，讓重開 drawer 會清理上一次的內容殘留）。
   */
  private readonly openCount = signal(0);
  protected readonly filterDropdownOpen = signal(false);
  protected readonly dotHorizontalIcon = DotHorizontalIcon;

  // ─── Computed ────────────────────────────────────────────────────────────

  protected readonly headerClass = classes.header;
  protected readonly contentClass = classes.content;
  protected readonly bottomClass = classes.bottom;
  protected readonly bottomActionsClass = classes['bottom__actions'];

  protected readonly hostClasses = computed((): string =>
    clsx(
      classes.host,
      classes.right,
      classes.size(this.size()),
      this.className(),
    ),
  );

  protected readonly hasFilterRadios = computed(
    (): boolean =>
      !!this.filterAreaAllRadioLabel() ||
      !!this.filterAreaReadRadioLabel() ||
      (this.filterAreaShowUnreadButton() &&
        !!this.filterAreaUnreadRadioLabel()),
  );

  protected readonly hasFilterButton = computed((): boolean => {
    const options = this.filterAreaOptions();
    // 對齊 React: 有 options OR custom button label 有值就顯示按鈕。
    // React 用 `filterAreaOnCustomButtonClick !== undefined` 判斷；Angular
    // output 永遠存在，所以改用 customButtonLabel 有非預設值作為 proxy。
    if (options != null && options.length > 0) return true;
    const label = this.filterAreaCustomButtonLabel();
    return label !== undefined && label !== '';
  });

  protected readonly shouldRenderFilterArea = computed(
    (): boolean =>
      this.filterAreaShow() &&
      (this.hasFilterRadios() || this.hasFilterButton()),
  );

  protected readonly filterAreaClass = computed((): string =>
    clsx(classes.filterArea, {
      [classes.filterAreaButtonOnly]:
        !this.hasFilterRadios() && this.hasFilterButton(),
    }),
  );

  protected readonly resolvedFilterValue = computed(
    (): string =>
      this.filterAreaValue() ?? this.filterAreaDefaultValue() ?? 'all',
  );

  /**
   * 內容區 remount 用的 key 陣列。對應 React 的
   * `<div key={contentKey !== undefined ? contentKey : openCount}>`：
   * `@for (track instance)` 會在 key 改變時銷毀+重建 wrapper，
   * 連同 `<ng-content />` 一併重新 project，讓投影進來的子元件重掛載。
   */
  protected readonly contentInstances = computed(
    (): ReadonlyArray<string | number> => [
      this.contentKey() ?? this.openCount(),
    ],
  );

  constructor() {
    // Auto-increment openCount whenever drawer transitions to open; drives
    // content remount fallback when no explicit contentKey is provided.
    effect(() => {
      const isOpen = this.open();
      if (isOpen) {
        untracked(() => this.openCount.update((n) => n + 1));
      }
    });

    // Top-stack, Escape and the dialog focus model; only the top drawer
    // responds to Escape or traps Tab.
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
         * Focus moves into the panel, Tab cycles inside it and focus returns
         * to the previously focused element on close. Reuses the same stack
         * entry as the escape handler to decide which overlay owns Tab.
         */
        const releaseFocusTrap = this.focusTrap.trap({
          container: () => this.panel()?.nativeElement,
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

  protected onFilterOptionSelected(option: DropdownOption): void {
    this.filterAreaSelect.emit(option);
    this.filterDropdownOpen.set(false);
  }

  /** Emits `close` and its deprecated twin `closed` at the same moment. */
  protected emitClose(): void {
    this.close.emit();
    this.closed.emit();
  }
}
