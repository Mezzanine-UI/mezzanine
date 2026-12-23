# dropdown 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族共 5 個元件、97 筆 diff、19 個 cluster：`dropdown` 16、`dropdown-item` 19、`dropdown-item-card` 50、`dropdown-action` 8、`select-button` 4。

各 category 筆數：`ng-bug` 39、`story-mismatch` 27、`ng-extra-api` 14、`ng-api-rename` 9、`react-bug` 7、`ng-missing-feature` 1。

驗證結果：16 個 cluster 為 confirmed，3 個為 corrected（dropdown-action-2、dropdown-action-4、dropdown-item-6），沒有 refuted。驗證者沒有執行任何程式，所有檢查都來自原始碼與已存的報告；需要瀏覽器才能確認的說法在文末另外標示。

需要使用者決定的 cluster 共 7 個：dropdown-item-card-3、dropdown-action-2、dropdown-action-4、dropdown-item-5、dropdown-item-6、dropdown-item-card-4、dropdown-item-card-5。

本文的檔案路徑皆相對於 repo 根目錄。

## 總表

| ID                   | 元件                                        | 標題                                                                     | 筆數 | category           | breaking | 需要決定 | effort | 信心   | verdict   |
| -------------------- | ------------------------------------------- | ------------------------------------------------------------------------ | ---- | ------------------ | -------- | -------- | ------ | ------ | --------- |
| dropdown-1           | dropdown, dropdown-item, dropdown-item-card | Angular stories 把 `mznTag` 掛在 `<div>`；React Tag 是 `<span>`          | 24   | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| dropdown-2           | dropdown                                    | AutoCompleteExample story 在滿寬 host 下多包一層 wrapper                 | 2    | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| dropdown-item-1      | dropdown-item                               | Shortcuts story 的註記用了半形標點                                       | 1    | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| dropdown-item-card-1 | dropdown-item-card                          | 副標 `<p>` 被強制設為 Typography variant caption                         | 19   | ng-bug             | 否       | 否       | S      | high   | confirmed |
| dropdown-item-card-2 | dropdown-item-card                          | appendIcon 帶了 React 沒傳的 size 16                                     | 18   | ng-bug             | 否       | 否       | S      | high   | confirmed |
| dropdown-item-card-3 | dropdown-item-card                          | 停用選項的 `aria-disabled` 只有 Angular 有                               | 6    | react-bug          | 否       | 是       | S      | high   | confirmed |
| dropdown-action-1    | dropdown-action                             | 清除按鈕投影的 close icon 沒有 size                                      | 2    | ng-bug             | 否       | 否       | S      | high   | confirmed |
| dropdown-action-2    | dropdown-item-card, dropdown-action         | React `onClick` 沒有同名的 Angular output（`clicked` / `customClicked`） | 4    | ng-api-rename      | 否       | 是       | M      | medium | corrected |
| dropdown-action-3    | dropdown-action, dropdown-item              | 內部元件上保留了與 React 命名並存的 deprecated 別名                      | 5    | ng-extra-api       | 否       | 否       | S      | high   | confirmed |
| dropdown-action-4    | dropdown-action                             | Angular 專屬的 `mode` input 取代了 React 的 callback 推導                | 1    | ng-extra-api       | 是       | 是       | L      | medium | corrected |
| dropdown-item-2      | dropdown-item                               | action 按鈕事件以四個 Angular 專屬 output 轉發                           | 4    | ng-extra-api       | 否       | 否       | M      | high   | confirmed |
| dropdown-item-3      | dropdown-item, select-button                | output 叫 `selected` 而不是對齊 React 的 `select`                        | 4    | ng-api-rename      | 否       | 否       | S      | medium | confirmed |
| dropdown-item-4      | dropdown-item                               | Angular 專屬、永遠為 true 的 `showCheckIcon` input                       | 1    | ng-extra-api       | 否       | 否       | S      | high   | confirmed |
| dropdown-item-5      | dropdown-item                               | Angular 專屬的 `customWidth` 寫在清單 `<ul>` 上                          | 1    | ng-extra-api       | 是       | 是       | M      | medium | confirmed |
| dropdown-item-6      | dropdown-item                               | React DropdownItem 宣告了 `sameWidth` 卻從未讀取                         | 1    | react-bug          | 是       | 是       | S      | high   | corrected |
| dropdown-item-card-4 | dropdown-item-card                          | React `className` 以 `extraClass` 之名公開                               | 1    | ng-api-rename      | 是       | 是       | S      | high   | confirmed |
| dropdown-item-card-5 | dropdown-item-card                          | 公開元件上保留 deprecated 的 `hovered` output                            | 1    | ng-extra-api       | 是       | 是       | S      | high   | confirmed |
| select-button-1      | select-button                               | `closeOnSelect` 未實作                                                   | 1    | ng-missing-feature | 否       | 否       | S      | high   | confirmed |
| select-button-2      | select-button                               | Angular 專屬的 `clicked` output，React 無對應 prop、也沒有人綁定         | 1    | ng-extra-api       | 否       | 否       | S      | high   | confirmed |

合計 97 筆。

## 各 cluster 詳述

### dropdown-1 Angular stories 把 mznTag 掛在 `<div>`；React Tag 是 `<span>`

- 涵蓋的 diff：24 筆（dropdown 14、dropdown-item 7、dropdown-item-card 3），kind 為 `tag`。
  - Stories：Auto Complete Example、Load More On Reach Bottom、Placement Example、Basic、Grouped、Shortcuts、Tree、Single、Multiple。
  - 範例路徑：
    - `dropdown / Placement Example //div[1]/span[0] tag: react span, angular div`
    - `dropdown-item / Basic //span[0] tag: react span, angular div`
    - `dropdown-item-card / Single //div[0]/span[0] tag: react span, angular div`
- 根因：React 的 Tag（static）渲染 `<span class="mzn-tag">`。MznTag 是 attribute component（`[mznTag]`），樣板給什麼 host 元素就用什麼。三個 Angular dropdown story 檔寫的是 `<div mznTag ...>`（共 13 處；Placement 的儲存格會渲染 12 次），所以 host 是 div。Tag 自己的文件與 stories 用的是 `<span mznTag>`。
- 證據：
  - `packages/react/src/Tag/Tag.tsx:115`
  - `packages/ng/tag/tag.component.ts:28-43`
  - `packages/ng/dropdown/dropdown.stories.ts:189,311,527`
  - `packages/ng/dropdown/dropdown-item.stories.ts:285,292,316,326,398,405,425`
  - `packages/ng/dropdown/dropdown-item-card.stories.ts:123,222,339`
- 修法：把三個 story 檔裡每個 `<div mznTag ...></div>` 改成 `<span mznTag ...></span>`。不改元件。
- 要改的檔案：
  - `packages/ng/dropdown/dropdown.stories.ts`
  - `packages/ng/dropdown/dropdown-item.stories.ts`
  - `packages/ng/dropdown/dropdown-item-card.stories.ts`
- 對使用端的影響：無。
- 驗證方式：重跑 dropdown、dropdown-item、dropdown-item-card 的 parity，不應再有 `tag` diff。用已存的 Auto Complete Example tree 重播 compare.ts 的配對，dropdown-2 修好後只剩這筆 tag diff。
- 共用根因：無。
- 驗證者的意見：重新計數為 14+7+3 筆 tag diff；找到 13 處 `<div mznTag>`（dropdown.stories.ts:189,311,526-527；dropdown-item.stories.ts 7 處；dropdown-item-card.stories.ts 3 處）。compare.ts:690-702 在 class 相同時會繼續往下比，所以 Tag 的子樹已經比過，沒有被藏起來的 diff。

### dropdown-2 AutoCompleteExample story 在滿寬 host 下多包一層 wrapper

- 涵蓋的 diff：2 筆（dropdown 2），kind 為 `style`、`missing`。
  - Stories：Auto Complete Example。
  - 範例路徑：
    - `Auto Complete Example /#width: react 320px, angular 1248px`
    - `Auto Complete Example //div[1] missing: react <div margin-top:12px> holding .mzn-autocomplete, angular none`
