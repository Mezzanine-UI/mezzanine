import { overflowTooltipClasses } from '@mezzanine-ui/core/overflow-tooltip';
import { onBeforeUnmount, onMounted, watch } from 'vue';
import type { Ref } from 'vue';
import { useOverlayClickAway } from '../_internal/use-overlay-click-away';
import { useDocumentEscapeKeyDown } from '../_internal/use-document-escape-key-down';
import {
  getFocusableElements,
  getNextTabbableAfter,
  getPreviousTabbableBefore,
} from './get-focusable-elements';

export interface UsePickerDocumentEventCloseProps {
  /** The element the popper is anchored to — usually the trigger's host. */
  anchorRef: Ref<HTMLElement | null>;
  /** The element focus returns to; usually the trigger's input. */
  lastElementRefInFlow: Ref<HTMLElement | null>;
  /** Closes the popper and discards the pending change. */
  onChangeClose: () => void;
  /** Closes the popper. */
  onClose: () => void;
  /** Whether the popper is open. */
  open?: Ref<boolean | undefined>;
  /** The panel. A click outside it and the anchor closes the picker, also when that click is stopped. */
  popperRef: Ref<HTMLElement | null>;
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

/**
 * 以點擊外部、Escape 與 Tab 關閉 picker 浮層。
 *
 * 浮層是 portal 出去的，原生 Tab 順序會整個跳過它，因此這裡把輸入框與浮層接成一段
 * 邏輯上的順序：由輸入框 Tab 進浮層的第一個可聚焦元素、Shift+Tab 關閉；
 * 由浮層最後一個元素 Tab 出去會關閉並跳到錨點之後的下一個 tab stop，
 * Shift+Tab 則回到輸入框。其餘的 Tab 交給瀏覽器自己走。
 *
 * @example
 * ```ts
 * usePickerDocumentEventClose({
 *   anchorRef, lastElementRefInFlow, onChangeClose, onClose, open, popperRef,
 * });
 * ```
 *
 * @see useTabKeyClose 只處理 Tab 的簡化版
 */
export function usePickerDocumentEventClose({
  anchorRef,
  lastElementRefInFlow,
  onChangeClose,
  onClose,
  open,
  popperRef,
}: UsePickerDocumentEventCloseProps): void {
  const isOpen = (): boolean => Boolean(open?.value);

  /**
   * When the popper last opened, on both clocks `Event.timeStamp` may use:
   * browsers count from the time origin, older engines and jsdom from the epoch.
   */
  let openedAt: OpenedAt = { epoch: 0, sinceOrigin: 0 };

  watch(
    isOpen,
    (opened) => {
      if (!opened) return;

      openedAt = { epoch: Date.now(), sinceOrigin: performance.now() };
    },
    { flush: 'sync' },
  );

  useOverlayClickAway({
    enabled: isOpen,
    isInside: (target) =>
      Boolean(
        anchorRef.value?.contains(target) ||
          popperRef.value?.contains(target) ||
          // The tooltip of the trigger's overflow counter is portalled.
          (target instanceof Element &&
            target.closest(`.${overflowTooltipClasses.host}`)),
      ),
    onClickAway: (event) => {
      // A click that began before the popper opened cannot be a click away
      // from it. It is the click that opened it: the one that focused the
      // input, or that opened a Modal which focuses the input, and that is
      // still on its way to document.
      if (startedBeforeOpen(event, openedAt)) return;

      onChangeClose();
    },
  });

  /**
   * Close popper on Escape and return focus to the trigger input so the
   * user does not lose their place in the page tab order.
   *
   * Focus moves first: the input opens the popper when it receives focus, so
   * closing has to come after it to be the state that sticks.
   */
  function closeOnEscape(): void {
    const popper = popperRef.value;
    const active = document.activeElement as HTMLElement | null;

    if (popper && active && popper.contains(active)) {
      lastElementRefInFlow.value?.focus();
    }

    onClose();
  }

  /**
   * Tab pressed with focus inside the popper. Only the two ends need work:
   * Tab from the last element closes and moves to the next tab stop after the
   * anchor, Shift+Tab from the first returns to the trigger input. Any other
   * Tab is left to the browser.
   */
  function handlePopperTab(event: KeyboardEvent, popper: HTMLElement): void {
    const anchor = anchorRef.value;
    const trigger = lastElementRefInFlow.value;

    if (!anchor) return;

    const focusables = getFocusableElements(popper);

    if (focusables.length === 0) return;

    const active = document.activeElement;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (!event.shiftKey && active === last) {
      event.preventDefault();
      onChangeClose();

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
        onChangeClose();
        getPreviousTabbableBefore(anchor)?.focus();
      }
    }
  }

  /**
   * Keys the open popper owns are handled on `document.body` and stopped
   * there. A surrounding Modal / Drawer listens on `document`, and listeners
   * on the same node cannot stop each other, so the popper has to act one
   * level below. Every keyboard event passes through body wherever focus is
   * (the input, the portalled popper or body itself), and the input's own
   * keydown handlers have already run by then.
   *
   *   - Escape closes the popper, so it must not also close the Modal.
   *   - Tab inside the popper moves within it. The popper is portalled out of
   *     the dialog, so the Modal's focus trap would take that for escaped
   *     focus and pull it back to the dialog's first field.
   */
  function handleBodyKeyDown(event: KeyboardEvent): void {
    if (!isOpen()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeOnEscape();

      return;
    }

    if (event.key === 'Tab') {
      const popper = popperRef.value;
      const active = document.activeElement;

      if (!popper || !active || !popper.contains(active)) return;

      event.stopPropagation();
      handlePopperTab(event, popper);
    }
  }

  onMounted(() => document.body.addEventListener('keydown', handleBodyKeyDown));
  onBeforeUnmount(() =>
    document.body.removeEventListener('keydown', handleBodyKeyDown),
  );

  /**
   * Fallback for an Escape dispatched on `document` itself, which never
   * passes through body. A real key press always does.
   */
  useDocumentEscapeKeyDown(() => () => {
    if (!isOpen()) return;

    closeOnEscape();
  });

  /**
   * Direct keydown listener on the trigger element for the Tab → popper
   * bridge. Binding directly on the trigger (instead of the document) is
   * more reliable: it still fires when the picker lives inside a Modal or
   * focus trap that stops keydown propagation before it reaches document.
   */
  function handleTriggerKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'Tab') return;
    if (!isOpen()) return;

    const popper = popperRef.value;

    if (!popper) return;

    if (event.shiftKey) {
      onChangeClose();

      return;
    }

    const focusables = getFocusableElements(popper);

    if (focusables.length === 0) {
      onChangeClose();

      return;
    }

    event.preventDefault();
    event.stopPropagation();
    focusables[0].focus();
  }

  let boundTrigger: HTMLElement | null = null;

  const unbind = (): void => {
    boundTrigger?.removeEventListener('keydown', handleTriggerKeyDown);
    boundTrigger = null;
  };

  watch(
    lastElementRefInFlow,
    (trigger) => {
      unbind();

      if (!trigger) return;

      boundTrigger = trigger;
      trigger.addEventListener('keydown', handleTriggerKeyDown);
    },
    { immediate: true },
  );

  onBeforeUnmount(unbind);
}
