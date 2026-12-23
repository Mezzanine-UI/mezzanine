# table 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族只有一個元件：`table`，共 105 筆 diff。11 個 cluster 涵蓋全部 105 筆，沒有重複計算（81 + 2 + 1 + 4 + 3 + 4 + 1 + 2 + 2 + 1 + 4）。

各 category 筆數：

| category             | 筆數 | cluster                                   |
| -------------------- | ---- | ----------------------------------------- |
| `ng-missing-feature` | 86   | table-1（81）、table-5（3）、table-9（2） |
| `ng-bug`             | 9    | table-3（1）、table-4（4）、table-6（4）  |
| `ng-extra-api`       | 5    | table-10（1）、table-11（4）              |
| `react-bug`          | 3    | table-2（2）、table-7（1）                |
| `story-mismatch`     | 2    | table-8（2）                              |

需要使用者決定的 cluster 有 7 個：table-1、table-2、table-5、table-7、table-9、table-10、table-11。其中 table-10、table-11 是 breaking change。

所有結論都來自已存的 report、已存的 DOM tree 與原始碼閱讀。沒有執行任何程式，修法的實際執行結果尚未驗證。

## 總表

| ID       | 元件  | 標題                                                                                      | 筆數 | category             | breaking | 需要決定 | effort | 信心   | verdict   |
| -------- | ----- | ----------------------------------------------------------------------------------------- | ---- | -------------------- | -------- | -------- | ------ | ------ | --------- |
| table-1  | table | drag handle span 缺少鍵盤拖曳屬性（`role` / `tabindex` / `aria-describedby`）             | 81   | `ng-missing-feature` | 否       | 是       | L      | high   | confirmed |
| table-2  | table | React header 先畫 drag/pin 再畫 expand，body 卻相反                                       | 2    | `react-bug`          | 否       | 是       | S      | high   | corrected |
| table-3  | table | Angular 在 fixed 的 selection header cell 多加 `header__cell--fixed`                      | 1    | `ng-bug`             | 否       | 否       | S      | high   | corrected |
| table-4  | table | header 全選 checkbox 沒有 `aria-disabled=false`                                           | 4    | `ng-bug`             | 否       | 否       | S      | high   | confirmed |
| table-5  | table | 最後一個 data column 與 toggleable/collectable column 沒有 resize handle                  | 3    | `ng-missing-feature` | 否       | 是       | M      | high   | confirmed |
| table-6  | table | pagination nav 外多包一層 `div.mzn-table__pagination`                                     | 4    | `ng-bug`             | 否       | 否       | S      | high   | corrected |
| table-7  | table | 單值 Slider handle 的 `aria-label`：React「Slider Handler -1」、Angular「Slider Handler」 | 1    | `react-bug`          | 否       | 是       | S      | high   | corrected |
| table-8  | table | Angular 有 `LoadingWithRowState`，沒有 React 的 `LoadingWithRecordCallbacks` story        | 2    | `story-mismatch`     | 否       | 否       | M      | medium | confirmed |
| table-9  | table | Angular 未實作 virtual scrolling，story 是改名的 placeholder                              | 2    | `ng-missing-feature` | 否       | 是       | L      | high   | corrected |
| table-10 | table | Angular 專屬的 `emptyText` input；React 一律渲染 Empty                                    | 1    | `ng-extra-api`       | 是       | 是       | S      | high   | confirmed |
| table-11 | table | Angular 專屬的 selection / expansion / sort 簡寫 API                                      | 4    | `ng-extra-api`       | 是       | 是       | M      | high   | confirmed |

## 各 cluster 詳述

### table-1 drag handle span 缺少鍵盤拖曳屬性（role / tabindex / aria-describedby）

**涵蓋的 diff**

- 筆數：81（kind：`attr`）。9 列 x 3 個屬性 x 3 個 story。
- Stories：Combined、Draggable Rows、Draggable Rows With Refetch（每個 story 27 筆）。
- 範例路徑：
  - `Draggable Rows //div[1]/div[0]/div[0]/table[0]/tbody[2]/tr[0]/td[0]/span[0]@role` react: `button` / angular: (none)
  - `Draggable Rows .../tr[0]/td[0]/span[0]@tabindex` react: `0` / angular: (none)
  - `Combined .../tbody[2]/tr[0]/td[1]/span[0]@aria-describedby` react: `<id>` / angular: (none)

**根因**

React 把 `@hello-pangea/dnd` 的 `dragHandleProps` 展開到 handle span 上，因此 span 帶有 `role=button`、`tabindex=0`、`aria-describedby`（鍵盤的 lift / move / drop，以及給 screen reader 的操作說明）。Angular 使用 CDK drag-drop：`cdkDragHandle` 放在整個 `td` 上，span 沒有任何屬性，而且 CDK 沒有鍵盤拖曳。harness 會丟掉 `data-rfd-*`，但保留這三個屬性。

**證據**

- `packages/react/src/Table/components/TableDragOrPinHandleCell.tsx:99`
- `packages/react/src/Table/components/TableRow.tsx:215`
- `packages/ng/table/table.component.ts:593-612`
- `tools/parity/normalize.ts:110`

**修法**

把 `cdkDragHandle` 移到 span 上，給 span `role=button`、`tabindex=0`，以及指向一個視覺隱藏說明元素的 `aria-describedby`。實作鍵盤重新排序（Space 拿起 / 放下、ArrowUp / ArrowDown 移動、Escape 取消）與 live announcement，放下時與指標拖放一樣呼叫 `draggable.onDragEnd`。

**要改的檔案**

- `packages/ng/table/table.component.ts`
- `packages/ng/table/table.component.spec.ts`

**對使用端的影響**

每一個可拖曳的列多一個可聚焦的 handle（每列多一個 tab stop），列可以用鍵盤重新排序。拖曳只能從 handle 圖示開始，不再是整個 40px 的 cell。非 breaking。

**驗證方式**

- 單元測試：Space / Arrow / Escape 的重新排序行為，以及 `onDragEnd` 的 payload。
- 重跑 table 的 parity（Draggable Rows、Draggable Rows With Refetch、Combined）。
- 真實瀏覽器中搭配 screen reader 做鍵盤檢查。

**共用根因**

無。

**驗證者的意見**

