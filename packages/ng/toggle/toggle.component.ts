import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  Renderer2,
  signal,
  viewChild,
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

/** Native input attributes the toggle binds itself; `inputProps` skips them. */
const MANAGED_INPUT_ATTRS: ReadonlySet<string> = new Set([
  'aria-checked',
  'aria-disabled',
  'checked',
  'class',
  'disabled',
  'type',
]);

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
    '[attr.defaultChecked]': 'null',
    '[attr.disabled]': 'null',
    '[attr.inputProps]': 'null',
    '[attr.label]': 'null',
    '[attr.size]': 'null',
    '[attr.supportingText]': 'null',
  },
  template: `
    <div [class]="inputContainerClass">
      <span [class]="knobClass"></span>
      <input
        #nativeInput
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
   * Initial checked state while `checked` is unset (uncontrolled). A value
   * written by Angular Forms replaces it. Mirrors React `defaultChecked`.
   */
  readonly defaultChecked = input<boolean | undefined>(undefined);

  /**
   * 是否禁用。Left unset, no `aria-disabled` is rendered outside a form field,
   * as React's `aria-disabled={disabled}`.
   * @default undefined
   */
  readonly disabled = input<boolean | undefined>(undefined);

  /**
   * Extra attributes applied to the native `<input type="checkbox">`
   * (e.g. `id`, `name`, `aria-*`, `data-*`). `false` / `null` removes the
   * attribute. Attributes the toggle manages itself (`type`, `class`,
   * `checked`, `disabled`, `aria-checked`, `aria-disabled`) are ignored.
   * Mirrors React `inputProps`; event handlers are not supported, use Angular
   * event bindings instead.
   */
  readonly inputProps = input<
    Record<string, string | number | boolean | null | undefined> | undefined
  >(undefined);

  /** 主要標籤文字。 */
  readonly label = input<string>();

  /** 尺寸。 */
  readonly size = input<ToggleSize>('main');

  /** 輔助說明文字。 */
  readonly supportingText = input<string>();

  private readonly internalChecked = linkedSignal(
    (): boolean => this.defaultChecked() ?? false,
  );
  private readonly internalDisabled = signal(false);
  private readonly nativeInput =
    viewChild.required<ElementRef<HTMLInputElement>>('nativeInput');
  private readonly renderer = inject(Renderer2);

  readonly resolvedChecked = computed(
    (): boolean => this.checked() ?? this.internalChecked(),
  );

  readonly resolvedDisabled = computed(
    (): boolean => !!this.disabled() || this.internalDisabled(),
  );

  private readonly formControl = inject(MZN_FORM_CONTROL, { optional: true });

  constructor() {
    // Apply `inputProps` to the native input, removing keys that were dropped.
    let applied: string[] = [];

    effect(() => {
      const el = this.nativeInput().nativeElement;
      const props = this.inputProps() ?? {};
      const next: string[] = [];

      for (const key of applied) {
        if (!(key in props)) this.renderer.removeAttribute(el, key);
      }

      for (const [key, value] of Object.entries(props)) {
        if (MANAGED_INPUT_ATTRS.has(key)) continue;

        if (value === false || value == null) {
          this.renderer.removeAttribute(el, key);
        } else {
          this.renderer.setAttribute(
            el,
            key,
            value === true ? '' : String(value),
          );
          next.push(key);
        }
      }

      applied = next;
    });
  }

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
