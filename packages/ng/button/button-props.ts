import type { IconDefinition } from '@mezzanine-ui/icons';
import type {
  ButtonIconType,
  ButtonSize,
  ButtonVariant,
} from '@mezzanine-ui/core/button';

/**
 * Settings of a button that another component renders, such as
 * `MznResultState` `actions`.
 *
 * A subset of React's `ButtonProps`: a template cannot spread an object onto an
 * element, so only the properties below are supported. A component that
 * controls some of them itself says so on its input.
 *
 * @example
 * ```ts
 * import type { ButtonProps } from '@mezzanine-ui/ng/button';
 *
 * const retry: ButtonProps = {
 *   children: 'Try again',
 *   onClick: () => this.retry(),
 * };
 * ```
 *
 * @see MznButton
 */
export interface ButtonProps {
  /** The button text, or the tooltip when `iconType` is `'icon-only'`. */
  readonly children?: string;
  /**
   * Whether the button is disabled.
   * @default false
   */
  readonly disabled?: boolean;
  /** The icon to display. Shown only when `iconType` is set. */
  readonly icon?: IconDefinition;
  /** Where the icon goes relative to the text. */
  readonly iconType?: ButtonIconType;
  /**
   * Whether the button shows a spinner and ignores clicks.
   * @default false
   */
  readonly loading?: boolean;
  /** Called when the button is clicked, unless it is disabled or loading. */
  readonly onClick?: (event: MouseEvent) => void;
  /**
   * The size of the button.
   * @default 'main'
   */
  readonly size?: ButtonSize;
  /** The native `type` attribute. */
  readonly type?: 'button' | 'reset' | 'submit';
  /**
   * The variant of the button.
   * @default 'base-primary'
   */
  readonly variant?: ButtonVariant;
}
