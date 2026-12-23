# cascader-autocomplete 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族有兩個元件：`cascader` 60 筆 diff、`auto-complete` 32 筆 diff，合計 92 筆，分成 10 個 cluster，每筆 diff 恰好歸入一個 cluster。

各 category 的筆數：

| category       | 筆數 | cluster                                                     |
| -------------- | ---- | ----------------------------------------------------------- |
| react-bug      | 67   | cascader-1（46）、cascader-2（11）、auto-complete-2（10）   |
| story-mismatch | 11   | auto-complete-1（11）                                       |
| ng-extra-api   | 7    | cascader-3（5）、auto-complete-5（1）、auto-complete-6（1） |
| ng-api-rename  | 5    | auto-complete-3（2）、auto-complete-4（3）                  |
| platform-limit | 2    | auto-complete-7（2）                                        |

10 個 cluster 全部需要 owner 決定。驗證結果：4 個 confirmed、6 個 corrected（驗證者修正了影響範圍、effort 或 breaking 判定，修正後的內容已寫入本文件），沒有 refuted、unverified 或低信心的 cluster。

資料來源是唯讀分析與唯讀審查：沒有改任何檔案，沒有執行 Storybook、parity、測試或 build。報告讀自 `tools/parity/.out/cascader` 與 `tools/parity/.out/auto-complete` 的既有產出。

## 總表

| ID              | 元件                              | 標題                                                                                               | 筆數 | category       | breaking | 需要決定 | effort | 信心 | verdict   |
| --------------- | --------------------------------- | -------------------------------------------------------------------------------------------------- | ---- | -------------- | -------- | -------- | ------ | ---- | --------- |
| cascader-1      | cascader                          | MznSelectTrigger 固定輸出 role=combobox 與 aria-expanded，React Cascader 的觸發 input 兩者皆無     | 46   | react-bug      | 否       | 是       | M      | high | confirmed |
| cascader-2      | cascader                          | React SelectTrigger 把 value 物件洩漏到觸發 div，成為 value="[object Object]"                      | 11   | react-bug      | 否       | 是       | M      | high | corrected |
| cascader-3      | cascader（3）、auto-complete（2） | 已 deprecated 的別名 output 與 React 命名的 output 並存                                            | 5    | ng-extra-api   | 是       | 是       | S      | high | corrected |
| auto-complete-1 | auto-complete                     | Search Text Control Ref story：文字缺 `<code>`，且使用 Angular 專屬方法名稱                        | 11   | story-mismatch | 否       | 是       | M      | high | confirmed |
| auto-complete-2 | auto-complete                     | React AutoComplete 型別繼承了元件從未讀取的 SelectTrigger／TextField props                         | 10   | react-bug      | 是       | 是       | S      | high | corrected |
| auto-complete-3 | auto-complete                     | React 的 onSearch 在 Angular 叫 searchChange                                                       | 2    | ng-api-rename  | 是       | 是       | S      | high | confirmed |
| auto-complete-4 | auto-complete                     | 沒有 `change` output；Angular 把 React onChange 拆成 valueChange（id）與 selectionChange（option） | 3    | ng-api-rename  | 是       | 是       | M      | high | corrected |
| auto-complete-5 | auto-complete                     | Angular 專屬的 `active` 輸入，沒有任何程式讀取                                                     | 1    | ng-extra-api   | 是       | 是       | S      | high | confirmed |
| auto-complete-6 | auto-complete                     | Angular 的清除按鈕要先開啟 `clearable` 輸入；React 一律可清除                                      | 1    | ng-extra-api   | 是       | 是       | S      | high | confirmed |
| auto-complete-7 | auto-complete                     | callback props 做成 onInsert／onRemoveCreated 函式輸入，同時又有同名 output                        | 2    | platform-limit | 是       | 是       | M      | high | corrected |

## 各 cluster 詳述

### cascader-1 MznSelectTrigger 固定輸出 role=combobox 與 aria-expanded，React Cascader 的觸發 input 兩者皆無

**涵蓋的 diff**

- 筆數：46（cascader 46）。23 個觸發 input，每個 2 個屬性。
- kinds：`attr role`、`attr aria-expanded`
- stories：Basic、Clearable、Controlled、In Form、Mixed Depth、Overflow Collapse、Playground、Sizes、States、Two Level、Uncontrolled、With Disabled Options、With Menu Max Height
- 範例路徑：
  - `Basic //div[0]/div[1]/div[1]/input[0]@role`　react: (none)　angular: combobox
  - `Basic //div[0]/div[1]/div[1]/input[0]@aria-expanded`　react: (none)　angular: false

**根因**

Angular 共用的 `MznSelectTrigger` 在內層 input 上固定輸出 `role="combobox"` 與 `[attr.aria-expanded]="active()"`。React 的 `SelectTrigger` 自己兩者都不輸出：`Select` 透過 `inputProps` 加上 role，`Dropdown` 以 clone 的方式加上 `aria-expanded`。React Cascader 直接使用 Popper，只傳入 `onKeyDown` 與 `title`，所以它的 input 只有 `aria-haspopup="listbox"` 與 `aria-autocomplete="list"`。

**證據**

- `packages/ng/select/select-trigger.component.ts:72-81`（`role="combobox"`、`[attr.aria-expanded]="active()"` 寫死）
- `packages/react/src/Select/SelectTrigger.tsx:143-157`（input 只拿到呼叫端傳入的 ariaProps／inputProps）
- `packages/react/src/Select/Select.tsx:558-562`（加上 `role: 'combobox'` 的是 Select）
- `packages/react/src/Cascader/Cascader.tsx:406-433`（inputProps 只有 onKeyDown 與 title）
- `packages/ng/cascader/cascader.component.ts:87-105`（cascader 重用 `mznSelectTrigger`）

**修法**

由 owner 選邊。建議做法：React Cascader 比照 Select，把 `role="combobox"` 與 `aria-expanded={open}` 經 `inputProps` 傳給 SelectTrigger，並在 `packages/vue/cascader` 鏡像。替代做法：讓 `MznSelectTrigger` 的 role／aria-expanded 改由呼叫端提供（類似 React 的 inputProps bundle），由 MznSelect 與分頁每頁筆數傳入，cascader 不傳。

**要改的檔案**

- `packages/react/src/Cascader/Cascader.tsx`
- `packages/react/src/Cascader/Cascader.spec.tsx`
- `packages/vue/cascader/cascader.vue`
- `packages/ng/select/select-trigger.component.ts`（只有替代做法需要）

**對使用端的影響**

建議做法：Angular 使用者無影響；React／Vue Cascader 的 input 多出 role 與 aria-expanded（snapshot 測試會變）。替代做法：Angular Cascader 與任何獨立使用 MznSelectTrigger 的地方會失去 combobox 語意，除非呼叫端自行提供。breaking：否。

**驗證方式**

