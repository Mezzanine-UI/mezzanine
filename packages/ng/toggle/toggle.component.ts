import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import {
  toggleClasses as classes,
  ToggleSize,
} from '@mezzanine-ui/core/toggle';
import clsx from 'clsx';
import { MZN_FORM_CONTROL } from '@mezzanine-ui/ng/form';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';

/**
 * 切換開關元件。
 *
 * 二元 on/off 狀態的切換控制，實作 `ControlValueAccessor` 支援 Angular Forms。
 *
 * @example
 * ```html
 * import { MznToggle } from '@mezzanine-ui/ng/toggle';
 *
 * <div mznToggle [(ngModel)]="enabled" label="啟用通知" ></div>
 * ```
 */
@Component({
  selector: '[mznToggle]',
  standalone: true,
  imports: [MznTypography],
  providers: [provideValueAccessor(MznToggle)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[attr.checked]': 'null',
    '[attr.disabled]': 'null',
    '[attr.label]': 'null',
    '[attr.size]': 'null',
    '[attr.supportingText]': 'null',
  },
  template: `
    <div [class]="inputContainerClass">
      <span [class]="knobClass"></span>
      <input
        type="checkbox"
        [attr.aria-checked]="resolvedChecked()"
        [attr.aria-disabled]="ariaDisabled()"
        [attr.checked]="resolvedChecked() ? '' : null"
        [class]="inputClass"
        [checked]="resolvedChecked()"
        [disabled]="resolvedDisabled()"
        (change)="onInputChange($event)"
        (focus)="onTouched()"
      />
    </div>
    @if (label()) {
      <div [class]="textContainerClass">
        <span
          mznTypography
          variant="label-primary"
          color="text-neutral-solid"
          >{{ label() }}</span
        >
        @if (supportingText()) {
          <span mznTypography variant="caption" color="text-neutral">{{
            supportingText()
          }}</span>
        }
      </div>
    }
  `,
})
export class MznToggle implements ControlValueAccessor {
  /** 是否勾選。 */
  readonly checked = input<boolean>();

  /**
   * 是否禁用。Left unset, no `aria-disabled` is rendered outside a form field,
   * as React's `aria-disabled={disabled}`.
   * @default undefined
   */
  readonly disabled = input<boolean | undefined>(undefined);

  /** 主要標籤文字。 */
  readonly label = input<string>();

  /** 尺寸。 */
  readonly size = input<ToggleSize>('main');

  /** 輔助說明文字。 */
  readonly supportingText = input<string>();

  private readonly internalChecked = signal(false);
  private readonly internalDisabled = signal(false);

  readonly resolvedChecked = computed(
    (): boolean => this.checked() ?? this.internalChecked(),
  );

  readonly resolvedDisabled = computed(
    (): boolean => !!this.disabled() || this.internalDisabled(),
  );

  private readonly formControl = inject(MZN_FORM_CONTROL, { optional: true });

  /**
   * React renders `aria-disabled={disabled}` with `disabled` falling back to
   * the form field's: "false" only once one of them sets it, nothing
   * otherwise. Reflects the toggle's actual state.
   */
  protected readonly ariaDisabled = computed((): 'true' | 'false' | null => {
    if (this.resolvedDisabled()) return 'true';

    return this.disabled() !== undefined || this.formControl ? 'false' : null;
  });

  // Defensive fallback: if a parent binds `[size]="undefined"` (e.g. a
  // wrapper that declares its own optional size input without a default),
  // Angular signal inputs hand us undefined rather than the declared
  // default of 'main'. Treat undefined as 'main' so the size modifier
  // class is always emitted.
  private readonly resolvedSize = computed(
    (): ToggleSize => this.size() ?? 'main',
  );

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, classes[this.resolvedSize()], {
      [classes.checked]: this.resolvedChecked(),
      [classes.disabled]: this.resolvedDisabled(),
    }),
  );

  protected readonly inputContainerClass = classes.inputContainer;
  protected readonly inputClass = classes.input;
  protected readonly knobClass = classes.knob;
  protected readonly textContainerClass = classes.textContainer;

  // CVA
  private onChange: (value: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: boolean): void {
    this.internalChecked.set(!!value);
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.internalDisabled.set(isDisabled);
  }

  protected onInputChange(event: Event): void {
    if (this.resolvedDisabled()) {
      return;
    }

    const next = (event.target as HTMLInputElement).checked;

    this.internalChecked.set(next);
    this.onChange(next);
  }
}
