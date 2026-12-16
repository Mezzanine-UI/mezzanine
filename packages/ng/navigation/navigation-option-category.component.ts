import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { navigationOptionCategoryClasses as classes } from '@mezzanine-ui/core/navigation';

/** Mirrors React's `useId()` for the category title / nested-list association. */
let nextCategoryTitleId = 0;

/**
 * A titled group of `MznNavigationOption` inside the side navigation.
 *
 * Renders the title and a nested list labelled by it. Wrap hand-written
 * options in an `<ng-container>`: Angular closes an `<li>` as soon as another
 * `<li>` opens directly inside it. Options rendered by `@for` need no wrapper.
 *
 * @example
 * ```html
 * import { MznNavigationOptionCategory, MznNavigationOption } from '@mezzanine-ui/ng/navigation';
 *
 * <li mznNavigationOptionCategory title="Admin">
 *   <ng-container>
 *     <li mznNavigationOption title="Users"></li>
 *     <li mznNavigationOption title="Roles"></li>
 *   </ng-container>
 * </li>
 * ```
 *
 * @see MznNavigation
 * @see MznNavigationOption
 */
@Component({
  selector: 'li[mznNavigationOptionCategory]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass',
    '[attr.title]': 'null',
  },
  template: `
    <span [class]="titleClass" [id]="titleId">{{ title() }}</span>
    <ul [attr.aria-labelledby]="titleId">
      <ng-content />
    </ul>
  `,
})
export class MznNavigationOptionCategory {
  protected readonly hostClass = classes.host;
  protected readonly titleClass = classes.title;
  /**
   * `role="menuitem"` used to sit on this `<li>`. It requires a
   * menu/menubar/group ancestor that Navigation never renders, and it overrode
   * the implicit `listitem`, leaving the parent `<ul>` with a non-listitem
   * child. The native list semantics are already correct; the title id below
   * keeps the grouping explicit via `aria-labelledby`.
   */
  protected readonly titleId = `mzn-navigation-option-category-${nextCategoryTitleId++}`;

  /** 分類標題。 */
  readonly title = input.required<string>();
}
