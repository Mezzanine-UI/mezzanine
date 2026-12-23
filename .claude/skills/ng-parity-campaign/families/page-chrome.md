# page-chrome 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族有 5 個元件，共 85 筆 diff，分成 12 個 cluster，每筆 diff 恰好屬於一個 cluster。

| 元件              | diff 數 |
| ----------------- | ------- |
| page-header       | 15      |
| page-footer       | 11      |
| section           | 29      |
| description       | 24      |
| description-group | 6       |
| 合計              | 85      |

各 category 的筆數：

| category           | 筆數 | cluster                                                  |
| ------------------ | ---- | -------------------------------------------------------- |
| ng-bug             | 30   | page-header-1 (7)、section-1 (23)                        |
| story-mismatch     | 20   | page-header-2 (11)、page-footer-1 (5)、description-2 (4) |
| ng-missing-feature | 20   | page-footer-2 (2)、page-footer-3 (1)、description-1 (17) |
| harness-artifact   | 12   | section-2 (3)、description-3 (9)                         |
| ng-api-rename      | 3    | page-footer-4 (2)、page-footer-5 (1)                     |

需要決定的 cluster 有 7 個：section-2、page-footer-2、page-footer-3、page-footer-4、page-footer-5、description-1、description-3。沒有 verdict 為 refuted / unverified 或 confidence 為 low 的 cluster。

## 總表

| ID            | 元件                                    | 標題                                                                                      | 筆數 | category           | breaking | 需要決定 | effort | 信心   | verdict   |
| ------------- | --------------------------------------- | ----------------------------------------------------------------------------------------- | ---- | ------------------ | -------- | -------- | ------ | ------ | --------- |
| page-header-1 | page-header (4)、section (3)            | MznBreadcrumb 在每個 item host 寫入 fallback id（item name）                              | 7    | ng-bug             | 否       | 否       | S      | high   | confirmed |
| page-header-2 | page-header                             | Angular Default story 手刻的 back button 與 utility 和 React 輸出不同                     | 11   | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| section-1     | section                                 | MznContentHeader 永遠渲染空的 back-button 與 utilities wrapper                            | 23   | ng-bug             | 否       | 否       | S      | high   | confirmed |
| section-2     | section                                 | Section 的 slot props（contentHeader / filterArea / tab）在 Angular 是 content projection | 3    | harness-artifact   | 否       | 是       | S      | high   | corrected |
| page-footer-1 | page-footer                             | Angular Basic story 多渲染一顆 React Basic story 沒有的按鈕                               | 5    | story-mismatch     | 否       | 否       | S      | high   | corrected |
| page-footer-2 | page-footer                             | overflow type 沒有 Dropdown，也沒有 dropdownProps input                                   | 2    | ng-missing-feature | 是       | 是       | M      | high   | confirmed |
| page-footer-3 | page-footer                             | actions bundle prop 在 Angular 只有 content projection                                    | 1    | ng-missing-feature | 否       | 是       | M      | high   | confirmed |
| page-footer-4 | page-footer                             | supportingActionOnClick（React input）在 Angular 是 supportingActionClick output          | 2    | ng-api-rename      | 否       | 是       | M      | high   | corrected |
| page-footer-5 | page-footer                             | Angular 專屬的 hostClass input                                                            | 1    | ng-api-rename      | 是       | 是       | S      | high   | corrected |
| description-1 | description (11)、description-group (6) | Description 沒有把 size 傳給投影進來的 Badge                                              | 17   | ng-missing-feature | 是       | 是       | M      | high   | corrected |
| description-2 | description                             | Angular Playground story 用手寫樣式的 div，沒有用 MznTagGroup                             | 4    | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| description-3 | description                             | React TagGroup 替每個 tag 包一層無 class 的 span；Angular 的 tag 是直接的 flex item       | 9    | harness-artifact   | 否       | 是       | M      | medium | confirmed |

## 各 cluster 詳述

### page-header-1 MznBreadcrumb 在每個 item host 寫入 fallback id（item name）

**涵蓋的 diff**

- 筆數：7（page-header 4、section 3），kind：attr。
- Stories：Default、Section Vertical。
- 範例路徑：
  - `page-header Default //div[0]/header[0]/nav[0]/span[0]@id` react: (none) angular: `<id>`
  - `section Section Vertical //header[0]/nav[0]/span[4]@id` react: (none) angular: `<id>`

**根因**

MznBreadcrumb 綁定 `[itemId]="slot.id"`，而 `slot.id` 是 `item.id ?? item.name`，所以 MznBreadcrumbItem 永遠會在 host 寫入 id 屬性。React 只把 name fallback 當成 overflow menu 的 key；BreadcrumbItem 只有在使用端有傳 id 時才渲染 id（經由 `...rest`）。另外，Angular 的 section story 明確傳了 id，React 的 story 沒有。

**證據**

- `packages/ng/breadcrumb/breadcrumb.component.ts:86`（`[itemId]="slot.id"`）與 `:128`（`id: item.id ?? item.name`）
- `packages/ng/breadcrumb/breadcrumb-item.component.ts:31`（`'[attr.id]': 'itemId() ?? null'`）
- `packages/react/src/Breadcrumb/Breadcrumb.tsx:27-35,50-54`（id fallback 只餵給 collapsedProps）
- `packages/react/src/Breadcrumb/BreadcrumbItem.tsx:44-48`（id 只透過 `...rest` 到達 span）
- `packages/ng/section/section.stories.ts:204-208`（story 傳 `id: 'home' | 'page' | 'history'`；React story `Section.stories.tsx:166-170` 沒有）

**修法**

把 item 自己的 id（沒有時為 undefined）綁到 itemId；name fallback 只保留給 `@for` tracking 與 overflow menu。移除 Angular section story 中 breadcrumbItems 的 id 欄位。

**要改的檔案**

- `packages/ng/breadcrumb/breadcrumb.component.ts`
- `packages/ng/breadcrumb/breadcrumb.component.spec.ts`
- `packages/ng/section/section.stories.ts`

**對使用端的影響**

沒有傳 id 時，breadcrumb item host 不再有 `id="<name>"`（同時消除重複或含空白的 id）。明確傳入的 id 仍會渲染。API 不變。非 breaking。

**驗證方式**

在 `breadcrumb.component.spec.ts` 寫 unit test：沒有 `item.id` 時無 id 屬性，有 `item.id` 時有 id 屬性。重跑 breadcrumb、page-header、section 的 parity。

**共用根因**

`packages/ng/breadcrumb/breadcrumb.component.ts`（breadcrumb 報告有同樣的 `@id` diff）。

**驗證者的意見**

已核對 `breadcrumb.component.ts:86,128`、`breadcrumb-item.component.ts:31`、React 的 `Breadcrumb.tsx` / `BreadcrumbItem.tsx`、兩邊的 section story 與全部 7 筆 `@id` diff，結論成立。唯一的小差異：Angular 用 `??` 做 fallback，React 用 `||`（空字串 id 的情況）。在測試或錨點中以 `#<name>` 為目標的使用端會失去這個 id，release note 要寫明。

### page-header-2 Angular Default story 手刻的 back button 與 utility 和 React 輸出不同

**涵蓋的 diff**

- 筆數：11（page-header 11），kind：style、tag、attr（驗證者重算為 5 attr、5 style、1 tag）。
- Stories：Default。
- 範例路徑：
  - `//div[0]/header[0]/header[1]/span[0]/span[0]/a[0]/span[0] [TAG]` react: span angular: button
  - `//div[0]/header[0]/header[1]/span[1]/span[1]/div[0]@class` react: `mzn-dropdown mzn-dropdown--outside` angular: (none)
  - `//div[0]/header[0]/header[1]/span[1]/span[1]/div[0]/button[0]/i[0]#--mzn-icon-size` react: 16px angular: (none)

