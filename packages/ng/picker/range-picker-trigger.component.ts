import { NgTemplateOutlet } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { pickerClasses as classes } from '@mezzanine-ui/core/picker';
import { TextFieldSize, textFieldClasses } from '@mezzanine-ui/core/text-field';
import { CalendarIcon, LongTailArrowRightIcon } from '@mezzanine-ui/icons';
import { MznClearActions } from '@mezzanine-ui/ng/clear-actions';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import clsx from 'clsx';
import {
  FormattedInputErrorMessages,
  MznFormattedInput,
} from './formatted-input.component';

/**
 * Bundle of one range input, mirroring the parts of React
 * `inputFromProps` / `inputToProps` that have an Angular counterpart.
 */
export interface MznRangePickerInputProps {
  /** `aria-label` of the inner `<input>`. */
  readonly ariaLabel?: string;
}

/**
 * 日期範圍選擇器觸發器元件（內部共用）。
 *
 * 包含兩個獨立的格式化輸入框（from / to），以箭頭圖示分隔，
 * 通常由 DateRangePicker 使用。
 *
 * 對應 React 版的 `RangePickerTrigger`（TextField + 2 × FormattedInput 組合）。
 *
 * @example
 * ```html
 * <div mznRangePickerTrigger
 *   [format]="'YYYY-MM-DD'"
 *   [inputFromValue]="fromValue"
 *   [inputToValue]="toValue"
 *   (inputFromChanged)="onFromChange($event)"
 *   (inputToChanged)="onToChange($event)"
 * ></div>
 * ```
 *
 * @see {@link MznFormattedInput}
 */
