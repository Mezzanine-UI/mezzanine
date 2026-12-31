import {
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
  calendarClasses,
  DateType,
  getDefaultModeFormat,
} from '@mezzanine-ui/core/calendar';
import type { TextFieldSize } from '@mezzanine-ui/core/text-field';
import {
  createPanelPresence,
  listenPickerEscapeClose,
  MznCalendarViewState,
  MznPickerPopper,
  injectResolvedSize,
} from '@mezzanine-ui/ng/_internal';
import {
  MZN_CALENDAR_CONFIG,
  type CalendarDayAnnotation,
  type MznCalendarBoardProps,
} from '@mezzanine-ui/ng/calendar';
import { ClickAwayService } from '@mezzanine-ui/ng/services';
import { MznCalendar } from '@mezzanine-ui/ng/calendar';
import {
  MznCalendarFooterActions,
  type MznCalendarFooterActionsProps,
} from '@mezzanine-ui/ng/_internal';
import {
  type PopperOffsetOptions,
  type PopperPlacement,
} from '@mezzanine-ui/ng/popper';
import clsx from 'clsx';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';
import {
  MznMultipleDatePickerTrigger,
  DateValue,
} from './multiple-date-picker-trigger.component';

/**
 * Calendar bundle of the multiple date picker, mirroring the part of React
 * `calendarProps` that the flat props do not override.
 */
export interface MznMultipleDatePickerCalendarProps {
  /** Other props of the day board host. */
  readonly calendarDaysProps?: MznCalendarBoardProps;
  /** Other props of the half-year board host. */
  readonly calendarHalfYearsProps?: MznCalendarBoardProps;
  /** Other props of the month board host. */
  readonly calendarMonthsProps?: MznCalendarBoardProps;
  /** Other props of the quarter board host. */
  readonly calendarQuartersProps?: MznCalendarBoardProps;
  /** Other props of the week board host. */
  readonly calendarWeeksProps?: MznCalendarBoardProps;
  /** Other props of the year board host. */
  readonly calendarYearsProps?: MznCalendarBoardProps;
  /** Extra class of the calendar host. */
  readonly className?: string;
  /** The locale of the weekday header. */
  readonly displayWeekDayLocale?: string;
  /** Per-date annotation render function. */
  readonly renderAnnotations?: (date: DateType) => CalendarDayAnnotation;
}

/**
 * Popper bundle of the multiple date picker, mirroring the floating-ui
 * options of React `popperProps`.
 */
