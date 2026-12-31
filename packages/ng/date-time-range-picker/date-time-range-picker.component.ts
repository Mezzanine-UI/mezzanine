import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  OutputEmitterRef,
  signal,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import { CalendarMode, DateType } from '@mezzanine-ui/core/calendar';
import { dateTimeRangePickerClasses as classes } from '@mezzanine-ui/core/date-time-range-picker';
import { RangePickerValue } from '@mezzanine-ui/core/picker';
import { TextFieldSize } from '@mezzanine-ui/core/text-field';
import {
  LongTailArrowDownIcon,
  LongTailArrowRightIcon,
} from '@mezzanine-ui/icons';
import { MznDateTimePicker } from '@mezzanine-ui/ng/date-time-picker';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import type { FormattedInputErrorMessages } from '@mezzanine-ui/ng/picker';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';
import clsx from 'clsx';
import { type FadeProps } from '@mezzanine-ui/ng/transition';
import { injectResolvedSize } from '@mezzanine-ui/ng/_internal';

/**
 * Calendar bundle shared by both pickers, mirroring React `calendarProps`.
 */
export type MznDateTimeRangePickerCalendarProps = NonNullable<
  ReturnType<MznDateTimePicker['calendarProps']>
>;

/**
 * Input bundle shared by both pickers, mirroring React `inputLeftProps` /
 * `inputRightProps`.
 */
export type MznDateTimeRangePickerInputProps = NonNullable<
  ReturnType<MznDateTimePicker['inputLeftProps']>
>;

/**
 * Popper bundle shared by both pickers, mirroring React `popperProps` /
 * `popperPropsTime`.
 */
export type MznDateTimeRangePickerPopperProps = NonNullable<
  ReturnType<MznDateTimePicker['popperProps']>
>;

/** Payload of `panelToggle`, as emitted by the inner `MznDateTimePicker`. */
export type MznDateTimeRangePickerPanelToggleEvent =
  MznDateTimePicker['panelToggle'] extends OutputEmitterRef<infer T>
    ? T
    : never;

/**
 * 日期時間範圍選擇器元件，組合兩個 `MznDateTimePicker` 以選取起止時間。
 *
 * 鏡像 React `DateTimeRangePicker` 的組合模式：
 * 兩個獨立的 DateTimePicker + 方向箭頭 icon。
 *
 * @example
 * ```html
 * import { MznDateTimeRangePicker } from '@mezzanine-ui/ng/date-time-range-picker';
 *
 * <div mznDateTimeRangePicker
 *   [(ngModel)]="dateTimeRange"
 *   placeholderLeft="Select date"
 *   placeholderRight="Select time"
 * ></div>
 * ```
 *
 * @see {@link MznDateTimePicker} 日期時間選擇器元件
 */
