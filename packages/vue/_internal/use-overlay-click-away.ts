import { watchEffect } from 'vue';

export interface UseOverlayClickAwayOptions {
  /** Whether to listen. Usually the open state of the overlay. */
  enabled: () => boolean;
  /** Whether the clicked node belongs to the overlay or its trigger. */
  isInside: (target: Node) => boolean;
  /** Called after a click elsewhere. */
  onClickAway: (event: MouseEvent | TouchEvent) => void;
}

const EVENTS = ['click', 'touchend'] as const;

/**
 * 點擊浮層以外的地方時關閉浮層，即使那次點擊沒有冒泡到 `document`。
 * `MznTextField` 會攔下自己的點擊，只在 `document` 的冒泡階段監聽會漏掉另一個輸入框。
 *
 * 點擊在往下傳遞時就判斷是否在浮層內，此時目標還在原位；等它冒泡回 `document` 才回報。
 * 中途被攔下的點擊則在處理完後立刻回報，因此被點的元素一定先反應。
 *
 * @example
 * ```ts
 * useOverlayClickAway({
 *   enabled: () => open.value,
 *   isInside: (target) => Boolean(host.value?.contains(target)),
 *   onClickAway: () => { open.value = false; },
 * });
 * ```
 */
export function useOverlayClickAway({
  enabled,
  isInside,
  onClickAway,
}: UseOverlayClickAwayOptions): void {
  watchEffect(
    (onCleanup) => {
      if (!enabled() || typeof document === 'undefined') return;

      let pending: Event | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;

      const report = (event: Event): void => {
        if (pending !== event) return;

        clearTimeout(timer);
        pending = undefined;
        onClickAway(event as MouseEvent | TouchEvent);
      };

      const judge = (event: Event): void => {
        clearTimeout(timer);
        pending = undefined;

        if (isInside(event.target as Node)) return;

        pending = event;
        timer = setTimeout(() => report(event));
      };

      EVENTS.forEach((name) => {
        document.addEventListener(name, judge, true);
        document.addEventListener(name, report);
      });

      onCleanup(() => {
        clearTimeout(timer);
        EVENTS.forEach((name) => {
          document.removeEventListener(name, judge, true);
          document.removeEventListener(name, report);
        });
      });
    },
    { flush: 'sync' },
  );
}
