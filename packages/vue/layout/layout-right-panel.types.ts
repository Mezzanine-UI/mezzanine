import type { ScrollbarProps } from '../scrollbar/scrollbar.types';

export interface LayoutRightPanelProps {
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
  /**
   * Controls whether the panel and its divider are visible.
   * @default false
   */
  open?: boolean;
  /** Props passed to the internal scrollbar. */
  scrollbarProps?: ScrollbarProps;
}