**根因**

Angular Default story 手刻 ContentHeader 的 slot，寫法和 React ContentHeader 自動產生的輸出不同。Back button：在 `<a>` 裡包一顆 main size 的 `<button mznButton>`，沒有 aria-label（React 是 sub size 的 `<span>` Button）。Utility：只有一顆圖示按鈕，沒有 Dropdown wrapper，icon 沒有 size（React 是 Dropdown > Button，icon size 16）。class 不同的 tag diff 會中止往下比對，所以還有更多屬性 diff 被蓋住。

**證據**

- `packages/ng/page-header/page-header.stories.ts:46-50`（a > button，預設 size，無 aria-label，icon 無 size）
- `packages/ng/page-header/page-header.stories.ts:56-60`（一般 div wrapper，無 mznDropdown，icon 無 size）
- `packages/react/src/PageHeader/PageHeader.stories.tsx:35-48`（`<a href>` + Dropdown > Button icon）
- `packages/react/src/ContentHeader/utils.tsx:302-318`（back button 以 span Button size sub + aria-label 注入）與 `:367-387`（Dropdown utility）
- `packages/ng/content-header/content-header.stories.ts:73-87`（同一情境以 span mznButton size=sub + mznDropdown 撰寫；除 `span@type` 外已 parity）

**修法**

沿用 Angular content-header story 已經 parity 的 markup：`<a contentHeaderBackButton><span mznButton variant="base-tertiary" size="sub" iconType="icon-only" aria-label="Back">`，搭配 `[size]="16"` 的 icon；utilities wrapper 用 `style="display: contents"`，內含 `<div mznDropdown [anchor] [options] placement="bottom-end">` 包住圖示按鈕，icon 用 `[size]="16"`。

**要改的檔案**

- `packages/ng/page-header/page-header.stories.ts`

**對使用端的影響**

無。非 breaking。

**驗證方式**

重跑 page-header 的 parity。預期會浮現一筆殘留 diff：`span@type` react: button（React 把 `type="button"` 漏到 back button 的 `<span>` 上）。content-header Main Size 已經報了三次同樣的 diff，這題在 content-header 家族決定。

**共用根因**

無。

**驗證者的意見**

重算為 11 筆（5 attr、5 style、1 tag）；story 行號與 React `utils.tsx:302-318` 相符。對這些 diff 而言只改 story 是對的，但 story 是手寫 React 自動產生的東西（span Button、aria-label），元件層的落差仍在：Angular 不會從 `<a href>` 自動產生 back button，`backButtonLabel` 也不會套用到投影進來的 back button。這點要在 content-header 家族提出。

### section-1 MznContentHeader 永遠渲染空的 back-button 與 utilities wrapper

**涵蓋的 diff**

- 筆數：23（section 23；驗證者核對為 11 + 12），kind：attr、style、missing、extra。
- Stories：Content Vertical、Section Vertical。
- 範例路徑：
  - `Content Vertical //header[0]/header[0]/span[0]/span[0]@class` react: `mzn-content-header__text-group` angular: `mzn-content-header__back-button`
  - `Section Vertical //header[0]/header[1]/span[1]#width` react: 188.859px angular: 200.859px
  - `Section Vertical //header[0]/header[1]/span[1]/span[1] [EXTRA]` angular: `span.mzn-content-header__utilities`

**根因**

MznContentHeader 在 size 為 main 時永遠渲染 `__back-button` span，也永遠渲染 `__utilities` span，即使沒有任何內容投影進去。React 只在有內容時才渲染各自的 wrapper。空的 back-button span 會和 React 的 text-group 配對（每個 header 連鎖產生 10 筆 diff），空的 utilities span 則多出一個 flex gap（action area 寬了 12px）。

**證據**

- `packages/ng/content-header/content-header.component.ts:84-102`（size main 時 back-button span 無條件渲染）
- `packages/ng/content-header/content-header.component.ts:184-186`（utilities span 無條件渲染）
- `packages/react/src/ContentHeader/ContentHeader.tsx:212-214` 與 `:239-243`（兩個 wrapper 都是條件渲染）
- `packages/ng/result-state/result-state.component.ts:74-122`（既有的 hasProjected signal + afterRenderEffect 模式；另見 `packages/ng/empty/empty.component.ts:205-216`）
- `tools/parity/.out/section/section-vertical.ng.json`：`span.mzn-content-header__back-button` 0x0、`span.mzn-content-header__utilities` 0x0、action-area 200.859px（React 188.859px）

**修法**

只有在 `showBackButton()` 為 true 或有 `[contentHeaderBackButton]` 節點投影進來時才渲染 back-button span；只有在有 `[contentHeaderUtilities]` 內容投影進來時才渲染 utilities span。沿用 MznResultState / MznEmpty 的 hasProjected signal + afterRenderEffect 模式；不新增 input。

**要改的檔案**

- `packages/ng/content-header/content-header.component.ts`
- `packages/ng/content-header/content-header.component.spec.ts`

**對使用端的影響**

沒有 back button 的 ContentHeader，標題前多餘的前導 gap（gap-tiny）會消失；沒有 utilities 的 ContentHeader，action area 尾端的 12px gap 會消失。API 不變。非 breaking。

**驗證方式**

在 `content-header.component.spec.ts` 寫 unit test：沒有投影內容時兩個 wrapper 都不存在；有投影內容時各自存在，back-button 的那個在 `showBackButton` 時也存在。重跑 section、content-header、page-header 的 parity。

**共用根因**

`packages/ng/content-header/content-header.component.ts`（content-header 自己的 story 兩個 slot 都有填，所以它的報告看不到這個 bug）。

**驗證者的意見**

已對照 `content-header.component.ts:84-102,184-186` 與 `ContentHeader.tsx:212-214,239-243`，以及全部 23 筆 diff（11 + 12）；hasProjected 模式確實存在於 result-state / empty。這個修正在現有畫面上看得見：main size 的標題左移 4px，action area 的結尾往右 12px。這是明顯的 bug，但應列給 owner 知道（見「報告看不到的差異」的驗證者 notes），不要默默修掉。

### section-2 Section 的 slot props（contentHeader / filterArea / tab）在 Angular 是 content projection

**涵蓋的 diff**

- 筆數：3（section 3），kind：input。
- Stories：`__api__`。
- 範例路徑：
  - `__api__ input.contentHeader` react: present angular: missing
  - `__api__ input.filterArea` react: present angular: missing
  - `__api__ input.tab` react: present angular: missing

**根因**

React Section 以 ReactElement prop 接收 contentHeader、filterArea、tab；Angular 用投影（`[mznContentHeader]`、`[mznFilterArea]`、`[mznTabs]` / `[sectionTab]`），符合 ReactNode 例外的規定。`api.ts` 的 `SKIP_PROP_NAMES` 只把 prefix / suffix 當成 slot，所以這三個被報成缺少的 input。這不是平台限制：TemplateRef input 是可行的（`MznEmpty.pictogram`）。另外，Angular Section 不會強制投影進來的部件使用 `size="sub"`。

**證據**

