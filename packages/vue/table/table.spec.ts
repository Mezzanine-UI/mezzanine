import { flushPromises, mount } from '@vue/test-utils';
import { OverlayScrollbars } from 'overlayscrollbars';
import { h } from 'vue';
import { tableClasses as classes } from '@mezzanine-ui/core/table';
import type {
  TableBulkActions,
  TableRowSelectionCheckbox,
} from '@mezzanine-ui/core/table';
import { tooltipClasses } from '@mezzanine-ui/core/tooltip';
import MznTable from './table.vue';
import type { TableCollectable, TableColumn, TableProps } from './table.types';

interface Row extends Record<string, unknown> {
  age: number;
  key: string;
  name: string;
  subData?: Row[];
}

const rows: Row[] = [
  { age: 32, key: '1', name: 'John' },
  { age: 42, key: '2', name: 'Jim' },
  { age: 21, key: '3', name: 'Joe' },
];

const columns: TableColumn<Row>[] = [
  { dataIndex: 'name', key: 'name', title: 'Name' },
  { dataIndex: 'age', key: 'age', title: 'Age' },
];

const render = (props: Partial<TableProps<Row>> = {}) =>
  mount(MznTable, {
    attachTo: document.body,
    props: { columns, dataSource: rows, ...props } as never,
  });

const bodyRows = (wrapper: ReturnType<typeof render>) =>
  wrapper.findAll(`tbody.${classes.body} tr`);

