import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  CdkDrag,
  CdkDragHandle,
  CdkDropList,
  type CdkDragDrop,
  type CdkDragEnd,
  type CdkDragStart,
} from '@angular/cdk/drag-drop';
import { MznTable } from './table.component';
import type {
  TableColumn,
  TableDataSource,
  TableDraggable,
  TableExpandable,
} from './table-types';

const ROW_HEIGHTS: Record<string, number> = {
  '1': 40,
  '1-expanded': 100,
  '2': 50,
  '3': 60,
};

@Component({
  standalone: true,
  imports: [MznTable],
  template: `
    <div (keydown)="onOuterKeydown($event)">
      <div
        mznTable
        [columns]="columns"
        [dataSource]="dataSource()"
        [draggable]="draggable()"
        [expandable]="expandable()"
        [loading]="loading()"
      ></div>
    </div>
  `,
})
class DragHostComponent {
  readonly columns: readonly TableColumn[] = [
    { dataIndex: 'name', key: 'name', title: 'Name' },
  ];
  readonly dataSource = signal<readonly TableDataSource[]>([
    { key: '1', name: 'John' },
    { key: '2', name: 'Jim' },
    { key: '3', name: 'Joe' },
  ]);
  readonly expandable = signal<TableExpandable | undefined>(undefined);
  readonly loading = signal(false);
  readonly onDragEnd = jest.fn<
    void,
    Parameters<NonNullable<TableDraggable['onDragEnd']>>
  >((data) => this.dataSource.set(data));
  readonly draggable = signal<TableDraggable | undefined>({
    enabled: true,
    onDragEnd: this.onDragEnd,
  });
  readonly onOuterKeydown = jest.fn();
}

type Fixture = ComponentFixture<DragHostComponent>;

