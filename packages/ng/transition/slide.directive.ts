import { computed, Directive, input, output } from '@angular/core';
import { MOTION_DURATION } from '@mezzanine-ui/system/motion/duration';
import { MOTION_EASING } from '@mezzanine-ui/system/motion/easing';
import { createTransitionRunner } from './transition-runner';
import type {
  TransitionDelay,
  TransitionDuration,
  TransitionEasing,
} from './transition-types';

/** The position the element will slide from. */
export type SlideFrom = 'right' | 'top';

const slideTransforms: Record<SlideFrom, string> = {
  top: 'translate3d(0, -100%, 0)',
  right: 'translate3d(100%, 0, 0)',
};

const defaultDuration = {
  enter: MOTION_DURATION.slow,
  exit: MOTION_DURATION.slow,
};

const defaultEasing: TransitionEasing = {
  enter: MOTION_EASING.standard,
  exit: MOTION_EASING.standard,
};

/**
 * Slide transition directive. Animates transform (translate3d) on the
 * host element.
 *
 * Mirrors React's `<Slide>` which uses `cloneElement` to inject the
 * transform style onto the child — i.e. the element carrying the slide
 * transform is the same element receiving other styles/classes, with
 * no wrapper in between. Any intermediate wrapper element would
 * establish a new containing block (via `transform`) for
 * `position: absolute` descendants and shrink them to the wrapper's
 * intrinsic size (see the Drawer `height: 0` regression we fixed by
 * flattening this directive).
 *
 * @example
 * ```html
 * <div mznSlide [in]="isVisible" from="right" class="mzn-drawer ...">
 *   ...content...
 * </div>
 * ```
 */
@Directive({
  selector: '[mznSlide]',
  standalone: true,
  host: {
    '[style.transform]': 'transformStyle()',
    '[style.transitionProperty]': '"transform"',
    '[style.visibility]': 'runner.visibility()',
    '[attr.appear]': 'null',
    '[attr.delay]': 'null',
    '[attr.duration]': 'null',
    '[attr.easing]': 'null',
    '[attr.from]': 'null',
    '[attr.in]': 'null',
    '[attr.keepMount]': 'null',
    '[attr.lazyMount]': 'null',
  },
})
export class MznSlide {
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
   * @default { enter: MOTION_DURATION.slow, exit: MOTION_DURATION.slow }
   */
  readonly duration = input<TransitionDuration>(defaultDuration);

  /**
   * The timing function of the transition.
   * @default { enter: MOTION_EASING.standard, exit: MOTION_EASING.standard }
   */
  readonly easing = input<TransitionEasing>(defaultEasing);

  /**
   * The position of the element will enter from.
   * @default 'right'
   */
  readonly from = input<SlideFrom>('right');

  /**
   * The flag to trigger toggling transition between enter and exit state.
   * @default false
   */
  readonly in = input(false);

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
    properties: ['transform'],
    resolveAutoDuration: (mode) => defaultDuration[mode],
  });

  protected readonly transformStyle = computed(() => {
    const s = this.runner.state();
    const from = this.from();

    if (s === 'entering' || s === 'entered') {
      return 'translate3d(0, 0, 0)';
    }

    return slideTransforms[from];
  });
}
