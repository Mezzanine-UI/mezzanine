import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  output,
  signal,
} from '@angular/core';
import {
  filterAreaClasses as classes,
  FilterAreaActionsAlign,
  FilterAreaRowAlign,
  FilterAreaSize,
} from '@mezzanine-ui/core/filter-area';
import { ChevronDownIcon, ChevronUpIcon } from '@mezzanine-ui/icons';
import { ButtonVariant } from '@mezzanine-ui/core/button';
import clsx from 'clsx';
import { MznButton } from '@mezzanine-ui/ng/button';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { injectResolvedSize } from '@mezzanine-ui/ng/_internal';
import {
  MZN_FILTER_AREA_CONTEXT,
  FilterAreaContextValue,
} from './filter-area-context';
import { MznFilterLine } from './filter-line.component';

/**
 * React `submitButtonProps` / `resetButtonProps` 的型別為完整的 `ButtonProps`，
 * Angular 取常用欄位透傳給內部的 `<button mznButton>`；`size` 與 `type`
 * 由 FilterArea 控制，因此不開放。
 */
export interface FilterAreaButtonProps {
  /** 是否禁用。 */
  disabled?: boolean;
  /** 是否載入中。 */
  loading?: boolean;
  /** 按鈕樣式變體。 */
  variant?: ButtonVariant;
}

/**
 * 篩選器容器元件，管理多個 MznFilterLine 的展示與收合。
 *
 * 預設僅顯示第一行（MznFilterLine），多行時自動出現展開／收合切換按鈕。
 * 透過 `size` 統一控制內部所有表單欄位的尺寸；
 * 透過 `actionsAlign` 調整「送出／重設」按鈕區塊的對齊；
 * 透過 `isDirty` 控制重設按鈕的啟用狀態（`false` 時禁用）；
 * 透過 `loading` 讓送出按鈕在等待查詢結果時顯示 loading 並忽略點擊，
 * 其餘按鈕設定可透過 `submitButtonProps` / `resetButtonProps` 傳入。
 *
 * Collapsed lines are hidden but stay in the DOM, so their fields keep what was
 * typed and are part of a native `<form>` submit. Avoid the native `required`
 * attribute past the first line: the browser blocks the submit on a hidden
 * field without showing why.
 *
 * @example
 * ```html
 * import { MznFilterArea, MznFilterLine, MznFilter } from '@mezzanine-ui/ng/filter-area';
 *
 * <div mznFilterArea
 *   [loading]="searching"
 *   submitText="Search"
 *   resetText="Reset"
 *   (filterSubmit)="onSubmit()"
 *   (filterReset)="onReset()"
 * >
 *   <div mznFilterLine>
 *     <div mznFilter [span]="2">...</div>
 *     <div mznFilter [span]="2">...</div>
 *   </div>
 * </div>
 * ```
 *
 * @see {@link MznFilterLine} 用於組成 FilterArea 的單行條件列
 * @see {@link MznFilter} 包裝單一篩選欄位的元件
 */
@Component({
  selector: '[mznFilterArea]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznButton, MznIcon],
  providers: [
    {
      provide: MZN_FILTER_AREA_CONTEXT,
      useFactory: (area: MznFilterArea): FilterAreaContextValue => ({
        get size(): FilterAreaSize {
          return area.resolvedSize();
        },
      }),
      deps: [MznFilterArea],
    },
  ],
  host: {
    '[class]': 'hostClasses()',
    '[attr.actionsAlign]': 'null',
    '[attr.isDirty]': 'null',
    '[attr.loading]': 'null',
    '[attr.resetButtonProps]': 'null',
    '[attr.resetText]': 'null',
    '[attr.rowAlign]': 'null',
    '[attr.size]': 'null',
    '[attr.submitButtonProps]': 'null',
    '[attr.submitText]': 'null',
    '[attr.resetButtonType]': 'null',
    '[attr.submitButtonType]': 'null',
  },
  template: `
    <div [class]="rowClasses()">
      <ng-content />
      <div [class]="actionsClasses()">
        <button
          mznButton
          [type]="submitButtonType()"
          [disabled]="submitButtonProps()?.disabled"
          [loading]="submitLoading()"
          [size]="resolvedSize()"
          [variant]="submitButtonProps()?.variant"
          (click)="filterSubmit.emit()"
          >{{ submitText() }}</button
        >
        <button
          mznButton
          [type]="resetButtonType()"
          [variant]="resetButtonProps()?.variant ?? 'base-secondary'"
          [disabled]="resetDisabled()"
          [loading]="resetButtonProps()?.loading ?? false"
          [size]="resolvedSize()"
          (click)="filterReset.emit()"
          >{{ resetText() }}</button
        >
        @if (hasMultipleLines()) {
          <button
            mznButton
            type="button"
            variant="base-ghost"
            iconType="icon-only"
            [size]="resolvedSize()"
            [attr.aria-expanded]="expanded()"
            [attr.aria-label]="
              expanded() ? 'Collapse filters' : 'Expand filters'
            "
            [attr.title]="expanded() ? 'Collapse filters' : 'Expand filters'"
            (click)="toggleExpanded()"
            ><i mznIcon [icon]="toggleIcon()" [size]="16"></i
          ></button>
        }
      </div>
    </div>
  `,
})
export class MznFilterArea {
  /**
   * 操作按鈕區塊的對齊方式。
   * @default 'end'
   */
  readonly actionsAlign = input<FilterAreaActionsAlign>('end');

