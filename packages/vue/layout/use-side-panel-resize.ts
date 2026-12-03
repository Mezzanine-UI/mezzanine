import { computed, inject, onBeforeUnmount, ref } from 'vue';
import type { ComputedRef, Ref } from 'vue';
import { useDocumentEvents } from '../_internal/use-document-events';
import { LAYOUT_CONTEXT } from './layout-context';

/** Minimum panel width (px) when `minWidth` is not given. */
export const DEFAULT_MIN_PANEL_WIDTH = 240;
/** @deprecated Use `DEFAULT_MIN_PANEL_WIDTH`; a panel's floor is now its `minWidth`. */
export const MIN_PANEL_WIDTH = DEFAULT_MIN_PANEL_WIDTH;
export const CONTENT_WRAPPER_MIN_WIDTH = 480;
export const ARROW_KEY_STEP = 10;

export interface UseSidePanelResizeOptions {
  /** The width the panel starts at, before clamping. */
  defaultWidth: () => number;
  /** Largest width the panel may take; `undefined` means no limit of its own. */
  maxWidth?: () => number | undefined;
  /** Smallest width the panel may take; `undefined` means 240px. */
  minWidth?: () => number | undefined;
  /** Which side the panel sits on; it decides which way dragging grows it. */
  side: 'left' | 'right';
  /** Called with every new width, as the panel is dragged or stepped. */
  onWidthChange: (width: number) => void;
}

export interface UseSidePanelResizeReturn {
  /** Whether a drag is in progress; the divider is styled from it. */
  isDragging: Ref<boolean>;
  /** The resolved upper bound, or `undefined` when there is none. */
  maxWidth: ComputedRef<number | undefined>;
  /** The resolved lower bound. */
  minWidth: ComputedRef<number>;
  /** Steps the width with the arrow keys. */
  onDividerKeydown: (event: KeyboardEvent) => void;
  /** Starts a drag. */
  onDividerMousedown: (event: MouseEvent) => void;
  /** The panel's current width in pixels, inside `[minWidth, maxWidth]`. */
  width: ComputedRef<number>;
}

/**
 * 側邊面板拖曳改變寬度的行為，左右兩側共用。
 *
 * 寬度介於 `minWidth`（預設 240px）與 `maxWidth` 之間，且上限會留給主要區域
 * 至少 480px。寬度在讀取時才 clamp，因此 `minWidth` / `maxWidth` 變動會立即
 * 生效，不需重新掛載也不會中斷拖曳。拖曳期間以
 * `requestAnimationFrame` 節流，避免每個 mousemove 都觸發重新渲染。
 *
 * @example
 * ```ts
 * const { isDragging, onDividerKeydown, onDividerMousedown, width } =
 *   useSidePanelResize({
 *     defaultWidth: () => props.defaultWidth,
 *     onWidthChange: (next) => emit('widthChange', next),
 *     side: 'left',
 *   });
 * ```
 */
export function useSidePanelResize(
  options: UseSidePanelResizeOptions,
): UseSidePanelResizeReturn {
  const context = inject(LAYOUT_CONTEXT, undefined);

  const minWidth = computed((): number => {
    const value = options.minWidth?.();

    if (value === undefined || !Number.isFinite(value)) {
      return DEFAULT_MIN_PANEL_WIDTH;
    }

    return Math.max(0, value);
  });

  const maxWidth = computed((): number | undefined => {
    const value = options.maxWidth?.();

    return value !== undefined && Number.isFinite(value) ? value : undefined;
  });

  /** When the bounds cross, `maxWidth` wins, matching React. */
  function clamp(value: number, max: number): number {
    return Math.min(max, Math.max(minWidth.value, value));
  }

  const isDragging = ref(false);
  const internalWidth = ref(
    clamp(options.defaultWidth(), maxWidth.value ?? Number.POSITIVE_INFINITY),
  );
  const width = computed((): number =>
    clamp(internalWidth.value, maxWidth.value ?? Number.POSITIVE_INFINITY),
  );

  let dragStart: {
    maxWidth: number;
    minWidth: number;
    width: number;
    x: number;
  } | null = null;
  let rafId: number | null = null;

  function cancelPending(): void {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  /**
   * The panel may grow until it reaches `maxWidth` or the main area is down to
   * its own minimum, whichever comes first.
   */
  function maxWidthNow(): number {
    const mainWidth = context?.mainRef.value?.offsetWidth || window.innerWidth;

    return Math.min(
      maxWidth.value ?? Number.POSITIVE_INFINITY,
      width.value + Math.max(0, mainWidth - CONTENT_WRAPPER_MIN_WIDTH),
    );
  }

  function onDividerMousedown(event: MouseEvent): void {
    event.preventDefault();

    const maxWidth = maxWidthNow();

    isDragging.value = true;
    dragStart = {
      maxWidth,
      minWidth: minWidth.value,
      width: width.value,
      x: event.clientX,
    };
  }

  function onDividerKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    event.preventDefault();

    const maxWidth = maxWidthNow();
    const grows = options.side === 'left' ? 'ArrowRight' : 'ArrowLeft';
    const step = event.key === grows ? ARROW_KEY_STEP : -ARROW_KEY_STEP;
    const newWidth = clamp(width.value + step, maxWidth);

    internalWidth.value = newWidth;
    options.onWidthChange(newWidth);
  }

  useDocumentEvents(() => {
    if (!isDragging.value) return undefined;

    return {
      mousemove: (event: MouseEvent) => {
        if (!dragStart) return;

        cancelPending();

        rafId = window.requestAnimationFrame(() => {
          rafId = null;

          if (!dragStart) return;

          const delta = event.clientX - dragStart.x;
          const newWidth =
            options.side === 'left'
              ? dragStart.width + delta
              : dragStart.width - delta;
          const clamped = Math.min(
            dragStart.maxWidth,
            Math.max(dragStart.minWidth, newWidth),
          );

          internalWidth.value = clamped;
          options.onWidthChange(clamped);
        });
      },
      mouseup: () => {
        cancelPending();
        isDragging.value = false;
        dragStart = null;
      },
    };
  });

  onBeforeUnmount(cancelPending);

  return {
    isDragging,
    maxWidth,
    minWidth,
    onDividerKeydown,
    onDividerMousedown,
    width,
  };
}
