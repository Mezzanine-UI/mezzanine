import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import { DropdownOption } from '@mezzanine-ui/core/dropdown';
import { inputClasses as classes } from '@mezzanine-ui/core/input';
import { textFieldClasses } from '@mezzanine-ui/core/text-field';
import { type Placement } from '@floating-ui/dom';
import { EyeIcon, EyeInvisibleIcon, SearchIcon } from '@mezzanine-ui/icons';
import type { IconDefinition } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznDropdown } from '@mezzanine-ui/ng/dropdown';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznTextField } from '@mezzanine-ui/ng/text-field';
import {
  formatNumberWithCommas,
  parseNumberWithCommas,
  provideValueAccessor,
} from '@mezzanine-ui/ng/utils';
import { injectResolvedSize } from '@mezzanine-ui/ng/_internal';
import { MznInputSpinnerButton } from './spinner-button.component';
import { MznInputActionButton } from './action-button.component';
import { MznInputSelectButtonTrigger } from './select-button-trigger.component';
import { MznPasswordStrengthIndicator } from './password-strength-indicator.component';

/** Input 的變體類型。 */
export type InputVariant =
  | 'base'
  | 'affix'
  | 'action'
  | 'measure'
  | 'number'
  | 'password'
  | 'search'
  | 'select';

/**
 * 多功能輸入框元件，支援 base、affix、search、password、measure、action 等多種變體。
 *
 * 實作 `ControlValueAccessor`，可搭配 Angular Reactive Forms 或 Template-driven Forms。
 * `search` 變體預設帶搜尋圖示與清除按鈕；`password` 變體提供密碼可見性切換及強度指示器；
 * `measure` 變體支援 Spinner 微調按鈕；`action` 變體支援外部動作按鈕。
 *
 * ⚠️ **務必套在容器元素上**（如 `<div mznInput>`），本元件會自行渲染 `<input>`。
 * **切勿**把 `mznInput` 加在原生 `<input>` / `<textarea>` 上——那會讓 host 與元件內部的 CVA
 * 脫鉤、`ngModel` 靜默失敗（誤用時元件會於初始化 throw 明確錯誤）。表單請在 host div 綁
 * `[(ngModel)]`、`[formControl]` 或 `[value]` + `(valueChange)`。
 *
 * @example
 * ```html
 * import { MznInput } from '@mezzanine-ui/ng/input';
 *
 * <div mznInput placeholder="請輸入" ></div>
 * <div mznInput variant="search" placeholder="搜尋" ></div>
 * <div mznInput variant="password" placeholder="密碼" ></div>
 * <div mznInput variant="affix" prefixText="$" suffixText=".00" ></div>
 * <div mznInput variant="measure" suffixText="px" [showSpinner]="true" ></div>
 * ```
 */