- 根因：React 的 story 根節點是 `<div style={{ width: 320 }}>`，裡面放 Tag 與 AutoComplete。Angular 的 story 渲染一個 story component，host 是 `display: block`（滿寬 1248px），裡面再包一層 `<div style="width: 320px">`。兩邊的根節點都是沒有 class 的 div，所以 compare.ts 把 host 與 React 的根節點配對（width diff），React 的第二個子節點找不到對象（missing）。
- 證據：
  - `packages/react/src/Dropdown/Dropdown.stories.tsx:166-178`
  - `packages/ng/dropdown/dropdown.stories.ts:186-200`
  - `tools/parity/compare.ts:542-544`
- 修法：把 story component 的 host 設為 `display: block; width: 320px;`，並刪掉內層的 `<div style="width: 320px;">`，讓 host 成為 320px 的根節點，Tag 與 margin-top 的 div 是它的直接子節點。
- 要改的檔案：`packages/ng/dropdown/dropdown.stories.ts`
- 對使用端的影響：無。
- 驗證方式：重跑 dropdown 的 parity。用已存的 tree、去掉 wrapper 後重播配對，只剩 Tag 的 tag diff（dropdown-1）；AutoComplete 子樹本身兩邊相同。
- 共用根因：無。
- 驗證者的意見：用已存的 tree 重播：React 的 root/div[1] 與 Angular 的 root/div[0]/div[1]（AutoComplete 子樹）逐位元組相同，差別只在 wrapper 與 Tag 的 host。React 的 story 還有把 value/onChange 傳給 AutoComplete，Angular 兩者都沒綁；靜止狀態下看不出來。

### dropdown-item-1 Shortcuts story 的註記用了半形標點

- 涵蓋的 diff：1 筆（dropdown-item 1），kind 為 `text`。
  - Stories：Shortcuts。
  - 範例路徑：`Shortcuts //div[1]/#text[2]: react 注意：單一按鈕（如 K）…, angular 注意:單一按鈕(如 K)…`
- 根因：Angular story 的註記字串用 ASCII 的 `:` `(` `)` 輸入；React 的 story 用全形的 `：（）`。
- 證據：
  - `packages/react/src/Dropdown/DropdownItem.stories.tsx:420`
  - `packages/ng/dropdown/dropdown-item.stories.ts:431`
- 修法：把 React 的字串原樣複製到 `dropdown-item.stories.ts:431`。
- 要改的檔案：`packages/ng/dropdown/dropdown-item.stories.ts`
- 對使用端的影響：無。
- 驗證方式：重跑 dropdown-item 的 parity。
- 共用根因：無。
- 驗證者的意見：無。

### dropdown-item-card-1 副標 `<p>` 被強制設為 Typography variant caption

- 涵蓋的 diff：19 筆（dropdown-item-card 19），kind 為 `attr`。
  - Stories：Playground、Single、Multiple。
  - 範例路徑：`Playground //li[0]/div[0]/div[0]/p[1]@class: react mzn-dropdown-item-card-description mzn-typography--body, angular ...mzn-typography--caption`
- 根因：React 用同一個 helper 渲染標題與描述，`<Typography className=...>` 用預設 variant，所以兩者都帶 `mzn-typography--body`。Angular 在描述的 `<p mznTypography>` 上寫死 `variant="caption"`，得到 `mzn-typography--caption`。兩邊計算後的字體樣式相同（12px，由 `.mzn-dropdown-item-card-description` 設定），只有 class 不同。
- 證據：
  - `packages/react/src/Dropdown/DropdownItemCard.tsx:231-251`
  - `packages/ng/dropdown/dropdown-item-card.component.ts:130`
- 修法：移除描述 `<p mznTypography>` 上的 `variant="caption"`（預設是 body，與上方的標題相同）。
- 要改的檔案：`packages/ng/dropdown/dropdown-item-card.component.ts`
- 對使用端的影響：無（內部的 class 名稱改變；已存的 tree 裡計算後樣式本來就相同）。
- 驗證方式：寫 unit test 斷言描述的 class；重跑 dropdown-item-card 的 parity（也檢查 select / autocomplete 的報告，它們渲染同一張 card）。
- 共用根因：無。
- 驗證者的意見：重新計數為 19 筆（Playground 1、Single 12、Multiple 6）。這些 `<p>` 節點沒有 style diff，所以計算後的字體樣式已經相同。MznSelect 渲染同一張 card（select.component.ts:200），它的報告也會受益。

### dropdown-item-card-2 appendIcon 帶了 React 沒傳的 size 16

- 涵蓋的 diff：18 筆（dropdown-item-card 18），kind 為 `attr`、`style`。
  - Stories：Playground、Single。
  - 範例路徑：
    - `Playground //li[0]/div[0]/div[1]/i[0]@class: react mzn-icon mzn-icon--color, angular mzn-icon mzn-icon--color mzn-icon--size`
    - `Playground //li[0]/div[0]/div[1]/i[0]#--mzn-icon-size: react (none), angular 16px`
- 根因：React 把 append icon 渲染成 `<Icon icon={appendIcon} color={iconColor} />`，沒有 size。Angular 對同一個 icon 傳了 `[size]="16"`，因此多了 class `mzn-icon--size` 與 inline 的 `--mzn-icon-size: 16px`。兩邊渲染出來的方塊都是 16x16。共 9 個 icon，每個 2 筆 diff。
- 證據：
  - `packages/react/src/Dropdown/DropdownItemCard.tsx:353`
  - `packages/ng/dropdown/dropdown-item-card.component.ts:146-153`
- 修法：只刪掉 appendIcon 那個 `<i mznIcon>` 上的 `[size]="16"`。兩個 CheckedIcon 保留，因為 React 那裡也傳 `size={16}`。
- 要改的檔案：`packages/ng/dropdown/dropdown-item-card.component.ts`
- 對使用端的影響：無（已存的 tree 裡 icon 方塊維持 16px）。
- 驗證方式：寫 unit test 斷言 append icon 的 class；重跑 dropdown-item-card 的 parity。
- 共用根因：無。
- 驗證者的意見：重新計數為 18 筆（9 個 icon x attr+style）。已存的 tree 顯示兩邊都是 16x16、font-size 16px。沒有 size 時 icon 是 1em（core 的 icon 樣式），所以會跟著繼承的字級，與 React 完全相同。

### dropdown-item-card-3 停用選項的 aria-disabled 只有 Angular 有

- 涵蓋的 diff：6 筆（dropdown-item-card 6），kind 為 `attr`。
  - Stories：Single、Multiple。
  - 範例路徑：`Single //div[0]/div[1]/table[0]/tbody[1]/tr[2]/td[1]/li[0]@aria-disabled: react (none), angular true`
- 根因：Angular 在選項的 `<li>` 上綁了 `[attr.aria-disabled]="disabled() || null"`。React 的 `<li role="option">` 只加 `--disabled` class，從不輸出 aria-disabled；Vue 的 dropdown-item-card 也沒有。缺少無障礙狀態的是 React 這一邊。
- 證據：
  - `packages/ng/dropdown/dropdown-item-card.component.ts:80`
  - `packages/react/src/Dropdown/DropdownItemCard.tsx:293-314`
- 修法：依決定而定。建議做法：在 React DropdownItemCard 的 `<li>` 加上 `aria-disabled={disabled || undefined}`，Vue 的 dropdown-item-card 做同樣的事，並補測試；Angular 不動。
- 要改的檔案：
  - `packages/react/src/Dropdown/DropdownItemCard.tsx`
  - `packages/vue/dropdown/dropdown-item-card.vue`
- 對使用端的影響：採建議選項時，`@mezzanine-ui/ng` 無影響；React 與 Vue 的停用選項多了 aria-disabled。若改成 Angular 移除它：MznDropdown / MznSelect / MznAutocomplete 的停用選項不再宣告停用狀態。
- 驗證方式：React 與 Vue 各寫 unit test 斷言該屬性；重跑 dropdown-item-card 的 parity（ng），以及同一元件的 Vue parity。
- 共用根因：無。
- 驗證者的意見：重新計數為 6 筆。`packages/react/src/Dropdown` 與 `packages/vue/dropdown` 都沒有 aria-disabled。Angular 刪一個 binding 就能對齊，所以列為待決事項是正確的。注意 React 是穩定版 1.14.0 的套件；這個屬性在那裡屬於新增。

