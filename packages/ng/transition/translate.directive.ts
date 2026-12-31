import { computed, Directive, input, model, output } from '@angular/core';
import { MOTION_DURATION } from '@mezzanine-ui/system/motion/duration';
import { MOTION_EASING } from '@mezzanine-ui/system/motion/easing';
import { createTransitionRunner } from './transition-runner';
import type {
  TransitionDelay,
  TransitionDuration,
  TransitionEasing,
} from './transition-types';

/** The position the element will translate from. */
export type TranslateFrom = 'top' | 'bottom' | 'left' | 'right';

const translateTransforms: Record<TranslateFrom, string> = {
  top: 'translate3d(0, -4px, 0)',
  right: 'translate3d(4px, 0, 0)',
  bottom: 'translate3d(0, 4px, 0)',
  left: 'translate3d(-4px, 0, 0)',
};

const defaultDuration = {
  enter: MOTION_DURATION.moderate,
  exit: MOTION_DURATION.moderate,
};

const defaultEasing: TransitionEasing = {
  enter: MOTION_EASING.standard,
  exit: MOTION_EASING.standard,
};

/**
 * Translate transition directive. Animates transform + opacity on the
 * host element.
 *
 * Mirrors React's `<Translate>` which uses `cloneElement` to inject the
 * style onto the child — the element receiving the transform is the same
 * element carrying other styles/classes, with no wrapper in between.
 *
 * @example
 * ```html
 * <div mznTranslate [in]="isVisible" from="top" class="mzn-message ...">
 *   ...content...
 * </div>
 * ```
 */
@Directive({
  selector: '[mznTranslate]',
  standalone: true,
  host: {
    '[style.opacity]': 'opacityStyle()',
    '[style.transform]': 'transformStyle()',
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
export class MznTranslate {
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
   * @default { enter: MOTION_EASING.standard, exit: MOTION_EASING.standard }
   */
  readonly easing = input<TransitionEasing>(defaultEasing);

  /**
   * The position the element will enter from.
   *
   * Declared as `model` so host-directive consumers (e.g. MznMessage) can pick
   * a default direction ('bottom' for toasts) without requiring every caller
   * to bind it explicitly.
   *
   * @default 'top'
   */
  readonly from = model<TranslateFrom>('top');

  /**
   * The flag to trigger toggling transition between enter and exit state.
   *
   * Declared as `model` so host-directive consumers (e.g. MznMessage) can flip
   * the state programmatically after mount without exposing a public setter.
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
    properties: ['opacity', 'transform'],
    resolveAutoDuration: (mode) => defaultDuration[mode],
  });

  protected readonly opacityStyle = computed(() => {
    const s = this.runner.state();

    return s === 'entering' || s === 'entered' ? 1 : 0;
  });

  protected readonly transformStyle = computed(() => {
    const s = this.runner.state();
    const from = this.from();

    if (s === 'entering' || s === 'entered') {
      return 'translate3d(0, 0, 0)';
    }

    return translateTransforms[from];
  });
}
