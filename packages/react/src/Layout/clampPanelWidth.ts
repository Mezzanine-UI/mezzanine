/** Minimum side panel width (px) when `minWidth` is not given. */
export const DEFAULT_MIN_PANEL_WIDTH = 240;

/** The main area keeps at least this width (px) while a side panel grows. */
export const CONTENT_WRAPPER_MIN_WIDTH = 480;

/** Width change (px) per arrow key press on the divider. */
export const ARROW_KEY_STEP = 10;

/**
 * Resolves the `minWidth` prop to a usable lower bound: non-finite values fall
 * back to the default, negative values to 0.
 */
export function resolvePanelMinWidth(minWidth: number | undefined): number {
  if (minWidth === undefined || !Number.isFinite(minWidth)) {
    return DEFAULT_MIN_PANEL_WIDTH;
  }

  return Math.max(0, minWidth);
}

/**
 * Resolves the `maxWidth` prop to a usable upper bound; anything that is not a
 * finite number means "no limit".
 */
export function resolvePanelMaxWidth(maxWidth: number | undefined): number {
  if (maxWidth === undefined || !Number.isFinite(maxWidth)) {
    return Number.POSITIVE_INFINITY;
  }

  return maxWidth;
}

/**
 * Clamps a side panel width to `[minWidth, maxWidth]`. When the bounds cross,
 * `maxWidth` wins, matching Table's column clamp.
 */
export function clampPanelWidth(
  width: number,
  minWidth: number,
  maxWidth: number,
): number {
  return Math.min(maxWidth, Math.max(minWidth, width));
}