describe('<MznTable />', () => {
  describe('prop: scrollbarOptions', () => {
    const getScrollbarOptions = (wrapper: ReturnType<typeof render>) => {
      const scrollHost = (wrapper.element as HTMLElement).querySelector(
        '.mzn-scrollbar',
      ) as HTMLElement | null;
      const instance = scrollHost ? OverlayScrollbars(scrollHost) : undefined;

      if (!instance) throw new Error('OverlayScrollbars was not initialised');

      return instance.options();
    };

    it('should keep the Scrollbar defaults when not provided', () => {
      const options = getScrollbarOptions(render());

      expect(options.overflow).toEqual({ x: 'scroll', y: 'scroll' });
      expect(options.scrollbars.autoHide).toBe('scroll');
    });

    it('should forward scrollbarOptions to the inner Scrollbar', () => {
      const options = getScrollbarOptions(
        render({
          scrollbarOptions: {
            overflow: { x: 'visible', y: 'visible' },
            scrollbars: { autoHide: 'never' },
          },
        }),
      );

      expect(options.overflow).toEqual({ x: 'visible', y: 'visible' });
      expect(options.scrollbars.autoHide).toBe('never');
    });
  });

  describe('prop: reserveScrollbarSpace', () => {
    const reserveClass = 'mzn-table-scroll-area--reserve-scrollbar';

    it('should not mark the scroll area by default', () => {
      const scrollArea = render().find(`.${classes.scrollArea}`);

      expect(scrollArea.classes()).not.toContain(reserveClass);
    });

    it('should mark the scroll area when enabled', () => {
      const scrollArea = render({ reserveScrollbarSpace: true }).find(
        `.${classes.scrollArea}`,
      );

      expect(scrollArea.classes()).toContain(reserveClass);
    });

    it('should be ignored for nested tables', () => {
      const wrapper = render({ nested: true, reserveScrollbarSpace: true });

      expect(wrapper.find(`.${reserveClass}`).exists()).toBe(false);
    });
  });

  describe('intrinsic width containment', () => {
    it('should contain the scroll area and render a hidden sizer', () => {
      const wrapper = render();
      const sizer = wrapper.find(`.${classes.intrinsicSizer}`);

      expect(
        wrapper.find(`.mzn-scrollbar.${classes.scrollArea}`).exists(),
      ).toBe(true);
      expect(sizer.element.tagName.toLowerCase()).toBe('svg');
      expect(sizer.attributes('aria-hidden')).toBe('true');
      expect(sizer.attributes('focusable')).toBe('false');
    });

    it('should skip containment and the sizer for nested tables', () => {
      const wrapper = render({ nested: true });

      expect(wrapper.find(`.${classes.scrollArea}`).exists()).toBe(false);
      expect(wrapper.find(`.${classes.intrinsicSizer}`).exists()).toBe(false);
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
        const wrapper = render();

        await flushPromises();

        const host = wrapper.element as HTMLElement;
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

  it('should render a row per record and a cell per column', () => {
    const wrapper = render();

    expect(bodyRows(wrapper)).toHaveLength(3);
    expect(bodyRows(wrapper)[0].findAll('td')).toHaveLength(2);
    expect(wrapper.findAll('thead th').map((th) => th.text())).toEqual([
      'Name',
      'Age',
    ]);
  });

  it('should read a cell from dataIndex and from a render function', () => {
    const wrapper = render({
      columns: [
        { dataIndex: 'name', key: 'name', title: 'Name' },
        {
          key: 'shout',
          render: (record) => h('b', record.name.toUpperCase()),
          title: 'Shout',
        },
      ],
    });

    const cells = bodyRows(wrapper)[0].findAll('td');

    expect(cells[0].text()).toBe('John');
    expect(cells[1].find('b').text()).toBe('JOHN');
  });

  it('should leave the pinned columns to CSS variables', () => {
    const wrapper = render({
      columns: [
        { dataIndex: 'name', fixed: 'start', key: 'name', title: 'Name' },
        { dataIndex: 'age', fixed: 'end', key: 'age', title: 'Age' },
      ],
    });

    const [start, end] = bodyRows(wrapper)[0].findAll('td');

    expect(start.classes()).toContain(classes.cellFixedStart);
    expect(start.attributes('style')).toContain('--fixed-start-offset: 0px');
    expect(end.classes()).toContain(classes.cellFixedEnd);
    expect(end.attributes('style')).toContain('--fixed-end-offset: 0px');
  });

  it('should render the empty state instead of rows', () => {
    const wrapper = render({ dataSource: [] });

    expect(bodyRows(wrapper)).toHaveLength(1);
    expect(wrapper.find(`.${classes.emptyRow}`).exists()).toBe(true);
    expect(wrapper.find(`.${classes.empty}`).attributes('colspan')).toBe('2');
  });

  it('should render skeleton rows while loading and hand no record to any callback', () => {
    const render$ = vi.fn(() => 'never');
    const rowState = vi.fn(() => 'added' as const);
    const wrapper = render({
      columns: [{ key: 'name', render: render$, title: 'Name' }],
      loading: true,
      loadingRowsCount: 4,
      rowState,
    });

    expect(bodyRows(wrapper)).toHaveLength(4);
    expect(render$).not.toHaveBeenCalled();
    expect(rowState).not.toHaveBeenCalled();
  });

  it('should mark the rows the transition state names', () => {
    const wrapper = render({
      transitionState: {
        addingKeys: new Set(['1']),
        deletingKeys: new Set(['2']),
        fadingOutKeys: new Set(['3']),
      },
    });

    const [first, second, third] = bodyRows(wrapper);

    expect(first.classes()).toContain(classes.bodyRowAdding);
    expect(second.classes()).toContain(classes.bodyRowDeleting);
    expect(third.classes()).toContain(classes.bodyRowFadingOut);
  });

  it('should stripe every other row and separate the indexes it is given', () => {
    const wrapper = render({ separatorAtRowIndexes: [1], zebraStriping: true });
    const [first, second] = bodyRows(wrapper);

    expect(first.classes()).not.toContain(classes.bodyRowZebra);
    expect(second.classes()).toContain(classes.bodyRowZebra);
    expect(second.classes()).toContain(classes.bodyRowSeparator);
  });

  it('should resolve a row state per record', () => {
    const wrapper = render({
      rowState: (record) => (record.age > 40 ? 'deleted' : undefined),
    });

    expect(bodyRows(wrapper)[0].classes()).not.toContain(
      classes.bodyRowStateDeleted,
    );
    expect(bodyRows(wrapper)[1].classes()).toContain(
      classes.bodyRowStateDeleted,
    );
  });

  describe('selection', () => {
    it('should report the new keys, the row and every selected row', async () => {
      const onChange = vi.fn();
      const wrapper = render({
        rowSelection: {
          mode: 'checkbox',
          onChange,
          selectedRowKeys: [],
        } as unknown as TableRowSelectionCheckbox<Row>,
      });

      await bodyRows(wrapper)[0].find('input[type="checkbox"]').setValue(true);

      expect(onChange).toHaveBeenCalledWith(['1'], rows[0], [rows[0]]);
    });

    it('should select every selectable row from the header', async () => {
      const onChange = vi.fn();
      const wrapper = render({
        rowSelection: {
          isSelectionDisabled: (record: Row) => record.age > 40,
          mode: 'checkbox',
          onChange,
          selectedRowKeys: [],
        } as unknown as TableRowSelectionCheckbox<Row>,
      });

      await wrapper.find('thead input[type="checkbox"]').setValue(true);

      expect(onChange).toHaveBeenCalledWith(['1', '3'], null, [
        rows[0],
        rows[2],
      ]);
    });

    it('should withhold the header control in radio mode', () => {
      const wrapper = render({
        rowSelection: {
          mode: 'radio',
          onChange: vi.fn(),
          selectedRowKey: undefined,
        } as never,
      });

      expect(wrapper.find('thead input').exists()).toBe(false);
      expect(wrapper.findAll('tbody input[type="radio"]')).toHaveLength(3);
    });
  });

  describe('bulk actions separators', () => {
    const overflowAction = {
      label: 'More',
      onSelect: vi.fn(),
      options: [{ id: 'archive', name: 'Archive' }],
    };

    const renderBulkActions = (bulkActions: TableBulkActions<Row>) =>
      render({
        rowSelection: {
          bulkActions,
          mode: 'checkbox',
          onChange: vi.fn(),
          selectedRowKeys: ['1'],
        },
      });

    const separators = (wrapper: ReturnType<typeof render>) =>
      wrapper.findAll(`.${classes.bulkActionsSeparator}`);

    it('should render destructive action without separator when mainActions is omitted', () => {
      const wrapper = renderBulkActions({
        destructiveAction: { label: 'Remove', onClick: vi.fn() },
      });

      expect(wrapper.text()).toContain('Remove');
      expect(separators(wrapper)).toHaveLength(0);

      wrapper.unmount();
    });

    it('should not render separator when only overflow action is provided', () => {
      const wrapper = renderBulkActions({ mainActions: [], overflowAction });

      expect(separators(wrapper)).toHaveLength(0);

      wrapper.unmount();
    });

    it('should name the opened overflow listbox after the action label', async () => {
      const wrapper = renderBulkActions({ overflowAction });

      const trigger = wrapper
        .findAll(`.${classes.bulkActions} button`)
        .find((button) => button.text() === 'More');

      await trigger?.trigger('click');
      await flushPromises();

      expect(
        document.querySelector('[role="listbox"]')?.getAttribute('aria-label'),
      ).toBe('More');

      wrapper.unmount();
    });

    it('should render one separator between destructive and overflow actions without main actions', () => {
      const wrapper = renderBulkActions({
        destructiveAction: { label: 'Remove', onClick: vi.fn() },
        overflowAction,
      });

      expect(separators(wrapper)).toHaveLength(1);

      wrapper.unmount();
    });

    it('should render two separators when all action groups are provided', () => {
      const wrapper = renderBulkActions({
        destructiveAction: { label: 'Remove', onClick: vi.fn() },
        mainActions: [{ label: 'Edit', onClick: vi.fn() }],
        overflowAction,
      });

      expect(separators(wrapper)).toHaveLength(2);

      wrapper.unmount();
    });
  });

  describe('expansion', () => {
    it('should expand and collapse a row from its own button', async () => {
      const onExpand = vi.fn();
      const wrapper = render({
        expandable: {
          expandedRowRender: (record) => h('p', `about ${record.name}`),
          onExpand,
        },
      });

      expect(wrapper.find(`.${classes.expandedRow}`).exists()).toBe(false);

      await bodyRows(wrapper)[0]
        .find(`.${classes.expandIcon}`)
        .trigger('click');
      await flushPromises();

      expect(onExpand).toHaveBeenCalledWith(true, rows[0]);
      expect(wrapper.find(`.${classes.expandedRow}`).text()).toBe('about John');
    });

    it('should refuse a row that rowExpandable rejects', () => {
      const wrapper = render({
        expandable: {
          expandedRowRender: () => null,
          rowExpandable: (record) => record.key === '1',
        },
      });

      expect(bodyRows(wrapper)[0].find(`.${classes.expandIcon}`).exists()).toBe(
        true,
      );
      expect(bodyRows(wrapper)[1].find(`.${classes.expandIcon}`).exists()).toBe(
        false,
      );
    });
  });

  describe('sorting', () => {
    it('should walk a column through ascend, descend and back', async () => {
      const onSort = vi.fn();
      const wrapper = render({
        columns: [
          {
            dataIndex: 'name',
            key: 'name',
            onSort,
            title: 'Name',
            sortOrder: null,
          },
        ],
      });

      await wrapper.find(`.${classes.sortIcons}`).trigger('click');

      expect(onSort).toHaveBeenCalledWith('name', 'ascend');
    });

    it('should mark the header with aria-sort', () => {
      const wrapper = render({
        columns: [
          {
            dataIndex: 'name',
            key: 'name',
            onSort: vi.fn(),
            sortOrder: 'descend',
            title: 'Name',
          },
        ],
      });

      expect(wrapper.find('thead th').attributes('aria-sort')).toBe(
        'descending',
      );
    });
  });

  describe('cell truncation tooltip', () => {
    // In place, the tooltip sits in the pinned cell's stacking context, where
    // the pinned header cell paints over it on the first row (#527).
    it('should portal the tooltip out of the cell', async () => {
      const wrapper = render();
      const content = wrapper.get(`tbody .${classes.cellEllipsis}`);

      Object.defineProperty(content.element, 'scrollWidth', { value: 200 });
      Object.defineProperty(content.element, 'offsetWidth', { value: 100 });

      await content.trigger('mouseenter');
      await flushPromises();

      const tooltip = document.body.querySelector(`.${tooltipClasses.host}`);

      expect(tooltip).not.toBeNull();
      expect(tooltip?.closest('td')).toBeNull();

      wrapper.unmount();
    });
  });

  describe('the table’s own columns', () => {
    it('should append a toggle column and report a change', async () => {
      const onToggleChange = vi.fn();
      const wrapper = render({
        toggleable: {
          enabled: true,
          onToggleChange,
          title: 'Active',
          toggledRowKeys: ['1'],
        },
      });

      const toggles = wrapper.findAll('tbody input[type="checkbox"]');

      expect(toggles).toHaveLength(3);
      expect((toggles[0].element as HTMLInputElement).checked).toBe(true);

      await toggles[1].setValue(true);

      expect(onToggleChange).toHaveBeenCalledWith(rows[1], true);
    });

    it('should append a collect column and report a change', async () => {
      const onCollectChange = vi.fn();
      const wrapper = render({
        collectable: {
          collectedRowKeys: ['2'],
          enabled: true,
          onCollectChange,
          title: 'Favorite',
        } as unknown as TableCollectable<Row>,
      });

      const stars = wrapper.findAll(`tbody .${classes.collectHandleIcon}`);

      expect(stars).toHaveLength(3);
      expect(stars[1].attributes('aria-pressed')).toBe('true');

      await stars[0].trigger('click');

      expect(onCollectChange).toHaveBeenCalledWith(rows[0], true);
    });

    it('should append an actions column that renders per record', async () => {
      const onClick = vi.fn();
      const wrapper = render({
        actions: {
          render: (record) => [{ name: `Edit ${record.name}`, onClick }],
          title: 'Action',
        },
      });

      const buttons = wrapper.findAll(`tbody .${classes.actionsCell} button`);

      expect(buttons).toHaveLength(3);
      expect(buttons[0].text()).toBe('Edit John');

      await buttons[0].trigger('click');

      expect(onClick).toHaveBeenCalledWith(rows[0], 0);
    });

    describe('dropdown action listbox name', () => {
      const openFirstDropdown = async (
        item: Record<string, unknown>,
      ): Promise<ReturnType<typeof render>> => {
        const wrapper = render({
          actions: {
            render: () => [
              {
                name: 'More actions',
                onSelect: vi.fn(),
                options: [{ id: 'remove', name: 'Remove' }],
                type: 'dropdown',
                ...item,
              },
            ],
            title: 'Action',
          } as never,
        });

        await wrapper
          .find(`tbody .${classes.actionsCell} button`)
          .trigger('click');
        await flushPromises();

        return wrapper;
      };

      it('should name the opened listbox after the action name by default', async () => {
        const wrapper = await openFirstDropdown({});

        expect(
          document
            .querySelector('[role="listbox"]')
            ?.getAttribute('aria-label'),
        ).toBe('More actions');

        wrapper.unmount();
      });

      it('should prefer listboxLabel over the action name', async () => {
        const wrapper = await openFirstDropdown({
          listboxLabel: 'Row actions menu',
        });

        expect(
          document
            .querySelector('[role="listbox"]')
            ?.getAttribute('aria-label'),
        ).toBe('Row actions menu');

        wrapper.unmount();
      });
    });

    it('should pin rows through the handle column', async () => {
      const onPinChange = vi.fn();
      const wrapper = render({
        pinnable: { enabled: true, onPinChange, pinnedRowKeys: ['2'] },
      });

      const pins = wrapper.findAll(`tbody .${classes.pinHandleIcon}`);

      expect(pins).toHaveLength(3);
      expect(pins[1].attributes('aria-label')).toBe('Unpin row');

      await pins[0].trigger('click');

      expect(onPinChange).toHaveBeenCalledWith(rows[0], true);
    });
  });

  describe('the drag-and-drop shell', () => {
    it('should carry the droppable attributes and the placeholder body', () => {
      const wrapper = render();
      const scrollbar = wrapper.find(`.${classes.host} > div`);

      expect(scrollbar.attributes('data-rfd-droppable-id')).toBe(
        'mzn-table-dnd',
      );
      expect(
        scrollbar.attributes('data-rfd-droppable-context-id'),
      ).toBeDefined();
      expect(wrapper.findAll('table > tbody')).toHaveLength(2);
    });

    it('should leave a nested table out of the shell', () => {
      const wrapper = render({ nested: true });

      expect(wrapper.find('[data-rfd-droppable-id]').exists()).toBe(false);
      expect(wrapper.findAll('table > tbody')).toHaveLength(1);
    });
  });

  it('should hide the header when asked', () => {
    expect(render({ showHeader: false }).find('thead').exists()).toBe(false);
  });

  it('should size the table by its variant', () => {
    expect(render().find('table').classes()).toContain(classes.main);
    expect(render({ size: 'sub' }).find('table').classes()).toContain(
      classes.sub,
    );
  });

  it('should order the control columns of the header like the body', () => {
    const wrapper = render({
      draggable: { enabled: true, onDragEnd: () => {} },
      expandable: { expandedRowRender: () => 'more' },
      rowSelection: {
        mode: 'checkbox',
        onChange: () => {},
        selectedRowKeys: [],
      },
    } as never);
    const order = (cells: ReturnType<typeof wrapper.findAll>) =>
      [
        classes.expandCell,
        classes.dragOrPinHandleCell,
        classes.selectionCell,
      ].map((name) => cells.findIndex((cell) => cell.classes().includes(name)));

    expect(order(wrapper.findAll('thead th'))).toEqual([0, 1, 2]);
    expect(order(bodyRows(wrapper)[0].findAll('td'))).toEqual([0, 1, 2]);
  });
});
