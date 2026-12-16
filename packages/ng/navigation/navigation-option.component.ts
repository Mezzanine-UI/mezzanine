import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  linkedSignal,
  OnInit,
  output,
  signal,
  Type,
  viewChild,
} from '@angular/core';
import { navigationOptionClasses as classes } from '@mezzanine-ui/core/navigation';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  IconDefinition,
} from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznTooltip } from '@mezzanine-ui/ng/tooltip';
import { MznCollapse } from '@mezzanine-ui/ng/transition';
import { MznNavigationAnchorOutlet } from './navigation-anchor-outlet.directive';
import {
  MZN_NAVIGATION_ACTIVATED,
  MZN_NAVIGATION_OPTION_LEVEL,
  NavigationActivatedState,
  NavigationOptionLevel,
} from './navigation-context';

/** Same distance as React: the default gap (8) plus the item's padding (6). */
const TOOLTIP_OFFSET = 8 + 6;

/**
 * An option of the side navigation: a link, or a toggle for nested options.
 *
 * Reads the activated path and its own level from `MZN_NAVIGATION_ACTIVATED`
 * and `MZN_NAVIGATION_OPTION_LEVEL`. While the navigation is collapsed, or
 * when the title is cut off, the full title shows in a tooltip.
 *
 * Angular closes an `<li>` as soon as another `<li>` opens directly inside it,
 * so wrap hand-written nested options in an `<ng-container>`. Options rendered
 * by `@for` or `@if` need no wrapper. A `navBadge` stays outside the wrapper.
 *
 * @example
 * ```html
 * import { MznNavigationOption } from '@mezzanine-ui/ng/navigation';
 *
 * <li mznNavigationOption title="Home" href="/" [icon]="homeIcon"></li>
 * <li mznNavigationOption title="Settings" [icon]="settingsIcon" [hasChildren]="true">
 *   <ng-container>
 *     <li mznNavigationOption title="General" href="/settings/general"></li>
 *     <li mznNavigationOption title="Security" href="/settings/security"></li>
 *   </ng-container>
 * </li>
 * ```
 *
 * @see MznNavigation
 * @see MznNavigationOptionCategory
 */
@Component({
  selector: 'li[mznNavigationOption]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MznCollapse,
    MznIcon,
    MznNavigationAnchorOutlet,
    MznTooltip,
    NgTemplateOutlet,
  ],
  providers: [
    {
      provide: MZN_NAVIGATION_OPTION_LEVEL,
      useExisting: forwardRef(() => MznNavigationOption),
    },
  ],
  host: {
    '[class]': 'hostClasses()',
    '[attr.anchorComponent]': 'null',
    '[attr.data-id]': 'currentKey()',
    '[attr.href]': 'null',
    '[attr.optionId]': 'null',
    '[attr.title]': 'null',
  },
  template: `
    <!--
      Declared once and stamped into whichever branch renders: the badge slot
      is a selected <ng-content>, and Angular would only bind it to one of two
      duplicated declarations.
    -->
    <ng-template #optionContent>
      @if (icon()) {
        <i mznIcon [class]="iconClass" [icon]="icon()!"></i>
      }
      <span [class]="titleWrapperClass">
        <span #titleEl [class]="titleClass">{{ displayTitle() }}</span>
      </span>
      <ng-content select="[navBadge]" />
      @if (hasChildren()) {
        <i mznIcon [class]="toggleIconClass" [icon]="toggleIcon()"></i>
      }
    </ng-template>
    @if (customAnchor(); as anchor) {
      <ng-container
        [mznNavigationAnchorOutlet]="anchor"
        [content]="optionContent"
        [contentClass]="contentClasses()"
        [href]="href()"
        [label]="contentLabel()"
        [tooltip]="tooltipTitle()"
        [tooltipOffset]="tooltipOffset"
        [tooltipPlacement]="tooltipPlacement()"
        (activate)="onTriggerClick()"
      />
    } @else if (isAnchor()) {
      <!--
        A leaf option with an href is a link, so render a real anchor and let
        it carry the native link role. Mirrors React NavigationOption, which
        renders its Component as 'a' when href is set and there are no sub-options.
      -->
      <a
        [attr.aria-label]="contentLabel()"
        [class]="contentClasses()"
        [mznTooltip]="tooltipTitle()"
        [tooltipOffset]="tooltipOffset"
        [tooltipPlacement]="tooltipPlacement()"
        [href]="href()"
        tabindex="0"
        (click)="onTriggerClick()"
      >
        <ng-container [ngTemplateOutlet]="optionContent" />
      </a>
    } @else {
      <!--
        A side navigation is a set of links, not a menu widget, so this must
        not claim the menuitem role (which also requires a menu/menubar/group
        ancestor that Navigation does not render). This element is activated
        by click and by Enter/Space below, which is exactly the button
        contract.
      -->
      <div
        [attr.aria-label]="contentLabel()"
        [class]="contentClasses()"
        [mznTooltip]="tooltipTitle()"
        [tooltipOffset]="tooltipOffset"
        [tooltipPlacement]="tooltipPlacement()"
        role="button"
        [attr.aria-expanded]="hasChildren() ? open() : null"
        tabindex="0"
        (click)="onTriggerClick()"
        (keydown.enter)="onTriggerClick()"
        (keydown.space)="onTriggerClick(); $event.preventDefault()"
      >
        <ng-container [ngTemplateOutlet]="optionContent" />
      </div>
    }
    @if (childrenMounted() && hasChildren() && !collapsed()) {
      <div
        mznCollapse
        [class]="childrenWrapperClass"
        [in]="open()"
        (onExited)="childrenMounted.set(false)"
      >
        <ul [class]="groupClass">
          <ng-content />
        </ul>
      </div>
    }
  `,
})
export class MznNavigationOption implements NavigationOptionLevel, OnInit {
  private readonly navState = inject<NavigationActivatedState>(
    MZN_NAVIGATION_ACTIVATED,
    { optional: true },
  );
  private readonly parentLevel = inject<NavigationOptionLevel>(
    MZN_NAVIGATION_OPTION_LEVEL,
    { optional: true, skipSelf: true },
  );

