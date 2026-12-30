import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import type { Placement } from '@floating-ui/dom';
import { breadcrumbItemClasses as classes } from '@mezzanine-ui/core/breadcrumb';
import type {
  DropdownLoadingPosition,
  DropdownMode,
  DropdownOption,
  DropdownStatus,
  DropdownType,
} from '@mezzanine-ui/core/dropdown';
import { ChevronDownIcon, type IconDefinition } from '@mezzanine-ui/icons';
import {
  type DropdownActionButtonProps,
  MznDropdown,
} from '@mezzanine-ui/ng/dropdown';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznRotate } from '@mezzanine-ui/ng/transition';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import clsx from 'clsx';
import type { PartialOptions } from 'overlayscrollbars';
import { BreadcrumbDropdownState } from './breadcrumb-dropdown';

/**
 * 麵包屑項目元件，代表路徑中的單一層級。
 *
 * A link (with `href`), plain text (with `current`) or a dropdown (with `options`).
 * The dropdown settings are named as in `MznDropdown`. Without `open` the item
 * remembers its own state.
 * 通常不需單獨使用，由 `MznBreadcrumb` 內部渲染。
 *
 * @example
 * ```html
 * <span mznBreadcrumbItem name="首頁" href="/" ></span>
 * <span mznBreadcrumbItem name="目前頁面" [current]="true" ></span>
 * <span mznBreadcrumbItem name="Category" [options]="options" (select)="go($event)" ></span>
 * ```
 *
 * @see MznBreadcrumb
 */
@Component({
  selector: '[mznBreadcrumbItem]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznDropdown, MznIcon, MznRotate, MznTypography],
  host: {
    '[class]': 'hostClasses()',
    // On a dropdown item the id belongs to the dropdown, as in React.
    '[attr.id]': 'options() ? null : (itemId() ?? null)',
    '[attr.actionCancelText]': 'null',
    '[attr.actionClearText]': 'null',
    '[attr.actionConfirmText]': 'null',
    '[attr.actionCustomButtonProps]': 'null',
    '[attr.actionText]': 'null',
    '[attr.activeIndex]': 'null',
    '[attr.current]': 'null',
    '[attr.customWidth]': 'null',
    '[attr.disabled]': 'null',
    '[attr.emptyIcon]': 'null',
    '[attr.emptyText]': 'null',
    '[attr.flip]': 'null',
    '[attr.followText]': 'null',
    '[attr.globalPortal]': 'null',
    '[attr.href]': 'null',
    '[attr.isMatchInputValue]': 'null',
    '[attr.itemId]': 'null',
    '[attr.keyboardActiveIndex]': 'null',
    '[attr.listboxId]': 'null',
    '[attr.listboxLabel]': 'null',
    '[attr.loadingPosition]': 'null',
    '[attr.loadingText]': 'null',
    '[attr.maxHeight]': 'null',
    '[attr.minWidth]': 'null',
    '[attr.mode]': 'null',
    '[attr.name]': 'null',
    '[attr.open]': 'null',
    '[attr.options]': 'null',
    '[attr.placement]': 'null',
    '[attr.sameWidth]': 'null',
    '[attr.scrollbarDefer]': 'null',
    '[attr.scrollbarDisabled]': 'null',
    '[attr.scrollbarMaxWidth]': 'null',
    '[attr.scrollbarOptions]': 'null',
    '[attr.shift]': 'null',
    '[attr.showActionShowTopBar]': 'null',
    '[attr.showDropdownActions]': 'null',
    '[attr.status]': 'null',
    '[attr.target]': 'null',
    '[attr.toggleCheckedOnClick]': 'null',
    '[attr.type]': 'null',
    '[attr.value]': 'null',
    '[attr.zIndex]': 'null',
  },
  template: `
    @if (options()) {
      <div
        mznDropdown
        [actionCancelText]="actionCancelText()"
        [actionClearText]="actionClearText()"
        [actionConfirmText]="actionConfirmText()"
        [actionCustomButtonProps]="actionCustomButtonProps()"
        [actionText]="actionText()"
        [activeIndex]="activeIndex()"
        [anchor]="trigger"
        [customWidth]="customWidth()"
        [disabled]="disabled()"
        [emptyIcon]="emptyIcon()"
        [emptyText]="emptyText()"
        [flip]="flip()"
        [followText]="followText()"
        [globalPortal]="globalPortal()"
        [id]="itemId()"
        [isMatchInputValue]="isMatchInputValue()"
        [keyboardActiveIndex]="keyboardActiveIndex()"
        [listboxId]="listboxId()"
        [listboxLabel]="listboxLabel()"
        [loadingPosition]="loadingPosition()"
        [loadingText]="loadingText()"
        [maxHeight]="maxHeight()"
        [minWidth]="minWidth()"
        [mode]="mode()"
        [open]="dropdown.open()"
        [options]="options()!"
        [placement]="placement()"
        [sameWidth]="sameWidth()"
        [scrollbarDefer]="scrollbarDefer()"
        [scrollbarDisabled]="scrollbarDisabled()"
        [scrollbarMaxWidth]="scrollbarMaxWidth()"
        [scrollbarOptions]="scrollbarOptions()"
        [shift]="shift()"
        [showActionShowTopBar]="showActionShowTopBar()"
        [showDropdownActions]="showDropdownActions()"
        [status]="status()"
        [toggleCheckedOnClick]="toggleCheckedOnClick()"
        [type]="type()"
        [value]="value()"
        [zIndex]="zIndex()"
        (actionCancel)="actionCancel.emit()"
        (actionClear)="actionClear.emit()"
        (actionConfirm)="actionConfirm.emit()"
        (actionCustom)="actionCustom.emit()"
        (close)="dropdown.request(false)"
        (itemHover)="itemHover.emit($event)"
        (leaveBottom)="leaveBottom.emit()"
        (opened)="opened.emit()"
        (reachBottom)="reachBottom.emit()"
        (select)="select.emit($event)"
        (visibilityChange)="dropdown.onListVisibilityChange($event)"
      >
        <button
          #trigger
          type="button"
          [class]="triggerClass"
          (click)="dropdown.toggle()"
        >
          <span mznTypography [variant]="typographyVariant()">{{
            name()
          }}</span>
          <i
            mznIcon
            mznRotate
            [class]="iconClass"
            [icon]="chevronDownIcon"
            [in]="dropdown.open()"
            [size]="14"
          ></i>
        </button>
      </div>
    } @else if (!current() && href()) {
      <a
        [class]="triggerClass"
        [href]="href()"
        [target]="target()"
        (click)="onClick($event)"
      >
        <span mznTypography [variant]="typographyVariant()">{{ name() }}</span>
      </a>
    } @else {
      <span [class]="triggerClass">
        <span mznTypography [variant]="typographyVariant()">{{ name() }}</span>
      </span>
    }
  `,
})
export class MznBreadcrumbItem {
  protected readonly chevronDownIcon = ChevronDownIcon;
  protected readonly iconClass = classes.icon;
  protected readonly triggerClass = classes.trigger;