#### 待決問題

問題：停用的 DropdownItemCard（`<li role="option">`）要不要帶 `aria-disabled="true"`？目前只有 Angular 有；React 與 Vue 只加 `--disabled` class，螢幕閱讀器讀不出停用狀態，parity 因此報 6 筆。

選項與後果：

1. React 與 Vue 補上 aria-disabled，Angular 不動。後果：三套一致且無障礙正確；需要改 packages/react 與 packages/vue（跨框架修正，各自補測試），React／Vue 的 DOM 多一個屬性。
2. Angular 移除 aria-disabled，照抄 React。後果：只改一行、diff 歸零；但 Angular 的 Dropdown／Select／AutoComplete 停用選項不再對輔助科技宣告停用，屬無障礙退步。
3. 維持現狀並寫 DEVIATIONS 列。後果：不改程式；但 deviation 是以 (元件, story, kind) 為單位，`dropdown-item-card / * / attr` 會把該元件之後所有 attr diff 一起抑制。

建議：第一個。React 這裡是缺漏而不是設計，補上後三套一致，也不必犧牲 Angular 既有的無障礙行為。

### dropdown-action-1 清除按鈕投影的 close icon 沒有 size

- 涵蓋的 diff：2 筆（dropdown-action 2），kind 為 `attr`、`style`。
  - Stories：With Clear Action。
  - 範例路徑：
    - `With Clear Action //div[0]/div[0]/button[0]/i[0]@class: react mzn-icon mzn-icon--size, angular mzn-icon`
    - `With Clear Action //div[0]/div[0]/button[0]/i[0]#--mzn-icon-size: react 16px, angular (none)`
- 根因：React 把 `icon={CloseIcon}` 傳給 Button，Button 渲染 `<Icon icon={icon} size={16} />`。Angular 的 MznButton 用 content projection 接收 icon；MznDropdownAction 投影的是沒有 `[size]` 的 `<i mznIcon [icon]="closeIcon">`，所以缺少 `mzn-icon--size` 與 `--mzn-icon-size: 16px`。
- 證據：
  - `packages/react/src/Dropdown/DropdownAction.tsx:121-130`
  - `packages/react/src/Button/Button.tsx:132`
  - `packages/ng/dropdown/dropdown-action.component.ts:147`
  - `packages/ng/button/button.directive.ts:66-67`
- 修法：在 clear 模式按鈕裡的 `<i mznIcon [icon]="closeIcon">` 加上 `[size]="16"`。
- 要改的檔案：`packages/ng/dropdown/dropdown-action.component.ts`
- 對使用端的影響：無。
- 驗證方式：在 `dropdown-parts.spec.ts` 加斷言；重跑 dropdown-action 的 parity。
- 共用根因：無。
- 驗證者的意見：無。

### dropdown-action-2 React onClick 沒有同名的 Angular output（clicked / customClicked）

- 涵蓋的 diff：4 筆（dropdown-item-card 2、dropdown-action 2），kind 為 `output`。
  - Stories：`__api__`。
  - 範例路徑：
    - `dropdown-item-card __api__ output.click: react present, angular missing`
    - `dropdown-item-card __api__ output.clicked: react missing, angular present`
    - `dropdown-action __api__ output.customClicked: react missing, angular present`
- 根因：api.ts 把 React 的 `onClick` 轉成 output `click`。MznDropdownItemCard 把它命名為 `clicked`，MznDropdownAction 命名為 `customClicked`。`packages/ng` 裡沒有任何元件宣告名為 `click` 的 output：host 上的 `(click)` 綁定同時會收到內部 `<li>` / 按鈕冒泡上來的原生 click，handler 會執行兩次或被錯的按鈕觸發。repo 已經用攔下原生事件的方式防護 `change` 的同類衝突。
- 證據：
  - `tools/parity/api.ts:743-749`
  - `packages/react/src/Dropdown/DropdownItemCard.tsx:97`
  - `packages/ng/dropdown/dropdown-item-card.component.ts:83,261`
  - `packages/ng/dropdown/dropdown-action.component.ts:159,233`
  - `packages/ng/picker/formatted-input.component.ts:100`
- 修法：依決定而定。建議做法：在 api.ts 的 ng target output 命名與 SKILL.md 命名表裡訂一條全 repo 規則 `onClick -> clicked`；把內部的 `customClicked` 改名為 `clicked`（dropdown-action.component.ts、dropdown-item.component.ts:367、story、spec）。MznDropdownItemCard 維持 `clicked`。
- 要改的檔案：
  - `tools/parity/api.ts`
  - `.claude/skills/architecting-angular-components/SKILL.md`
  - `packages/ng/dropdown/dropdown-action.component.ts`
  - `packages/ng/dropdown/dropdown-item.component.ts`
  - `packages/ng/dropdown/dropdown-action.stories.ts`
  - `packages/ng/dropdown/dropdown-parts.spec.ts`
- 對使用端的影響：採建議選項時無影響（公開的 MznDropdownItemCard 維持 `(clicked)`）。若改名為 `click`：MznDropdownItemCard 的使用端必須把 `(clicked)` 改成 `(click)`。
- 驗證方式：寫 Angular unit test 證明在有 `click` output 的 host 上，`(click)` 也會被冒泡的原生 click 觸發（作為這條規則的依據）；為 api.ts 的對應規則寫測試；重跑 dropdown-item-card 與 dropdown-action 的 parity。
- 共用根因：`tools/parity/api.ts` 的 ng target output 命名，加上 SKILL.md 的 Output 命名表。`onClick -> clicked` 規則會清掉 dropdown-item-card（2）、clear-actions（2），以及把 `customClicked` 改名之後的 dropdown-action（2）。tag（`tagClick`）與 selection-card（output 直接叫 `onClick`）仍需要公開改名；action-button、spinner-button、select-button 多出的 `clicked` 沒有對應的 React prop，不受影響。
- 驗證者的意見（verdict 為 corrected）：根因成立（ng 沒有任何 output 叫 `click`；Angular 也會為同名 output 掛上原生 listener）。共用根因的說法被高估：`onClick` 在 ng 有四種寫法（`clicked`、`customClicked`、MznTag 的 `tagClick`、MznSelectionCard 的 `onClick`），`clicked` 規則清掉的是 3 個元件的 6 筆 diff，不是 5 個元件。

#### 待決問題

問題：React 的 `onClick` 在 Angular 要叫什麼 output？parity 期待 `click`，但 Angular 在 host 上寫 `(click)` 會同時訂閱同名 output 與原生 click（內部元素冒泡上來），造成重複或誤觸發。目前 ng 內有四種寫法：`clicked`（MznDropdownItemCard 公開、MznClearActions 等）、`customClicked`（MznDropdownAction 內部）、`tagClick`（MznTag）、`onClick`（MznSelectionCard）。

選項與後果：

1. 改名為 click，並在元件內擋掉原生 click 冒泡。後果：名稱與 React 完全一致、不需動 harness；公開元件的 `(clicked)` 是破壞性改名；為了不重複觸發必須 stopPropagation，document 層的 click-away、追蹤等監聽會收不到這些點擊。
2. 訂為全專案慣例：onClick 對應 clicked，寫進 api.ts 與 SKILL.md 命名表。後果：新增一條 harness 規則，需要你核可。dropdown-item-card 2 筆、clear-actions 2 筆立即消失，dropdown-action 把內部的 customClicked 改名後再消 2 筆。tag（tagClick）與 selection-card（onClick）要另外做公開改名才會消失；action-button、spinner-button、select-button 多出的 clicked 沒有對應的 React prop，不受這條規則影響。
3. 維持現狀，每個元件各寫一列 DEVIATIONS。後果：不改程式也不改 harness；但每一列會抑制該元件所有 output diff，之後 output 的迴歸看不到。

建議：第二個。原生事件同名是 Angular 的平台限制，一條明文慣例比逐元件寫 deviation 精準，也不必吃掉冒泡；但它不會自動清掉 tag 與 selection-card，那兩個公開改名要另外問。

### dropdown-action-3 內部元件上保留了與 React 命名並存的 deprecated 別名

