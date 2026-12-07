import { onBeforeUnmount, onMounted, watch } from 'vue';
import type { Ref } from 'vue';
import { useClickAway } from '../_internal/use-click-away';
import { useDocumentEscapeKeyDown } from '../_internal/use-document-escape-key-down';
import { useDocumentTabKeyDown } from '../_internal/use-document-tab-key-down';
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
  /** The popper element. */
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

  useClickAway(
    () => (event) => {
      if (!isOpen()) return;

      // A click that began before the popper opened cannot be a click away
      // from it. It is the click that opened it: the one that focused the
      // input, or that opened a Modal which focuses the input, and that is
      // still on its way to document.
      if (startedBeforeOpen(event, openedAt)) return;

      if (!popperRef.value?.contains(event.target as HTMLElement)) {
        onChangeClose();
      }
    },
    anchorRef,
  );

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
   * Escape is consumed by closing the popper, so it must not also close a
   * surrounding Modal / Drawer. Those listen on `document`, and listeners on
   * the same node cannot stop each other, so the event is handled one level
   * below, on `document.body`, and stopped there. Every keyboard event passes
   * through body wherever focus is (the input, the portalled popper or body
   * itself), and the input's own keydown handlers have already run by then.
   */
  function handleBodyKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    if (!isOpen()) return;

    event.preventDefault();
    event.stopPropagation();
    closeOnEscape();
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

  useDocumentTabKeyDown(() => (event) => {
    if (!isOpen()) return;

    const popper = popperRef.value;
    const anchor = anchorRef.value;
    const trigger = lastElementRefInFlow.value;

    if (!popper || !anchor) return;

    const active = document.activeElement as HTMLElement | null;

    if (!active || !popper.contains(active)) return;

    const focusables = getFocusableElements(popper);

    if (focusables.length === 0) return;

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