@Component({
  selector: '[mznRangePickerTrigger]',
  standalone: true,
  imports: [MznClearActions, MznIcon, MznFormattedInput, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    // The text-field frame is presentational; the inputs carry the semantics
    // (React's PickerTrigger renders TextField with role="presentation").
    '[attr.role]': "'presentation'",
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
    '[attr.clearable]': 'null',
    '[attr.disabled]': 'null',
    '[attr.error]': 'null',
    '[attr.errorMessagesFrom]': 'null',
    '[attr.errorMessagesTo]': 'null',
    '[attr.format]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.hostClassModifier]': 'null',
    '[attr.hoverFromValue]': 'null',
    '[attr.hoverToValue]': 'null',
    '[attr.inputFromPlaceholder]': 'null',
    '[attr.inputFromProps]': 'null',
    '[attr.inputFromValue]': 'null',
    '[attr.inputToPlaceholder]': 'null',
    '[attr.inputToProps]': 'null',
    '[attr.inputToValue]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.required]': 'null',
    '[attr.size]': 'null',
    '[attr.validateFrom]': 'null',
    '[attr.validateTo]': 'null',
  },
  template: `
    <div
      mznFormattedInput
      [ariaLabel]="inputFromProps()?.ariaLabel ?? 'Start date'"
      [ariaMultiline]="false"
      [ariaReadonly]="readOnly()"
      [ariaRequired]="required()"
      [disabled]="disabled()"
      [errorMessages]="errorMessagesFrom()"
      [format]="format()"
      [hoverValue]="hoverFromValue()"
      [placeholder]="inputFromPlaceholder()"
      [readOnly]="!!readOnly()"
      [validate]="validateFrom()"
      [value]="inputFromValue()"
      (inputBlurred)="fromBlurred.emit($event)"
      (inputFocused)="onFromFocus($event)"
      (valueChanged)="onFromChanged($event)"
      (valueCleared)="fromValueCleared.emit()"
    ></div>
    <i
      mznIcon
      [icon]="arrowIcon"
      [class]="arrowIconClass"
      aria-hidden="true"
    ></i>
    <div
      mznFormattedInput
      [ariaLabel]="inputToProps()?.ariaLabel ?? 'End date'"
      [ariaMultiline]="false"
      [ariaReadonly]="readOnly()"
      [ariaRequired]="required()"
      [disabled]="disabled()"
      [errorMessages]="errorMessagesTo()"
      [format]="format()"
      [hoverValue]="hoverToValue()"
      [placeholder]="inputToPlaceholder()"
      [readOnly]="!!readOnly()"
      [validate]="validateTo()"
      [value]="inputToValue()"
      (inputBlurred)="toBlurred.emit($event)"
      (inputFocused)="onToFocus($event)"
      (valueChanged)="onToChanged($event)"
      (valueCleared)="toValueCleared.emit()"
    ></div>
    <!--
      A single projection slot, stamped into whichever branch is active: two
      <ng-content select="[suffix]"> would project into the last one only.
    -->
    <ng-template #suffixSlot>
      <ng-content select="[suffix]">
        <i
          mznIcon
          [clickable]="true"
          [icon]="calendarIcon"
          (click)="iconClick.emit($event)"
        ></i>
      </ng-content>
    </ng-template>
    <div [class]="suffixClasses()">
      @if (clearable()) {
        <div [class]="suffixContentClass">
          <ng-container [ngTemplateOutlet]="suffixSlot" />
        </div>
        @if (!readOnly()) {
          <button
            mznClearActions
            type="clearable"
            [class]="clearIconClass"
            tabindex="-1"
            (mousedown)="$event.preventDefault()"
            (clicked)="cleared.emit(); $event.stopPropagation()"
          ></button>
        }
      } @else {
        <ng-container [ngTemplateOutlet]="suffixSlot" />
      }
    </div>
  `,
})
export class MznRangePickerTrigger implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  // -------------------------------------------------------------------------
  // Internal hover/focus/value state
  // -------------------------------------------------------------------------

  private readonly isHovered = signal(false);
  private readonly isFocused = signal(false);
  private readonly hasFromValue = signal(false);
  private readonly hasToValue = signal(false);

  // -------------------------------------------------------------------------
  // Inputs (alphabetical order)
  // -------------------------------------------------------------------------

  /** 是否可清除。 @default true */
  readonly clearable = input(true);

  /** 是否禁用。 @default false */
  readonly disabled = input(false);

  /** 是否有錯誤。 @default false */
  readonly error = input(false);

  /** 'from' 輸入框的錯誤訊息設定。 */
  readonly errorMessagesFrom = input<FormattedInputErrorMessages>({
    enabled: true,
    invalidInput: 'Input value is not valid.',
    invalidPaste: 'Pasted content is not valid.',
  });

  /** 'to' 輸入框的錯誤訊息設定。 */
  readonly errorMessagesTo = input<FormattedInputErrorMessages>({
    enabled: true,
    invalidInput: 'Input value is not valid.',
    invalidPaste: 'Pasted content is not valid.',
  });

  /** 日期格式（例如 `'YYYY-MM-DD'`）。 */
  readonly format = input.required<string>();

  /** 是否全寬。 @default false */
  readonly fullWidth = input(false);

  /** 額外的 host class 修飾。 */
  readonly hostClassModifier = input('');

  /** 'from' 輸入框的 hoverValue（日曆懸停預覽）。 */
  readonly hoverFromValue = input<string | undefined>(undefined);

  /** 'to' 輸入框的 hoverValue（日曆懸停預覽）。 */
  readonly hoverToValue = input<string | undefined>(undefined);

  /** 'from' 輸入框佔位文字。 */
  readonly inputFromPlaceholder = input<string | undefined>(undefined);

  /**
   * Bundle of the 'from' input, mirroring React `inputFromProps`.
   * `ariaLabel` defaults to `'Start date'`.
   */
  readonly inputFromProps = input<MznRangePickerInputProps | undefined>(
    undefined,
  );

  /** 'from' 輸入框當前值。 */
  readonly inputFromValue = input<string | undefined>(undefined);

  /** 'to' 輸入框佔位文字。 */
  readonly inputToPlaceholder = input<string | undefined>(undefined);

  /**
   * Bundle of the 'to' input, mirroring React `inputToProps`.
   * `ariaLabel` defaults to `'End date'`.
   */
  readonly inputToProps = input<MznRangePickerInputProps | undefined>(
    undefined,
  );

  /** 'to' 輸入框當前值。 */
  readonly inputToValue = input<string | undefined>(undefined);

  /**
   * Whether the picker is read-only. Left unset, the inputs carry no
   * `aria-readonly`; `false` renders `aria-readonly="false"`, as React does.
   */
  readonly readOnly = input<boolean | undefined>(undefined);

  /** 是否必填。 @default false */
  readonly required = input(false);

  /** 尺寸。 @default 'main' */
  readonly size = input<TextFieldSize>('main');

  /** 'from' 輸入框自訂驗證函式。 */
  readonly validateFrom = input<((isoDate: string) => boolean) | undefined>(
    undefined,
  );

  /** 'to' 輸入框自訂驗證函式。 */
  readonly validateTo = input<((isoDate: string) => boolean) | undefined>(
    undefined,
  );

  // -------------------------------------------------------------------------
  // Outputs
  // -------------------------------------------------------------------------

  /** 清除事件。 */
  readonly cleared = output<void>();

  /** 日曆圖示點擊事件。 */
  readonly iconClick = output<MouseEvent>();

  /** 'from' 輸入框聚焦事件。 */
  readonly fromFocused = output<FocusEvent>();

  /** 'from' 輸入框失焦事件。 */
  readonly fromBlurred = output<FocusEvent>();

  /** 'from' 值被清空事件。 */
  readonly fromValueCleared = output<void>();

  /** 'from' 輸入框變更事件。 */
  readonly inputFromChanged = output<{ isoValue: string; rawDigits: string }>();

  /** 'to' 輸入框聚焦事件。 */
  readonly toFocused = output<FocusEvent>();

  /** 'to' 輸入框失焦事件。 */
  readonly toBlurred = output<FocusEvent>();

  /** 'to' 值被清空事件。 */
  readonly toValueCleared = output<void>();

  /** 'to' 輸入框變更事件。 */
  readonly inputToChanged = output<{ isoValue: string; rawDigits: string }>();

  // -------------------------------------------------------------------------
  // ViewChildren
  // -------------------------------------------------------------------------

  readonly formattedInputEls = viewChildren(MznFormattedInput);

  // -------------------------------------------------------------------------
  // Static class / icon references
  // -------------------------------------------------------------------------

  protected readonly arrowIcon = LongTailArrowRightIcon;
  protected readonly arrowIconClass = classes.arrowIcon;
  protected readonly calendarIcon = CalendarIcon;
  protected readonly clearIconClass = textFieldClasses.clearIcon;
  protected readonly suffixContentClass = textFieldClasses.suffixContent;

  /**
   * Suffix wrapper classes. React's range pickers pass
   * `hideSuffixWhenClearable={clearable}`, so the overlay modifier and the
   * suffix-content wrapper follow `clearable` alone, read-only included; only
   * the clear button also needs `!readOnly`.
   */
  protected readonly suffixClasses = computed((): string =>
    clsx(textFieldClasses.suffix, {
      [textFieldClasses.suffixOverlay]: this.clearable(),
    }),
  );

  // -------------------------------------------------------------------------
  // Computed classes
  // -------------------------------------------------------------------------

  protected readonly hostClasses = computed((): string =>
    clsx(
      classes.host,
      classes.hostRange,
      textFieldClasses.host,
      this.size() === 'sub' ? textFieldClasses.sub : textFieldClasses.main,
      this.hostClassModifier(),
      {
        // React passes `clearable={!readOnly && clearable}` to its TextField.
        [textFieldClasses.slimGap]: this.clearable() && !this.readOnly(),
        [textFieldClasses.clearable]: !this.readOnly() && this.clearable(),
        [textFieldClasses.clearing]: this.shouldShowClearable(),
        [textFieldClasses.disabled]: this.disabled(),
        [textFieldClasses.error]: this.error(),
        [textFieldClasses.fullWidth]: this.fullWidth(),
        [textFieldClasses.readonly]: this.readOnly(),
      },
    ),
  );

  protected readonly shouldShowClearable = computed((): boolean => {
    if (this.readOnly() || !this.clearable()) return false;
    if (this.disabled()) return false;
    return (
      (this.hasFromValue() || this.hasToValue()) &&
      (this.isHovered() || this.isFocused())
    );
  });

  // -------------------------------------------------------------------------
  // Lifecycle
  // -------------------------------------------------------------------------

  ngAfterViewInit(): void {
    const host = this.hostRef.nativeElement;
    const inputs = Array.from(
      host.querySelectorAll('input'),
    ) as HTMLInputElement[];

    const checkValues = (): void => {
      const [fromInput, toInput] = inputs;
      this.hasFromValue.set((fromInput?.value || '').trim().length > 0);
      this.hasToValue.set((toInput?.value || '').trim().length > 0);
    };

    const handleFocus = (): void => {
      this.isFocused.set(true);
      checkValues();
    };

    const handleBlur = (): void => {
      this.isFocused.set(false);
      checkValues();
    };

    checkValues();
    for (const input of inputs) {
      input.addEventListener('focus', handleFocus);
      input.addEventListener('blur', handleBlur);
      input.addEventListener('change', checkValues);
    }

    this.destroyRef.onDestroy(() => {
      for (const input of inputs) {
        input.removeEventListener('focus', handleFocus);
        input.removeEventListener('blur', handleBlur);
        input.removeEventListener('change', checkValues);
      }
    });
  }

  // -------------------------------------------------------------------------
  // Event handlers
  // -------------------------------------------------------------------------

  protected onMouseEnter(): void {
    this.isHovered.set(true);
  }

  protected onMouseLeave(): void {
    this.isHovered.set(false);
  }

  protected onFromFocus(event: FocusEvent): void {
    this.isFocused.set(true);
    this.fromFocused.emit(event);
  }

  protected onToFocus(event: FocusEvent): void {
    this.isFocused.set(true);
    this.toFocused.emit(event);
  }

  protected onFromChanged(payload: {
    isoValue: string;
    rawDigits: string;
  }): void {
    this.hasFromValue.set(true);
    this.inputFromChanged.emit(payload);
  }

  protected onToChanged(payload: {
    isoValue: string;
    rawDigits: string;
  }): void {
    this.hasToValue.set(true);
    this.inputToChanged.emit(payload);
  }

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  /** 程式化設定 from 輸入框聚焦。 */
  focusFrom(): void {
    this.formattedInputEls()[0]?.focus();
  }

  /** 程式化設定 to 輸入框聚焦。 */
  focusTo(): void {
    this.formattedInputEls()[1]?.focus();
  }
}