React／Vue 單元測試斷言 role 存在、aria-expanded 隨開啟切換；`yarn parity -- cascader --baseline`（少 46 筆、新增 0 筆）；`yarn parity:vue -- cascader`。

**共用根因（sharedRoot）**

`packages/ng/select/select-trigger.component.ts`

**驗證者的意見**

重新計數為 23 個 input × 2 個屬性 = 46；`basic.react.json`／`basic.ng.json` 與所有引用行號相符。歸類為 react-bug 是判斷，不是平台事實：Angular 可以用選項 B 對齊，所以需要問 owner 是對的。另外，Angular 的 CascaderPanel 沒有 `role=listbox`，只做選項 A 的話，Angular 的 combobox 仍指向一個沒有 role 的彈出層。

**待決問題**

問題：Cascader 觸發輸入框的無障礙語意以哪一邊為準？React 的 input 只有 `aria-haspopup="listbox"`，沒有 `role="combobox"` 與 `aria-expanded`；Angular 因共用 MznSelectTrigger 固定帶有這兩個屬性（46 個 diff）。

選項與後果：

- A. 修 React（與 Vue）：Cascader 傳入 `role="combobox"` 與 `aria-expanded`。後果：需改 `packages/react` 與 `packages/vue` 並補測試；Angular 不動；螢幕閱讀器可得知展開狀態，與 React Select 既有做法一致；React 使用者的 DOM snapshot 會變。
- B. 修 Angular：MznSelectTrigger 不再固定輸出，改由呼叫端（Select、分頁每頁筆數）傳入。後果：Angular Cascader 失去 combobox 語意（無障礙退步）；MznSelectTrigger 是公開元件，獨立使用者的輸出會改變；需新增 inputProps 類的輸入並改 select、pagination。
- C. 記為 deviation（`cascader | * | attr`）。後果：不改程式，但該列會抑制 cascader 所有 story 的全部 attr diff，之後的屬性回歸也看不到。

建議：選 A。唯讀輸入框開啟 listbox 正是 select-only combobox 模式，React Select 自己就這樣做（`Select.tsx:558-562`），Cascader 漏掉屬於 React 的缺口；B 會讓 Angular 無障礙退步。

### cascader-2 React SelectTrigger 把 value 物件洩漏到觸發 div，成為 value="[object Object]"

**涵蓋的 diff**

- 筆數：11（cascader 11）
- kinds：`attr value`
- stories：Clearable、Controlled、Overflow Collapse、States、Uncontrolled
- 範例路徑：
  - `Controlled //div[0]/div[1]@value`　react: [object Object]　angular: (none)
  - `States //div[1]/div[1]/div[1]@value`　react: [object Object]　angular: (none)

**根因**

`SelectTriggerComponent` 沒有解構 `value`，所以它留在 rest props 中被展開到 TextField，而 TextField 又把 rest 展開到根 div。Cascader 傳入 `value={triggerValue}`（物件），字串化後成為 `"[object Object]"`。Angular 在 host 上把 `[attr.value]` 綁為 null，MznSelectTrigger 也不在 host 上設 value 屬性。同一個洩漏在 select 與 auto-complete 已有 deviation 列。

**證據**

- `packages/react/src/Select/SelectTrigger.tsx:23-48,65,118-121`（value 留在 restTextFieldProps，傳進 TextField）
- `packages/react/src/TextField/TextField.tsx:333-334`（`<div {...rest}>`）
- `packages/react/src/Cascader/Cascader.tsx:292-295,432`（`value={triggerValue}`）
- `packages/ng/cascader/cascader.component.ts:76`（`'[attr.value]': 'null'`）
- `packages/vue/select/select-trigger.vue:176-179,214`（Vue 刻意重現這個洩漏）；`DEVIATIONS.md:23,40-43`

**修法**

先由 owner 決定（先前的決定是：記為 deviation）。若修 React：在 `SelectTriggerComponent` 展開到 TextField 之前剔除 `value`，移除 Vue 刻意加上的 `:value` 綁定，重跑 cascader／select／auto-complete／pagination，並且只有在某個 story 確認沒有其他 attr diff 之後，才刪除該 story 對應的 select／auto-complete attr 列。若不修 React：等 cascader-1 解決後，為 5 個 story 各加一列 `cascader | <story> | attr`。

**要改的檔案**

- `packages/react/src/Select/SelectTrigger.tsx`
- `packages/react/src/Select/SelectTrigger.spec.tsx`
- `packages/vue/select/select-trigger.vue`
- `DEVIATIONS.md`

**對使用端的影響**

看不到差異：React／Vue 的一個 div 上少了一個沒有意義的 value 屬性（DOM snapshot 會變）。Angular 不變。breaking：否。

**驗證方式**

React 單元測試：觸發元件根節點沒有 value 屬性；移除 deviation 列後跑 `yarn parity -- cascader`／`select`／`auto-complete`／`pagination`；`yarn parity:vue -- select`。

**共用根因（sharedRoot）**

`packages/react/src/Select/SelectTrigger.tsx`

**驗證者的意見**

根因、11 筆 diff、5 個 story 都已驗證（pagination 另有 2 筆）。原分析漏掉的：owner 先前已決定 AutoComplete 的同一個洩漏比照 Select 記為 deviation，所以選項 A 是推翻先前的決定，必須明說。刪除 select／auto-complete 的 attr 列可能讓被它們遮住的 attr diff 浮現。effort 是 M，不是 S。

**待決問題**

問題：React SelectTrigger 把選取值物件洩漏成觸發 div 的 `value="[object Object]"`（Cascader 11 個 diff、Pagination 2 個）。你先前已決定 AutoComplete 的同一個洩漏比照 Select 記為 deviation。Cascader 要沿用該決定，還是這次改成修 React 並收回先前的 deviation？

選項與後果：

- A. 改為修 React SelectTrigger（並移除 Vue 刻意重現的綁定）。後果：推翻先前「記為 deviation」的決定；需改 `packages/react` 與 `packages/vue` 並補測試；Cascader 11 個與 Pagination 2 個 diff 消失；Select 4 列與 AutoComplete 1 列可刪，但刪除後那些 story 原本被整列遮住的其他 attr diff 可能浮現，需逐一重跑確認。
- B. 沿用先前決定：Cascader 的 5 個 story 各加一列 attr deviation。後果：不動 React；attr 列會抑制該 story 全部屬性 diff，必須等 cascader-1 解決後才能加，之後這 5 個 story 的屬性回歸看不到；Pagination 的 2 個 diff 另需處理。
- C. 在 harness 加規則：忽略非表單元素上的 value 屬性。後果：新增一條所有元件適用的 harness 規則；洩漏仍留在 React；可取代現有 5 列 deviation，但其他元件同類問題也一併看不到。

建議：選 A：根因只有一處，可同時清掉四個元件的 diff 並收回粒度過粗的 attr 列。但這是推翻你先前的決定，若仍要維持 deviation 的做法則選 B。

### cascader-3 已 deprecated 的別名 output 與 React 命名的 output 並存

