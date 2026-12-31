import { computed, signal } from '@angular/core';

/** Text that describes every drag handle, as `@hello-pangea/dnd` words it. */
export const TABLE_DRAG_HANDLE_DESCRIPTION = `Press space bar to start a drag.
  When dragging you can use the arrow keys to move the item around and escape to cancel.
  Some screen readers may require you to be in focus mode or to use your pass through key`;

/** Keeps the live region off screen while screen readers still read it. */
export const TABLE_DRAG_VISUALLY_HIDDEN: Partial<CSSStyleDeclaration> = {
  border: '0',
  clipPath: 'inset(100%)',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  padding: '0',
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
};

export const tableDragMessages = {
  cancelled:
    'Movement cancelled. The item has returned to its starting position.',
  dropped: (from: number, to: number): string =>
    `You have dropped the item. It moved from position ${from + 1} to ${to + 1}.`,
  lifted: (index: number): string =>
    `You have lifted an item in position ${index + 1}.`,
  moved: (index: number): string =>
    `You have moved the item to position ${index + 1}.`,
} as const;

/** Keys that would scroll the page or leave the handle while a row is lifted. */
const BLOCKED_KEYS: ReadonlySet<string> = new Set([
  'ArrowLeft',
  'ArrowRight',
  'End',
  'Enter',
  'Home',
  'PageDown',
  'PageUp',
  'Tab',
]);

/** Interactions other than the drag keys that put a lifted row back. */
const CANCEL_EVENTS = [
  'mousedown',
  'resize',
  'touchstart',
  'visibilitychange',
  'wheel',
] as const;

export interface TableKeyboardDragOptions {
  readonly announce: (message: string) => void;
  /** Called when the row is dropped in another position. */
  readonly onDrop: (fromIndex: number, toIndex: number) => void;
  /** Called after the lifted row moved to another position. */
  readonly onMove: () => void;
  /** Height of each data row in order, its expanded content included. */
  readonly measureRows: () => readonly number[];
}

interface LiftedRow {
  readonly from: number;
  readonly heights: readonly number[];
  readonly to: number;
}

/**
 * Keyboard reordering of the table rows: Space lifts and drops the row whose
 * handle is focused, the arrow keys move it and Escape puts it back.
 *
 * The rows keep their place in the DOM until the drop; `shiftOf` tells how far
 * each one is drawn from it.
 */
export class TableKeyboardDrag {
  private readonly lifted = signal<LiftedRow | null>(null);

  /** Index of the lifted row, or `null` when none is lifted. */
  readonly liftedIndex = computed((): number | null => {
    const lifted = this.lifted();

    return lifted && lifted.from;
  });

  constructor(private readonly options: TableKeyboardDragOptions) {}

  /** Handles a key pressed on the drag handle of the row at `index`. */
  onHandleKeydown(event: KeyboardEvent, index: number): void {
    if (event.key !== ' ' || event.repeat || this.lifted()) return;

    event.preventDefault();
    this.lifted.set({
      from: index,
      heights: this.options.measureRows(),
      to: index,
    });
    this.listen();
    this.options.announce(tableDragMessages.lifted(index));
  }

  /** Vertical distance (px) of a row from its place, or `null` at rest. */
  shiftOf(index: number): number | null {
    const lifted = this.lifted();

    if (!lifted) return null;

    const { from, heights, to } = lifted;

    if (index === from) {
      const passed =
        to > from ? heights.slice(from + 1, to + 1) : heights.slice(to, from);
      const distance = passed.reduce((sum, height) => sum + height, 0);

      return to > from ? distance : -distance;
    }

    if (index > from && index <= to) return -heights[from];
    if (index < from && index >= to) return heights[from];

    return 0;
  }

  /** Puts a lifted row back. Does nothing when no row is lifted. */
  cancel(): void {
    if (!this.lifted()) return;

    this.release();
    this.options.announce(tableDragMessages.cancelled);
  }

  /** Lets go of a lifted row without telling anyone, for a destroyed table. */
  release(): void {
    if (!this.lifted()) return;

    this.lifted.set(null);
    window.removeEventListener('keydown', this.onKeydown, true);
    CANCEL_EVENTS.forEach((type) =>
      window.removeEventListener(type, this.onInterrupt, true),
    );
  }

  private listen(): void {
    // On the window, so the keys keep working wherever the focus goes.
    window.addEventListener('keydown', this.onKeydown, true);
    CANCEL_EVENTS.forEach((type) =>
      window.addEventListener(type, this.onInterrupt, {
        capture: true,
        passive: true,
      }),
    );
  }

  private readonly onInterrupt = (): void => this.cancel();

  private readonly onKeydown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case ' ':
        if (!event.repeat) this.drop();
        break;
      case 'ArrowDown':
        this.move(1);
        break;
      case 'ArrowUp':
        this.move(-1);
        break;
      case 'Escape':
        this.cancel();
        break;
      default:
        if (!BLOCKED_KEYS.has(event.key)) return;
    }

    event.preventDefault();
    // Escape must not also close a modal around the table.
    event.stopPropagation();
  };

  private move(step: -1 | 1): void {
    const lifted = this.lifted();

    if (!lifted) return;

    const to = lifted.to + step;

    if (to < 0 || to >= lifted.heights.length) return;

    this.lifted.set({ ...lifted, to });
    this.options.announce(tableDragMessages.moved(to));
    this.options.onMove();
  }

  private drop(): void {
    const lifted = this.lifted();

    if (!lifted) return;

    const { from, to } = lifted;

    this.release();
    this.options.announce(tableDragMessages.dropped(from, to));

    if (from !== to) this.options.onDrop(from, to);
  }
}
