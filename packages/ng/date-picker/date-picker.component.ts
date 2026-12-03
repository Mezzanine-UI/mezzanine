import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import {
  CalendarMode,
  DateType,
  getDefaultModeFormat,
} from '@mezzanine-ui/core/calendar';
import { pickerClasses } from '@mezzanine-ui/core/picker';
import { isImeComposing } from '@mezzanine-ui/core/utils';
import { TextFieldSize } from '@mezzanine-ui/core/text-field';
import { CalendarIcon } from '@mezzanine-ui/icons';
import {
  MZN_CALENDAR_CONFIG,
  type CalendarDayAnnotation,
  type CalendarQuickSelectOption,
} from '@mezzanine-ui/ng/calendar';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { ClickAwayService } from '@mezzanine-ui/ng/services';
import { MznPickerTrigger } from '@mezzanine-ui/ng/picker';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';
import {
  MznDatePickerCalendar,
  type MznDatePickerCalendarProps,
} from './date-picker-calendar.component';

export type { MznDatePickerCalendarProps };

/**
 * 日期選擇器元件，點擊輸入框開啟日曆彈出層。
 *
 * 支援 day/week/month/year/quarter/half-year 等模式。
 * 實作 ControlValueAccessor，可搭配 Angular Forms 使用。
 *
 * @example
 * ```html
 * import { MznDatePicker } from '@mezzanine-ui/ng/date-picker';
 *
 * <div mznDatePicker
 *   [(ngModel)]="selectedDate"
 *   mode="day"
 *   placeholder="Select date"
 * ></div>
 * ```
 *
 * Calendar-only settings go through the `calendarProps` bundle, such as relabeling
 * or hiding the footer shortcut. Prefer a per-mode label map: the footer follows
 * the panel the user drilled down to.
 *
 * @example
 * ```ts
 * import {
 *   MznDatePicker,
 *   type MznDatePickerCalendarProps,
 * } from '@mezzanine-ui/ng/date-picker';
 *
 * @Component({
 *   template: `<div mznDatePicker [calendarProps]="calendarProps"></div>`,
 * })
 * class Host {
 *   readonly calendarProps: MznDatePickerCalendarProps = {
 *     calendarFooterControlProps: { children: { day: '今天', month: '本月' } },
 *   };
 * }
 * ```
 *
 * @see {@link MznCalendar} 日曆元件
 * @see {@link MznDateRangePicker} 日期範圍選擇器
 */
