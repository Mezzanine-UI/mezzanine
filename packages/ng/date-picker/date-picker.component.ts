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
  OnInit,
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
  createPanelPresence,
  listenPickerEscapeClose,
  MznCalendarViewState,
  injectResolvedSize,
} from '@mezzanine-ui/ng/_internal';
import {
  MZN_CALENDAR_CONFIG,
  type CalendarDayAnnotation,
  type CalendarQuickSelectOption,
} from '@mezzanine-ui/ng/calendar';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { ClickAwayService } from '@mezzanine-ui/ng/services';
import {
  type FormattedInputErrorMessages,
  MznPickerTrigger,
} from '@mezzanine-ui/ng/picker';
import type {
  PopperOffsetOptions,
  PopperPlacement,
} from '@mezzanine-ui/ng/popper';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';
import {
  MznDatePickerCalendar,
  type MznDatePickerCalendarProps,
} from './date-picker-calendar.component';
import { type FadeProps } from '@mezzanine-ui/ng/transition';

export type { MznDatePickerCalendarProps };

/**
 * Input bundle of the date picker, mirroring the parts of React `inputProps`
 * that have an Angular counterpart.
 */
export interface MznDatePickerInputProps {
  /** `aria-label` of the inner `<input>`. */
  readonly ariaLabel?: string;
  /**
   * Native `size` of the inner `<input>`.
   * @default format.length + 2
   */
  readonly size?: number;
}

/**
 * Popper bundle of the date picker, mirroring the floating-ui options of
 * React `popperProps`.
 */
export interface MznDatePickerPopperProps {
  /**
   * Placement of the calendar popper.
   * @default 'bottom-start'
   */
  readonly placement?: PopperPlacement;
  /**
   * Offset of the calendar popper.
   * @default { mainAxis: 4 }
   */
  readonly offsetOptions?: PopperOffsetOptions;
}

