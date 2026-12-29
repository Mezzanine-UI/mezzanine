import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { dropdownClasses as classes } from '@mezzanine-ui/core/dropdown';
import { CloseIcon } from '@mezzanine-ui/icons';
import {
  MznButton,
  type ButtonSize,
  type ButtonVariant,
} from '@mezzanine-ui/ng/button';
import { MznIcon } from '@mezzanine-ui/ng/icon';

/**
 * 自訂操作按鈕（custom mode）的設定子集，鏡像 React `actionCustomButtonProps`
 * （`ButtonProps`）。Angular 取常用欄位透傳給內部的 `<button mznButton>`。
 */
export interface DropdownActionButtonProps {
  /** 是否禁用。 */
  disabled?: boolean;
  /** 是否載入中。 */
  loading?: boolean;
  /** 按鈕尺寸。 */
  size?: ButtonSize;
  /** 按鈕樣式變體。 */
  variant?: ButtonVariant;
}

/**
 * MznDropdownAction 的輸入屬性介面，也用於 MznDropdownItem 的 actionConfig。
 * 對應 React 的 DropdownActionProps。
 */
export interface DropdownActionProps {
  /** 自訂操作按鈕（custom mode）的 ButtonProps 子集，鏡像 React `actionCustomButtonProps`。 */
  customActionButtonProps?: DropdownActionButtonProps;
  /** 自訂操作按鈕文字（custom mode）。 */
  actionText?: string;
  /** 取消按鈕文字。 */
  cancelText?: string;
  /** 清除按鈕文字。 */
  clearText?: string;
  /** 確認按鈕文字。 */
  confirmText?: string;
  /**
   * Click handler for cancel (React API compat).
   * Used to infer mode in MznDropdownItem.resolvedActionMode.
   */
  onCancel?: () => void;
  /**
   * Click handler for clear (React API compat).
   * Used to infer mode in MznDropdownItem.resolvedActionMode.
   */
  onClear?: () => void;
  /**
   * Click handler for confirm (React API compat).
   */
  onConfirm?: () => void;
  /**
   * Click handler for custom action (React API compat).
   * Used to infer mode in MznDropdownItem.resolvedActionMode.
   */
  onClick?: () => void;
  /** 是否顯示操作區域。 */
  showActions?: boolean;
  /** 是否顯示頂部分隔線。 */
  showTopBar?: boolean;
}

/**
 * Dropdown 操作按鈕區域元件，提供取消、確認、清除或自訂等操作。
 *
 * 透過 `mode` 控制顯示的按鈕組合：
 * - `'default'` — 顯示取消與確認按鈕
 * - `'clear'` — 僅顯示清除按鈕（帶關閉圖示）
 * - `'custom'` — 顯示自訂操作按鈕（以 `actionText` 設定文字）
 *
 * @example
 * ```html
 * import { MznDropdownAction } from '@mezzanine-ui/ng/dropdown';
 *
 * <div mznDropdownAction
 *   [showActions]="true"
 *   cancelText="取消"
 *   confirmText="套用"
 *   (cancelled)="onCancel()"
 *   (confirmed)="onConfirm()"
 * ></div>
 * ```
 *
 * @see MznDropdown
 */