**涵蓋的 diff**

- 筆數：5（cascader 3、auto-complete 2）
- kinds：`output cascaderBlur`、`output cascaderFocus`、`output valueChange`、`output cleared`、`output inserted`
- stories：`__api__`
- 範例路徑：
  - `cascader __api__ output.cascaderBlur`　react: missing　angular: present
  - `cascader __api__ output.valueChange`　react: missing　angular: present
  - `auto-complete __api__ output.cleared`　react: missing　angular: present

**根因**

先前的 parity commit 加上了 React 命名的 output（cascader 的 blur／focus／change、autocomplete 的 clear／insert），並把舊名稱保留為 `@deprecated` 別名，兩者一起 emit。harness 會列出每一個 `output()`，所以每個別名都是 Angular 獨有的 output。Angular cascader 的 stories 仍有 12 處綁定 `(valueChange)`。

**證據**

- `packages/ng/cascader/cascader.component.ts:212-242`（blur／focus／change 加上 deprecated 的 cascaderBlur、cascaderFocus、valueChange）
- `packages/ng/cascader/cascader.component.ts:458-475`（兩個名稱都 emit）
- `packages/ng/autocomplete/autocomplete.component.ts:816-822,839-851`（clear／insert 加上 deprecated 的 cleared／inserted）
- `packages/ng/autocomplete/autocomplete.component.ts:1649-1650,1839-1840`
- `packages/react/src/Cascader/typings.ts:53,57,91`（只有 onBlur／onFocus／onChange）

**修法**

刪除五個 deprecated output 與它們的 emit 呼叫，把 Angular cascader 的 stories／spec／mdx 從 `(valueChange)` 改成 `(change)`，並在 ng release note 列出移除項目。

**要改的檔案**

- `packages/ng/cascader/cascader.component.ts`
- `packages/ng/cascader/cascader.stories.ts`
- `packages/ng/cascader/cascader.component.spec.ts`
- `packages/ng/autocomplete/autocomplete.component.ts`
- `packages/ng/autocomplete/autocomplete.component.spec.ts`
- `packages/ng/autocomplete/autocomplete.stories.ts`

**對使用端的影響**

綁定 `(cascaderBlur)`、`(cascaderFocus)`、cascader 的 `(valueChange)`、autocomplete 的 `(cleared)` 或 `(inserted)` 的樣板會編譯失敗。`mznCascader` 上的 `[(value)]` 也會編譯失敗（它依賴 valueChange output），必須改成 `[value]` + `(change)`。Cascader 沒有表單整合，所以那是唯一的受控寫法。breaking：是。

**驗證方式**

`yarn check packages/ng/cascader --templates` 與 `packages/ng/autocomplete --templates`；既有的 blur／focus／change／clear／insert spec；`yarn parity -- cascader` 與 `-- auto-complete`（`__api__` 列消失）。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

五個別名與兩處 emit 都已驗證；story 綁定數為 12。原分析漏掉的影響：Cascader 不是 ControlValueAccessor，input `value` + output `valueChange` 正是讓 `[(value)]` 能編譯的原因，所以移除也會破壞雙向綁定。`cascader.mdx` 裡沒有舊名稱；autocomplete 的 spec 有斷言別名的測試，story 的 argTypes 文字提到 `inserted`。

**待決問題**

問題：已標 `@deprecated` 的舊 output 別名（Cascader：cascaderBlur、cascaderFocus、valueChange；AutoComplete：cleared、inserted）何時移除？注意 Cascader 的 valueChange 同時是 `[(value)]` 雙向綁定的依據。其他元件也有同類別名，這是跨元件的政策。

選項與後果：

- A. 現在全部移除（`@mezzanine-ui/ng` 仍是 1.0.0-rc）。後果：5 個 diff 歸零；綁定舊名稱的樣板編譯失敗；Cascader 的 `[(value)]` 也會編譯失敗，需改成 `[value]` + `(change)`；release note 要列改名對照。
- B. 保留到指定版本再移除。後果：diff 留到那一版；期間需要 output deviation 列（會抑制該元件全部 output diff）或新增 harness 規則忽略 `@deprecated` output。
- C. 永久保留並記為 deviation。後果：公開 API 長期兩套名稱；Cascader 保有 `[(value)]`；output 列粒度粗，會遮住該元件其他 output 差異。

建議：選 A：套件還在 RC，新名稱已存在且行為相同。唯一要特別告知使用端的是 Cascader `[(value)]` 不再可用。

### auto-complete-1 Search Text Control Ref story：文字缺 `<code>`，且使用 Angular 專屬方法名稱

**涵蓋的 diff**

- 筆數：11（auto-complete 11）；5 筆 text + 6 筆 missing
- kinds：`text`、`missing`
- stories：Search Text Control Ref
- 範例路徑：
  - `//div[0]/h3[0]/#text[0]`　react: setSearchText — 只清空輸入文字　angular: setSearchTextValue — 只清空輸入文字
  - `//div[0]/p[1]/code[1]`　react: `<code>`　angular: (missing)
  - `//div[1]/h3[0]/#text[0]`　react: reset — 完整重置　angular: resetSearchText — 完整重置

**根因**

Angular story 把說明寫成純文字，React 則把呼叫包在 `<code>` 中（3 個缺少的 code 節點、3 個缺少的尾端文字節點、3 個改變的前段文字節點）；第二段的用字也不同；並且寫的是 Angular 的公開方法 `setSearchTextValue()`／`resetSearchText()`，React 的 `searchTextControlRef` handle 暴露的是 `setSearchText`／`reset`（2 個標題 diff，補上 `<code>` 後再加 3 個 code 文字 diff）。

**證據**

- `packages/ng/autocomplete/autocomplete.stories.ts:1729-1733,1754-1758,1782-1784`（純文字、Angular 方法名稱）
- `packages/react/src/AutoComplete/AutoComplete.stories.tsx:1294-1299,1318-1323,1347-1350`（`<code>setSearchText('')</code>`、`<code>reset()</code>`）
- `packages/ng/autocomplete/autocomplete.component.ts:1268-1285`（resetSearchText、setSearchTextValue）
- `packages/react/src/AutoComplete/AutoComplete.tsx:581-584`（handle = { reset, setSearchText }）

**修法**

把呼叫包進 `<code>` 並照抄 React 的文案（消掉 6 筆 missing + 3 筆 text）。剩下的 5 筆 text diff 取決於方法名稱的決定；建議做法：在 `MznAutocomplete` 新增 `reset()` 與 `setSearchText(text)` 鏡像 React 的 handle，舊名稱保留為別名，story 改用 React 名稱。

**要改的檔案**

- `packages/ng/autocomplete/autocomplete.stories.ts`
- `packages/ng/autocomplete/autocomplete.component.ts`
- `packages/ng/autocomplete/autocomplete.component.spec.ts`
- `packages/ng/autocomplete/autocomplete.mdx`

**對使用端的影響**