export interface MznMultipleDatePickerPopperProps {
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

/**
 * 多日期選擇器元件，允許選取多個日期。
 *
 * 觸發器以可關閉標籤的形式呈現已選日期（由 `MznMultipleDatePickerTrigger` 處理），
 * 支援 `'counter'` 與 `'wrap'` 兩種溢出策略。
 * 面板底部顯示 Confirm / Cancel 操作按鈕；按下 Confirm 才會正式提交選取結果。
 *
 * @example
 * ```html
 * import { MznMultipleDatePicker } from '@mezzanine-ui/ng/multiple-date-picker';
 *
 * <div mznMultipleDatePicker
 *   [(ngModel)]="selectedDates"
 *   placeholder="Select dates"
 * ></div>
 * ```
 *
 * @see MznMultipleDatePickerTrigger
 */
@Component({
  selector: '[mznMultipleDatePicker]',
  host: {
    style: 'display: contents',
    '[attr.actions]': 'null',
    '[attr.active]': 'null',
    '[attr.calendarProps]': 'null',
    '[attr.cancelText]': 'null',
    '[attr.clearable]': 'null',
    '[attr.confirmText]': 'null',
    '[attr.disableOnDoubleNext]': 'null',
    '[attr.disableOnDoublePrev]': 'null',
    '[attr.disableOnNext]': 'null',
    '[attr.disableOnPrev]': 'null',
    '[attr.disabled]': 'null',
    '[attr.disabledMonthSwitch]': 'null',
    '[attr.disabledYearSwitch]': 'null',
    '[attr.displayMonthLocale]': 'null',
    '[attr.error]': 'null',
    '[attr.format]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.isDateDisabled]': 'null',
    '[attr.maxSelections]': 'null',
    '[attr.mode]': 'null',
    '[attr.overflowStrategy]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.popperProps]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.referenceDate]': 'null',
    '[attr.required]': 'null',
    '[attr.size]': 'null',
    '[attr.value]': 'null',
  },
  standalone: true,
  imports: [
    MznCalendar,
    MznCalendarFooterActions,
    MznPickerPopper,
    MznMultipleDatePickerTrigger,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    MznCalendarViewState,
    provideValueAccessor(MznMultipleDatePicker),
  ],
  template: `
    <div
      mznMultipleDatePickerTrigger
      [active]="isOpen()"
      [clearable]="clearable()"
      [disabled]="disabled()"
      [error]="error()"
      [fullWidth]="fullWidth()"
      [overflowStrategy]="overflowStrategy()"
      [placeholder]="placeholder()"
      [readOnly]="readOnly()"
      [required]="required()"
      [size]="resolvedSize()"
      [value]="pendingDateValues()"
      (cleared)="onClear()"
      (focused)="openCalendar()"
      (suffixClicked)="toggleCalendar($event)"
      (tagClosed)="onTagClose($event)"
    ></div>
    @if (panel.mounted()) {
      <div
        mznPickerPopper
        [anchor]="triggerElement()"
        [fadeProps]="panel.fadeProps()"
        [open]="isOpen()"
        [placement]="resolvedPopperPlacement()"
        [offsetOptions]="resolvedPopperOffsetOptions()"
      >
        <div [class]="calendarHostClass">
          <div [class]="mainWithFooterClass">
            <div
              mznCalendar
              [class]="calendarClass()"
              [calendarDaysProps]="calendarProps()?.calendarDaysProps"
              [calendarHalfYearsProps]="calendarProps()?.calendarHalfYearsProps"
              [calendarMonthsProps]="calendarProps()?.calendarMonthsProps"
              [calendarQuartersProps]="calendarProps()?.calendarQuartersProps"
              [calendarWeeksProps]="calendarProps()?.calendarWeeksProps"
              [calendarYearsProps]="calendarProps()?.calendarYearsProps"
              [disabledFooterControl]="true"
              [disabledMonthSwitch]="disabledMonthSwitch() ?? false"
              [disabledYearSwitch]="disabledYearSwitch() ?? false"
              [disableOnDoubleNext]="disableOnDoubleNext() ?? false"
              [disableOnDoublePrev]="disableOnDoublePrev() ?? false"
              [disableOnNext]="disableOnNext() ?? false"
              [disableOnPrev]="disableOnPrev() ?? false"
              [displayMonthLocale]="displayMonthLocale()"
              [displayWeekDayLocale]="calendarProps()?.displayWeekDayLocale"
              [renderAnnotations]="calendarProps()?.renderAnnotations"
              [referenceDate]="internalReferenceDate()"
              [value]="pendingValue()"
              [mode]="mode()"
              [isDateDisabled]="resolvedIsDateDisabled()"
              (dateChanged)="onCalendarChange($event)"
            ></div>
            <div
              mznCalendarFooterActions
              [cancelDisabled]="
                actions()?.secondaryButtonProps?.disabled ?? false
              "
              [cancelText]="
                actions()?.secondaryButtonProps?.children ?? cancelText()
              "
              [confirmDisabled]="
                actions()?.primaryButtonProps?.disabled ??
                pendingValue().length === 0
              "
              [confirmText]="
                actions()?.primaryButtonProps?.children ?? confirmText()
              "
              (confirmed)="onFooterConfirm()"
              (cancelled)="onFooterCancel()"
            ></div>
          </div>
        </div>
      </div>
    }
  `,
})
export class MznMultipleDatePicker implements ControlValueAccessor {
  private readonly clickAway = inject(ClickAwayService);
  private readonly config = inject(MZN_CALENDAR_CONFIG);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElRef = inject(ElementRef<HTMLElement>);

