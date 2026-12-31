import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { MOTION_EASING } from '@mezzanine-ui/system/motion/easing';
import {
  type TransitionDelay,
  type TransitionDuration,
  type TransitionEasing,
  type TransitionMode,
  type TransitionState,
} from './transition-types';
import { hideWhile, isUnmounted } from './transition-runner';
import {
  getAutoSizeDuration,
  getTransitionStyleProps,
  reflow,
} from './transition-utils';

const defaultEasing: TransitionEasing = {
  enter: MOTION_EASING.entrance,
  exit: MOTION_EASING.exit,
};

/**
 * Collapse transition that animates the height of its host element.
 *
 * The host is the animated root, as in React, so a class or style on it
 * reaches that element. A run that is interrupted continues from the height
 * it had reached.
 *
 * A collapsed element is hidden, not removed. To mount the content only while
 * it is needed, as React does by default, wrap the element in an `@if` that
 * stays true until `exited`.
 *
 * @example
 * ```html
 * import { MznCollapse } from '@mezzanine-ui/ng/transition';
 *
 * <div mznCollapse [in]="isOpen" collapsedHeight="48px" [lazyMount]="false">
 *   <div>Partially visible when collapsed</div>
 * </div>
 * ```
 *
 * @example
 * ```ts
 * readonly open = signal(false);
 * readonly mounted = linkedSignal<boolean, boolean>({
 *   source: this.open,
 *   computation: (open, previous) => open || (previous?.value ?? false),
 * });
 * ```
 * ```html
 * @if (mounted()) {
 *   <div mznCollapse [in]="open()" (exited)="mounted.set(false)">...</div>
 * }
 * ```
 *
 * @see MznFade
 */
@Component({
  selector: '[mznCollapse]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.min-height]': 'normalizedCollapsedHeight()',
    '[style.overflow]': 'overflowStyle()',
    '[style.visibility]': 'visibilityStyle()',
    '[attr.appear]': 'null',
    '[attr.collapsedHeight]': 'null',
    '[attr.delay]': 'null',
    '[attr.duration]': 'null',
    '[attr.easing]': 'null',
    '[attr.in]': 'null',
    '[attr.keepMount]': 'null',
    '[attr.lazyMount]': 'null',
  },
  template: `
    <div #wrapper style="display: flex; width: 100%;">
      <div style="width: 100%;">
        <ng-content />
      </div>
    </div>
  `,
})
export class MznCollapse {
  /**
   * Whether to run the enter transition when the element starts with `in` set.
   * @default true
   */
  readonly appear = input(true);

  /**
   * The height of the container while collapsed.
   * @default 0
   */
  readonly collapsedHeight = input<string | number>(0);

  /**
   * The delay of the transition, in milliseconds.
   * @default 0
   */
  readonly delay = input<TransitionDelay>(0);

  /**
   * The duration of the transition, in milliseconds.
   * @default 'auto'
   */
  readonly duration = input<TransitionDuration>('auto');

  /**
   * The timing function of the transition.
   * @default { enter: MOTION_EASING.entrance, exit: MOTION_EASING.exit }
   */
  readonly easing = input<TransitionEasing>(defaultEasing);

  /**
   * The flag to trigger toggling transition between enter and exit state.
   * @default false
   */
  readonly in = input(false);

  /**
   * Whether the element keeps its place in the layout once collapsed. Without
   * it the host is `display: none`, where React unmounts the content. A
   * `collapsedHeight` other than 0 implies it.
   * @default false
   */
  readonly keepMount = input(false);

  /**
   * Whether the element stays out of the layout until it first expands.
   * Set it to `false` with a `collapsedHeight` to show that height from the
   * start.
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

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly wrapper =
    viewChild.required<ElementRef<HTMLElement>>('wrapper');

  private readonly state =
    signal<Exclude<TransitionState, 'unmounted'>>('exited');

  private readonly hasEntered = signal(false);

  private endTimer: ReturnType<typeof setTimeout> | undefined;

  /** `in` of the last run; undefined before the first one. */
  private lastIn: boolean | undefined;