- 涵蓋的 diff：5 筆（dropdown-action 3、dropdown-item 2），kind 為 `output`、`input`。
  - Stories：`__api__`。
  - 範例路徑：
    - `dropdown-action __api__ output.cancelled: react missing, angular present`
    - `dropdown-item __api__ output.itemHovered: react missing, angular present`
    - `dropdown-item __api__ input.headerContentTemplate: react missing, angular present`
- 根因：對齊 React 命名的成員已經存在（`cancel`/`clear`/`confirm`、`hover`、`headerContent`），舊名稱（`cancelled`/`cleared`/`confirmed`、`itemHovered`、`headerContentTemplate`）被保留為 `@deprecated` 別名，平行 emit 或讀取。它們在 React 沒有對應物。兩個元件都沒有從 `@mezzanine-ui/ng/dropdown` 匯出；仍綁定舊名稱的只有套件內的樣板、stories 與 specs。
- 證據：
  - `packages/ng/dropdown/dropdown-action.component.ts:202-230,262-275`
  - `packages/ng/dropdown/dropdown-item.component.ts:390,399,553,577,1015-1017`
  - `packages/ng/dropdown/index.ts:1-9`
  - `packages/ng/dropdown/dropdown.component.ts:174,195,247,268`
  - `packages/react/src/Dropdown/DropdownAction.tsx:29-40`
- 修法：刪除五個別名與它們的 emit。把套件內的使用點改綁 `cancel`/`clear`/`confirm`、`hover`、`headerContent`：dropdown-item.component.ts:364-366、dropdown.component.ts:174/195/247/268、dropdown-action.stories.ts、dropdown-parts.spec.ts、JSDoc 範例。
- 要改的檔案：
  - `packages/ng/dropdown/dropdown-action.component.ts`
  - `packages/ng/dropdown/dropdown-item.component.ts`
  - `packages/ng/dropdown/dropdown.component.ts`
  - `packages/ng/dropdown/dropdown-action.stories.ts`
  - `packages/ng/dropdown/dropdown-parts.spec.ts`
- 對使用端的影響：無（MznDropdownAction 與 MznDropdownItem 沒有從套件入口匯出；build 出來的 d.ts 只匯出 MznDropdown 與 MznDropdownItemCard）。
- 驗證方式：`yarn check packages/ng/dropdown --templates`、dropdown 的 specs、重跑 dropdown-action 與 dropdown-item 的 parity。
- 共用根因：無。
- 驗證者的意見：重新計數為 5 筆。兩個元件都不在 `packages/ng/dropdown/index.ts`，也不在 build 出來的 d.ts 匯出行裡；綁定舊名稱的只有 dropdown.component.ts、dropdown-item.component.ts、story 與 dropdown-parts.spec.ts。

### dropdown-action-4 Angular 專屬的 mode input 取代了 React 的 callback 推導

- 涵蓋的 diff：1 筆（dropdown-action 1），kind 為 `input`。
  - Stories：`__api__`。
  - 範例路徑：`dropdown-action __api__ input.mode: react missing, angular present`
- 根因：React 的 DropdownAction 依據傳入了哪些 callback 來決定按鈕。MznDropdownAction 用 signal `output()`，它無法回報有沒有 listener，所以改收一個 Angular 專屬的 `mode` input，MznDropdownItem 再從 clearText / actionText 猜模式。`@Output() EventEmitter.observed` 可以得知 listener 是否存在，而且 `description-content.component.ts` 已經在用。
- 證據：
  - `packages/react/src/Dropdown/DropdownAction.tsx:79-84`
  - `packages/ng/dropdown/dropdown-action.component.ts:126-163,191`
  - `packages/ng/dropdown/dropdown-item.component.ts:352-369,710-721`
  - `packages/ng/navigation/navigation-user-menu.component.ts:148-151`
  - `packages/ng/description/description-content.component.ts:72,106`
- 修法：依決定而定。最小做法：拿掉 `mode`；把 MznDropdownAction 的四個 output 改成 `@Output() EventEmitter`，像 React 一樣由 `.observed` 推導按鈕；MznDropdownItem 每個模式各渲染一個 `<div mznDropdownAction>` 分支，只綁該模式的 output。完整對齊則另外把 MznDropdown 的四個 action output 也改成 EventEmitter、只轉發有人訂閱的，並讓 MznNavigationUserMenu 不再無條件重新 emit 四個。
- 要改的檔案：
  - `packages/ng/dropdown/dropdown-action.component.ts`
  - `packages/ng/dropdown/dropdown-item.component.ts`
  - `packages/ng/dropdown/dropdown.component.ts`
  - `packages/ng/navigation/navigation-user-menu.component.ts`
  - `packages/ng/dropdown/dropdown-action.stories.ts`
  - `packages/ng/dropdown/dropdown-parts.spec.ts`
  - `packages/ng/dropdown/dropdown.component.spec.ts`
- 對使用端的影響：只做內部那一步時無影響。完整對齊會改變公開的 MznDropdown 與 MznNavigationUserMenu：按鈕改為跟著綁了 (actionCancel)/(actionConfirm)/(actionClear)/(actionCustom) 中的哪些，而不是設了哪些文字。開了 showDropdownActions 但沒綁任何 action output 時不渲染 action 區（目前是 Cancel + Confirm）；只綁 (actionClear) 時即使沒有 actionClearText 也會顯示 Clear；有 actionClearText 但沒綁 (actionClear) 時不再切換模式。
- 驗證方式：針對各種 output 綁定組合寫 unit test（渲染哪些按鈕），包含透過樣板綁定時的 `EventEmitter.observed`；重跑 dropdown-action、dropdown-item、dropdown 的 parity。
- 共用根因：無。
- 驗證者的意見（verdict 為 corrected）：這不是平台限制：`EventEmitter.observed` 已經用在 description-content.component.ts:72,106。修法寫得不夠具體：樣板上的 listener 一定會訂閱，所以 MznDropdownItem 需要每個模式一個分支；而 MznNavigationUserMenu 會重新 emit 全部四個 action output（navigation-user-menu.component.ts:148-151），這會讓公開 MznDropdown 上的推導失效。effort 是 L。

#### 待決問題

問題：MznDropdownAction（內部元件）用 Angular 專屬的 `mode` input 決定顯示哪組按鈕；React 是看傳了哪些 callback 來推導（有 onClear 沒 onClick 是清除、有 onClick 沒 onClear 是自訂、Cancel／Confirm 各自有 callback 才出現）。公開的 MznDropdown 目前則是看 `actionClearText`／`actionText` 有沒有給。要對齊到哪一層？

選項與後果：

1. 只對齊內部：刪掉 mode，MznDropdownAction 用 `@Output() EventEmitter` 的 `.observed` 照 React 推導。後果：這 1 筆 diff 消失、消費端畫面不變。MznDropdownItem 仍照現在的文字規則選模式，只是改成每個模式各渲染一個只綁該模式 output 的分支。公開 MznDropdown 與 React 的判定差異繼續存在，要另記為待確認事項。
2. 完整對齊 React，連公開的 MznDropdown 一起改。後果：MznDropdown 的四個 action output 也改成 EventEmitter 並只轉發有人訂閱的；MznNavigationUserMenu 目前無條件轉發四個，也要跟著改。既有畫面會變：開了 showDropdownActions 但沒綁任何 action output 時不再顯示 Cancel／Confirm；只綁 (actionClear) 就會出現清除按鈕。工作量超過一天。
3. 保留 mode，寫一列 DEVIATIONS。後果：行為不變；`dropdown-action / api / input` 這一列會抑制該元件所有 input diff。
4. 保留 mode，不寫 deviation。後果：不動任何東西；這 1 筆 diff 永遠留著，總數無法歸零。

建議：第二個，分兩步做：先完成第一個選項的內部部分讓 diff 歸零，再改公開行為並補測試。若不想在 RC 期間改變既有畫面，就停在第一個，把公開行為的差異記為待確認事項。

### dropdown-item-2 action 按鈕事件以四個 Angular 專屬 output 轉發

