import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { OverlayScrollbars, type PartialOptions } from 'overlayscrollbars';
import { MznTable } from './table.component';
import type {
  TableActions,
  TableBulkActions,
  TableColumn,
  TableDataSource,
  TableEmptyProps,
  TableExpandable,
  TableRowSelection,
  TableSize,
} from './table-types';

@Component({
  standalone: true,
  imports: [MznTable],
  template: `
    <div
      mznTable
      [columns]="columns()"
      [dataSource]="dataSource()"
      [emptyProps]="emptyProps()"
      [expandable]="expandable()"
      [loading]="loading()"
      [rowSelection]="rowSelection()"
      [size]="size()"
      [sticky]="sticky()"
      [zebraStriping]="zebraStriping()"
    ></div>
  `,
})
class TestHostComponent {
  readonly columns = signal<readonly TableColumn[]>([
    { key: 'name', title: 'Name', dataIndex: 'name' },
    { key: 'age', title: 'Age', dataIndex: 'age' },
  ]);

  readonly dataSource = signal<readonly TableDataSource[]>([
    { key: '1', name: 'Alice', age: 30 },
    { key: '2', name: 'Bob', age: 25 },
    { key: '3', name: 'Charlie', age: 35 },
  ]);

  readonly emptyProps = signal<TableEmptyProps | undefined>(undefined);
  readonly expandable = signal<TableExpandable | undefined>(undefined);
  readonly loading = signal(false);
  readonly rowSelection = signal<TableRowSelection | undefined>(undefined);
  readonly size = signal<TableSize>('main');
  readonly sticky = signal(false);
  readonly zebraStriping = signal(false);

  readonly onExpandedRowsChange = jest.fn();
  readonly onSelectionChange = jest.fn((keys: readonly string[]) =>
    this.select(keys),
  );

  /** Turns on checkbox selection with the given keys, updated by the table. */
  select(selectedRowKeys: readonly string[] = []): void {
    this.rowSelection.set({
      mode: 'checkbox',
      onChange: this.onSelectionChange,
      selectedRowKeys,
    });
  }
}

function createFixture(): {
  fixture: ComponentFixture<TestHostComponent>;
  host: TestHostComponent;
  el: HTMLElement;
} {
  const fixture = TestBed.createComponent(TestHostComponent);

  fixture.detectChanges();

  return {
    fixture,
    host: fixture.componentInstance,
    el: fixture.nativeElement as HTMLElement,
  };
}

