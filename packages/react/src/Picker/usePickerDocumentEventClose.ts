import { overflowTooltipClasses } from '@mezzanine-ui/core/overflow-tooltip';
import { RefObject, useCallback, useRef } from 'react';
import { useOverlayClickAway } from '../_internal/useOverlayClickAway';
import { useDocumentEscapeKeyDown } from '../hooks/useDocumentEscapeKeyDown';
import { useIsomorphicLayoutEffect } from '../hooks/useIsomorphicLayoutEffect';
import {
  getFocusableElements,
  getNextTabbableAfter,
  getPreviousTabbableBefore,
} from './getFocusableElements';

export interface UsePickerDocumentEventCloseProps {
  anchorRef: RefObject<HTMLElement | null>;
  lastElementRefInFlow: RefObject<HTMLElement | null>;
  onClose: VoidFunction;
  onChangeClose: VoidFunction;
  open?: boolean;
  /** The panel. A click outside it and the anchor closes the picker, also when that click is stopped. */
  popperRef: RefObject<HTMLElement | null>;
}

interface OpenedAt {
  epoch: number;
  sinceOrigin: number;
}

/**
 * Whether the event was created no later than the popper opened. An epoch
 * time stamp is far larger than any page lifetime in milliseconds, which
 * tells the two clocks apart.
 */
function startedBeforeOpen(event: Event, openedAt: OpenedAt): boolean {
  const usesEpoch = event.timeStamp > performance.timeOrigin;

  return event.timeStamp <= (usesEpoch ? openedAt.epoch : openedAt.sinceOrigin);
}

export function usePickerDocumentEventClose({
  anchorRef,
  lastElementRefInFlow,
  onClose,
  onChangeClose,
  open,
  popperRef,
}: UsePickerDocumentEventCloseProps) {
  /**
   * Mirror the latest values into refs so the document-level event handlers
   * (which are installed once and only re-installed when deps change) always
   * read the freshest props rather than a closure captured at install time.
   */
  const openRef = useRef(open);
  const onCloseRef = useRef(onClose);
  const onChangeCloseRef = useRef(onChangeClose);
  /**
   * When the popper last opened, on both clocks `Event.timeStamp` may use:
   * browsers count from the time origin, older engines and jsdom from the epoch.
   */
  const openedAtRef = useRef({ epoch: 0, sinceOrigin: 0 });

  useIsomorphicLayoutEffect(() => {
    if (open && !openRef.current) {
      openedAtRef.current = {
        epoch: Date.now(),
        sinceOrigin: performance.now(),
      };
    }

    openRef.current = open;
    onCloseRef.current = onClose;
    onChangeCloseRef.current = onChangeClose;
  });

  useOverlayClickAway({
    enabled: Boolean(open),
    isInside: (target) =>
      Boolean(
        anchorRef.current?.contains(target) ||
          popperRef.current?.contains(target) ||
          // The tooltip of the trigger's overflow counter is portalled.
          (target instanceof Element &&
            target.closest(`.${overflowTooltipClasses.host}`)),
      ),
    onClickAway: (event) => {
      // A click that began before the popper opened cannot be a click away
      // from it. It is the click that opened it: the one that focused the
      // input, or that opened a Modal which focuses the input, and that is
      // still on its way to document.
      if (startedBeforeOpen(event, openedAtRef.current)) return;

      onChangeCloseRef.current();
    },
  });

  /**
   * Close popper on Escape and return focus to the trigger input so the
   * user does not lose their place in the page tab order.
   *
   * Focus moves first: the input opens the popper when it receives focus, so
   * closing has to come after it to be the state that sticks.
   */
  const closeOnEscape = useCallback(() => {
    const popper = popperRef.current;
    const active = document.activeElement as HTMLElement | null;
    if (popper && active && popper.contains(active)) {
      lastElementRefInFlow.current?.focus();
    }
    onCloseRef.current();
  }, [lastElementRefInFlow, popperRef]);

  /**
   * Tab pressed with focus inside the popper. Only the two ends need work:
   *
   *   - Tab from the last element       → close + focus the next tab stop
   *     after the anchor
   *   - Shift+Tab from the first        → return focus to the trigger input
   *
   * Any other Tab is left to the browser, so users can walk through calendar
   * buttons, footer actions, etc. with the regular keyboard. (Tab from the
   * trigger input into the popper is the direct trigger listener below.)
   */
  const handlePopperTab = useCallback(
    (event: KeyboardEvent, popper: HTMLElement) => {
      const anchor = anchorRef.current;
      const trigger = lastElementRefInFlow.current;

      if (!anchor) return;

      const focusables = getFocusableElements(popper);

      if (focusables.length === 0) return;

      const active = document.activeElement;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (!event.shiftKey && active === last) {
        event.preventDefault();
        onChangeCloseRef.current();
        const next = getNextTabbableAfter(anchor, popper);
        if (next) {
          next.focus();
        } else {
          trigger?.blur();
        }
        return;
      }

      if (event.shiftKey && active === first) {
        event.preventDefault();
        if (trigger) {
          trigger.focus();
        } else {
          onChangeCloseRef.current();
          getPreviousTabbableBefore(anchor)?.focus();
        }
      }
    },
    [anchorRef, lastElementRefInFlow],
  );

  /**
   * Keys the open popper owns are handled on `document.body` and stopped
   * there. A surrounding Modal / Drawer listens on `document`, and listeners
   * on the same node cannot stop each other, so the popper has to act one
   * level below. Every keyboard event passes through body wherever focus is
   * (the input, the portalled popper or body itself), and the input's own
   * `onKeyDown` has already run by then.
   *
   *   - Escape closes the popper, so it must not also close the Modal.
   *   - Tab inside the popper moves within it. The popper is portalled out of
   *     the dialog, so the Modal's focus trap would take that for escaped
   *     focus and pull it back to the dialog's first field.
   */
  useIsomorphicLayoutEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!openRef.current) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeOnEscape();
        return;
      }

      if (event.key === 'Tab') {
        const popper = popperRef.current;
        const active = document.activeElement;

        if (!popper || !active || !popper.contains(active)) return;

        event.stopPropagation();
        handlePopperTab(event, popper);
      }
    };

    document.body.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeOnEscape, handlePopperTab, popperRef]);

  /**
   * Fallback for an Escape dispatched on `document` itself, which never
   * passes through body. A real key press always does.
   */
  useDocumentEscapeKeyDown(
    () => () => {
      if (!openRef.current) return;
      closeOnEscape();
    },
    [closeOnEscape],
  );

  /**
   * Direct keydown listener on the trigger element for the Tab → popper
   * bridge. Binding directly on the trigger (instead of the document) is
   * more reliable: it still fires when the picker lives inside a Modal or
   * focus trap that stops keydown propagation before it reaches document.
   */
  useIsomorphicLayoutEffect(() => {
    const trigger = lastElementRefInFlow.current;

    if (!trigger) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      if (!openRef.current) return;

      const popper = popperRef.current;

      if (!popper) return;

      if (event.shiftKey) {
        onChangeCloseRef.current();
        return;
      }

      const focusables = getFocusableElements(popper);

      if (focusables.length === 0) {
        onChangeCloseRef.current();
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      focusables[0].focus();
    };

    trigger.addEventListener('keydown', handleKeyDown);
    return () => {
      trigger.removeEventListener('keydown', handleKeyDown);
    };
  }, [lastElementRefInFlow, popperRef]);
}
