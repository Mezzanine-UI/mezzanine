import {
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  type OutputEmitterRef,
  type Signal,
  signal,
  untracked,
} from '@angular/core';
import type {
  TransitionDelay,
  TransitionDuration,
  TransitionEasing,
  TransitionMode,
  TransitionState,
} from './transition-types';
import {
  buildTransitionString,
  getTransitionStyleProps,
  reflow,
} from './transition-utils';

/** How long to wait for a `transitionend` past the transition's own length. */
const END_TIMEOUT_MARGIN = 50;

export interface TransitionEnterEvent {
  element: HTMLElement;
  isAppearing: boolean;
}

export interface TransitionExitEvent {
  element: HTMLElement;
}

/** The inputs and outputs of a transition directive that a run depends on. */
export interface TransitionRunnerOptions {
  readonly appear: Signal<boolean>;
  readonly delay: Signal<TransitionDelay>;
  readonly duration: Signal<TransitionDuration>;
  readonly easing: Signal<TransitionEasing>;
  readonly enter: OutputEmitterRef<TransitionEnterEvent>;
  readonly entered: OutputEmitterRef<TransitionEnterEvent>;
  readonly entering: OutputEmitterRef<TransitionEnterEvent>;
  readonly exit: OutputEmitterRef<TransitionExitEvent>;
  readonly exited: OutputEmitterRef<TransitionExitEvent>;
  readonly exiting: OutputEmitterRef<TransitionExitEvent>;
  readonly in: Signal<boolean>;
  readonly keepMount: Signal<boolean>;
  readonly lazyMount: Signal<boolean>;
  /** The CSS properties the run animates. */
  readonly properties: readonly string[];
  /** The duration that `'auto'` stands for. */
  readonly resolveAutoDuration: (mode: TransitionMode) => number;
}

export interface TransitionRunner {
  readonly state: Signal<Exclude<TransitionState, 'unmounted'>>;
  readonly visibility: Signal<'hidden' | null>;
}

/**
 * Whether React would have the child of a transition unmounted: once exited
 * without `keepMount`, or before the first enter with `lazyMount`. A directive
 * cannot remove its own host, so it hides the host instead.
 */
export function isUnmounted(options: {
  readonly hasEntered: boolean;
  readonly keepMount: boolean;
  readonly lazyMount: boolean;
}): boolean {
  const { hasEntered, keepMount, lazyMount } = options;

  return !keepMount || (lazyMount && !hasEntered);
}

/**
 * Set `display: none` on the element while `hidden` is true, then restore the
 * inline value it had.
 *
 * Written directly, because a host binding gives way to a `display` that the
 * template sets on the same element. Has to be called in an injection context,
 * before the effect that starts a run, so that the run finds the element shown.
 */
export function hideWhile(element: HTMLElement, hidden: Signal<boolean>): void {
  let display: string | undefined;

  effect(() => {
    if (hidden()) {
      display ??= element.style.display;
      element.style.display = 'none';
    } else if (display !== undefined) {
      element.style.display = display;
      display = undefined;
    }
  });
}

/**
 * Run the enter and exit transitions of a directive on its host element.
 *
 * Has to be called in an injection context. The directive turns the returned
 * state into styles through its host bindings.
 */
export function createTransitionRunner(
  options: TransitionRunnerOptions,
): TransitionRunner {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const state = signal<Exclude<TransitionState, 'unmounted'>>('exited');
  const hasEntered = signal(false);
  let isFirstRun = true;
  let frame = 0;
  let stopWaiting: (() => void) | undefined;

  const cancelRun = (): void => {
    cancelAnimationFrame(frame);
    stopWaiting?.();
    stopWaiting = undefined;
  };

  const styleConfig = () => ({
    delay: options.delay(),
    duration: options.duration(),
    easing: options.easing(),
    resolveAutoDuration: options.resolveAutoDuration,
  });

  const setTransition = (mode: TransitionMode): void => {
    element.style.transition = buildTransitionString(
      mode,
      options.properties,
      styleConfig(),
    );
  };

  /**
   * Call `onEnd` once the host's own transition ends. The timer covers a run
   * that changes no style, for which `transitionend` never fires.
   */
  const onRunEnd = (mode: TransitionMode, onEnd: () => void): void => {
    const { delay, duration } = getTransitionStyleProps(mode, styleConfig());
    const finish = (): void => {
      cancelRun();
      element.style.transition = '';
      onEnd();
    };
    const handler = (event: Event): void => {
      if (event.target === element) finish();
    };

    element.addEventListener('transitionend', handler);
    const timer = setTimeout(finish, duration + delay + END_TIMEOUT_MARGIN);

    stopWaiting = (): void => {
      element.removeEventListener('transitionend', handler);
      clearTimeout(timer);
    };
  };

  const enter = (isAppearing: boolean): void => {
    cancelRun();
    hasEntered.set(true);
    options.enter.emit({ element, isAppearing });

    // The exited styles have to be painted before the transition is set. The
    // host may have just been created or moved into a portal, and its bindings
    // may be applied after this, which would animate it to the start first.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        setTransition('enter');
        reflow(element);
        state.set('entering');
        onRunEnd('enter', () => {
          state.set('entered');
          options.entered.emit({ element, isAppearing });
        });
        options.entering.emit({ element, isAppearing });
      });
    });
  };

  const exit = (): void => {
    cancelRun();
    setTransition('exit');
    options.exit.emit({ element });

    state.set('exiting');
    onRunEnd('exit', () => {
      state.set('exited');
      options.exited.emit({ element });
    });
    options.exiting.emit({ element });
  };

  const isExited = computed(() => state() === 'exited' && !options.in());

  hideWhile(
    element,
    computed(
      () =>
        isExited() &&
        isUnmounted({
          hasEntered: hasEntered(),
          keepMount: options.keepMount(),
          lazyMount: options.lazyMount(),
        }),
    ),
  );

  effect(() => {
    const inProp = options.in();

    untracked(() => {
      const isAppearing = isFirstRun;

      isFirstRun = false;

      if (!isAppearing) {
        if (inProp) enter(false);
        else exit();
      } else if (inProp && options.appear()) {
        enter(true);
      } else if (inProp) {
        hasEntered.set(true);
        state.set('entered');
      }
    });
  });

  inject(DestroyRef).onDestroy(cancelRun);

  return {
    state: state.asReadonly(),
    visibility: computed(() => (isExited() ? 'hidden' : null)),
  };
}
