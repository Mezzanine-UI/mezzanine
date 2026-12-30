import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { type Placement } from '@floating-ui/dom';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MznInputSelectButtonTrigger } from './select-button-trigger.component';

/**
 * 選擇按鈕元件，顯示已選值、下拉箭頭，並內建 Dropdown 選單。
 *
 * 點擊按鈕開啟下拉選單，選取後發出 `select` 事件並自動關閉；
 * `closeOnSelect` 設為 false 時，點擊選項後選單保持開啟。
 *
 * @example
 * ```html
 * import { MznInputSelectButton } from '@mezzanine-ui/ng/input';
 *
 * <div mznInputSelectButton
 *   [options]="options"
 *   [value]="selectedValue"
 *   (select)="onSelect($event)"
 * ></div>
 * ```
 */
@Component({
  selector: '[mznInputSelectButton]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznDropdown, MznInputSelectButtonTrigger],
  host: {
    style: 'display: contents',
    '[attr.closeOnSelect]': 'null',
    '[attr.disabled]': 'null',
    '[attr.dropdownMaxHeight]': 'null',
    '[attr.dropdownPlacement]': 'null',
    '[attr.dropdownWidth]': 'null',
    '[attr.options]': 'null',
    '[attr.size]': 'null',
    '[attr.value]': 'null',
  },
  template: `
    <!--
      Mirrors React SelectButton: Dropdown wraps the button, so the DOM is
      div.mzn-dropdown > button.mzn-input__select-button.
    -->
    <div
      mznDropdown
      [anchor]="trigger.elementRef"
      [customWidth]="dropdownWidth()"
      [maxHeight]="dropdownMaxHeight()"
      [open]="open()"
      [options]="options() ?? []"
      [placement]="dropdownPlacement()"
      [value]="value()"
      [zIndex]="1000"
      (close)="onDropdownClose()"
      (keydown.enter)="onEnter($event)"
      (select)="onOptionSelect($event)"
      (visibilityChange)="onVisibilityChange($event)"
    >
      <button
        mznInputSelectButtonTrigger
        #trigger
        [disabled]="disabled()"
        [open]="open()"
        [size]="size()"
        [value]="value()"
        (click)="onToggle()"
        (select)="$event.stopPropagation()"
      ></button>
    </div>
  `,
})
export class MznInputSelectButton {
  /** 下拉選單開啟狀態。 */
  protected readonly open = signal(false);

  /** Set while an option picked with `closeOnSelect` off is being reported. */
  private keepOpen = false;

  /**
   * Whether clicking an option closes the dropdown. Picking one with Enter
   * always closes it, as in React.
   * @default true
   */
  readonly closeOnSelect = input(true);

  /**
   * 是否停用。
   * @default false
   */
  readonly disabled = input(false);

  /**
   * 下拉選單的最大高度（px 或 CSS 字串）。
   * @default 114
   */
  readonly dropdownMaxHeight = input<number | string>(114);

  /**
   * 下拉選單的顯示位置。
   * @default 'bottom-start'
   */
  readonly dropdownPlacement = input<Placement>('bottom-start');

  /**
   * 下拉選單的固定寬度（px 或 CSS 字串）。
   * @default 120
   */
  readonly dropdownWidth = input<number | string>(120);

  /**
   * 下拉選單選項列表。
   */
  readonly options = input<ReadonlyArray<DropdownOption>>();

  /**
   * 按鈕尺寸。
   * @default 'main'
   */
  readonly size = input<'main' | 'sub'>('main');

  /**
   * 顯示的已選值文字。
   */
  readonly value = input<string>();

  /** Emits the id of the picked option. Mirrors React `onSelect`. */
  readonly select = output<string>();

  protected onToggle(): void {
    if (this.disabled() || !this.options()?.length) return;

    this.open.update((v) => !v);
  }

  protected onOptionSelect(option: DropdownOption): void {
    this.select.emit(option.id);
    // MznDropdown asks to close right after it reports the option.
    this.keepOpen = !this.closeOnSelect();
  }

  protected onDropdownClose(): void {
    if (!this.keepOpen) this.open.set(false);

    this.keepOpen = false;
  }

  /** Opens on the arrow keys, under the same conditions as a click. */
  protected onVisibilityChange(open: boolean): void {
    if (open && !this.open()) this.onToggle();
  }

  /** Enter that picked an option is consumed by MznDropdown. */
  protected onEnter(event: Event): void {
    if (event.defaultPrevented) this.open.set(false);
  }
}
