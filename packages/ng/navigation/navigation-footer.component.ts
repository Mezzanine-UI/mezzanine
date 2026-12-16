import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { navigationFooterClasses as classes } from '@mezzanine-ui/core/navigation';
import clsx from 'clsx';
import {
  MZN_NAVIGATION_ACTIVATED,
  NavigationActivatedState,
} from './navigation-context';

/**
 * Footer of the navigation: the user menu on one side, icon buttons marked
 * with `icons` on the other.
 *
 * The width of the icons is measured into `--icons-width`, which the styles
 * use to keep a long user name from pushing them out, as in React.
 *
 * @example
 * ```html
 * import {
 *   MznNavigationFooter,
 *   MznNavigationIconButton,
 *   MznNavigationUserMenu,
 * } from '@mezzanine-ui/ng/navigation';
 *
 * <footer mznNavigationFooter>
 *   <div mznNavigationUserMenu [options]="options">John Doe</div>
 *   <button icons mznNavigationIconButton aria-label="Help" [icon]="icon"></button>
 * </footer>
 * ```
 *
 * @see MznNavigation
 * @see MznNavigationUserMenu
 */
@Component({
  selector: '[mznNavigationFooter]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[style.--icons-width.px]': 'iconsWidth()',
  },
  template: `
    <ng-content />
    <span #iconsEl [class]="iconsClass">
      <ng-content select="[icons]" />
    </span>
  `,
})
export class MznNavigationFooter {
  private readonly navState = inject<NavigationActivatedState>(
    MZN_NAVIGATION_ACTIVATED,
    { optional: true },
  );

  private readonly iconsEl =
    viewChild.required<ElementRef<HTMLElement>>('iconsEl');

  protected readonly iconsWidth = signal(0);

  protected readonly iconsClass = classes.icons;

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, {
      [classes.collapsed]: this.navState?.collapsed,
    }),
  );

  constructor() {
    effect((onCleanup) => {
      const el = this.iconsEl().nativeElement;

      if (typeof ResizeObserver === 'undefined') return;

      const observer = new ResizeObserver(() =>
        this.iconsWidth.set(el.offsetWidth),
      );

      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
  }
}
