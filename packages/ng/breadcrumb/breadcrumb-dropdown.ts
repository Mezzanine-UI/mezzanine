import { computed, Signal, signal } from '@angular/core';
import type { Placement } from '@floating-ui/dom';
import type {
  DropdownLoadingPosition,
  DropdownMode,
  DropdownOption,
  DropdownStatus,
  DropdownType,
} from '@mezzanine-ui/core/dropdown';
import type { IconDefinition } from '@mezzanine-ui/icons';
import type { DropdownActionButtonProps } from '@mezzanine-ui/ng/dropdown';
import type { PartialOptions } from 'overlayscrollbars';

/**
 * Settings of a breadcrumb item with a dropdown, named as in React's
 * `BreadcrumbDropdownProps`. Those not given keep the defaults of `MznDropdown`.
 */
export interface BreadcrumbDropdownData {
  /** Text of the cancel button. Needs `showDropdownActions`. */
  readonly actionCancelText?: string;
  /** Text of the clear button. Needs `showDropdownActions`. */
  readonly actionClearText?: string;
  /** Text of the confirm button. Needs `showDropdownActions`. */
  readonly actionConfirmText?: string;
  /** Props of the custom action button. */
  readonly actionCustomButtonProps?: DropdownActionButtonProps;
  /** Text of the custom action button. */
  readonly actionText?: string;
  /** Index of the active option. */
  readonly activeIndex?: number | null;
  /** Width of the list. Takes precedence over `sameWidth`. */
  readonly customWidth?: number | string;
  /** Whether every option is disabled. */
  readonly disabled?: boolean;
  /** Icon of the empty state. */
  readonly emptyIcon?: IconDefinition;
  /** Text of the empty state. */
  readonly emptyText?: string;
  /** Whether the list flips to the other side when it does not fit. */
  readonly flip?: boolean;
  /** Text to highlight in the options. */
  readonly followText?: string;
  /** Whether the list is portalled into `document.body`. */
  readonly globalPortal?: boolean;
  /** Whether the value of the input is used as `followText`. */
  readonly isMatchInputValue?: boolean;
  /** Index of the option reached with the keyboard. */
  readonly keyboardActiveIndex?: number | null;
  /** DOM id of the listbox. */
  readonly listboxId?: string;
  /** `aria-label` of the listbox. */
  readonly listboxLabel?: string;
  /** Where the loading indicator is shown. */
  readonly loadingPosition?: DropdownLoadingPosition;
  /** Text shown while loading. */
  readonly loadingText?: string;
  /** Maximum height of the list, which scrolls past it. */
  readonly maxHeight?: number | string;
  /** Minimum width of the list. */
  readonly minWidth?: number | string;
  /** Selection mode. */
  readonly mode?: DropdownMode;
  /** The cancel button is clicked. */
  readonly onActionCancel?: () => void;
  /** The clear button is clicked. */
  readonly onActionClear?: () => void;
  /** The confirm button is clicked. */
  readonly onActionConfirm?: () => void;
  /** The custom action button is clicked. */
  readonly onActionCustom?: () => void;
  /** The list has closed. */
  readonly onClose?: () => void;
  /** The pointer enters an option, given by its index. */
  readonly onItemHover?: (index: number) => void;
  /** The list is scrolled away from its end. */
  readonly onLeaveBottom?: () => void;
  /** The list has opened. */
  readonly onOpen?: () => void;
  /** The list is scrolled to its end. */
  readonly onReachBottom?: () => void;
  /** An option is selected. */
  readonly onSelect?: (option: DropdownOption) => void;
  /** The user opens or closes the list. Update `open` here when it is given. */
  readonly onVisibilityChange?: (open: boolean) => void;
  /** Whether the list is open. Controls the list when given; otherwise the item remembers its own state. */
  readonly open?: boolean;
  /** Options. An item that has them is a dropdown. */
  readonly options?: ReadonlyArray<DropdownOption>;
  /** Placement of the list. */
  readonly placement?: Placement;
  /** Whether the list is as wide as its trigger. */
  readonly sameWidth?: boolean;
  /** Whether the custom scrollbar is initialised late. */
  readonly scrollbarDefer?: boolean | { timeout?: number };
  /** Whether the native scrollbar is used instead of the custom one. */
  readonly scrollbarDisabled?: boolean;
  /** Maximum width of the scrollable container. */
  readonly scrollbarMaxWidth?: number | string;
  /** Further options of the custom scrollbar. */
  readonly scrollbarOptions?: PartialOptions;
  /** Whether the list shifts along the cross axis to stay in view. */
  readonly shift?: boolean;
  /** Whether the action area has a line above it. */
  readonly showActionShowTopBar?: boolean;
  /** Whether the action area is shown. */
  readonly showDropdownActions?: boolean;
  /** Status of the list. */
  readonly status?: DropdownStatus;
  /** Whether a click on an option toggles it in multiple mode. */
  readonly toggleCheckedOnClick?: boolean;
  /** Structure of the options. */
  readonly type?: DropdownType;
  /** Selected value. */
  readonly value?: ReadonlyArray<string> | string;
  /** `z-index` of the list. */
  readonly zIndex?: number | string;
}

/** What a dropdown item reports as its list opens and closes. */
interface BreadcrumbDropdownEvents {
  /** The list has closed. */
  close(): void;
  /** The trigger asks to open the list. */
  trigger(): void;
  /** The user opens or closes the list. */
  visibilityChange(open: boolean): void;
}

/**
 * Open state of a dropdown item, as React's `Dropdown` keeps it: the item
 * follows `open` when it is given and remembers its own state otherwise.
 * `MznDropdown` itself only follows its `open` input.
 *
 * @internal
 */
export class BreadcrumbDropdownState {
  private readonly ownOpen = signal(false);

  readonly open = computed(
    (): boolean => this.controlledOpen() ?? this.ownOpen(),
  );

  constructor(
    private readonly controlledOpen: Signal<boolean | undefined>,
    private readonly events: BreadcrumbDropdownEvents,
  ) {}

  toggle(): void {
    this.request(!this.open());
  }

  request(open: boolean): void {
    this.ownOpen.set(open);

    if (open) this.events.trigger();

    this.events.visibilityChange(open);
  }

  /**
   * `MznDropdown` reports a change that has happened, and also uses this event
   * to ask for an opening with the arrow keys.
   */
  onListVisibilityChange(open: boolean): void {
    if (open !== this.open()) {
      this.request(open);
    } else if (!open) {
      this.events.close();
    }
  }
}