describe('MznTable', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  it('should create with host class', () => {
    const { el } = createFixture();
    const table = el.querySelector('[mznTable]')!;

    expect(table.classList.contains('mzn-table-host')).toBe(true);
  });

  it('should render header cells from columns', () => {
    const { el } = createFixture();
    const headers = el.querySelectorAll('.mzn-table__header__cell');

    expect(headers).toHaveLength(2);
    expect(headers[0]!.textContent).toContain('Name');
    expect(headers[1]!.textContent).toContain('Age');
  });

  it('should expose row position, selection and focus on body rows', () => {
    const { fixture, host, el } = createFixture();

    host.select(['2']);
    fixture.detectChanges();

    const rows = Array.from(
      el.querySelectorAll<HTMLTableRowElement>('.mzn-table__body__row'),
    );

    expect(
      rows.map((row) => ({
        ariaRowIndex: row.getAttribute('aria-rowindex'),
        ariaSelected: row.getAttribute('aria-selected'),
        dataIndex: row.getAttribute('data-index'),
        dataRowKey: row.getAttribute('data-row-key'),
        tabIndex: row.getAttribute('tabindex'),
      })),
    ).toEqual([
      {
        ariaRowIndex: '1',
        ariaSelected: 'false',
        dataIndex: '0',
        dataRowKey: '1',
        tabIndex: '0',
      },
      {
        ariaRowIndex: '2',
        ariaSelected: 'true',
        dataIndex: '1',
        dataRowKey: '2',
        tabIndex: '0',
      },
      {
        ariaRowIndex: '3',
        ariaSelected: 'false',
        dataIndex: '2',
        dataRowKey: '3',
        tabIndex: '0',
      },
    ]);
  });

  it('should not let loading placeholders collide with record keys', () => {
    const { fixture, host, el } = createFixture();

    host.select(['0', '1']);
    host.loading.set(true);
    fixture.detectChanges();

    const rows = Array.from(
      el.querySelectorAll<HTMLTableRowElement>('.mzn-table__body__row'),
    );

    expect(rows.length).toBeGreaterThan(0);
    rows.forEach((row, index) => {
      expect(row.getAttribute('data-row-key')).toBe(`skeleton-${index}`);
      expect(row.getAttribute('aria-selected')).toBe('false');
      expect(row.classList).not.toContain('mzn-table__body__row--selected');
    });
  });

  it('should mark expanded rows with the parent row key', () => {
    const { fixture, host, el } = createFixture();

    host.expandable.set({});
    fixture.detectChanges();

    (el.querySelector('tbody .mzn-table__expand-icon') as HTMLElement).click();
    fixture.detectChanges();

    const expanded = el.querySelector('.mzn-table__expanded-row');

    expect(expanded?.getAttribute('data-row-key')).toBe('1-expanded');
  });

  it('should announce the sort order on header cells', () => {
    const { fixture, host, el } = createFixture();

    host.columns.set([
      { key: 'name', title: 'Name', dataIndex: 'name', sortOrder: 'ascend' },
      { key: 'age', title: 'Age', dataIndex: 'age', sortOrder: 'descend' },
      { key: 'city', title: 'City', dataIndex: 'city' },
    ]);
    fixture.detectChanges();

    const headers = Array.from(el.querySelectorAll('thead th'));

    expect(headers.map((th) => th.getAttribute('aria-sort'))).toEqual([
      'ascending',
      'descending',
      null,
    ]);
  });

  it('should render body rows from dataSource', () => {
    const { el } = createFixture();
    const rows = el.querySelectorAll('.mzn-table__body__row');

    expect(rows).toHaveLength(3);
  });

  it('should show an Empty of the table size when there is no data', () => {
    const { fixture, host, el } = createFixture();

    host.dataSource.set([]);
    fixture.detectChanges();

    const empty = el.querySelector('.mzn-table__empty .mzn-empty')!;

    expect(empty.classList).toContain('mzn-empty--main');
    expect(el.querySelector('.mzn-table__empty')!.textContent!.trim()).toBe('');

    host.size.set('sub');
    fixture.detectChanges();

    expect(empty.classList).toContain('mzn-empty--sub');
  });

  it('should render selection checkboxes when rowSelection enabled', () => {
    const { fixture, host, el } = createFixture();

    host.select();
    fixture.detectChanges();

    const checkboxes = el.querySelectorAll('.mzn-table__selection-checkbox');

    // 1 header + 3 rows = 4
    expect(checkboxes).toHaveLength(4);
  });

  it('should toggle row selection', () => {
    const { fixture, host, el } = createFixture();

    host.select();
    fixture.detectChanges();

    const rowCheckboxes = el.querySelectorAll(
      'tbody .mzn-table__selection-checkbox input',
    );

    (rowCheckboxes[0] as HTMLInputElement).click();
    fixture.detectChanges();

    expect(host.onSelectionChange).toHaveBeenCalledWith(
      ['1'],
      host.dataSource()[0],
      [host.dataSource()[0]],
    );

    const selectedRows = el.querySelectorAll('.mzn-table__body__row--selected');

    expect(selectedRows).toHaveLength(1);
  });

  it('should select/deselect all', () => {
    const { fixture, host, el } = createFixture();

    host.select();
    fixture.detectChanges();

    const headerCheckbox = el.querySelector(
      'thead .mzn-table__selection-checkbox input',
    ) as HTMLInputElement;

    // Select all
    headerCheckbox.click();
    fixture.detectChanges();

    expect(host.onSelectionChange).toHaveBeenCalledWith(
      ['1', '2', '3'],
      null,
      host.dataSource(),
    );

    // Deselect all
    headerCheckbox.click();
    fixture.detectChanges();

    expect(host.onSelectionChange).toHaveBeenLastCalledWith([], null, []);
  });

  it('should render sort icons when sortOrder defined', () => {
    const { fixture, host, el } = createFixture();

    host.columns.set([
      {
        key: 'name',
        title: 'Name',
        dataIndex: 'name',
        sortOrder: null,
        onSort: (): void => {},
      },
      { key: 'age', title: 'Age', dataIndex: 'age' },
    ]);
    fixture.detectChanges();

    const sortIcons = el.querySelectorAll('.mzn-table__sort-icons');

    expect(sortIcons).toHaveLength(1);
  });

  it('should call onSort of the column on sort click', () => {
    const { fixture, host, el } = createFixture();
    const onSort = jest.fn();

    host.columns.set([
      {
        key: 'name',
        title: 'Name',
        dataIndex: 'name',
        sortOrder: null,
        onSort,
      },
    ]);
    fixture.detectChanges();

    el.querySelector<HTMLElement>('.mzn-table__sort-icons')!.click();

    expect(onSort).toHaveBeenCalledWith('name', 'ascend');
  });

  it('should render expand cells when expandable', () => {
    const { fixture, host, el } = createFixture();

    host.expandable.set({});
    fixture.detectChanges();

    const expandCells = el.querySelectorAll('.mzn-table__expand-cell');

    // 1 header + 3 rows = 4
    expect(expandCells).toHaveLength(4);
  });

  it('should toggle row expansion', () => {
    const { fixture, host, el } = createFixture();

    host.expandable.set({ onExpandedRowsChange: host.onExpandedRowsChange });
    fixture.detectChanges();

    const expandIcons = el.querySelectorAll('tbody .mzn-table__expand-icon');

    (expandIcons[0] as HTMLElement).click();
    fixture.detectChanges();

    expect(host.onExpandedRowsChange).toHaveBeenCalledWith(['1']);

    const expandedRows = el.querySelectorAll('.mzn-table__expanded-row');

    expect(expandedRows).toHaveLength(1);
  });

  it('should leave the expanded rows to a controlled expandedRowKeys', () => {
    const { fixture, host, el } = createFixture();
    const expandedKeys = (): (string | null)[] =>
      Array.from(el.querySelectorAll('.mzn-table__expanded-row'), (row) =>
        row.getAttribute('data-row-key'),
      );

    host.expandable.set({
      expandedRowKeys: ['2'],
      onExpandedRowsChange: host.onExpandedRowsChange,
    });
    fixture.detectChanges();

    expect(expandedKeys()).toEqual(['2-expanded']);

    el.querySelector<HTMLElement>('tbody .mzn-table__expand-icon')!.click();
    fixture.detectChanges();

    expect(host.onExpandedRowsChange).toHaveBeenCalledWith(['2', '1']);
    expect(expandedKeys()).toEqual(['2-expanded']);

    host.expandable.set({ expandedRowKeys: [] });
    fixture.detectChanges();

    expect(expandedKeys()).toEqual([]);
  });

  it('should apply zebra striping', () => {
    const { fixture, host, el } = createFixture();

    host.zebraStriping.set(true);
    fixture.detectChanges();

    const zebraRows = el.querySelectorAll('.mzn-table__body__row--zebra');

    // Odd-indexed rows (index 1) get zebra class
    expect(zebraRows).toHaveLength(1);
  });

  it('should apply size classes', () => {
    const { fixture, host, el } = createFixture();

    expect(el.querySelector('.mzn-table--main')).toBeTruthy();

    host.size.set('sub');
    fixture.detectChanges();

    expect(el.querySelector('.mzn-table--sub')).toBeTruthy();
    expect(el.querySelector('.mzn-table--main')).toBeFalsy();
  });

  it('should apply sticky class', () => {
    const { fixture, host, el } = createFixture();

    host.sticky.set(true);
    fixture.detectChanges();

    expect(el.querySelector('.mzn-table--sticky')).toBeTruthy();
  });

  it('should hand every field of emptyProps to the Empty', () => {
    const { fixture, host, el } = createFixture();
    const onClick = jest.fn();

    host.dataSource.set([]);
    host.emptyProps.set({
      actions: { children: 'Reload', onClick },
      description: 'Try again later',
      height: 200,
      size: 'sub',
      title: 'Nothing here',
      type: 'result',
    });
    fixture.detectChanges();

    const cell = el.querySelector<HTMLElement>('.mzn-table__empty')!;

    expect(cell.style.height).toBe('200px');
    expect(cell.textContent).toContain('Nothing here');
    expect(cell.textContent).toContain('Try again later');
    expect(cell.querySelector('.mzn-empty--sub')).not.toBeNull();

    cell.querySelector('button')!.click();

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

/**
 * MznTable is an attribute directive (`[mznTable]`), so this host wires it onto
 * a host element rather than using an element selector, which lets the row
 * actions actually render.
 */
@Component({
  standalone: true,
  imports: [MznTable],
  template: `
    <div
      mznTable
      [actions]="actions()"
      [columns]="columns()"
      [dataSource]="dataSource()"
    ></div>
  `,
})
class RowActionsHostComponent {
  readonly columns = signal<readonly TableColumn[]>([
    { key: 'name', title: 'Name', dataIndex: 'name' },
  ]);

  readonly dataSource = signal<readonly TableDataSource[]>([
    { id: '1', name: 'Alice' },
  ]);

  readonly actions = signal<TableActions>({
    render: () => [
      {
        key: 'more',
        type: 'dropdown' as const,
        label: 'More actions',
        onSelect: (): void => undefined,
        options: [{ id: 'copy', name: 'Copy' }],
      },
    ],
  });
}

describe('MznTable row action accessibility', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [RowActionsHostComponent] });
  });

  it('should name the icon-only dropdown trigger with its label', () => {
    const fixture = TestBed.createComponent(RowActionsHostComponent);
    fixture.detectChanges();

    const trigger = (fixture.nativeElement as HTMLElement).querySelector(
      '.mzn-table__cell__actions button',
    );

    // The trigger renders only an icon, so without aria-label it has no
    // accessible name at all.
    expect(trigger?.getAttribute('aria-label')).toBe('More actions');
  });

  function openRowActionListbox(
    fixture: ComponentFixture<RowActionsHostComponent>,
  ): Element | null {
    fixture.detectChanges();

    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.mzn-table__cell__actions button')
      ?.click();
    fixture.detectChanges();

    return document.querySelector('[role="listbox"]');
  }

  it('should name the opened listbox after the action label by default', () => {
    const fixture = TestBed.createComponent(RowActionsHostComponent);

    expect(openRowActionListbox(fixture)?.getAttribute('aria-label')).toBe(
      'More actions',
    );
  });

  it('should prefer listboxLabel over the action label for the listbox', () => {
    const fixture = TestBed.createComponent(RowActionsHostComponent);

    fixture.componentInstance.actions.set({
      render: () => [
        {
          key: 'more',
          type: 'dropdown' as const,
          label: 'More actions',
          listboxLabel: 'Row actions menu',
          onSelect: (): void => undefined,
          options: [{ id: 'copy', name: 'Copy' }],
        },
      ],
    });

    expect(openRowActionListbox(fixture)?.getAttribute('aria-label')).toBe(
      'Row actions menu',
    );
  });
});