- `packages/react/src/Section/Section.tsx:25-35`（三個 ReactElement prop）與 `:86,:96`（cloneElement 強制 size 'sub'）
- `packages/ng/section/section.component.ts:33-35`（三個 ng-content select，無 size context）
- `tools/parity/api.ts:184-196`（`SKIP_PROP_NAMES`：只有 prefix / suffix 是 slot）
- `packages/ng/empty/empty.component.ts:187`（`pictogram = input<TemplateRef>`：ReactNode prop 以 TemplateRef input 實作）
- `DEVIATIONS.md:21` `accordion | api | input | actions`（先例：slot 記為 deviation）與 `tools/parity/deviations.ts:72-89`（一列會抑制整個 component / story / kind）

**修法**

功能上已完成（明列的例外：ReactNode 改用 content projection）。這些 diff 只有三種方式會消失：owner 核可的 DEVIATIONS.md 列 `section | **api** | input`、在投影旁加上 TemplateRef input、或 harness 的 slot 規則。

**要改的檔案**

- `DEVIATIONS.md`

**對使用端的影響**

無。非 breaking。

**驗證方式**

重跑 section 的 parity：`__api__` 報 0 筆 diff，且 summary 列出該列恰好抑制這三筆。另外要決定隱藏的 size 落差：寫一個 unit test，確認沒有設 size 的 ContentHeader / FilterArea 投影進 mznSection 時渲染 sub 的 class（只有在 owner 要鏡像 React 的強制 size 時才做）。

**共用根因**

無。

**驗證者的意見**

diff 與行號都成立，但原本歸為 platform-limit 是錯的：Angular 可以用 TemplateRef input 接 ReactNode prop（`MznEmpty.pictogram` 就是）。Angular 已經遵守投影例外；只是 harness 只略過 prefix / suffix。另外漏了一點：React Section 會強制 contentHeader / filterArea 使用 `size="sub"`（`Section.tsx:86,96`），Angular 不會，而且下面沒有任何選項涵蓋這件事。

**待決問題**

問題：Section 的 contentHeader / filterArea / tab 在 React 是 ReactElement prop，Angular 用 content projection 實作（功能等價，符合「ReactNode → 投影」例外）。harness 只把 prefix / suffix 當 slot，所以報 3 筆 input diff。這類「slot prop 用投影實作」的 API diff 要用哪種方式歸零？（其他元件也會遇到，建議一次決定）

選項與後果：

- A. 新增 DEVIATIONS.md 列 `section | **api** | input`。後果：沿用 accordion `actions` 先例，不改程式。該列抑制 section 全部 input diff（目前只有這 3 筆），日後 React Section 新增 prop 而 Angular 漏做時也會被蓋住。
- B. 在 MznSection 加 TemplateRef input（contentHeader / filterArea / tab），與投影並存。後果：名稱與 React 一致、diff 自然歸零（`MznEmpty.pictogram` 有 TemplateRef 先例）；但同一件事兩種寫法，要定優先順序、補測試與文件，與 accordion 當初拒絕雙軌的理由相反。
- C. `tools/parity/api.ts` 加規則：型別為 ReactElement / ReactNode 的 prop 視為投影 slot、不比對。後果：一次消掉所有元件的 slot 類 API diff；但 Angular 真的漏做某個 slot 時不會再被報出，是新的 harness 遮蔽規則。
- D. 讓 DEVIATIONS 的 api 列比對到 prop 名稱（React / Angular 欄已有名稱），再寫 3 列精確的 section 列。後果：抑制範圍縮到單一 prop，不會蓋住日後的漏做；需改 `tools/parity/deviations.ts` 與 compare 的抑制邏輯，現有 api 列要逐列確認名稱可被解析。

建議：選 A。Section 只有這 3 個 prop，粗粒度抑制風險最小。若同類 slot diff 在其他 family 也多，改選 D 一次解決「api 列太粗」的問題（page-footer 的幾題也受益）。

未被選項涵蓋的事項（來自驗證者）：是否要讓 Angular Section 鏡像 React 強制 `size="sub"` 的行為，需要另外決定。

### page-footer-1 Angular Basic story 多渲染一顆 React Basic story 沒有的按鈕

**涵蓋的 diff**

- 筆數：5（page-footer 5），kind：style、extra。
- Stories：Basic。
- 範例路徑：
  - `Basic /#height` react: 17px angular: 55px
  - `Basic //div[2]/button[0] [EXTRA]` angular: `button.mzn-button--base-primary`
  - `Basic //div[1]#width` react: 1184px angular: 1109.8px

**根因**

有兩個原因。Story：Angular Basic 投影了一個含 primary button 的 ButtonGroup，React 則是 `args: {}`。元件：React PageFooter 永遠渲染自己的 ButtonGroup，即使是空的（0x0 的 div，role=group）；Angular 只有在使用端投影時才有 group，所以空的 Angular footer 沒有第三個子節點。

**證據**

- `packages/ng/page-footer/page-footer.stories.ts:59-69`（投影 `<button mznButton variant="base-primary">Button</button>`）
- `packages/react/src/PageFooter/PageFooter.stories.tsx:12-14`（`args: {}`）
- `packages/react/src/PageFooter/PageFooter.tsx:213-230`（ButtonGroup 永遠渲染，按鈕只來自 actions）
- `packages/ng/page-footer/page-footer.component.ts:126`（只有使用端投影時才有 group）

**修法**

把 Angular Basic story 改成單純的 `<footer mznPageFooter></footer>`，並讓 MznPageFooter 在沒有 actions input（page-footer-3）也沒有 `[actions]` 內容時，渲染一個空的 `<div mznButtonGroup>`，與 React 相同。和 page-footer-3 一起實作。不要從 story 投影一個空的 group：那會蓋住元件的落差。

**要改的檔案**

- `packages/ng/page-footer/page-footer.stories.ts`
- `packages/ng/page-footer/page-footer.component.ts`
- `packages/ng/page-footer/page-footer.component.spec.ts`

**對使用端的影響**

完全沒有 actions 的 footer 會多出一個空的 0x0 button group 與一個 flex gap（靠右的 warning message 會往左移 gap-comfort），與 React 相同。有投影 actions 的 footer 不變。非 breaking。

**驗證方式**

Unit test：沒有 actions input 也沒有 `[actions]` 內容時，恰好渲染一個空的 `.mzn-button-group`；有投影 `[actions]` 時不會渲染第二個 group。重跑 page-footer 的 parity：用單純的 story 時 Basic 為 0 筆 diff。

**共用根因**

page-footer-3（由誰渲染 ButtonGroup）。

**驗證者的意見**

這 5 筆 diff 確實來自 story 多出的按鈕，但原本提出的修法（投影一個空的 `<div mznButtonGroup actions>`）不是 React story 的寫法：React 什麼都沒傳，是 PageFooter 自己渲染空的 ButtonGroup（`PageFooter.tsx:213`）。忠實的 `<footer mznPageFooter>` 會顯示缺少 `div[2]`，所以元件本身也有錯。

### page-footer-2 overflow type 沒有 Dropdown，也沒有 dropdownProps input

**涵蓋的 diff**

- 筆數：2（page-footer 2），kind：tag、input。
- Stories：Overflow Type、`__api__`。
- 範例路徑：
  - `Overflow Type //div[0]/div[0] [TAG]` react: div（`mzn-dropdown mzn-dropdown--outside`）angular: button
  - `__api__ input.dropdownProps` react: present angular: missing

**根因**

Angular 的 overflow type 只渲染一顆圖示按鈕：MznPageFooter 沒有 dropdownProps input，也不會把 trigger 包進 MznDropdown，按鈕沒有 click output，所以 overflow menu 無法開啟。React 把 trigger 包在 `<Dropdown {...dropdownProps}>` 裡，沒有 dropdownProps 時什麼都不渲染。

**證據**

