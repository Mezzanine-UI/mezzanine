import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { formFieldClasses as classes } from '@mezzanine-ui/core/form';
import { IconDefinition } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznIcon } from '@mezzanine-ui/ng/icon';
import { MznTooltip } from '@mezzanine-ui/ng/tooltip';
import { FormControl, MZN_FORM_CONTROL } from './form-control';

/**
 * 表單標籤元件，用於顯示欄位名稱、必填標記與可選的資訊圖示。
 *
 * @example
 * ```html
 * <label mznFormLabel htmlFor="email" labelText="電子郵件" ></label>
 * <label mznFormLabel
 *   htmlFor="email"
 *   labelText="電子郵件"
 *   [informationIcon]="InfoOutlineIcon"
 *   informationText="請輸入有效的電子郵件"
 * ></label>
 * ```
 */
@Component({
  selector: '[mznFormLabel]',
  host: {
    '[attr.htmlFor]': 'null',
    '[attr.labelText]': 'null',
    '[attr.informationIcon]': 'null',
    '[attr.informationText]': 'null',
    '[attr.optionalMarker]': 'null',
    // A `<label>` host is the label itself, as React's FormLabel root is.
    // Any other host keeps rendering its own inner `<label>`.
    // Static name required in host metadata: formFieldClasses.label.
    '[class.mzn-form-field__label]': 'hostIsLabel',
  },
  standalone: true,
  imports: [MznIcon, MznTooltip, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (hostIsLabel) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <label [class]="labelClasses()" [attr.for]="htmlFor()">
        <ng-container [ngTemplateOutlet]="content" />
      </label>
    }
    <ng-template #content>
      @if (isRequired()) {
        <span [class]="classes.labelRequiredMarker">*</span>
      }
      {{ labelText() }}
      @if (optionalMarker()) {
        <span [class]="classes.labelOptionalMarker">{{
          optionalMarker()
        }}</span>
      }
      @if (informationIcon()) {
        <i
          mznIcon
          [class]="classes.labelInformationIcon"
          [icon]="informationIcon()!"
          [size]="16"
          color="neutral-light"
          [mznTooltip]="informationText()"
        ></i>
      }
      <span [class]="classes.labelColon">:</span>
    </ng-template>
  `,
})
export class MznFormLabel {
  protected readonly classes = classes;

  /**
   * Whether the directive sits on a `<label>` (the documented usage, and what
   * MznFormField renders). Then the host is the label, matching React's DOM;
   * nesting a second `<label>` inside it was invalid HTML.
   */
  private readonly hostEl: HTMLElement = inject(ElementRef).nativeElement;

  protected readonly hostIsLabel = this.hostEl.tagName === 'LABEL';

  /** A `for` the consumer wrote on the host itself; never overwritten. */
  private readonly consumerFor = this.hostEl.getAttribute('for');

  constructor() {
    // A `<label>` host is the label, so `htmlFor` goes on the host. Set it
    // only when given, so a static `for` the consumer wrote keeps working.
    effect(() => {
      const htmlFor = this.htmlFor();

      if (!this.hostIsLabel) return;

      if (htmlFor) this.hostEl.setAttribute('for', htmlFor);
      else if (this.consumerFor === null) this.hostEl.removeAttribute('for');
      else this.hostEl.setAttribute('for', this.consumerFor);
    });
  }

  private readonly formControl = inject<FormControl>(MZN_FORM_CONTROL, {
    optional: true,
  });

  /** label 的 for 屬性。 */
  readonly htmlFor = input<string>();

  /** 標籤文字。 */
  readonly labelText = input.required<string>();

  /** 標籤旁的資訊圖示。 */
  readonly informationIcon = input<IconDefinition>();

  /** 資訊圖示的 tooltip 文字。 */
  readonly informationText = input<string>();

  /** 選填標記文字（如「(選填)」）。 */
  readonly optionalMarker = input<string>();

  protected readonly isRequired = computed(
    (): boolean => this.formControl?.required ?? false,
  );

  protected readonly labelClasses = computed((): string => clsx(classes.label));
}
