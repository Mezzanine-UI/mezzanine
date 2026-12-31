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
  linkedSignal,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import { DateType } from '@mezzanine-ui/core/calendar';
import { RangePickerValue } from '@mezzanine-ui/core/picker';
import { TextFieldSize } from '@mezzanine-ui/core/text-field';
import { ClockIcon } from '@mezzanine-ui/icons';
import {
  createPanelPresence,
  listenPickerEscapeClose,
  MznPickerPopper,
  injectResolvedSize,
} from '@mezzanine-ui/ng/_internal';
import { MZN_CALENDAR_CONFIG } from '@mezzanine-ui/ng/calendar';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import {
  type PopperOffsetOptions,
  type PopperPlacement,
} from '@mezzanine-ui/ng/popper';
import { MznTimePanel } from '@mezzanine-ui/ng/time-panel';
import {
  type FormattedInputErrorMessages,
  MznRangePickerTrigger,
  type MznRangePickerInputProps,
} from '@mezzanine-ui/ng/picker';
import { ClickAwayService } from '@mezzanine-ui/ng/services';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';
import { alignToInput } from './align-to-input';
import { type FadeProps } from '@mezzanine-ui/ng/transition';

/**
 * Popper bundle of the time range picker, mirroring the floating-ui options
 * of React `popperProps`.
 */
export interface MznTimeRangePickerPopperProps {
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
 * 時間範圍選擇器元件，以雙時間面板選取時間區間。
 *
 * 使用 `MznRangePickerTrigger` 提供雙輸入框 + 箭頭分隔，
 * 對齊 React 的 `TimeRangePicker` 渲染結構。
 *
 * @example
 * ```html
 * import { MznTimeRangePicker } from '@mezzanine-ui/ng/time-range-picker';
 *
 * <div mznTimeRangePicker
 *   [(ngModel)]="timeRange"
 *   inputFromPlaceholder="Start time"
 *   inputToPlaceholder="End time"
 * ></div>
 * ```
 */
@Component({
  selector: '[mznTimeRangePicker]',
  host: {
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
    '[attr.format]': 'null',
    '[attr.required]': 'null',
    '[attr.size]': 'null',
    '[attr.value]': 'null',
    '[attr.errorMessagesFrom]': 'null',
    '[attr.errorMessagesTo]': 'null',
    '[attr.inputFromPlaceholder]': 'null',
    '[attr.inputFromProps]': 'null',
    '[attr.inputToPlaceholder]': 'null',
    '[attr.inputToProps]': 'null',
    '[attr.popperProps]': 'null',
    '[attr.validateFrom]': 'null',
    '[attr.validateTo]': 'null',
  },
  standalone: true,
  imports: [MznIcon, MznPickerPopper, MznTimePanel, MznRangePickerTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(MznTimeRangePicker)],
  template: `
    <div
      mznRangePickerTrigger
      #triggerEl
      [format]="resolvedFormat()"
      [inputFromValue]="displayFromValue()"
      [inputToValue]="displayToValue()"
      [inputFromPlaceholder]="inputFromPlaceholder()"
      [inputToPlaceholder]="inputToPlaceholder()"
      [inputFromProps]="inputFromProps()"
      [inputToProps]="inputToProps()"
      [errorMessagesFrom]="resolvedErrorMessagesFrom()"
      [errorMessagesTo]="resolvedErrorMessagesTo()"
      [validateFrom]="validateFrom()"
      [validateTo]="validateTo()"
      [disabled]="disabled()"
      [readOnly]="readOnly()"
      [required]="required()"
      [clearable]="clearable()"
      [error]="error()"
      [fullWidth]="fullWidth()"
      [size]="resolvedSize()"
      (fromFocused)="openPanel('from')"
      (toFocused)="openPanel('to')"
      (cleared)="onClear()"
      (inputFromChanged)="onFromInputChange($event)"
      (inputToChanged)="onToInputChange($event)"
      (iconClick)="togglePanel($event)"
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
        mznPickerPopper
        [anchor]="triggerElement()"
        [middleware]="panelMiddleware()"
        [fadeProps]="panel.fadeProps()"
        [open]="isOpen()"
        [placement]="resolvedPopperPlacement()"
        [offsetOptions]="resolvedPopperOffsetOptions()"
      >
        <div
          mznTimePanel
          [value]="panelValue()"
          [hideHour]="hideHour()"
          [hideMinute]="hideMinute()"
          [hideSecond]="hideSecond()"
          [hourStep]="hourStep()"
          [minuteStep]="minuteStep()"
          [secondStep]="secondStep()"
          (timeChanged)="onPanelTimeChange($event)"
          (confirmed)="onConfirm()"
          (cancelled)="onCancel()"
        ></div>
      </div>
    }
  `,
})
export class MznTimeRangePicker implements ControlValueAccessor, AfterViewInit {
  private readonly clickAway = inject(ClickAwayService);
  private readonly config = inject(MZN_CALENDAR_CONFIG);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostElRef = inject(ElementRef<HTMLElement>);