- `packages/ng/page-footer/page-footer.component.ts:98-109`（單純的按鈕，icon 無 size）
- `packages/react/src/PageFooter/PageFooter.tsx:89`（dropdownProps）與 `:167-185`（Dropdown wrapper，沒有 dropdownProps 時為 null）
- `packages/ng/page-footer/page-footer.stories.ts:94-109`（story 只傳 type）
- `packages/react/src/PageFooter/PageFooter.stories.tsx:36-59`（story 傳 dropdownProps）
- `tools/parity/compare.ts:685-705`（class 不同的 tag diff 會中止往下比對，所以 trigger 的 aria-\* 與 icon size diff 被蓋住）

**修法**

新增 dropdownProps bundle input，鏡像 `Partial<DropdownProps>`（options、placement 預設 'top'、select / close callback）；把 overflow trigger 包進 mznDropdown 並在內部維護 open 狀態；icon 加上 `[size]="16"`；在 Angular 的 Overflow Type story 傳入 dropdownProps。

**要改的檔案**

- `packages/ng/page-footer/page-footer.component.ts`
- `packages/ng/page-footer/page-footer.component.spec.ts`
- `packages/ng/page-footer/page-footer.stories.ts`
- `packages/ng/page-footer/page-footer.mdx`
- `packages/ng/page-footer/index.ts`

**對使用端的影響**

新增一個選用的 input；overflow type 有了可用的選單，DOM 多出 `.mzn-dropdown` wrapper。若鏡像 React 的規則（沒有 dropdownProps 就沒有按鈕），現有使用 `type="overflow"` 但什麼都沒傳的使用端會失去那顆圖示按鈕，而那顆按鈕目前沒有任何作用。Breaking。

**驗證方式**

Unit test：overflow 渲染 mzn-dropdown wrapper，trigger 上有 aria-haspopup；選取選項會呼叫 callback；沒有 dropdownProps 時什麼都不渲染。在真實瀏覽器確認選單往上開啟且能關閉。重跑 page-footer 的 parity；預期目前被 tag diff 蓋住的 trigger aria-\* 與 icon size diff 會第一次被比對。

**共用根因**

無。

**驗證者的意見**

已核對 `page-footer.component.ts:98-109`、`PageFooter.tsx:89,167-185`、兩邊的 story 與兩邊的 overflow tree：Angular 的 trigger 沒有 Dropdown、沒有 aria-controls / expanded / haspopup、icon 沒有 size，全部被那一筆 tag diff 蓋住。React 的型別在 `type="overflow"` 時把 dropdownProps 設為必填，這支持選項 A。breaking 的標記是誠實的。

**待決問題**

問題：Angular PageFooter 的 `type="overflow"` 目前只畫一顆沒有作用的圖示按鈕（沒有 dropdownProps input、沒有 Dropdown、也沒有 click output）。補上 React 的 dropdownProps 時，「沒傳 dropdownProps」的情況要怎麼處理？

選項與後果：

- A. 新增 dropdownProps，並完全照 React：沒傳就不畫按鈕。後果：行為與 React 一致。現有用 `type="overflow"` 但沒傳 dropdownProps 的畫面，那顆本來就按了沒反應的按鈕會消失。需新增一個對應 `Partial<DropdownProps>` 的 bundle 型別（options、placement、選取／關閉回呼）。
- B. 新增 dropdownProps，但沒傳時保留現在的空按鈕。後果：現有畫面完全不變；但與 React「沒傳就不畫」不同，而且目前沒有 story 會測到這個情況，等於留下一個沒被記錄的偏差。
- C. 不實作，改寫 DEVIATIONS 列。後果：Angular 的 overflow 類型維持不可用；而且 `page-footer | **api** | input` 這一列會把 page-footer 其他 input diff 一起抑制掉。

建議：選 A。那顆按鈕現在沒有任何輸出事件，不可能有人依賴它的功能，照 React 做最單純，也不留未記錄的偏差。

### page-footer-3 actions bundle prop 在 Angular 只有 content projection

**涵蓋的 diff**

- 筆數：1（page-footer 1），kind：input。
- Stories：`__api__`。
- 範例路徑：
  - `__api__ input.actions` react: present angular: missing

**根因**

React PageFooter 的 actions 是 ButtonProps 的 bundle（`{ primaryButton, secondaryButton? }`），由元件自己以 size main 與預設 variant 渲染 ButtonGroup。Angular 沒有這個 input：使用端要自己投影 `<div mznButtonGroup actions>` 並手寫按鈕。actions 是 bundle，不是 ReactNode，所以 content projection 例外不適用。

**證據**

- `packages/react/src/PageFooter/PageFooter.tsx:14-30,39`（PageFooterActions bundle）與 `:213-230`（內部 ButtonGroup）
- `packages/ng/page-footer/page-footer.component.ts:126`（只有 `<ng-content select="[actions]" />`）
- `packages/ng/empty/typings.ts:13-37` 與 `packages/ng/empty/empty.component.ts:124-156,197`（先例：actions bundle input 與 `[actions]` 投影並存）
- `DEVIATIONS.md` 的 `accordion | **api** | input | actions` 列（相反的先例，針對帶 ReactNode 的 actions）
- `.claude/skills/architecting-angular-components/SKILL.md:10-16`（React 有 bundle，Angular 就要有 bundle）

**修法**

新增 actions input，型別比照 React 的 PageFooterActions，對應 Angular 的按鈕設定子集（children、disabled、loading、onClick、type、variant、icon），在內部的 mznButtonGroup 以 React 的預設值渲染；保留 `[actions]` 投影作為 fallback（MznEmpty 模式）。把 Angular story 改用 input。

**要改的檔案**

- `packages/ng/page-footer/page-footer.component.ts`
- `packages/ng/page-footer/page-footer.component.spec.ts`
- `packages/ng/page-footer/page-footer.stories.ts`
- `packages/ng/page-footer/page-footer.mdx`
- `packages/ng/page-footer/index.ts`

**對使用端的影響**

新增一個選用的 input；現有的 `[actions]` 投影繼續可用。非 breaking。

**驗證方式**

Unit test：actions 依序渲染 secondary 再 primary，size main 與預設 variant；onClick 會觸發；input 優先於投影。story 改傳 `[actions]` 後重跑 page-footer 的 parity。

**共用根因**

無。

**驗證者的意見**

已核對 `PageFooter.tsx:14-30,39,213-230`、ng 的 `:126` 與 MznEmpty 的 input + 投影先例（`empty/typings.ts:13-37`）。補充兩點：Angular 的子集必須寫明省略了哪些 ButtonProps（React 接受全部）；元件 JSDoc 的範例投影的是沒有 mznButtonGroup 的 `<div actions>`，不會渲染 group 的 class。與 page-footer-1 相關（什麼都沒給時的空 group）。

**待決問題**

問題：React PageFooter 的 actions 是 ButtonProps bundle（`{ primaryButton, secondaryButton? }`），由元件自己畫 ButtonGroup；Angular 目前只能用 `<div mznButtonGroup actions>` 投影。這筆 `input.actions` 要怎麼處理？

選項與後果：

- A. 新增 actions input（bundle），保留 `[actions]` 投影作為備援（比照 MznEmpty）。後果：符合「React 有 bundle 就 bundle」的規範，非破壞性。需定義按鈕設定型別（children、disabled、loading、onClick、type、variant、icon），story 改用 input；兩種寫法並存，要寫清楚 input 優先。
- B. 只保留投影，寫 DEVIATIONS 列（比照 accordion actions）。後果：不改元件；但 actions 不是 ReactNode，不在規範明列的例外內，而且 `page-footer | **api** | input` 會抑制 page-footer 全部 input diff。
- C. 改成只有 actions input，移除投影。後果：API 與 React 完全一致；屬破壞性變更，現有用投影的畫面都要改寫。