  protected readonly childrenWrapperClass = classes.childrenWrapper;
  protected readonly iconClass = classes.icon;
  protected readonly groupClass = classes.group;
  protected readonly titleClass = classes.title;
  protected readonly titleWrapperClass = classes.titleWrapper;
  protected readonly toggleIconClass = classes.toggleIcon;
  protected readonly tooltipOffset = TOOLTIP_OFFSET;

  private readonly titleEl = viewChild<ElementRef<HTMLElement>>('titleEl');

  protected readonly open = signal(false);

  protected readonly collapsed = computed(
    (): boolean => this.navState?.collapsed ?? false,
  );

  /**
   * Keeps the sub-options mounted until they have folded. A collapsed
   * navigation does not render them, so there is nothing left to fold then.
   *
   * Read it first in a condition: it is lazy, and has to see every change.
   */
  protected readonly childrenMounted = linkedSignal<
    { collapsed: boolean; open: boolean },
    boolean
  >({
    source: () => ({ collapsed: this.collapsed(), open: this.open() }),
    computation: ({ collapsed, open }, previous) =>
      open ||
      (!collapsed && !previous?.source.collapsed && (previous?.value ?? false)),
  });

  /** Whether the title is cut off by its container. */
  private readonly titleOverflow = signal(false);

  /**
   * 是否為啟用狀態（手動覆蓋）。
   */
  readonly active = input<boolean>();

  /**
   * Component that renders this option's link instead of a plain `<a>`, for an
   * option with an `href` and no sub-options. Wins over the navigation's
   * `optionsAnchorComponent`.
   *
   * It needs an `a[...]` selector, an `href` input and an `<ng-content />`.
   */
  readonly anchorComponent = input<Type<unknown>>();

  /**
   * 是否有子選項。
   * @default false
   */
  readonly hasChildren = input(false);

  /**
   * 葉節點且有 href 時渲染真正的 `<a>`，讓它帶原生 link 角色。
   * 對齊 React `NavigationOption` 的 `href && !hasSubOptions ? 'a' : 'div'`。
   */
  protected readonly isAnchor = computed(
    (): boolean => Boolean(this.href()) && !this.hasChildren(),
  );

  protected readonly customAnchor = computed((): Type<unknown> | undefined =>
    this.isAnchor()
      ? (this.anchorComponent() ?? this.navState?.optionsAnchorComponent)
      : undefined,
  );

  /** 連結目標。 */
  readonly href = input<string>();

  /** 圖示。 */
  readonly icon = input<IconDefinition>();

  /** 選項唯一識別碼。 */
  readonly optionId = input<string>();

  /** 選項標題。 */
  readonly title = input.required<string>();

