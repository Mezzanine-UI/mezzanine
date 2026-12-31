import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MznTable } from './table.component';
import type {
  TableActions,
  TableCollectable,
  TableColumn,
  TableDataSource,
  TableDraggable,
  TableExpandable,
  TablePinnable,
  TableResizeStrategy,
  TableRowSelection,
  TableToggleable,
} from './table-types';

const columns: readonly TableColumn[] = [
  { dataIndex: 'name', key: 'name', minWidth: 80, title: 'Name', width: 160 },
  { dataIndex: 'age', key: 'age', minWidth: 60, title: 'Age', width: 100 },
  {
    dataIndex: 'address',
    key: 'address',
    minWidth: 200,
    title: 'Address',
    width: 400,
  },
];

const dataSource: readonly TableDataSource[] = [
  { address: 'Taipei', age: 32, key: '1', name: 'John' },
];

const rowSelection: TableRowSelection = {
  mode: 'checkbox',
  onChange: () => {},
  selectedRowKeys: [],
};

@Component({
  standalone: true,
  imports: [MznTable],
  template: `
    @if (mounted()) {
      <div
        mznTable
        [actions]="actions()"
        [collectable]="collectable()"
        [columnWidths]="columnWidths()"
        [columns]="columns()"
        [dataSource]="dataSource"
        [draggable]="draggable()"
        [expandable]="expandable()"
        [pinnable]="pinnable()"
        [resizable]="true"
        [resizeStrategy]="resizeStrategy()"
        [rowSelection]="rowSelection()"
        [toggleable]="toggleable()"
        (columnWidthsChange)="onColumnWidthsChange($event)"
      ></div>
    }
  `,
})
class ResizeHostComponent {
  readonly actions = signal<TableActions | undefined>(undefined);
  readonly collectable = signal<TableCollectable | undefined>(undefined);
  readonly columnWidths = signal<Record<string, number> | undefined>(undefined);
  readonly columns = signal<readonly TableColumn[]>(columns);
  readonly dataSource = dataSource;
  readonly draggable = signal<TableDraggable | undefined>(undefined);
  readonly expandable = signal<TableExpandable | undefined>(undefined);
  readonly mounted = signal(true);
  readonly onColumnWidthsChange = jest.fn<void, [Record<string, number>]>();
  readonly pinnable = signal<TablePinnable | undefined>(undefined);
  readonly resizeStrategy = signal<TableResizeStrategy>('preserve-table-width');
  readonly rowSelection = signal<TableRowSelection | undefined>(undefined);
  readonly toggleable = signal<TableToggleable | undefined>(undefined);
}

type Fixture = ComponentFixture<ResizeHostComponent>;

const getHostEl = (fixture: Fixture): HTMLElement =>
  fixture.nativeElement as HTMLElement;

const getColWidths = (fixture: Fixture): string[] =>
  Array.from(
    getHostEl(fixture).querySelectorAll<HTMLElement>('colgroup > col'),
  ).map((col) => col.style.width);

const firePointer = (
  target: EventTarget,
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  clientX: number,
): void => {
  // jsdom has no PointerEvent constructor; a MouseEvent carries clientX and
  // reaches the same `(pointerdown)` / document `pointermove` listeners.
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX,
  });

  Object.defineProperty(event, 'pointerId', { value: 1 });
  target.dispatchEvent(event);
};

/** Drags the n-th resize handle horizontally by `deltaX` pixels. */
const dragHandle = (fixture: Fixture, index: number, deltaX: number): void => {
  const handle = getHostEl(fixture).querySelectorAll(
    '.mzn-table__resize-handle',
  )[index];

  firePointer(handle, 'pointerdown', 0);
  firePointer(document, 'pointermove', deltaX);
  firePointer(document, 'pointerup', deltaX);
  fixture.detectChanges();
};

const render = (
  setup: (host: ResizeHostComponent) => void = () => {},
): Fixture => {
  const fixture = TestBed.createComponent(ResizeHostComponent);

  setup(fixture.componentInstance);
  fixture.detectChanges();

  return fixture;
};