建議：選 A。規範要求 bundle 對 bundle，MznEmpty 已有同樣的 input＋投影並存做法，而且不破壞現有使用者。

### page-footer-4 supportingActionOnClick（React input）在 Angular 是 supportingActionClick output

**涵蓋的 diff**

- 筆數：2（page-footer 2），kind：input、output。
- Stories：`__api__`。
- 範例路徑：
  - `__api__ input.supportingActionOnClick` react: present angular: missing
  - `__api__ output.supportingActionClick` react: missing angular: present

**根因**

React 把這個 callback 命名為 supportingActionOnClick，不符合 `api.ts` 的 `on[A-Z]` 規則，所以被抽成 input。Angular 以慣用方式把同一個事件做成 output supportingActionClick。同一個功能因此被報兩次：一筆缺少的 input、一筆多出的 output。

**證據**

- `packages/react/src/PageFooter/PageFooter.tsx:67`（`supportingActionOnClick?: ButtonProps['onClick']`）與 `:160`
- `packages/ng/page-footer/page-footer.component.ts:89` 與 `:187`（supportingActionClick output）
- `tools/parity/api.ts:744-752` 與 `:825-831`（只有 `on[A-Z]` 名稱會變成 output；沒有型別檢查）
- `packages/react/src/Dropdown/Dropdown.tsx:234`（`toggleCheckedOnClick?: boolean`：只看名稱的規則會誤判）
- `DEVIATIONS.md:25-28`（thumbnail card：同樣情況已核可為列）與 `packages/ng/modal/modal-footer.component.ts:185-197`（auxiliaryContentClicked / passwordClicked）

**修法**

元件不用改。二擇一：在 `api.ts` 加規則，把 `xxxOn<Event>` 對應到 output `xxx<Event>`，但只在該行宣告的型別是函式（`=>`）、`['onXxx']` 的 indexed access、或 `...EventHandler` 時才成立（絕不能只看名稱：`toggleCheckedOnClick` 是 boolean）；或是由 owner 核可 page-footer 的 api input 與 output 兩列 DEVIATIONS，如同 thumbnail card 已核可的做法。modal-footer 與卡片也一併決定一次。

**要改的檔案**

- `tools/parity/api.ts`
- `DEVIATIONS.md`

**對使用端的影響**

無。非 breaking。

**驗證方式**

對 `api.ts` 的規則做 unit 層級的檢查，用三個 prop：supportingActionOnClick（indexed type）與 personalActionOnClick（arrow type）變成 output，toggleCheckedOnClick（boolean）仍是 input。再重跑 page-footer、four-thumbnail-card、single-thumbnail-card、modal、dropdown 的 parity：只有預期的 API 行改變。

**共用根因**

`tools/parity/api.ts` 的 extractBodyProps：與 personalActionOnClick（four- / single-thumbnail-card，`DEVIATIONS.md:25-28`）以及 ModalFooter 的 auxiliaryContentOnClick / auxiliaryContentOnChange / passwordOnClick / passwordCheckedOnChange 是同一種情況；後者的 Angular output 名稱是 ...Clicked / ...Changed（`modal-footer.component.ts:185-197`），所以單靠規則無法讓 modal 歸零。

**驗證者的意見**

改名的診斷成立（`api.ts:744-752`；ng output 在 `:187`）。但選項 A 照原文寫法行不通：`api.ts` 沒有型別資訊，這個 prop 的型別是 `ButtonProps['onClick']`（不是函式字面值），而只看名稱的 xxxOnClick 規則會把 boolean 的 `toggleCheckedOnClick`（Dropdown）變成 output。Modal 有同樣的命名情況，但 Angular 的名稱不同。

**待決問題**

問題：React 有一批回呼不是 onXxx 命名（PageFooter 的 supportingActionOnClick、卡片的 personalActionOnClick、ModalFooter 的 auxiliaryContentOnClick / passwordOnClick 等），harness 把它們當 input；Angular 用 output 實作（page-footer、卡片叫 xxxClick，modal 叫 xxxClicked / xxxChanged）。功能等價但每個各報 2 筆 API diff。這一類要怎麼歸零？

選項與後果：

- A. 在 `tools/parity/api.ts` 加對應規則：名稱為 `xxxOn<Event>` 且宣告型別是函式／`['onXxx']`／EventHandler 的 prop，視為 output `xxx<Event>`。後果：不遮住其他 diff，卡片現有的 4 列粗粒度 DEVIATIONS 列可以拿掉（可能露出被它們蓋住的 input diff）。規則必須看型別，不能只看名稱（Dropdown 的 toggleCheckedOnClick 是 boolean）。Modal 的 Angular output 叫 ...Clicked / ...Changed，還要另外決定是否改名（破壞性）。
- B. 新增 DEVIATIONS 列 `page-footer | **api** | input` 與 `| output`（比照卡片的既有先例）。後果：不改程式、與先前核可的做法一致；但 input 那一列會同時抑制 actions、dropdownProps、hostClass 等所有 page-footer input diff，必須等那幾筆修完才能加，之後的漏做也會被蓋住。
- C. 把 React 的 prop 改名為 onSupportingActionClick（其餘同類一併改）。後果：diff 自然消失、命名回到慣例；對 React（與 Vue）使用者是破壞性改名。

建議：選 A，並在同一題決定 modal 的 output 命名。規則範圍窄、可移除卡片那 4 列粗粒度抑制；B 雖有先例，但會蓋住 page-footer 其他 input diff。

選 A 前要注意（來自驗證者）：`api.ts` 目前沒有型別資訊，規則要以該行宣告的型別文字判斷，且要能處理 `ButtonProps['onClick']` 這種 indexed access。

### page-footer-5 Angular 專屬的 hostClass input

**涵蓋的 diff**

- 筆數：1（page-footer 1），kind：input。
- Stories：`__api__`。
- 範例路徑：
  - `__api__ input.hostClass` react: missing angular: present

**根因**

MznPageFooter 把 React 的 className 做成名為 hostClass 的 input，合併進 host 的 class。`api.ts` 兩邊都略過 `className`（`SKIP_PROP_NAMES` 也套用在 Angular input，`api.ts:1239-1242`），但不略過 `hostClass`，所以被報成多出的 input。其他 ng 元件不是直接用 class 屬性，就是提供字面上叫 className 的 input。

**證據**

- `packages/ng/page-footer/page-footer.component.ts:141-142`（hostClass input）、`:71` 與 `:218-220`（合併進 host class）
- `packages/react/src/PageFooter/PageFooter.tsx:134,202`（className）
- `tools/parity/api.ts:184-196` 與 `:1239-1242`（React 與 Angular 兩邊都略過 className）
- `packages/ng/anchor/anchor-group.component.ts:130-133`（className input 合併進 host：同樣的工作，用 React 的名稱）；另有 `select.component.ts:238`、`layout/layout-main.component.ts:56`、`drawer.component.ts:524`、`badge.component.ts:83`
- `packages/ng/page-footer/page-footer.stories.ts:19-22`（argType）

**修法**

二擇一：移除 hostClass（使用端在 host 上寫 `class="..."`；Angular 會把它和 host 的 `[class]` binding 合併），或改名為 className（另外六個 ng 元件已經使用、harness 也會略過的名稱）。兩者都能讓 diff 歸零；兩者都會讓使用 hostClass 的 template 壞掉。同步更新 host attribute reset、story argType、mdx 與 spec。

**要改的檔案**

