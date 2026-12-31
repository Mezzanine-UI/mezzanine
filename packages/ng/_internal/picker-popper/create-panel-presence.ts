import { computed, linkedSignal, signal, type Signal } from '@angular/core';
import type { FadeProps } from '@mezzanine-ui/ng/transition';

export interface PanelPresence {
  /** The caller's fade settings, extended to unmount the panel afterwards. */
  readonly fadeProps: Signal<FadeProps>;
  /** Whether the panel is rendered: while open, and until it has faded out. */
  readonly mounted: Signal<boolean>;
}

/**
 * Keep a panel mounted until its fade-out has finished.
 *
 * `keepMount` and `lazyMount` of the fade settings apply as in React's
 * `Transition`.
 */
export function createPanelPresence(
  open: Signal<boolean>,
  fadeProps: Signal<FadeProps | undefined> = signal(undefined),
): PanelPresence {
  const latch = (): ReturnType<typeof linkedSignal<boolean, boolean>> =>
    linkedSignal<boolean, boolean>({
      source: open,
      computation: (isOpen, previous) => isOpen || (previous?.value ?? false),
    });
  const shown = latch();
  const hasOpened = latch();

  return {
    fadeProps: computed(() => {
      const props = fadeProps();

      return {
        ...props,
        onExited: (element: HTMLElement): void => {
          shown.set(false);
          props?.onExited?.(element);
        },
      };
    }),
    mounted: computed(() => {
      const { keepMount = false, lazyMount = true } = fadeProps() ?? {};

      // Read on every run: a linked signal misses the changes in between.
      const isShown = shown();
      const wasOpened = hasOpened();

      return isShown || (keepMount && (!lazyMount || wasOpened));
    }),
  };
}