@Component({
  selector: '[mznInput]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MznDropdown,
    MznIcon,
    MznInputActionButton,
    MznInputSelectButtonTrigger,
    MznInputSpinnerButton,
    MznPasswordStrengthIndicator,
    MznTextField,
  ],
  providers: [provideValueAccessor(MznInput)],
  host: {
    '[class]': 'containerClasses()',
    '[attr.aria-describedby]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.externalValue]': 'null',
    // `value` is the alias of `externalValue`; keep it off the host as well.
    '[attr.value]': 'null',
    '[attr.active]': 'null',
    '[attr.actionButton]': 'null',
    '[attr.clearable]': 'null',
    '[attr.defaultValue]': 'null',
    '[attr.selectButton]': 'null',
    '[attr.selectOptions]': 'null',
    '[attr.dropdownWidth]': 'null',
    '[attr.dropdownMaxHeight]': 'null',
    '[attr.dropdownPlacement]': 'null',
    '[attr.disabled]': 'null',
    '[attr.error]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.formatter]': 'null',
    '[attr.inputId]': 'null',
    '[attr.inputName]': 'null',
    '[attr.inputType]': 'null',
    '[attr.max]': 'null',
    '[attr.min]': 'null',
    '[attr.parser]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.prefixIcon]': 'null',
    '[attr.prefixText]': 'null',
    '[attr.passwordStrengthIndicator]': 'null',
    '[attr.readonlyState]': 'null',
    '[attr.size]': 'null',
    '[attr.showPasswordStrengthIndicator]': 'null',
    '[attr.showSpinner]': 'null',
    '[attr.step]': 'null',
    '[attr.suffixText]': 'null',
    '[attr.typing]': 'null',
    '[attr.variant]': 'null',
  },
  template: `
    <div [class]="hostClasses()">
      @if (actionButtonPosition() === 'prefix') {
        <button
          mznInputActionButton
          [disabled]="actionButtonDisabled()"
          [icon]="actionButton()?.icon"
          [label]="actionButton()?.label ?? 'Copy'"
          [size]="resolvedSize()"
          (clicked)="actionButton()?.onClick?.()"
        ></button>
      }
      @if (
        selectButtonPosition() === 'prefix' || selectButtonPosition() === 'both'
      ) {
        <!--
          Mirrors React: Dropdown wraps the select <button> directly inside
          .mzn-input (div.mzn-dropdown > button), so core's external-action
          border / radius rules apply.
        -->
        <div
          mznDropdown
          [anchor]="prefixSelectTrigger.elementRef"
          [customWidth]="dropdownWidth()"
          [maxHeight]="dropdownMaxHeight()"
          [open]="prefixSelectOpen()"
          [options]="selectOptions() ?? []"
          [placement]="dropdownPlacement()"
          [value]="selectButton()?.value"
          [zIndex]="1000"
          (close)="onSelectButtonClose(prefixSelectOpen)"
          (keydown.enter)="onSelectButtonEnter(prefixSelectOpen, $event)"
          (select)="onSelectButtonOption($event)"
          (visibilityChange)="
            onSelectButtonVisibilityChange(prefixSelectOpen, $event)
          "
        >
          <button
            mznInputSelectButtonTrigger
            #prefixSelectTrigger
            [disabled]="selectButtonDisabled()"
            [open]="prefixSelectOpen()"
            [size]="resolvedSize()"
            [value]="selectButton()?.value"
            (click)="toggleSelectButton(prefixSelectOpen)"
          ></button>
        </div>
      }
      <div
        mznTextField
        role="presentation"
        [active]="active()"
        [class]="fieldClasses()"
        [clearable]="isClearable()"
        [disabled]="disabled()"
        [error]="error()"
        [fullWidth]="fullWidth()"
        [hasPrefix]="!!resolvedPrefix()"
        [hasSuffix]="
          !!resolvedSuffix() || (showSpinner() && variant() === 'measure')
        "
        [readonly]="readonlyState()"
        [size]="resolvedSize()"
        [typing]="typing()"
        (cleared)="onClear()"
      >
        <!--
          As React, the prefix / suffix node goes straight into the text
          field, which wraps it once in its own prefix / suffix area.
        -->
        @if (resolvedPrefix(); as pfx) {
          <ng-container ngProjectAs="[prefix]">
            @if (pfx === 'search-icon') {
              <i mznIcon [icon]="searchIcon"></i>
            } @else if (pfx === 'prefix-icon') {
              <i mznIcon [icon]="prefixIcon()!"></i>
            } @else {
              {{ pfx }}
            }
          </ng-container>
        }
        <input
          #inputEl
          [attr.aria-describedby]="ariaDescribedby() ?? null"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-labelledby]="ariaLabelledby() ?? null"
          [attr.id]="inputId()"
          [attr.name]="inputName()"
          [attr.placeholder]="placeholder()"
          [attr.aria-disabled]="disabled()"
          [attr.aria-multiline]="false"
          [attr.aria-readonly]="readonlyState() || null"
          [attr.min]="min()"
          [attr.max]="max()"
          [attr.step]="step()"
          [disabled]="disabled()"
          [readOnly]="readonlyState()"
          [type]="resolvedInputType()"
          [style.text-align]="inputTextAlign()"
          [value]="displayValue()"
          (input)="onInput($event)"
          (blur)="onBlur()"
        />
        @if (showSpinner() && variant() === 'measure') {
          <ng-container ngProjectAs="[suffix]">
            @if (resolvedSuffix(); as sfx) {
              {{ sfx }}
            }
            <div [class]="classes.spinners">
              <div
                mznInputSpinnerButton
                type="up"
                [size]="resolvedSize()"
                [disabled]="disabled()"
                (clicked)="onSpinUp()"
              ></div>
              <div
                mznInputSpinnerButton
                type="down"
                [size]="resolvedSize()"
                [disabled]="disabled()"
                (clicked)="onSpinDown()"
              ></div>
            </div>
          </ng-container>
        } @else if (resolvedSuffix(); as sfx) {
          <ng-container ngProjectAs="[suffix]">
            @if (sfx === 'password-toggle') {
              <i
                mznIcon
                [clickable]="true"
                [icon]="showPassword() ? eyeIcon : eyeInvisibleIcon"
                (click)="togglePassword()"
                role="button"
                tabindex="0"
                [attr.aria-label]="
                  showPassword() ? 'Hide password' : 'Show password'
                "
                (keydown.enter)="togglePassword()"
                (keydown.space)="togglePassword(); $event.preventDefault()"
              ></i>
            } @else {
              {{ sfx }}
            }
          </ng-container>
        }
      </div>
      @if (actionButtonPosition() === 'suffix') {
        <button
          mznInputActionButton
          [disabled]="actionButtonDisabled()"
          [icon]="actionButton()?.icon"
          [label]="actionButton()?.label ?? 'Copy'"
          [size]="resolvedSize()"
          (clicked)="actionButton()?.onClick?.()"
        ></button>
      }
      @if (
        selectButtonPosition() === 'suffix' || selectButtonPosition() === 'both'
      ) {
        <!--
          Mirrors React: Dropdown wraps the select <button> directly inside
          .mzn-input (div.mzn-dropdown > button), so core's external-action
          border / radius rules apply.
        -->
        <div
          mznDropdown
          [anchor]="suffixSelectTrigger.elementRef"
          [customWidth]="dropdownWidth()"
          [maxHeight]="dropdownMaxHeight()"
          [open]="suffixSelectOpen()"
          [options]="selectOptions() ?? []"
          [placement]="dropdownPlacement()"
          [value]="selectButton()?.value"
          [zIndex]="1000"
          (close)="onSelectButtonClose(suffixSelectOpen)"
          (keydown.enter)="onSelectButtonEnter(suffixSelectOpen, $event)"
          (select)="onSelectButtonOption($event)"
          (visibilityChange)="
            onSelectButtonVisibilityChange(suffixSelectOpen, $event)
          "
        >
          <button
            mznInputSelectButtonTrigger
            #suffixSelectTrigger
            [disabled]="selectButtonDisabled()"
            [open]="suffixSelectOpen()"
            [size]="resolvedSize()"
            [value]="selectButton()?.value"
            (click)="toggleSelectButton(suffixSelectOpen)"
          ></button>
        </div>
      }
    </div>
    @if (showPasswordStrengthIndicator() && variant() === 'password') {
      <div
        mznPasswordStrengthIndicator
        [class]="classes.indicatorContainer"
        [strength]="passwordStrengthIndicator()?.strength ?? 'weak'"
        [strengthText]="passwordStrengthIndicator()?.strengthText"
        [strengthTextPrefix]="
          passwordStrengthIndicator()?.strengthTextPrefix ?? '密碼強度：'
        "
        [hintTexts]="passwordStrengthIndicator()?.hintTexts"
      ></div>
    }
  `,
})
export class MznInput implements ControlValueAccessor, OnInit {
  protected readonly textFieldClasses = textFieldClasses;
  protected readonly classes = classes;
  protected readonly searchIcon = SearchIcon;
  protected readonly eyeIcon = EyeIcon;
  protected readonly eyeInvisibleIcon = EyeInvisibleIcon;

  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    // mznInput is a Component that renders its own <input>; placing it on a
    // native <input>/<textarea> decouples the host from the internal CVA and
    // makes ngModel silently fail. Throw here (not ngOnInit) so the error fires
    // before any CVA lifecycle calls (e.g. writeValue from FormControlDirective).
    const tag = this.elementRef.nativeElement.tagName.toUpperCase();

    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      throw new Error(
        `[mznInput] must be applied to a container element (e.g. <div mznInput>) — ` +
          `the component renders its own <input> internally. ` +
          `Detected host: <${tag.toLowerCase()}>. ` +
          `Placing mznInput on a native form element decouples the host from the internal CVA, ` +
          `causing ngModel / formControl bindings to silently fail. ` +
          `Use <div mznInput [(ngModel)]="..."> or <div mznInput [value]="..." (valueChange)="..."> instead.`,
      );
    }
  }

  private onChangeFn: (value: string) => void = () => {};
  private onTouchedFn: () => void = () => {};

  /**
   * 輸入值，可透過模板綁定 `[value]="..."` 或 `value="..."` 設定。
   * 同時支援 ControlValueAccessor（Reactive Forms / ngModel）。
   *
   * Controlled mode：parent 透過 `[value]` 控制顯示值，需監聽 `(valueChange)` 更新。
   * Uncontrolled mode：不綁定 `[value]`，透過 CVA 或直接輸入管理值。
   */
  readonly externalValue = input<string | undefined>(undefined, {
    alias: 'value',
  });

  /** 內部值 signal — 用於 uncontrolled mode 和 CVA。 */
  protected readonly internalValue = signal('');

  protected readonly showPassword = signal(false);

  /**
   * 是否處於 active 狀態。
   * @default false
   */
  readonly active = input(false);

  /**
   * 外部動作按鈕設定（action 變體用）。
   * `position` 決定按鈕在輸入框前（'prefix'）或後（'suffix'）。
   */
  readonly actionButton = input<{
    readonly position?: 'prefix' | 'suffix';
    readonly icon?: IconDefinition;
    readonly label?: string;
    readonly disabled?: boolean;
    readonly onClick?: () => void;
  }>();

  /**
   * 是否可清除。search 變體預設為 true，其餘預設為 false。
   */
  readonly clearable = input<boolean>();

  /**
   * 初始預設值（uncontrolled 模式）。
   * 僅在元件初始化時生效，若同時提供 `[value]` 則 `defaultValue` 無效。
   * 對應 React 的 `defaultValue` prop。
   */
  readonly defaultValue = input<string>();

  /**
   * 選擇按鈕設定（select 變體用）。
   * `position` 決定按鈕在 'prefix'、'suffix' 或 'both'（兩端皆顯示）。
   * `closeOnSelect`（預設 true）設為 false 時，點擊選項後選單保持開啟；
   * 以 Enter 選取一律關閉，與 React 相同。
   */
  readonly selectButton = input<{
    readonly closeOnSelect?: boolean;
    readonly position?: 'prefix' | 'suffix' | 'both';
    readonly disabled?: boolean;
    readonly value?: string;
    readonly onClick?: () => void;
  }>();

  /**
   * 下拉選單的選項列表（select 變體用）。
   */
  readonly selectOptions = input<ReadonlyArray<DropdownOption>>();

  /**
   * 下拉選單的固定寬度（select 變體用）。
   * @default 120
   */
  readonly dropdownWidth = input<number | string>(120);

  /**
   * 下拉選單的最大高度（select 變體用）。
   * @default 114
   */
  readonly dropdownMaxHeight = input<number | string>(114);

  /**
   * 下拉選單的定位方向（select 變體用）。
   * @default 'bottom-start'
   */
  readonly dropdownPlacement = input<Placement>('bottom-start');

  /**
   * 是否停用。
   * @default false
   */
  readonly disabled = input(false);

  /**
   * 是否為錯誤狀態。
   * @default false
   */
  readonly error = input(false);

  /**
   * 是否全寬。
   * @default true
   */
  readonly fullWidth = input(true);

  /**
   * 數值格式化函式，將內部值轉換為顯示文字（measure / number 變體用）。
   */
  readonly formatter = input<(value: string) => string>();

  /**
   * Forwarded to the native `<input>` (the host is only a container), so the
   * field is named / described correctly.
   */
  readonly ariaDescribedby = input<string>(undefined, {
    alias: 'aria-describedby',
  });

  /** Accessible name forwarded to the native `<input>`. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  /** Id reference(s) naming the native `<input>`. */
  readonly ariaLabelledby = input<string>(undefined, {
    alias: 'aria-labelledby',
  });

  /** input 的 id 屬性。 */
  readonly inputId = input<string>();

  /** input 的 name 屬性。 */
  readonly inputName = input<string>();

  /**
   * input 的原生 type 屬性。
   */
  readonly inputType = input<string>();

  /**
   * 最大值（measure / number 變體用）。
   */
  readonly max = input<number>();

  /**
   * 最小值（measure / number 變體用）。
   */
  readonly min = input<number>();

  /**
   * 數值解析函式，將顯示文字轉換回原始值（measure / number 變體用）。
   */
  readonly parser = input<(value: string) => string>();

  /** 佔位文字。 */
  readonly placeholder = input<string>();

  /**
   * 前綴圖示（affix 變體用），優先於 `prefixText`。
   */
  readonly prefixIcon = input<IconDefinition>();

  /** 前綴文字（affix 變體用）。 */
  readonly prefixText = input<string>();

  /**
   * 密碼強度指示器設定（password 變體 + showPasswordStrengthIndicator 為 true 時使用）。
   */
  readonly passwordStrengthIndicator = input<{
    readonly strength?: 'weak' | 'medium' | 'strong';
    readonly strengthText?: string;
    readonly strengthTextPrefix?: string;
    readonly hintTexts?: readonly {
      severity: 'error' | 'info' | 'success' | 'warning';
      hint: string;
    }[];
  }>();

  /**
   * 是否唯讀。
   * @default false
   */
  readonly readonlyState = input(false, { alias: 'readonly' });

  /**
   * 欄位尺寸。
   * @default 'main'
   */
  readonly size = input<'main' | 'sub'>();

  private readonly sizeFromParent = injectResolvedSize(() => this.size());

  protected readonly resolvedSize = computed(
    (): 'main' | 'sub' => this.sizeFromParent() ?? 'main',
  );

  /**
   * 是否顯示密碼強度指示器（password 變體用）。
   * @default false
   */
  readonly showPasswordStrengthIndicator = input(false);

  /**
   * 是否顯示 Spinner 微調按鈕（measure 變體用）。
   * @default false
   */
  readonly showSpinner = input(false);

  /**
   * 步進值（measure / number 變體用）。
   * @default 1
   */
  readonly step = input<number>();

  /** 後綴文字（affix / measure 變體用）。 */
  readonly suffixText = input<string>();

  /**
   * 是否正在輸入（覆蓋 TextField 的自動偵測）。
   */
  readonly typing = input<boolean>();

  /**
   * 輸入框變體。
   * @default 'base'
   */
  readonly variant = input<InputVariant>('base');

  /** 值變更事件。 */
  readonly valueChange = output<string>();

  /** Spinner 往上微調事件（measure 變體用）。 */
  readonly spinUp = output<void>();

  /** Spinner 往下微調事件（measure 變體用）。 */
  readonly spinDown = output<void>();

  /** 下拉選項選取事件（select 變體用）。 */
  readonly selectOptionSelected = output<DropdownOption>();

  protected readonly isClearable = computed((): boolean => {
    const v = this.variant();

    if (v === 'search') return this.clearable() !== false;

    return this.clearable() ?? false;
  });

  protected readonly resolvedInputType = computed((): string => {
    const custom = this.inputType();

    if (custom) return custom;

    if (this.variant() === 'password') {
      return this.showPassword() ? 'text' : 'password';
    }

    if (this.variant() === 'number') {
      return 'number';
    }

    return 'text';
  });

  protected readonly resolvedPrefix = computed((): string | null => {
    if (this.variant() === 'search') return 'search-icon';

    const icon = this.prefixIcon();

    if (icon) return 'prefix-icon';

    const text = this.prefixText();

    return text ?? null;
  });

  protected readonly resolvedSuffix = computed((): string | null => {
    if (this.variant() === 'password') return 'password-toggle';

    const text = this.suffixText();

    return text ?? null;
  });

  /** 解析後的當前值（externalValue 優先、internalValue 為 fallback）。 */
  protected readonly resolvedValue = computed((): string => {
    const external = this.externalValue();

    return external !== undefined ? external : this.internalValue();
  });

  protected readonly displayValue = computed((): string => {
    const fmt = this.formatter();
    const raw = this.resolvedValue();

    if (fmt) return fmt(raw);

    if (this.variant() === 'measure' && raw !== '') {
      const n = Number(raw);

      if (!Number.isNaN(n)) return formatNumberWithCommas(n);
    }

    return raw;
  });

  protected readonly containerClasses = computed((): string =>
    clsx(classes.container),
  );

  protected readonly hostClasses = computed((): string => {
    const sbPos = this.selectButtonPosition();
    const hasPrefixExternal =
      this.actionButtonPosition() === 'prefix' ||
      sbPos === 'prefix' ||
      sbPos === 'both';
    const hasSuffixExternal =
      this.actionButtonPosition() === 'suffix' ||
      sbPos === 'suffix' ||
      sbPos === 'both';

    return clsx(classes.host, {
      [classes.number]: this.variant() === 'number',
      [classes.passwordInput]: this.variant() === 'password',
      [classes.searchInput]: this.variant() === 'search',
      [classes.measureWithSpinner]:
        this.variant() === 'measure' && this.showSpinner(),
      [classes.measureWithoutSpinner]:
        this.variant() === 'measure' && !this.showSpinner(),
      [classes.withPrefixExternalAction]: hasPrefixExternal,
      [classes.withSuffixExternalAction]: hasSuffixExternal,
    });
  });

  protected readonly fieldClasses = computed((): string =>
    clsx(
      classes.field,
      {
        [classes.number]: this.variant() === 'number',
        [textFieldClasses.monoInput]: this.variant() === 'measure',
        [textFieldClasses.tinyGap]:
          this.variant() === 'measure' && this.showSpinner(),
      },
      classes.size(this.resolvedSize()),
    ),
  );

  protected readonly inputTextAlign = computed((): string | null =>
    this.variant() === 'measure' ? 'right' : null,
  );

  protected readonly actionButtonPosition = computed(
    (): 'prefix' | 'suffix' | null => {
      const ab = this.actionButton();

      if (!ab) return null;

      return ab.position ?? null;
    },
  );

  protected readonly actionButtonDisabled = computed((): boolean => {
    const ab = this.actionButton();

    if (typeof ab?.disabled === 'boolean') return ab.disabled;

    return this.disabled() || this.readonlyState();
  });

  protected readonly selectButtonPosition = computed(
    (): 'prefix' | 'suffix' | 'both' | null => {
      const sb = this.selectButton();

      if (!sb) return null;

      return sb.position ?? null;
    },
  );

  // ControlValueAccessor
  writeValue(value: string | null): void {
    this.internalValue.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState?(_isDisabled: boolean): void {
    // Disabled state is managed via the `disabled` input
  }

  ngOnInit(): void {
    // Set internalValue from defaultValue if no external value is bound
    const dv = this.defaultValue();

    if (dv !== undefined && this.externalValue() === undefined) {
      this.internalValue.set(dv);
    }
  }

  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const rawValue = target.value;
    const parse = this.parser();
    let newValue: string;

    if (parse) {
      newValue = parse(rawValue);
    } else if (this.variant() === 'measure') {
      newValue = String(parseNumberWithCommas(rawValue));
    } else {
      newValue = rawValue;
    }

    this.internalValue.set(newValue);
    this.onChangeFn(newValue);
    this.valueChange.emit(newValue);

    // Force-sync native input to formatted display value.
    // When the parsed value doesn't change (e.g. typing "a" into empty field
    // → parser returns "" which is already the current value), Angular skips
    // the DOM update because the signal didn't change. We must imperatively
    // set the native input value so invalid characters are stripped.
    const formatted = this.displayValue();

    if (target.value !== formatted) {
      target.value = formatted;
    }
  }

  protected onBlur(): void {
    this.onTouchedFn();
  }

  protected onClear(): void {
    this.internalValue.set('');
    this.onChangeFn('');
    this.valueChange.emit('');

    const el = this.inputEl()?.nativeElement;

    if (el) {
      el.value = '';
      el.focus();
    }
  }

  protected togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  protected updateValue(newVal: string): void {
    this.internalValue.set(newVal);
    this.onChangeFn(newVal);
    this.valueChange.emit(newVal);
  }

  protected onSpinUp(): void {
    const val = parseFloat(this.resolvedValue() || '0');
    const step = this.step() ?? 1;
    const max = this.max();
    const newVal = max != null ? Math.min(val + step, max) : val + step;

    this.updateValue(String(newVal));
    this.spinUp.emit();
  }

  protected onSpinDown(): void {
    const val = parseFloat(this.resolvedValue() || '0');
    const step = this.step() ?? 1;
    const min = this.min();
    const newVal = min != null ? Math.max(val - step, min) : val - step;

    this.updateValue(String(newVal));
    this.spinDown.emit();
  }

  /** Open state of the prefix select button's dropdown. */
  protected readonly prefixSelectOpen = signal(false);

  /** Open state of the suffix select button's dropdown. */
  protected readonly suffixSelectOpen = signal(false);

  /** Set while an option picked with `closeOnSelect` off is being reported. */
  private keepSelectOpen = false;

  protected readonly selectButtonDisabled = computed(
    (): boolean => !!this.selectButton()?.disabled || this.disabled(),
  );

  /** Toggles a select button's dropdown; mirrors `MznInputSelectButton`. */
  protected toggleSelectButton(open: WritableSignal<boolean>): void {
    if (this.selectButtonDisabled() || !this.selectOptions()?.length) return;

    open.update((value) => !value);
  }

  protected onSelectButtonOption(option: DropdownOption): void {
    this.selectOptionSelected.emit(option);
    // MznDropdown asks to close right after it reports the option.
    this.keepSelectOpen = this.selectButton()?.closeOnSelect === false;
  }

  protected onSelectButtonClose(open: WritableSignal<boolean>): void {
    if (!this.keepSelectOpen) open.set(false);

    this.keepSelectOpen = false;
  }

  /** Opens on the arrow keys, under the same conditions as a click. */
  protected onSelectButtonVisibilityChange(
    open: WritableSignal<boolean>,
    next: boolean,
  ): void {
    if (next && !open()) this.toggleSelectButton(open);
  }

  /** Enter that picked an option is consumed by MznDropdown. */
  protected onSelectButtonEnter(
    open: WritableSignal<boolean>,
    event: Event,
  ): void {
    if (event.defaultPrevented) open.set(false);
  }
}