@Component({
  standalone: true,
  imports: [MznTable],
  template: `
    <div
      mznTable
      [columns]="columns"
      [dataSource]="dataSource"
      [nested]="nested()"
      [reserveScrollbarSpace]="reserveScrollbarSpace()"
      [scrollbarOptions]="scrollbarOptions()"
    ></div>
  `,
})
class ScrollContainmentHostComponent {
  readonly columns: readonly TableColumn[] = [
    { key: 'name', title: 'Name', dataIndex: 'name' },
  ];

  readonly dataSource: readonly TableDataSource[] = [
    { key: '1', name: 'Alice' },
  ];

  readonly nested = signal(false);
  readonly reserveScrollbarSpace = signal(false);
  readonly scrollbarOptions = signal<PartialOptions | undefined>(undefined);
}

describe('MznTable scroll containment', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ScrollContainmentHostComponent],
    });
  });

  async function render(
    setup: (host: ScrollContainmentHostComponent) => void = () => {},
  ): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(ScrollContainmentHostComponent);

    setup(fixture.componentInstance);
    fixture.detectChanges();
    await fixture.whenStable();

    return fixture.nativeElement.querySelector('[mznTable]');
  }

  function getScrollbarOptions(
    host: HTMLElement,
  ): ReturnType<OverlayScrollbars['options']> {
    const scrollHost = host.querySelector<HTMLElement>('.mzn-scrollbar');
    const instance = scrollHost ? OverlayScrollbars(scrollHost) : undefined;

    if (!instance) throw new Error('OverlayScrollbars was not initialised');

    return instance.options();
  }

  it('should keep the Scrollbar defaults when scrollbarOptions is not provided', async () => {
    const options = getScrollbarOptions(await render());

    expect(options.overflow).toEqual({ x: 'scroll', y: 'scroll' });
    expect(options.scrollbars.autoHide).toBe('scroll');
  });

  it('should forward scrollbarOptions to the inner Scrollbar', async () => {
    const options = getScrollbarOptions(
      await render((host) =>
        host.scrollbarOptions.set({
          overflow: { x: 'visible', y: 'visible' },
          scrollbars: { autoHide: 'never' },
        }),
      ),
    );

    expect(options.overflow).toEqual({ x: 'visible', y: 'visible' });
    expect(options.scrollbars.autoHide).toBe('never');
  });

  it('should not mark the scroll area for scrollbar space by default', async () => {
    const host = await render();

    expect(
      host.querySelector('.mzn-table-scroll-area--reserve-scrollbar'),
    ).toBeNull();
  });

  it('should mark the scroll area when reserveScrollbarSpace is enabled', async () => {
    const host = await render((instance) =>
      instance.reserveScrollbarSpace.set(true),
    );

    expect(
      host
        .querySelector('.mzn-table-scroll-area')
        ?.classList.contains('mzn-table-scroll-area--reserve-scrollbar'),
    ).toBe(true);
  });

  it('should ignore reserveScrollbarSpace for nested tables', async () => {
    const host = await render((instance) => {
      instance.nested.set(true);
      instance.reserveScrollbarSpace.set(true);
    });

    expect(
      host.querySelector('.mzn-table-scroll-area--reserve-scrollbar'),
    ).toBeNull();
  });

  it('should contain the scroll area and render a hidden sizer', async () => {
    const host = await render();
    const sizer = host.querySelector('.mzn-table__intrinsic-sizer');

    expect(
      host.querySelector('.mzn-scrollbar.mzn-table-scroll-area'),
    ).not.toBeNull();
    expect(sizer?.tagName.toLowerCase()).toBe('svg');
    expect(sizer?.getAttribute('aria-hidden')).toBe('true');
    expect(sizer?.getAttribute('focusable')).toBe('false');
  });

  it('should skip containment and the sizer for nested tables', async () => {
    const host = await render((h) => h.nested.set(true));

    expect(host.querySelector('.mzn-table-scroll-area')).toBeNull();
    expect(host.querySelector('.mzn-table__intrinsic-sizer')).toBeNull();
  });

  it('should expose the measured table width as a CSS variable', async () => {
    const OriginalResizeObserver = globalThis.ResizeObserver;
    const callbacks: ResizeObserverCallback[] = [];

    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        callbacks.push(callback);
      }

      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    } as unknown as typeof ResizeObserver;

    try {
      const host = await render();
      const table = host.querySelector('table') as HTMLTableElement;

      Object.defineProperty(table, 'scrollWidth', { value: 1180 });
      callbacks.forEach((callback) => callback([], {} as ResizeObserver));

      expect(host.style.getPropertyValue('--mzn-table-intrinsic-width')).toBe(
        '1180px',
      );
    } finally {
      globalThis.ResizeObserver = OriginalResizeObserver;
    }
  });
});

