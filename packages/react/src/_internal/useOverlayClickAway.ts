import { useIsomorphicLayoutEffect } from '../hooks/useIsomorphicLayoutEffect';
import { useLastValue } from '../hooks/useLastValue';

export interface UseOverlayClickAwayOptions {
  /** Whether to listen. Usually the open state of the overlay. */
  enabled: boolean;
  /** Whether the clicked node belongs to the overlay or its trigger. */
  isInside: (target: Node) => boolean;
  /** Called after a click elsewhere. */
  onClickAway: (event: MouseEvent | TouchEvent) => void;
}

const EVENTS = ['click', 'touchend'] as const;

/**
 * Close an overlay on a click elsewhere, also when that click never bubbles up
 * to `document`. `TextField` stops its clicks, so `useClickAway` misses a click
 * on another field.
 *
 * The click is judged on its way down, while its target is still in place, and
 * reported once it reaches `document` again. A click that was stopped is
 * reported right after it, so whatever was clicked has always reacted first.
 */
export function useOverlayClickAway(options: UseOverlayClickAwayOptions): void {
  const { enabled } = options;
  const latest = useLastValue(options);

  useIsomorphicLayoutEffect(() => {
    if (!enabled) return;

    let pending: Event | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const report = (event: Event) => {
      if (pending !== event) return;

      clearTimeout(timer);
      pending = undefined;
      latest.current.onClickAway(event as MouseEvent | TouchEvent);
    };

    const judge = (event: Event) => {
      clearTimeout(timer);
      pending = undefined;

      if (latest.current.isInside(event.target as Node)) return;

      pending = event;
      timer = setTimeout(() => report(event));
    };

    EVENTS.forEach((name) => {
      document.addEventListener(name, judge, true);
      document.addEventListener(name, report);
    });

    return () => {
      clearTimeout(timer);
      EVENTS.forEach((name) => {
        document.removeEventListener(name, judge, true);
        document.removeEventListener(name, report);
      });
    };
  }, [enabled, latest]);
}
