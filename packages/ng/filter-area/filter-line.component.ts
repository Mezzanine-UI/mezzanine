import { ChangeDetectionStrategy, Component } from '@angular/core';
import { filterAreaClasses as classes } from '@mezzanine-ui/core/filter-area';

/**
 * 篩選器中的單行條件列，包含一或多個 MznFilter 欄位。
 *
 * 透過 Grid 排版將 MznFilter 子元件橫向排列；
 * 需作為 MznFilterArea 的直接子元件使用。
 * 非第一行的 FilterLine 在 FilterArea 收合時會自動隱藏。
 *
 * @example
 * ```html
 * import { MznFilterLine, MznFilter } from '@mezzanine-ui/ng/filter-area';
 *
 * <div mznFilterLine>
 *   <div mznFilter [span]="2">...</div>
 *   <div mznFilter [span]="3">...</div>
 * </div>
 * ```
 *
 * @see {@link MznFilterArea} 管理多個 MznFilterLine 的容器元件
 * @see {@link MznFilter} 包裝單一篩選欄位的元件
 */
@Component({
  selector: '[mznFilterLine]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass',
  },
  template: '<ng-content />',
})
export class MznFilterLine {
  protected readonly hostClass = classes.line;
}