  /**
   * 是否為目前頁面。
   * @default false
   */
  readonly current = input(false);

  /** 連結目標。 */
  readonly href = input<string>();

  /** Id of the item, set on the host, or on the inner dropdown of a dropdown item. */
  readonly itemId = input<string>();

  /** 項目名稱。 */
  readonly name = input.required<string>();

  /** 連結 target 屬性。 */
  readonly target = input<string>();

  /** Text of the cancel button. Needs `showDropdownActions`. */
  readonly actionCancelText = input<string>();

  /** Text of the clear button. Needs `showDropdownActions`. */
  readonly actionClearText = input<string>();

  /** Text of the confirm button. Needs `showDropdownActions`. */
  readonly actionConfirmText = input<string>();

  /** Props of the custom action button. */
  readonly actionCustomButtonProps = input<DropdownActionButtonProps>();

  /** Text of the custom action button. */
  readonly actionText = input<string>();

  /**
   * Index of the active option.
   * @default null
   */
  readonly activeIndex = input<number | null>(null);

  /** Width of the list. Takes precedence over `sameWidth`. */
  readonly customWidth = input<number | string>();

  /**
   * Whether every option is disabled.
   * @default false
   */
  readonly disabled = input<boolean>(false);

  /** Icon of the empty state. */
  readonly emptyIcon = input<IconDefinition>();

  /** Text of the empty state. */
  readonly emptyText = input<string>();

  /**
   * Whether the list flips to the other side when it does not fit.
   * @default false
   */
  readonly flip = input<boolean>(false);

  /** Text to highlight in the options. */
  readonly followText = input<string>();

  /**
   * Whether the list is portalled into `document.body`.
   * @default true
   */
  readonly globalPortal = input<boolean>(true);