  // ---------------------------------------------------------------------------
  // Inputs (alphabetical)
  // ---------------------------------------------------------------------------

  /**
   * Footer action buttons, mirroring React `actions`. `children` and
   * `disabled` override the defaults; an `onClick` replaces the built-in
   * confirm or cancel handler, as in React. Hoist it to a class field or
   * signal.
   */
  readonly actions = input<MznCalendarFooterActionsProps | undefined>(
    undefined,
  );

  /**
   * 觸發器是否呈現 active（開啟）樣式。
   * 通常由 isOpen 內部狀態控制，此 input 允許外部覆寫顯示狀態。
   * @default false
   */
  readonly active = input(false);

  /**
   * Calendar bundle, mirroring React `calendarProps`. Hoist it to a class
   * field or signal.
   */
  readonly calendarProps = input<
    MznMultipleDatePickerCalendarProps | undefined
  >(undefined);

  /** 取消按鈕文字。 @default 'Cancel' */
  readonly cancelText = input('Cancel');

  /** 是否可清除。 @default true */
  readonly clearable = input(true);

  /** 確認按鈕文字。 @default 'Ok' */
  readonly confirmText = input('Ok');

  /**
   * Disable the calendar's double-next control.
   * @default false
   */
  readonly disableOnDoubleNext = input<boolean | undefined>(undefined);

  /**
   * Disable the calendar's double-prev control.
   * @default false
   */
  readonly disableOnDoublePrev = input<boolean | undefined>(undefined);

  /**
   * Disable the calendar's next control.
   * @default false
   */
  readonly disableOnNext = input<boolean | undefined>(undefined);

  /**
   * Disable the calendar's prev control.
   * @default false
   */
  readonly disableOnPrev = input<boolean | undefined>(undefined);

  /** 是否停用。 @default false */
  readonly disabled = input(false);

  /**
   * Disable the calendar's month switch.
   * @default false
   */
  readonly disabledMonthSwitch = input<boolean | undefined>(undefined);

  /**
   * Disable the calendar's year switch.
   * @default false
   */
  readonly disabledYearSwitch = input<boolean | undefined>(undefined);

  /** Locale of the calendar month labels. Defaults to the config locale. */
  readonly displayMonthLocale = input<string | undefined>(undefined);

  /** 是否為錯誤狀態。 @default false */
  readonly error = input(false);

  /** 日曆格式字串。未設定時使用 mode 的預設格式。 */
  readonly format = input<string | undefined>(undefined);

  /** 是否全寬。 @default false */
  readonly fullWidth = input(false);

  /** 判斷特定日期是否禁用的函式。 */
  readonly isDateDisabled = input<((date: DateType) => boolean) | undefined>(
    undefined,
  );

  /** 最多可選取日期數量。超過後未選取日期將被禁用。 */
  readonly maxSelections = input<number | undefined>(undefined);

  /** 日曆模式。 @default 'day' */
  readonly mode = input<CalendarMode>('day');

  /**
   * 標籤溢出時的顯示策略。
   * - `'counter'`：顯示 +N 數字
   * - `'wrap'`：換行顯示
   * @default 'counter'
   */
  readonly overflowStrategy = input<'counter' | 'wrap'>('counter');

  /** 佔位文字。 @default '' */
  readonly placeholder = input('');

  /**
   * Popper bundle of the calendar, mirroring React `popperProps`. Hoist it to
   * a class field or signal.
   */
  readonly popperProps = input<MznMultipleDatePickerPopperProps | undefined>(
    undefined,
  );

  /** 是否唯讀。 @default false */
  readonly readOnly = input(false);

  /** 日曆的初始參考日期。未設定時預設為當前時間。 */
  readonly referenceDate = input<DateType | undefined>(undefined);

  /** 是否為必填欄位。 @default false */
  readonly required = input(false);

  /** 觸發器尺寸。 @default 'main' */
  readonly size = input<TextFieldSize>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  protected readonly resolvedSize = computed(
    (): TextFieldSize => this.sizeFromParent() ?? 'main',
  );