@Component({
  standalone: true,
  imports: [MznTable],
  template: `
    <div
      mznTable
      [columns]="columns"
      [dataSource]="dataSource"
      [rowSelection]="rowSelection()"
    ></div>
  `,
})
class BulkActionsHostComponent {
  readonly columns: readonly TableColumn[] = [
    { key: 'name', title: 'Name', dataIndex: 'name' },
  ];

  readonly dataSource: readonly TableDataSource[] = [
    { key: '1', name: 'Alice' },
  ];

  readonly bulkActions = signal<TableBulkActions>({});

  readonly rowSelection = (): TableRowSelection => ({
    bulkActions: this.bulkActions(),
    mode: 'checkbox',
    onChange: jest.fn(),
    selectedRowKeys: ['1'],
  });
}

describe('MznTable bulk actions separators', () => {
  const separatorSelector = '.mzn-table__bulk-actions__separator';
  const overflowAction = {
    label: 'More',
    onSelect: jest.fn(),
    options: [{ id: 'archive', name: 'Archive' }],
  };

  function renderBulkActions(bulkActions: TableBulkActions): HTMLElement {
    const fixture = TestBed.createComponent(BulkActionsHostComponent);

    fixture.componentInstance.bulkActions.set(bulkActions);
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [BulkActionsHostComponent] });
  });

  it('should render destructive action without separator when mainActions is omitted', () => {
    const el = renderBulkActions({
      destructiveAction: { label: 'Remove', onClick: jest.fn() },
    });

    expect(el.textContent).toContain('Remove');
    expect(el.querySelectorAll(separatorSelector)).toHaveLength(0);
  });

  it('should name the opened overflow listbox after the action label', () => {
    const fixture = TestBed.createComponent(BulkActionsHostComponent);

    fixture.componentInstance.bulkActions.set({ overflowAction });
    fixture.detectChanges();

    Array.from(
      (
        fixture.nativeElement as HTMLElement
      ).querySelectorAll<HTMLButtonElement>('.mzn-table__bulk-actions button'),
    )
      .find((button) => button.textContent?.trim() === 'More')
      ?.click();
    fixture.detectChanges();

    expect(
      document.querySelector('[role="listbox"]')?.getAttribute('aria-label'),
    ).toBe('More');
  });

  it('should not render separator when only overflow action is provided', () => {
    const el = renderBulkActions({ mainActions: [], overflowAction });

    expect(el.querySelectorAll(separatorSelector)).toHaveLength(0);
  });

  it('should render one separator between destructive and overflow actions without main actions', () => {
    const el = renderBulkActions({
      destructiveAction: { label: 'Remove', onClick: jest.fn() },
      overflowAction,
    });

    expect(el.querySelectorAll(separatorSelector)).toHaveLength(1);
  });

  it('should render two separators when all action groups are provided', () => {
    const el = renderBulkActions({
      destructiveAction: { label: 'Remove', onClick: jest.fn() },
      mainActions: [{ label: 'Edit', onClick: jest.fn() }],
      overflowAction,
    });

    expect(el.querySelectorAll(separatorSelector)).toHaveLength(2);
  });
});