- `packages/ng/page-footer/page-footer.component.ts`
- `packages/ng/page-footer/page-footer.component.spec.ts`
- `packages/ng/page-footer/page-footer.stories.ts`
- `packages/ng/page-footer/page-footer.mdx`

**對使用端的影響**

使用 `hostClass="..."` 或 `[hostClass]` 的 template 會無法編譯，必須改成 host 上的 `class="..."` / `[class.x]`（選項 A）或 className（選項 B）。Breaking。

**驗證方式**

Unit test：host 上的 `class="foo"` 會和 mzn-page-footer 並存（證明靜態 class 會和 host binding 合併）。對 `packages/ng/page-footer` 跑 `yarn check --templates`。重跑 page-footer 的 parity。

**共用根因**

無。

**驗證者的意見**

hostClass 是唯一叫這個名字的 input，但「其他 ng 元件沒有這類 input」的說法是錯的：anchor-group、select、drawer、layout-main、overflow-tooltip、badge 都有 `className = input<string>()`，`api.ts` 兩邊都會略過。所以 hostClass 就是換了名字的 React className，而原本的選項漏了「改名」這一項。

**待決問題**

問題：MznPageFooter 有一個名為 hostClass 的 input（額外 CSS class），對應 React 的 className。harness 兩邊都略過 className，但 hostClass 會被報成 Angular 多出的 input。ng 其他元件有兩種做法：多數直接在 host 寫 `class="…"`；anchor-group、select、drawer、layout-main、overflow-tooltip、badge 則有名為 className 的 input。hostClass 要怎麼處理？

選項與後果：

- A. 直接移除 hostClass。後果：diff 歸零；使用者改寫成 host 上的 `class="…"` / `[class.x]`。破壞性：用到 hostClass 的 template 會編譯失敗，需寫進 release note。
- B. 改名為 className（比照 anchor-group 等 6 個元件）。後果：diff 歸零、名稱與 React prop 一致，功能保留；同樣是破壞性改名（hostClass → className），而且延續「host class 有 input 與 class 屬性兩種寫法」的不一致。
- C. 先標 `@deprecated`（可同時提供 className 或說明改用 class），下個 major 再移除，期間加 DEVIATIONS 列。後果：現有使用者不受影響；但 `page-footer | **api** | input` 在移除前會抑制 page-footer 所有 input diff，且要記得回來拿掉。
- D. 保留並寫 DEVIATIONS 列。後果：不動程式；永久保留一個 Angular 自己命名的 input 與一條粗粒度抑制列。

建議：選 A。class 屬性本來就能用、ng 仍在 RC（1.0.0-rc.32），現在移除成本最低。若希望「React 有 className，Angular 就有 className input」成為全套件慣例，則選 B，並另外決定其他元件是否補齊。

### description-1 Description 沒有把 size 傳給投影進來的 Badge

**涵蓋的 diff**

- 筆數：17（description 11、description-group 6），kind：attr、style。
- Stories：Playground、Group Structure、Horizontal Layout、Vertical Layout。
- 範例路徑：
  - `description Playground //div[1]/div[2]/div[1]/span[0]@class` react: `mzn-badge mzn-badge--dot-success mzn-badge--sub` angular: `mzn-badge mzn-badge--dot-success`
  - `description Playground //div[1]/div[2]/div[1]/span[0]#font-size` react: 12px angular: 14px
  - `description-group Group Structure //div[0]/div[2]/div[1]/span[0]@class` react: `... mzn-badge--main` angular: （沒有 size class）

**根因**

React Description 以 `size = child.size ?? Description size` clone 它的 child，所以 Badge（或 Button）child 會得到 `mzn-badge--main` / `--sub`。Angular Description 透過 `<ng-content>` 投影內容，只有 MznDescriptionContent 會讀 `MZN_DESCRIPTION_CONTEXT`；MznBadge 不會。它的 size class 因此缺少，而且在 sub size 的 Description 裡，badge 維持 14px / 高 20px，React 則是 12px / 16px。

**證據**

- `packages/react/src/Description/Description.tsx:73-77`（cloneElement 只把 size 注入單一的直接 child）
- `packages/ng/description/description.component.ts:44-54`（context provider，所有後代都看得到）與 `:77`（`<ng-content />`）
- `packages/ng/badge/badge.component.ts:77,98-106`（size 只是 input；沒有 context fallback）
- `packages/ng/button/button.directive.ts:91,183` 與 `button-group.token.ts`（既有的 DI fallback：`size() ?? group.size ?? 'main'`）
- `packages/core/src/badge/_badge-styles.scss:85-87,98-100`（只有 `--sub` 會改 typography；`--main` 沒有作用）

**修法**

由 owner 選擇：只改 story（在投影的 Badge 上明寫 size），或用 DI。用 DI 時，MznDescription 透過一個放在 badge 或 `_internal` 的 token 提供自己的 size（description 已經 import badge），MznBadge / MznButton 只有在自己沒設 size **且** host 是 Description host 的直接 child 時才使用它，因為 React 只注入直接 child。`MZN_BUTTON_GROUP`（`button-group.token.ts`、`button.directive.ts:91,183`）是這種 fallback 的既有模式。

**要改的檔案**

- `packages/ng/description/description.component.ts`
- `packages/ng/badge/badge.component.ts`
- `packages/ng/button/button.directive.ts`
- `packages/ng/description/description.component.spec.ts`
- `packages/ng/description/description.stories.ts`
- `packages/ng/description/description-group.stories.ts`

**對使用端的影響**

用 DI 時：mznDescription 的直接 child Badge 或 Button 會繼承它的 size，除非自己有設。在 `size="sub"` 的 description 裡，badge 文字由 14px 縮為 12px（高度 20 變 16），沒設 size 的 Button 變成 sub；size main 只會多一個沒有作用的 class。沒有 direct-child 的限制時，更深層的後代也會改變，而 React 不會這樣。只改 story：無影響。Breaking（以 DI 方案而言）。

**驗證方式**

Unit test：size sub 的 Description 的直接 child Badge 得到 `mzn-badge--sub`；Badge 明確設定的 size 優先；巢狀深一層的 Badge（在 mznDescriptionContent 裡）與 Description 外的 Badge 不變；Button 做同樣三項。重跑 description、description-group、description-title、description-content、badge、button 的 parity。

**共用根因**

無。

**驗證者的意見**

原因、筆數（11 + 6）與行號都成立。DI 選項規格不足：MznDescription 提供的 token 會到達每一個後代，而 React 只把 size 注入直接 child（`Description.tsx:73-77`）。沒有 direct-child 的限制時，巢狀更深的 Badge 或 Button（在 mznDescriptionContent、popover、巢狀 group 裡）會改變 size，而 React 的不會。

**待決問題**

問題：React 的 Description 會把自己的 size 注入子元件（Badge、Button）；Angular 用 content projection，Badge 拿不到 size，所以少了 `mzn-badge--main` / `--sub`，`size="sub"` 時徽章字級是 14px（React 12px）。這 17 筆 diff 要怎麼修？

選項與後果：

- A. 只改 story：Angular story 在 Badge 上明寫 size。後果：17 筆 diff 歸零、元件不動；但 Angular 使用者仍須自己在 Badge／Button 上設定 size，行為落差還在（只能寫進文件），harness 之後也看不到這個落差。
- B. 用 DI：MznDescription 提供 size token，MznBadge 與 MznButton 在自己沒設 size 時讀取它。後果：行為與 React 一致。現有畫面中 `size="sub"` 的 Description 內的徽章字級會由 14px 變 12px、未指定 size 的按鈕會跟著變 sub。需新增一個跨元件 token（要放在 badge 套件或 `_internal`，因為 description 已經依賴 badge）。
- C. B 的做法，但只處理 Badge。後果：只解決目前有 diff 的情況、影響面較小；Button 在 Description 內仍不會繼承 size，與 React 仍有一處落差。