  /**
   * Whether the value of the input is used as `followText`.
   * @default false
   */
  readonly isMatchInputValue = input<boolean>(false);

  /**
   * Index of the option reached with the keyboard.
   * @default null
   */
  readonly keyboardActiveIndex = input<number | null>(null);

  /** DOM id of the listbox. */
  readonly listboxId = input<string>();

  /** `aria-label` of the listbox. */
  readonly listboxLabel = input<string>();

  /**
   * Where the loading indicator is shown.
   * @default 'full'
   */
  readonly loadingPosition = input<DropdownLoadingPosition>('full');

  /** Text shown while loading. */
  readonly loadingText = input<string>();

  /** Maximum height of the list, which scrolls past it. */
  readonly maxHeight = input<number | string>();

  /** Minimum width of the list. */
  readonly minWidth = input<number | string>();

  /**
   * Selection mode.
   * @default 'single'
   */
  readonly mode = input<DropdownMode>('single');

  /** Options. An item that has them is a dropdown. */
  readonly options = input<ReadonlyArray<DropdownOption>>();

  /**
   * Placement of the list.
   * @default 'bottom-start'
   */
  readonly placement = input<Placement>('bottom-start');

  /**
   * Whether the list is as wide as its trigger.
   * @default false
   */
  readonly sameWidth = input<boolean>(false);

  /**
   * Whether the custom scrollbar is initialised late.
   * @default true
   */
  readonly scrollbarDefer = input<boolean | { timeout?: number }>(true);

  /**
   * Whether the native scrollbar is used instead of the custom one.
   * @default false
   */
  readonly scrollbarDisabled = input<boolean>(false);

  /** Maximum width of the scrollable container. */
  readonly scrollbarMaxWidth = input<number | string>();

  /** Further options of the custom scrollbar. */
  readonly scrollbarOptions = input<PartialOptions>();

  /**
   * Whether the list shifts along the cross axis to stay in view.
   * @default true
   */
  readonly shift = input<boolean>(true);

  /**
   * Whether the action area has a line above it.
   * @default false
   */
  readonly showActionShowTopBar = input<boolean>(false);

  /**
   * Whether the action area is shown.
   * @default false
   */
  readonly showDropdownActions = input<boolean>(false);

  /** Status of the list. */
  readonly status = input<DropdownStatus>();

  /** Whether a click on an option toggles it in multiple mode. */
  readonly toggleCheckedOnClick = input<boolean>();

  /**
   * Structure of the options.
   * @default 'default'
   */
  readonly type = input<DropdownType>('default');

  /** Selected value. */
  readonly value = input<ReadonlyArray<string> | string>();

  /** `z-index` of the list. */
  readonly zIndex = input<number | string>();

  /** Whether the list is open. Controls the list when given; otherwise the item remembers its own state. */
  readonly open = input<boolean>();

  /** The item is clicked. For a dropdown item: its trigger asks to open the list. */
  readonly itemClick = output<void>();

  /** The cancel button is clicked. */
  readonly actionCancel = output<void>();

  /** The clear button is clicked. */
  readonly actionClear = output<void>();

  /** The confirm button is clicked. */
  readonly actionConfirm = output<void>();

  /** The custom action button is clicked. */
  readonly actionCustom = output<void>();

  /** The list has closed. */
  readonly close = output<void>();

  /** The pointer enters an option, given by its index. */
  readonly itemHover = output<number>();

  /** The list is scrolled away from its end. */
  readonly leaveBottom = output<void>();

  /** The list has opened. */
  readonly opened = output<void>();

  /** The list is scrolled to its end. */
  readonly reachBottom = output<void>();

  /** An option is selected. */
  readonly select = output<DropdownOption>();

  /** The user opens or closes the list. Update `open` here when it is given. */
  readonly visibilityChange = output<boolean>();

  protected readonly dropdown = new BreadcrumbDropdownState(this.open, {
    close: () => this.close.emit(),
    trigger: () => this.itemClick.emit(),
    visibilityChange: (open) => this.visibilityChange.emit(open),
  });

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, {
      [classes.current]: this.current(),
      [classes.expanded]: !!this.options() && this.dropdown.open(),
    }),
  );

  protected readonly typographyVariant = computed(
    (): 'caption' | 'caption-highlight' =>
      this.current() ? 'caption-highlight' : 'caption',
  );

  protected onClick(_event: MouseEvent): void {
    this.itemClick.emit();
  }
}