- 涵蓋的 diff：4 筆（dropdown-item 4），kind 為 `output`。
  - Stories：`__api__`。
  - 範例路徑：
    - `dropdown-item __api__ output.actionCancelled: react missing, angular present`
    - `dropdown-item __api__ output.actionCustomClicked: react missing, angular present`
- 根因：React 把 action 的 callback 放在 `actionConfig`（`onCancel`/`onClear`/`onConfirm`/`onClick`）裡交給 DropdownItem，再展開傳給 DropdownAction。Angular 的 MznDropdown 組出來的 `actionConfig` 不含 callback，所以 MznDropdownItem 透過 `actionCancelled`/`actionCleared`/`actionConfirmed`/`actionCustomClicked` 轉發按鈕事件，React 沒有這些。Angular 的 DropdownActionProps interface 已經宣告了這四個 callback。
- 證據：
  - `packages/react/src/Dropdown/Dropdown.tsx:418-431`
  - `packages/react/src/Dropdown/DropdownItem.tsx:1120-1124`
  - `packages/ng/dropdown/dropdown-item.component.ts:352-369,532-541`
  - `packages/ng/dropdown/dropdown.component.ts:191-194,650-660`
  - `packages/ng/dropdown/dropdown-action.component.ts:50-67`
- 修法：MznDropdown 在 `resolvedActionConfig` 加上 `onCancel`/`onClear`/`onConfirm`/`onClick` closure（各自 emit 它自己的 output）；MznDropdownItem 從 DropdownAction 的 output 呼叫 `ac.onCancel?.()` 等，並拿掉這四個 output。除非 dropdown-action-4 選擇用推導，否則 `resolvedActionMode` 必須停止以 callback 是否存在為依據。Story 比照 React，把 callback 放進 `actionConfig`。
- 要改的檔案：
  - `packages/ng/dropdown/dropdown-item.component.ts`
  - `packages/ng/dropdown/dropdown.component.ts`
  - `packages/ng/dropdown/dropdown-item.stories.ts`
  - `packages/ng/dropdown/dropdown-parts.spec.ts`
- 對使用端的影響：無（MznDropdownItem 未匯出；MznDropdown 自己的 action output 名稱不變）。
- 驗證方式：`dropdown.component.spec`：每個 action 按鈕仍 emit 對應的 MznDropdown output；重跑 dropdown-item 與 dropdown 的 parity。
- 共用根因：無。
- 驗證者的意見：重新計數為 4 筆。Angular 的 DropdownActionProps 已經宣告四個 callback（dropdown-action.component.ts:51-65）。一旦 MznDropdown 一律提供 closure，`resolvedActionMode`（dropdown-item.component.ts:716-717）會永遠回傳 'clear'；分析已標出這點，所以要與 dropdown-action-4 一起做。

### dropdown-item-3 output 叫 selected 而不是對齊 React 的 select

- 涵蓋的 diff：4 筆（dropdown-item 2、select-button 2），kind 為 `output`。
  - Stories：`__api__`。
  - 範例路徑：
    - `dropdown-item __api__ output.select: react present, angular missing`
    - `dropdown-item __api__ output.selected: react missing, angular present`
    - `select-button __api__ output.selected: react missing, angular present`
- 根因：React 的 `onSelect` 對應 output `select`。MznDropdownItem 與 MznInputSelectButton 把它叫做 `selected`，而 MznDropdown 已經用 `select`。SelectButton 的 payload 也不同：React 傳 `option.id`（字串），Angular emit 整個 DropdownOption。
- 證據：
  - `packages/core/src/dropdown/dropdown.ts:174`
  - `packages/react/src/Input/SelectButton/SelectButton.tsx:51,91-93`
  - `packages/ng/dropdown/dropdown-item.component.ts:556`
  - `packages/ng/input/select-button.component.ts:122,134-137`
  - `packages/ng/dropdown/dropdown.component.ts:199,272,570`
- 修法：兩個 output 都改名為 `select`；MznInputSelectButton 改 emit `option.id`。更新 dropdown.component.ts:199/272、兩個 story、specs。原生的 `select`（文字選取）會從清單 header 裡的 input 冒泡上來，所以要在到達 host 之前攔下，例如在 header 的 `<li>` 上寫 `(select)="$event.stopPropagation()"`，並用測試涵蓋。
- 要改的檔案：
  - `packages/ng/dropdown/dropdown-item.component.ts`
  - `packages/ng/dropdown/dropdown.component.ts`
  - `packages/ng/dropdown/dropdown-item.stories.ts`
  - `packages/ng/dropdown/dropdown-parts.spec.ts`
  - `packages/ng/input/select-button.component.ts`
  - `packages/ng/input/select-button.stories.ts`
- 對使用端的影響：無（MznDropdownItem 與 MznInputSelectButton 都沒有從各自的套件入口匯出）。
- 驗證方式：unit test：在 header 的 input 選取文字不會觸發 `(select)` handler；`yarn check --templates`；重跑 dropdown-item 與 select-button 的 parity。
- 共用根因：無。
- 驗證者的意見：重新計數為 4 筆；兩個元件都未匯出。原生 `select` 的風險是真的：inline 的 header input 位於 MznDropdownItem 的 host 之內。另一種保留冒泡的防護是在 MznDropdown.onItemSelected 忽略 `Event` 型別的 payload，而不是在 header 的 `<li>` 上 stopPropagation。

### dropdown-item-4 Angular 專屬、永遠為 true 的 showCheckIcon input

- 涵蓋的 diff：1 筆（dropdown-item 1），kind 為 `input`。
  - Stories：`__api__`。
  - 範例路徑：`dropdown-item __api__ input.showCheckIcon: react missing, angular present`
- 根因：`showCheckIcon`（預設 true）只存在於 MznDropdownItem。唯一讀它的是 `resolveTreeCheckSite`，而唯一的呼叫者 MznDropdown 在兩個分支都綁 `[showCheckIcon]="true"`。React 的 DropdownItem 沒有這個 prop。
- 證據：
  - `packages/ng/dropdown/dropdown-item.component.ts:174,478,907`
  - `packages/ng/dropdown/dropdown.component.ts:187,260`
  - `packages/react/src/Dropdown/DropdownItem.tsx:48-199`
- 修法：移除這個 input、它的 `[attr.showCheckIcon]` host reset、`resolveTreeCheckSite` 裡的 early return，以及兩處 `[showCheckIcon]="true"` 綁定。
- 要改的檔案：
  - `packages/ng/dropdown/dropdown-item.component.ts`
  - `packages/ng/dropdown/dropdown.component.ts`
- 對使用端的影響：無（內部元件；這個值從來只有 true）。
- 驗證方式：既有的 dropdown specs；重跑 dropdown-item 的 parity。
- 共用根因：無。
- 驗證者的意見：唯一的讀取點是 dropdown-item.component.ts:907；唯一的綁定點是 dropdown.component.ts:187,260，兩處都是字面值 true。

### dropdown-item-5 Angular 專屬的 customWidth 寫在清單 `<ul>` 上

- 涵蓋的 diff：1 筆（dropdown-item 1），kind 為 `input`。
  - Stories：`__api__`。
  - 範例路徑：`dropdown-item __api__ input.customWidth: react missing, angular present`
- 根因：React 只把 `customWidth` 套在 popper 的浮動元素上（一個 floating-ui middleware）；DropdownItem 沒有寬度 prop，清單靠 CSS `width: 100%` 填滿它。Angular 的 MznDropdown 另外把 `customWidth` 轉給 MznDropdownItem，後者把它寫成 `<ul>` 的 inline `width`，包含 inline 模式（`inputPosition="inside"`），而 React 在那個模式會忽略它。
- 證據：
  - `packages/react/src/Dropdown/Dropdown.tsx:555-573,1110`
  - `packages/react/src/Dropdown/DropdownItem.tsx:753-767`
  - `packages/ng/dropdown/dropdown-item.component.ts:316,414,698-704`
  - `packages/ng/dropdown/dropdown.component.ts:169,212,227-231,242,584-587`
  - `packages/core/src/dropdown/_dropdown-styles.scss:205-210`
