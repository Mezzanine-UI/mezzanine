import { mount } from '@vue/test-utils';
import MznTable from './table.vue';

// The three control columns share one width in core, which would hide their order.
vi.mock('@mezzanine-ui/core/table', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  DRAG_OR_PIN_HANDLE_COLUMN_WIDTH: 42,
  EXPANSION_COLUMN_WIDTH: 41,
  SELECTION_COLUMN_WIDTH: 43,
}));

describe('Table colgroup', () => {
  it('should order the control columns like the body: expand, drag, select', () => {
    const wrapper = mount(MznTable, {
      props: {
        columns: [{ dataIndex: 'name', key: 'name', title: 'Name' }],
        dataSource: [{ key: '1', name: 'John' }],
        draggable: { enabled: true, onDragEnd: () => {} },
        expandable: { expandedRowRender: () => 'more' },
        rowSelection: {
          mode: 'checkbox',
          onChange: () => {},
          selectedRowKeys: [],
        },
      } as never,
    });

    expect(
      wrapper
        .findAll('col')
        .slice(0, 3)
        .map((col) => (col.element as HTMLElement).style.width),
    ).toEqual(['41px', '42px', '43px']);
  });
});