@Component({
  standalone: true,
  imports: [MznTable],
  template: `
    <div
      mznTable
      [columns]="columns"
      [dataSource]="dataSource"
      [rowSelection]="rowSelection()"
    ></div>
  `,
})
class RadioSelectionHostComponent {
  readonly columns: readonly TableColumn[] = [
    { key: 'name', title: 'Name', dataIndex: 'name' },
  ];

  readonly dataSource: readonly TableDataSource[] = [
    { key: '1', name: 'Alice' },
    { key: '2', name: 'Bob' },
    { key: '3', name: 'Carol' },
  ];

  readonly selectedRowKey = signal<string | undefined>(undefined);

  readonly rowSelection = (): TableRowSelection => ({
    mode: 'radio',
    onChange: (key) => this.selectedRowKey.set(key),
    selectedRowKey: this.selectedRowKey(),
  });
}

// React's TableSelectionCell renders a bare Radio (no name); selection stays
// single because the table drives every radio's checked state.
describe('MznTable radio selection (as React)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [RadioSelectionHostComponent] });
  });

  const radios = (el: HTMLElement): HTMLInputElement[] =>
    Array.from(el.querySelectorAll<HTMLInputElement>('input[type="radio"]'));

  it('should render the row radios without a name', () => {
    const fixture = TestBed.createComponent(RadioSelectionHostComponent);

    fixture.detectChanges();

    expect(radios(fixture.nativeElement)).toHaveLength(3);
    radios(fixture.nativeElement).forEach((radio) => {
      expect(radio.hasAttribute('name')).toBe(false);
    });
  });

  it('should keep a single row selected', async () => {
    const fixture = TestBed.createComponent(RadioSelectionHostComponent);

    fixture.autoDetectChanges();
    await fixture.whenStable();

    radios(fixture.nativeElement)[0].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.selectedRowKey()).toBe('1');
    expect(radios(fixture.nativeElement).map((r) => r.checked)).toEqual([
      true,
      false,
      false,
    ]);

    radios(fixture.nativeElement)[1].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.selectedRowKey()).toBe('2');
    expect(radios(fixture.nativeElement).map((r) => r.checked)).toEqual([
      false,
      true,
      false,
    ]);

    radios(fixture.nativeElement)[2].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.selectedRowKey()).toBe('3');
    expect(radios(fixture.nativeElement).map((r) => r.checked)).toEqual([
      false,
      false,
      true,
    ]);
  });
});

