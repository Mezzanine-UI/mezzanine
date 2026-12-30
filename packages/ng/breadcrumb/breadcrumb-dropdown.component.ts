import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  breadcrumbItemClasses,
  breadcrumbOverflowMenuItemClasses,
} from '@mezzanine-ui/core/breadcrumb';
import { ChevronDownIcon, ChevronRightIcon } from '@mezzanine-ui/icons';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznRotate } from '@mezzanine-ui/ng/transition';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import clsx from 'clsx';
import type { BreadcrumbItemData } from './breadcrumb.component';
import { BreadcrumbDropdownState } from './breadcrumb-dropdown';

/**
 * An entry of the `items` of `MznBreadcrumb` that has `options`: a click opens its list.
 *
 * Used in the breadcrumb itself and in its overflow menu (`overflow`), which differ in
 * classes, icon and placement.
 *
 * @internal
 */
@Component({
  selector: '[mznBreadcrumbDropdown]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznDropdown, MznIcon, MznRotate, MznTypography],
  host: {
    '[class]': 'hostClasses()',
  },
  template: `
    <div
      mznDropdown
      [actionCancelText]="item().actionCancelText"
      [actionClearText]="item().actionClearText"
      [actionConfirmText]="item().actionConfirmText"
      [actionCustomButtonProps]="item().actionCustomButtonProps"
      [actionText]="item().actionText"
      [activeIndex]="item().activeIndex ?? null"
      [anchor]="trigger"
      [customWidth]="item().customWidth"
      [disabled]="item().disabled ?? false"
      [emptyIcon]="item().emptyIcon"
      [emptyText]="item().emptyText"
      [flip]="item().flip ?? false"
      [followText]="item().followText"
      [globalPortal]="item().globalPortal ?? true"
      [id]="item().id"
      [isMatchInputValue]="item().isMatchInputValue ?? false"
      [keyboardActiveIndex]="item().keyboardActiveIndex ?? null"
      [listboxId]="item().listboxId"
      [listboxLabel]="item().listboxLabel"
      [loadingPosition]="item().loadingPosition ?? 'full'"
      [loadingText]="item().loadingText"
      [maxHeight]="item().maxHeight"
      [minWidth]="item().minWidth"
      [mode]="item().mode ?? 'single'"
      [open]="dropdown.open()"
      [options]="item().options!"
      [placement]="
        item().placement ?? (overflow() ? 'right-start' : 'bottom-start')
      "
      [sameWidth]="item().sameWidth ?? false"
      [scrollbarDefer]="item().scrollbarDefer ?? true"
      [scrollbarDisabled]="item().scrollbarDisabled ?? false"
      [scrollbarMaxWidth]="item().scrollbarMaxWidth"
      [scrollbarOptions]="item().scrollbarOptions"
      [shift]="item().shift ?? true"
      [showActionShowTopBar]="item().showActionShowTopBar ?? false"
      [showDropdownActions]="item().showDropdownActions ?? false"
      [status]="item().status"
      [toggleCheckedOnClick]="item().toggleCheckedOnClick"
      [type]="item().type ?? 'default'"
      [value]="item().value"
      [zIndex]="item().zIndex"
      (actionCancel)="item().onActionCancel?.()"
      (actionClear)="item().onActionClear?.()"
      (actionConfirm)="item().onActionConfirm?.()"
      (actionCustom)="item().onActionCustom?.()"
      (close)="dropdown.request(false)"
      (itemHover)="item().onItemHover?.($event)"
      (leaveBottom)="item().onLeaveBottom?.()"
      (opened)="item().onOpen?.()"
      (reachBottom)="item().onReachBottom?.()"
      (select)="item().onSelect?.($event)"
      (visibilityChange)="dropdown.onListVisibilityChange($event)"
    >
      <button
        #trigger
        type="button"
        [class]="classes().trigger"
        (click)="dropdown.toggle()"
      >
        @if (overflow()) {
          <span mznTypography variant="label-primary">{{ item().name }}</span>
          <i
            mznIcon
            [class]="classes().icon"
            [icon]="chevronRightIcon"
            [size]="16"
          ></i>
        } @else {
          <span
            mznTypography
            [variant]="current() ? 'caption-highlight' : 'caption'"
            >{{ item().name }}</span
          >
          <i
            mznIcon
            mznRotate
            [class]="classes().icon"
            [icon]="chevronDownIcon"
            [in]="dropdown.open()"
            [size]="14"
          ></i>
        }
      </button>
    </div>
  `,
})
export class MznBreadcrumbDropdown {
  protected readonly chevronDownIcon = ChevronDownIcon;
  protected readonly chevronRightIcon = ChevronRightIcon;

  /**
   * Whether this is the current page.
   * @default false
   */
  readonly current = input(false);

  /** The entry. Its `options` must be set. */
  readonly item = input.required<BreadcrumbItemData>();

  /**
   * Whether the entry is in the overflow menu.
   * @default false
   */
  readonly overflow = input(false);

  protected readonly dropdown = new BreadcrumbDropdownState(
    computed(() => this.item().open),
    {
      close: () => this.item().onClose?.(),
      trigger: () => this.item().onClick?.(),
      visibilityChange: (open) => this.item().onVisibilityChange?.(open),
    },
  );

  protected readonly classes = computed(() =>
    this.overflow() ? breadcrumbOverflowMenuItemClasses : breadcrumbItemClasses,
  );

  protected readonly hostClasses = computed((): string =>
    clsx(this.classes().host, {
      [this.classes().expanded]: this.dropdown.open(),
      [breadcrumbItemClasses.current]: !this.overflow() && this.current(),
    }),
  );
}
