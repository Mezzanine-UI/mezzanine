import type { Middleware } from '@floating-ui/react-dom';

type TimeRangeInput = 'from' | 'to';

/**
 * Opens the time panel above or below the input being edited while the popper
 * stays anchored to the whole field: the horizontal position and width come
 * from the input, the vertical ones from the field, so the panel never covers
 * it. A panel that only has room beside the field stays aligned to the field.
 *
 * Runs after `flip` has settled on a side, then replaces the reference rect and
 * restarts the computation, so the alignment is checked against the input.
 */
export function alignToInput(
  side: TimeRangeInput,
  getInput: (side: TimeRangeInput) => HTMLElement | null | undefined,
): Middleware {
  return {
    name: 'alignToInput',
    // Compared by floating-ui to tell whether the middleware changed.
    options: side,
    fn: ({ elements, middlewareData, placement, rects }) => {
      const input = getInput(side);
      const isBesideField = /^(left|right)/.test(placement);

      if (!input || isBesideField || middlewareData['alignToInput']?.['done']) {
        return {};
      }

      const { left, width } = input.getBoundingClientRect();
      const field = elements.reference.getBoundingClientRect();

      return {
        data: { done: true },
        reset: {
          rects: {
            ...rects,
            reference: {
              ...rects.reference,
              width,
              x: rects.reference.x + left - field.left,
            },
          },
        },
      };
    },
  };
}