let originalGetBoundingClientRect: typeof Element.prototype.getBoundingClientRect;
let originalSetPointerCapture: typeof Element.prototype.setPointerCapture;

beforeAll(() => {
  // jsdom has no layout: report each <col>'s inline width as its rendered width
  originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function getBoundingClientRect(
    this: Element,
  ): DOMRect {
    if (this instanceof HTMLTableColElement) {
      const width = parseFloat(this.style.width) || 0;

      return new DOMRect(0, 0, width, 0);
    }

    return originalGetBoundingClientRect.call(this);
  };

  // jsdom does not implement pointer capture
  originalSetPointerCapture = Element.prototype.setPointerCapture;
  Element.prototype.setPointerCapture = function setPointerCapture(): void {};
});

afterAll(() => {
  Element.prototype.getBoundingClientRect = originalGetBoundingClientRect;
  Element.prototype.setPointerCapture = originalSetPointerCapture;
});

describe('MznTable resizable', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ResizeHostComponent] });
  });

  it('should resize the dragged column and let the last column absorb it', () => {
    const fixture = render();

    dragHandle(fixture, 0, 50);

    expect(getColWidths(fixture)).toEqual(['210px', '100px', '350px']);
  });

  it('should hide the resize handle of the last column by default', () => {
    const fixture = render();

    expect(
      getHostEl(fixture).querySelectorAll('.mzn-table__resize-handle'),
    ).toHaveLength(columns.length - 1);
  });

  it.each<TableResizeStrategy>(['preserve-table-width', 'grow-table'])(
    'should not render an actions column without actions (%s)',
    (resizeStrategy) => {
      const fixture = render((host) => host.resizeStrategy.set(resizeStrategy));

      expect(getColWidths(fixture)).toHaveLength(columns.length);
    },
  );

  describe("resizeStrategy='grow-table'", () => {
    const growTable = (host: ResizeHostComponent): void =>
      host.resizeStrategy.set('grow-table');

    it('should grow only the dragged column and emit only its width', () => {
      const fixture = render(growTable);
      const host = fixture.componentInstance;

      dragHandle(fixture, 0, 300);

      expect(host.onColumnWidthsChange).toHaveBeenCalledTimes(1);
      expect(host.onColumnWidthsChange).toHaveBeenCalledWith({ name: 460 });
      expect(getColWidths(fixture)).toEqual(['460px', '100px', '400px']);
    });

    it('should keep other columns unchanged during the drag', () => {
      const fixture = render(growTable);
      const handle = getHostEl(fixture).querySelectorAll(
        '.mzn-table__resize-handle',
      )[1];

      firePointer(handle, 'pointerdown', 0);
      firePointer(document, 'pointermove', 120);
      fixture.detectChanges();

      expect(getColWidths(fixture)).toEqual(['160px', '220px', '400px']);

      firePointer(document, 'pointerup', 120);
    });

    it('should ignore moves below minWidth or above maxWidth of the dragged column', () => {
      const fixture = render((host) => {
        growTable(host);
        host.columns.set([
          { ...columns[0], maxWidth: 200 },
          ...columns.slice(1),
        ]);
      });
      const host = fixture.componentInstance;
      const handle = getHostEl(fixture).querySelector(
        '.mzn-table__resize-handle',
      )!;

      firePointer(handle, 'pointerdown', 0);
      firePointer(document, 'pointermove', 30);
      firePointer(document, 'pointermove', 100);
      firePointer(document, 'pointermove', -100);
      firePointer(document, 'pointerup', -100);

      expect(host.onColumnWidthsChange).toHaveBeenCalledWith({ name: 190 });
    });

    it('should render a resize handle on the last column too', () => {
      const fixture = render(growTable);

      expect(
        getHostEl(fixture).querySelectorAll('.mzn-table__resize-handle'),
      ).toHaveLength(columns.length);
    });

    it('should resize the last column alone', () => {
      const fixture = render(growTable);
      const host = fixture.componentInstance;

      dragHandle(fixture, 2, 80);

      expect(host.onColumnWidthsChange).toHaveBeenCalledWith({ address: 480 });
    });

    it('should merge previously committed widths when emitting', () => {
      const fixture = render((host) => {
        growTable(host);
        host.columnWidths.set({ age: 120 });
      });
      const host = fixture.componentInstance;

      dragHandle(fixture, 0, 40);

      expect(host.onColumnWidthsChange).toHaveBeenCalledWith({
        age: 120,
        name: 200,
      });
    });
  });

  describe('with leading action columns', () => {
    it.each<[string, (host: ResizeHostComponent) => void]>([
      [
        'pinnable',
        (host) =>
          host.pinnable.set({
            enabled: true,
            onPinChange: () => {},
            pinnedRowKeys: [],
          }),
      ],
      ['draggable', (host) => host.draggable.set({ enabled: true })],
      ['rowSelection', (host) => host.rowSelection.set(rowSelection)],
      ['expandable', (host) => host.expandable.set({})],
    ])('should resize the right column when %s adds a column', (_, setup) => {
      const fixture = render(setup);

      dragHandle(fixture, 0, 50);

      expect(getColWidths(fixture)).toEqual([
        '40px',
        '210px',
        '100px',
        '350px',
      ]);
    });

    it('should skip every leading action column', () => {
      const fixture = render((host) => {
        host.expandable.set({});
        host.pinnable.set({ enabled: true, pinnedRowKeys: [] });
        host.rowSelection.set(rowSelection);
      });

      dragHandle(fixture, 1, -20);

      expect(getColWidths(fixture).slice(3)).toEqual([
        '160px',
        '80px',
        '420px',
      ]);
    });
  });

  // As React, which merges these columns into the list it resizes.
  describe('with toggleable, collectable and actions columns', () => {
    const TOGGLEABLE = '__mzn-toggleable__';
    const COLLECTABLE = '__mzn-collectable__';
    const ACTIONS = '__mzn-table-actions__';

    const withRightControls = (host: ResizeHostComponent): void => {
      host.actions.set({ minWidth: 100, render: () => [], width: 200 });
      host.collectable.set({ enabled: true, fixed: true, minWidth: 90 });
      host.toggleable.set({ enabled: true, fixed: true });
    };

    /** For every header cell, whether it has a resize handle. */
    const handles = (fixture: Fixture): boolean[] =>
      Array.from(
        getHostEl(fixture).querySelectorAll('thead th'),
        (th) => th.querySelector('.mzn-table__resize-handle') !== null,
      );

    it('should give every column but the last a resize handle', () => {
      const fixture = render(withRightControls);

      expect(handles(fixture)).toEqual([true, true, true, true, true, false]);

      fixture.componentInstance.actions.set(undefined);
      fixture.detectChanges();

      expect(handles(fixture)).toEqual([true, true, true, true, false]);
    });

    it('should give the last column a handle too when the table grows', () => {
      const fixture = render((host) => {
        withRightControls(host);
        host.resizeStrategy.set('grow-table');
      });

      expect(handles(fixture)).toEqual(new Array(6).fill(true));
    });

    it('should borrow the width of the last data column from the actions', () => {
      const fixture = render(withRightControls);

      dragHandle(fixture, 2, 60);

      expect(getColWidths(fixture)).toEqual([
        '160px',
        '100px',
        '460px',
        '80px',
        '90px',
        '140px',
      ]);
      expect(
        fixture.componentInstance.onColumnWidthsChange,
      ).toHaveBeenCalledWith({
        address: 460,
        [ACTIONS]: 140,
        [TOGGLEABLE]: 80,
      });
    });

    it('should widen the toggleable and collectable columns but not narrow them', () => {
      const fixture = render(withRightControls);

      dragHandle(fixture, 3, 20);
      dragHandle(fixture, 4, 10);

      expect(getColWidths(fixture).slice(3)).toEqual([
        '100px',
        '100px',
        '170px',
      ]);

      dragHandle(fixture, 3, -40);
      dragHandle(fixture, 4, -40);

      expect(getColWidths(fixture).slice(3)).toEqual([
        '100px',
        '100px',
        '170px',
      ]);
    });

    it('should keep the fixed columns next to each other after a resize', () => {
      const fixture = render(withRightControls);
      const offset = (index: number): string =>
        Array.from(getHostEl(fixture).querySelectorAll<HTMLElement>('thead th'))
          .at(index)
          ?.style.getPropertyValue('--fixed-end-offset') ?? '';

      expect(offset(3)).toBe('90px');

      dragHandle(fixture, 4, 30);

      expect(offset(3)).toBe('120px');
      expect(offset(4)).toBe('0px');
    });

    it('should grow only the dragged column when the table grows', () => {
      const fixture = render((host) => {
        withRightControls(host);
        host.resizeStrategy.set('grow-table');
      });

      dragHandle(fixture, 3, 20);

      expect(
        fixture.componentInstance.onColumnWidthsChange,
      ).toHaveBeenLastCalledWith({ [TOGGLEABLE]: 100 });

      dragHandle(fixture, 5, -50);

      expect(
        fixture.componentInstance.onColumnWidthsChange,
      ).toHaveBeenLastCalledWith({ [ACTIONS]: 150, [TOGGLEABLE]: 100 });
    });

    it('should take controlled widths for the control columns, within their limits', () => {
      const fixture = render((host) => {
        withRightControls(host);
        host.columnWidths.set({
          [ACTIONS]: 300,
          [COLLECTABLE]: 20,
          [TOGGLEABLE]: 110,
        });
      });

      expect(getColWidths(fixture).slice(3)).toEqual([
        '110px',
        '90px',
        '300px',
      ]);
    });
  });

  describe('columnWidthsChange', () => {
    it('should emit resized widths keyed by column key on pointerup', () => {
      const fixture = render();
      const host = fixture.componentInstance;

      dragHandle(fixture, 0, 50);

      expect(host.onColumnWidthsChange).toHaveBeenCalledTimes(1);
      expect(host.onColumnWidthsChange).toHaveBeenCalledWith({
        address: 350,
        age: 100,
        name: 210,
      });
    });

    it('should not emit while dragging, only on pointerup', () => {
      const fixture = render();
      const host = fixture.componentInstance;
      const handle = getHostEl(fixture).querySelector(
        '.mzn-table__resize-handle',
      )!;

      firePointer(handle, 'pointerdown', 0);
      firePointer(document, 'pointermove', 30);
      fixture.detectChanges();

      expect(host.onColumnWidthsChange).not.toHaveBeenCalled();
      expect(getColWidths(fixture)).toEqual(['190px', '100px', '370px']);

      firePointer(document, 'pointerup', 30);

      expect(host.onColumnWidthsChange).toHaveBeenCalledTimes(1);
    });

    it('should emit the widths of earlier drags merged with the latest one', () => {
      const fixture = render();
      const host = fixture.componentInstance;

      dragHandle(fixture, 0, 50);
      dragHandle(fixture, 1, -20);

      expect(host.onColumnWidthsChange).toHaveBeenCalledTimes(2);
      expect(host.onColumnWidthsChange).toHaveBeenLastCalledWith({
        address: 370,
        age: 80,
        name: 210,
      });
      expect(getColWidths(fixture)).toEqual(['210px', '80px', '370px']);
    });

    it('should resize the right column when pinnable adds a handle column', () => {
      const fixture = render((host) =>
        host.pinnable.set({ enabled: true, pinnedRowKeys: [] }),
      );

      dragHandle(fixture, 0, 50);

      expect(
        fixture.componentInstance.onColumnWidthsChange,
      ).toHaveBeenCalledWith({ address: 350, age: 100, name: 210 });
    });

    it('should not emit when a drag returns to its start position', () => {
      const fixture = render();
      const host = fixture.componentInstance;
      const handle = getHostEl(fixture).querySelector(
        '.mzn-table__resize-handle',
      )!;

      firePointer(handle, 'pointerdown', 0);
      firePointer(document, 'pointermove', 40);
      firePointer(document, 'pointermove', 0);
      firePointer(document, 'pointerup', 0);
      fixture.detectChanges();

      expect(host.onColumnWidthsChange).not.toHaveBeenCalled();
      expect(getColWidths(fixture)).toEqual(['160px', '100px', '400px']);
    });

    it('should not emit when the drag is a plain click on the handle', () => {
      const fixture = render();
      const handle = getHostEl(fixture).querySelector(
        '.mzn-table__resize-handle',
      )!;

      firePointer(handle, 'pointerdown', 0);
      firePointer(document, 'pointerup', 0);

      expect(
        fixture.componentInstance.onColumnWidthsChange,
      ).not.toHaveBeenCalled();
    });

    it('should detach drag listeners and not emit when destroyed mid-drag', () => {
      const fixture = render();
      const host = fixture.componentInstance;
      const handle = getHostEl(fixture).querySelector(
        '.mzn-table__resize-handle',
      )!;
      const addSpy = jest.spyOn(document, 'addEventListener');
      const removeSpy = jest.spyOn(document, 'removeEventListener');
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      try {
        firePointer(handle, 'pointerdown', 0);
        firePointer(document, 'pointermove', 40);

        const dragListeners = addSpy.mock.calls.filter(([type]) =>
          ['pointermove', 'pointerup'].includes(type),
        );

        expect(dragListeners).toHaveLength(2);

        host.mounted.set(false);
        fixture.detectChanges();

        // Detached on destroy, before any pointerup arrives
        dragListeners.forEach(([type, listener]) => {
          expect(removeSpy).toHaveBeenCalledWith(type, listener);
        });

        firePointer(document, 'pointerup', 40);

        expect(host.onColumnWidthsChange).not.toHaveBeenCalled();
        expect(warnSpy).not.toHaveBeenCalled();
      } finally {
        addSpy.mockRestore();
        removeSpy.mockRestore();
        warnSpy.mockRestore();
      }
    });
  });

  describe('controlled columnWidths', () => {
    it('should render widths from columnWidths over column.width', () => {
      const fixture = render((host) => host.columnWidths.set({ name: 240 }));

      expect(getColWidths(fixture)).toEqual(['240px', '100px', '400px']);
    });

    it('should reset to column.width when columnWidths becomes {}', () => {
      const fixture = render((host) =>
        host.columnWidths.set({ address: 350, name: 210 }),
      );

      expect(getColWidths(fixture)).toEqual(['210px', '100px', '350px']);

      fixture.componentInstance.columnWidths.set({});
      fixture.detectChanges();

      expect(getColWidths(fixture)).toEqual(['160px', '100px', '400px']);
    });

    it('should show live drag widths, then snap back if the parent ignores the change', () => {
      const fixture = render((host) => host.columnWidths.set({}));
      const host = fixture.componentInstance;
      const handle = getHostEl(fixture).querySelector(
        '.mzn-table__resize-handle',
      )!;

      firePointer(handle, 'pointerdown', 0);
      firePointer(document, 'pointermove', 50);
      fixture.detectChanges();

      expect(getColWidths(fixture)).toEqual(['210px', '100px', '350px']);

      firePointer(document, 'pointerup', 50);
      fixture.detectChanges();

      expect(host.onColumnWidthsChange).toHaveBeenCalledWith({
        address: 350,
        age: 100,
        name: 210,
      });
      expect(getColWidths(fixture)).toEqual(['160px', '100px', '400px']);
    });

    it('should keep the drag widths when the parent writes them back', () => {
      const fixture = render((host) => {
        host.columnWidths.set({});
        host.onColumnWidthsChange.mockImplementation((widths) =>
          host.columnWidths.set(widths),
        );
      });

      dragHandle(fixture, 0, 50);

      expect(getColWidths(fixture)).toEqual(['210px', '100px', '350px']);
    });

    it('should start a drag from the controlled widths', () => {
      const fixture = render((host) =>
        host.columnWidths.set({ address: 350, name: 210 }),
      );

      dragHandle(fixture, 1, -20);

      expect(
        fixture.componentInstance.onColumnWidthsChange,
      ).toHaveBeenCalledWith({ address: 370, age: 80, name: 210 });
    });

    it('should clamp columnWidths to minWidth/maxWidth and ignore invalid values', () => {
      const fixture = render((host) =>
        host.columnWidths.set({ address: Number.NaN, age: -5, name: 10 }),
      );

      expect(getColWidths(fixture)).toEqual(['80px', '100px', '400px']);
    });
  });
});