重新計數後三個 story 各 27 筆 attr diff，共 81 筆。引用的行號正確。待決問題應補上兩項前例：

- Vue 已經手寫了鍵盤 lift / move / drop 與相同的 announcement（`packages/vue/table/use-table-drag-and-drop.ts:340-372`、`430-437`），Angular 可以移植。
- `DEVIATIONS.md:54` 是窄範圍 `ignored` 規則的前例。

**待決問題**

問題：React 的可拖曳列透過 `@hello-pangea/dnd` 可以用鍵盤操作（handle 是可聚焦的 `role=button`，附操作說明）。Angular 的 CDK drag 不支援鍵盤。這 81 筆 handle 屬性 diff 要怎麼關掉？

選項與後果：

1. 在 Angular 實作鍵盤重新排序。後果：真正的無障礙 parity，diff 歸零；工作量超過一天，要自己維護與測試鍵盤與 announcement 的程式碼，既有畫面每列多一個 tab stop。
2. 只加上三個屬性。後果：不到一小時就能讓 diff 歸零，但 handle 會自稱是可聚焦的按鈕，鍵盤操作卻沒有任何作用，屬於無障礙的倒退。
3. 記錄為 deviation。後果：不改程式碼，Angular 維持只支援滑鼠與觸控。deviation 的 key 是 `(table, story, attr)`，因此也會把這三個 story 的其他 attr diff 全部隱藏，除非 harness 先有更窄的規則。

建議：實作鍵盤重新排序。這是唯一真正補上缺口而不是把它藏起來的選項；只加屬性的做法對輔助科技使用者來說比現況更糟。

### table-2 React header 先畫 drag/pin 再畫 expand，body 卻相反

**涵蓋的 diff**

- 筆數：2（kind：`attr`）。
- Stories：Combined。
- 範例路徑：
  - `Combined //div[1]/div[0]/div[0]/table[0]/thead[1]/tr[0]/th[0]@class` react: `mzn-table__drag-or-pin-handle-cell mzn-table__header__cell` / angular: `mzn-table__expand-cell mzn-table__header__cell`
  - `Combined .../thead[1]/tr[0]/th[1]@class` react: `mzn-table__expand-cell ...` / angular: `mzn-table__drag-or-pin-handle-cell ...`

**根因**

React 的 `TableHeader` 與 `TableColGroup` 先渲染 drag/pin 再渲染 expand，而 React 的 `TableRow` 與 `useTableFixedOffsets` 把 expand 放在前面。Vue 完全照抄 React（header 與 colgroup 是 drag 在前，row 是 expand 在前）。Angular 在 colgroup、header、body 都是 expand 在前。兩個欄位都是 40px，兩個 header cell 都是空的，所以只有在同時啟用兩者的 Combined story 看得到 `th` class 對調。

**證據**

- `packages/react/src/Table/components/TableHeader.tsx:270-272`
- `packages/react/src/Table/components/TableColGroup.tsx:83-107`
- `packages/react/src/Table/components/TableRow.tsx:410-412`
- `packages/react/src/Table/hooks/useTableFixedOffsets.ts:161-172`
- `packages/vue/table/table-header.vue:169-177`

**修法**

由使用者決定。優先做法：對調 React `TableHeader` 的兩個呼叫，以及 `TableColGroup` 的兩個 col push，並在 Vue 的 `table-header.vue` 與 `table-col-group.vue` 做同樣的對調；Angular 不動。替代做法：只在 Angular template 對調兩個 header `th` 區塊（diff 歸零、沒有可見變化，但 Angular 會繼承 React 的 header / body 不一致）。

**要改的檔案**

- `packages/react/src/Table/components/TableHeader.tsx`
- `packages/react/src/Table/components/TableColGroup.tsx`
- `packages/react/src/Table/components/TableHeader.spec.tsx`
- `packages/vue/table/table-header.vue`
- `packages/vue/table/table-col-group.vue`
- `packages/vue/table/table.spec.ts`

**對使用端的影響**

一般情況沒有影響（兩個 header cell 都是空的，寬度都是 40px）。只有在 `expandable.fixed` 或 `draggable/pinnable.fixed` 只設定其中一個時，sticky header cell 的位置會改變，與 body 對齊。非 breaking。

**驗證方式**

- React 單元測試：同時啟用 draggable 與 expandable 時，header cell 的順序等於 body cell 的順序。
- 重跑 table Combined 的 parity。

**共用根因**

無。

**驗證者的意見**

diff 與行號正確，但「header 是唯一的例外」這個說法不完整：React 的 `TableColGroup` 也是 drag 在前，所以 React 內部是 2（header、colgroup）對 2（body、fixed offsets）。Vue 照抄 React 的 header 順序（`table-header.vue:169-177`），因此修 React 也必須改 Vue；原本的 filesToChange 漏了這一點（上面的清單已補上）。

**待決問題**

問題：React（以及照抄它的 Vue）在 table header 與 colgroup 把 drag/pin 欄放在 expand 欄之前，在 body 列與 fixed offset 計算中卻放在之後。Angular 全部都是 expand 在前。要改哪一邊來關掉這 2 筆 header class diff？

選項與後果：

1. 修正 React 與 Vue 的 header / colgroup 順序。後果：三個 port 的 header 都與 body 一致；需要改 `packages/react` 與 `packages/vue` 並寫 release note；除非其中一欄是 fixed，否則沒有可見變化。Angular 不動。
2. 讓 Angular 照抄 React 的 header 順序。後果：在 Angular template 對調兩個區塊即可讓 diff 歸零，目前看不出差別（兩個 header cell 都是空的、40px）；但 Angular 會繼承 header / body 不一致，當其中一欄是 fixed 時 sticky header cell 會錯位。
3. 記錄為 deviation。後果：不改程式碼；`(table, Combined, attr)` 這一列也會隱藏 Combined story 的其他所有 attr diff。

建議：修正 React 與 Vue。body 的順序是使用者實際看到的，也是 offset 計算所假設的，而且這個變更看不出來。如果現在不想動 React / Vue，Angular 的對調可以當作安全的過渡做法，因為兩個 header cell 都是空的。

### table-3 Angular 在 fixed 的 selection header cell 多加 header\_\_cell--fixed

**涵蓋的 diff**

