import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { navigationUserMenuClasses as classes } from '@mezzanine-ui/core/navigation';
import { isImeComposing } from '@mezzanine-ui/core/utils';
import { type Placement } from '@floating-ui/dom';
import {
  ChevronDownIcon,
  type IconDefinition,
  UserIcon,
} from '@mezzanine-ui/icons';
import clsx from 'clsx';
import type { PartialOptions } from 'overlayscrollbars';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import {
  type DropdownActionButtonProps,
  MznDropdown,
} from '@mezzanine-ui/ng/dropdown';
import { MznTooltip } from '@mezzanine-ui/ng/tooltip';
import type {
  DropdownInputPosition,
  DropdownLoadingPosition,
  DropdownMode,
  DropdownOption,
  DropdownStatus,
} from '@mezzanine-ui/core/dropdown';
import { MZN_NAVIGATION_ACTIVATED } from './navigation-context';

/** Tooltip distance from the content: the 8px gap plus the button's padding. */
const TOOLTIP_OFFSET = 8 + 8;
const COLLAPSED_TOOLTIP_OFFSET = 8 + 6;

/**
 * User menu of the navigation footer: an avatar, the projected user name and a
 * dropdown list of `options`.
 *
 * Mirrors React `NavigationUserMenu`: a `MznDropdown` wrapped around the
 * button, so every Dropdown input and output is available here. The host
 * element is `display: contents` and generates no box; size the surrounding
 * layout instead of the host. The user name appears in a tooltip while the
 * navigation is collapsed or the name is truncated.
 *
 * @example
 * ```html
 * import { MznNavigationUserMenu } from '@mezzanine-ui/ng/navigation';
 *
 * <footer mznNavigationFooter>
 *   <div
 *     mznNavigationUserMenu
 *     imgSrc="/avatar.png"
 *     [options]="options"
 *     (select)="onSelect($event)"
 *   >John Doe</div>
 * </footer>
 * ```
 *
 * @see MznNavigation
 * @see MznDropdown
 */
