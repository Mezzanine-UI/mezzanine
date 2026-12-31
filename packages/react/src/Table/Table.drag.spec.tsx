import '@testing-library/jest-dom';
import { act, cleanup, fireEvent, render } from '../../__test-utils__';
import Table from '.';

const columns = [{ dataIndex: 'name', key: 'name', title: 'Name' }];
const dataSource = [
  { key: '1', name: 'John' },
  { key: '2', name: 'Jim' },
];

describe('<Table draggable />', () => {
  const onKeyDown = jest.fn();
  const press = (element: Element, key: string, keyCode: number) =>
    act(async () => {
      fireEvent.keyDown(element, { key, keyCode });
    });

  beforeEach(() => {
    onKeyDown.mockClear();
    document.addEventListener('keydown', onKeyDown);
  });

  afterEach(() => {
    document.removeEventListener('keydown', onKeyDown);
    cleanup();
  });

  it('should keep the escape that cancels a drag from what is around the table', async () => {
    const onDragEnd = jest.fn();
    const { container } = render(
      <Table
        columns={columns}
        dataSource={dataSource}
        draggable={{ enabled: true, onDragEnd }}
      />,
    );
    const handle = container.querySelector(
      'tbody .mzn-table__drag-or-pin-handle',
    )!;

    await press(handle, 'Escape', 27);
    expect(onKeyDown).toHaveBeenCalledTimes(1);

    await press(handle, ' ', 32);
    onKeyDown.mockClear();
    await press(handle, 'Escape', 27);
    expect(onKeyDown).not.toHaveBeenCalled();
    expect(onDragEnd).not.toHaveBeenCalled();

    await press(handle, 'Escape', 27);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('should give escape back when the table unmounts during a drag', async () => {
    const { container, unmount } = render(
      <Table
        columns={columns}
        dataSource={dataSource}
        draggable={{ enabled: true, onDragEnd: () => {} }}
      />,
    );

    await press(
      container.querySelector('tbody .mzn-table__drag-or-pin-handle')!,
      ' ',
      32,
    );
    unmount();
    onKeyDown.mockClear();
    await press(document.body, 'Escape', 27);

    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });
});