  /** 外部控制的日期值（非 CVA 模式時使用）。 */
  readonly value = input<ReadonlyArray<DateType> | undefined>(undefined);

  // ---------------------------------------------------------------------------
  // Outputs
  // ---------------------------------------------------------------------------

  /**
   * Emits the open state whenever the calendar opens or closes. Mirrors React
   * `onCalendarToggle`.
   */
  readonly calendarToggle = output<boolean>();

  /** 已選取日期變更事件（按下 Confirm 後觸發）。 */
  readonly datesChanged = output<ReadonlyArray<DateType>>();

  // ---------------------------------------------------------------------------
  // Internal state
  // ---------------------------------------------------------------------------

  protected readonly calendarHostClass = calendarClasses.host;
  protected readonly mainWithFooterClass = calendarClasses.mainWithFooter;
  protected readonly calendarClass = computed((): string =>
    clsx(calendarClasses.noShadowHost, this.calendarProps()?.className),
  );

  protected readonly resolvedPopperPlacement = computed(
    (): PopperPlacement => this.popperProps()?.placement ?? 'bottom-start',
  );

  protected readonly resolvedPopperOffsetOptions = computed(
    (): PopperOffsetOptions =>
      this.popperProps()?.offsetOptions ?? { mainAxis: 4 },
  );

  private readonly triggerRef = viewChild(MznMultipleDatePickerTrigger);
  // The trigger host is `display: contents`; anchor to its rendered field.
  protected readonly triggerElement = computed(
    () => this.triggerRef()?.fieldElement() ?? null,
  );

  readonly isOpen = signal(false);

  protected readonly panel = createPanelPresence(this.isOpen);

  /**
   * 已提交（confirmed）的日期值，作為 CVA 的真實值。
   */
  readonly committedValue = signal<ReadonlyArray<DateType>>([]);

  /**
   * 面板開啟期間的暫存選取值。按下 Confirm 才同步至 committedValue。
   */
  readonly pendingValue = signal<ReadonlyArray<DateType>>([]);

  readonly internalReferenceDate = signal<DateType>('');

  private readonly resolvedFormat = computed(
    () => this.format() ?? getDefaultModeFormat(this.mode()),
  );

  /** 將 pendingValue 轉換為 DateValue[] 供觸發器顯示標籤。 */
  protected readonly pendingDateValues = computed(
    (): ReadonlyArray<DateValue> => {
      const c = this.config;
      const fmt = this.resolvedFormat();

      return this.pendingValue().map((date) => ({
        id: date,
        name: c.formatToString(c.locale, date, fmt),
        date,
      }));
    },
  );

  /** 當 maxSelections 已達上限時，禁用尚未選取的日期。 */
  protected readonly resolvedIsDateDisabled = computed(
    (): ((date: DateType) => boolean) | undefined => {
      const externalFn = this.isDateDisabled();
      const maxSel = this.maxSelections();

      if (maxSel === undefined) return externalFn;

      return (date: DateType): boolean => {
        if (externalFn?.(date)) return true;
        const c = this.config;
        const current = this.pendingValue();
        const alreadySelected = current.some((d) => c.isSameDate(d, date));

        return !alreadySelected && current.length >= maxSel;
      };
    },
  );

  // ---------------------------------------------------------------------------
  // CVA
  // ---------------------------------------------------------------------------

  private onChange: ((value: ReadonlyArray<DateType>) => void) | null = null;
  private onTouched: (() => void) | null = null;