@Component({
  selector: 'div[mznNavigationUserMenu]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznDropdown, MznIcon, MznTooltip, NgTemplateOutlet],
  host: {
    '[style.display]': "'contents'",
    '[attr.actionCancelText]': 'null',
    '[attr.actionClearText]': 'null',
    '[attr.actionConfirmText]': 'null',
    '[attr.actionCustomButtonProps]': 'null',
    '[attr.actionText]': 'null',
    '[attr.activeIndex]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.collapsedPlacement]': 'null',
    '[attr.customWidth]': 'null',
    '[attr.disabled]': 'null',
    '[attr.emptyIcon]': 'null',
    '[attr.emptyText]': 'null',
    '[attr.flip]': 'null',
    '[attr.followText]': 'null',
    '[attr.globalPortal]': 'null',
    '[attr.id]': 'null',
    '[attr.imgSrc]': 'null',
    '[attr.inputPosition]': 'null',
    '[attr.isMatchInputValue]': 'null',
    '[attr.keyboardActiveIndex]': 'null',
    '[attr.listboxId]': 'null',
    '[attr.listboxLabel]': 'null',
    '[attr.loadingPosition]': 'null',
    '[attr.loadingText]': 'null',
    '[attr.maxHeight]': 'null',
    '[attr.minWidth]': 'null',
    '[attr.mode]': 'null',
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
    '[attr.toggleCheckedOnClick]': 'null',
    '[attr.value]': 'null',
    '[attr.zIndex]': 'null',
  },
  template: `
    <ng-template #trigger>
      <button
        #menuBtn
        type="button"
        [attr.mznDropdownHeader]="inputPosition() === 'inside' ? '' : null"
        [attr.aria-label]="resolvedAriaLabel() ?? null"
        [class]="hostClasses()"
        (click)="setOpen(!isOpen())"
        (keydown)="onButtonKeyDown($event)"
      >
        <span
          [class]="classes.content"
          [mznTooltip]="tooltipTitle()"
          [tooltipOffset]="tooltipOffset()"
          [tooltipPlacement]="collapsed() ? 'right' : 'top'"
        >
          <span [class]="classes.avatar">
            @if (!imgError() && imgSrc()) {
              <img
                [src]="imgSrc()!"
                alt="User avatar"
                [class]="classes.avatar"
                (error)="imgError.set(true)"
              />
            } @else {
              <i mznIcon [icon]="userIcon"></i>
            }
          </span>
          <span [class]="classes.userName">
            <span #userNameEl>
              <ng-content />
            </span>
          </span>
          <i mznIcon [class]="classes.icon" [icon]="chevronDownIcon"></i>
        </span>
      </button>
    </ng-template>
    <div
      mznDropdown
      [actionCancelText]="actionCancelText()"
      [actionClearText]="actionClearText()"
      [actionConfirmText]="actionConfirmText()"
      [actionCustomButtonProps]="actionCustomButtonProps()"
      [actionText]="actionText()"
      [activeIndex]="activeIndex()"
      [anchor]="menuBtn() ?? null"
      [customWidth]="customWidth()"
      [disabled]="disabled()"
      [emptyIcon]="emptyIcon()"
      [emptyText]="emptyText()"
      [flip]="flip()"
      [followText]="followText()"
      [globalPortal]="globalPortal()"
      [id]="id()"
      [inputPosition]="inputPosition()"
      [isMatchInputValue]="isMatchInputValue()"
      [keyboardActiveIndex]="keyboardActiveIndex()"
      [listboxId]="listboxId()"
      [listboxLabel]="listboxLabel()"
      [loadingPosition]="loadingPosition()"
      [loadingText]="loadingText()"
      [maxHeight]="maxHeight()"
      [minWidth]="minWidth()"
      [mode]="mode()"
      [open]="isOpen()"
      [options]="options()"
      [placement]="currentPlacement()"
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
      [value]="value()"
      [zIndex]="zIndex()"
      (actionCancel)="actionCancel.emit()"
      (actionClear)="actionClear.emit()"
      (actionConfirm)="actionConfirm.emit()"
      (actionCustom)="actionCustom.emit()"
      (close)="setOpen(false)"
      (itemHover)="itemHover.emit($event)"
      (leaveBottom)="leaveBottom.emit()"
      (reachBottom)="reachBottom.emit()"
      (scroll)="scroll.emit($event)"
      (select)="handleSelect($event)"
      (visibilityChange)="onOpenChanged($event)"
    >
      <!-- The Dropdown puts its header in the list while it is open. -->
      @if (inputPosition() === 'inside') {
        <ng-container mznDropdownHeader [ngTemplateOutlet]="trigger" />
      } @else {
        <ng-container [ngTemplateOutlet]="trigger" />
      }
    </div>
  `,
})
export class MznNavigationUserMenu {
  protected readonly classes = classes;
  protected readonly userIcon = UserIcon;
  protected readonly chevronDownIcon = ChevronDownIcon;

  private readonly navigation = inject(MZN_NAVIGATION_ACTIVATED, {
    optional: true,
  });
  protected readonly menuBtn =
    viewChild<ElementRef<HTMLButtonElement>>('menuBtn');
  private readonly userNameEl =
    viewChild<ElementRef<HTMLSpanElement>>('userNameEl');