- 筆數：1（kind：`attr`）。
- Stories：Combined。
- 範例路徑：
  - `Combined //div[1]/div[0]/div[0]/table[0]/thead[1]/tr[0]/th[2]@class` react: `mzn-table__cell--fixed mzn-table__cell--fixed-start mzn-table__header__cell mzn-table__selection-cell` / angular: 相同，另外多 `mzn-table__header__cell--fixed`

**根因**

React 只在 data column 的 header cell 加上 `classes.headerCellFixed`（`TableHeader.tsx:242`）；`TableSelectionCell` 與 `TableExpandCell` 從不加。Angular 的 `headerSelectionCellClass` 與 `headerExpandCellClass` 在欄位為 fixed 時會加。core 確實有這個 class 的樣式（`position: sticky`、`z-index: 2`、header 背景色），但 fixed-start 的 header cell 已經從 `header__cell` 與 `cell--fixed-start` 取得相同的值，所以兩邊的 computed style 完全相同。

**證據**

- `packages/react/src/Table/components/TableHeader.tsx:242`
- `packages/react/src/Table/components/TableSelectionCell.tsx:93-101`
- `packages/ng/table/table.component.ts:2115`
- `packages/ng/table/table.component.ts:2141`
- `packages/core/src/table/_table-styles.scss:254-259`

**修法**

從 `headerSelectionCellClass` 與 `headerExpandCellClass` 移除 `headerCellFixed`（expand 那一個是同一個 bug，只是目前沒有 story 觸發）。toggleable、collectable、actions 的 header 保留這個 class，因為 React 是透過 data column 的路徑渲染它們。

**要改的檔案**

- `packages/ng/table/table.component.ts`
- `packages/ng/table/table.component.spec.ts`

**對使用端的影響**

無。非 breaking。

**驗證方式**

- 單元測試：`fixed: true` 時 header selection / expand cell 的 class 清單。
- 重跑 table Combined 的 parity，`thead th[2]` 不得出現新的 style diff（`z-index`、`position`、`background-color` 不變）。

**共用根因**

無。

**驗證者的意見**

diff、筆數與修法都成立。原分析說這個 class「在 core SCSS 沒有任何規則」是錯的：`_table-styles.scss:254-259` 有 `.mzn-table__header__cell--fixed` 的樣式（`position: sticky; z-index: 2;` 與 header 背景色）。結論仍然成立，因為已存的 tree 顯示兩邊在該 `th` 上的 computed style 相同（`z-index` 2、sticky、相同背景色）。

### table-4 header 全選 checkbox 沒有 aria-disabled=false

**涵蓋的 diff**

- 筆數：4（kind：`attr`）。
- Stories：Combined、With Bulk Actions、With Destructive Only Bulk Actions、With Row Selection。
- 範例路徑：
  - `With Row Selection //div[1]/div[0]/div[0]/table[0]/thead[1]/tr[0]/th[0]/div[0]/div[0]/label[0]/div[0]/div[0]/input[0]@aria-disabled` react: `false` / angular: (none)

**根因**

React 的 `TableSelectionCell` 把 `disabled` 預設為 `false`，並一律傳給 `Checkbox`，`Checkbox` 渲染 `aria-disabled={disabled}`。Angular 的 `MznCheckbox` 只有在 `disabled` input 被明確設定時才渲染 `aria-disabled`；table 的 header checkbox 綁了 `ngModel` 與 `indeterminate`，但沒有綁 `disabled`（body 的 checkbox 有綁）。

**證據**

- `packages/react/src/Table/components/TableSelectionCell.tsx:38`
- `packages/react/src/Table/components/TableSelectionCell.tsx:84`
- `packages/react/src/Checkbox/Checkbox.tsx:390`
- `packages/ng/table/table.component.ts:381-386`
- `packages/ng/checkbox/checkbox.component.ts:435-441`

**修法**

在 table template 的 header `mznCheckbox` 綁上 `[disabled]="false"`，讓它和 React 一樣渲染 `aria-disabled="false"`。

**要改的檔案**

- `packages/ng/table/table.component.ts`
- `packages/ng/table/table.component.spec.ts`

**對使用端的影響**

無。非 breaking。

**驗證方式**

- 單元測試：header checkbox 的 input 有 `aria-disabled="false"`。
- 重跑 table 的 parity。

**共用根因**

無。

**驗證者的意見**

重新計數為 4 筆（Combined、With Bulk Actions、With Destructive Only Bulk Actions、With Row Selection）。`disabled` input 為 undefined 時 Checkbox 的 `ariaDisabled` 回傳 null（`checkbox.component.ts:435-441`）；body 的 checkbox 有綁 `[disabled]` 且沒有 diff，所以在 header checkbox 上與 `ngModel` 並用同樣的綁定是安全的。

### table-5 最後一個 data column 與 toggleable/collectable column 沒有 resize handle

**涵蓋的 diff**

- 筆數：3（kind：`missing`）。
- Stories：Combined。
- 範例路徑：
  - `Combined //div[1]/div[0]/div[0]/table[0]/thead[1]/tr[0]/th[7]/div[1]` react: `div.mzn-table__resize-handle` / angular: (none)
  - `Combined .../th[8]/div[1]` react: resize handle / angular: (none)
  - `Combined .../th[9]/div[1]` react: resize handle / angular: (none)

**根因**

React 把 toggleable、collectable、actions 併入欄位清單（`columnsWithRightControls`），header、resize handle 與 `sanitizeColumnWidths` 都使用這份清單，所以除了合併後的最後一欄（actions）之外，每一欄都有 handle。Angular 把右側控制欄留在 `columns()` 之外：handle 只在 data column 的迴圈中渲染，跳過最後一個 data column，右側控制欄的 `th` 區塊沒有 handle。

**證據**

- `packages/react/src/Table/Table.tsx:235-284`
- `packages/react/src/Table/Table.tsx:523`
- `packages/react/src/Table/components/TableHeader.tsx:259-261`
- `packages/react/src/Table/components/TableResizeHandle.tsx:290-292`
- `packages/ng/table/table.component.ts:460-518`

**修法**