@Component({
  selector: '[mznDropdownAction]',
  host: {
    '[class]': 'hostClasses()',
    '[attr.actionText]': 'null',
    '[attr.cancelText]': 'null',
    '[attr.clearText]': 'null',
    '[attr.confirmText]': 'null',
    '[attr.mode]': 'null',
    '[attr.showActions]': 'null',
    '[attr.showTopBar]': 'null',
  },
  standalone: true,
  imports: [MznButton, MznIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Apply `.mzn-dropdown-action` directly on the host element instead of
  // wrapping an inner <div>. React's <DropdownAction> renders a single
  // <div class="mzn-dropdown-action"> — any extra wrapper on the Angular
  // side collapses to content width (flex parents don't stretch unknown
  // children), which breaks the `width: 100%` + `justify-content:
  // space-between` that spaces cancel/confirm buttons to opposite ends.
  // `@if (showActions())` now toggles visibility via `display: none` at
  // runtime (via the hostClasses computed dropping classes when hidden)
  // rather than unmounting the host, so existing layout math in
  // MznDropdownItem keeps working.
  template: `
    @if (showActions()) {
      @if (showTopBar()) {
        <i [class]="actionTopBarClass"></i>
      }
      <div [class]="actionToolsClass">
        @if (mode() === 'default') {
          <button
            mznButton
            variant="base-ghost"
            size="minor"
            (click)="onCancel()"
          >
            {{ resolvedCancelText() }}
          </button>
          <button mznButton size="minor" (click)="onConfirm()">
            {{ resolvedConfirmText() }}
          </button>
        }
        @if (mode() === 'clear') {
          <button
            mznButton
            variant="base-ghost"
            size="minor"
            iconType="leading"
            (click)="onClear()"
          >
            <i mznIcon [icon]="closeIcon" [size]="16"></i>
            {{ resolvedClearText() }}
          </button>
        }
        @if (mode() === 'custom') {
          <button
            mznButton
            [variant]="customActionButtonProps()?.variant ?? 'base-ghost'"
            [size]="customActionButtonProps()?.size ?? 'minor'"
            [disabled]="customActionButtonProps()?.disabled ?? false"
            [loading]="customActionButtonProps()?.loading ?? false"
            (mousedown)="$event.preventDefault()"
            (click)="customClicked.emit()"
          >
            {{ resolvedActionText() }}
          </button>
        }
      </div>
    }
  `,
})
export class MznDropdownAction {
  /** 自訂操作按鈕文字（custom mode）。 @default 'Custom Action' */
  readonly actionText = input<string>();

  /** 自訂操作按鈕的 ButtonProps 子集，鏡像 React `actionCustomButtonProps`。 */
  readonly customActionButtonProps = input<DropdownActionButtonProps>();

  /** 取消按鈕文字。 @default 'Cancel' */
  readonly cancelText = input<string>();

  /** 清除按鈕文字。 @default 'Clear Options' */
  readonly clearText = input<string>();

  /** 確認按鈕文字。 @default 'Confirm' */
  readonly confirmText = input<string>();

  /**
   * 操作模式。
   * - `'default'` — 顯示取消與確認按鈕
   * - `'clear'` — 僅顯示清除按鈕
   * - `'custom'` — 顯示自訂操作按鈕
   * @default 'default'
   */
  readonly mode = input<'clear' | 'custom' | 'default'>('default');

  /** 是否顯示操作區域。 @default false */
  readonly showActions = input(false);

  /** 是否顯示頂部分隔線。 @default false */
  readonly showTopBar = input(false);

  /**
   * Emitted when the cancel button is clicked. Mirrors React `onCancel`.
   */
  readonly cancel = output<void>();

  /**
   * 取消事件。
   * @deprecated Use `(cancel)` instead.
   */
  readonly cancelled = output<void>();

  /**
   * Emitted when the clear button is clicked. Mirrors React `onClear`.
   */
  readonly clear = output<void>();

  /**
   * 清除事件。
   * @deprecated Use `(clear)` instead.
   */
  readonly cleared = output<void>();

  /**
   * Emitted when the confirm button is clicked. Mirrors React `onConfirm`.
   */
  readonly confirm = output<void>();

  /**
   * 確認事件。
   * @deprecated Use `(confirm)` instead.
   */
  readonly confirmed = output<void>();

  /** 自訂操作按鈕點擊事件。 */
  readonly customClicked = output<void>();

  protected readonly closeIcon = CloseIcon;
  protected readonly actionTopBarClass = classes.actionTopBar;
  protected readonly actionToolsClass = classes.actionTools;

  /**
   * 送到 host 的 class。`showActions()=false` 時不掛任何 class,搭配
   * template 的 `@if (showActions())` 一起讓元件完全不佔 layout
   * (host 變成空 div 不帶 .mzn-dropdown-action,也就沒有 flex/padding
   * 等 style 殘留)。
   */
  protected readonly hostClasses = computed((): string =>
    this.showActions() ? classes.action : '',
  );

  protected readonly resolvedActionText = computed(
    (): string => this.actionText() ?? 'Custom Action',
  );

  protected readonly resolvedCancelText = computed(
    (): string => this.cancelText() ?? 'Cancel',
  );

  protected readonly resolvedClearText = computed(
    (): string => this.clearText() ?? 'Clear Options',
  );

  protected readonly resolvedConfirmText = computed(
    (): string => this.confirmText() ?? 'Confirm',
  );

  protected onCancel(): void {
    this.cancel.emit();
    this.cancelled.emit();
  }

  protected onClear(): void {
    this.clear.emit();
    this.cleared.emit();
  }

  protected onConfirm(): void {
    this.confirm.emit();
    this.confirmed.emit();
  }
}