  /**
   * 表單是否已被修改。為 `false` 時重設按鈕禁用。
   * @default true
   */
  readonly isDirty = input(true);

  /**
   * 送出按鈕是否顯示 loading；loading 時點擊會被忽略。
   * 有設定時優先於 `submitButtonProps.loading`。
   */
  readonly loading = input<boolean | undefined>(undefined);

  /**
   * 重設按鈕的額外設定（ButtonProps 子集），鏡像 React `resetButtonProps`。
   * `disabled` 會與 `isDirty` 合併。
   */
  readonly resetButtonProps = input<FilterAreaButtonProps>();

  /**
   * 重設按鈕文字。
   * @default 'Reset'
   */
  readonly resetText = input('Reset');

  /**
   * Row 的 cross-axis 對齊方式。
   * @default 'center'
   */
  readonly rowAlign = input<FilterAreaRowAlign>('center');

  /**
   * 篩選器的整體尺寸。
   * @default 'main'
   */
  readonly size = input<FilterAreaSize>();

  private readonly sizeFromParent = injectResolvedSize(
    () => this.size(),
    'filter-area',
  );

  readonly resolvedSize = computed(
    (): FilterAreaSize => this.sizeFromParent() ?? 'main',
  );

  /**
   * 送出按鈕的額外設定（ButtonProps 子集），鏡像 React `submitButtonProps`。
   * `loading` 會被 `loading` input 覆寫。
   */
  readonly submitButtonProps = input<FilterAreaButtonProps>();

  /**
   * 送出按鈕文字。
   * @default 'Search'
   */
  readonly submitText = input('Search');

  /**
   * 重設按鈕的 HTML button type 屬性。
   * @default 'button'
   */
  readonly resetButtonType = input<'button' | 'submit' | 'reset'>('button');

  /**
   * 送出按鈕的 HTML button type 屬性。
   * @default 'button'
   */
  readonly submitButtonType = input<'button' | 'submit' | 'reset'>('button');

  /** 當送出按鈕被點擊時觸發。 */
  readonly filterSubmit = output<void>();

  /** 當重設按鈕被點擊時觸發。 */
  readonly filterReset = output<void>();

  /** 透過 contentChildren 偵測子 MznFilterLine 數量。 */
  readonly filterLines = contentChildren(MznFilterLine);

  /** 內部展開/收合狀態。 */
  readonly expanded = signal(false);

  protected readonly hasMultipleLines = computed(
    (): boolean => this.filterLines().length > 1,
  );

  protected readonly submitLoading = computed(
    (): boolean => this.loading() ?? this.submitButtonProps()?.loading ?? false,
  );

  protected readonly resetDisabled = computed(
    (): boolean => !this.isDirty() || !!this.resetButtonProps()?.disabled,
  );

  protected readonly toggleIcon = computed(() =>
    this.expanded() ? ChevronUpIcon : ChevronDownIcon,
  );

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, classes.size(this.resolvedSize())),
  );

  protected readonly rowClasses = computed((): string =>
    clsx(classes.row, classes.rowAlign(this.rowAlign()), {
      [classes.rowCollapsed]: this.hasMultipleLines() && !this.expanded(),
      [classes.rowExpanded]: this.expanded(),
    }),
  );

  protected readonly actionsClasses = computed((): string =>
    clsx(classes.actions, classes.actionsAlign(this.actionsAlign()), {
      [classes.actionsExpanded]: this.expanded(),
    }),
  );

  toggleExpanded(): void {
    this.expanded.update((v) => !v);
  }
}
