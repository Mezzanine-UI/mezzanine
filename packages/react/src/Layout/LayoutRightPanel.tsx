'use client';

import { useCallback, use, useEffect, useRef, useState } from 'react';
import { layoutClasses as classes } from '@mezzanine-ui/core/layout';
import { cx } from '../utils/cx';
import { useDocumentEvents } from '../hooks/useDocumentEvents';
import Scrollbar, { ScrollbarProps } from '../Scrollbar';
import { LayoutContext } from './LayoutContext';
import {
  ARROW_KEY_STEP,
  CONTENT_WRAPPER_MIN_WIDTH,
  clampPanelWidth,
  resolvePanelMaxWidth,
  resolvePanelMinWidth,
} from './clampPanelWidth';

export interface LayoutRightPanelProps {
  /** The content rendered inside the right panel. */
  children?: React.ReactNode;
  /** Additional class name applied to the panel element. */
  className?: string;
  /**
   * Initial width (in px) of the panel, read once on mount.
   * Clamped to `minWidth` / `maxWidth`.
   * @default 320
   */
  defaultWidth?: number;
  /**
   * Largest width (in px) the panel can be resized to, by dragging or with the
   * arrow keys. Also announced as the divider's `aria-valuemax`. The panel never
   * grows past the space the main area can give up, whatever this is set to.
   */
  maxWidth?: number;
  /**
   * Smallest width (in px) the panel can be resized to. Also announced as the
   * divider's `aria-valuemin`.
   * @default 240
   */
  minWidth?: number;
  /** Callback fired when the panel width changes during resize. */
  onWidthChange?: (width: number) => void;
  /**
   * Controls whether the panel and its divider are visible.
   * @default false
   */
  open?: boolean;
  /** Props passed to the internal `Scrollbar` component. */
  scrollbarProps?: Omit<ScrollbarProps, 'children'>;
}

export function LayoutRightPanel({
  children,
  className,
  defaultWidth = 320,
  maxWidth: maxWidthProp,
  minWidth: minWidthProp,
  onWidthChange,
  open = false,
  scrollbarProps = {},
}: LayoutRightPanelProps) {
  const context = use(LayoutContext);

  const minWidth = resolvePanelMinWidth(minWidthProp);
  const maxWidthLimit = resolvePanelMaxWidth(maxWidthProp);

  const [isDragging, setIsDragging] = useState(false);
  const [rawWidth, setWidth] = useState(() =>
    clampPanelWidth(defaultWidth, minWidth, maxWidthLimit),
  );
  /**
   * Clamped on every render rather than in an effect, so a new `minWidth` /
   * `maxWidth` applies at once without remounting or interrupting a drag.
   */
  const width = clampPanelWidth(rawWidth, minWidth, maxWidthLimit);
  const dragStartRef = useRef<{
    width: number;
    x: number;
    maxWidth: number;
    minWidth: number;
  } | null>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  const handleDividerMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();

      const mainWidth =
        context?.mainRef.current?.offsetWidth || window.innerWidth;
      const maxWidth = Math.min(
        maxWidthLimit,
        width + Math.max(0, mainWidth - CONTENT_WRAPPER_MIN_WIDTH),
      );

      setIsDragging(true);
      dragStartRef.current = { maxWidth, minWidth, width, x: e.clientX };
    },
    [context, maxWidthLimit, minWidth, width],
  );

  const handleDividerKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

      e.preventDefault();

      const mainWidth =
        context?.mainRef.current?.offsetWidth || window.innerWidth;
      const maxWidth = Math.min(
        maxWidthLimit,
        width + Math.max(0, mainWidth - CONTENT_WRAPPER_MIN_WIDTH),
      );
      const step = e.key === 'ArrowLeft' ? ARROW_KEY_STEP : -ARROW_KEY_STEP;
      const newWidth = clampPanelWidth(width + step, minWidth, maxWidth);

      setWidth(newWidth);
      onWidthChange?.(newWidth);
    },
    [context, maxWidthLimit, minWidth, onWidthChange, width],
  );

  useDocumentEvents(() => {
    if (!isDragging) return undefined;

    return {
      mousemove: (e: MouseEvent) => {
        if (!dragStartRef.current) return;

        if (rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
        }

        rafIdRef.current = window.requestAnimationFrame(() => {
          rafIdRef.current = null;

          if (!dragStartRef.current) return;

          const delta = e.clientX - dragStartRef.current.x;
          const newWidth = dragStartRef.current.width - delta;
          const clamped = clampPanelWidth(
            newWidth,
            dragStartRef.current.minWidth,
            dragStartRef.current.maxWidth,
          );

          setWidth(clamped);
          onWidthChange?.(clamped);
        });
      },
      mouseup: () => {
        if (rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }

        setIsDragging(false);
        dragStartRef.current = null;
      },
    };
  }, [isDragging, onWidthChange]);

  if (!open) return null;

  return (
    <aside
      aria-label="Right panel"
      className={cx(classes.sidePanel, classes.sidePanelRight, className)}
      style={{ inlineSize: width }}
    >
      {/* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- WAI-ARIA 1.2: focusable separator with aria-valuenow is an interactive widget */}
      <div
        aria-label="Resize right panel"
        aria-orientation="vertical"
        aria-valuemax={
          Number.isFinite(maxWidthLimit) ? maxWidthLimit : undefined
        }
        aria-valuemin={minWidth}
        aria-valuenow={width}
        className={cx(classes.divider, {
          [classes.dividerDragging]: isDragging,
        })}
        onKeyDown={handleDividerKeyDown}
        onMouseDown={handleDividerMouseDown}
        role="separator"
        tabIndex={0}
      />
      {/* eslint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */}
      <div className={classes.sidePanelContent}>
        <Scrollbar {...scrollbarProps}>{children}</Scrollbar>
      </div>
    </aside>
  );
}

LayoutRightPanel.displayName = 'Layout.RightPanel';