建立一份合併後的 resize 欄位清單（data column、toggleable、collectable、actions，連同它們的保留 key 與寬度），用於 handle 渲染、起始寬度快照、兩種 resize 策略與 `sanitizeColumnWidths`。在 toggleable / collectable（grow-table 時也包含 actions）的 header cell 渲染 handle。

**要改的檔案**

- `packages/ng/table/table.component.ts`
- `packages/ng/table/calculate-column-widths.ts`
- `packages/ng/table/table.resize.spec.ts`

**對使用端的影響**

`resizable` 開啟且有右側控制欄時，最後一個 data column 與 toggleable / collectable 欄變成可拖曳調整，`columnWidthsChange` 可能回報這些欄位的保留 key。非 breaking。

**驗證方式**

- resize 單元測試：有 toggleable / collectable / actions 時的 handle 數量、兩種策略下拖曳最後一個 data column、回報的 key。
- 重跑 table Combined 的 parity。
- 真實瀏覽器的拖曳檢查。

**共用根因**

無。

**驗證者的意見**

已存的 tree 證實：React 的 handle 在 `th[3]` 到 `th[9]`，Angular 在 `th[3]` 到 `th[6]`；缺的是 Tags（最後一個 data column）、Active（toggleable）、Favorite（collectable）。React 把合併清單傳給 header、handle 與 `sanitizeColumnWidths`（`Table.tsx:302-305`、`371`、`523`）。這一項確實需要決定。

**待決問題**

問題：在 React，只要有右側控制欄，resizable 的 table 也會在最後一個 data column 與 toggleable / collectable 欄放 resize handle（它們向 actions 欄借寬度）。Angular 沒有。Angular 要不要加上這個行為？

選項與後果：

1. 在 Angular 鏡像 React。後果：diff 歸零；既有同時使用 resizable 與 toggleable / collectable / actions 的 Angular 畫面會出現新的 handle，`columnWidthsChange` 可能帶有保留欄位的 key；含 resize 測試約半天。
2. 把 React 的行為視為非預期並在 React 移除。後果：對 React（與 Vue）使用者是可見的變更，這些欄位不能再調整寬度；需要改 React 並寫 release note。
3. 記錄為 deviation。後果：不改程式碼；`(table, Combined, missing)` 這一列會隱藏 Combined story 所有缺少節點的 diff。

建議：鏡像 React。React 是刻意把合併清單傳給 `sanitizeColumnWidths` 的；沒有這個行為時，只要有 actions 欄，最後一個 data column 就完全無法調整寬度。

### table-6 pagination nav 外多包一層 div.mzn-table\_\_pagination

**涵蓋的 diff**

- 筆數：4（kind：`tag`）。
- Stories：Create Delete Transition、With Bulk Actions、With Pagination、With Row Selection。
- 範例路徑：
  - `With Pagination //nav[2]` react: `nav` / angular: `div`
  - `With Row Selection //div[1]/nav[2]` react: `nav` / angular: `div`
  - `Create Delete Transition //div[2]/nav[2]` react: `nav` / angular: `div`

**根因**

React 把 Pagination 的 `nav` 直接渲染為 table host 的子節點，並透過 `paginationRef` 觀察它。Angular 用 `<div #paginationHost class="mzn-table__pagination">` 包住 `nav`；這個 class 在它自己的註解中寫著「not in core, defined locally」，而且任何地方都沒有對應的規則，這層 wrapper 只是 ResizeObserver 的目標。harness 在 tag 不一致時就停止，所以整個 pagination 子樹完全沒有被比較。

**證據**

- `packages/react/src/Table/Table.tsx:786`
- `packages/react/src/Table/components/TablePagination.tsx:12`
- `packages/ng/table/table.component.ts:908-927`
- `packages/ng/table/table.component.ts:2290`
- `packages/ng/table/table.component.ts:2351-2352`

**修法**

刪除 wrapper 與 `paginationWrapperClass`；把 `#paginationHost` 放到 `<nav mznPagination>` 上（`viewChild` 使用 `read: ElementRef`），讓高度觀察繼續運作。在 Angular 的 Create Delete Transition story 補上 React 有的 `renderResultSummary`。修完後預期在 With Pagination、With Row Selection、With Bulk Actions 浮現 6 筆 diff：React 的 page-size select `value="[object Object]"` 與 Angular 的 jumper button `type="button"`，每個 story 各一筆。

**要改的檔案**

- `packages/ng/table/table.component.ts`
- `packages/ng/table/table.component.spec.ts`
- `packages/ng/table/table.stories.ts`

**對使用端的影響**

無。wrapper 的 class 沒有樣式；只有使用端 CSS 直接選取 `.mzn-table__pagination` 時才會失效。非 breaking。

**驗證方式**

- 單元測試：`nav` 是 host 的直接子節點，且 `--mzn-table-pagination-height` 仍然會被寫入。
- 重跑 table 的 parity：4 筆 tag diff 消失，並且恰好出現 6 筆屬於 pagination 的 attr diff（三個 story 各有 `nav/li/.../div@value` 與 `nav/ul/.../button@type`）。

**共用根因**

`packages/ng/pagination/`（jumper button 的 `type` 屬性），以及 React 的 Select trigger 洩漏 `value="[object Object]"`（既有的 deviation 只涵蓋 `select` 與 `auto-complete`，不涵蓋 `table`）。兩者都屬於 pagination / select 家族，並決定 table 能不能歸零。

**驗證者的意見**

根因、筆數與修法都成立。原分析估計「約 45 筆被遮住的 diff」是錯的：它忽略了 harness 的 transparent-host 重新配對。在已存的 nav 子樹上重放 `diffTree` 的配對，結果是 8 筆：三個 story 各 2 筆 attr diff（屬於 pagination 家族），加上 Create Delete Transition 因為 story 缺少 `renderResultSummary` 而產生的 2 筆。

### table-7 單值 Slider handle 的 aria-label：React「Slider Handler -1」、Angular「Slider Handler」

**涵蓋的 diff**

- 筆數：1（kind：`attr`）。
- Stories：Loading。
- 範例路徑：
  - `Loading //div[0]/div[1]/div[0]/div[0]/div[2]/div[0]@aria-label` react: `Slider Handler -1` / angular: `Slider Handler`

**根因**

