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
import { DateType } from '@mezzanine-ui/core/calendar';
import { TextFieldSize } from '@mezzanine-ui/core/text-field';
import { isImeComposing } from '@mezzanine-ui/core/utils';
import { ClockIcon } from '@mezzanine-ui/icons';
import {
  createPanelPresence,
  listenPickerEscapeClose,
  injectResolvedSize,
} from '@mezzanine-ui/ng/_internal';
import { MZN_CALENDAR_CONFIG } from '@mezzanine-ui/ng/calendar';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import {
  type FormattedInputErrorMessages,
  MznPickerTrigger,
} from '@mezzanine-ui/ng/picker';
import type {
  PopperOffsetOptions,
  PopperPlacement,
} from '@mezzanine-ui/ng/popper';
import { ClickAwayService } from '@mezzanine-ui/ng/services';
import { MznTimePickerPanel } from './time-picker-panel.component';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';
import { type FadeProps } from '@mezzanine-ui/ng/transition';

/**
 * Input bundle of the time picker, mirroring the parts of React `inputProps`
 * that have an Angular counterpart.
 */
export interface MznTimePickerInputProps {
  /** `aria-label` of the inner `<input>`. */
  readonly ariaLabel?: string;
  /** Native `size` of the inner `<input>`. */
  readonly size?: number;
}

/**
 * Popper bundle of the time picker, mirroring the floating-ui options of
 * React `popperProps`.
 */
