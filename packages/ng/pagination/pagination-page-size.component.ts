import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { paginationPageSizeClasses as classes } from '@mezzanine-ui/core/pagination/paginationPageSize';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { isImeComposing } from '@mezzanine-ui/core/utils';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MznSelectTrigger } from '@mezzanine-ui/ng/select';
import { MznTypography } from '@mezzanine-ui/ng/typography';

/** Gives every instance its own listbox id. */
let pageSizeListboxSeq = 0;

/**
 * 每頁筆數選擇器，透過下拉選單讓使用者切換每頁顯示筆數。
 *
 * 等效 React 的 `PaginationPageSize` 子元件。
 *
 * @example
 * ```html
 * import { MznPaginationPageSize } from '@mezzanine-ui/ng/pagination';
 *
 * <div mznPaginationPageSize
 *   label="每頁顯示："
 *   [options]="[10, 20, 50, 100]"
 *   [value]="pageSize"
 *   (pageSizeChanged)="onPageSizeChange($event)"
 * ></div>
 * ```
 */
@Component({
  selector: '[mznPaginationPageSize]',
  standalone: true,
  imports: [MznDropdown, MznSelectTrigger, MznTypography],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass',
    '[attr.disabled]': 'null',
    '[attr.label]': 'null',
    '[attr.options]': 'null',
    '[attr.renderOptionName]': 'null',
    '[attr.value]': 'null',
  },
  template: `
    @if (label()) {
      <div mznTypography variant="label-primary" [ellipsis]="true">{{
        label()
      }}</div>
    }
    <!--
      Mirrors React PaginationPageSize: the Dropdown root wraps the trigger.
    -->
    <div
      mznDropdown
      [anchor]="triggerElRef() ?? null"
      [disabled]="disabled()"
      [flip]="true"
      [listboxId]="listboxId"
      [minWidth]="0"
      [open]="open()"
      [options]="selectOptions()"
      [sameWidth]="true"
      [value]="currentValueId()"
      (close)="open.set(false)"
      (select)="onSelectionChange($event)"
    >
      <div
        mznSelectTrigger
        #triggerEl
        size="sub"
        [active]="open()"
        [class]="selectClass"
        [disabled]="disabled()"
        [displayText]="currentValueName()"
        [hasValue]="!!value()"
        [listboxId]="listboxId"
        (keydown)="onTriggerKeyDown($event)"
        (triggerClicked)="open.set(!open())"
      ></div>
    </div>
  `,
})
export class MznPaginationPageSize {
  /**
   * 是否禁用。
   * @default false
   */
  readonly disabled = input(false);

  /** 選擇器前方的標籤文字。 */
  readonly label = input<string | undefined>(undefined);

  /**
   * 可選的每頁筆數選項。
   * @default [10, 20, 50, 100]
   */
  readonly options = input<ReadonlyArray<number> | undefined>(undefined);

  /**
   * 自訂每頁筆數選項名稱的渲染函式。
   * 等效 React 版 `renderOptionName` prop。
   * @example (pageSize) => `${pageSize} 筆`
   */
  readonly renderOptionName = input<((pageSize: number) => string) | undefined>(
    undefined,
  );

  /**
   * 目前的每頁筆數。
   * @default 10
   */
  readonly value = input(10);

  /** 每頁筆數變更事件。 */
  readonly pageSizeChanged = output<number>();

  protected readonly triggerElRef = viewChild<string, ElementRef<HTMLElement>>(
    'triggerEl',
    { read: ElementRef },
  );

  protected readonly hostClass = classes.host;
  protected readonly selectClass = classes.select;

  protected readonly selectOptions = computed(
    (): ReadonlyArray<DropdownOption> => {
      const opts = this.options() ?? [10, 20, 50, 100];
      const renderFn = this.renderOptionName();

      return opts.map((n) => ({
        id: String(n),
        name: renderFn ? renderFn(n) : String(n),
      }));
    },
  );

  protected readonly currentValueId = computed((): string =>
    String(this.value()),
  );

  protected readonly currentValueName = computed((): string => {
    const value = this.value();

    return this.renderOptionName()?.(value) ?? String(value);
  });

  protected readonly listboxId = `mzn-pagination-page-size-listbox-${(pageSizeListboxSeq += 1)}`;

  protected readonly open = signal(false);

  protected onSelectionChange(option: DropdownOption): void {
    const size = Number(option.id);

    if (!Number.isNaN(size)) {
      this.pageSizeChanged.emit(size);
    }
  }

  /** Arrow keys open the closed list; MznDropdown handles the keys once open. */
  protected onTriggerKeyDown(event: KeyboardEvent): void {
    if (this.disabled() || this.open() || isImeComposing(event)) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    event.preventDefault();
    this.open.set(true);
  }
}
