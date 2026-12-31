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
import { pickerClasses, RangePickerValue } from '@mezzanine-ui/core/picker';
import { TextFieldSize } from '@mezzanine-ui/core/text-field';
import {
  createPanelPresence,
  listenPickerEscapeClose,
  injectResolvedSize,
} from '@mezzanine-ui/ng/_internal';
import {
  MZN_CALENDAR_CONFIG,
  type CalendarDayAnnotation,
  type CalendarQuickSelectOption,
  type MznCalendarFooterActionsProps,
  type MznRangeCalendarCalendarProps,
} from '@mezzanine-ui/ng/calendar';
import { ClickAwayService } from '@mezzanine-ui/ng/services';
import {
  type FormattedInputErrorMessages,
  MznRangePickerTrigger,
  type MznRangePickerInputProps,
} from '@mezzanine-ui/ng/picker';
import type {
  PopperOffsetOptions,
  PopperPlacement,
} from '@mezzanine-ui/ng/popper';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';
import { MznDateRangePickerCalendar } from './date-range-picker-calendar.component';
import { type FadeProps } from '@mezzanine-ui/ng/transition';

/**
 * Calendar bundle of the date range picker, mirroring the part of React
 * `calendarProps` that the flat props do not override: the board host props.
 */
export type MznDateRangePickerCalendarProps = MznRangeCalendarCalendarProps;

/**
 * Popper bundle of the date range picker, mirroring the floating-ui options
 * of React `popperProps`.
 */