@Component({
  standalone: true,
  imports: [MznTable],
  template: `
    <div
      mznTable
      [actions]="actions()"
      [columns]="columns"
      [dataSource]="dataSource"
      [expandable]="expandable"
      [loading]="loading()"
      [pagination]="pagination"
      [rowSelection]="rowSelection"
    ></div>
  `,
})
class TestReactShapeComponent {
  readonly actions = signal<TableActions>({
    render: () => [{ key: 'edit', label: 'Edit' }],
  });
  readonly columns: readonly TableColumn[] = [
    { key: 'name', title: 'Name', dataIndex: 'name' },
  ];
  readonly dataSource: readonly TableDataSource[] = [
    { key: '1', name: 'All', sub: { picked: 2, total: 2 } },
    { key: '2', name: 'Some', sub: { picked: 1, total: 2 } },
    { key: '3', name: 'By key' },
  ];
  readonly expandable = { fixed: true };
  readonly getCheckboxProps = jest.fn((record: TableDataSource) => {
    const sub = record['sub'] as { picked: number; total: number } | undefined;

    return sub
      ? {
          indeterminate: sub.picked < sub.total,
          selected: sub.picked === sub.total,
        }
      : {};
  });
  readonly loading = signal(false);
  readonly pagination = { current: 1, total: 3 };
  readonly rowSelection: TableRowSelection = {
    fixed: true,
    getCheckboxProps: this.getCheckboxProps,
    mode: 'checkbox',
    onChange: jest.fn(),
    selectedRowKeys: ['2', '3'],
  };
}