  constructor() {
    // Escape reverts, closes the popper and stays away from a surrounding Modal / Drawer.
    listenPickerEscapeClose({
      destroyRef: this.destroyRef,
      isOpen: (): boolean => this.isOpen(),
      onClose: (): void => this.onCancel(),
    });

    // Sync external value input to committedValue
    effect(() => {
      const v = this.value();
      if (v) {
        this.committedValue.set(v);
        this.pendingValue.set(v);
      }
    });

    // Sync external referenceDate input when provided
    effect(() => {
      const ref = this.referenceDate();
      if (ref) this.internalReferenceDate.set(ref);
    });

    // Derive referenceDate from committed value when no explicit prop given
    effect(() => {
      const ref = this.committedValue();
      if (ref.length > 0) {
        this.internalReferenceDate.set(ref[ref.length - 1]);
      } else if (!this.referenceDate()) {
        this.internalReferenceDate.set(this.config.getNow());
      }
    });

    // Click-away: revert and close (matches React usePickerDocumentEventClose).
    // The overflow tooltip is portalled out of the host; a click in it (for
    // example dismissing a tag) keeps the calendar open and the pending value,
    // as in React.
    let clickAwayCleanup: (() => void) | null = null;

    effect(() => {
      const open = this.isOpen();
      const overflowTooltipEl = this.triggerRef()?.overflowTooltipElement();

      clickAwayCleanup?.();
      clickAwayCleanup = null;

      if (open) {
        clickAwayCleanup = this.clickAway.listen(
          [this.hostElRef.nativeElement, overflowTooltipEl],
          () => this.onCancel(),
          this.destroyRef,
        );
      }
    });

    this.destroyRef.onDestroy(() => {
      clickAwayCleanup?.();
    });
  }

  writeValue(value: ReadonlyArray<DateType> | undefined): void {
    const v = value ?? [];
    this.committedValue.set(v);
    this.pendingValue.set(v);
  }

  registerOnChange(fn: (value: ReadonlyArray<DateType>) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  // ---------------------------------------------------------------------------
  // Event handlers
  // ---------------------------------------------------------------------------

  protected openCalendar(): void {
    if (this.readOnly() || this.disabled()) return;
    // Reset pending to current committed value when opening
    this.pendingValue.set([...this.committedValue()]);
    this.setOpen(true);
  }

  protected toggleCalendar(event: Event): void {
    event.stopPropagation();
    if (this.readOnly() || this.disabled()) return;
    if (this.isOpen()) {
      this.onCancel();
    } else {
      this.openCalendar();
    }
  }

  protected onCalendarChange(date: DateType): void {
    const c = this.config;
    const current = [...this.pendingValue()];
    const existIdx = current.findIndex((d) => c.isSameDate(d, date));
    const maxSelections = this.maxSelections();

    // If max reached and date is not already selected, do not add
    if (
      existIdx < 0 &&
      maxSelections !== undefined &&
      current.length >= maxSelections
    ) {
      return;
    }

    const next =
      existIdx >= 0
        ? [...current.slice(0, existIdx), ...current.slice(existIdx + 1)]
        : [...current, date];

    this.pendingValue.set(next);
  }

  protected onTagClose(date: DateType): void {
    const c = this.config;
    const next = this.pendingValue().filter((d) => !c.isSameDate(d, date));
    this.pendingValue.set(next);
  }

  /** Footer confirm: a bundle `onClick` replaces the default, as in React. */
  protected onFooterConfirm(): void {
    const custom = this.actions()?.primaryButtonProps?.onClick;

    if (custom) custom();
    else this.onConfirm();
  }

  /** Footer cancel: a bundle `onClick` replaces the default, as in React. */
  protected onFooterCancel(): void {
    const custom = this.actions()?.secondaryButtonProps?.onClick;

    if (custom) custom();
    else this.onCancel();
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

  protected onConfirm(): void {
    const confirmed = [...this.pendingValue()];
    this.committedValue.set(confirmed);
    this.onChange?.(confirmed);
    this.datesChanged.emit(confirmed);
    this.onTouched?.();
    this.setOpen(false);
  }

  protected onCancel(): void {
    // Revert pending to committed
    this.pendingValue.set([...this.committedValue()]);
    this.setOpen(false);
  }

  protected onClear(): void {
    this.committedValue.set([]);
    this.pendingValue.set([]);
    this.onChange?.([]);
    this.datesChanged.emit([]);
    this.onTouched?.();
  }
}