這不是 table 的缺陷：Loading story 內嵌了一個 Slider。React 以 `` `Slider Handler ${index}` `` 組出 label，單值 slider 呼叫 `getHandle(value, -1)`，把內部的 index -1 洩漏到 accessible name。Angular 對單一 handle 寫死為 `'Slider Handler'`。同一筆 diff 也出現在 slider 的 report。

**證據**

- `packages/react/src/Slider/Slider.tsx:231`
- `packages/react/src/Slider/Slider.tsx:602`
- `packages/ng/slider/slider.component.ts:174`
- `tools/parity/.out/slider/report.txt:54`

**修法**

在 slider 家族決定。二選一：React 在單值 slider 不再附加 index（label 為 `'Slider Handler'`，Vue 同步修改），或 Angular 照抄 `'Slider Handler -1'`。table 的這筆 diff 會隨該修正消失，不需要改任何 table 檔案。

**要改的檔案**

- `packages/react/src/Slider/Slider.tsx`
- `packages/react/src/Slider/Slider.spec.tsx`
- `packages/vue/slider/slider.vue`
- `packages/vue/slider/slider.spec.ts`
- `packages/ng/slider/slider.component.ts`

（實際要改哪些檔案取決於決定：修 React 時改 React 與 Vue 的檔案，Angular 照抄時只改 Angular 的檔案。）

**對使用端的影響**

被修改的那一邊，單值 slider handle 的 accessible name 會改變（修 React 則是 React 與 Vue，照抄則是 Angular）；使用端以舊 label 查詢的測試需要更新。與 table 本身無關。非 breaking。

**驗證方式**

- Slider 單元測試：單一 handle 的 `aria-label`。
- 重跑 slider 與 table Loading 的 parity。

**共用根因**

`packages/react/src/Slider/Slider.tsx` 與 `packages/ng/slider/slider.component.ts`。這一項由 slider 家族負責；修掉後 slider report 中相同的 diff 也會一併消失。

**驗證者的意見**

根因與行號成立（`Slider.tsx:231`、`602`；`slider.component.ts:174`；slider report 有相同的一組）。原分析漏了 Vue 照抄 React 的 label 並在 spec 中斷言它（`packages/vue/slider/slider.vue:560`、`slider.spec.ts:38`），所以建議的 React 修正也需要改 Vue。

**待決問題**

問題：React 的單值 Slider 把 handle 讀成「Slider Handler -1」（內部 index 洩漏到 `aria-label`）；Angular 是「Slider Handler」。哪一個 label 才正確？

選項與後果：

1. 修正 React，改成「Slider Handler」。後果：accessible name 比較乾淨；React（與 Vue）的小改動，使用端以舊 label 查詢的測試需要更新。
2. 讓 Angular 照抄「Slider Handler -1」。後果：只改 Angular 就能讓 diff 歸零，但 Angular 會繼承一個沒有意義的 label。
3. 為 slider 與 table 記錄 deviation。後果：不改程式碼；每個受影響的元件各需要一列，而且會隱藏那些 story 的其他 attr diff。

建議：修正 React。「-1」是實作細節，不是 label；range 的 handle 仍保留 0 / 1 的後綴。

### table-8 Angular 有 LoadingWithRowState，沒有 React 的 LoadingWithRecordCallbacks story

**涵蓋的 diff**

- 筆數：2（kind：`missing`、`extra`）。
- Stories：Loading With Record Callbacks、Loading With Row State。
- 範例路徑：
  - `Loading With Record Callbacks /` react: `data-display-table--loading-with-record-callbacks` / angular: null
  - `Loading With Row State /` react: null / angular: `data-display-table--loading-with-row-state`

**根因**

React 的 story 檔 export 了 `LoadingWithRecordCallbacks`（column render、actions、expandable、`rowSelection.getCheckboxProps` / `isSelectionDisabled` 與 `rowState`，全部在 loading 時讀取 record）。Angular 的 story 檔沒有這個 export，取而代之的是 Angular 專屬的 `LoadingWithRowState`，只涵蓋 loading 時的 `rowState`。

**證據**

- `packages/react/src/Table/Table.stories.tsx:1652-1746`
- `packages/ng/table/table.stories.ts:2576-2633`
- `packages/ng/table/table-types.ts:373-405`
- `packages/core/src/table/table.ts:361`

**修法**

把 `LoadingWithRecordCallbacks` 移植到 Angular stories，文字、按鈕與設定都相同，並刪除 `LoadingWithRowState`（它的 `rowState` 情境已包含在 React 的 story 中）。移植需要 `rowSelection.getCheckboxProps`，而 Angular 的 `TableRowSelectionCheckbox` 沒有這個欄位：新增這個 bundle 欄位（純新增，鏡像 core）。

**要改的檔案**

- `packages/ng/table/table.stories.ts`
- `packages/ng/table/table-types.ts`
- `packages/ng/table/table.component.ts`
- `packages/ng/table/table.component.spec.ts`

**對使用端的影響**

既有程式碼不受影響；`rowSelection` 多了一個 React 已有的 optional 欄位 `getCheckboxProps`。非 breaking。

**驗證方式**

- `yarn parity:stories` 不再顯示 table 的 story 不一致。
- 重跑 table 的 parity（新 story 的 skeleton 列可能出現新的 diff，需要再修）。
- 單元測試：`getCheckboxProps`，以及 loading 時 callback 不會被呼叫。

**共用根因**

無。

**驗證者的意見**

兩邊的 story 都讀過：React 的 `LoadingWithRecordCallbacks` 在 Angular 沒有對應 export；Angular 的 `LoadingWithRowState` 在 React 沒有對應 export。Angular 任何地方都沒有 `getCheckboxProps`（core 在 `table.ts:361`，React 在 `TableRow.tsx:125-130` 讀取），所以移植需要這個 bundle 欄位。它是新的公開欄位，交付時要列出。

信心為 medium。

### table-9 Angular 未實作 virtual scrolling，story 是改名的 placeholder

**涵蓋的 diff**

- 筆數：2（kind：`missing`、`extra`）。
- Stories：Virtual Scrolling、Virtual Scrolling (In Development)。
- 範例路徑：
  - `Virtual Scrolling /` react: `data-display-table--virtual-scrolling` / angular: null
  - `Virtual Scrolling (In Development) /` react: null / angular: `data-display-table--virtual-scrolling-in-development`

