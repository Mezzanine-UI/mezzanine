import {
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { MOTION_DURATION } from '@mezzanine-ui/system/motion/duration';
import { MOTION_EASING } from '@mezzanine-ui/system/motion/easing';
import { createTransitionRunner } from './transition-runner';
import type {
  TransitionDelay,
  TransitionDuration,
  TransitionEasing,
} from './transition-types';
import { getAutoSizeDuration } from './transition-utils';

const defaultDuration = {
  enter: MOTION_DURATION.moderate,
  exit: MOTION_DURATION.moderate,
};

const defaultEasing: TransitionEasing = {
  enter: MOTION_EASING.entrance,
  exit: MOTION_EASING.exit,
};

/**
 * Scale transition directive. Animates transform + opacity on the host
 * element.
 *
 * Mirrors React's `<Scale>` which uses `cloneElement` to inject the style
 * onto the child — the element receiving the transform is the same element
 * carrying other styles/classes, with no wrapper in between. Any
 * intermediate wrapper (especially one defaulting to `display: inline-block`)
 * would collapse descendants that rely on `width: 100%; height: 100%`
 * cascade, as seen in the Modal / MediaPreviewModal content tree.
 *
 * @example
 * ```html
 * <div mznScale [in]="isVisible" class="mzn-modal__content-wrapper">
 *   ...content...
 * </div>
 * ```
 */
@Directive({
  selector: '[mznScale]',
  standalone: true,
  host: {
    '[style.opacity]': 'opacityStyle()',
    '[style.transform]': 'transformStyle()',
    '[style.transform-origin]': 'transformOrigin()',
    '[style.visibility]': 'runner.visibility()',
    '[attr.appear]': 'null',
    '[attr.delay]': 'null',
    '[attr.duration]': 'null',
    '[attr.easing]': 'null',
    '[attr.in]': 'null',
    '[attr.keepMount]': 'null',
    '[attr.lazyMount]': 'null',
    '[attr.transformOrigin]': 'null',
  },
})
export class MznScale {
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

  /**
   * The transform origin for the scaled element.
   * @default 'center'
   */
  readonly transformOrigin = input('center');

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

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
    properties: ['opacity', 'transform'],
    resolveAutoDuration: () => getAutoSizeDuration(this.element.clientHeight),
  });

  protected readonly opacityStyle = computed(() => {
    const s = this.runner.state();

    return s === 'entering' || s === 'entered' ? 1 : 0;
  });

  protected readonly transformStyle = computed(() => {
    const s = this.runner.state();

    if (s === 'entering') {
      return 'scale(1)';
    }

    if (s === 'entered') {
      return 'none';
    }

    return 'scale(0.95)';
  });
}