建議做法：無影響，多兩個公開方法（reset、setSearchText）。若改為直接重新命名舊方法，呼叫 `resetSearchText()`／`setSearchTextValue()` 的使用端必須更新。breaking：否。

**驗證方式**

`reset()`／`setSearchText()` 的單元測試；`yarn parity -- auto-complete`（Search Text Control Ref 為 0）。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

比對了兩邊的 story 檔：5 text + 6 missing = 11，補上 `<code>` 後仍剩 5 筆 text diff（2 個標題、3 個 code 文字）。元件本身也牽涉在內：方法名稱與 reset 的語意都不同（`resetSearchText` 會清除值並寫入 form control；React 的 reset 不會）。方法不在 API diff 範圍內，所以保留別名仍是 0 筆 diff。

**待決問題**

問題：Angular AutoComplete 的命令式方法叫 `setSearchTextValue()`／`resetSearchText()`，React 的 `searchTextControlRef` 是 `setSearchText`／`reset`。Search Text Control Ref story 的文字因此對不上（補上 `<code>` 後仍剩 5 個 text diff）。方法名稱要怎麼處理？

選項與後果：

- A. 新增 `reset()` 與 `setSearchText()`，舊名稱保留為別名。後果：不破壞既有使用端；story 改用 React 名稱後 11 個 diff 歸零；元件多兩個公開方法，需決定 `reset()` 是否跟 React 一樣不清除已選值（現有 `resetSearchText()` 會清）。
- B. 直接改名（移除舊方法）。後果：diff 歸零且只有一套名稱；呼叫舊方法的使用端會編譯失敗。
- C. 不改方法，只補 `<code>` 與文案。後果：剩 5 個 text diff，需要一列 `auto-complete | Search Text Control Ref | text` deviation。
- D. story 文字照抄 React 名稱，但實際呼叫仍是 Angular 方法。後果：diff 歸零，但文件描述的方法在 Angular 不存在，會誤導使用者。

建議：選 A。ref 屬性改用公開方法是既定例外，方法名稱對齊 React 的 handle 最一致，而且是純新增；舊名稱的去留併入 cascader-3 的別名政策。

### auto-complete-2 React AutoComplete 型別繼承了元件從未讀取的 SelectTrigger／TextField props

**涵蓋的 diff**

- 筆數：10（auto-complete 10）
- kinds：`input forceShowClearable`、`input hideSuffixWhenClearable`、`input isForceClearable`、`input searchText`、`input selector`、`input showTextInputAfterTags`、`input suffixAction`、`input type`、`input warning`、`output tagClose`
- stories：`__api__`
- 範例路徑：
  - `__api__ input.isForceClearable`　react: present　angular: missing
  - `__api__ input.selector`　react: present　angular: missing
  - `__api__ output.tagClose`　react: present　angular: missing

**根因**

`AutoCompleteBaseProps` extends `Omit<SelectTriggerProps, …>`，而 Omit 清單沒有排除這些 key；兩個 mode 型別也都宣告了 `selector`。元件只解構固定的一組 props，從不展開其餘的：這十個沒有一個被讀取。`isForceClearable`、`onTagClose`、`searchText`、`showTextInputAfterTags`、`suffixAction`、`type` 在內層 SelectTrigger 上是寫死的值；`forceShowClearable`、`hideSuffixWhenClearable`、`warning`、`selector` 則被忽略。Angular 沒有這些輸入，這是正確的。

**證據**

- `packages/react/src/AutoComplete/AutoComplete.tsx:61-76`（Omit 清單）
- `packages/react/src/AutoComplete/AutoComplete.tsx:445-493`（解構的 props；沒有 rest 展開）
- `packages/react/src/AutoComplete/AutoComplete.tsx:1371-1414`（SelectTrigger 拿到的是元件自己算出的值）
- `packages/react/src/AutoComplete/AutoComplete.tsx:312-315,337-340`（宣告了 selector，但從未讀取）
- `packages/ng/autocomplete/autocomplete.component.ts:565-854`（沒有對應的 input／output）

**修法**

建議做法：把九個 key 加進 `AutoCompleteBaseProps` 的 Omit 清單（forceShowClearable、hideSuffixWhenClearable、isForceClearable、onTagClose、searchText、showTextInputAfterTags、suffixAction、type、warning），從兩個 mode 型別刪除 `selector`，並在 Vue 鏡像。依驗證者的修正，Vue 的宣告位於 `packages/vue/auto-complete/auto-complete.vue`（withDefaults 第 78-107 行、emit tagClose 第 129 行），不只在 `auto-complete.types.ts`。

**要改的檔案**

- `packages/react/src/AutoComplete/AutoComplete.tsx`
- `packages/vue/auto-complete/auto-complete.vue`
- `packages/vue/auto-complete/auto-complete.types.ts`
- `packages/vue/auto-complete/auto-complete.spec.ts`

**對使用端的影響**

`@mezzanine-ui/ng` 使用者無影響。傳入這些無效 props（或在 Vue 監聽 tagClose）的 React 與 Vue TypeScript 使用端會出現編譯錯誤；執行行為不變。React 與 Vue 的 release note 各需要一行說明。breaking：是。

**驗證方式**

對 `packages/react` 與 `packages/vue` 跑 `yarn check`；`yarn parity -- auto-complete` 與 `yarn parity:vue -- auto-complete`（兩邊的 `__api__` input 都消失）。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

十個 props 在 React 都已確認無作用（沒有 rest 展開；在 SelectTrigger 上寫死）。Vue 是在 `auto-complete.vue` 宣告它們（withDefaults 第 78-107 行、emit tagClose 第 129 行），不只在原本列出的 types 檔。收窄型別會讓 React／Vue 的 TypeScript 呼叫端編譯失敗，所以 breaking 應為 true。

**待決問題**

問題：React AutoComplete 的型別繼承了 10 個元件完全沒讀取的 props（forceShowClearable、hideSuffixWhenClearable、isForceClearable、searchText、selector、showTextInputAfterTags、suffixAction、type、warning、onTagClose），傳了也沒效果。Angular 沒有對應輸入，因此有 10 個 API diff。要怎麼處理？

選項與後果：

- A. 收窄 React（與 Vue）的型別，把這些 key 排除。後果：10 個 diff 歸零；需改 `packages/react` 與 `packages/vue` 的型別；原本傳了這些無效 props 的 TypeScript 使用端會出現型別錯誤，執行結果不變。
- B. 在 React 把其中有意義的做成真功能（例如 warning、onTagClose），Angular 再跟進。後果：屬於沒人要求的新功能，需逐一定義行為，工作量大；其餘無意義的仍要走 A。
- C. Angular 補上同名但無作用的輸入。後果：diff 歸零，但 Angular 公開 API 多出 10 個沒有效果的輸入／輸出。
- D. 記為 deviation（`auto-complete | __api__ | input` 與 `output`）。後果：這兩列會抑制 AutoComplete 全部 input／output diff，只能在其他 API diff 都修完後才加，之後新的 API 差異也看不到。

