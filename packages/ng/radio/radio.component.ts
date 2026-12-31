import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  OnInit,
  Renderer2,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import {
  radioClasses as classes,
  RadioSize,
  RadioType,
} from '@mezzanine-ui/core/radio';
import {
  inputCheckClasses,
  InputCheckSize,
} from '@mezzanine-ui/core/_internal/input-check';
import clsx from 'clsx';
import { NgTemplateOutlet } from '@angular/common';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznInput } from '@mezzanine-ui/ng/input';
import { IconDefinition } from '@mezzanine-ui/icons';
import { MZN_RADIO_GROUP, RadioGroupContextValue } from './radio-group-context';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';
import { injectResolvedSize } from '@mezzanine-ui/ng/_internal';

/**
 * withInputConfig 設定，與 radio 並排顯示文字輸入框。
 * 僅在 type='radio' 模式下有效。
 */
export interface RadioWithInputConfig {
  /** 輸入框佔位文字。 @default 'Placeholder' */
  readonly placeholder?: string;
  /** 輸入框寬度（px）。 @default 120 */
  readonly width?: number;
  /** 是否禁用輸入框。 */
  readonly disabled?: boolean;
  /** 輸入框值變更回呼。 */
  readonly onValueChange?: (value: string) => void;
}

/**
 * Native input attributes the radio binds itself; `inputProps` skips them
 * (`id` and `name` are handled separately, as in React).
 */
const MANAGED_INPUT_ATTRS: ReadonlySet<string> = new Set([
  'aria-checked',
  'aria-disabled',
  'checked',
  'class',
  'disabled',
  'id',
  'name',
  'type',
  'value',
]);

/** Attribute bag forwarded to the native radio `<input>` via `inputProps`. */
export type RadioInputProps = Record<
  string,
  string | number | boolean | null | undefined
>;

/**
 * 單選按鈕元件。
 *
 * 支援 `radio`（標準）與 `segment`（分段）兩種類型，
 * 可獨立使用或搭配 `MznRadioGroup` 使用。
 *
 * @example
 * ```html
 * import { MznRadio } from '@mezzanine-ui/ng/radio';
 *
 * <div mznRadio [(ngModel)]="selected" value="a">選項 A</div>
 * ```
 */
@Component({
  selector: '[mznRadio]',
  standalone: true,
  imports: [MznIcon, MznInput, NgTemplateOutlet],
  providers: [provideValueAccessor(MznRadio)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[attr.checked]': 'null',
    '[attr.defaultChecked]': 'null',
    '[attr.disabled]': 'null',
    '[attr.error]': 'null',
    '[attr.focused]': 'null',
    '[attr.hint]': 'null',
    '[attr.icon]': 'null',
    '[attr.inputProps]': 'null',
    '[attr.withInputConfig]': 'null',
    '[attr.name]': 'null',
    '[attr.size]': 'null',
    '[attr.type]': 'null',
    '[attr.value]': 'null',
  },
  template: `
    <!--
      The projected label is declared once and stamped into whichever branch
      renders. A bare <ng-content /> in each branch would share a single
      projection slot, and only one of them would ever receive the content —
      which left the default radio type with no label at all.
    -->
    <ng-template #label><ng-content /></ng-template>

    @if (resolvedType() === 'radio') {
      <label [class]="labelHostClasses()" [attr.for]="inputId()">
        <span [class]="radioControlClass()">
          <span [class]="radioCircleClass()">
            <input
              #radioInputEl
              type="radio"
              [attr.id]="inputId()"
              [attr.aria-checked]="resolvedChecked()"
              [attr.aria-disabled]="resolvedDisabled()"
              [attr.checked]="checkedAttr()"
              [attr.name]="resolvedName() || null"
              [checked]="resolvedChecked()"
              [disabled]="resolvedDisabled()"
              [value]="value()"
              (change)="onRadioChange()"
              (focus)="onTouched()"
            />
          </span>
        </span>
        <!--
          As React's InputCheck, the label span (and its hint) only renders
          when the radio has children; see hasLabel.
        -->
        @if (hasLabel()) {
          <span [class]="labelClass">
            <ng-container #labelOutlet [ngTemplateOutlet]="label" />
            @if (hint()) {
              <span [class]="hintClass">{{ hint() }}</span>
            }
          </span>
        }
      </label>
      @if (withInputConfig()) {
        <div
          #textInputWrapper
          [style.width.px]="withInputConfig()!.width ?? 120"
        >
          <div
            mznInput
            [placeholder]="withInputConfig()!.placeholder ?? 'Placeholder'"
            [disabled]="withInputConfig()!.disabled ?? false"
            (valueChange)="withInputConfig()!.onValueChange?.($event)"
          ></div>
        </div>
      }
    } @else {
      <label [class]="labelHostClasses()" [attr.for]="inputId()">
        <span [class]="segmentedControlClass()">
          <span [class]="segmentedHostClass()">
            <span [class]="segmentedContainerClass()">
              @if (icon()) {
                <i mznIcon [icon]="icon()!" [size]="16"></i>
              }
              <ng-container *ngTemplateOutlet="label" />
            </span>
            <input
              #segmentInputEl
              type="radio"
              [attr.id]="inputId()"
              [attr.aria-checked]="resolvedChecked()"
              [attr.aria-disabled]="resolvedDisabled()"
              [attr.checked]="checkedAttr()"
              [attr.name]="resolvedName() || null"
              [checked]="resolvedChecked()"
              [disabled]="resolvedDisabled()"
              [value]="value()"
              (change)="onInputChange()"
              (focus)="onTouched()"
            />
          </span>
        </span>
      </label>
    }
  `,
})
export class MznRadio implements ControlValueAccessor, OnInit {
  private readonly group = inject<RadioGroupContextValue>(MZN_RADIO_GROUP, {
    optional: true,
  });