  /**
   * Accessible name for the trigger button. Defaults to the projected user
   * name when that is plain text — the name is hidden while the navigation is
   * collapsed, which would otherwise leave the button with only an avatar —
   * and to `'User menu'` when nothing is projected. Mirrors React
   * `NavigationUserMenu`'s `aria-label` prop; it lands on the inner button,
   * not on the host.
   */
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });

  /** 使用者頭像圖片 URL。未提供或載入失敗時會 fallback 到 user icon。 */
  readonly imgSrc = input<string>();

  /**
   * 下拉選單項目。使用 `DropdownOption`（與 `MznDropdown` 相同）以
   * 保持整個 design system 對 menu item 定義的一致。
   */
  readonly options = input<ReadonlyArray<DropdownOption>>([]);

  /**
   * 展開時的下拉選單 placement。
   * @default 'top-end'
   */
  readonly placement = input<Placement>('top-end');

  /**
   * 導覽列收合狀態下的下拉選單 placement。
   * @default 'right-end'
   */
  readonly collapsedPlacement = input<Placement>('right-end');

  /** Cancel button text; needs `showDropdownActions`. */
  readonly actionCancelText = input<string>();

  /** Clear button text; needs `showDropdownActions`. */
  readonly actionClearText = input<string>();

  /** Confirm button text; needs `showDropdownActions`. */
  readonly actionConfirmText = input<string>();

  /** Props of the custom action button. */
  readonly actionCustomButtonProps = input<DropdownActionButtonProps>();

  /** Custom action button text. */
  readonly actionText = input<string>();

  /**
   * Index of the hovered option.
   * @default null
   */
  readonly activeIndex = input<number | null>(null);

  /** Width of the list; wins over `sameWidth`. */
  readonly customWidth = input<number | string>();

  /**
   * Whether the options are disabled.
   * @default false
   */
  readonly disabled = input(false);

  /** Icon of the empty status. */
  readonly emptyIcon = input<IconDefinition>();

  /** Text of the empty status. */
  readonly emptyText = input<string>();

  /**
   * Whether the list flips to the other side when it runs out of room.
   * @default false
   */
  readonly flip = input(false);

  /** Keyword highlighted in the options. */
  readonly followText = input<string>();

  /**
   * Whether the list renders in the global portal.
   * @default true
   */
  readonly globalPortal = input(true);

  /** DOM id of the Dropdown root. */
  readonly id = input<string>();

  /**
   * Where the button sits while the list is open.
   * - `'outside'` — the list pops up next to the button.
   * - `'inside'` — the list opens in place, with the button as its header.
   * @default 'outside'
   */
  readonly inputPosition = input<DropdownInputPosition>('outside');

  /**
   * Mirrors React's Dropdown prop. It highlights the text of an input trigger
   * in the options, so it has no visible effect on this menu's button.
   * @default false
   */
  readonly isMatchInputValue = input(false);

  /**
   * Index of the option highlighted by the keyboard.
   * @default null
   */
  readonly keyboardActiveIndex = input<number | null>(null);

  /** DOM id of the listbox. */
  readonly listboxId = input<string>();

  /** Accessible name of the listbox. */
  readonly listboxLabel = input<string>();

  /**
   * Where the loading status shows.
   * @default 'full'
   */
  readonly loadingPosition = input<DropdownLoadingPosition>('full');

  /** Text of the loading status. */
  readonly loadingText = input<string>();

  /** Maximum height of the list. */
  readonly maxHeight = input<number | string>();

  /** Minimum width of the list. */
  readonly minWidth = input<number | string>();

  /**
   * Selection mode.
   * @default 'single'
   */
  readonly mode = input<DropdownMode>('single');

  /**
   * Whether the list is as wide as the button.
   * @default false
   */
  readonly sameWidth = input(false);

  /**
   * Whether to defer the custom scrollbar's initialization, which can improve
   * the first render.
   * @default true
   */
  readonly scrollbarDefer = input<boolean | { timeout?: number }>(true);

  /**
   * Whether to scroll the list natively instead of with the custom scrollbar,
   * which is used when `maxHeight` is set.
   * @default false
   */
  readonly scrollbarDisabled = input(false);

  /** Maximum width of the scrollable list; a number is in pixels. */
  readonly scrollbarMaxWidth = input<number | string>();

  /**
   * Extra options for the custom scrollbar. Bind a stable reference, such as a
   * component field: an object built by a method or getter in the template is a
   * new one on every change detection and updates the scrollbar each time.
   * @see {@link https://kingsora.github.io/OverlayScrollbars/#!documentation/options OverlayScrollbars Options}
   */
  readonly scrollbarOptions = input<PartialOptions>();

  /**
   * Whether the list is pushed back inside the viewport.
   * @default true
   */
  readonly shift = input(true);

  /**
   * Whether the action area has a top bar.
   * @default false
   */
  readonly showActionShowTopBar = input(false);

  /**
   * Whether the action area shows.
   * @default false
   */
  readonly showDropdownActions = input(false);

  /** Async status of the list. */
  readonly status = input<DropdownStatus>();

  /** Whether a click toggles the checked state of an option. */
  readonly toggleCheckedOnClick = input<boolean>();

  /** Selected option id(s). */
  readonly value = input<ReadonlyArray<string> | string>();

  /** z-index of the list. */
  readonly zIndex = input<number | string>();

  /**
   * Whether the menu is open. Leave it out to let the component keep its own
   * state; set it to control the menu through `visibilityChange`.
   */
  readonly open = input<boolean>();

  /** Emits when the cancel button is clicked. */
  readonly actionCancel = output<void>();

  /** Emits when the clear button is clicked. */
  readonly actionClear = output<void>();

  /** Emits when the confirm button is clicked. */
  readonly actionConfirm = output<void>();

  /** Emits when the custom action button is clicked. */
  readonly actionCustom = output<void>();

  /** Emits the index of the hovered option. */
  readonly itemHover = output<number>();

  /** Emits when the list scrolls away from its bottom. */
  readonly leaveBottom = output<void>();

  /** Emits when the list reaches its bottom. */
  readonly reachBottom = output<void>();

  /** Emits while the list scrolls. */
  readonly scroll = output<{ scrollTop: number; maxScrollTop: number }>();

  /** Emits once the menu has closed. */
  readonly close = output<void>();

  /**
   * Emits once the menu has closed.
   * @deprecated Use `(close)` instead.
   */
  readonly closed = output<void>();

  /** Emits once the menu has opened; `open` is taken by the input. */
  readonly opened = output<void>();

  /**
   * Emits the picked option.
   * @deprecated Use `(select)` instead.
   */
  readonly optionSelected = output<DropdownOption>();

  /** Emits the picked option. */
  readonly select = output<DropdownOption>();

  /** Emits the requested state: `true` to open the menu, `false` to close it. */
  readonly visibilityChange = output<boolean>();

  protected readonly imgError = signal(false);
  private readonly internalOpen = signal(false);
  protected readonly isOpen = computed(
    (): boolean => this.open() ?? this.internalOpen(),
  );
  /** Text of the projected user name, shown in the tooltip. */
  private readonly projectedName = signal<string | undefined>(undefined);
  protected readonly userNameOverflow = signal(false);

  /**
   * Accessible name derived from the projected user name, following React:
   * plain text → that text; element content → none; nothing → 'User menu'.
   */
  private readonly projectedNameLabel = signal<string | undefined>(undefined);

  protected readonly resolvedAriaLabel = computed(
    (): string | undefined => this.ariaLabel() ?? this.projectedNameLabel(),
  );

  protected readonly collapsed = computed(
    (): boolean => this.navigation?.collapsed ?? false,
  );

  protected readonly currentPlacement = computed(
    (): Placement =>
      this.collapsed() ? this.collapsedPlacement() : this.placement(),
  );

  protected readonly tooltipOffset = computed((): number =>
    this.collapsed() ? COLLAPSED_TOOLTIP_OFFSET : TOOLTIP_OFFSET,
  );

  protected readonly tooltipTitle = computed((): string | undefined =>
    (this.collapsed() || this.userNameOverflow()) && !this.isOpen()
      ? this.projectedName()
      : undefined,
  );

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, this.isOpen() && classes.open),
  );

  constructor() {
    // A truncated user name shows in full in the tooltip.
    effect((onCleanup) => {
      const el = this.userNameEl()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => {
        this.userNameOverflow.set(el.scrollWidth > el.offsetWidth);
      });
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
    // Derive the default accessible name from the projected content, and keep
    // it in sync when that content changes.
    effect((onCleanup) => {
      const el = this.userNameEl()?.nativeElement;
      if (!el) return;
      const sync = (): void => {
        this.projectedName.set(el.textContent?.trim() || undefined);
        this.projectedNameLabel.set(this.labelFromProjectedName(el));
      };
      sync();
      if (typeof MutationObserver === 'undefined') return;
      const observer = new MutationObserver(sync);
      observer.observe(el, {
        characterData: true,
        childList: true,
        subtree: true,
      });
      onCleanup(() => observer.disconnect());
    });
  }

  private labelFromProjectedName(el: HTMLElement): string | undefined {
    if (el.children.length > 0) return undefined;
    const text = el.textContent?.trim() ?? '';

    return text || 'User menu';
  }

  protected setOpen(next: boolean): void {
    if (next === this.isOpen()) return;

    this.internalOpen.set(next);
    this.visibilityChange.emit(next);
  }

  /** Runs once the menu has actually opened or closed, also when controlled. */
  protected onOpenChanged(open: boolean): void {
    if (open) {
      this.opened.emit();

      return;
    }

    this.close.emit();
    this.closed.emit();
  }

  protected handleSelect(option: DropdownOption): void {
    this.select.emit(option);
    this.optionSelected.emit(option);
  }

  /** Arrow keys open the closed menu; MznDropdown handles the keys once open. */
  protected onButtonKeyDown(event: KeyboardEvent): void {
    if (this.isOpen() || isImeComposing(event)) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    event.preventDefault();
    this.setOpen(true);
  }
}