建議：選 A。這是 React 型別的 Omit 清單漏列，修型別最小也最誠實；C 是照抄錯誤，D 的抑制範圍太大。

### auto-complete-3 React 的 onSearch 在 Angular 叫 searchChange

**涵蓋的 diff**

- 筆數：2（auto-complete 2）
- kinds：`output search`、`output searchChange`
- stories：`__api__`
- 範例路徑：
  - `__api__ output.search`　react: present　angular: missing
  - `__api__ output.searchChange`　react: missing　angular: present

**根因**

React 宣告 `onSearch(input)`，harness 把它對應成 output `search`（去掉 `on`、首字母小寫）。Angular 從名為 `searchChange` 的 output emit 同一個 debounce 後的搜尋文字。同一個事件，名稱不同。React 的 onSearch 還可以回傳 Promise 來結束 async loading 狀態；Angular 則是在 `options` 改變時結束 loading。

**證據**

- `packages/react/src/AutoComplete/AutoComplete.tsx:185-189`（onSearch）
- `tools/parity/api.ts:744-750`（onXxx -> xxx）
- `packages/ng/autocomplete/autocomplete.component.ts:800-801`（searchChange）
- `packages/ng/autocomplete/autocomplete.component.ts:1563-1576`（debounce 後 emit）
- `packages/ng/autocomplete/autocomplete.stories.ts:650,705,760,769,788,799`（`(searchChange)` 綁定）

**修法**

新增 output `search`，在 searchChange emit 的地方一起 emit；阻止內層 `type="search"` input 的原生 `search` 事件傳到 host 的 listener。`searchChange` 的去留依 cascader-3 的別名政策；stories、mdx 與 JSDoc 範例改用 `(search)`。

**要改的檔案**

- `packages/ng/autocomplete/autocomplete.component.ts`
- `packages/ng/autocomplete/autocomplete.stories.ts`
- `packages/ng/autocomplete/autocomplete.component.spec.ts`
- `packages/ng/autocomplete/autocomplete.mdx`

**對使用端的影響**

若移除 searchChange，每個 `(searchChange)` 綁定都必須改成 `(search)`。若保留為別名，使用端沒有變化，但會剩 1 筆 diff。breaking：是。

**驗證方式**

Spec：`(search)` 在每次 debounce 後的輸入觸發一次，且不因原生 search 事件觸發；`yarn check --templates`；`yarn parity -- auto-complete`。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

React onSearch 經 harness 成為 output `search`（`api.ts` 的 outputName）；Angular 以 searchChange emit 同一個 debounce 後的文字；tags input 是 `type="search"`（第 489 行），所以原生 search 事件的注意事項成立。這是公開 output 的改名，需要 owner 決定是正確的。

**待決問題**

問題：Angular AutoComplete 的搜尋事件叫 searchChange，React 是 onSearch（對應 output 名稱 search）。要改名嗎？

選項與後果：

- A. 改名為 search，移除 searchChange。後果：2 個 diff 歸零；所有 `(searchChange)` 綁定要改成 `(search)`，否則編譯失敗。
- B. 新增 search，searchChange 留作 `@deprecated` 別名。後果：不破壞使用端；剩 1 個 diff，直到別名依 cascader-3 的政策移除。
- C. 維持現狀並記為 deviation。後果：需要 `auto-complete | __api__ | output` 列，會抑制 AutoComplete 全部 output diff。

建議：若 cascader-3 決定現在移除別名，選 A；否則選 B 並排入同一個移除時程。規範明定 output 名稱要對齊 React。

### auto-complete-4 沒有 `change` output；Angular 把 React onChange 拆成 valueChange（id）與 selectionChange（option）

**涵蓋的 diff**

- 筆數：3（auto-complete 3）
- kinds：`output change`、`output valueChange`、`output selectionChange`
- stories：`__api__`
- 範例路徑：
  - `__api__ output.change`　react: present　angular: missing
  - `__api__ output.valueChange`　react: missing　angular: present
  - `__api__ output.selectionChange`　react: missing　angular: present

**根因**

React 只有一個 onChange：單選模式給 `SelectValue`，多選模式給 `SelectValue[]`。Angular 沒有 `change` output。它只在多選模式以 `valueChange` emit id 陣列，並在每次點選時以 `selectionChange` emit 被切換的那個 option；單選模式的選取只 emit selectionChange。名稱與 payload 都和 React 不同。

**證據**

- `packages/react/src/AutoComplete/AutoComplete.tsx:299-302,332-335`（各 mode 的 onChange）
- `packages/ng/autocomplete/autocomplete.component.ts:806-810`（selectionChange、valueChange）
- `packages/ng/autocomplete/autocomplete.component.ts:1579-1615`（單選只 emit selectionChange；多選兩者都 emit）
- `packages/ng/autocomplete/autocomplete.component.ts:1523-1537,1617-1625,1853-1863`（backspace、關閉 tag、建立時 emit valueChange）
- `packages/ng/cascader/cascader.component.ts:102,227-231`（前例：擋下原生 change，讓 `(change)` 只帶元件自己的 payload）

**修法**

新增 `change` output，payload 與 React 相同（單選為 option 或 null，多選為 option 陣列），在每個值改變的時點 emit，包含清除；阻止內層 input 的原生 change 事件冒泡到 host。valueChange／selectionChange 依 owner 的選擇移除或標為 deprecated。

**要改的檔案**

- `packages/ng/autocomplete/autocomplete.component.ts`
- `packages/ng/autocomplete/autocomplete.component.spec.ts`
- `packages/ng/autocomplete/autocomplete.stories.ts`
- `packages/ng/autocomplete/autocomplete.mdx`

**對使用端的影響**

新增 `change` 是純新增。移除 valueChange／selectionChange 會破壞每個綁定它們的樣板、破壞多選模式下 `mznAutocomplete` 的 `[(value)]`，並把 payload 從 id 改成 option 物件。ngModel／formControl 仍然寫入 id，所以元件會同時暴露兩種 payload 形狀（表單走 id、change 走 option 物件）。breaking：是。

**驗證方式**

各 mode 的 spec：`(change)` 在選取、關閉 tag、backspace、清除、建立時的 payload，且沒有原生 Event 傳到 `(change)`；`yarn parity -- auto-complete`。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

已驗證：沒有 `change` output；單選模式只 emit selectionChange；valueChange 在多選模式帶 id 陣列。原分析漏掉的影響：`value` input + `valueChange` output 讓多選模式可以寫 `[(value)]`，而且 `value` 的 JSDoc 告訴使用者要搭配 `(valueChange)`。表單路徑持續 emit id，而 `change` 會 emit option 物件。

**待決問題**

問題：React AutoComplete 只有 onChange（單選給選項物件、多選給選項陣列）。Angular 沒有 change，而是 valueChange（只在多選觸發、內容是 id 陣列）與 selectionChange（每次點選的那個選項）。要如何對齊？