export interface MznDateRangePickerPopperProps {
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
 * 日期範圍選擇器元件，以雙日曆面板選取日期區間。
 *
 * 第一次點擊設為起始日，第二次點擊設為結束日，
 * 自動正規化為 [start, end]。
 *
 * @example
 * ```html
 * import { MznDateRangePicker } from '@mezzanine-ui/ng/date-range-picker';
 *
 * <div mznDateRangePicker
 *   [(ngModel)]="dateRange"
 *   inputFromPlaceholder="Start Date"
 *   inputToPlaceholder="End Date"
 * ></div>
 * ```
 *
 * @see {@link MznDatePicker} 單一日期選擇器
 */
@Component({
  selector: '[mznDateRangePicker]',
  host: {
    '[attr.clearable]': 'null',
    '[attr.actions]': 'null',
    '[attr.calendarProps]': 'null',
    '[attr.defaultValue]': 'null',
    '[attr.errorMessagesFrom]': 'null',
    '[attr.errorMessagesTo]': 'null',
    '[attr.inputFromProps]': 'null',
    '[attr.inputToProps]': 'null',
    '[attr.popperProps]': 'null',
    '[attr.confirmMode]': 'null',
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
    '[attr.format]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.inputFromPlaceholder]': 'null',
    '[attr.inputToPlaceholder]': 'null',
    '[attr.isDateDisabled]': 'null',
    '[attr.isHalfYearDisabled]': 'null',
    '[attr.isMonthDisabled]': 'null',
    '[attr.isQuarterDisabled]': 'null',
    '[attr.isWeekDisabled]': 'null',
    '[attr.isYearDisabled]': 'null',
    '[attr.quickSelect]': 'null',
    '[attr.renderAnnotations]': 'null',
    '[attr.mode]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.referenceDate]': 'null',
    '[attr.required]': 'null',
    '[attr.size]': 'null',
    '[attr.validateFrom]': 'null',
    '[attr.validateTo]': 'null',
    '[attr.value]': 'null',
  },
  standalone: true,
  imports: [MznDateRangePickerCalendar, MznRangePickerTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(MznDateRangePicker)],
  template: `
    <div
      mznRangePickerTrigger
      #triggerEl
      [format]="resolvedFormat()"
      [inputFromValue]="inputFromValue()"
      [inputToValue]="inputToValue()"
      [inputFromPlaceholder]="inputFromPlaceholder()"
      [inputToPlaceholder]="inputToPlaceholder()"
      [disabled]="disabled()"
      [readOnly]="readOnly()"
      [required]="required()"
      [clearable]="clearable()"
      [error]="error()"
      [errorMessagesFrom]="resolvedErrorMessagesFrom()"
      [errorMessagesTo]="resolvedErrorMessagesTo()"
      [fullWidth]="fullWidth()"
      [inputFromProps]="inputFromProps()"
      [inputToProps]="inputToProps()"
      [size]="resolvedSize()"
      [hostClassModifier]="rangeHostClass()"
      [validateFrom]="validateFrom()"
      [validateTo]="validateTo()"
      (fromFocused)="openCalendar()"
      (toFocused)="openCalendar()"
      (iconClick)="toggleCalendar($event)"
      (cleared)="onClear()"
      (inputFromChanged)="onTriggerFromChange($event)"
      (inputToChanged)="onTriggerToChange($event)"
    ></div>
    @if (panel.mounted()) {
      <div
        mznDateRangePickerCalendar
        [anchor]="triggerElement()"
        [fadeProps]="panel.fadeProps()"
        [open]="isOpen()"
        [referenceDate]="referenceRef()"
        [value]="calendarDisplayValue()"
        [mode]="mode()"
        [calendarProps]="calendarProps()"
        [placement]="resolvedPopperPlacement()"
        [offsetOptions]="resolvedPopperOffsetOptions()"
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
        [actions]="resolvedActions()"
        [showFooterActions]="confirmMode() === 'manual'"
        (rangeChanged)="onRangeChanged($event)"
        (mouseLeave)="onMouseLeave()"
      ></div>
    }
  `,
})
export class MznDateRangePicker
  implements ControlValueAccessor, AfterViewInit, OnInit
{
  private readonly config = inject(MZN_CALENDAR_CONFIG);
  private readonly clickAway = inject(ClickAwayService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElRef = inject(ElementRef<HTMLElement>);

  /** 是否可清除。 @default true */
  readonly clearable = input(true);

  /** 確認模式。immediate = 選完兩個日期自動關閉；manual = 需按 Ok。 @default 'immediate' */
  readonly confirmMode = input<'immediate' | 'manual'>('immediate');

  /**
   * Footer action buttons, mirroring React `actions`. When provided, picking a
   * range stages it instead of committing and closing. In manual mode these
   * override the auto-generated Confirm and Cancel buttons, handlers included.
   * Hoist it to a class field or signal.
   */
  readonly actions = input<MznCalendarFooterActionsProps | undefined>(
    undefined,
  );

  /** Mirrors React `shouldTriggerOnChangeImmediately`. */
  private readonly commitsImmediately = computed(
    (): boolean => this.confirmMode() === 'immediate' && !this.actions(),
  );

  protected readonly resolvedActions = computed(
    (): MznCalendarFooterActionsProps | undefined => {
      const actions = this.actions();

      if (this.confirmMode() !== 'manual') return actions;

      return {
        primaryButtonProps: {
          children: 'Confirm',
          onClick: (): void => this.onConfirm(),
          ...actions?.primaryButtonProps,
        },
        secondaryButtonProps: {
          children: 'Cancel',
          onClick: (): void => this.onCancel(),
          ...actions?.secondaryButtonProps,
        },
      };
    },
  );

  /**
   * Board host props of both calendars, mirroring React `calendarProps`.
   * Hoist it to a class field or signal.
   */
  readonly calendarProps = input<MznDateRangePickerCalendarProps | undefined>(
    undefined,
  );

  /**
   * Initial range when uncontrolled, as React `defaultValue`. Read once on
   * init; ignored when `value` is set.
   */
  readonly defaultValue = input<[DateType, DateType] | undefined>(undefined);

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
   * Error messages of the "from" input, as React `errorMessagesFrom`.
   * @default { enabled: true, invalidInput: 'Input value is not valid.', invalidPaste: 'Pasted content is not valid.' }
   */
  readonly errorMessagesFrom = input<FormattedInputErrorMessages | undefined>(
    undefined,
  );

  /**
   * Error messages of the "to" input, as React `errorMessagesTo`.
   * @default { enabled: true, invalidInput: 'Input value is not valid.', invalidPaste: 'Pasted content is not valid.' }
   */
  readonly errorMessagesTo = input<FormattedInputErrorMessages | undefined>(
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
   * <div mznDateRangePicker [fadeProps]="fadeProps"></div>
   * ```
   */
  readonly fadeProps = input<FadeProps | undefined>(undefined);

  /** 是否全寬。 @default false */
  readonly fullWidth = input(false);

  /** 起始日期輸入框佔位文字。 */
  readonly inputFromPlaceholder = input<string | undefined>(undefined);

  /**
   * Bundle of the "from" input, mirroring React `inputFromProps`. Hoist it to
   * a class field or signal.
   */
  readonly inputFromProps = input<MznRangePickerInputProps | undefined>(
    undefined,
  );

  /** 結束日期輸入框佔位文字。 */
  readonly inputToPlaceholder = input<string | undefined>(undefined);

  /**
   * Bundle of the "to" input, mirroring React `inputToProps`. Hoist it to a
   * class field or signal.
   */
  readonly inputToProps = input<MznRangePickerInputProps | undefined>(
    undefined,
  );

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

  /**
   * Popper bundle of the calendar, mirroring React `popperProps`. Hoist it to
   * a class field or signal.
   */
  readonly popperProps = input<MznDateRangePickerPopperProps | undefined>(
    undefined,
  );

  /**
   * Whether the picker is read-only. Left unset, the inputs carry no
   * `aria-readonly`; `false` renders `aria-readonly="false"`, as React does.
   */
  readonly readOnly = input<boolean | undefined>(undefined);

  /**
   * 日曆初始顯示的參考日期。未設定時使用已選範圍的起始日或當前時間。
   */
  readonly referenceDate = input<DateType | undefined>(undefined);

  /**
   * Whether a value is required, as React's `required`; announced on the input
   * as `aria-required`.
   * @default false
   */
  readonly required = input(false);

  /** 尺寸。 @default 'main' */
  readonly size = input<TextFieldSize>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  protected readonly resolvedSize = computed(
    (): TextFieldSize => this.sizeFromParent() ?? 'main',
  );

  /**
   * Custom validation for typed input in the 'from' field; a rejected value
   * is not committed. The isXDisabled predicates only affect the calendar.
   */
  readonly validateFrom = input<((isoDate: string) => boolean) | undefined>(
    undefined,
  );

  /**
   * Custom validation for typed input in the 'to' field; a rejected value is
   * not committed. The isXDisabled predicates only affect the calendar.
   */
  readonly validateTo = input<((isoDate: string) => boolean) | undefined>(
    undefined,
  );

  /** 外部值（受控模式）。 */
  readonly value = input<RangePickerValue | undefined>(undefined);

  /**
   * Emits the open state whenever the calendar opens or closes. Mirrors React
   * `onCalendarToggle`.
   */
  readonly calendarToggle = output<boolean>();

  /**
   * Emits the committed range (`[undefined, undefined]` on clear) when the
   * value changes. Mirrors React `onChange`.
   */
  readonly change = output<RangePickerValue>();

  /**
   * Emits the committed range when the value changes.
   * @deprecated Use `(change)` instead.
   */
  readonly rangeChanged = output<RangePickerValue>();

  private readonly triggerRef = viewChild<MznRangePickerTrigger, ElementRef>(
    'triggerEl',
    { read: ElementRef },
  );
  protected readonly triggerElement = computed(() => this.triggerRef() ?? null);

  /**
   * Directive instance of the trigger, used to imperatively focus the
   * "to" input after the first calendar click (matches React parity).
   */
  private readonly triggerComponent = viewChild(MznRangePickerTrigger);

  readonly isOpen = signal(false);

  protected readonly panel = createPanelPresence(this.isOpen, this.fadeProps);

  /**
   * 已 commit 的日期範圍（用於表單控制與 input 顯示）。
   */
  private readonly committedValue = signal<RangePickerValue>([
    undefined,
    undefined,
  ] as unknown as RangePickerValue);

  /**
   * 進行中的選取狀態（對應 React 的 internalFrom/internalTo + isSelecting）。
   *
   * - `undefined` 代表目前沒有在選取，input 顯示 committedValue
   * - `[start, undefined]` 代表第一次點擊後、尚未選完 end
   * - `[start, end]` 代表兩個日期都選了，等待 Confirm（manual）或已 commit（immediate 已清除）
   *
   * Input 顯示與 calendarDisplayValue 在 staged 存在時優先讀 staged，
   * 達成選取過程中 input 即時反映選取中日期的效果。
   */
  private readonly stagedValue = signal<
    [DateType | undefined, DateType | undefined] | undefined
  >(undefined);

  /**
   * 目前有效的範圍值：選取中時讀 staged，否則 fallback 到 committed。
   * 對應 React 的 `from = isSelecting ? internalFrom : (valueProp?.[0] ?? internalFrom)`。
   */
  private readonly effectiveRange = computed(
    (): readonly [DateType | undefined, DateType | undefined] => {
      const staged = this.stagedValue();
      if (staged) return staged;
      const committed = this.committedValue();
      return [committed?.[0], committed?.[1]] as const;
    },
  );

  protected readonly resolvedErrorMessagesFrom = computed(
    (): FormattedInputErrorMessages =>
      this.errorMessagesFrom() ?? DEFAULT_ERROR_MESSAGES,
  );

  protected readonly resolvedErrorMessagesTo = computed(
    (): FormattedInputErrorMessages =>
      this.errorMessagesTo() ?? DEFAULT_ERROR_MESSAGES,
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
   * 根據 mode 決定套用的 range host class。
   * - year mode: mzn-picker--range-year
   * - non-day non-year: mzn-picker--range-slim
   * - day: mzn-picker--range
   */
  protected readonly rangeHostClass = computed((): string => {
    const m = this.mode();
    if (m === 'year') return pickerClasses.hostRangeYear;
    if (m !== 'day') return pickerClasses.hostRangeSlim;
    return '';
  });

  /**
   * 起始日期的格式化字串，供 from 輸入框顯示。
   * 選取進行中會優先顯示 staged 值（對應 React 的 internalFrom + isSelecting）。
   */
  protected readonly inputFromValue = computed((): string | undefined => {
    const [from] = this.effectiveRange();
    if (!from) return undefined;
    const c = this.config;
    return c.formatToString(c.locale, from, this.resolvedFormat()) ?? undefined;
  });

  /**
   * 結束日期的格式化字串，供 to 輸入框顯示。
   * 選取進行中會優先顯示 staged 值（對應 React 的 internalTo + isSelecting）。
   */
  protected readonly inputToValue = computed((): string | undefined => {
    const [, to] = this.effectiveRange();
    if (!to) return undefined;
    const c = this.config;
    return c.formatToString(c.locale, to, this.resolvedFormat()) ?? undefined;
  });

  /**
   * 傳入 MznDateRangePickerCalendar 的 value。
   * 選取進行中優先顯示 staged，未 staged 時 fallback 到 committed。
   * 支援第一次點擊後單一日期的暫存顯示。
   */
  protected readonly calendarDisplayValue = computed(
    (): ReadonlyArray<DateType> => {
      const [from, to] = this.effectiveRange();
      if (from && to) return [from, to];
      if (from) return [from];
      return [];
    },
  );

  /**
   * 左側日曆的參考日期。
   */
  protected readonly referenceRef = computed((): DateType => {
    const c = this.config;
    const extRef = this.referenceDate();
    const val = this.committedValue();
    return extRef ?? val?.[0] ?? c.getNow();
  });

  private _onChange: ((value: RangePickerValue) => void) | null = null;
  private _onTouched: (() => void) | null = null;

  constructor() {
    // Escape closes the popper and stays away from a surrounding Modal / Drawer.
    listenPickerEscapeClose({
      destroyRef: this.destroyRef,
      isOpen: (): boolean => this.isOpen(),
      onClose: (): void => this.onCancel(),
    });

    effect(() => {
      const v = this.value();
      if (v) this.committedValue.set(v);
    });
  }

  ngOnInit(): void {
    // One-shot uncontrolled initial range, as React `defaultValue`.
    const initial = this.defaultValue();
    if (initial && !this.value()) {
      this.committedValue.set(initial);
    }
  }

  writeValue(value: RangePickerValue | undefined): void {
    this.committedValue.set(
      value ?? ([undefined, undefined] as unknown as RangePickerValue),
    );
  }

  registerOnChange(fn: (value: RangePickerValue) => void): void {
    this._onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this._onTouched = fn;
  }

  ngAfterViewInit(): void {
    this.clickAway.listen(
      this.hostElRef.nativeElement,
      () => {
        if (this.isOpen()) {
          this.onCancel();
          this._onTouched?.();
        }
      },
      this.destroyRef,
    );
  }

  protected openCalendar(): void {
    if (this.readOnly() || this.disabled()) return;
    this.setOpen(true);
  }

  protected toggleCalendar(event: Event): void {
    event.stopPropagation();
    if (this.readOnly() || this.disabled()) return;
    this.setOpen(!this.isOpen());
  }

  /**
   * Handle typed-input from the "from" slot. Parses, validates, and updates
   * staged state; if a "to" already exists and the new "from" is after it,
   * swap to keep [start, end] order. In immediate mode a complete range is
   * committed immediately; in manual mode the range remains staged until
   * Confirm (matches React).
   */
  protected onTriggerFromChange({
    isoValue,
  }: {
    isoValue: string;
    rawDigits: string;
  }): void {
    if (!isoValue) return;
    const validate = this.validateFrom();
    if (validate && !validate(isoValue)) return;
    const c = this.config;
    // The formatter has already parsed the typed text into an ISO date
    const parsed = isoValue;
    const [, currentTo] = this.effectiveRange();
    const [nextFrom, nextTo]: [DateType, DateType | undefined] =
      currentTo && c.isBefore(currentTo, parsed)
        ? [currentTo, parsed]
        : [parsed, currentTo];
    this.applyTypedRange(nextFrom, nextTo);
  }

  /** Handle typed-input from the "to" slot. See `onTriggerFromChange`. */
  protected onTriggerToChange({
    isoValue,
  }: {
    isoValue: string;
    rawDigits: string;
  }): void {
    if (!isoValue) return;
    const validate = this.validateTo();
    if (validate && !validate(isoValue)) return;
    const c = this.config;
    // The formatter has already parsed the typed text into an ISO date
    const parsed = isoValue;
    const [currentFrom] = this.effectiveRange();
    const [nextFrom, nextTo]: [DateType | undefined, DateType] =
      currentFrom && c.isBefore(parsed, currentFrom)
        ? [parsed, currentFrom]
        : [currentFrom, parsed];
    this.applyTypedRange(nextFrom, nextTo);
  }

  /**
   * Shared commit/stage routing for typed input on both from/to slots.
   * Immediate mode commits a complete range or stages a partial one;
   * manual mode always stages until Confirm.
   */
  private applyTypedRange(
    nextFrom: DateType | undefined,
    nextTo: DateType | undefined,
  ): void {
    if (this.commitsImmediately()) {
      if (nextFrom && nextTo) {
        this.commitRange(nextFrom, nextTo);
        this.stagedValue.set(undefined);
      } else {
        this.stagedValue.set([nextFrom, nextTo]);
      }
    } else {
      this.stagedValue.set([nextFrom, nextTo]);
    }
  }

  protected onRangeChanged([start, end]: [
    DateType,
    DateType | undefined,
  ]): void {
    if (end === undefined) {
      // First click — stage [start, undefined] so the "from" input
      // immediately reflects the selection-in-progress, matching React's
      // `internalFrom + isSelecting` behaviour.
      this.stagedValue.set([start, undefined]);

      // React: "開始新的選取，則先清除值" — when starting a new selection
      // over a previously complete range, immediate mode clears the external
      // value. Manual mode preserves committed so Cancel can restore it.
      if (this.commitsImmediately()) {
        const committed = this.committedValue();
        if (committed?.[0] && committed?.[1]) {
          const empty: RangePickerValue = [
            undefined,
            undefined,
          ] as unknown as RangePickerValue;
          this.committedValue.set(empty);
          this._onChange?.(empty);
          this.emitChange(empty);
        }
      }

      // React: `inputToRef.current?.focus()` — move focus to the "to" input.
      this.triggerComponent()?.focusTo();
      return;
    }

    // Second click — full range picked
    if (this.commitsImmediately()) {
      this.commitRange(start, end);
      this.stagedValue.set(undefined);
    } else {
      // In manual mode, stage the selection — do NOT touch committedValue
      // until the user presses Confirm.
      this.stagedValue.set([start, end]);
    }
  }

  protected onConfirm(): void {
    const staged = this.stagedValue();
    if (staged?.[0] && staged?.[1]) {
      this.commitRange(staged[0], staged[1]);
    }
    this.stagedValue.set(undefined);
  }

  protected onCancel(): void {
    this.stagedValue.set(undefined);
    this.setOpen(false);
  }

  protected onMouseLeave(): void {
    // Mouse left the calendar panel — hover state is managed internally by MznRangeCalendar.
  }

  protected onClear(): void {
    const empty: RangePickerValue = [
      undefined,
      undefined,
    ] as unknown as RangePickerValue;
    this.committedValue.set(empty);
    this.stagedValue.set(undefined);
    this._onChange?.(empty);
    this.emitChange(empty);
    this._onTouched?.();
  }

  /**
   * Sets the open state and emits `calendarToggle` when it actually changes,
   * as React `onCalendarToggle`.
   */
  private setOpen(open: boolean): void {
    if (this.isOpen() === open) return;
    this.isOpen.set(open);
    this.calendarToggle.emit(open);
  }

  /** Emits `change` and its deprecated twin `rangeChanged`. */
  private emitChange(value: RangePickerValue): void {
    this.rangeChanged.emit(value);
    this.change.emit(value);
  }

  private commitRange(start: DateType, end: DateType): void {
    const range: RangePickerValue = [start, end];
    this.committedValue.set(range);
    this._onChange?.(range);
    this.emitChange(range);
    this.setOpen(false);
    this._onTouched?.();
  }
}
