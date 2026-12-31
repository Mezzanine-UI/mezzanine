import {
  ElementRef,
  ChangeDetectionStrategy,
  Component,
  computed,
} from '@angular/core';
import { sectionClasses as classes } from '@mezzanine-ui/core/section';
import {
  MZN_PARENT_SIZE,
  type ParentSizeContext,
} from '@mezzanine-ui/ng/_internal';

/**
 * 區段容器元件，組合 ContentHeader、FilterArea、Tab 與主要內容。
 *
 * 透過 content projection 的具名插槽將子元件投影至對應位置，
 * 主要內容包裹在 `__content` 容器中。
 *
 * The ContentHeader and the FilterArea placed directly inside are always
 * `sub`; a `size` of their own is ignored.
 *
 * @example
 * ```html
 * import { MznSection } from '@mezzanine-ui/ng/section';
 * import { MznContentHeader } from '@mezzanine-ui/ng/content-header';
 *
 * <div mznSection>
 *   <header mznContentHeader title="區段標題"></header>
 *   <div>主要內容</div>
 * </div>
 * ```
 *
 * @see MznContentHeader
 * @see MznFilterArea
 * @see MznSectionGroup
 */
@Component({
  selector: '[mznSection]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: MZN_PARENT_SIZE,
      useFactory: ({
        nativeElement,
      }: ElementRef<HTMLElement>): ParentSizeContext => ({
        isChild: (element) => element.parentElement === nativeElement,
        only: ['content-header', 'filter-area'],
        size: () => 'sub',
      }),
      deps: [ElementRef],
    },
  ],
  host: {
    '[class]': 'hostClasses()',
  },
  template: `
    <ng-content select="[mznContentHeader]" />
    <ng-content select="[mznFilterArea]" />
    <ng-content select="[mznTabs], [sectionTab]" />
    <div [class]="contentClass">
      <ng-content />
    </div>
  `,
})
export class MznSection {
  protected readonly contentClass = classes.hostContent;

  protected readonly hostClasses = computed((): string => classes.host);
}