選項與後果：

- A. 新增 change（內容同 React），並移除 valueChange、selectionChange。後果：3 個 diff 歸零；綁定舊事件的使用端要改寫，且拿到的資料從 id 變成選項物件；「剛才點了哪一個選項」的資訊不再提供。
- B. 新增 change，舊的兩個留作 `@deprecated` 別名。後果：不破壞使用端；剩 2 個 diff，依 cascader-3 的別名政策再移除。
- C. 維持現狀並記為 deviation。後果：需要 `auto-complete | __api__ | output` 列，會抑制 AutoComplete 全部 output diff；Angular 單選模式仍沒有帶值的變更事件（只能靠表單）。

建議：選 B，移除時程跟 cascader-3 一致。先補上 React 語意的 change 沒有風險；selectionChange 帶有 React 沒有的資訊，是否真的移除建議到時再確認。

### auto-complete-5 Angular 專屬的 `active` 輸入，沒有任何程式讀取

**涵蓋的 diff**

- 筆數：1（auto-complete 1）
- kinds：`input active`
- stories：`__api__`
- 範例路徑：
  - `__api__ input.active`　react: missing　angular: present

**根因**

`MznAutocomplete` 宣告了 `active = input(false)`，但沒有任何樣板綁定或 computed 讀取它；內層 TextField 的 active 狀態由 `!readOnly() && isOpen()` 計算。React 從 props 中排除 `active`，並用相同方式計算。

**證據**

- `packages/ng/autocomplete/autocomplete.component.ts:565-569`（宣告）
- `packages/ng/autocomplete/autocomplete.component.ts:200`（只有 host attr 重設）
- `packages/ng/autocomplete/autocomplete.component.ts:276`（內層 text field 上的 `[active]="!readOnly() && isOpen()"`）
- `packages/react/src/AutoComplete/AutoComplete.tsx:64`（Omit 'active'）
- `packages/react/src/AutoComplete/AutoComplete.tsx:1352,1373`（`active={!readOnly && open}`）

**修法**

刪除 `active` 輸入與它的 `'[attr.active]'` host 項目；若 story argTypes 與 mdx 有列出也一併移除。

**要改的檔案**

- `packages/ng/autocomplete/autocomplete.component.ts`
- `packages/ng/autocomplete/autocomplete.stories.ts`
- `packages/ng/autocomplete/autocomplete.mdx`

**對使用端的影響**

在 `mznAutocomplete` 上綁定 `[active]` 的樣板會編譯失敗；該綁定從未有任何效果。breaking：是。

**驗證方式**

`yarn check packages/ng/autocomplete --templates`；`yarn parity -- auto-complete`。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

`active = input(false)` 有宣告（第 569 行）但從未被讀取；只有 host attr 重設與 story argTypes 的項目（stories 第 29 行）提到它。React 排除 `active`。移除公開輸入需要 owner 同意，分析已正確標出。

**待決問題**

問題：Angular AutoComplete 有一個沒有任何作用的 active 輸入（React 沒有這個 prop）。可以直接移除嗎？

選項與後果：

- A. 移除。後果：1 個 diff 歸零；有綁定 `[active]` 的樣板會編譯失敗（該綁定原本就沒效果），release note 需註明。
- B. 保留並記為 deviation。後果：需要 `auto-complete | __api__ | input` 列，會抑制 AutoComplete 全部 input diff；無效輸入繼續留在公開 API。

建議：選 A。它從未生效，移除只影響編譯，不影響任何畫面。

### auto-complete-6 Angular 的清除按鈕要先開啟 `clearable` 輸入；React 一律可清除

**涵蓋的 diff**

- 筆數：1（auto-complete 1）
- kinds：`input clearable`
- stories：`__api__`
- 範例路徑：
  - `__api__ input.clearable`　react: missing　angular: present

**根因**

React 從 AutoComplete 的 props 中排除 `clearable`，並且一律傳入 `clearable={!readOnly}` 加上 `isForceClearable={!readOnly && shouldForceClearable}`，所以只要有值或保留的搜尋文字，清除按鈕就會出現。Angular 宣告 `clearable = input(false)`，`shouldForceClearable` 與 `shouldShowClearable` 在它沒設定時都回傳 false。沒有出現 DOM diff，是因為 stories 一開始是空的，或已設定 `[clearable]="true"`。

**證據**

- `packages/react/src/AutoComplete/AutoComplete.tsx:65`（Omit 'clearable'）
- `packages/react/src/AutoComplete/AutoComplete.tsx:1047-1051,1354,1375-1378`
- `packages/ng/autocomplete/autocomplete.component.ts:593-597`（`clearable = input(false)`）
- `packages/ng/autocomplete/autocomplete.component.ts:1094-1118`（以 `clearable()` 為閘門）
- `packages/ng/autocomplete/autocomplete.stories.ts:1307,1425`（`[clearable]="true"`）

**修法**

建議做法：刪除 `clearable` 輸入，拿掉 `!this.clearable()` 的判斷，讓 computed 跟 React 的 shouldForceClearable 一致，並從 stories、argTypes、mdx 與 JSDoc 範例移除 `[clearable]`。

**要改的檔案**

- `packages/ng/autocomplete/autocomplete.component.ts`
- `packages/ng/autocomplete/autocomplete.component.spec.ts`
- `packages/ng/autocomplete/autocomplete.stories.ts`
- `packages/ng/autocomplete/autocomplete.mdx`

**對使用端的影響**

每個沒有設 `[clearable]="true"` 的 Angular AutoComplete，只要有值就會多出清除按鈕；綁定 `[clearable]` 的樣板會編譯失敗。breaking：是。

**驗證方式**

Spec：單選與多選模式在有值且不設任何輸入時有清除按鈕，readOnly 時沒有；`yarn parity -- auto-complete`；用真實瀏覽器檢查一個有預設值的 story。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

React 排除 `clearable`，並一律傳入 `clearable={!readOnly}` 與來自 shouldForceClearable 的 isForceClearable（第 1047-1051、1375-1378 行）；Angular 的兩個 computed 都以 `clearable()` 為閘門（第 1094-1118 行）。這會改變既有畫面，所以需要 owner 決定；此題已在待決定清單中。

**待決問題**

問題：Angular AutoComplete 的清除按鈕要先設 `[clearable]="true"` 才出現（預設關閉）；React 沒有這個 prop，只要有值就一定可以清除。要對齊 React 嗎？（此題已在待決定清單中）

選項與後果：

- A. 移除 clearable 輸入，行為與 React 相同（一律可清除）。後果：1 個 diff 歸零；現有畫面中沒設 clearable 的 AutoComplete 會多出清除按鈕；綁定 `[clearable]` 的樣板會編譯失敗。
- B. 保留輸入但預設改為 true。後果：現有畫面同樣多出清除按鈕，但可用 `[clearable]="false"` 關掉；diff 仍在，需要 input deviation 列（會抑制 AutoComplete 全部 input diff）。
- C. 維持預設關閉並記為 deviation。後果：現有畫面不變；Angular 與 React 預設行為永久不同，同樣需要粒度過粗的 input deviation 列。