export interface MznTimePickerPopperProps {
  /**
   * Placement of the time panel popper.
   * @default 'bottom-start'
   */
  readonly placement?: PopperPlacement;
  /**
   * Offset of the time panel popper.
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
 * 時間選擇器元件，點擊輸入框開啟時間面板。
 *
 * 採用兩階段提交：面板中的變更為 pending，
 * 點擊「Ok」提交，「Cancel」放棄。
 *
 * @example
 * ```html
 * import { MznTimePicker } from '@mezzanine-ui/ng/time-picker';
 *
 * <div mznTimePicker
 *   [(ngModel)]="selectedTime"
 *   placeholder="Select time"
 * ></div>
 * ```
 *
 * @see {@link MznTimePanel} 時間面板元件
 */
@Component({
  selector: '[mznTimePicker]',
  host: {
    '[attr.placeholder]': 'null',
    '[attr.disabled]': 'null',
    '[attr.readOnly]': 'null',
    '[attr.clearable]': 'null',
    '[attr.error]': 'null',
    '[attr.fadeProps]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.hideHour]': 'null',
    '[attr.hideMinute]': 'null',
    '[attr.hideSecond]': 'null',
    '[attr.hourStep]': 'null',
    '[attr.minuteStep]': 'null',
    '[attr.secondStep]': 'null',
    '[attr.size]': 'null',
    '[attr.format]': 'null',
    '[attr.required]': 'null',
    '[attr.value]': 'null',
    '[attr.defaultValue]': 'null',
    '[attr.errorMessages]': 'null',
    '[attr.inputProps]': 'null',
    '[attr.popperProps]': 'null',
    '[attr.warning]': 'null',
  },
  standalone: true,
  imports: [MznIcon, MznPickerTrigger, MznTimePickerPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(MznTimePicker)],
  template: `
    <div
      mznPickerTrigger
      #triggerEl
      [ariaLabel]="inputProps()?.ariaLabel"
      [errorMessages]="resolvedErrorMessages()"
      [format]="resolvedFormat()"
      [inputSize]="inputProps()?.size"
      [value]="displayValue()"
      [placeholder]="placeholder() || undefined"
      [disabled]="disabled()"
      [readOnly]="readOnly()"
      [required]="required()"
      [clearable]="clearable()"
      [error]="error()"
      [fullWidth]="fullWidth()"
      [size]="resolvedSize()"
      [validate]="validateFn"
      [warning]="warning()"
      (inputFocused)="openPanel()"
      (cleared)="onClear()"
      (inputKeydown)="onKeydown($event)"
      (valueChanged)="onTriggerValueChange($event)"
    >
      <i
        mznIcon
        suffix
        aria-label="Open time picker"
        [clickable]="!readOnly()"
        [icon]="clockIcon"
        (click)="togglePanel($event)"
      ></i>
    </div>
    @if (panel.mounted()) {
      <div
        mznTimePickerPanel
        [anchor]="triggerElement()"
        [fadeProps]="panel.fadeProps()"
        [open]="isOpen()"
        [value]="pendingValue()"
        [hideHour]="hideHour()"
        [hideMinute]="hideMinute()"
        [hideSecond]="hideSecond()"
        [hourStep]="hourStep()"
        [minuteStep]="minuteStep()"
        [secondStep]="secondStep()"
        [popperPlacement]="resolvedPopperPlacement()"
        [popperOffsetOptions]="resolvedPopperOffsetOptions()"
        (timeChanged)="onPanelChange($event)"
        (confirmed)="onConfirm()"
        (cancelled)="onCancel()"
      ></div>
    }
  `,
})
export class MznTimePicker
  implements ControlValueAccessor, AfterViewInit, OnInit
{
  private readonly clickAway = inject(ClickAwayService);
  private readonly config = inject(MZN_CALENDAR_CONFIG);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElRef = inject(ElementRef<HTMLElement>);

  /** 佔位文字。 */
  readonly placeholder = input('');
  /** 是否禁用。 */
  readonly disabled = input(false);
  /**
   * Whether the picker is read-only. Left unset, the inputs carry no
   * `aria-readonly`; `false` renders `aria-readonly="false"`, as React does.
   */
  readonly readOnly = input<boolean | undefined>(undefined);
  /** 是否可清除。 */
  readonly clearable = input(true);
  /** 是否有錯誤。 */
  readonly error = input(false);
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
   * <div mznTimePicker [fadeProps]="fadeProps"></div>
   * ```
   */
  readonly fadeProps = input<FadeProps | undefined>(undefined);

  /** 是否全寬。 */
  readonly fullWidth = input(false);
  /** 是否隱藏小時。 */
  readonly hideHour = input(false);
  /** 是否隱藏分鐘。 */
  readonly hideMinute = input(false);
  /** 是否隱藏秒鐘。 */
  readonly hideSecond = input(false);
  /** 小時步長。 */
  readonly hourStep = input(1);
  /** 分鐘步長。 */
  readonly minuteStep = input(1);
  /** 秒鐘步長。 */
  readonly secondStep = input(1);
  /** 輸入框尺寸。 */
  readonly size = input<TextFieldSize>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  protected readonly resolvedSize = computed(
    (): TextFieldSize => this.sizeFromParent() ?? 'main',
  );
  /** 顯示格式。 */
  readonly format = input<string | undefined>(undefined);
  /**
   * 是否為必填欄位。
   * @default false
   */
  readonly required = input(false);
  /** 外部值（受控模式）。 */
  readonly value = input<DateType | undefined>(undefined);

  /**
   * Initial value when uncontrolled, as React `defaultValue`. Read once on
   * init; ignored when `value` is set.
   */
  readonly defaultValue = input<DateType | undefined>(undefined);
  /**
   * Error messages of the typed input, as React `errorMessages`.
   * @default { enabled: true, invalidInput: 'Input value is not valid.', invalidPaste: 'Pasted content is not valid.' }
   */
  readonly errorMessages = input<FormattedInputErrorMessages | undefined>(
    undefined,
  );
  /**
   * Input bundle, mirroring React `inputProps` (`ariaLabel`, `size`). Hoist it
   * to a class field or signal.
   */
  readonly inputProps = input<MznTimePickerInputProps | undefined>(undefined);
  /**
   * Popper bundle of the time panel, mirroring React `popperProps`. Hoist it
   * to a class field or signal.
   */
  readonly popperProps = input<MznTimePickerPopperProps | undefined>(undefined);
  /**
   * Whether the field is in the warning state, as React `warning`.
   * @default false
   */
  readonly warning = input(false);

  /**
   * Emits the committed value (or `undefined` on clear) when the value
   * changes. Mirrors React `onChange`.
   */
  readonly change = output<DateType | undefined>();
  /**
   * Emits the open state whenever the panel opens or closes. Mirrors React
   * `onPanelToggle`.
   */
  readonly panelToggle = output<boolean>();

  /**
   * 時間變更事件。
   * @deprecated Use `(change)` instead.
   */
  readonly timeChanged = output<DateType | undefined>();
  /**
   * 面板開關事件。
   * @deprecated Use `(panelToggle)` instead.
   */
  readonly panelToggled = output<boolean>();

  protected readonly clockIcon = ClockIcon;

  private readonly triggerRef = viewChild<MznPickerTrigger, ElementRef>(
    'triggerEl',
    { read: ElementRef },
  );

  protected readonly triggerElement = computed(() => this.triggerRef() ?? null);

  readonly isOpen = signal(false);

  protected readonly panel = createPanelPresence(this.isOpen, this.fadeProps);

  readonly internalValue = signal<DateType | undefined>(undefined);
  readonly pendingValue = signal<DateType | undefined>(undefined);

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

  protected readonly resolvedFormat = computed(() => {
    const format = this.format();

    if (format) return format;
    return this.hideSecond() ? 'HH:mm' : this.config.defaultTimeFormat;
  });

  protected readonly displayValue = computed(() => {
    const val = this.internalValue();
    if (!val) return '';
    return this.config.formatToString(
      this.config.locale,
      val,
      this.resolvedFormat(),
    );
  });

  private onChange: ((value: DateType | undefined) => void) | null = null;
  private onTouched: (() => void) | null = null;

  constructor() {
    // Escape closes the popper and stays away from a surrounding Modal / Drawer.
    listenPickerEscapeClose({
      destroyRef: this.destroyRef,
      isOpen: (): boolean => this.isOpen(),
      onClose: (): void => this.onCancel(),
    });

    effect(() => {
      const v = this.value();
      if (v !== undefined) {
        this.internalValue.set(v);
      }
    });
  }

  ngOnInit(): void {
    // One-shot uncontrolled initial value, as React `defaultValue`.
    const initial = this.defaultValue();
    if (initial !== undefined && this.value() === undefined) {
      this.internalValue.set(initial);
    }
  }

  writeValue(value: DateType | undefined): void {
    this.internalValue.set(value ?? undefined);
  }

  registerOnChange(fn: (value: DateType | undefined) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Click away → cancel (do not commit), like React TimePicker. */
  ngAfterViewInit(): void {
    this.clickAway.listen(
      this.hostElRef.nativeElement,
      () => {
        if (this.isOpen()) {
          this.onCancel();
          this.onTouched?.();
        }
      },
      this.destroyRef,
    );
  }

  protected openPanel(): void {
    if (this.readOnly() || this.disabled()) return;
    const init = this.internalValue() ?? this.computeCurrentTime();
    this.pendingValue.set(init);
    this.isOpen.set(true);
    this.emitPanelToggle(true);
  }

  protected togglePanel(event: Event): void {
    event.stopPropagation();
    if (this.readOnly() || this.disabled()) return;

    if (this.isOpen()) {
      this.onCancel();
    } else {
      this.openPanel();
    }
  }

  /**
   * Validate predicate for typed time input: rejects a time off the hour /
   * minute / second step. The formatter has already parsed it into an ISO
   * date. Mirrors React TimePicker.validateTimeStep.
   */
  protected readonly validateFn = (isoTime: string): boolean => {
    const c = this.config;
    const isValidStep = (value: number, step: number): boolean =>
      step <= 1 || value % step === 0;

    if (!this.hideHour() && !isValidStep(c.getHour(isoTime), this.hourStep())) {
      return false;
    }
    if (
      !this.hideMinute() &&
      !isValidStep(c.getMinute(isoTime), this.minuteStep())
    ) {
      return false;
    }
    if (
      !this.hideSecond() &&
      !isValidStep(c.getSecond(isoTime), this.secondStep())
    ) {
      return false;
    }

    return true;
  };

  /**
   * Handle typed time string from MznPickerTrigger.
   * The formatter has already parsed it into an ISO date, so it is committed
   * as-is, mirroring React TimePicker.
   */
  protected onTriggerValueChange({
    isoValue,
  }: {
    isoValue: string;
    rawDigits: string;
  }): void {
    if (!isoValue) return;
    this.internalValue.set(isoValue);
    this.onChange?.(isoValue);
    this.emitChange(isoValue);
    // Keep the panel's pending value in sync so Ok does not restore the old time
    this.pendingValue.set(isoValue);
    this.onTouched?.();
  }

  protected onPanelChange(val: DateType): void {
    this.pendingValue.set(val);
  }

  protected onConfirm(): void {
    const val = this.pendingValue();
    if (val) {
      this.internalValue.set(val);
      this.onChange?.(val);
      this.emitChange(val);
    }
    this.pendingValue.set(undefined);
    this.isOpen.set(false);
    this.emitPanelToggle(false);
    this.onTouched?.();
  }

  protected onCancel(): void {
    this.pendingValue.set(undefined);
    this.isOpen.set(false);
    this.emitPanelToggle(false);
  }

  protected onClear(): void {
    this.internalValue.set(undefined);
    this.onChange?.(undefined);
    this.emitChange(undefined);
    this.onTouched?.();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;

    if (event.key === 'Enter') {
      this.onConfirm();
    }
  }

  /** Emits `change` and its deprecated twin `timeChanged`. */
  private emitChange(value: DateType | undefined): void {
    this.timeChanged.emit(value);
    this.change.emit(value);
  }

  /** Emits `panelToggle` and its deprecated twin `panelToggled`. */
  private emitPanelToggle(open: boolean): void {
    this.panelToggled.emit(open);
    this.panelToggle.emit(open);
  }

  private computeCurrentTime(): DateType {
    const c = this.config;
    const now = c.getNow();
    let result = now;

    if (!this.hideHour()) {
      const step = this.hourStep();
      result = c.setHour(
        result,
        Math.min(Math.round(c.getHour(now) / step) * step, 23),
      );
    }
    if (!this.hideMinute()) {
      const step = this.minuteStep();
      result = c.setMinute(
        result,
        Math.min(Math.round(c.getMinute(now) / step) * step, 59),
      );
    }
    if (!this.hideSecond()) {
      const step = this.secondStep();
      result = c.setSecond(
        result,
        Math.min(Math.round(c.getSecond(now) / step) * step, 59),
      );
    }

    return result;
  }
}
