import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
} from '@angular/core';
import { pageHeaderClasses as classes } from '@mezzanine-ui/core/page-header';

/**
 * 頁面標頭容器，組合 Breadcrumb 與 ContentHeader。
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
}
