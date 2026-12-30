import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ControlValueAccessor } from '@angular/forms';
import {
  selectionCardClasses as classes,
  SelectionCardDirection,
  SelectionCardImageObjectFit,
  SelectionCardType,
} from '@mezzanine-ui/core/selection-card';
import { IconDefinition, FileIcon } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznTypography } from '@mezzanine-ui/ng/typography';
import { provideValueAccessor } from '@mezzanine-ui/ng/utils';

const SELECTION_ICON_SIZE = 26;

let selectionCardAutoIdCounter = 0;

/**
 * 選擇卡片元件。
 *
 * 支援 radio 或 checkbox 選取模式，可顯示圖片或圖示。
 * 實作 `ControlValueAccessor` 支援 Angular Forms。
 *
 * @example
 * ```html
 * import { MznSelectionCard } from '@mezzanine-ui/ng/selection-card';
 *
 * <label mznSelectionCard
 *   selector="radio"
 *   text="選項 A"
 *   supportingText="說明文字"
 *   [(ngModel)]="selected"
 *   value="a"
 * ></label>
 * ```
 */
@Component({
  selector: '[mznSelectionCard]',
  host: {
    '[attr.checked]': 'null',
    '[attr.customIcon]': 'null',
    '[attr.defaultChecked]': 'null',
    '[attr.direction]': 'null',
    '[attr.disabled]': 'null',
    // The input carries the id, as in React; the host must not repeat it.
    '[attr.id]': 'null',
    '[attr.image]': 'null',
    '[attr.imageObjectFit]': 'null',
    '[attr.name]': 'null',
    '[attr.readonly]': 'null',
    '[attr.selector]': 'null',
    '[attr.supportingText]': 'null',
    '[attr.supportingTextMaxWidth]': 'null',
    '[attr.text]': 'null',
    '[attr.textMaxWidth]': 'null',
    '[attr.value]': 'null',
    // A `<label>` host is the card itself, as React's root `<label>` is. Any
    // other host keeps rendering its own inner `<label>` (see the template).
    '[class]': 'hostIsLabel ? hostClasses() : null',
    '[attr.aria-disabled]': 'hostIsLabel && disabled() ? true : null',
    '(click)': 'onHostClick($event)',
  },
  standalone: true,
  imports: [MznIcon, MznTypography, NgTemplateOutlet],
  providers: [provideValueAccessor(MznSelectionCard)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (hostIsLabel) {
      <ng-container [ngTemplateOutlet]="card" />
    } @else {
      <label
        [attr.aria-disabled]="disabled() ? true : null"
        [attr.for]="inputId()"
        [class]="hostClasses()"
        (click)="onClick.emit($event)"
      >
        <ng-container [ngTemplateOutlet]="card" />
      </label>
    }
    <ng-template #card>
      <div [class]="containerClass">
        @if (image()) {
          <img
            [src]="image()"
            [class]="imageClass"
            [style.object-fit]="imageObjectFit()"
            [attr.alt]="text()"
          />
        } @else {
          <i
            mznIcon
            [icon]="resolvedIcon()"
            [class]="iconClass"
            aria-hidden="true"
            color="neutral-solid"
            [size]="iconSize"
          ></i>
        }
        <div [class]="contentClass">
          <p
            mznTypography
            variant="body-highlight"
            color="text-neutral-solid"
            display="block"
            [ellipsis]="true"
            [attr.id]="textId()"
            [class]="textClass"
            [style.max-width]="textMaxWidth()"
            >{{ text() }}</p
          >
          @if (supportingText()) {
            <!-- React's Typography renders the caption variant as a <span>. -->
            <span
              mznTypography
              variant="caption"
              color="text-neutral"
              display="block"
              [ellipsis]="true"
              [attr.id]="supportingTextId()"
              [class]="supportingTextClass"
              [style.max-width]="supportingTextMaxWidth()"
              >{{ supportingText() }}</span
            >
          }
        </div>
      </div>
      @if (!readonly()) {
        <input
          [attr.aria-checked]="
            checked() !== undefined ? resolvedChecked() : null
          "
          [attr.aria-describedby]="supportingText() ? supportingTextId() : null"
          [attr.aria-labelledby]="textId()"
          [attr.checked]="initialCheckedAttr()"
          [id]="inputId()"
          [type]="selector()"
          [class]="inputClass"
          [checked]="resolvedChecked()"
          [disabled]="disabled()"
          [attr.name]="name() ?? null"
          [value]="value()"
          (change)="onInputChange($event)"
          (focus)="onTouched()"
        />
      }
    </ng-template>
  `,
})
export class MznSelectionCard
  implements AfterViewInit, OnDestroy, ControlValueAccessor
{
  private readonly hostElRef = inject(ElementRef<HTMLElement>);

  /**
   * Whether the consumer put the directive on a `<label>` (the documented
   * usage). Then the host carries the card's classes and `for`, matching
   * React's DOM; nesting a second `<label>` inside it was invalid HTML.
   */
  protected readonly hostIsLabel =
    this.hostElRef.nativeElement.tagName === 'LABEL';

  private readonly generatedId = `mzn-selection-card-${++selectionCardAutoIdCounter}`;

  /** The ids React derives from `id ?? useId()`: input, then `-text` / `-supporting-text`. */
  protected readonly inputId = computed(
    (): string => this.id() ?? this.generatedId,
  );
  protected readonly textId = computed((): string => `${this.inputId()}-text`);
  protected readonly supportingTextId = computed(
    (): string => `${this.inputId()}-supporting-text`,
  );

  constructor() {
    if (this.hostIsLabel) {
      const host = this.hostElRef.nativeElement;
      let appliedFor: string | null = null;

      // A `<label>` host is the card, pointed at its input like React's
      // `htmlFor`. A `for` the consumer wrote on the host is kept.
      effect(() => {
        const inputId = this.inputId();

        if (host.getAttribute('for') !== appliedFor) return;

        host.setAttribute('for', inputId);
        appliedFor = inputId;
      });
    }
  }

  private radioGroupHandler: ((e: Event) => void) | null = null;

  /** 是否勾選（受控模式，持續覆寫內部狀態）。 */
  readonly checked = input<boolean>();

  /**
   * 預設勾選狀態（非受控模式，僅設定初始值）。
   * 對應 React 的 `defaultChecked` prop。
   */
  readonly defaultChecked = input(false);

  /** 自訂圖示。 */
  readonly customIcon = input<IconDefinition>();

  /** 排列方向。 */
  readonly direction = input<SelectionCardDirection>('horizontal');

  /** 是否禁用。 */
  readonly disabled = input(false);

  /**
   * The id of the input element. The ids of the two texts and the label's
   * `for` follow it. Generated when not set.
   */
  readonly id = input<string>();

  /** 圖片 URL。 */
  readonly image = input<string>();

  /** 圖片 object-fit。 */
  readonly imageObjectFit = input<SelectionCardImageObjectFit>('cover');

  /** Input name。 */
  readonly name = input<string>();

  /**
   * 點擊選擇卡片時的回呼，對應 React 的 `onClick` prop。
   */
  readonly onClick = output<MouseEvent>();

  /** 是否唯讀（不渲染 input）。 */
  readonly readonly = input(false);

  /** 選取類型。 */
  readonly selector = input<SelectionCardType>('radio');

  /** 輔助說明文字。 */
  readonly supportingText = input<string>();

  /** 輔助文字最大寬度。 */
  readonly supportingTextMaxWidth = input<string>();

  /**
   * 主要文字。單張卡片模式下必填；群組模式（`selections` 提供時）可省略。
   */
  readonly text = input<string>('');

  /** 主要文字最大寬度。 */
  readonly textMaxWidth = input<string>();

  /** Input value。 */
  readonly value = input<string>('');

  private readonly internalChecked = signal(false);
  private defaultCheckedApplied = false;

  /**
   * The `checked` attribute as of the first render, latched the way React
   * does it. `undefined` until the template first reads it.
   */
  private latchedCheckedAttr: '' | null | undefined;

  protected readonly resolvedChecked = computed(
    (): boolean => this.checked() ?? this.internalChecked(),
  );

  protected readonly resolvedIcon = computed(
    (): IconDefinition => this.customIcon() ?? FileIcon,
  );

  protected readonly hostClasses = computed((): string =>
    clsx(classes.host, classes.direction(this.direction()), {
      [classes.disabled]: this.disabled(),
      [classes.readonly]: this.readonly(),
    }),
  );

  protected readonly containerClass = classes.container;
  protected readonly imageClass = classes.selectionImage;
  protected readonly iconClass = classes.icon;
  protected readonly iconSize = SELECTION_ICON_SIZE;
  protected readonly contentClass = classes.content;
  protected readonly textClass = classes.text;
  protected readonly supportingTextClass = classes.supportingText;
  protected readonly inputClass = classes.input;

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

  ngAfterViewInit(): void {
    if (!this.defaultCheckedApplied && this.defaultChecked()) {
      this.internalChecked.set(true);
      this.defaultCheckedApplied = true;
    }

    if (this.selector() === 'radio') {
      this.setupRadioGroupSync();
    }
  }

  ngOnDestroy(): void {
    this.teardownRadioGroupSync();
  }

  /**
   * Listen for change events at document level so that when ANOTHER radio
   * in the same name-group is selected, this card re-reads its native
   * input's checked state. The browser unchecks sibling radios silently
   * (no change event on the unchecked input), so we must detect it here.
   */
  private setupRadioGroupSync(): void {
    this.radioGroupHandler = (e: Event): void => {
      const target = e.target as HTMLInputElement;

      if (target.type !== 'radio' || target.name !== this.name()) {
        return;
      }

      const input = this.hostElRef.nativeElement.querySelector(
        'input[type="radio"]',
      ) as HTMLInputElement | null;

      if (input && input.checked !== this.internalChecked()) {
        this.internalChecked.set(input.checked);
      }
    };

    document.addEventListener('change', this.radioGroupHandler, true);
  }

  private teardownRadioGroupSync(): void {
    if (this.radioGroupHandler) {
      document.removeEventListener('change', this.radioGroupHandler, true);
      this.radioGroupHandler = null;
    }
  }

  /**
   * Value of the native input's `checked` attribute (its default
   * checkedness): present when the card started out checked (`checked`,
   * else `defaultChecked`). React writes it once and afterwards only drives
   * the `checked` property, so it does not follow later toggles here either.
   */
  protected initialCheckedAttr(): '' | null {
    if (this.latchedCheckedAttr === undefined) {
      this.latchedCheckedAttr =
        (this.checked() ?? this.defaultChecked()) ? '' : null;
    }

    return this.latchedCheckedAttr;
  }

  protected onHostClick(event: MouseEvent): void {
    if (this.hostIsLabel) this.onClick.emit(event);
  }

  protected onInputChange(event: Event): void {
    const target = event.target as HTMLInputElement;

    this.internalChecked.set(target.checked);
    this.onChange(target.checked);
  }
}