建議：選 A。與 React 一致且 diff 歸零；這會改變既有畫面，所以需要你確認並在 release note 註明。

### auto-complete-7 callback props 做成 onInsert／onRemoveCreated 函式輸入，同時又有同名 output

**涵蓋的 diff**

- 筆數：2（auto-complete 2）
- kinds：`input onInsert`、`input onRemoveCreated`
- stories：`__api__`
- 範例路徑：
  - `__api__ input.onInsert`　react: missing　angular: present
  - `__api__ input.onRemoveCreated`　react: missing　angular: present

**根因**

harness 把 React 的 onInsert／onRemoveCreated 轉成 output `insert`／`removeCreated`，Angular 有這兩個 output。Angular 另外宣告了名為 onInsert 與 onRemoveCreated 的函式輸入，被算成 Angular 獨有的輸入。onInsert 必須同步回傳更新後的 options，Angular 的 output 做不到；onRemoveCreated 沒有回傳值，而且就在 removeCreated output emit 同一個陣列之前被呼叫。

**證據**

- `packages/react/src/AutoComplete/AutoComplete.tsx:184,287`（onInsert 回傳 `SelectValue[]`；onRemoveCreated 回傳 void）
- `packages/ng/autocomplete/autocomplete.component.ts:717-735`（函式輸入）
- `packages/ng/autocomplete/autocomplete.component.ts:1815-1849`（同步使用 insertFn 的結果）
- `packages/ng/slider/slider.component.ts:265-277`（onPrefixIconClick／onSuffixIconClick 函式輸入與同名 output 並存；`tools/parity/.out/slider/report.txt:116-119`）
- `DEVIATIONS.md:17`（upload：onUpload -> uploadHandler 輸入 + upload output，已記錄的 deviation）

**修法**

移除多餘的 onRemoveCreated 輸入（stories 用的是 `(removeCreated)`）。onInsert 由 owner 選擇：窄的 harness 規則（只涵蓋回傳型別不是 void 的函式輸入，或明確的逐元件 allowlist），或比照 Upload 記一列 deviation。不要加通用的 onXxx 規則：它會遮住 Slider 可修的重複輸入。

**要改的檔案**

- `packages/ng/autocomplete/autocomplete.component.ts`
- `packages/ng/autocomplete/autocomplete.stories.ts`
- `packages/ng/autocomplete/autocomplete.component.spec.ts`
- `tools/parity/api.ts`
- `DEVIATIONS.md`

**對使用端的影響**

移除 onRemoveCreated：綁定 `[onRemoveCreated]` 的樣板必須改用 `(removeCreated)`。除了重新設計以外，onInsert 在每個選項下都維持現狀。通用的 harness 規則會額外遮住 Slider 的 2 筆可修的 input diff。breaking：是。

**驗證方式**

onXxx 函式輸入規則的 harness 單元測試；autocomplete 的 `(removeCreated)` spec；`yarn check --templates`；`yarn parity -- auto-complete` 與 `yarn parity:all --baseline`，確認規則沒有在其他地方新增 diff。

**共用根因（sharedRoot）**

`tools/parity/api.ts`

**驗證者的意見**

根因已驗證。原本提議的通用 harness 規則抑制過頭：它會連 Slider 多餘的 onPrefixIconClick／onSuffixIconClick 函式輸入一起遮住（2 筆已回報的 diff，已有一般 output 可用），也會遮住 onRemoveCreated 本身而沒有移除它。原分析漏掉既有前例：Upload 那個有回傳值的 callback 是改名後的輸入（uploadHandler）加上一列 deviation。

**待決問題**

問題：Angular AutoComplete 把 React 的 onInsert、onRemoveCreated 做成函式輸入，同時又有同名 output（insert、removeCreated）。onInsert 必須同步回傳新的選項陣列，output 做不到；onRemoveCreated 與 output 完全重複。這 2 個 diff 要怎麼消？（Upload 的 onUpload 是同類前例：改名為 uploadHandler 輸入並記 deviation。）

選項與後果：

- A. 移除 onRemoveCreated 輸入；onInsert 保留，harness 加「窄」規則：只有回傳值非 void 的 onXxx 函式輸入才視為 React 的 onXxx。後果：2 個 diff 歸零；`[onRemoveCreated]` 使用端改成 `(removeCreated)`；多一條 harness 規則，但不會遮住 Slider 那種可直接改成 output 的重複輸入；規則需靠型別文字判斷，要補 harness 測試。
- B. 移除 onRemoveCreated 輸入；onInsert 保留並比照 Upload 記為 deviation。後果：不改 harness；但 `auto-complete | __api__ | input` 列會抑制 AutoComplete 全部 input diff，只能在其他 input diff（active、clearable、React 無效 props）都處理完後才加，之後新的 input 差異看不到。
- C. harness 加通用規則：所有名為 onXxx 的函式輸入都視為 React 的 onXxx。後果：2 個 diff 不必改元件就歸零，但 onRemoveCreated 的重複輸入會被留下，Slider 的 onPrefixIconClick／onSuffixIconClick 兩個可修的 diff 也一併被遮住。
- D. 重新設計：取消 onInsert 輸入，由使用端在 `(insert)` 後自行更新 options。後果：名稱最貼近 React，但批次建立依賴同步回傳值，需重寫建立流程，風險與工作量高，且破壞現有使用端。

建議：選 A：onRemoveCreated 純屬重複可移除；onInsert 是真正的平台限制，用只涵蓋「有回傳值」的窄規則表達最精確。不要選 C，它會把可修的差異藏起來。

## 未涵蓋的 diff

無。

| 元件          | 實際筆數 | 已歸因筆數 |
| ------------- | -------- | ---------- |
| cascader      | 60       | 60         |
| auto-complete | 32       | 32         |

驗證者從 `diffs.json` 重新計數的結果相同：cascader 60 = 46（23 個 input 的 role + aria-expanded）+ 11（value）+ 3（別名 output）；auto-complete 32 = 11（story）+ 13 個 input + 8 個 output。十個 cluster 把每筆 diff 恰好涵蓋一次，沒有遺漏的 cluster，也沒有重複計算。

## 報告看不到的差異

### 分析時的觀察（observations）

以下差異不在回報的 diff 之內，多數是因為 cascader 的 story 都以關閉狀態渲染，或 harness 不比較該項目。

**Cascader**