@Component({
  selector: '[mznDateTimeRangePicker]',
  host: {
    '[class]': 'hostClasses()',
    '[attr.calendarProps]': 'null',
    '[attr.clearable]': 'null',
    '[attr.direction]': 'null',
    '[attr.disableOnDoubleNext]': 'null',
    '[attr.disableOnDoublePrev]': 'null',
    '[attr.disableOnNext]': 'null',
    '[attr.disableOnPrev]': 'null',
    '[attr.disabled]': 'null',
    '[attr.disabledMonthSwitch]': 'null',
    '[attr.fadeProps]': 'null',
    '[attr.disabledYearSwitch]': 'null',
    '[attr.displayMonthLocale]': 'null',
    '[attr.error]': 'null',
    '[attr.errorMessagesLeft]': 'null',
    '[attr.errorMessagesRight]': 'null',
    '[attr.formatDate]': 'null',
    '[attr.formatTime]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.hideHour]': 'null',
    '[attr.hideMinute]': 'null',
    '[attr.hideSecond]': 'null',
    '[attr.hourStep]': 'null',
    '[attr.inputLeftProps]': 'null',
    '[attr.inputRightProps]': 'null',
    '[attr.isDateDisabled]': 'null',
    '[attr.isHalfYearDisabled]': 'null',
    '[attr.isMonthDisabled]': 'null',
    '[attr.isQuarterDisabled]': 'null',
    '[attr.isWeekDisabled]': 'null',
    '[attr.isYearDisabled]': 'null',
    '[attr.minuteStep]': 'null',
    '[attr.mode]': 'null',
    '[attr.placeholderLeft]': 'null',
    '[attr.placeholderRight]': 'null',
    '[attr.popperProps]': 'null',
    '[attr.popperPropsTime]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.referenceDate]': 'null',
    '[attr.required]': 'null',
    '[attr.secondStep]': 'null',
    '[attr.size]': 'null',
    '[attr.validateLeft]': 'null',
    '[attr.validateRight]': 'null',
    '[attr.value]': 'null',
    '[attr.warning]': 'null',
  },
  standalone: true,
  imports: [MznDateTimePicker, MznIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(MznDateTimeRangePicker)],
  template: `
    <div
      mznDateTimePicker
      [calendarProps]="calendarProps()"
      [clearable]="clearable()"
      [disableOnDoubleNext]="disableOnDoubleNext()"
      [disableOnDoublePrev]="disableOnDoublePrev()"
      [disableOnNext]="disableOnNext()"
      [disableOnPrev]="disableOnPrev()"
      [disabledMonthSwitch]="disabledMonthSwitch()"
      [disabledYearSwitch]="disabledYearSwitch()"
      [displayMonthLocale]="displayMonthLocale()"
      [errorMessagesLeft]="errorMessagesLeft()"
      [errorMessagesRight]="errorMessagesRight()"
      [inputLeftProps]="inputLeftProps()"
      [inputRightProps]="inputRightProps()"
      [isHalfYearDisabled]="isHalfYearDisabled()"
      [isMonthDisabled]="isMonthDisabled()"
      [isQuarterDisabled]="isQuarterDisabled()"
      [isWeekDisabled]="isWeekDisabled()"
      [isYearDisabled]="isYearDisabled()"
      [mode]="mode()"
      [popperProps]="popperProps()"
      [popperPropsTime]="popperPropsTime()"
      [referenceDate]="referenceDate()"
      [disabled]="disabled()"
      [error]="error()"
      [formatDate]="formatDate()"
      [formatTime]="formatTime()"
      [fadeProps]="fadeProps()"
      [fullWidth]="fullWidth()"
      [hideHour]="hideHour()"
      [hideMinute]="hideMinute()"
      [hideSecond]="hideSecond()"
      [hourStep]="hourStep()"
      [isDateDisabled]="isDateDisabled()"
      [minuteStep]="minuteStep()"
      [placeholderLeft]="placeholderLeft()"
      [placeholderRight]="placeholderRight()"
      [readOnly]="readOnly()"
      [required]="required()"
      [secondStep]="secondStep()"
      [size]="resolvedSize()"
      [validateLeft]="validateLeft()"
      [validateRight]="validateRight()"
      [value]="fromValue()"
      [warning]="warning()"
      (change)="onFromChange($event)"
      (clear)="clear.emit($event)"
      (hover)="hover.emit($event)"
      (leave)="leave.emit()"
      (panelToggle)="onPanelToggle(0, $event)"
    ></div>
    <i mznIcon [icon]="arrowIcon()" [class]="arrowClass"></i>
    <div
      mznDateTimePicker
      [calendarProps]="calendarProps()"
      [clearable]="clearable()"
      [disableOnDoubleNext]="disableOnDoubleNext()"
      [disableOnDoublePrev]="disableOnDoublePrev()"
      [disableOnNext]="disableOnNext()"
      [disableOnPrev]="disableOnPrev()"
      [disabledMonthSwitch]="disabledMonthSwitch()"
      [disabledYearSwitch]="disabledYearSwitch()"
      [displayMonthLocale]="displayMonthLocale()"
      [errorMessagesLeft]="errorMessagesLeft()"
      [errorMessagesRight]="errorMessagesRight()"
      [inputLeftProps]="inputLeftProps()"
      [inputRightProps]="inputRightProps()"
      [isHalfYearDisabled]="isHalfYearDisabled()"
      [isMonthDisabled]="isMonthDisabled()"
      [isQuarterDisabled]="isQuarterDisabled()"
      [isWeekDisabled]="isWeekDisabled()"
      [isYearDisabled]="isYearDisabled()"
      [mode]="mode()"
      [popperProps]="popperProps()"
      [popperPropsTime]="popperPropsTime()"
      [referenceDate]="referenceDate()"
      [disabled]="disabled()"
      [error]="error()"
      [formatDate]="formatDate()"
      [formatTime]="formatTime()"
      [fadeProps]="fadeProps()"
      [fullWidth]="fullWidth()"
      [hideHour]="hideHour()"
      [hideMinute]="hideMinute()"
      [hideSecond]="hideSecond()"
      [hourStep]="hourStep()"
      [isDateDisabled]="isDateDisabled()"
      [minuteStep]="minuteStep()"
      [placeholderLeft]="placeholderLeft()"
      [placeholderRight]="placeholderRight()"
      [readOnly]="readOnly()"
      [required]="required()"
      [secondStep]="secondStep()"
      [size]="resolvedSize()"
      [validateLeft]="validateLeft()"
      [validateRight]="validateRight()"
      [value]="toValue()"
      [warning]="warning()"
      (change)="onToChange($event)"
      (clear)="clear.emit($event)"
      (hover)="hover.emit($event)"
      (leave)="leave.emit()"
      (panelToggle)="onPanelToggle(1, $event)"
    ></div>
  `,
})
export class MznDateTimeRangePicker implements ControlValueAccessor {
  // ─── Inputs (alphabetical, mirroring React DateTimeRangePickerProps) ───