**根因**

React 透過 `@tanstack/react-virtual` 支援 `scroll.virtualized`（`useTableVirtualization`，以及 `TableBody` 中的 padding 列），它的 story 渲染 10,000 列。Angular 的 `TableScroll` 型別只有 `y`，元件忽略 `virtualized`（有 TODO 註解），story 是改名的 placeholder（`VirtualScrollingInDevelopment`），帶警告橫幅、100 列，而且所有列都在 DOM 中。

**證據**

- `packages/react/src/Table/hooks/useTableVirtualization.ts:5`
- `packages/react/src/Table/components/TableBody.tsx:157-228`
- `packages/react/src/Table/Table.stories.tsx:1770-1791`
- `packages/ng/table/table.component.ts:1821-1830`
- `packages/ng/table/table.stories.ts:2199-2256`

**修法**

在 Angular 的 `TableScroll` 加上 `scroll.virtualized`，並實作與 React 輸出相同的列視窗化（overscan 5、`aria-hidden` 的 padding 列、量測列高、virtualized 時不渲染 drag wrapper）。然後把 story 改名為 `VirtualScrolling`，使用 React 的 10,000 列資料與 `scroll { virtualized: true, y: 420 }`。

**要改的檔案**

- `packages/ng/table/table.component.ts`
- `packages/ng/table/table-types.ts`
- `packages/ng/table/table.stories.ts`
- `packages/ng/table/table.component.spec.ts`
- `packages/ng/package.json`

**對使用端的影響**

`scroll.virtualized` 開始生效（目前會被默默忽略，所有列都會渲染）；`@mezzanine-ui/ng` 可能多一個 runtime dependency。非 breaking。

**驗證方式**

- 單元測試：渲染的視窗範圍與 padding 列。
- 重跑 table 的 parity（Virtual Scrolling）。
- 真實瀏覽器以 10,000 列測試捲動、展開與 sticky header。

**共用根因**

無。

**驗證者的意見**

根因、證據與筆數成立（`TableScroll` 只有 `y`；TODO 在 `table.component.ts:1821-1826`；placeholder story）。原本的待決問題漏了最明顯的選項：`@tanstack/angular-virtual`，也就是與 React 的 `@tanstack/react-virtual`、Vue 的 `@tanstack/vue-virtual`（`packages/vue/package.json:52`）對應的官方 adapter（下面的選項已補上）。它的 peer range 無法離線確認。

**待決問題**

問題：Angular Table 忽略 `scroll.virtualized`，並附上一個 placeholder story。React 使用 `@tanstack/react-virtual`，Vue 使用 `@tanstack/vue-virtual`。Angular 要用什麼方式提供 virtual scrolling，才能關掉這 2 筆 story diff？

選項與後果：

1. 以 `@tanstack/angular-virtual` 實作。後果：官方 adapter，與 React、Vue 使用同一個引擎，列範圍與 padding 列可以一致；`@mezzanine-ui/ng` 多一個 dependency，它的 Angular peer range 必須對照支援的 Angular 版本確認；工作量超過一天。
2. 以 `@tanstack/virtual-core` 實作。後果：同一個引擎但不用 adapter（已經透過 React 與 Vue 的 adapter 存在於 `node_modules`）；signal 與 lifecycle 的接線要自己寫；仍然是新的直接 dependency；工作量超過一天。
3. 以 `@angular/cdk/scrolling` 實作。後果：沒有新 dependency（CDK 已經是 peer），也是程式碼中 TODO 原本的規劃；但 `CdkVirtualScrollViewport` 會強加自己的 wrapper DOM，而且不適合放在 OverlayScrollbars 內的 table；沒有額外的 deviation 就不太可能達到 DOM parity。
4. 手寫視窗化與 padding 列。後果：沒有 dependency，對 DOM parity 有完全的控制權；但範圍與量測邏輯變成專案要自己維護的程式碼。
5. 保留 placeholder 並記錄 deviation。後果：沒有這項功能；需要兩列經核可的 deviation（missing 與 extra story），Angular 使用端仍然無法 virtualize。

建議：和 React、Vue 一樣使用 TanStack 引擎。如果 `@tanstack/angular-virtual` 的 peer range 涵蓋支援的 Angular 版本就用它，否則用 `@tanstack/virtual-core`。兩者都能避開 CDK 的 wrapper DOM 與自製 virtualizer。

尚未確認的事項：`@tanstack/angular-virtual` 的 peer dependency range（未安裝，也沒有做網路查詢）。

### table-10 Angular 專屬的 emptyText input；React 一律渲染 Empty

**涵蓋的 diff**

- 筆數：1（kind：`input`）。
- Stories：`__api__`。
- 範例路徑：
  - `input.emptyText` react: missing / angular: present

**根因**

React 沒有 `emptyText` prop：沒有資料列時 `TableBody` 一律渲染 `<Empty size={size} {...emptyProps}>`（`emptyProps` 為 undefined 時也一樣）。Angular 只有在設定了 `emptyProps` 時才渲染 `MznEmpty`，否則把 `emptyText` input（預設 `'No data'`）以純文字印在空的 cell 中。

**證據**

- `packages/react/src/Table/components/TableBody.tsx:135-151`
- `packages/react/src/Table/typings.ts:36`
- `packages/ng/table/table.component.ts:1090`
- `packages/ng/table/table.component.ts:536-546`
- `packages/ng/table/table.component.spec.ts:386`

**修法**

移除 `emptyText` input 與它的 host attr reset；空的 cell 一律渲染 `<div mznEmpty>`，`size` 預設為 table 的 size，並像 React 一樣展開 `emptyProps` 的欄位。更新設定 `emptyText` 的 spec。

**要改的檔案**

- `packages/ng/table/table.component.ts`
- `packages/ng/table/table.component.spec.ts`
- `packages/ng/table/table.mdx`

**對使用端的影響**

Breaking。綁定 `[emptyText]` 的 template 無法編譯；沒有 `emptyProps` 的 table 會顯示 Empty 元件，而不是文字 `'No data'`。

**驗證方式**

- 單元測試：沒有 `emptyProps` 的空 table 以 table 的 size 渲染 `mznEmpty`。
- 重跑 table 的 parity（`__api__` 與 Empty State）。

