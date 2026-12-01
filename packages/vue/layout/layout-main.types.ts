import type { ScrollbarProps } from '../scrollbar/scrollbar.types';

export interface LayoutMainProps {
  /**
   * Props passed to the internal scrollbar. If not provided, the main area will still be scrollable but without the custom scrollbar styling and behavior.
   *
   * Pass `{ maxHeight: '100dvh' }` to scroll the main area within the viewport, which keeps
   * its horizontal scrollbar at the bottom of the window on narrow screens.
   * To let the content shrink below its default minimum width instead, set the
   * `--mzn-layout-main-content-min-inline-size` CSS variable (e.g. `0`) on an ancestor.
   */
  scrollbarProps?: ScrollbarProps;
}