  readonly disabled = input(false);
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
   * <div mznTimeRangePicker [fadeProps]="fadeProps"></div>
   * ```
   */
  readonly fadeProps = input<FadeProps | undefined>(undefined);

  /**
   * Whether the picker is read-only. Left unset, the inputs carry no
   * `aria-readonly`; `false` renders `aria-readonly="false"`, as React does.
   */
  readonly readOnly = input<boolean | undefined>(undefined);
  readonly clearable = input(true);
  readonly error = input(false);
  readonly fullWidth = input(false);
  readonly hideHour = input(false);
  readonly hideMinute = input(false);
  readonly hideSecond = input(false);
  readonly hourStep = input(1);
  readonly minuteStep = input(1);
  readonly secondStep = input(1);
  readonly format = input<string | undefined>(undefined);
  readonly required = input(false);
  readonly size = input<TextFieldSize>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  protected readonly resolvedSize = computed(
    (): TextFieldSize => this.sizeFromParent() ?? 'main',
  );
  readonly value = input<RangePickerValue | undefined>(undefined);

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
  /**
   * Placeholder of the "from" input, as React `inputFromPlaceholder`. Without
   * one, the empty input shows the format mask.
   */
  readonly inputFromPlaceholder = input<string | undefined>(undefined);
  /**
   * Bundle of the "from" input, mirroring React `inputFromProps`. Hoist it to
   * a class field or signal.
   */
  readonly inputFromProps = input<MznRangePickerInputProps | undefined>(
    undefined,
  );
  /**
   * Placeholder of the "to" input, as React `inputToPlaceholder`. Without
   * one, the empty input shows the format mask.
   */
  readonly inputToPlaceholder = input<string | undefined>(undefined);
  /**
   * Bundle of the "to" input, mirroring React `inputToProps`. Hoist it to a
   * class field or signal.
   */
  readonly inputToProps = input<MznRangePickerInputProps | undefined>(
    undefined,
  );
  /**
   * Popper bundle of the time panel, mirroring React `popperProps`. Hoist it
   * to a class field or signal.
   */
  readonly popperProps = input<MznTimeRangePickerPopperProps | undefined>(
    undefined,
  );
  /**
   * Custom validation of typed text in the "from" input, as React
   * `validateFrom`; a rejected value is not committed.
   */
  readonly validateFrom = input<((isoDate: string) => boolean) | undefined>(
    undefined,
  );
  /**
   * Custom validation of typed text in the "to" input, as React
   * `validateTo`; a rejected value is not committed.
   */
  readonly validateTo = input<((isoDate: string) => boolean) | undefined>(
    undefined,
  );

  /**
   * Emits the committed range once both ends are set, or
   * `[undefined, undefined]` on clear. Mirrors React `onChange`.
   */
  readonly change = output<RangePickerValue>();
  /**
   * Emits the open state whenever the panel opens or closes. Mirrors React
   * `onPanelToggle`.
   */
  readonly panelToggle = output<boolean>();

  /**
   * 面板開關事件。
   * @deprecated Use `(panelToggle)` instead.
   */
  readonly panelToggled = output<boolean>();
  /**
   * 範圍變更事件。
   * @deprecated Use `(change)` instead.
   */
  readonly rangeChanged = output<RangePickerValue>();

  protected readonly clockIcon = ClockIcon;

  private readonly triggerRef = viewChild<MznRangePickerTrigger, ElementRef>(
    'triggerEl',
    { read: ElementRef },
  );
  protected readonly triggerElement = computed(() => this.triggerRef() ?? null);

  readonly focusedInput = signal<'from' | 'to' | null>(null);

  /** The side the panel is for. Stays on it while the panel fades out. */
  private readonly panelSide = linkedSignal<
    'from' | 'to' | null,
    'from' | 'to'
  >({
    source: this.focusedInput,
    computation: (side, previous) => side ?? previous?.value ?? 'from',
  });

  protected readonly isOpen = computed(
    (): boolean => this.focusedInput() !== null,
  );

  protected readonly panel = createPanelPresence(this.isOpen, this.fadeProps);

  protected readonly panelValue = computed(() =>
    this.panelSide() === 'from'
      ? (this.pendingStart() ?? this.committedFrom())
      : (this.pendingEnd() ?? this.committedTo()),
  );

  private readonly committedFrom = signal<DateType | undefined>(undefined);
  private readonly committedTo = signal<DateType | undefined>(undefined);
  readonly pendingStart = signal<DateType | undefined>(undefined);
  readonly pendingEnd = signal<DateType | undefined>(undefined);

  protected readonly resolvedErrorMessagesFrom = computed(
    (): FormattedInputErrorMessages =>
      this.errorMessagesFrom() ?? DEFAULT_ERROR_MESSAGES,
  );

  protected readonly resolvedErrorMessagesTo = computed(
    (): FormattedInputErrorMessages =>
      this.errorMessagesTo() ?? DEFAULT_ERROR_MESSAGES,
  );

  /** The panel opens below the field, aligned to the focused input. */
  protected readonly panelMiddleware = computed(() => [
    alignToInput(this.panelSide(), (side) => {
      const [from, to] =
        this.triggerRef()?.nativeElement.querySelectorAll('input') ?? [];

      return side === 'to' ? to : from;
    }),
  ]);

  protected readonly resolvedPopperPlacement = computed(
    (): PopperPlacement => this.popperProps()?.placement ?? 'bottom-start',
  );

  protected readonly resolvedPopperOffsetOptions = computed(
    (): PopperOffsetOptions =>
      this.popperProps()?.offsetOptions ?? { mainAxis: 4 },
  );

  protected readonly resolvedFormat = computed((): string => {
    const format = this.format();

    if (format) return format;

    return this.hideSecond() ? 'HH:mm' : this.config.defaultTimeFormat;
  });

  protected readonly displayFromValue = computed((): string | undefined => {
    const from = this.committedFrom();

    if (!from) return undefined;

    const c = this.config;

    return c.formatToString(c.locale, from, this.resolvedFormat());
  });

  protected readonly displayToValue = computed((): string | undefined => {
    const to = this.committedTo();

    if (!to) return undefined;

    const c = this.config;

    return c.formatToString(c.locale, to, this.resolvedFormat());
  });

  private onChange: ((value: RangePickerValue) => void) | null = null;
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

      if (v) {
        this.committedFrom.set(v[0]);
        this.committedTo.set(v[1]);
      }
    });
  }

  writeValue(value: RangePickerValue | undefined): void {
    this.committedFrom.set(value?.[0]);
    this.committedTo.set(value?.[1]);
  }

  registerOnChange(fn: (value: RangePickerValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  private emitIfComplete(): void {
    const from = this.committedFrom();
    const to = this.committedTo();

    if (from && to) {
      const range: RangePickerValue = [from, to];

      this.onChange?.(range);
      this.emitChange(range);
    }
  }

  /** Click away → cancel (do not commit), like React TimeRangePicker. */
  ngAfterViewInit(): void {
    this.clickAway.listen(
      this.hostElRef.nativeElement,
      () => {
        if (this.focusedInput()) {
          this.onCancel();
          this.onTouched?.();
        }
      },
      this.destroyRef,
    );
  }

  protected openPanel(side: 'from' | 'to'): void {
    if (this.readOnly() || this.disabled()) return;

    const c = this.config;

    if (side === 'from') {
      this.pendingStart.set(this.committedFrom() ?? c.getNow());
    } else {
      this.pendingEnd.set(this.committedTo() ?? c.getNow());
    }

    this.focusedInput.set(side);
    this.emitPanelToggle(true);
  }

  protected togglePanel(event: Event): void {
    event.stopPropagation();

    if (this.readOnly() || this.disabled()) return;
    if (this.focusedInput()) this.onCancel();
    else this.openPanel('from');
  }

  protected onPanelTimeChange(time: DateType): void {
    if (this.focusedInput() === 'from') {
      this.pendingStart.set(time);
    } else {
      this.pendingEnd.set(time);
    }
  }

  protected onFromInputChange({
    isoValue,
  }: {
    isoValue: string;
    rawDigits: string;
  }): void {
    if (!isoValue) return;
    const validate = this.validateFrom();
    if (validate && !validate(isoValue)) return;

    // The formatter has already parsed the typed text into an ISO date
    this.committedFrom.set(isoValue);
    // Keep the panel's pending value in sync so Ok does not restore the old time
    this.pendingStart.set(isoValue);
    this.emitIfComplete();
    this.onTouched?.();
  }

  protected onToInputChange({
    isoValue,
  }: {
    isoValue: string;
    rawDigits: string;
  }): void {
    if (!isoValue) return;
    const validate = this.validateTo();
    if (validate && !validate(isoValue)) return;

    // The formatter has already parsed the typed text into an ISO date
    this.committedTo.set(isoValue);
    // Keep the panel's pending value in sync so Ok does not restore the old time
    this.pendingEnd.set(isoValue);
    this.emitIfComplete();
    this.onTouched?.();
  }

  protected onConfirm(): void {
    const side = this.focusedInput();

    if (side === 'from') {
      const s = this.pendingStart();

      if (s) this.committedFrom.set(s);
    } else {
      const e = this.pendingEnd();

      if (e) this.committedTo.set(e);
    }

    this.emitIfComplete();
    this.focusedInput.set(null);
    this.emitPanelToggle(false);
    this.onTouched?.();
  }

  protected onCancel(): void {
    this.pendingStart.set(undefined);
    this.pendingEnd.set(undefined);
    this.focusedInput.set(null);
    this.emitPanelToggle(false);
  }

  protected onClear(): void {
    this.committedFrom.set(undefined);
    this.committedTo.set(undefined);

    const empty: RangePickerValue = [
      undefined,
      undefined,
    ] as unknown as RangePickerValue;

    this.onChange?.(empty);
    this.emitChange(empty);
    this.onTouched?.();
  }

  /** Emits `change` and its deprecated twin `rangeChanged`. */
  private emitChange(value: RangePickerValue): void {
    this.rangeChanged.emit(value);
    this.change.emit(value);
  }

  /** Emits `panelToggle` and its deprecated twin `panelToggled`. */
  private emitPanelToggle(open: boolean): void {
    this.panelToggled.emit(open);
    this.panelToggle.emit(open);
  }
}