**共用根因**

無。

**驗證者的意見**

React 的 `TableBody` 一律渲染 Empty，`size` 預設為 table 的 size（`TableBody.tsx:136-151`）；Angular 在沒有 `emptyProps` 時印出 `emptyText`（預設 `'No data'`），並把 Empty 的 size 預設為 `'main'`（`table.component.ts:536-546`、`1090`）。repo 內只有 table 的 spec 綁定 `emptyText`。breaking 與需要決定的標記屬實。

**待決問題**

問題：Angular Table 有一個 React 沒有的 `emptyText` input（預設 `'No data'`，純文字）；React 在沒有資料列時一律顯示 Empty 元件。要移除它嗎？

選項與後果：

1. 移除 `emptyText`，一律渲染 Empty。後果：鏡像 React 並關掉這筆 diff；對綁定 `emptyText` 的 template 是 breaking，所有沒有 `emptyProps` 的空 table 外觀都會改變。
2. 現在標記 deprecated，之後的 rc 再移除。後果：遷移比較平順，但 diff 會留到移除為止，這段期間預設的空狀態仍與 React 不同。
3. 保留並記錄 deviation。後果：使用端不用改；`(table, __api__, input)` 這一列會抑制 table 未來所有的 input diff，而且預設的空狀態渲染仍與 React 不同。

建議：移除。套件仍是 1.0.0-rc，鏡像規則禁止 Angular 專屬的 input，預設的空狀態也應該與 React 相同。

### table-11 Angular 專屬的 selection / expansion / sort 簡寫 API

**涵蓋的 diff**

- 筆數：4（kind：`input`、`output`）。1 個 input（`selectedRowKeys`）與 3 個 output。
- Stories：`__api__`。
- 範例路徑：
  - `input.selectedRowKeys` react: missing / angular: present
  - `output.selectedRowKeysChange` react: missing / angular: present
  - `output.expandedRowKeysChange` react: missing / angular: present

**根因**

React 只透過 bundle 提供 selection、expansion 與 sorting（`rowSelection.selectedRowKeys` / `onChange`、`expandable.onExpandedRowsChange`、`column.onSort`）。Angular 另外發明了 boolean 簡寫：`rowSelection` 與 `expandable` 接受 `true`，搭配 top-level 的 `selectedRowKeys` input，以及 `selectedRowKeysChange`、`expandedRowKeysChange`、`sortChange` 三個 output；後兩者會與 bundle callback 同時觸發。

**證據**

- `packages/react/src/Table/typings.ts:38`
- `packages/react/src/Table/typings.ts:97`
- `packages/core/src/table/table.ts:201`
- `packages/ng/table/table.component.ts:1871-1884`
- `packages/ng/table/table.component.ts:1929-1938`

**修法**

移除 `selectedRowKeys`、`selectedRowKeysChange`、`expandedRowKeysChange`、`sortChange`、`rowSelection` / `expandable` 的 boolean 形式，以及內部的 fallback selection state；只保留與 React 相同的 bundle callback。改寫使用簡寫的 spec。

**要改的檔案**

- `packages/ng/table/table.component.ts`
- `packages/ng/table/table.component.spec.ts`
- `packages/ng/table/table-context.ts`
- `packages/ng/table/table.mdx`

**對使用端的影響**

Breaking。使用 `[selectedRowKeys]`、`(selectedRowKeysChange)`、`(expandedRowKeysChange)`、`(sortChange)`、`[rowSelection]="true"` 或 `[expandable]="true"` 的 template 無法編譯，必須改用 `rowSelection.onChange`、`expandable.onExpandedRowsChange` 與 `column.onSort`。

**驗證方式**

- 單元測試：只透過 bundle callback 進行 selection、expansion 與 sorting。
- 重跑 table 的 parity（`__api__` 乾淨）。
- stories 與 specs 的 typecheck。

**共用根因**

無。

**驗證者的意見**

重新計數 API diff 共 5 筆：2 個 input（`emptyText` 屬於 table-10，`selectedRowKeys` 屬於這裡）與這裡的 3 個 output。Angular 在 `table.component.ts:1929-1938` 宣告的正是這些 output，並在 `1104`、`1871` 讓 `rowSelection` / `expandable` 接受 boolean。repo 內只有 `table.component.spec.ts` 使用簡寫，stories 沒有使用。breaking 與需要決定的標記屬實。

**待決問題**

問題：Angular Table 有 React 沒有的簡寫：`[rowSelection]="true"` / `[expandable]="true"`，加上 `selectedRowKeys` input 與 `selectedRowKeysChange`、`expandedRowKeysChange`、`sortChange` output。React 只有 bundle callback。這套簡寫要怎麼處理？

選項與後果：

1. 移除簡寫。後果：鏡像 React 並關掉 4 筆 diff；對所有使用它的 template 是 breaking，遷移是機械式的（把 handler 移進 `rowSelection` / `expandable` 物件與 `column.onSort`）。
2. 現在標記 deprecated，之後的 rc 再移除。後果：使用端有一段警告期；4 筆 diff 會留到移除為止。
3. 保留並記錄 deviation。後果：使用端不用改；key 為 `(table, __api__, input)` 與 `(table, __api__, output)` 的兩列會抑制 table 未來所有的 API diff，而且 Angular 保留了鏡像規則禁止的抽象。

建議：趁套件仍是 1.0.0-rc 時移除簡寫。它與 bundle API 重複，而且在這裡加 deviation 會讓 harness 看不到之後 table API 的任何漂移。

## 未涵蓋的 diff

無。`table` 實際 105 筆，已歸屬 105 筆，沒有 unaccounted，也沒有 accounting 落差。

## 報告看不到的差異

### 分析時的觀察