  /** Normalize collapsedHeight to a CSS string. */
  protected readonly normalizedCollapsedHeight = computed((): string => {
    const height = this.collapsedHeight();

    return typeof height === 'number' ? `${height}px` : height;
  });

  protected readonly overflowStyle = computed((): string =>
    this.state() === 'entered' ? 'visible' : 'hidden',
  );

  protected readonly visibilityStyle = computed((): string | null =>
    this.state() === 'exited' &&
    !this.in() &&
    this.normalizedCollapsedHeight() === '0px'
      ? 'hidden'
      : null,
  );

  constructor() {
    hideWhile(
      this.host,
      computed(
        () =>
          this.state() === 'exited' &&
          !this.in() &&
          isUnmounted({
            hasEntered: this.hasEntered(),
            keepMount:
              this.normalizedCollapsedHeight() !== '0px' || this.keepMount(),
            lazyMount: this.lazyMount(),
          }),
      ),
    );

    // After render, so the content is measured with its bindings applied.
    afterRenderEffect(() => {
      const inProp = this.in();
      const collapsedHeight = this.normalizedCollapsedHeight();

      untracked(() => this.sync(inProp, collapsedHeight));
    });

    inject(DestroyRef).onDestroy(() => clearTimeout(this.endTimer));
  }

  private sync(inProp: boolean, collapsedHeight: string): void {
    const isFirst = this.lastIn === undefined;
    const changed = this.lastIn !== inProp;

    this.lastIn = inProp;

    if (inProp) this.hasEntered.set(true);

    if (isFirst && inProp && !this.appear()) {
      this.state.set('entered');
    } else if (isFirst && !inProp) {
      this.host.style.height = collapsedHeight;
    } else if (changed) {
      if (inProp) this.expand(collapsedHeight, isFirst);
      else this.collapse(collapsedHeight);
    } else if (this.state() === 'exited') {
      this.host.style.height = collapsedHeight;
    }
  }

  private expand(collapsedHeight: string, isAppearing: boolean): void {
    const element = this.host;

    // A run interrupted on its way out goes on from where it is.
    this.hold(
      this.state() === 'exiting' ? this.currentHeight() : collapsedHeight,
    );
    this.enter.emit({ element, isAppearing });

    this.state.set('entering');
    this.animateTo(`${this.wrapperHeight()}px`, 'enter', () => {
      this.state.set('entered');
      element.style.height = 'auto';
      this.entered.emit({ element, isAppearing });
    });
    this.entering.emit({ element, isAppearing });
  }

  private collapse(collapsedHeight: string): void {
    const element = this.host;

    this.hold(this.currentHeight());
    this.exit.emit({ element });

    this.state.set('exiting');
    this.animateTo(collapsedHeight, 'exit', () => {
      this.state.set('exited');
      this.exited.emit({ element });
    });
    this.exiting.emit({ element });
  }

  /** Stop the running transition at `height` and commit it as a start value. */
  private hold(height: string): void {
    clearTimeout(this.endTimer);
    this.host.style.transition = '';
    this.host.style.height = height;
    reflow(this.host);
  }

  private animateTo(
    height: string,
    mode: TransitionMode,
    onEnd: () => void,
  ): void {
    const { delay, duration, timingFunction } = getTransitionStyleProps(mode, {
      delay: this.delay(),
      duration: this.duration(),
      easing: this.easing(),
      resolveAutoDuration: getAutoSizeDuration(this.wrapperHeight()),
    });

    this.host.style.transition = `height ${duration}ms ${timingFunction} ${delay}ms`;
    this.host.style.height = height;

    // `transitionend` does not fire when the height does not change.
    this.endTimer = setTimeout(() => {
      this.host.style.transition = '';
      onEnd();
    }, duration + delay);
  }

  /** The used height, which follows the host's own `box-sizing`. */
  private currentHeight(): string {
    return getComputedStyle(this.host).height;
  }

  private wrapperHeight(): number {
    return this.wrapper().nativeElement.clientHeight;
  }
}
