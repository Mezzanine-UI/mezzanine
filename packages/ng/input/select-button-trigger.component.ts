import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { inputSelectButtonClasses as classes } from '@mezzanine-ui/core/input';
import { ChevronDownIcon } from '@mezzanine-ui/icons';
import clsx from 'clsx';
import { MznIcon } from '@mezzanine-ui/ng/icon';

/**
 * The `<button>` of a select button: the selected value text and a chevron.
 *
 * Hosted on the `<button>` element itself so that, wrapped in a
 * `div[mznDropdown]`, the DOM matches React's SelectButton
 * (`div.mzn-dropdown > button.mzn-input__select-button`) and core's
 * `.mzn-input--with-*-external-action > .mzn-dropdown > .mzn-input__select-button`
 * rules apply. Open state and the dropdown are owned by the parent.
 * Internal building block of `MznInputSelectButton` and `MznInput` (not part
 * of the package's public API).
 *
 * @example
 * ```html
 * <div mznDropdown [anchor]="trigger.elementRef" [open]="open" [options]="options">
 *   <button mznInputSelectButtonTrigger #trigger [open]="open" value="https://"
 *     (click)="open = !open"></button>
 * </div>
 * ```
 *
 * @see MznInputSelectButton
 * @see MznInput
 */
@Component({
  selector: 'button[mznInputSelectButtonTrigger]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MznIcon],
  host: {
    type: 'button',
    '[attr.open]': 'null',
    '[attr.size]': 'null',
    '[attr.title]': 'value() ?? null',
    '[attr.value]': 'null',
    '[class]': 'hostClasses()',
    '[disabled]': 'disabled()',
  },
  template: `
    <span [class]="textClass">{{ value() }}</span>
    <i
      mznIcon
      [class]="iconClass"
      [icon]="chevronDownIcon"
      [size]="16"
      [style.transform]="open() ? 'rotate(180deg)' : 'rotate(0deg)'"
      [style.transition]="'transform 150ms ease'"
    ></i>
  `,
})
export class MznInputSelectButtonTrigger {
  protected readonly chevronDownIcon = ChevronDownIcon;
  protected readonly iconClass = classes.icon;
  protected readonly textClass = classes.text;

  /** The host `<button>`, used as the dropdown anchor. */
  readonly elementRef = inject<ElementRef<HTMLButtonElement>>(ElementRef);

  /**
   * Whether the button is disabled.
   * @default false
   */
  readonly disabled = input(false);

  /**
   * Whether the dropdown is open (rotates the chevron).
   * @default false
   */
  readonly open = input(false);

  /**
   * The button size.
   * @default 'main'
   */
  readonly size = input<'main' | 'sub'>('main');

  /** The selected value text, also used as the `title`. */
  readonly value = input<string>();

  protected readonly hostClasses = computed((): string =>
    clsx(
      classes.host,
      this.disabled() && classes.disabled,
      this.size() === 'main' ? classes.main : classes.sub,
    ),
  );
}