const DEFAULT_ERROR_MESSAGES: FormattedInputErrorMessages = {
  enabled: true,
  invalidInput: 'Input value is not valid.',
  invalidPaste: 'Pasted content is not valid.',
};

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
    '[attr.defaultValue]': 'null',
    '[attr.disabled]': 'null',
    '[attr.disableOnDoubleNext]': 'null',
    '[attr.disableOnDoublePrev]': 'null',
    '[attr.disableOnNext]': 'null',
    '[attr.disableOnPrev]': 'null',
    '[attr.disabledMonthSwitch]': 'null',
    '[attr.fadeProps]': 'null',
    '[attr.disabledYearSwitch]': 'null',
    '[attr.displayMonthLocale]': 'null',
    '[attr.displayWeekDayLocale]': 'null',
    '[attr.error]': 'null',
    '[attr.errorMessages]': 'null',
    '[attr.format]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.inputProps]': 'null',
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
    '[attr.popperProps]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.referenceDate]': 'null',
    '[attr.required]': 'null',
    '[attr.value]': 'null',
    '[attr.warning]': 'null',
  },
  standalone: true,
  imports: [MznDatePickerCalendar, MznIcon, MznPickerTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MznCalendarViewState, provideValueAccessor(MznDatePicker)],
  template: `
    <div
      mznPickerTrigger
      #triggerEl
      [ariaLabel]="inputProps()?.ariaLabel"
      [errorMessages]="resolvedErrorMessages()"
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
      [size]="resolvedSize()"
      [validate]="validateFn()"
      [warning]="warning()"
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
    @if (panel.mounted()) {
      <div
        mznDatePickerCalendar
        [anchor]="triggerElement()"
        [fadeProps]="panel.fadeProps()"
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
        [popperPlacement]="resolvedPopperPlacement()"
        [popperOffsetOptions]="resolvedPopperOffsetOptions()"
        (dateChanged)="onCalendarChange($event)"
        (hover)="hover.emit($event)"
        (leave)="leave.emit()"
      ></div>
    }
  `,
})
export class MznDatePicker
  implements ControlValueAccessor, AfterViewInit, OnInit
{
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

  /**
   * Initial value when uncontrolled, as React `defaultValue`. Read once on
   * init; ignored when `value` is set.
   */
  readonly defaultValue = input<DateType | undefined>(undefined);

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

  /**
   * Error messages of the typed input, as React `errorMessages`.
   * @default { enabled: true, invalidInput: 'Input value is not valid.', invalidPaste: 'Pasted content is not valid.' }
   */
  readonly errorMessages = input<FormattedInputErrorMessages | undefined>(
    undefined,
  );

  /** 顯示格式。 */
  readonly format = input<string | undefined>(undefined);

  /**
   * Fade settings of the panel, mirroring React `fadeProps`. Hoist them to a
   * class field or signal: an object written inline in the template is a new
   * one on every change detection.
   *
   * @example
   * ```ts
   * readonly fadeProps: FadeProps = { duration: { enter: 100, exit: 100 } };
   * ```
   * ```html
   * <div mznDatePicker [fadeProps]="fadeProps"></div>
   * ```
   */
  readonly fadeProps = input<FadeProps | undefined>(undefined);

  /** 是否全寬。 @default false */
  readonly fullWidth = input(false);

  /**
   * Input bundle, mirroring React `inputProps` (`ariaLabel`, `size`). Hoist it
   * to a class field or signal.
   */
  readonly inputProps = input<MznDatePickerInputProps | undefined>(undefined);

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
  readonly size = input<TextFieldSize>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  protected readonly resolvedSize = computed(
    (): TextFieldSize => this.sizeFromParent() ?? 'main',
  );

  /** 佔位文字。 */
  readonly placeholder = input('');

  /**
   * Popper bundle of the calendar, mirroring React `popperProps`. Hoist it to
   * a class field or signal.
   */
  readonly popperProps = input<MznDatePickerPopperProps | undefined>(undefined);

  /**
   * Whether the picker is read-only. Left unset, the inputs carry no
   * `aria-readonly`; `false` renders `aria-readonly="false"`, as React does.
   */
  readonly readOnly = input<boolean | undefined>(undefined);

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

  /**
   * Whether the field is in the warning state, as React `warning`.
   * @default false
   */
  readonly warning = input(false);

  /**
   * Emits the open state whenever the calendar opens or closes. Mirrors React
   * `onCalendarToggle`.
   */
  readonly calendarToggle = output<boolean>();
  /**
   * Emits the new value (or `undefined` on clear) when the value changes.
   * Mirrors React `onChange`.
   */
  readonly change = output<DateType | undefined>();
  /**
   * Emits the hovered date when a calendar cell is hovered. Mirrors React
   * `onHover`.
   */
  readonly hover = output<DateType>();
  /**
   * Emits when the pointer leaves the calendar panel. Mirrors React `onLeave`.
   */
  readonly leave = output<void>();

  /**
   * 日期變更事件。
   * @deprecated Use `(change)` instead.
   */
  readonly dateChanged = output<DateType | undefined>();
  /**
   * 日曆開關事件。
   * @deprecated Use `(calendarToggle)` instead.
   */
  readonly calendarToggled = output<boolean>();

  protected readonly calendarIcon = CalendarIcon;
  protected readonly dateHostClass = pickerClasses.hostDate;

  private readonly triggerRef = viewChild<MznPickerTrigger, ElementRef>(
    'triggerEl',
    { read: ElementRef },
  );

  protected readonly triggerElement = computed(() => this.triggerRef() ?? null);

  readonly isOpen = signal(false);

  protected readonly panel = createPanelPresence(this.isOpen, this.fadeProps);

  readonly internalValue = signal<DateType | undefined>(undefined);
  readonly internalReferenceDate = signal<DateType>('');

  protected readonly resolvedErrorMessages = computed(
    (): FormattedInputErrorMessages =>
      this.errorMessages() ?? DEFAULT_ERROR_MESSAGES,
  );

  protected readonly resolvedPopperPlacement = computed(
    (): PopperPlacement => this.popperProps()?.placement ?? 'bottom-start',
  );

  protected readonly resolvedPopperOffsetOptions = computed(
    (): PopperOffsetOptions =>
      this.popperProps()?.offsetOptions ?? { mainAxis: 4 },
  );

  protected readonly resolvedFormat = computed(
    () => this.format() ?? getDefaultModeFormat(this.mode()),
  );

  /**
   * Native input `size` (`format.length + 2`), mirroring React `DatePicker`'s
   * default `inputProps.size`.
   */
  protected readonly formatLength = computed(
    () => this.inputProps()?.size ?? this.resolvedFormat().length + 2,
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
    // Escape closes the popper and stays away from a surrounding Modal / Drawer.
    listenPickerEscapeClose({
      destroyRef: this.destroyRef,
      isOpen: (): boolean => this.isOpen(),
      onClose: (): void => this.closeOnEscape(),
    });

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

  ngOnInit(): void {
    // One-shot uncontrolled initial value, as React `defaultValue`.
    const initial = this.defaultValue();
    if (initial !== undefined && this.value() === undefined) {
      this.internalValue.set(initial);
      if (!this.referenceDate()) {
        this.internalReferenceDate.set(initial);
      }
    }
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
          this.emitCalendarToggle(false);
          this.onTouched?.();
        }
      },
      this.destroyRef,
    );
  }

  protected openCalendar(): void {
    if (this.readOnly() || this.disabled()) return;
    this.isOpen.set(true);
    this.emitCalendarToggle(true);
  }

  protected toggleCalendar(event: Event): void {
    event.stopPropagation();
    if (this.readOnly() || this.disabled()) return;

    const next = !this.isOpen();
    this.isOpen.set(next);
    this.emitCalendarToggle(next);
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
    this.emitChange(isoValue);
    this.onTouched?.();
  }

  protected onCalendarChange(date: DateType): void {
    this.internalValue.set(date);
    this.onChange?.(date);
    this.emitChange(date);
    this.isOpen.set(false);
    this.emitCalendarToggle(false);
    this.onTouched?.();
  }

  protected onClear(): void {
    this.internalValue.set(undefined);
    this.onChange?.(undefined);
    this.emitChange(undefined);
    this.onTouched?.();
  }

  /** Emits `change` and its deprecated twin `dateChanged`. */
  private emitChange(value: DateType | undefined): void {
    this.dateChanged.emit(value);
    this.change.emit(value);
  }

  /** Emits `calendarToggle` and its deprecated twin `calendarToggled`. */
  private emitCalendarToggle(open: boolean): void {
    this.calendarToggled.emit(open);
    this.calendarToggle.emit(open);
  }

  private closeOnEscape(): void {
    this.isOpen.set(false);
    this.emitCalendarToggle(false);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;

    if (event.key === 'Enter') {
      this.isOpen.set(false);
      this.emitCalendarToggle(false);
    }
  }
}
