'use client';

import {
  type RefAttributes,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import throttle from 'lodash/throttle';
import {
  COLLECTABLE_KEY,
  tableClasses as classes,
  TABLE_ACTIONS_KEY,
  TOGGLEABLE_KEY,
  type TableCollectable,
  type TableColumn,
  type TableDataSource,
  type TablePinnable,
  type TableRowSelectionCheckbox,
  type TableBulkActions as TableBulkActionsType,
  type TableToggleable,
  TOGGLEABLE_COLUMN_WIDTH,
  COLLECTABLE_COLUMN_WIDTH,
} from '@mezzanine-ui/core/table';
import {
  DragDropContext,
  Droppable,
  DroppableProvided,
  DropResult,
} from '@hello-pangea/dnd';
import { cx } from '../utils/cx';
import {
  TableContext,
  TableDataContext,
  TableSuperContext,
  type TableContextValue,
} from './TableContext';
import { TableBody } from './components/TableBody';
import { TableColGroup } from './components/TableColGroup';
import { TableHeader } from './components/TableHeader';
import { TablePagination as TablePaginationComponent } from './components/TablePagination';
import { useTableResizedColumns } from './hooks/useTableResizedColumns';
import { useTableExpansion } from './hooks/useTableExpansion';
import { useTableFixedOffsets } from './hooks/useTableFixedOffsets';
import { useTableScroll } from './hooks/useTableScroll';
import { useTableSelection } from './hooks/useTableSelection';
import { useTableSorting } from './hooks/useTableSorting';
import { sanitizeColumnWidths } from './utils/calculateColumnWidths';
import { getNumericCSSVariablePixelValue } from '../utils/get-css-variable-value';
import { useIsomorphicLayoutEffect } from '../hooks/useIsomorphicLayoutEffect';
import { spacingPrefix } from '@mezzanine-ui/system/spacing';
import TableBulkActions from './components/TableBulkActions';
import { useComposeRefs } from '../hooks/useComposeRefs';
import Scrollbar from '../Scrollbar';
import type { TableProps, TableNonVirtualizedProps } from './typings';

/** Escape cancels a drag and must not also close a modal around the table. */
const stopEscapePropagation = (event: KeyboardEvent): void => {
  if (event.key === 'Escape') event.stopPropagation();
};

const releaseEscape = (): void =>
  window.removeEventListener('keydown', stopEscapePropagation, true);

/**
 * 資料表格元件，支援排序、選取、展開、虛擬捲動與拖曳排序等功能。
 *
 * 透過 `columns` 定義欄位結構，`dataSource` 傳入資料列；可搭配 `rowSelection`
 * 啟用勾選功能、`expandable` 展開子列、`scroll.virtualized` 開啟虛擬捲動以渲染大量資料。
 * `draggable` 與 `pinnable` 為互斥選項，無法同時啟用。
 *
 * @example
 * ```tsx
 * import Table from '@mezzanine-ui/react/Table';
 *
 * // 基本用法
 * <Table
 *   columns={[
 *     { key: 'name', title: '名稱', dataIndex: 'name', width: 200 },
 *     { key: 'age', title: '年齡', dataIndex: 'age', width: 100 },
 *   ]}
 *   dataSource={[
 *     { key: '1', name: 'Alice', age: 30 },
 *     { key: '2', name: 'Bob', age: 25 },
 *   ]}
 * />
 *
 * // 啟用虛擬捲動（大資料量）
 * <Table
 *   columns={columns}
 *   dataSource={largeData}
 *   scroll={{ y: 400, virtualized: true }}
 * />
 *
 * // 勾選列 + 批次操作
 * <Table
 *   columns={columns}
 *   dataSource={data}
 *   rowSelection={{
 *     mode: 'checkbox',
 *     selectedRowKeys,
 *     onChange: setSelectedRowKeys,
 *   }}
 * />
 *
 * // 可展開子列
 * <Table
 *   columns={columns}
 *   dataSource={data}
 *   expandable={{
 *     expandedRowRender: (row) => <div>{row.detail}</div>,
 *   }}
 * />
 *
 * // Resizable columns with persisted widths (controlled; pass `{}` to reset to column.width)
 * <Table
 *   columnWidths={columnWidths}
 *   columns={columns}
 *   dataSource={data}
 *   onColumnWidthsChange={(widths) => {
 *     setColumnWidths(widths);
 *     localStorage.setItem('table-widths', JSON.stringify(widths));
 *   }}
 *   resizable
 * />
 *
 * // Spreadsheet-style resizing: only the dragged column changes and the table scrolls horizontally
 * <Table columns={columns} dataSource={data} fullWidth resizable resizeStrategy="grow-table" />
 * ```
 *
 * @see {@link Pagination} 搭配 `pagination` prop 使用分頁元件
 */
export function Table<T extends TableDataSource = TableDataSource>({
  ref,
  ...props
}: TableProps<T> & RefAttributes<HTMLDivElement>) {
  const {
    actions,
    className,
    columnWidths,
    columns,
    dataSource,
    draggable,
    emptyProps,
    expandable,
    fullWidth = false,
    highlight = 'row',
    loading = false,
    loadingRowsCount = 10,
    minHeight,
    nested = false,
    onColumnWidthsChange,
    pagination,
    pinnable,
    reserveScrollbarSpace = false,
    resizable = false,
    resizeStrategy = 'preserve-table-width',
    rowState,
    rowHeightPreset = 'base',
    rowSelection,
    scroll,
    scrollbarOptions,
    showHeader = true,
    size = 'main',
    sticky = true,
    style,
    toggleable,
    collectable,
    transitionState,
    zebraStriping,
    separatorAtRowIndexes,
    ...restProps
  } = props as TableNonVirtualizedProps<T> & {
    pinnable?: TablePinnable;
    toggleable?: TableToggleable;
    collectable?: TableCollectable;
  };

  const hostRef = useRef<HTMLDivElement | null>(null);
  const composedHostRef = useComposeRefs([ref, hostRef]);

  /** Feature: Row Height Preset */
  const rowHeightVariableName = useMemo(() => {
    switch (rowHeightPreset) {
      case 'condensed':
        return size === 'main'
          ? `--${spacingPrefix}-size-container-condensed`
          : `--${spacingPrefix}-size-container-reduced`;
      case 'detailed':
        return size === 'main'
          ? `--${spacingPrefix}-size-container-tiny`
          : `--${spacingPrefix}-size-container-tightened`;
      case 'roomy':
        return size === 'main'
          ? `--${spacingPrefix}-size-container-small`
          : `--${spacingPrefix}-size-container-medium`;
      case 'base':
      default:
        return size === 'main'
          ? `--${spacingPrefix}-size-container-minimized`
          : `--${spacingPrefix}-size-container-minimal`;
    }
  }, [rowHeightPreset, size]);

  const [rowHeight, setRowHeight] = useState<number | undefined>(undefined);

  useIsomorphicLayoutEffect(() => {
    setRowHeight(getNumericCSSVariablePixelValue(rowHeightVariableName));
  }, [rowHeightVariableName]);

  /** Feature: Highlight */
  const [hoveredRowIndex, setHoveredRowIndex] = useState<number | null>(null);
  const [hoveredColumnIndex, setHoveredColumnIndex] = useState<number | null>(
    null,
  );

  const setHoveredCell = useCallback(
    (rowIndex: number | null, columnIndex: number | null) => {
      setHoveredRowIndex(rowIndex);
      setHoveredColumnIndex(columnIndex);
    },
    [],
  );

  const highlightValue = useMemo(
    () => ({
      columnIndex: hoveredColumnIndex,
      mode: highlight,
      rowIndex: hoveredRowIndex,
      setHoveredCell,
    }),
    [highlight, hoveredColumnIndex, hoveredRowIndex, setHoveredCell],
  );

  /** Feature: sorting */
  const sortingState = useTableSorting({
    columns,
  });

  /** Feature: Actions column */
  const columnsWithRightControls = useMemo(() => {
    const result = [...(columns as TableColumn<T>[])];

    // Add toggleable column (rightControl area - after data columns)
    if (toggleable?.enabled) {
      const toggleableColumn: TableColumn<T> = {
        align: toggleable.align ?? 'start',
        ellipsis: false,
        fixed: toggleable.fixed ? 'end' : undefined,
        key: TOGGLEABLE_KEY,
        render: () => null, // Placeholder, actual rendering is handled in TableRow
        title: toggleable.title,
        width: toggleable.minWidth ?? TOGGLEABLE_COLUMN_WIDTH,
        minWidth: toggleable.minWidth ?? TOGGLEABLE_COLUMN_WIDTH,
      };

      result.push(toggleableColumn);
    }

    // Add collectable column (rightControl area - after toggleable)
    if (collectable?.enabled) {
      const collectableColumn: TableColumn<T> = {
        align: collectable.align ?? 'start',
        ellipsis: false,
        fixed: collectable.fixed ? 'end' : undefined,
        key: COLLECTABLE_KEY,
        render: () => null, // Placeholder, actual rendering is handled in TableRow
        title: collectable.title,
        width: collectable?.minWidth ?? COLLECTABLE_COLUMN_WIDTH,
        minWidth: collectable?.minWidth ?? COLLECTABLE_COLUMN_WIDTH,
      };

      result.push(collectableColumn);
    }

    // Add actions column (rightmost)
    if (actions) {
      const actionsColumn: TableColumn<T> = {
        ...actions,
        align: actions.align ?? 'end',
        ellipsis: false,
        key: TABLE_ACTIONS_KEY,
        render: () => null, // Placeholder, actual rendering is handled in TableRow
      };

      result.push(actionsColumn);
    }

    return result;
  }, [actions, collectable, columns, toggleable]);

  /** Feature: Row selection */
  const selectionState = useTableSelection({
    dataSource,
    rowSelection,
  });

  /** Feature: Expansion */
  const expansionState = useTableExpansion({
    expandable,
    hasDragOrPinHandle: !!draggable?.enabled || !!pinnable?.enabled,
  });

  /** Feature: Column resized */
  const sanitizedColumnWidths = useMemo(
    () =>
      columnWidths
        ? sanitizeColumnWidths(
            columnWidths,
            columnsWithRightControls as TableColumn[],
          )
        : undefined,
    [columnWidths, columnsWithRightControls],
  );
  const columnState = useTableResizedColumns({
    columnWidths: sanitizedColumnWidths,
    onColumnWidthsChange,
  });

  /** Feature: Scroll and dimensions calculation */
  const {
    containerWidth,
    handleScrollbarScroll,
    handleViewportReady,
    isContainerReady,
    isScrollingHorizontally,
    scrollLeft,
    containerRef: scrollContainerRef,
  } = useTableScroll({
    enabled: !nested,
  });

  const virtualScrollEnabled = useMemo(
    () => !!(scroll?.virtualized && scroll?.y),
    [scroll?.virtualized, scroll?.y],
  );

  /** Feature: Column fixed */
  const actionConfig = useMemo(
    () => ({
      hasDragOrPinHandle: !!draggable?.enabled || !!pinnable?.enabled,
      dragOrPinHandleFixed: !!draggable?.fixed || !!pinnable?.fixed,
      dragOrPinHandleType: draggable?.enabled
        ? ('drag' as const)
        : pinnable?.enabled
          ? ('pin' as const)
          : undefined,
      hasExpansion: !!expandable,
      expansionFixed: !!expandable?.fixed,
      hasSelection: !!rowSelection,
      selectionFixed: !!rowSelection?.fixed,
      hasToggleable: !!toggleable?.enabled,
      toggleableMinWidth: toggleable?.minWidth ?? TOGGLEABLE_COLUMN_WIDTH,
      toggleableFixed: !!toggleable?.fixed,
      hasCollectable: !!collectable?.enabled,
      collectableMinWidth: collectable?.minWidth ?? COLLECTABLE_COLUMN_WIDTH,
      collectableFixed: !!collectable?.fixed,
    }),
    [
      collectable?.enabled,
      collectable?.minWidth,
      collectable?.fixed,
      draggable?.enabled,
      draggable?.fixed,
      pinnable?.enabled,
      pinnable?.fixed,
      expandable,
      rowSelection,
      toggleable?.enabled,
      toggleable?.minWidth,
      toggleable?.fixed,
    ],
  );

  const fixedOffsetsState = useTableFixedOffsets({
    actionConfig,
    columns: columnsWithRightControls as TableColumn[],
    getResizedColumnWidth: columnState.getResizedColumnWidth,
  });

  /** Feature: Drag n Drop */
  // Listens before `@hello-pangea/dnd` does, which ends the drag and with it
  // this listener.
  const handleBeforeCapture = useCallback(() => {
    window.addEventListener('keydown', stopEscapePropagation, true);
  }, []);

  const handleDragEnd = useCallback(
    (result: DropResult) => {
      releaseEscape();

      if (!result.destination || !draggable) return;

      const sourceIndex = result.source.index;
      const destIndex = result.destination.index;

      if (sourceIndex === destIndex) return;

      const newData = [...dataSource];
      const [removed] = newData.splice(sourceIndex, 1);

      newData.splice(destIndex, 0, removed);

      draggable.onDragEnd?.(newData, {
        draggingId: result.draggableId,
        fromIndex: sourceIndex,
        toIndex: destIndex,
      });
    },
    [dataSource, draggable],
  );

  const draggableState = useMemo(
    () =>
      draggable
        ? {
            enabled: draggable.enabled,
            fixed: draggable.fixed,
          }
        : undefined,
    [draggable],
  );

  const pinnableState = useMemo(
    () =>
      pinnable
        ? {
            enabled: pinnable.enabled,
            fixed: pinnable.fixed,
            pinnedRowKeys: pinnable.pinnedRowKeys,
            onPinChange: pinnable.onPinChange,
          }
        : undefined,
    [pinnable],
  );

  const toggleableState = useMemo(
    () =>
      toggleable
        ? {
            enabled: toggleable.enabled,
            fixed: toggleable.fixed,
            isRowDisabled: toggleable.isRowDisabled,
            onToggleChange: toggleable.onToggleChange,
            title: toggleable.title,
            toggledRowKeys: toggleable.toggledRowKeys,
          }
        : undefined,
    [toggleable],
  );

  const collectableState = useMemo(
    () =>
      collectable
        ? {
            enabled: collectable.enabled,
            collectedRowKeys: collectable.collectedRowKeys,
            fixed: collectable.fixed,
            isRowDisabled: collectable.isRowDisabled,
            onCollectChange: collectable.onCollectChange,
            title: collectable.title,
          }
        : undefined,
    [collectable],
  );

  /** Context values */
  const contextValue = useMemo(
    () => ({
      actions: actions as TableContextValue['actions'],
      collectable: collectableState,
      columnState,
      dataSource,
      draggable: draggableState,
      emptyProps,
      expansion: expansionState as TableContextValue['expansion'],
      fixedOffsets: fixedOffsetsState,
      highlight: highlightValue,
      isContainerReady,
      isInsideExpandedContentArea: nested,
      isScrollingHorizontally: isScrollingHorizontally,
      loading,
      loadingRowsCount,
      pagination: pagination || undefined,
      pinnable: pinnableState,
      resizable,
      resizeStrategy,
      rowState: rowState as TableContextValue['rowState'],
      rowHeight,
      scroll,
      scrollContainerRef,
      selection: selectionState as TableContextValue['selection'],
      separatorAtRowIndexes,
      size,
      sorting: sortingState,
      toggleable: toggleableState,
      transitionState,
      virtualScrollEnabled,
      zebraStriping,
    }),
    [
      actions,
      collectableState,
      columnState,
      dataSource,
      draggableState,
      emptyProps,
      expansionState,
      fixedOffsetsState,
      highlightValue,
      isContainerReady,
      isScrollingHorizontally,
      loading,
      loadingRowsCount,
      nested,
      pagination,
      pinnableState,
      resizable,
      resizeStrategy,
      rowState,
      rowHeight,
      scroll,
      scrollContainerRef,
      selectionState,
      separatorAtRowIndexes,
      size,
      sortingState,
      toggleableState,
      transitionState,
      virtualScrollEnabled,
      zebraStriping,
    ],
  );

  const dataContextValue = useMemo(
    () => ({
      columns: columnsWithRightControls as TableColumn[],
      dataSource,
    }),
    [columnsWithRightControls, dataSource],
  );

  const superContextValue = useMemo(
    () => ({
      containerWidth: containerWidth,
      getResizedColumnWidth: columnState.getResizedColumnWidth,
      scrollLeft: scrollLeft,
      expansionLeftPadding: expansionState?.expansionLeftPadding ?? 0,
      hasDragOrPinHandleFixed:
        (!!draggable?.enabled && draggable.fixed) ||
        (!!pinnable?.enabled && pinnable.fixed),
    }),
    [
      scrollLeft,
      expansionState?.expansionLeftPadding,
      containerWidth,
      columnState.getResizedColumnWidth,
      draggable?.enabled,
      draggable?.fixed,
      pinnable?.enabled,
      pinnable?.fixed,
    ],
  );

  /** Computed styles */
  const scrollContainerStyle = useMemo<React.CSSProperties>(() => {
    const containerStyle: React.CSSProperties = {};

    if (minHeight) {
      containerStyle.minHeight = minHeight;
    }

    return containerStyle;
  }, [minHeight]);

  const tableStyle = useMemo<React.CSSProperties>(() => {
    const baseStyle: React.CSSProperties = {};

    if (fullWidth) {
      baseStyle.width = '100%';
    }

    return baseStyle;
  }, [fullWidth]);

  /** Scroll Container Ref */
  const droppableInnerRefSetter = useRef<
    ((instance: HTMLDivElement | null) => void) | null
  >(null);

  // Handler for Scrollbar's onViewportReady - composes with handleViewportReady and droppable innerRef
  const handleScrollbarViewportReady = useCallback(
    (
      viewport: HTMLDivElement,
      instance?: Parameters<typeof handleViewportReady>[1],
    ) => {
      handleViewportReady(viewport, instance);

      // Also set droppable innerRef to viewport element for DnD
      if (droppableInnerRefSetter.current) {
        droppableInnerRefSetter.current(viewport);
      }
    },
    [handleViewportReady],
  );

  // Scrollbar events for OverlayScrollbars
  const scrollbarEvents = useMemo(
    () => ({
      scroll: handleScrollbarScroll,
    }),
    [handleScrollbarScroll],
  );

  /** Feature: bulk actions */
  const bulkActionsConfig = useMemo(() => {
    if (!selectionState || selectionState.mode !== 'checkbox') {
      return null;
    }

    const checkboxConfig =
      selectionState.config as TableRowSelectionCheckbox<T>;

    return {
      enabled:
        !!checkboxConfig.bulkActions && selectionState.selectedRowKeys.length,
      bulkActions: checkboxConfig.bulkActions as TableBulkActionsType,
      onClearSelection: () => checkboxConfig.onChange([], null, []),
      selectedRowKeys: selectionState.selectedRowKeys,
    };
  }, [selectionState]);

  const [isBulkActionsFixed, setIsBulkActionsFixed] = useState(false);

  useEffect(() => {
    if (!bulkActionsConfig?.enabled) {
      return;
    }

    const calculateFixedState = () => {
      const { current: hostEl } = hostRef;

      if (!hostEl) return;

      const hostRect = hostEl.getBoundingClientRect();
      const paginationHeightWithPx = hostEl.style.getPropertyValue(
        '--mzn-table-pagination-height',
      );

      const paginationHeight = paginationHeightWithPx
        ? Number(paginationHeightWithPx.replace('px', ''))
        : 0;

      const viewportHeight = window.innerHeight;

      const bottomSpacing = getNumericCSSVariablePixelValue(
        `--${spacingPrefix}-padding-vertical-relaxed`,
      );

      const bulkActionsFixedBottom = viewportHeight - bottomSpacing;

      const shouldBeFixed =
        hostRect.bottom > viewportHeight + paginationHeight &&
        hostRect.top < bulkActionsFixedBottom;

      setIsBulkActionsFixed(shouldBeFixed);

      if (shouldBeFixed) {
        /** Table 不一定在 viewport 中間 */
        const centerLeft = hostRect.left + hostRect.width / 2;

        hostEl.style.setProperty(
          '--mzn-bulk-actions-fixed-left',
          `${centerLeft}px`,
        );
      }
    };

    /** @NOTE 如果覺得位置更新的不夠即時，再把 throttle 拔掉 (目前先以減少觸發次數做效能優化) */
    const throttledCalculateFixedState = throttle(calculateFixedState, 50);

    calculateFixedState();

    window.addEventListener('scroll', throttledCalculateFixedState, false);
    window.addEventListener('resize', throttledCalculateFixedState, false);

    return () => {
      throttledCalculateFixedState.cancel();
      window.removeEventListener('scroll', throttledCalculateFixedState, false);
      window.removeEventListener('resize', throttledCalculateFixedState, false);
    };
  }, [bulkActionsConfig?.enabled]);

  /** Get Dynamic Pagination Height */
  const paginationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const { current: paginationEl } = paginationRef;

    if (paginationEl) {
      const resizeObserver = new ResizeObserver(() => {
        hostRef.current?.style.setProperty(
          '--mzn-table-pagination-height',
          `${paginationEl.offsetHeight}px`,
        );
      });

      resizeObserver.observe(paginationEl);

      return () => {
        resizeObserver.disconnect();
      };
    }

    return;
  }, []);

  /** Expose the table's own width for the intrinsic sizer (see core table styles) */
  const tableRef = useRef<HTMLTableElement | null>(null);

  useEffect(() => {
    const { current: tableEl } = tableRef;

    if (nested || !tableEl) return;

    const resizeObserver = new ResizeObserver(() => {
      hostRef.current?.style.setProperty(
        '--mzn-table-intrinsic-width',
        `${tableEl.scrollWidth}px`,
      );
    });

    resizeObserver.observe(tableEl);

    return () => {
      resizeObserver.disconnect();
    };
  }, [nested]);

  /** Main render */
  const renderMainTable = (droppableProvided?: DroppableProvided) => {
    if (droppableProvided) {
      droppableInnerRefSetter.current = droppableProvided.innerRef;
    } else {
      droppableInnerRefSetter.current = null;
    }

    return (
      <TableContext value={contextValue}>
        <TableDataContext value={dataContextValue}>
          <div
            className={cx(classes.host, className)}
            ref={composedHostRef}
            style={style}
            {...restProps}
          >
            <Scrollbar
              {...droppableProvided?.droppableProps}
              className={
                cx(
                  !nested && classes.scrollArea,
                  !nested &&
                    reserveScrollbarSpace &&
                    classes.scrollAreaReserveScrollbar,
                  sticky && classes.sticky,
                ) || undefined
              }
              defer={false}
              disabled={nested}
              events={scrollbarEvents}
              maxHeight={scroll?.y}
              onViewportReady={handleScrollbarViewportReady}
              options={scrollbarOptions}
              style={scrollContainerStyle}
            >
              <table
                className={cx(
                  classes.root,
                  size === 'sub' ? classes.sub : classes.main,
                )}
                ref={tableRef}
                style={tableStyle}
              >
                <TableColGroup />
                {showHeader && <TableHeader />}
                <TableBody />
                {droppableProvided?.placeholder ? (
                  <tbody>{droppableProvided.placeholder}</tbody>
                ) : null}
              </table>
            </Scrollbar>
            {!nested && (
              <svg
                aria-hidden="true"
                className={classes.intrinsicSizer}
                focusable="false"
              />
            )}
            {pagination && (
              <TablePaginationComponent {...pagination} ref={paginationRef} />
            )}
            {bulkActionsConfig?.enabled ? (
              <TableBulkActions
                bulkActions={bulkActionsConfig.bulkActions}
                isFixed={isBulkActionsFixed}
                onClearSelection={bulkActionsConfig.onClearSelection}
                selectedRowKeys={bulkActionsConfig.selectedRowKeys}
              />
            ) : null}
          </div>
        </TableDataContext>
      </TableContext>
    );
  };

  if (nested) {
    return renderMainTable();
  }

  return (
    <DragDropContext
      onBeforeCapture={handleBeforeCapture}
      onDragEnd={handleDragEnd}
    >
      <Droppable droppableId="mzn-table-dnd">
        {(provided) => (
          <TableSuperContext value={superContextValue}>
            {renderMainTable(provided)}
          </TableSuperContext>
        )}
      </Droppable>
    </DragDropContext>
  );
}

export default Table;
