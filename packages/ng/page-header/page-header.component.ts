import {
  effect,
  contentChild,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
} from '@angular/core';
import { pageHeaderClasses as classes } from '@mezzanine-ui/core/page-header';
import {
  MZN_PARENT_SIZE,
  type ParentSizeContext,
} from '@mezzanine-ui/ng/_internal';
import { MznContentHeader } from '@mezzanine-ui/ng/content-header';

/**
 * 頁面標頭容器，組合 Breadcrumb 與 ContentHeader。
 *
 * The ContentHeader placed directly inside is always `main`; another `size` of
 * its own is ignored with a console warning.
 *
 * @example
 * ```html
 * import { MznPageHeader } from '@mezzanine-ui/ng/page-header';
 *
 * <header mznPageHeader>
 *   <nav mznBreadcrumb>...</nav>
 *   <header mznContentHeader>...</header>
 * </header>
 * ```
 */
@Component({
  selector: '[mznPageHeader]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MZN_PARENT_SIZE,
      useFactory: ({
        nativeElement,
      }: ElementRef<HTMLElement>): ParentSizeContext => ({
        isChild: (element) => element.parentElement === nativeElement,
        only: ['content-header'],
        size: () => 'main',
      }),
      deps: [ElementRef],
    },
  ],
  host: {
    '[attr.role]': 'hostRole',
    '[class]': 'hostClass',
  },
  template: `<ng-content />`,
})
export class MznPageHeader {
  /**
   * React renders a bare `<header>`, whose implicit role is already `banner`;
   * the explicit role is only set when the host is another element.
   */
  protected readonly hostRole: string | null =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName ===
    'HEADER'
      ? null
      : 'banner';

  protected readonly hostClass = classes.host;

  private readonly contentHeader = contentChild(MznContentHeader, {
    descendants: false,
  });

  constructor() {
    effect(() => {
      const size = this.contentHeader()?.size();

      if (size !== undefined && size !== 'main') {
        console.warn(
          '[Mezzanine][PageHeader] ContentHeader size prop will be overridden to "main".',
        );
      }
    });
  }
}