@Component({
  selector: '[mznDatePicker]',
  host: {
    '[attr.calendarProps]': 'null',
    '[attr.clearable]': 'null',
    '[attr.disabled]': 'null',
    '[attr.disableOnDoubleNext]': 'null',
    '[attr.disableOnDoublePrev]': 'null',
    '[attr.disableOnNext]': 'null',
    '[attr.disableOnPrev]': 'null',
    '[attr.disabledMonthSwitch]': 'null',
    '[attr.disabledYearSwitch]': 'null',
    '[attr.displayMonthLocale]': 'null',
    '[attr.displayWeekDayLocale]': 'null',
    '[attr.error]': 'null',
    '[attr.format]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.isDateDisabled]': 'null',
    '[attr.isHalfYearDisabled]': 'null',
    '[attr.isMonthDisabled]': 'null',
    '[attr.isQuarterDisabled]': 'null',
    '[attr.isWeekDisabled]': 'null',
    '[attr.isYearDisabled]': 'null',
    '[attr.quickSelect]': 'null',
    '[attr.renderAnnotations]': 'null',
    '[attr.mode]': 'null',
    '[attr.size]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.referenceDate]': 'null',
    '[attr.required]': 'null',
    '[attr.value]': 'null',
  },
  standalone: true,
  imports: [MznDatePickerCalendar, MznIcon, MznPickerTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(MznDatePicker)],
  template: `
    <div
      mznPickerTrigger
      #triggerEl
      [format]="resolvedFormat()"
      [value]="displayValue()"
      [placeholder]="placeholder() || undefined"
      [disabled]="disabled()"
      [readOnly]="readOnly()"
      [required]="required()"
      [clearable]="clearable()"
      [error]="error()"
      [fullWidth]="fullWidth()"
      [hostClassModifier]="dateHostClass"
      [inputSize]="formatLength()"
      [size]="size()"
      [validate]="validateFn()"
      (inputFocused)="openCalendar()"
      (cleared)="onClear()"
      (inputKeydown)="onKeydown($event)"
      (valueChanged)="onTriggerValueChange($event)"
    >
      <i
        mznIcon
        suffix
        aria-label="Open calendar"
        [clickable]="!readOnly()"
        [icon]="calendarIcon"
        (click)="toggleCalendar($event)"
      ></i>
    </div>
    <div
      mznDatePickerCalendar
      [anchor]="triggerElement()"
      [open]="isOpen()"
      [mode]="mode()"
      [referenceDate]="internalReferenceDate()"
      [value]="internalValue()"
      [calendarProps]="calendarProps()"
      [disabledMonthSwitch]="disabledMonthSwitch()"
      [disabledYearSwitch]="disabledYearSwitch()"
      [disableOnNext]="disableOnNext()"
      [disableOnPrev]="disableOnPrev()"
      [disableOnDoubleNext]="disableOnDoubleNext()"
      [disableOnDoublePrev]="disableOnDoublePrev()"
      [displayMonthLocale]="displayMonthLocale()"
      [displayWeekDayLocale]="displayWeekDayLocale()"
      [isDateDisabled]="isDateDisabled()"
      [isHalfYearDisabled]="isHalfYearDisabled()"
      [isMonthDisabled]="isMonthDisabled()"
      [isQuarterDisabled]="isQuarterDisabled()"
      [isWeekDisabled]="isWeekDisabled()"
      [isYearDisabled]="isYearDisabled()"
      [quickSelect]="quickSelect()"
      [renderAnnotations]="renderAnnotations()"
      (dateChanged)="onCalendarChange($event)"
    ></div>
  `,
})
export class MznDatePicker implements ControlValueAccessor, AfterViewInit {
  private readonly config = inject(MZN_CALENDAR_CONFIG);
  private readonly clickAway = inject(ClickAwayService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElRef = inject(ElementRef<HTMLElement>);

  /**
   * Calendar bundle, mirroring React `calendarProps`. Hoist it to a class field
   * or signal: an inline object literal changes on every change detection.
   */
  readonly calendarProps = input<MznDatePickerCalendarProps | undefined>(
    undefined,
  );

  /** 是否可清除。 @default true */
  readonly clearable = input(true);

  /** 是否禁用。 @default false */
  readonly disabled = input(false);

  /** 禁用日曆控制列的「向後跳兩個月/年」按鈕。 @default false */
  readonly disableOnDoubleNext = input(false);

  /** 禁用日曆控制列的「向前跳兩個月/年」按鈕。 @default false */
  readonly disableOnDoublePrev = input(false);

  /** 禁用日曆控制列的「向後一個月/年」按鈕。 @default false */
  readonly disableOnNext = input(false);

  /** 禁用日曆控制列的「向前一個月/年」按鈕。 @default false */
  readonly disableOnPrev = input(false);

  /** 是否禁用月份切換按鈕。 @default false */
  readonly disabledMonthSwitch = input(false);

  /** 是否禁用年份切換按鈕。 @default false */
  readonly disabledYearSwitch = input(false);

  /** 顯示月份標題的語系。 */
  readonly displayMonthLocale = input<string | undefined>(undefined);

  /** 顯示星期列標題的語系。 */
  readonly displayWeekDayLocale = input<string | undefined>(undefined);

  /** 是否有錯誤。 @default false */
  readonly error = input(false);

  /** 顯示格式。 */
  readonly format = input<string | undefined>(undefined);

  /** 是否全寬。 @default false */
  readonly fullWidth = input(false);

  readonly isDateDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );
  readonly isHalfYearDisabled = input<
    ((date: DateType) => boolean) | undefined
  >(undefined);
  readonly isMonthDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );
  readonly isQuarterDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );
  readonly isWeekDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );
  readonly isYearDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );

  /** Quick select shortcut options (activeId + options array). */
  readonly quickSelect = input<
    | { activeId?: string; options: ReadonlyArray<CalendarQuickSelectOption> }
    | undefined
  >(undefined);

  /** Per-date annotation render function. */
  readonly renderAnnotations = input<
    ((date: DateType) => CalendarDayAnnotation) | undefined
  >(undefined);

  /** 日曆模式。 @default 'day' */
  readonly mode = input<CalendarMode>('day');

  /** 尺寸。 @default 'main' */
  readonly size = input<TextFieldSize>('main');

  /** 佔位文字。 */
  readonly placeholder = input('');

  /** 是否唯讀。 @default false */
  readonly readOnly = input(false);

  /** 參考日期。 */
  readonly referenceDate = input<DateType | undefined>(undefined);

  /**
   * Whether a value is required, as React's `required`; announced on the input
   * as `aria-required`.
   * @default false
   */
  readonly required = input(false);

  /** 外部值（受控模式）。 */
  readonly value = input<DateType | undefined>(undefined);

  /** 日期變更事件。 */
  readonly dateChanged = output<DateType | undefined>();
  /** 日曆開關事件。 */
  readonly calendarToggled = output<boolean>();

  protected readonly calendarIcon = CalendarIcon;
  protected readonly dateHostClass = pickerClasses.hostDate;

  private readonly triggerRef = viewChild<MznPickerTrigger, ElementRef>(
    'triggerEl',
    { read: ElementRef },
  );

  protected readonly triggerElement = computed(() => this.triggerRef());

  readonly isOpen = signal(false);
  readonly internalValue = signal<DateType | undefined>(undefined);
  readonly internalReferenceDate = signal<DateType>('');

  protected readonly resolvedFormat = computed(
    () => this.format() ?? getDefaultModeFormat(this.mode()),
  );

  /**
   * Native input `size` (`format.length + 2`), mirroring React `DatePicker`'s
   * default `inputProps.size`.
   */
  protected readonly formatLength = computed(
    () => this.resolvedFormat().length + 2,
  );

  protected readonly displayValue = computed(() => {
    const val = this.internalValue();
    if (!val) return '';
    return this.config.formatToString(
      this.config.locale,
      val,
      this.resolvedFormat(),
    );
  });

  /**
   * Disabled predicate matching the current mode; the others only affect the
   * calendar. Mirrors React DatePicker `validateDate`.
   */
  private readonly modeDisabledCheck = computed(
    (): ((date: DateType) => boolean) | undefined => {
      switch (this.mode()) {
        case 'day':
          return this.isDateDisabled();
        case 'week':
          return this.isWeekDisabled();
        case 'month':
          return this.isMonthDisabled();
        case 'quarter':
          return this.isQuarterDisabled();
        case 'year':
          return this.isYearDisabled();
        case 'half-year':
          return this.isHalfYearDisabled();
        default:
          return undefined;
      }
    },
  );

  /**
   * Validate predicate passed to MznPickerTrigger.
   * Rejects typed input that resolves to a date disabled by the predicate of
   * the current mode.
   */
  protected readonly validateFn = computed(
    (): ((isoDate: string) => boolean) | undefined => {
      const check = this.modeDisabledCheck();

      if (!check) return undefined;

      return (isoDate: string): boolean => {
        // The formatter hands over an already-parsed ISO date
        return !check(isoDate);
      };
    },
  );

  private onChange: ((value: DateType | undefined) => void) | null = null;
  private onTouched: (() => void) | null = null;

  constructor() {
    // Sync external value to internal
    effect(() => {
      const v = this.value();
      if (v !== undefined) {
        this.internalValue.set(v);
      }
    });

    // Sync internal value to reference date
    effect(() => {
      const v = this.internalValue();
      if (v) {
        this.internalReferenceDate.set(v);
      }
    });

    // Init reference date
    effect(() => {
      const ref = this.referenceDate();
      if (ref) {
        this.internalReferenceDate.set(ref);
      } else if (!this.internalReferenceDate()) {
        this.internalReferenceDate.set(this.config.getNow());
      }
    });
  }

  writeValue(value: DateType | undefined): void {
    this.internalValue.set(value ?? undefined);
    if (value) {
      this.internalReferenceDate.set(value);
    }
  }

  registerOnChange(fn: (value: DateType | undefined) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  ngAfterViewInit(): void {
    this.clickAway.listen(
      this.hostElRef.nativeElement,
      () => {
        if (this.isOpen()) {
          this.isOpen.set(false);
          this.calendarToggled.emit(false);
          this.onTouched?.();
        }
      },
      this.destroyRef,
    );
  }

  protected openCalendar(): void {
    if (this.readOnly() || this.disabled()) return;
    this.isOpen.set(true);
    this.calendarToggled.emit(true);
  }

  protected toggleCalendar(event: Event): void {
    event.stopPropagation();
    if (this.readOnly() || this.disabled()) return;

    const next = !this.isOpen();
    this.isOpen.set(next);
    this.calendarToggled.emit(next);
  }

  /**
   * Handle typed-input changes from MznPickerTrigger.
   * The formatter has already parsed the typed text into an ISO date, so it
   * is committed as-is once it passes validation (re-parsing it with the
   * display format fails under strict adapters such as Moment). Mirrors React
   * DatePicker.onInputChange path.
   */
  protected onTriggerValueChange({
    isoValue,
  }: {
    isoValue: string;
    rawDigits: string;
  }): void {
    if (!isoValue) return;
    const validate = this.validateFn();
    if (validate && !validate(isoValue)) return;
    this.internalValue.set(isoValue);
    this.internalReferenceDate.set(isoValue);
    this.onChange?.(isoValue);
    this.dateChanged.emit(isoValue);
    this.onTouched?.();
  }

  protected onCalendarChange(date: DateType): void {
    this.internalValue.set(date);
    this.onChange?.(date);
    this.dateChanged.emit(date);
    this.isOpen.set(false);
    this.calendarToggled.emit(false);
    this.onTouched?.();
  }

  protected onClear(): void {
    this.internalValue.set(undefined);
    this.onChange?.(undefined);
    this.dateChanged.emit(undefined);
    this.onTouched?.();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;

    if (event.key === 'Escape') {
      this.isOpen.set(false);
      this.calendarToggled.emit(false);
    }
    if (event.key === 'Enter') {
      this.isOpen.set(false);
      this.calendarToggled.emit(false);
    }
  }
}