describe('MznTable structure (as React)', () => {
  const setup = (
    loading = false,
  ): ComponentFixture<TestReactShapeComponent> => {
    const fixture = TestBed.createComponent(TestReactShapeComponent);

    fixture.componentInstance.loading.set(loading);
    fixture.detectChanges();

    return fixture;
  };

  it('should not give the fixed selection and expand headers the class of a fixed column header', () => {
    const root = setup().nativeElement as HTMLElement;

    ['selection', 'expand'].forEach((name) => {
      const header = root.querySelector(`thead .mzn-table__${name}-cell`)!;

      expect(header.classList).toContain('mzn-table__cell--fixed');
      expect(header.classList).not.toContain('mzn-table__header__cell--fixed');
    });
  });

  it('should tell that the select-all checkbox is enabled', () => {
    const root = setup().nativeElement as HTMLElement;

    expect(
      root.querySelector('thead input')!.getAttribute('aria-disabled'),
    ).toBe('false');
  });

  it('should render the pagination as a direct child and measure it', () => {
    const root = setup().nativeElement as HTMLElement;
    const host = root.querySelector('[mznTable]') as HTMLElement;
    const pagination = host.querySelector('nav')!;

    expect(pagination.parentElement).toBe(host);
    expect(host.style.getPropertyValue('--mzn-table-pagination-height')).toBe(
      '0px',
    );
  });

  it('should let getCheckboxProps override the state of a row', async () => {
    const fixture = setup();

    await fixture.whenStable();
    fixture.detectChanges();

    const rows = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr'),
    );
    const inputs = rows.map((row) => row.querySelector('input')!);

    expect(inputs.map((input) => input.checked)).toEqual([true, false, true]);
    expect(inputs.map((input) => input.indeterminate)).toEqual([
      false,
      true,
      false,
    ]);
    expect(rows.map((row) => row.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'true',
    ]);
    expect(
      rows.map((row) =>
        row.classList.contains('mzn-table__body__row--selected'),
      ),
    ).toEqual([true, false, true]);
  });

  it('should show a skeleton for select-all and empty actions cells while loading', () => {
    const fixture = setup(true);
    const root = fixture.nativeElement as HTMLElement;
    const selectAll = root.querySelector('thead .mzn-table__selection-cell')!;

    expect(selectAll.querySelector('.mzn-skeleton')).not.toBeNull();
    expect(selectAll.querySelector('input')).toBeNull();
    expect(
      root.querySelector('tbody tr')!.lastElementChild!.childElementCount,
    ).toBe(0);

    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();

    expect(selectAll.querySelector('.mzn-skeleton')).toBeNull();
    expect(selectAll.querySelector('input')).not.toBeNull();
    expect(
      root.querySelector('tbody tr')!.lastElementChild!.textContent,
    ).toContain('Edit');
  });

  it('should share the free width with an actions column that has no width', () => {
    const fixture = setup();
    const table = fixture.debugElement.query(By.directive(MznTable));
    const widths = (): string[] =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll('col'),
        (col) => col.style.width,
      );

    table.componentInstance.containerWidth.set(880);
    fixture.detectChanges();

    // Expand and selection take 40px each; the two flexible columns split 800px.
    expect(widths()).toEqual(['40px', '40px', '400px', '400px']);

    fixture.componentInstance.actions.set({ render: () => [], width: 120 });
    fixture.detectChanges();

    expect(widths()).toEqual(['40px', '40px', '680px', '120px']);
  });

  it('should not call getCheckboxProps for the rows shown while loading', () => {
    const fixture = setup(true);

    expect(
      fixture.nativeElement.querySelectorAll('tbody tr').length,
    ).toBeGreaterThan(0);
    expect(fixture.componentInstance.getCheckboxProps).not.toHaveBeenCalled();
  });
});