describe('MznTable drag', () => {
  let fixture: Fixture;

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const handles = (): HTMLElement[] =>
    Array.from(root().querySelectorAll('tbody .mzn-table__drag-or-pin-handle'));
  const rows = (): HTMLElement[] =>
    Array.from(root().querySelectorAll('tbody > tr'));
  const order = (): (string | null)[] =>
    rows().map((row) => row.getAttribute('data-row-key'));
  const shifts = (): string[] => rows().map((row) => row.style.transform);
  const press = (key: string, init: KeyboardEventInit = {}): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key,
      ...init,
    });

    (document.activeElement ?? document.body).dispatchEvent(event);
    fixture.detectChanges();

    return event;
  };
  const liveRegion = (): HTMLElement | null =>
    document.querySelector('body > [aria-live="assertive"]');
  const announced = (): string | null | undefined => liveRegion()?.textContent;
  const lift = (index: number): void => {
    handles()[index].focus();
    press(' ');
  };

  const { getBoundingClientRect, scrollIntoView } = Element.prototype;

  beforeAll(() => {
    // jsdom has no layout: stack the rows by the heights above.
    Element.prototype.getBoundingClientRect = function rect(
      this: Element,
    ): DOMRect {
      const heightOf = (row: Element): number =>
        ROW_HEIGHTS[row.getAttribute('data-row-key') ?? ''] ?? 0;
      const siblings = Array.from(this.parentElement?.children ?? []);

      if (this.tagName === 'TBODY') {
        return new DOMRect(
          0,
          0,
          0,
          Array.from(this.children).reduce(
            (sum, row) => sum + heightOf(row),
            0,
          ),
        );
      }

      return new DOMRect(
        0,
        siblings
          .slice(0, siblings.indexOf(this))
          .reduce((sum, row) => sum + heightOf(row), 0),
        0,
        heightOf(this),
      );
    };
    Element.prototype.scrollIntoView = jest.fn();
  });

  afterAll(() => {
    Element.prototype.getBoundingClientRect = getBoundingClientRect;
    Element.prototype.scrollIntoView = scrollIntoView;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DragHostComponent);
    document.body.appendChild(root());
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('should make the icon of every row a described button that starts the drag', () => {
    expect(handles()).toHaveLength(3);

    handles().forEach((handle) => {
      expect(handle.getAttribute('role')).toBe('button');
      expect(handle.getAttribute('tabindex')).toBe('0');
      expect(
        document.getElementById(handle.getAttribute('aria-describedby')!)!
          .textContent,
      ).toContain('Press space bar to start a drag.');
    });
    expect(
      fixture.debugElement
        .queryAll(By.directive(CdkDragHandle))
        .map(({ nativeElement }) => nativeElement),
    ).toEqual(handles());
  });

  it('should take the nodes in the body away with the handles', () => {
    const id = handles()[0].getAttribute('aria-describedby')!;

    fixture.componentInstance.draggable.set({ enabled: false });
    fixture.detectChanges();

    expect(handles()).toHaveLength(0);
    expect(document.getElementById(id)).toBeNull();
    expect(liveRegion()).toBeNull();
  });

  it('should reorder with the keyboard, report the move and keep the focus', () => {
    const [first, second, third] = fixture.componentInstance.dataSource();

    lift(0);
    press('ArrowDown');
    press('ArrowDown');

    expect(order()).toEqual(['1', '2', '3']);
    expect(fixture.componentInstance.onDragEnd).not.toHaveBeenCalled();

    press(' ');

    expect(fixture.componentInstance.onDragEnd.mock.calls).toEqual([
      [[second, third, first], { draggingId: '1', fromIndex: 0, toIndex: 2 }],
    ]);
    expect(order()).toEqual(['2', '3', '1']);
    expect(document.activeElement).toBe(handles()[2]);
  });

  it('should keep the focus on a row that moved up', () => {
    lift(2);
    press('ArrowUp');
    press(' ');

    expect(order()).toEqual(['1', '3', '2']);
    expect(document.activeElement).toBe(handles()[1]);
  });

  it('should report a pointer drop the same way', () => {
    const [first, second, third] = fixture.componentInstance.dataSource();

    fixture.debugElement
      .query(By.directive(CdkDropList))
      .injector.get(CdkDropList)
      .dropped.emit({
        currentIndex: 1,
        previousIndex: 0,
      } as CdkDragDrop<unknown>);

    expect(fixture.componentInstance.onDragEnd.mock.calls).toEqual([
      [[second, first, third], { draggingId: '1', fromIndex: 0, toIndex: 1 }],
    ]);
  });

  it('should cancel a pointer drag on escape without telling what is around the table', () => {
    const { onDragEnd, onOuterKeydown } = fixture.componentInstance;
    const onMouseup = jest.fn();
    const drop = (): void =>
      fixture.debugElement
        .query(By.directive(CdkDropList))
        .injector.get(CdkDropList)
        .dropped.emit({
          currentIndex: 1,
          previousIndex: 0,
        } as CdkDragDrop<unknown>);
    const drag = fixture.debugElement
      .query(By.directive(CdkDrag))
      .injector.get(CdkDrag);
    const start = (): void =>
      drag.started.emit({ source: drag } as unknown as CdkDragStart);

    document.addEventListener('mouseup', onMouseup);
    handles()[0].focus();
    start();
    press('Escape');
    document.removeEventListener('mouseup', onMouseup);

    // Ending the drag is what the CDK takes a mouseup for.
    expect(onMouseup).toHaveBeenCalledTimes(1);
    expect(onOuterKeydown).not.toHaveBeenCalled();
    expect(announced()).toContain('Movement cancelled');

    drop();
    drag.ended.emit({ source: drag } as unknown as CdkDragEnd);
    expect(onDragEnd).not.toHaveBeenCalled();

    press('Escape');
    expect(onOuterKeydown).toHaveBeenCalledTimes(1);

    handles()[0].focus();
    start();
    drop();
    drag.ended.emit({ source: drag } as unknown as CdkDragEnd);
    expect(onDragEnd).toHaveBeenCalledTimes(1);

    press('Escape');
    expect(onOuterKeydown).toHaveBeenCalledTimes(2);
  });

  it('should scroll the whole row into view, not only its icon', () => {
    const scroll = Element.prototype.scrollIntoView as jest.Mock;

    lift(0);
    scroll.mockClear();
    press('ArrowDown');

    expect(scroll.mock.contexts).toEqual([
      root().querySelector('tr[data-row-key="1"] > td'),
    ]);
  });

  it('should draw the rows in the place they would be dropped in', () => {
    expect(shifts()).toEqual(['', '', '']);

    lift(0);

    expect(shifts()).toEqual([
      'translateY(0px)',
      'translateY(0px)',
      'translateY(0px)',
    ]);
    expect(rows()[0].classList).toContain('mzn-table__body__row--lifted');

    press('ArrowDown');
    press('ArrowDown');

    expect(shifts()).toEqual([
      'translateY(110px)',
      'translateY(-40px)',
      'translateY(-40px)',
    ]);

    press('ArrowUp');

    expect(shifts()).toEqual([
      'translateY(50px)',
      'translateY(-40px)',
      'translateY(0px)',
    ]);

    press('Escape');
    lift(2);
    press('ArrowUp');

    expect(shifts()).toEqual([
      'translateY(0px)',
      'translateY(60px)',
      'translateY(-50px)',
    ]);
  });

  it('should move the expanded content together with its row', () => {
    fixture.componentInstance.expandable.set({ expandedRowKeys: ['1'] });
    fixture.detectChanges();

    expect(order()).toEqual(['1', '1-expanded', '2', '3']);

    lift(1);
    press('ArrowUp');

    expect(shifts()).toEqual([
      'translateY(50px)',
      'translateY(50px)',
      'translateY(-140px)',
      'translateY(0px)',
    ]);
  });

  it('should not move past either end', () => {
    lift(0);
    press('ArrowUp');
    press(' ');
    lift(2);
    press('ArrowDown');
    press(' ');

    expect(fixture.componentInstance.onDragEnd).not.toHaveBeenCalled();
  });

  it('should put the row back on Escape, without the key reaching anything else', () => {
    lift(0);
    fixture.componentInstance.onOuterKeydown.mockClear();
    press('ArrowDown');

    expect(press('Escape').defaultPrevented).toBe(true);
    expect(fixture.componentInstance.onOuterKeydown).not.toHaveBeenCalled();
    expect(shifts()).toEqual(['', '', '']);

    press('ArrowDown');

    expect(shifts()).toEqual(['', '', '']);

    press('Escape');

    expect(fixture.componentInstance.onOuterKeydown).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.onDragEnd).not.toHaveBeenCalled();
  });

  it('should keep the focus on the handle while a row is lifted', () => {
    expect(press('Tab').defaultPrevented).toBe(false);

    lift(0);

    expect(press('Tab').defaultPrevented).toBe(true);
  });

  it('should only lift with a fresh press of Space', () => {
    handles()[0].focus();
    press('Enter');
    press(' ', { repeat: true });

    expect(shifts()).toEqual(['', '', '']);

    press(' ');
    press(' ', { repeat: true });

    expect(rows()[0].style.transform).toBe('translateY(0px)');
  });

  it.each(['mousedown', 'touchstart', 'wheel', 'resize'])(
    'should put the row back on %s',
    (type) => {
      lift(0);
      press('ArrowDown');
      window.dispatchEvent(new Event(type));
      fixture.detectChanges();

      expect(shifts()).toEqual(['', '', '']);
      expect(announced()).toBe(
        'Movement cancelled. The item has returned to its starting position.',
      );
    },
  );

  it('should put the row back when the rows change, not when they are only copied', () => {
    const { dataSource, loading } = fixture.componentInstance;

    lift(0);
    dataSource.update((data) => data.map((record) => ({ ...record })));
    fixture.detectChanges();

    expect(shifts()[0]).toBe('translateY(0px)');

    dataSource.update((data) => data.slice(1));
    fixture.detectChanges();

    expect(shifts()).toEqual(['', '']);

    lift(0);
    loading.set(true);
    fixture.detectChanges();

    expect(shifts().every((shift) => shift === '')).toBe(true);
  });

  it('should announce each step in a live region that is not shown', () => {
    lift(0);
    expect(announced()).toBe('You have lifted an item in position 1.');

    press('ArrowDown');
    expect(announced()).toBe('You have moved the item to position 2.');

    press(' ');
    expect(announced()).toBe(
      'You have dropped the item. It moved from position 1 to 2.',
    );
    expect(liveRegion()!.style.position).toBe('absolute');
    expect(liveRegion()!.style.width).toBe('1px');
    expect(liveRegion()!.style.overflow).toBe('hidden');
  });

  it('should leave the skeleton rows shown while loading alone', () => {
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    expect(handles()).toHaveLength(0);
    fixture.debugElement.queryAll(By.directive(CdkDrag)).forEach((row) => {
      expect(row.injector.get(CdkDrag).disabled).toBe(true);
    });
  });

  it('should stop listening once destroyed', () => {
    lift(0);
    fixture.destroy();

    const event = new KeyboardEvent('keydown', {
      cancelable: true,
      key: 'Tab',
    });

    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
  });

  it('should keep the handle column at the left edge when fixed', () => {
    const cells = (): Element[] =>
      Array.from(
        root().querySelectorAll('.mzn-table__drag-or-pin-handle-cell'),
      );

    expect(cells()).toHaveLength(4);
    cells().forEach((cell) =>
      expect(cell.classList).not.toContain('mzn-table__cell--fixed'),
    );

    fixture.componentInstance.draggable.set({ enabled: true, fixed: true });
    fixture.detectChanges();

    cells().forEach((cell) =>
      expect(cell.classList).toContain('mzn-table__cell--fixed-start'),
    );
  });
});