- 修法：依決定而定。建議做法：移除這個 input 與 `<ul>` 的寬度綁定；popper 模式下在設了 `customWidth` 時讓 wrapper 填滿浮層（`fillsPopperWidth` 對 customWidth 也為 true），清單就靠 CSS `width: 100%` 維持浮層寬度。
- 要改的檔案：
  - `packages/ng/dropdown/dropdown-item.component.ts`
  - `packages/ng/dropdown/dropdown.component.ts`
  - `packages/ng/dropdown/dropdown.component.spec.ts`
- 對使用端的影響：popper 模式（預設，也包含 MznInput 的 select button 與 MznInputSelectButton）：預期外觀相同。採建議選項時，`<div mznDropdown inputPosition="inside" [customWidth]=...>` 不再把清單變窄，與 React 相同。
- 驗證方式：在真實瀏覽器量測 popper 模式下設了 `customWidth` 時，開啟的清單在修改前後的寬度（MznDropdown 與 MznInput 的 select variant，dropdownWidth 120）；為 wrapper 寬度寫 unit test；重跑 dropdown、dropdown-item、select-button、input 的 parity。
- 共用根因：無。
- 驗證者的意見：React 只把 customWidth 套在浮動元素（Dropdown.tsx:556-573）。建議的修法會反轉一個既有斷言：dropdown.component.spec.ts:595-600 預期設了 customWidth 時 popper wrapper 的寬度是 ''，所以那個測試必須改寫，不只是擴充。

#### 待決問題

問題：MznDropdownItem（內部元件）有 Angular 專屬的 `customWidth`，把寬度直接寫在 `<ul>` 上。React 只把 `customWidth` 套在 popper 浮層，內嵌模式（inputPosition="inside"）完全不生效。要移除這個 input 時，內嵌模式要怎麼處理？

選項與後果：

1. 完全比照 React。後果：移除 input；popper 模式改由外層填滿浮層，畫面不變；內嵌模式下 `customWidth` 不再有作用，現有「inside + customWidth」的清單會變回滿寬。
2. 移除 input，但 MznDropdown 在內嵌模式自己保留寬度。後果：畫面完全不變、diff 消失；但留下一個 React 沒有、parity 也看不到的 Angular 專屬行為。
3. 保留 input，寫一列 DEVIATIONS。後果：不改程式；`dropdown-item / api / input` 這一列會抑制該元件所有 input diff。

建議：第一個。MznDropdownItem 是內部元件、ng 仍在 RC，直接對齊 React 最單純；在 release note 註明內嵌模式的 customWidth 不再生效。

### dropdown-item-6 React DropdownItem 宣告了 sameWidth 卻從未讀取

- 涵蓋的 diff：1 筆（dropdown-item 1），kind 為 `input`。
  - Stories：`__api__`。
  - 範例路徑：`dropdown-item __api__ input.sameWidth: react present, angular missing`
- 根因：`DropdownItemProps.sameWidth` 有宣告，Dropdown 也往下傳，但 DropdownItem 從未解構或讀取它；同寬是由 Dropdown 的 popper middleware 處理。Vue 照抄了這個無作用的 prop。MznDropdownItem 沒有這個 input（Angular 的 `sameWidth` 在 MznDropdown 與 popper directive 上）。
- 證據：
  - `packages/react/src/Dropdown/DropdownItem.tsx:104-108,265-295`
  - `packages/react/src/Dropdown/Dropdown.tsx:575-588,852`
  - `packages/vue/dropdown/dropdown-item.types.ts:96`
  - `packages/ng/dropdown/dropdown.component.ts:218,397`
- 修法：依決定而定。建議做法：從 React 的 `DropdownItemProps` 與 Dropdown 的 `baseDropdownItemProps` 刪除 `sameWidth`，並從 Vue 的 dropdown-item types / defaults 與它的 pass-through 刪除。
- 要改的檔案：
  - `packages/react/src/Dropdown/DropdownItem.tsx`
  - `packages/react/src/Dropdown/Dropdown.tsx`
  - `packages/vue/dropdown/dropdown-item.types.ts`
  - `packages/vue/dropdown/dropdown-item.vue`
  - `packages/vue/dropdown/dropdown.vue`
- 對使用端的影響：`@mezzanine-ui/ng` 無影響。採建議選項時：`@mezzanine-ui/react` 是穩定版 1.14.0 的套件，且匯出 DropdownItem 與 DropdownItemProps，直接對 DropdownItem 傳 `sameWidth` 的程式在移除後會出現型別錯誤（這個 prop 從來沒有效果）。Vue RC 同理。
- 驗證方式：對 react 與 vue 跑 `yarn check`；重跑 dropdown-item 的 ng parity 與 vue parity。
- 共用根因：無。
- 驗證者的意見（verdict 為 corrected）：死 prop 已確認：DropdownItem.tsx 只宣告了 sameWidth（第 108 行）。原分析的 filesToChange 漏了 Vue 在 `packages/vue/dropdown/dropdown.vue:595` 的 pass-through。`@mezzanine-ui/react` 是穩定版 1.14.0 且匯出 DropdownItemProps，所以建議的移除在已發行的套件上屬於型別層面的破壞性變更；待決問題應該明說這點。

#### 待決問題

問題：React 的 `DropdownItemProps.sameWidth` 有宣告、Dropdown 也往下傳，但 DropdownItem 從未讀取它（同寬由 Dropdown 的 popper middleware 處理），Vue 也照抄了這個沒有作用的 prop。Angular 的 MznDropdownItem 沒有，所以報 1 筆。要怎麼處理？

選項與後果：

1. 從 React 與 Vue 移除這個無作用的 prop。後果：三套一致、少一個誤導的 API。@mezzanine-ui/react 是已發行的穩定版（1.14.0）且公開匯出 `DropdownItemProps`，直接對 DropdownItem 傳 sameWidth 的使用者升級後會出現型別錯誤（原本就沒有效果）。要動 React 的 DropdownItem.tsx、Dropdown.tsx 與 Vue 的 types、dropdown-item.vue、dropdown.vue。
2. Angular 加一個不做事的 sameWidth input。後果：只改 Angular、diff 歸零、React 不必動；但刻意複製一個無作用的 API（MznDropdownItem 未對外匯出，影響僅在套件內）。
3. 寫一列 DEVIATIONS。後果：不改程式；`dropdown-item / api / input` 這一列會抑制該元件所有 input diff。

建議：第一個。這是 React 的死 prop，移除才是修正；若不想在穩定版 React 移除公開型別欄位，退而選第二個，成本最低且只影響內部元件。

### dropdown-item-card-4 React className 以 extraClass 之名公開

- 涵蓋的 diff：1 筆（dropdown-item-card 1），kind 為 `input`。
  - Stories：`__api__`。
  - 範例路徑：`dropdown-item-card __api__ input.extraClass: react missing, angular present`
- 根因：React 的 `className` 落在 `<li>` 上。Angular 的 host 是 `display: contents` 的 wrapper，host 上的 class 到不了 `<li>`，所以元件用 input `extraClass` 提供這個 pass-through。harness 在兩邊都會略過 `className`（SKIP_PROP_NAMES），所以只報出這個名稱不同的 input。另外 7 個 ng 元件把這個 input 叫做 `className`。
- 證據：
  - `packages/react/src/Dropdown/DropdownItemCard.tsx:55,306`
  - `packages/ng/dropdown/dropdown-item-card.component.ts:48,258,371`
  - `tools/parity/api.ts:182-196`
  - `packages/ng/select/select.component.ts:238`
  - `packages/ng/dropdown/dropdown-item.component.ts:240`
- 修法：依決定而定。建議做法：把 input 改名為 `className`（需要時加 `[attr.className]: null`），並更新套件內唯一的綁定 dropdown-item.component.ts:240。
- 要改的檔案：
  - `packages/ng/dropdown/dropdown-item-card.component.ts`
  - `packages/ng/dropdown/dropdown-item.component.ts`