- Angular Cascader 沒有鍵盤處理：React 在開啟的面板上處理 Escape、ArrowUp／Down／Left／Right、Enter、Space（`packages/react/src/Cascader/Cascader.tsx:182-256`），並在 input 上以 Space／Enter 開啟（`:413-418`）；`packages/ng/cascader/cascader.component.ts` 沒有 keydown handler，`MznCascaderPanel` 的 `focusedOptionId` 也從未被綁定。
- Angular Cascader 沒有點擊外部關閉：React 在外部 click／touchend 時關閉（`Cascader.tsx:160-180`）；`cascader.component.ts` 沒有註冊 document listener 或 ClickAwayService（從程式碼讀出，未實際執行）。
- Angular Cascader 宣告了 `globalPortal`、`dropdownZIndex`、`required` 輸入（`cascader.component.ts:173,203,206`），但樣板（`:87-124`）從未使用，所以 API diff 通過而功能缺失。
- Angular CascaderPanel 沒有輸出 `role="listbox"`／`"option"`、`aria-selected`、`aria-expanded`、`aria-disabled`、`aria-activedescendant`（`packages/ng/cascader/cascader-panel.component.ts:47-59` 對照 `packages/react/src/Cascader/CascaderPanel.tsx:65-102`）。stories 以關閉狀態渲染，harness 看不到面板。
- 關閉狀態的 story 遮住的開啟狀態差異：React 在開啟時於觸發元件顯示正在瀏覽的路徑（`Cascader.tsx:258`），Angular 持續顯示已確認的值（`cascader.component.ts:282-291`）；Translate 在 React 是 `from="bottom"`（`:361`），在 Angular 是 `from="top"`（`:111`）；`menuMaxHeight` 在 React 套用在每個面板（`:377`），在 Angular 以 `max-height.px` 套用在面板外層（`:112`），字串值因此失效。
- React 用 Tooltip 包住 Cascader 觸發元件，在收合時顯示完整路徑（`Cascader.tsx:396-405`）；Angular 只設 title 屬性（`cascader.component.ts:369-383`）。Tooltip 的外層 div 就是報告中列為 re-paired 的 `react:<div>`。

**Cascader 與 AutoComplete 共通**

- React 的 Cascader 與 AutoComplete 從 FormControlContext 讀取 disabled／required／fullWidth／severity（`Cascader.tsx:63-68`、`AutoComplete.tsx:440-444`）；Angular 元件沒有注入 form-control context。
- 以原生事件命名的 Angular output（change、search、blur、focus）也會在 host 上收到冒泡的原生事件，除非元件擋下；Cascader 對 change 有這樣做（`cascader.component.ts:102`）。autocomplete 的 tags input 是 `type="search"`（`autocomplete.component.ts:489`），新增 `search` 與 `change` output 時要注意。

**AutoComplete**

- `searchDebounceTime` 預設值不同：React 300（`AutoComplete.tsx:480`），Angular 0（`autocomplete.component.ts:767`）。harness 不比較預設值；修改會改變既有畫面，屬於 owner 的決定。
- Angular 的輸入型別較窄：`menuMaxHeight` 與 `dropdownZIndex` 只接受 number（`autocomplete.component.ts:641,700`），React 接受 `number | string`。outside 模式的下拉位置在 React 是 `"bottom"`（`AutoComplete.tsx:1333`），在 Angular 是 `"bottom-start"`（`:320`）。
- harness 盲點：React AutoComplete 的 `popperOptions`（`AutoComplete.tsx:77-80`）被 parseExtends 丟掉，因為它的純參照 regex 無法解析 `PickRenameMulti<Pick<…>, {…}>`（`tools/parity/api.ts:711`）。Angular 沒有 popperOptions 輸入，React 本身也從未讀取這個 prop，所以它是 auto-complete-2 清理時要多處理的一個無效 prop。
- Angular 的 `resetSearchText()` 也會清除選取並寫入 form control（`autocomplete.component.ts:1269-1274`）；React 的 reset 只重設搜尋輸入並重新執行搜尋（`AutoComplete.tsx:581-584,724-732`）。

**Deviation 與 Vue**

- deviation 列以 (component, story, kind) 為鍵（`tools/parity/deviations.ts:66-69`）：cascader 某個 story 的 `attr` 列，或 auto-complete 的 `input`／`output` 列，會遮住該處同一 kind 的所有 diff，不只是描述的那一筆。既有的 `auto-complete | Read Only | attr` 列已經是這樣運作。
- Vue 刻意重現 React 的 value 洩漏（`packages/vue/select/select-trigger.vue:176-179,214`），所以在 React 修掉時必須同步改 Vue，Vue parity 才能維持 0。

### 驗證者的 notes

- 先前的 owner 決定：session memory 的 backlog（`parity-harness-stabilize.md`）記載 AutoComplete 的 `value="[object Object]"` 洩漏比照 Select 記為 deviation。cascader-2 建議修 React 等於推翻該決定；計劃必須把它呈現為「推翻先前決定」，不是全新的選擇。
- 同一份 backlog 已把 AutoComplete 的 `clearable`（auto-complete-6）列為等待 owner 回答，建議是對齊 React。
- deviation 列以 (component, story, kind) 為鍵，story 支援 `*`（`tools/parity/deviations.ts:72-89`）。任何 `auto-complete | __api__ | input` 或 `output` 列都會遮住該元件全部的 input 或 output diff，所以只能在 auto-complete 其他 API cluster 都定案之後才加；這限制了 auto-complete-2、-5、-6、-7 的處理順序。
- 別名政策在分析中前後不一致：cascader-3 建議現在移除別名，auto-complete-3 與 auto-complete-4 卻建議把 searchChange／valueChange／selectionChange 留作 deprecated 別名。這些應該合成一個政策問題來問，並把 valueChange 單獨提出：它在兩個元件都是 `[(value)]` 的依據，而且在 AutoComplete 不是單純的別名（payload 是 id，只在多選模式觸發）。
- 近期的 commit 是刻意保留別名並為它們寫了測試（`autocomplete.component.spec.ts:748-751, 813, 840`；commit 204ed76c 與 8755ccdd），所以移除別名是刪掉那些測試，不只是改綁定名稱。
- Slider 有和 auto-complete-7 相同的「函式輸入與 output 並存」模式（`packages/ng/slider/slider.component.ts:265-277`，2 筆已回報的 input diff）。onInsert／onRemoveCreated 的決定應該一致套用到 Slider。
- 未檢查的項目：Angular Cascader 缺少鍵盤處理、缺少 click-away、未使用的 globalPortal／dropdownZIndex／required 輸入，以及 FormControlContext 這幾項 observation。它們在回報的 diff 之外，因為每個 cascader story 都以關閉狀態渲染；驗證者只確認了 React 有引用的那些 handler（`Cascader.tsx:160-256`）。
- harness 會略過 React 包在 Cascader 觸發元件外的 Tooltip 外層 div（報告標頭：每個 story 都有 `react:<div>` re-paired），所以 Tooltip 與 title 的差異不會反映在 diff 數上。
- 審查是唯讀的：沒有改檔，沒有執行 Storybook、parity、測試或 build。報告讀自 `tools/parity/.out/cascader` 與 `tools/parity/.out/auto-complete` 的既有內容。