建議：選 B。這是 React 使用者實際得到的行為，MznDescriptionContent 也已經用同一個 context 機制；A 只是讓 diff 消失但落差仍在。

選 B 或 C 時要注意（來自驗證者）：必須加上 direct-child 的限制，否則深層後代的 size 也會改變，與 React 不同。

### description-2 Angular Playground story 用手寫樣式的 div，沒有用 MznTagGroup

**涵蓋的 diff**

- 筆數：4（description 4），kind：attr、style。
- Stories：Playground。
- 範例路徑：
  - `Playground //div[4]/div[1]/div[1]@class` react: `mzn-tag__group` angular: (none)
  - `Playground //div[4]/div[1]/div[1]#width` react: 202px angular: 146px
  - `Playground //div[4]/div[1]/div[1]#align-items` react: center angular: normal

**根因**

Angular Playground story 用 `<div style="display: flex; flex-wrap: wrap; gap: 4px;">` 包住三個 tag，React 用的是 `<TagGroup>`。缺少 `.mzn-tag__group` class，連帶缺少 `flex-grow: 1`（寬度 146px 而非 202px）、`align-items: center` 與 `justify-content: flex-start`。Angular 套件裡有 MznTagGroup。

**證據**

- `packages/ng/description/description.stories.ts:67-71`（inline style 的 div）
- `packages/react/src/Description/Description.stories.tsx:72-76`（`<TagGroup>`）
- `packages/ng/tag/tag-group.component.ts:28-45`（MznTagGroup 套用 `classes.group`）
- `packages/core/src/tag/_tag-styles.scss:259-268`（`.mzn-tag__group` 規則）

**修法**

把 story 裡 inline style 的 div 換成 `<div mznTagGroup>`，並把 MznTagGroup 加進 story 的 moduleMetadata imports。

**要改的檔案**

- `packages/ng/description/description.stories.ts`

**對使用端的影響**

無。非 breaking。

**驗證方式**

重跑 description 的 parity：四筆 group diff 消失；description-3 的九筆 per-tag style diff 會留著，直到該 cluster 決定為止。

**共用根因**

無。

**驗證者的意見**

無。

### description-3 React TagGroup 替每個 tag 包一層無 class 的 span；Angular 的 tag 是直接的 flex item

**涵蓋的 diff**

- 筆數：9（description 9），kind：style。
- Stories：Playground。
- 範例路徑：
  - `Playground //div[4]/div[1]/div[1]/span[0]#display` react: inline-flex angular: flex
  - `Playground //div[4]/div[1]/div[1]/span[0]#min-width` react: 0px angular: auto
  - `Playground //div[4]/div[1]/div[1]/span[2]#min-height` react: 0px angular: auto

**根因**

React TagGroup 把每個 child 包進一個沒有 class 的 `<span>`，所以 Tag 不是 flex item：computed display 為 inline-flex，min-width / min-height 為 0px。Angular 把 tag 直接投影進 flex container，tag 被 blockify（display flex，min-\* auto）。diffTree 會看穿 React 的透明 span，但仍比對 child 的 computed 值。Tag 的盒子完全相同（46x28）。

**證據**

- `packages/react/src/Tag/TagGroup.tsx:91-93`（每個 child 外包 `<span key>{child}</span>`）
- `packages/ng/tag/tag-group.component.ts:36`（template 只有 `<ng-content />`）
- `tools/parity/compare.ts:577-601`（realign 看穿透明 wrapper）與 `tools/parity/normalize.ts:349-368`（isTransparentHost）
- `tools/parity/.out/description/report.txt` 表頭：`'Playground: react:<span> x3'`
- `tools/parity/.out/tag/report.txt`（Tag Group：5 個 tag 上同樣的三筆 diff；Addable Interactive：再一次）

**修法**

在 description 內無法修。對 TagGroup 決定一次：針對從透明 wrapper 提出來的 child 加一條窄的 harness 規則、在 Angular story 手寫 wrapper span、或讓 React 在 transition 為 'none' 時不再包 child。

**要改的檔案**

- `tools/parity/compare.ts`

**對使用端的影響**

無。非 breaking。

**驗證方式**

在兩邊的 Storybook 用真實瀏覽器量測：每個 tag 與 group 的 bounding rect，以及在窄容器中的換行，確認等價。再重跑 description 與 tag 的 parity，檢查其他地方沒有不相關的 display / min-\* diff 跟著消失。

**共用根因**

`packages/react/src/Tag/TagGroup.tsx` 對 `packages/ng/tag/tag-group.component.ts`（tag 家族；harness 端是 `tools/parity/compare.ts` 的 realign）。

**驗證者的意見**

已核對 `TagGroup.tsx:91-93`、`tag-group.component.ts:36` 與兩邊的 tree：React 的 span wrapper 和 tag 一樣是 46x28，group 兩邊都是 28px 高，所以盒子一致，只有 display / min-\* 不同。tag 報告的筆數是 18（15 + 3）。Angular 端除非新增 per-tag 的 template API，否則沒有修法；這個決定確實該由 owner 做。

**待決問題**

問題：React 的 TagGroup 會把每個 Tag 多包一層沒有 class 的 `<span>`，Angular 的 MznTagGroup 直接投影。畫面上盒子大小相同（46×28），但 computed style 不同（display inline-flex↔flex、min-width／min-height 0px↔auto）：description 9 筆，tag 報告還有 18 筆同樣的 diff。要怎麼處理？

選項與後果：

- A. harness 加窄規則：被「看穿」的透明 wrapper 底下那個節點，不比對 display 的 inline- / block-level 差異與 min-width／min-height 的 0px↔auto。後果：跨元件一次歸零，不改任何元件；但這是新的遮蔽規則，範圍必須限定在「一邊有透明 wrapper」的節點，否則可能蓋住真正的排版 bug。
- B. Angular story 在 mznTagGroup 內替每個 tag 手寫一層 `<span>`。後果：story 的 DOM 與 React 完全相同、不動 harness；但一般使用者不會這樣寫，等於只讓 story 過關，實際元件輸出仍與 React 不同。
- C. 改 React（與 Vue）TagGroup：transition 為 none 時不再包 `<span>`。後果：預設模式下三邊 DOM 真正一致；但動到 React 既有輸出（可能影響以 `.mzn-tag__group > span` 寫樣式的使用者），fade 模式仍需要 wrapper。
- D. 寫 DEVIATIONS 列（description / Playground / style 與 tag 對應列）。後果：不改程式；但會抑制該 story 的所有 style diff，例如 description-1 的徽章字級差異也會被一起蓋住。

建議：選 A，並與 tag 元件一起決定一次。兩邊畫面等價，Angular 的 content projection 無法替每個投影節點各包一層；D 的粗粒度抑制風險最高。

## 未涵蓋的 diff

無。

accounting 核對結果（實際筆數與已歸屬筆數一致）：

| 元件              | actual | accounted |
| ----------------- | ------ | --------- |
| page-header       | 15     | 15        |
| page-footer       | 11     | 11        |
| section           | 29     | 29        |
| description       | 24     | 24        |
| description-group | 6      | 6         |

## 報告看不到的差異

### Observations