- 對使用端的影響：採建議選項時，在 MznDropdownItemCard 上綁 `[extraClass]` 的使用端必須改名為 `[className]`（否則編譯期報錯）。
- 驗證方式：`yarn check packages/ng/dropdown --templates`；寫 spec 確認 class 有到 `<li>`；重跑 dropdown-item-card 與 dropdown-item 的 parity（Tree story 有用到）。
- 共用根因：無。
- 驗證者的意見：有 7 個 ng 元件宣告 `className = input`（drawer、overflow-tooltip、overflow-counter-tag、layout-main、anchor-group、select、badge）；api.ts:1239-1242 在 Angular 這邊也會丟掉它。repo 內唯一綁 `[extraClass]` 的是 dropdown-item.component.ts:240；MznSelect 沒有綁。

#### 待決問題

問題：公開元件 MznDropdownItemCard 把 React 的 `className`（加在 `<li>` 上的額外 class）命名為 `extraClass`。專案內另外 7 個 Angular 元件（Select、Badge、Drawer 等）都叫 `className`，harness 也會略過這個名稱。要改名嗎？

選項與後果：

1. 直接改名為 className。後果：與 React 及其他 ng 元件一致、diff 消失；使用 `[extraClass]` 的消費端樣板要改名（編譯期就會報錯）。套件內只有 MznDropdownItem 一處使用。
2. 新增 className，保留 extraClass 為 deprecated 別名。後果：不破壞現有樣板；但別名還在的期間這 1 筆 diff 不會消失。
3. 保留 extraClass，寫一列 DEVIATIONS。後果：不改程式；`dropdown-item-card / api / input` 這一列會抑制該元件所有 input diff。

建議：第一個。ng 仍在 RC，已知使用點只有套件內一處，現在改名成本最低。

### dropdown-item-card-5 公開元件上保留 deprecated 的 hovered output

- 涵蓋的 diff：1 筆（dropdown-item-card 1），kind 為 `output`。
  - Stories：`__api__`。
  - 範例路徑：`dropdown-item-card __api__ output.hovered: react missing, angular present`
- 根因：新增了 `mouseEnter`（React 的 `onMouseEnter`），舊的 `hovered` 被保留為 `@deprecated` 別名；mouseenter 時兩者都 emit。`hovered` 在 React 沒有對應物。MznDropdownItemCard 從 `@mezzanine-ui/ng/dropdown` 匯出，而 MznDropdownItem 仍有三處綁 `(hovered)`。
- 證據：
  - `packages/react/src/Dropdown/DropdownItemCard.tsx:101`
  - `packages/ng/dropdown/dropdown-item-card.component.ts:272,277,456-459`
  - `packages/ng/dropdown/dropdown-item.component.ts:227,258,278`
  - `packages/ng/dropdown/index.ts:8`
- 修法：依決定而定。建議做法：刪除 `hovered` 與它的 emit；把 dropdown-item.component.ts:227/258/278 與 dropdown-parts.spec.ts:57 改綁 `(mouseEnter)`。
- 要改的檔案：
  - `packages/ng/dropdown/dropdown-item-card.component.ts`
  - `packages/ng/dropdown/dropdown-item.component.ts`
  - `packages/ng/dropdown/dropdown-parts.spec.ts`
- 對使用端的影響：採建議選項時，在 MznDropdownItemCard 上綁 `(hovered)` 的使用端必須改成 `(mouseEnter)`（否則編譯期報錯）。
- 驗證方式：`yarn check packages/ng/dropdown --templates`；dropdown-parts.spec 的 hover 測試；重跑 dropdown-item-card 的 parity。
- 共用根因：無。
- 驗證者的意見：綁 `(hovered)` 的地方：dropdown-item.component.ts:227,258,278 與 dropdown-parts.spec.ts:57。MznSelect（select.component.ts:200）有用這張 card，但 `(hovered)` 與 `(mouseEnter)` 都沒綁。

#### 待決問題

問題：公開元件 MznDropdownItemCard 的 `hovered` output 已標 @deprecated，取代它的 `mouseEnter`（對應 React `onMouseEnter`）已存在且兩者同時 emit。要現在移除 `hovered` 嗎？

選項與後果：

1. 現在移除。後果：diff 消失；消費端的 `(hovered)` 要改成 `(mouseEnter)`（編譯期報錯）；套件內 3 處綁定一併改。
2. 保留到約定的版本再移除。後果：不破壞現有樣板；在那之前這 1 筆 diff 一直存在，總數無法歸零。
3. 保留並寫一列 DEVIATIONS。後果：`dropdown-item-card / api / output` 這一列會抑制該元件所有 output diff，連 click／clicked 那一組也會被蓋掉。

建議：第一個。ng 仍在 RC（1.0.0-rc.32）且替代名稱已存在，趁 1.0 前移除。

### select-button-1 closeOnSelect 未實作

- 涵蓋的 diff：1 筆（select-button 1），kind 為 `input`。
  - Stories：`__api__`。
  - 範例路徑：`select-button __api__ input.closeOnSelect: react present, angular missing`
- 根因：React 的 SelectButton 有 `closeOnSelect`（預設 true），只有在它為 true 時才在選取後關閉 dropdown。MznInputSelectButton 沒有這個 input，在 `onOptionSelect` 裡一律呼叫 `open.set(false)`。
- 證據：
  - `packages/react/src/Input/SelectButton/SelectButton.tsx:27,69,89-99`
  - `packages/ng/input/select-button.component.ts:134-137`
- 修法：加上 `readonly closeOnSelect = input(true)` 與 `[attr.closeOnSelect]: null` host reset，`onOptionSelect` 只在它為 true 時關閉。為兩個值各補 spec。
- 要改的檔案：`packages/ng/input/select-button.component.ts`
- 對使用端的影響：無（預設值維持現在的行為；這個元件沒有從 `@mezzanine-ui/ng/input` 匯出）。
- 驗證方式：unit test：`[closeOnSelect]="false"` 時選取後 dropdown 保持開啟；重跑 select-button 的 parity。
- 共用根因：無。
- 驗證者的意見：MznInputSelectButton 不在 `packages/ng/input/index.ts` 裡，只有它自己的 story 引用它。React 另外還把 `disabled` 與 `onVisibilityChange` 傳給 Dropdown（SelectButton.tsx:110,113），並用 checkSite 'suffix' 標示已選的選項（102-105）；Angular 這些都沒做，在關閉狀態的 story 裡看不出來。

### select-button-2 Angular 專屬的 clicked output，React 無對應 prop、也沒有人綁定

- 涵蓋的 diff：1 筆（select-button 1），kind 為 `output`。
  - Stories：`__api__`。
  - 範例路徑：`select-button __api__ output.clicked: react missing, angular present`
- 根因：React 的 SelectButton 把原生 button props（`...rest`，包含 `onClick`）轉給 `<button>`；那些是 HTML passthrough，不屬於被比對的 API。Angular 加了一個從 `onToggle` emit 的 `clicked` output。`packages/ng` 裡沒有任何地方綁它：這個元件只被自己的 story 使用，MznInput 則是自己接 MznInputSelectButtonTrigger。
- 證據：
  - `packages/react/src/Input/SelectButton/SelectButton.tsx:18-22,121-133`
  - `packages/ng/input/select-button.component.ts:118-132`
  - `packages/ng/input/index.ts:1-2`
  - `packages/ng/input/input.component.ts:157-165`
- 修法：刪除 `clicked` output 與 `onToggle` 裡的 emit。`display: contents` host 上的原生 `(click)` 仍然收得到 trigger 按鈕的 click。
- 要改的檔案：`packages/ng/input/select-button.component.ts`
- 對使用端的影響：無（未匯出；repo 內沒有綁定者）。
- 驗證方式：`yarn check packages/ng/input --templates`；重跑 select-button 的 parity。
- 共用根因：無。
- 驗證者的意見：story 只綁 `(selected)`（select-button.stories.ts:26,38）；沒有任何地方綁 `(clicked)`。dropdown 清單在 CDK overlay 裡，所以只有 trigger 按鈕的 click 會冒泡到 `display: contents` 的 host。

## 未涵蓋的 diff

無。

accounting 核對結果（實際筆數 / 已歸入 cluster 的筆數）：`dropdown` 16 / 16、`dropdown-item` 19 / 19、`dropdown-item-card` 50 / 50、`dropdown-action` 8 / 8、`select-button` 4 / 4。沒有落差，也沒有 unaccounted 的 diff。

## 報告看不到的差異

### 分析時的觀察（observations）