1. pagination 子樹目前完全沒有被比較：harness 在 `nav` / `div` 的 tag 不一致處就停止（table-6）。原分析估計四個有分頁的 story 中約有 45 筆被遮住的 diff（pagination-item 的 button 對 div、React select 的 `value="[object Object]"`、ellipsis item 的 class / style），全部屬於 pagination 家族。**這個數字已被驗證者更正為 8 筆**，見下方驗證者的 notes 第 2 點。無論數字為何，移除 wrapper 之後 table 的筆數都會上升，除非先修好 pagination。
2. 被遮住的 story 不一致：Angular 的 Create Delete Transition story 少了 `pagination.renderResultSummary`（`packages/ng/table/table.stories.ts:376-381`），React 有傳（`packages/react/src/Table/Table.stories.tsx:432-441`）。React 在清單之前渲染 `span.mzn-pagination__result-summary`，Angular 沒有。
3. `DEVIATIONS.md` 的列只以 `(component, story, kind)` 為 key（`tools/parity/deviations.ts:66`）：table 的一列 `__api__/input`，或某個 story 的 attr kind，會抑制該 kind 的所有 diff，而不只是被描述的那一筆。任何為 table 提出的 deviation 都需要先有更窄的 harness 規則。
4. Angular 在本地重新定義 table 的 bundle 型別（`packages/ng/table/table-types.ts`），沒有使用 core 的型別；API diff 只比較 top-level 名稱，所以 bundle 的漂移看不到：
   - `TableDraggable` 沒有 `fixed`（React 有 `draggable.fixed`；Angular 的 `isDragOrPinFixed` 忽略 drag，`table.component.ts:1171-1177`），卻有 Angular 專屬的 `fixedRowKeys`。
   - `TableRowSelectionCheckbox` 沒有 `getCheckboxProps`。
   - `TableScroll` 沒有 `virtualized`。
   - `rowSelection` 與 `expandable` 還接受 boolean。
5. 在 Angular，整個 40px 的 drag cell 都是 drag handle（`cdkDragHandle` 在 `td` 上，`table.component.ts:594-598`）；在 React 只有圖示的 span 是。
6. React 的 header / colgroup 順序（drag/pin、expand）與它的 body 順序（expand、drag/pin）是 React 內部的不一致，當兩欄中只有一欄是 fixed 時，sticky header cell 會錯位。沒有 story 設定這個組合，所以 report 中只看得到 class 對調。
7. Angular 的 `headerExpandCellClass` 和 selection header 一樣會加上 `header__cell--fixed`（`table.component.ts:2141`）；沒有 story 使用 `expandable.fixed`，所以 table-3 的這第二個實例目前沒有產生 diff。
8. `dataSource` 為空且沒有 `emptyProps` 時，React 渲染 Empty 元件，Angular 印出文字 `'No data'`。唯一的空狀態 story 有傳 `emptyProps`，所以預設渲染的差異不在 report 中（見 table-10）。
9. Angular 除了呼叫 `column.onSort` / `expandable.onExpandedRowsChange` 之外，還會 emit `sortChange` 與 `expandedRowKeysChange`（`table.component.ts:3424-3425`、`3594-3598`），兩者都接的使用端每次操作會收到兩次通知。
10. React 的 resize handle 監聽 `mousedown` / `mousemove`（`TableResizeHandle.tsx:249-288`），Angular 使用 pointer event 與 pointer capture（`table.component.ts:3892-3930`）。這不是 DOM diff，但觸控與手寫筆的 resize 只在 Angular 有效。

### 驗證者的 notes

1. 筆數：`diffs.json` 有 105 筆 diff，11 個 cluster 涵蓋全部，沒有重複計算（81 + 2 + 1 + 4 + 3 + 4 + 1 + 2 + 2 + 1 + 4）。沒有遺漏的 cluster。
2. 分析中「pagination wrapper 後面約有 45 筆被遮住的 diff」的觀察是錯的。在已存的 tree 上重放 `compare.ts` 的配對（包含 `MznPaginationItem` 的 transparent-host 重新配對）結果是 8 筆：With Pagination、With Row Selection、With Bulk Actions 各有 `nav/li/.../div@value`（React `'[object Object]'`、Angular 無）與 `nav/ul/.../button@type`（Angular `'button'`、React 無）；Create Delete Transition 有 2 筆，來自 Angular story 缺少 `renderResultSummary`。
3. 對計劃的影響：做完 table-6 之後，table 無法只靠 table 的檔案歸零。三筆 `value="[object Object]"` 是 React Select trigger 的洩漏；`DEVIATIONS.md` 只有 `select` 與 `auto-complete` 的列，key 以元件為單位，所以不涵蓋 `table`。這是 select / pagination 家族中要由使用者決定的事：修 React，或核可新的列（對 table 而言會是 `(table, story, attr)`，也會隱藏那些 story 的其他 attr diff）。
4. 這裡提出的每一個 React 端修正都要考慮 Vue 的狀態：Vue 照抄 React 的 header 順序（`table-header.vue` 與 `table-col-group.vue` 中 drag/pin 在 expand 之前），也照抄 React 的 `'Slider Handler -1'` label（`slider.vue:560`，在 `slider.spec.ts:38` 中斷言）。在 table-2 或 table-7 修 React，就必須在同一個變更中修改 Vue，否則 `yarn parity:vue` 會退步。
5. 使用者已經接受過、與這些決定相關的前例：Vue 手寫了 table 的 drag and drop，包含鍵盤重新排序與 announcement（`packages/vue/table/use-table-drag-and-drop.ts`）；Vue 以 `@tanstack/vue-virtual` 做 virtualize。`DEVIATIONS.md:54` 加上 `normalize.ts:110` 示範了如何記錄窄範圍的 harness 規則（`ignored` kind、單一屬性），而不是一列 `(component, story, kind)`。
6. 檢查時發現、API diff 看不到的 bundle 漂移：
   - Angular 的 `TablePagination` bundle（`packages/ng/table/table-types.ts:163-203`）把 page-size 的 callback 命名為 `onPageSizeChange`，React 是 `onChangePageSize`。
   - 同一個 bundle 沒有 `boundaryCount`、`siblingCount`、`itemRender`、`renderPageSizeOptionName`。
   - table template 只轉傳列出的欄位（`table.component.ts:910-926`），React 則展開所有 Pagination prop。
   - Angular 的 `emptyProps` 只轉傳 `title`、`type`、`size`、`description`。
   - 這些目前都沒有產生 diff。
7. 未驗證的事項：`@tanstack/angular-virtual` 的 peer dependency range（未安裝，沒有做網路查詢），以及所有提出的修法的執行期行為。沒有執行任何程式；所有檢查都來自已存的 report、已存的 tree 與原始碼閱讀。
