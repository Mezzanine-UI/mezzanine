import { computed, Directive, input, model, output } from '@angular/core';
import { MOTION_DURATION } from '@mezzanine-ui/system/motion/duration';
import { MOTION_EASING } from '@mezzanine-ui/system/motion/easing';
import { createTransitionRunner } from './transition-runner';
import type {
  TransitionDelay,
  TransitionDuration,
  TransitionEasing,
  TransitionEnterHandler,
  TransitionExitHandler,
} from './transition-types';

const defaultDuration = {
  enter: MOTION_DURATION.moderate,
  exit: MOTION_DURATION.moderate,
};

const defaultEasing: TransitionEasing = {
  enter: MOTION_EASING.entrance,
  exit: MOTION_EASING.exit,
};

/**
 * Settings of a fade that another component runs, for its `fadeProps` input.
 * Mirrors React's `FadeProps` without `children` and `in`.
 */
export interface FadeProps {
  /**
   * Whether to run the enter transition when it starts with `in` set.
   * @default true
   */
  readonly appear?: boolean;
  /**
   * The delay of the transition, in milliseconds.
   * @default 0
   */
  readonly delay?: TransitionDelay;
  /** The duration of the transition, in milliseconds. */
  readonly duration?: TransitionDuration;
  /** The timing function of the transition. */
  readonly easing?: TransitionEasing;
  /**
   * Whether the element stays mounted once exited.
   * @default false
   */
  readonly keepMount?: boolean;
  /**
   * Whether the element is only mounted when it first enters. Only has an
   * effect together with `keepMount`.
   * @default true
   */
  readonly lazyMount?: boolean;
  /** Called before the entering state is applied. */
  readonly onEnter?: TransitionEnterHandler;
  /** Called after the entered state is applied. */
  readonly onEntered?: TransitionEnterHandler;
  /** Called after the entering state is applied. */
  readonly onEntering?: TransitionEnterHandler;
  /** Called before the exiting state is applied. */
  readonly onExit?: TransitionExitHandler;
  /** Called after the exited state is applied. */
  readonly onExited?: TransitionExitHandler;
  /** Called after the exiting state is applied. */
  readonly onExiting?: TransitionExitHandler;
}

/**
 * Fade transition directive. Animates opacity on the host element.
 *
 * Mirrors React's `<Fade>` which uses `cloneElement` to inject the opacity
 * style onto the child — the animated element is the same element carrying
 * other styles/classes, with no wrapper in between. Any intermediate wrapper
 * would break consumers that rely on positioning or flex parent context
 * (e.g. `<img>` with `position: absolute` inside a relative container).
 *
 * @example
 * ```html
 * <img mznFade [in]="isVisible" class="mzn-modal__media-preview-image" src="..." />
 * ```
 */
@Directive({
  selector: '[mznFade]',
  standalone: true,
  host: {
    '[style.opacity]': 'opacityStyle()',
    '[style.visibility]': 'runner.visibility()',
    '[attr.appear]': 'null',
    '[attr.delay]': 'null',
    '[attr.duration]': 'null',
    '[attr.easing]': 'null',
    '[attr.in]': 'null',
    '[attr.keepMount]': 'null',
    '[attr.lazyMount]': 'null',
  },
})
export class MznFade {
  /**
   * Whether to run the enter transition when the element starts with `in` set.
   * @default true
   */
  readonly appear = input(true);

  /**
   * The delay of the transition, in milliseconds.
   * @default 0
   */
  readonly delay = input<TransitionDelay>(0);

  /**
   * The duration of the transition, in milliseconds.
   * @default { enter: MOTION_DURATION.moderate, exit: MOTION_DURATION.moderate }
   */
  readonly duration = input<TransitionDuration>(defaultDuration);

  /**
   * The timing function of the transition.
   * @default { enter: MOTION_EASING.entrance, exit: MOTION_EASING.exit }
   */
  readonly easing = input<TransitionEasing>(defaultEasing);

  /**
   * The flag to trigger toggling transition between enter and exit state.
   *
   * Declared as `model` so host-directive consumers can flip the state
   * programmatically without exposing a public setter.
   *
   * @default false
   */
  readonly in = model(false);

  /**
   * Whether the element keeps its place in the layout once exited. Without it
   * the host is `display: none`, where React unmounts the child.
   * @default false
   */
  readonly keepMount = input(false);

  /**
   * Whether the element stays out of the layout until it first enters. Only
   * has an effect together with `keepMount`.
   * @default true
   */
  readonly lazyMount = input(true);

  /**
   * Emitted before the entering state is applied. Mirrors React `onEnter`.
   */
  readonly enter = output<{ element: HTMLElement; isAppearing: boolean }>();

  /**
   * Emitted after the entered state is applied. Mirrors React `onEntered`.
   */
  readonly entered = output<{ element: HTMLElement; isAppearing: boolean }>();

  /**
   * Emitted after the entering state is applied. Mirrors React `onEntering`.
   */
  readonly entering = output<{ element: HTMLElement; isAppearing: boolean }>();

  /**
   * Emitted before the exiting state is applied. Mirrors React `onExit`.
   */
  readonly exit = output<{ element: HTMLElement }>();

  /**
   * Emitted after the exited state is applied. Mirrors React `onExited`.
   */
  readonly exited = output<{ element: HTMLElement }>();

  /**
   * Emitted after the exiting state is applied. Mirrors React `onExiting`.
   */
  readonly exiting = output<{ element: HTMLElement }>();

  protected readonly runner = createTransitionRunner({
    appear: this.appear,
    delay: this.delay,
    duration: this.duration,
    easing: this.easing,
    enter: this.enter,
    entered: this.entered,
    entering: this.entering,
    exit: this.exit,
    exited: this.exited,
    exiting: this.exiting,
    in: this.in,
    keepMount: this.keepMount,
    lazyMount: this.lazyMount,
    properties: ['opacity'],
    resolveAutoDuration: (mode) => defaultDuration[mode],
  });

  protected readonly opacityStyle = computed(() => {
    const s = this.runner.state();

    return s === 'entering' || s === 'entered' ? 1 : 0;
  });
}