  /**
   * 預設展開。
   * @default false
   */
  readonly defaultOpen = input(false);

  /** 觸發點擊事件。 */
  readonly triggerClick = output<{
    path: readonly string[];
    key: string;
    href?: string;
  }>();

  readonly currentLevel = computed(
    (): number => (this.parentLevel?.level ?? 0) + 1,
  );

  readonly currentKey = computed(
    (): string => this.optionId() || this.title() || this.href() || '',
  );

  readonly currentPath = computed((): readonly string[] => [
    ...(this.parentLevel?.path ?? []),
    this.currentKey(),
  ]);

  /** Implements NavigationOptionLevel. */
  get level(): number {
    return this.currentLevel();
  }

  /** Implements NavigationOptionLevel. */
  get path(): readonly string[] {
    return this.currentPath();
  }

  protected readonly toggleIcon = computed(() =>
    this.open() ? ChevronUpIcon : ChevronDownIcon,
  );

  protected readonly displayTitle = computed((): string => {
    const title = this.title();

    if (this.navState?.collapsed && !this.icon()) {
      return Array.from(title).slice(0, 2).join('');
    }

    return title;
  });

  /**
   * While collapsed the title is hidden or cut to two characters, so the
   * control is named by its full title.
   */
  protected readonly contentLabel = computed((): string | null =>
    this.collapsed() ? this.title() : null,
  );

  protected readonly tooltipPlacement = computed((): 'right' | 'top' =>
    this.collapsed() ? 'right' : 'top',
  );

  protected readonly tooltipTitle = computed((): string | undefined =>
    this.collapsed() || this.titleOverflow() ? this.title() : undefined,
  );

  /**
   * 是否符合目前的搜尋關鍵字；空關鍵字時恆為 true。
   * 對應 React NavigationOption 內部的 `filter` useState（title/href includes 比對）。
   */
  protected readonly matchesFilter = computed((): boolean => {
    const filterText = this.navState?.filterText ?? '';

    if (!filterText) return true;

    return (
      this.title().includes(filterText) ||
      (this.href()?.includes(filterText) ?? false)
    );
  });

  protected readonly hostClasses = computed((): string => {
    const key = this.currentKey();
    const level = this.currentLevel();
    const activatedPath = this.navState?.activatedPath ?? [];
    const isActive = this.active() ?? activatedPath[level - 1] === key;
    const collapsed = this.navState?.collapsed;

    return clsx(classes.host, {
      [classes.open]: this.open(),
      [classes.basic]: !this.hasChildren(),
      [classes.active]: isActive,
      [classes.collapsed]: collapsed,
      [classes.hidden]: !collapsed && !this.matchesFilter(),
    });
  });

  protected readonly contentClasses = computed((): string =>
    clsx(classes.content, classes.level(this.currentLevel())),
  );

  constructor() {
    // Auto-open when the activated path matches or is a descendant of
    // this option's current path (prefix match). Mirrors React's
    // `useEffect` in `NavigationOption.tsx` that listens to
    // `activatedPathKey`.
    effect(() => {
      const activatedPath = this.navState?.activatedPath;

      if (!activatedPath || activatedPath.length === 0) return;

      const current = this.currentPath();

      if (current.length === 0 || current.length > activatedPath.length) {
        return;
      }

      for (let i = 0; i < current.length; i += 1) {
        if (current[i] !== activatedPath[i]) return;
      }

      this.open.set(true);
    });

    // Runs after render, so a new title is measured with its own width.
    afterRenderEffect((onCleanup) => {
      this.displayTitle();

      const el = this.titleEl()?.nativeElement;

      if (!el) return;

      const checkOverflow = (): void =>
        this.titleOverflow.set(el.scrollWidth > el.clientWidth);

      checkOverflow();

      if (typeof ResizeObserver === 'undefined') return;

      const observer = new ResizeObserver(checkOverflow);

      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
  }

  ngOnInit(): void {
    // Inputs are not set yet in the constructor.
    if (this.defaultOpen()) this.open.set(true);
  }

  protected onTriggerClick(): void {
    if (this.hasChildren()) {
      this.open.update((v) => !v);
    }

    this.triggerClick.emit({
      path: this.currentPath(),
      key: this.currentKey(),
      href: this.href(),
    });

    if (!this.hasChildren() && this.navState) {
      this.navState.setActivatedPath(this.currentPath());
    }

    if (this.navState?.collapsed) {
      this.navState.handleCollapseChange(false);
    }
  }
}