  private readonly renderer = inject(Renderer2);

  constructor() {
    afterNextRender(() => this.setupTextInputClickHandler());

    // The label outlet inserts the projected nodes before its own anchor
    // comment, so an anchor that is the first child means nothing was
    // projected.
    afterRenderEffect(() => {
      const anchor = this.labelOutletRef()?.nativeElement;

      if (anchor && anchor.parentNode?.firstChild === anchor) {
        this.hasLabel.set(false);
      }
    });

    // Apply `inputProps` to the rendered native input, removing dropped keys.
    let applied: { el: HTMLInputElement; keys: string[] } | null = null;

    effect(() => {
      const el = (this.radioInputElRef() ?? this.segmentInputElRef())
        ?.nativeElement;
      const props = this.inputProps() ?? {};

      if (applied && applied.el === el) {
        for (const key of applied.keys) {
          if (!(key in props)) this.renderer.removeAttribute(el, key);
        }
      }

      if (!el) {
        applied = null;

        return;
      }

      const keys: string[] = [];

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
          keys.push(key);
        }
      }

      applied = { el, keys };
    });
  }

  /** 是否勾選（獨立使用時）。 */
  readonly checked = input<boolean>();

  /**
   * Whether a standalone radio starts out checked (uncontrolled), as React's
   * `defaultChecked`. Ignored inside a group and while `checked` is set.
   * @default undefined
   */
  readonly defaultChecked = input<boolean | undefined>(undefined);

  /** 是否禁用。 */
  readonly disabled = input(false);

  /** 是否為錯誤狀態。 */
  readonly error = input(false);

  /**
   * Whether the control renders its focused style
   * (`mzn-input-check__control--focused`). Mirrors React `focused`
   * (inherited from `InputCheckProps`).
   * @default undefined
   */
  readonly focused = input<boolean | undefined>(undefined);

  /** 提示文字（僅 radio 模式）。 */
  readonly hint = input<string>();

  /** 圖示（僅 segment 模式）。 */
  readonly icon = input<IconDefinition>();

  /**
   * Extra attributes for the native radio `<input>` (e.g. `aria-*`,
   * `data-*`). `id` is set on the input and mirrored to the label's `for`;
   * `name` wins over the group's, but not over the `name` input, as in React.
   * `false` / `null` removes an attribute; attributes the radio manages itself
   * are ignored. Mirrors React `inputProps`; event handlers are not
   * supported, use Angular event bindings instead.
   */
  readonly inputProps = input<RadioInputProps | undefined>(undefined);

  /**
   * 並排文字輸入框設定（僅 radio 模式）。
   * 提供後會在 radio 旁顯示一個文字輸入框。
   */
  readonly withInputConfig = input<RadioWithInputConfig | undefined>(undefined);

  /**
   * The name of input in radio.
   * Takes precedence over `inputProps.name` and the name of the radio group.
   */
  readonly name = input<string>();

  /** 尺寸。 */
  readonly size = input<RadioSize>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  /** 類型。 */
  readonly type = input<RadioType>('radio');

  /** Radio 值。 */
  readonly value = input.required<string>();

  private readonly internalValue = signal('');

  readonly resolvedChecked = computed((): boolean => {
    if (this.group) {
      return this.group.value() === this.value();
    }

    return this.checked() ?? this.internalValue() === this.value();
  });

  /**
   * The `checked` attribute React would have left: it writes the starting
   * checked state into the attribute and afterwards only drives the
   * `checked` property. Frozen the first time the user selects this radio,
   * so a value from forms or a group before that still counts as the start.
   */
  private readonly frozenCheckedAttr = signal<'' | null | undefined>(undefined);

  /** Value of the native input's `checked` attribute. */
  protected readonly checkedAttr = computed((): '' | null => {
    const frozen = this.frozenCheckedAttr();

    if (frozen !== undefined) return frozen;

    return this.resolvedChecked() ? '' : null;
  });

  readonly resolvedDisabled = computed(
    (): boolean => this.group?.disabled() || this.disabled(),
  );

  readonly resolvedName = computed((): string => {
    const name = this.name();

    if (name !== undefined) return name;

    const fromProps = this.inputProps()?.['name'];

    if (fromProps != null && fromProps !== false) return String(fromProps);

    return this.group?.name() ?? '';
  });

  /** `inputProps.id`, set on the input and the label's `for`. */
  protected readonly inputId = computed((): string | null => {
    const id = this.inputProps()?.['id'];

    return id != null && id !== false ? String(id) : null;
  });

  readonly resolvedSize = computed(
    (): InputCheckSize => this.sizeFromParent() ?? this.group?.size() ?? 'main',
  );

  readonly resolvedType = computed(
    (): RadioType => this.group?.type() ?? this.type(),
  );

  // Host element class: mzn-radio__wrapper for both radio and segment
  protected readonly hostClasses = computed((): string => classes.wrapper);

  /**
   * Whether the radio has a projected label, as React's `!!children`. Starts
   * true so the projected content renders; after render, when nothing at all
   * was projected before the label outlet's anchor (no element, text, or
   * control-flow anchor that could add one later), it turns false and the
   * label span and the with-label modifier are left out.
   */
  protected readonly hasLabel = signal(true);

  private readonly labelOutletRef = viewChild('labelOutlet', {
    read: ElementRef<Comment>,
  });

  // <label> classes — InputCheck host
  protected readonly labelHostClasses = computed((): string => {
    if (this.resolvedType() === 'segment') {
      return clsx(
        inputCheckClasses.host,
        inputCheckClasses.size(this.resolvedSize()),
        inputCheckClasses.segmented,
        {
          [inputCheckClasses.disabled]: this.resolvedDisabled(),
          [inputCheckClasses.error]: this.error(),
        },
      );
    }

    return clsx(
      inputCheckClasses.host,
      inputCheckClasses.size(this.resolvedSize()),
      {
        [inputCheckClasses.disabled]: this.resolvedDisabled(),
        [inputCheckClasses.error]: this.error(),
        [inputCheckClasses.withLabel]: this.hasLabel(),
      },
    );
  });

  // Radio type: control wrapper (mzn-input-check__control)
  protected readonly radioControlClass = computed((): string =>
    clsx(inputCheckClasses.control, {
      [inputCheckClasses.controlFocused]: !!this.focused(),
    }),
  );

  // Radio type: inner circle span
  protected readonly radioCircleClass = computed((): string =>
    clsx(classes.host, classes.size(this.resolvedSize()), {
      [classes.checked]: this.resolvedChecked(),
      [classes.error]: this.error(),
    }),
  );

  // Segment type: control wrapper (mzn-input-check__control--segmented)
  protected readonly segmentedControlClass = computed((): string =>
    clsx(inputCheckClasses.control, {
      [inputCheckClasses.controlFocused]: !!this.focused(),
      [inputCheckClasses.controlSegmented]: true,
    }),
  );

  // Segment type: inner host span (mzn-radio--segmented + state)
  protected readonly segmentedHostClass = computed((): string =>
    clsx(classes.host, classes.size(this.resolvedSize()), classes.segmented, {
      [classes.checked]: this.resolvedChecked(),
      [classes.error]: this.error(),
    }),
  );

  // Segment type: container for icon + text
  protected readonly segmentedContainerClass = computed((): string =>
    clsx(classes.segmentedContainer, {
      [classes.segmentedContainerWithIconText]: !!this.icon(),
    }),
  );

  protected readonly labelClass = inputCheckClasses.label;
  protected readonly hintClass = inputCheckClasses.hint;

  // CVA
  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  writeValue(value: string): void {
    this.internalValue.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  private readonly radioInputElRef =
    viewChild<ElementRef<HTMLInputElement>>('radioInputEl');

  private readonly segmentInputElRef =
    viewChild<ElementRef<HTMLInputElement>>('segmentInputEl');

  private readonly textInputWrapperRef =
    viewChild<ElementRef<HTMLElement>>('textInputWrapper');

  ngOnInit(): void {
    if (!this.group && this.defaultChecked() && this.internalValue() === '') {
      this.internalValue.set(this.value());
    }
  }

  protected onInputChange(): void {
    const val = this.value();

    if (this.frozenCheckedAttr() === undefined) {
      this.frozenCheckedAttr.set(this.checkedAttr());
    }

    if (this.group) {
      this.group.select(val);
    } else {
      this.internalValue.set(val);
      this.onChange(val);
    }
  }

  /** Radio change + auto-focus text input (matches React handleRadioChange). */
  protected onRadioChange(): void {
    this.onInputChange();

    const cfg = this.withInputConfig();

    if (cfg && !cfg.disabled) {
      const inputEl =
        this.textInputWrapperRef()?.nativeElement?.querySelector('input');
      inputEl?.focus();
    }
  }

  /**
   * Bind click on the inner native <input> of MznInput to select this radio.
   * React does this via inputProps.onClick on the Input component.
   * We use afterNextRender to wait for MznInput to render its internal input.
   */
  private setupTextInputClickHandler(): void {
    const wrapper = this.textInputWrapperRef()?.nativeElement;

    if (!wrapper) return;

    const innerInput = wrapper.querySelector('input');

    if (!innerInput) return;

    innerInput.addEventListener('click', () => {
      this.radioInputElRef()?.nativeElement?.click();
    });
  }
}