  readonly clearable = input(true);

  /**
   * 兩個日期時間選擇器的排列方向。
   * @default 'row'
   */
  readonly direction = input<'row' | 'column'>('row');

  readonly disabled = input(false);
  readonly error = input(false);

  /** 日期顯示格式。 */
  readonly formatDate = input<string | undefined>(undefined);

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
   * <div mznDateTimeRangePicker [fadeProps]="fadeProps"></div>
   * ```
   */
  readonly fadeProps = input<FadeProps | undefined>(undefined);

  /** 時間顯示格式。 */
  readonly formatTime = input<string | undefined>(undefined);

  readonly fullWidth = input(false);

  /** 是否隱藏小時。 */
  readonly hideHour = input(false);

  /** 是否隱藏分鐘。 */
  readonly hideMinute = input(false);

  readonly hideSecond = input(false);

  /** 小時步長。 */
  readonly hourStep = input(1);

  readonly isDateDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );

  /** 分鐘步長。 */
  readonly minuteStep = input(1);

  /** 日期輸入的佔位文字。 */
  readonly placeholderLeft = input<string | undefined>(undefined);

  /** 時間輸入的佔位文字。 */
  readonly placeholderRight = input<string | undefined>(undefined);

  /**
   * Whether the picker is read-only. Left unset, the inputs carry no
   * `aria-readonly`; `false` renders `aria-readonly="false"`, as React does.
   */
  readonly readOnly = input<boolean | undefined>(undefined);

  /**
   * 是否為必填欄位。
   * @default false
   */
  readonly required = input(false);

  /** 秒鐘步長。 */
  readonly secondStep = input(1);

  /**
   * 觸發器尺寸。
   * @default 'main'
   */
  readonly size = input<TextFieldSize>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  protected readonly resolvedSize = computed(
    (): TextFieldSize => this.sizeFromParent() ?? 'main',
  );

  readonly value = input<RangePickerValue | undefined>(undefined);

  // ─── Inputs shared with both pickers (React `sharedProps`) ─────────────

  /**
   * Calendar bundle of both pickers, mirroring React `calendarProps`. Hoist it
   * to a class field or signal.
   */
  readonly calendarProps = input<
    MznDateTimeRangePickerCalendarProps | undefined
  >(undefined);

  /** Disable the calendar's double-next control on both pickers. */
  readonly disableOnDoubleNext = input<boolean | undefined>(undefined);

  /** Disable the calendar's double-prev control on both pickers. */
  readonly disableOnDoublePrev = input<boolean | undefined>(undefined);

  /** Disable the calendar's next control on both pickers. */
  readonly disableOnNext = input<boolean | undefined>(undefined);

  /** Disable the calendar's prev control on both pickers. */
  readonly disableOnPrev = input<boolean | undefined>(undefined);

  /** Disable the calendar's month switch on both pickers. */
  readonly disabledMonthSwitch = input<boolean | undefined>(undefined);

  /** Disable the calendar's year switch on both pickers. */
  readonly disabledYearSwitch = input<boolean | undefined>(undefined);

  /** Locale of the calendar month labels on both pickers. */
  readonly displayMonthLocale = input<string | undefined>(undefined);

  /**
   * Messages shown when the date input of either picker rejects what was
   * typed or pasted, mirroring React `errorMessagesLeft`. Hoist it to a class
   * field or signal.
   */
  readonly errorMessagesLeft = input<FormattedInputErrorMessages | undefined>(
    undefined,
  );

  /**
   * Messages shown when the time input of either picker rejects what was
   * typed or pasted, mirroring React `errorMessagesRight`. Hoist it to a class
   * field or signal.
   */
  readonly errorMessagesRight = input<FormattedInputErrorMessages | undefined>(
    undefined,
  );

  /**
   * Date input bundle of both pickers, mirroring React `inputLeftProps`. Avoid
   * values that must be unique. Hoist it to a class field or signal.
   */
  readonly inputLeftProps = input<MznDateTimeRangePickerInputProps | undefined>(
    undefined,
  );

  /**
   * Time input bundle of both pickers, mirroring React `inputRightProps`.
   * Avoid values that must be unique. Hoist it to a class field or signal.
   */
  readonly inputRightProps = input<
    MznDateTimeRangePickerInputProps | undefined
  >(undefined);

  /** Half-year disabled predicate of both pickers' calendars. */
  readonly isHalfYearDisabled = input<
    ((date: DateType) => boolean) | undefined
  >(undefined);

  /** Month disabled predicate of both pickers' calendars. */
  readonly isMonthDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );

  /** Quarter disabled predicate of both pickers' calendars. */
  readonly isQuarterDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );

  /** Week disabled predicate of both pickers' calendars. */
  readonly isWeekDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );

  /** Year disabled predicate of both pickers' calendars. */
  readonly isYearDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );

  /**
   * Calendar mode of both pickers, as React `mode`.
   * @default 'day'
   */
  readonly mode = input<CalendarMode>('day');

  /**
   * Calendar popper bundle of both pickers, mirroring React `popperProps`.
   * Hoist it to a class field or signal.
   */
  readonly popperProps = input<MznDateTimeRangePickerPopperProps | undefined>(
    undefined,
  );

  /**
   * Time panel popper bundle of both pickers, mirroring React
   * `popperPropsTime`. Hoist it to a class field or signal.
   */
  readonly popperPropsTime = input<
    MznDateTimeRangePickerPopperProps | undefined
  >(undefined);

  /** Reference date of both pickers' calendars. */
  readonly referenceDate = input<DateType | undefined>(undefined);

  /**
   * Extra check for a date typed into either picker; returning `false`
   * rejects it. Mirrors React `validateLeft`.
   */
  readonly validateLeft = input<((isoDate: string) => boolean) | undefined>(
    undefined,
  );

  /**
   * Extra check for a time typed into either picker; returning `false`
   * rejects it. Mirrors React `validateRight`.
   */
  readonly validateRight = input<((isoDate: string) => boolean) | undefined>(
    undefined,
  );

  /**
   * Whether both pickers show the warning state.
   * @default false
   */
  readonly warning = input(false);

  // ─── Outputs ──────────────────────────────────────────────────────────

  /**
   * Emits the new `[from, to]` range when either picker changes. Mirrors React
   * `onChange`.
   */
  readonly change = output<RangePickerValue>();

  /** Emits when either picker is cleared. Mirrors React `onClear`. */
  readonly clear = output<MouseEvent>();

  /**
   * Emits the hovered date when a calendar cell of either picker is hovered.
   * Mirrors React `onHover`.
   */
  readonly hover = output<DateType>();

  /**
   * Emits when the pointer leaves either picker's calendar panel. Mirrors React
   * `onLeave`.
   */
  readonly leave = output<void>();

  /**
   * Re-emits either picker's panel toggle (`open`, `focusedInput`). Mirrors
   * React `onPanelToggle`.
   */
  readonly panelToggle = output<MznDateTimeRangePickerPanelToggleEvent>();

  /**
   * Emits the new `[from, to]` range when either picker changes.
   * @deprecated Use `(change)` instead.
   */
  readonly rangeChanged = output<RangePickerValue>();

  // ─── Internal state ───────────────────────────────────────────────────

  protected readonly arrowClass = classes.arrow;

  protected readonly arrowIcon = computed(() =>
    this.direction() === 'column'
      ? LongTailArrowDownIcon
      : LongTailArrowRightIcon,
  );

  protected readonly hostClasses = computed((): string =>
    clsx(
      classes.host,
      this.direction() === 'column' ? classes.column : classes.row,
    ),
  );

  private readonly internalValue = signal<RangePickerValue>([
    undefined,
    undefined,
  ] as unknown as RangePickerValue);

  protected readonly fromValue = computed(
    (): DateType | undefined => this.internalValue()?.[0],
  );

  protected readonly toValue = computed(
    (): DateType | undefined => this.internalValue()?.[1],
  );

  private onChange: ((value: RangePickerValue) => void) | null = null;
  private onTouched: (() => void) | null = null;

  constructor() {
    effect(() => {
      const v = this.value();
      if (v) this.internalValue.set(v);
    });
  }

  // ─── ControlValueAccessor ─────────────────────────────────────────────

  writeValue(value: RangePickerValue | undefined): void {
    this.internalValue.set(
      value ?? ([undefined, undefined] as unknown as RangePickerValue),
    );
  }

  registerOnChange(fn: (value: RangePickerValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  // ─── Handlers ─────────────────────────────────────────────────────────

  /** Last panel state of each picker, to drop the inner initial emission. */
  private readonly lastPanelState: [
    MznDateTimeRangePickerPanelToggleEvent,
    MznDateTimeRangePickerPanelToggleEvent,
  ] = [
    { open: false, focusedInput: null },
    { open: false, focusedInput: null },
  ];

  /**
   * Forwards a picker's panel toggle when its state actually changes, so the
   * closed state each inner picker reports on init is not re-emitted (React
   * does not call `onPanelToggle` on mount).
   */
  protected onPanelToggle(
    index: 0 | 1,
    event: MznDateTimeRangePickerPanelToggleEvent,
  ): void {
    const last = this.lastPanelState[index];
    if (last.open === event.open && last.focusedInput === event.focusedInput) {
      return;
    }
    this.lastPanelState[index] = event;
    this.panelToggle.emit(event);
  }

  protected onFromChange(newFrom: DateType | undefined): void {
    const range: RangePickerValue = [
      newFrom,
      this.toValue(),
    ] as RangePickerValue;

    this.internalValue.set(range);
    this.onChange?.(range);
    this.rangeChanged.emit(range);
    this.change.emit(range);
    this.onTouched?.();
  }

  protected onToChange(newTo: DateType | undefined): void {
    const range: RangePickerValue = [
      this.fromValue(),
      newTo,
    ] as RangePickerValue;

    this.internalValue.set(range);
    this.onChange?.(range);
    this.rangeChanged.emit(range);
    this.change.emit(range);
    this.onTouched?.();
  }
}