1. Angular MznPageHeader 只是一個 `<ng-content />`（`packages/ng/page-header/page-header.component.ts:30`）。React 會強制 child ContentHeader 使用 `size="main"`，並對不合法或重複的 children 發出警告（`PageHeader.tsx:44-88`）。沒有 story 會測到這點，所以沒有 diff。
2. Angular MznSection 不會強制投影進來的 ContentHeader / FilterArea 使用 `size="sub"`（`section.component.ts:33-35`）；React 透過 cloneElement 會（`Section.tsx:86,96`）。兩邊的 story 都明確傳了 `size="sub"`，所以 harness 看不到這個落差：省略 size 的 Angular 使用端會在 Section 裡得到 main size 的 header。
3. Angular ContentHeader 要使用端自己手刻 back button（span mznButton size=sub + aria-label + icon），React 則從任何帶 href 的 child 自動產生（`ContentHeader/utils.tsx:302-318`）。`backButtonLabel` input 不會套用到投影進來的 back button，而元件自己的 JSDoc 範例（`content-header.component.ts:48`）示範的是另一種 markup（`<button contentHeaderBackButton mznButton variant="base-ghost">`）。page-header story 正是這樣寫錯的，還包含 `<a>` 裡巢狀 `<button>`（不合法的互動元素巢狀）。
4. React 把 `type="button"` 漏到 back button 的 `<span>` 上（Button `component="span"` `type="button"`，`ContentHeader/utils.tsx:307-315`）。page-header story 對齊後，那裡會浮現一筆 `span@type` diff，content-header Main Size 已經報了三次。這是 content-header 家族的 React 端問題。
5. PageFooter：Angular 的 supportingActionType 預設為 'button'（`page-footer.component.ts:165-167`）；React 傳 undefined，所以按鈕沒有 type 屬性，會送出外層的 form。harness 不比對預設值。
6. PageFooter：Angular 的 standard type 也會在 supporting button 裡渲染 supportingActionIcon（`page-footer.component.ts:91-93`）；React 只在 overflow type 使用 supportingActionIcon。Angular 的 supportingActionClick output 只在 standard type 觸發。
7. PageFooter：React 永遠渲染 ButtonGroup，即使是空的（`PageFooter.tsx:213`）；Angular 只有使用端投影時才有 group（`page-footer.component.ts:126`）。page-footer-1 的 story 修正會蓋住這點，除非 page-footer-3 的 actions input 在內部渲染 group。
8. PageFooter host：React 永遠渲染 `<footer>`；Angular 的 selector `[mznPageFooter]` 接受任何元素（它的 JSDoc 範例用 `<div>`），而且沒有 role fallback，不像 MznPageHeader 會在非 header 的 host 上設定 `role="banner"`。
9. class 不同的節點之間的 tag diff 會中止往下比對（`tools/parity/compare.ts:685-705`）。在 page-footer Overflow Type 與 page-header 的 back button，這蓋住了更多差異（trigger 的 aria-controls / aria-expanded / aria-haspopup、icon 的 `mzn-icon--size` 與 `--mzn-icon-size`、aria-label、size class），所以修好外層節點時，diff 數可能先升後降。
10. DEVIATIONS.md 的一列會抑制整個 (component, story, kind) 三元組（`tools/parity/deviations.ts:76-88`）。一列 `page-footer | **api** | input` 會同時蓋住 actions、dropdownProps、supportingActionOnClick、hostClass，所以任何核可的列都必須等該元件同一 kind 的其他 diff 修完之後才能加。
11. React Description 把 size 注入每個 child（`Description.tsx:74-76`），包括 TagGroup，而 TagGroup 會把不認得的 props 展開到它的 `<div>` 上（`TagGroup.tsx:59-65,81`）：依程式碼看，這會寫出一個 `size="main"` 的 DOM 屬性。harness 不比對 size 屬性，所以這個 React 端的洩漏在報告中看不到。
12. Angular 的 section story 以 `[open]="false"` 綁定 utility dropdown 且沒有 handler（`section.stories.ts:71-80`），所以那裡的選單無法開啟，React story 的 dropdown 則可互動。harness 只比對初始渲染。

### 驗證者的 notes

1. 筆數由 diffs.json 重算：page-header 15（4 + 11）、page-footer 11（5 + 2 + 1 + 2 + 1）、section 29（3 + 23 + 3）、description 24（11 + 4 + 9）、description-group 6。合計 85，每筆 diff 恰好由一個 cluster 涵蓋，沒有重複計算，沒有遺漏的 cluster。
2. 行號全部檢查過，誤差在數行之內（compare.ts 的 tag early-return 是 682-703、deviations.ts 的 isSuppressed 是 72-89、api.ts 的 output 規則是 744-752）。
3. owner 應一次決定的跨家族政策：React 在本家族有四處用 cloneElement 把 props 注入 children（Description 的 size 注入 Badge / Button、Section 的 `size="sub"` 注入 ContentHeader / FilterArea、PageHeader 的 `size="main"` 注入 ContentHeader、ContentHeader 的 size 注入它的 filter / actions / utilities）。Angular 除了靠 story 手寫屬性之外都沒有鏡像，所以 harness 只看得到 Description 這一例。description-1 是其中一例；Section 與 PageHeader 的落差目前沒有 diff，但確實是行為差異。`MZN_BUTTON_GROUP` 是既有的 DI 先例。
4. 粗粒度的 DEVIATIONS 列是本家族反覆出現的障礙（section-2 A、page-footer-4 B、page-footer-5 C/D）：一列會抑制整個 (component, `__api__`, kind)。讓 api 列比對 prop 名稱（表格已有 React / Angular 名稱欄）可以為所有家族消除這個風險；這是 harness 的變更，需要 owner 核可。現有的 four-thumbnail-card / single-thumbnail-card input 列（`DEVIATIONS.md:25,27`）已經抑制了那兩個元件的所有 input diff。
5. section-1 與 page-footer-1 是 bug 修正，結果在現有畫面上有幾個像素的可見變化（ContentHeader 標題左移 4px、action area 往右 12px；沒有 actions 的 footer 多一個空的 button group 與一個 gap）。驗證者保留 decisionNeeded 為 false，因為它們是單純往 React 靠攏的修正，但依 owner 的規則 2(a)，至少要列給他知道；用一題「往 React 靠攏的小幅版面修正」的總括問題即可涵蓋。
6. 沒有 diff 的隱藏落差，若要修都需要問 owner，因為每一項都會改變預設值或行為：(1) Angular 的 supportingActionType 預設為 'button'，React 傳 undefined，所以 supporting button 會送出外層的 form（已確認：兩邊 story 都傳或預設為 'button'，所以沒有 diff）；(2) Angular 的 standard type 會在 supporting button 裡渲染 supportingActionIcon，React 只在 overflow 使用該 icon；(3) MznPageHeader 不強制 size main，也不驗證 children；(4) ContentHeader 的 back button 在 Angular 必須手刻，`backButtonLabel` 不會套用到投影進來的那一個。
7. page-header-2 的 story 修正後會出現一筆新的 diff（`span@type`：React 把 `type="button"` 漏到 back button 的 `<span>` 上）。MznButton 沒有 type input，所以 Angular story 只能在 span 上寫靜態的 `type="button"` 才能對齊，那等於複製 React 的洩漏：這是 content-header 家族的規則 4 問題，不能默默做掉。
8. page-footer-2 的 tag diff 蓋住了 trigger 的 aria-controls / aria-expanded / aria-haspopup 與 icon 的 size class，所以該修正進行中，page-footer 的筆數可能先升後降。
9. 驗證過程沒有執行或修改任何東西：沒有跑 Storybook、parity、測試或會改變狀態的 git 指令；所有發現都來自既有的報告與原始檔。
