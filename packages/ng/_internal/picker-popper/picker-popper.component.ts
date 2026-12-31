import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
} from '@angular/core';
import type { Middleware } from '@floating-ui/dom';
import { MOTION_DURATION, MOTION_EASING } from '@mezzanine-ui/system/motion';
import {
  MznPopper,
  type PopperOffsetOptions,
  type PopperPlacement,
} from '@mezzanine-ui/ng/popper';
import { type FadeProps, MznFade } from '@mezzanine-ui/ng/transition';
import { createPanelPresence } from './create-panel-presence';

const defaultDuration = {
  enter: MOTION_DURATION.moderate,
  exit: MOTION_DURATION.moderate,
};

const defaultEasing = {
  enter: MOTION_EASING.entrance,
  exit: MOTION_EASING.exit,
};

/**
 * The popper that a picker shows its panel in, as React's `InputTriggerPopper`.
 *
 * It fades in and out. While fading out it is `inert`, so a second click on a
 * date cannot start a new selection.
 *
 * @example
 * ```html
 * <div mznPickerPopper [anchor]="trigger()" [open]="open()">
 *   <div mznCalendar></div>
 * </div>
 * ```
 *
 * @see MznPopper
 */
@Component({
  selector: '[mznPickerPopper]',
  host: {
    '[style.display]': "'contents'",
  },
  imports: [MznFade, MznPopper],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      mznFade
      mznPopper
      [anchor]="anchor()"
      [appear]="fade().appear ?? true"
      [attr.inert]="open() ? null : ''"
      [delay]="fade().delay ?? 0"
      [duration]="fade().duration ?? defaultDuration"
      [easing]="fade().easing ?? defaultEasing"
      [in]="open()"
      [keepMount]="fade().keepMount ?? false"
      [lazyMount]="fade().lazyMount ?? true"
      [middleware]="middleware()"
      [offsetOptions]="offsetOptions()"
      [open]="presence.mounted()"
      [placement]="placement()"
      style="z-index: var(--mzn-z-index-popover)"
      (enter)="fade().onEnter?.($event.element, $event.isAppearing)"
      (entered)="fade().onEntered?.($event.element, $event.isAppearing)"
      (entering)="fade().onEntering?.($event.element, $event.isAppearing)"
      (exit)="fade().onExit?.($event.element)"
      (exited)="fade().onExited?.($event.element)"
      (exiting)="fade().onExiting?.($event.element)"
    >
      <ng-content />
    </div>
  `,
})
export class MznPickerPopper {
  /** The element the panel is placed against. */
  readonly anchor = input<HTMLElement | ElementRef<HTMLElement> | null>(null);

  /** Settings of the fade. */
  readonly fadeProps = input<FadeProps>();

  /** Extra floating-ui middleware. */
  readonly middleware = input<ReadonlyArray<Middleware>>();

  /** Distance to the anchor. */
  readonly offsetOptions = input<PopperOffsetOptions>();

  /**
   * Whether the panel is open.
   * @default false
   */
  readonly open = input(false);

  /**
   * Side of the anchor the panel opens on.
   * @default 'bottom-start'
   */
  readonly placement = input<PopperPlacement>('bottom-start');

  protected readonly defaultDuration = defaultDuration;

  protected readonly defaultEasing = defaultEasing;

  protected readonly presence = createPanelPresence(this.open, this.fadeProps);

  protected readonly fade = computed(() => this.presence.fadeProps());
}
