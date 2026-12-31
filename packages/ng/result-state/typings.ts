import type { ButtonProps } from '@mezzanine-ui/ng/button';

/**
 * The action buttons of a result state: a secondary button, optionally followed
 * by a primary one. `size` and `variant` are controlled by the result state.
 */
export interface ResultStateActions {
  /** The primary button, after the secondary one. */
  readonly primaryButton?: ButtonProps;
  /** The secondary button. */
  readonly secondaryButton: ButtonProps;
}