1. 本家族 97 筆 diff 全數涵蓋：dropdown 16、dropdown-item 19、dropdown-item-card 50、dropdown-action 8、select-button 4。
2. Deviation 列的粒度很粗：`tools/parity/deviations.ts:66,83-87` 只用 (component, story, kind) 當 key，所以一列 `api / input` 或 `api / output` 會抑制該元件所有 input 或 output diff。dropdown 已經兩列都有（`DEVIATIONS.md:45-46`），因此 MznDropdown 之後任何 API 偏移都看不到。以唯讀方式執行 extractor 顯示，它目前的原始 API diff 正好是記錄在案的三個名稱（anchor、open、opened）。上面每一個「寫一列 DEVIATIONS」的選項都帶有這個代價。
3. MznDropdownItem、MznDropdownAction 與 MznInputSelectButton 都沒有匯出（`packages/ng/dropdown/index.ts:1-9`、`packages/ng/input/index.ts:1-2`；build 出來的 d.ts 只匯出 MznDropdown、MznDropdownItemCard、MznInput），所以修它們的 API 不會破壞使用端。React 則從根 index 匯出 DropdownAction、DropdownItem、DropdownItemCard 與 DropdownStatus（`packages/react/src/index.ts:621-628`）；Angular index 的註解只宣稱對齊 React 的 `Dropdown/index.ts`。
4. 公開的 MznDropdown 依文字決定 action 模式（`clearText` -> clear、`actionText` -> custom；dropdown-item.component.ts:710-721），預設模式一律同時渲染 Cancel 與 Confirm。React 依傳入哪些 callback 決定，Cancel / Confirm 各自獨立渲染，沒有傳任何 callback 時什麼都不渲染（DropdownAction.tsx:79-84）。沒有任何報告顯示這點，因為 stories 傳的組合剛好對得上。
5. 可能的潛在 bug，需在瀏覽器驗證：MznDropdown 的公開 output 叫 `select`（dropdown.component.ts:570），而在 `inputPosition="inside"` 模式下 host 裡有一個文字 input。原生的 `select` 事件（文字選取）會冒泡，所以使用端的 `(select)="onSelect($event)"` 應該也會被以 DOM Event 呼叫。repo 對 `change` 的同類衝突有防護（`packages/ng/picker/formatted-input.component.ts:100`），這裡沒有。
6. React 在按下選項時讓焦點留在 trigger：`<ul>` 上的 `onMouseDown` 會 preventDefault，header 內除外（DropdownItem.tsx:998-1015）。MznDropdownItem 的 `<ul>` 沒有 mousedown handler（dropdown-item.component.ts:309-318），所以 trigger input 可能在 click 落下之前就 blur。harness 看不到。
7. MznDropdownItemCard 與 React 有幾處只比名稱的 API diff 看不到的差異：`checkedChange` emit void，React 則傳新的 boolean（DropdownItemCard.tsx:93、component:264）；`toggleCheckedOnClick` 預設為未設定/false，React 預設 true（DropdownItemCard.tsx:142、component:247,435）；`<li>` 沒有 Enter / Space 的 keydown handler（React DropdownItemCard.tsx:283-289,313）。
8. minWidth 的套用方式不同：React 在 `<ul>` 上設 custom property `--mzn-dropdown-list-min-width`（DropdownItem.tsx:761-764），Angular 寫 inline 的 `min-width`（dropdown-item.component.ts:315）。目前沒有 story 把 minWidth 傳給 DropdownItem，所以還沒報出 diff；harness 是會擷取 inline custom property 的。
9. MznInput 沒有組合 MznInputSelectButton；它在 MznInputSelectButtonTrigger 周圍重複了一份 dropdown 接線，而且選取後一律關閉（input.component.ts:140-166,284-308,842-848），它的 `selectButton` bundle 也沒有 `closeOnSelect`（input.component.ts:408-413）。因此修好 select-button-1 並不會讓 MznInput 的使用者得到 `closeOnSelect`；React 的 Input 是把整個 SelectButtonProps 傳下去（Input.tsx:615-640）。
10. Angular 的 LoadMoreOnReachBottom story 在靜止時看不到的部分與 React 不同：狀態列是 `<div mznTypography>` 而不是單純的 `<div>`、「全部載入完」的條件多了 `&& !loading()`、沒有綁 `(leaveBottom)`（dropdown.stories.ts:541-560 對照 Dropdown.stories.tsx:556-571）。如果 harness 之後擷取 loading 狀態，這些會變成 diff。
11. 投影進按鈕的 icon 在 Angular 需要明寫 `[size]="16"`，因為 React 的 Button 會在內部加上（Button.tsx:132），而 MznButton 用 content projection 接收 icon（button.directive.ts:66-72）。dropdown-action-1 缺的 size 是其中一例；其他把 `<i mznIcon>` 投影進 `mznButton` 卻沒給 size 的元件，會出現同一組 `mzn-icon--size` / `--mzn-icon-size` diff。

### 驗證者的 notes

1. 筆數由 diffs.json 重新計算，與分析完全一致：dropdown 16、dropdown-item 19、dropdown-item-card 50、dropdown-action 8、select-button 4，共 97。沒有重複計算、沒有未涵蓋的 diff，所以沒有漏掉的 cluster。
2. 19 個 cluster 中 16 個 confirmed、3 個 corrected（dropdown-action-2、dropdown-action-4、dropdown-item-6），沒有 refuted。沒有執行任何東西：所有檢查都來自原始碼與已存的報告；以下依賴瀏覽器的說法都標為未驗證。
3. `onClick` 的命名在 `packages/ng` 有四種不一致的寫法：`clicked`（dropdown-item-card、clear-actions、action-button、spinner-button、select-button）、`customClicked`（dropdown-action）、`tagClick`（tag），以及直接叫 `onClick` 的 output（selection-card）。使用者對 dropdown-action-2 的決定應該一次針對全部來問。
4. 以會冒泡的原生事件命名的 output 在 ng 已有先例（`change`、`close`、`select`、`scroll`、`cancel`、`focus`、`blur`）；只有 `click` 沒有。所以 click 的問題在於內部元素的冒泡，而不是命名禁忌。
5. 可能的潛在 bug，未在瀏覽器驗證：MznAutocomplete 在包含自己文字 input 的 `div[mznDropdown]` host 上綁了 `(select)="onOptionClick($event)"`（`packages/ng/autocomplete/autocomplete.component.ts:267` 與 `343`）。Angular 也會為同名 output 掛上原生 listener，所以在 input 裡選取文字應該會以 DOM Event 呼叫 onOptionClick。`packages/ng` 裡沒有任何 `select` 的防護。這與 dropdown-item-3 必須防護的是同一個風險。
6. dropdown-action-4 與 dropdown-item-2 互相耦合，必須一起合入：一旦 MznDropdown 一律把 closure 放進 actionConfig，`resolvedActionMode`（dropdown-item.component.ts:710-721）會無條件回傳 'clear'。
7. MznNavigationUserMenu 無條件轉發 MznDropdown 的四個 action output（`packages/ng/navigation/navigation-user-menu.component.ts:148-151`），React 則只展開它收到的 props。除非這個 wrapper 也一起改，否則公開 MznDropdown 上任何依 listener 是否存在的推導都會在這裡失效。
8. `@mezzanine-ui/react` 是穩定版 1.14.0、`@mezzanine-ui/core` 是 1.6.0，而 ng 是 1.0.0-rc.32、vue 是 1.0.0-rc.21。會改到 React 的建議（dropdown-item-card-3 新增一個屬性、dropdown-item-6 移除一個公開型別成員）影響的是已發行的套件，與 ng 的變更不同。
9. `<div mznTag>` 也出現在本家族之外（description-content.stories.ts、tag.stories.ts 2 處、tag-group.component.ts、select-trigger-tags.component.ts、multiple-date-picker-trigger.component.ts）。後三個是元件而不是 story，所以同樣的 span/div tag diff 在那些家族可能是元件 bug。
10. `packages/ng/dist` 底下 build 出來的 d.ts 日期是 12 月 16 日，這裡只用來確認匯出清單（`export { MznDropdown, MznDropdownItemCard }`）；原始碼的 index.ts 內容相同。
