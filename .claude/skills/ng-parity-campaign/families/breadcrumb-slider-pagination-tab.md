# breadcrumb-slider-pagination-tab 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族共 4 個元件、102 筆 diff、13 個 cluster。

- 元件：breadcrumb 48 筆、slider 38 筆、pagination 9 筆、tab 7 筆。
- 各 category 筆數：
  - ng-bug：72 筆（breadcrumb-1 35、breadcrumb-2 9、slider-1 28）
  - story-mismatch：10 筆（slider-3 2、pagination-4 4、tab-1 4）
  - react-bug：8 筆（slider-2 4、pagination-1 2、pagination-2 2）
  - ng-api-rename：5 筆（slider-5 2、pagination-3 3）
  - ng-missing-feature：4 筆（breadcrumb-3）
  - ng-extra-api：3 筆（slider-4 2、tab-2 1）
- 13 個 cluster 中有 9 個需要 owner 決定；2 個標為 breaking（slider-5、pagination-3），tab-2 也標為 breaking，共 3 個。
- 驗證結果：confirmed 7 個、corrected 6 個；沒有 refuted 或 unverified，也沒有 confidence 為 low 的 cluster。
- 本檔所有內容來自閱讀原始碼與已存的 snapshot。沒有跑過 Storybook、parity、測試或 build（見「報告看不到的差異」的驗證者備註）。

## 總表

| ID           | 元件                    | 標題                                                                                                | 筆數 | category           | breaking | 需要決定 | effort | 信心   | verdict   |
| ------------ | ----------------------- | --------------------------------------------------------------------------------------------------- | ---- | ------------------ | -------- | -------- | ------ | ------ | --------- |
| breadcrumb-1 | breadcrumb              | Closed overflow-menu popper stays in the DOM                                                        | 35   | ng-bug             | 否       | 否       | S      | high   | corrected |
| breadcrumb-2 | breadcrumb              | Item host always gets an id (name fallback + story passes ids React does not)                       | 9    | ng-bug             | 否       | 否       | S      | high   | confirmed |
| breadcrumb-3 | breadcrumb              | Dropdown breadcrumb item (`options`) not ported                                                     | 4    | ng-missing-feature | 否       | 是       | L      | high   | confirmed |
| slider-1     | slider                  | Ticks rendered after the handles and without the Typography span                                    | 28   | ng-bug             | 否       | 否       | S      | high   | corrected |
| slider-2     | slider                  | Single handle aria-label: React `Slider Handler -1`, Angular `Slider Handler`                       | 4    | react-bug          | 否       | 是       | S      | high   | confirmed |
| slider-3     | slider                  | Story copy names the Angular outputs instead of React's prop names                                  | 2    | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| slider-4     | slider                  | Function inputs `onPrefixIconClick` / `onSuffixIconClick` beside the same-named outputs             | 2    | ng-extra-api       | 否       | 是       | S      | high   | confirmed |
| slider-5     | slider                  | Value output is `valueChange`, React `onChange` maps to `change`                                    | 2    | ng-api-rename      | 是       | 是       | M      | high   | corrected |
| pagination-1 | pagination              | React leaks `value="[object Object]"` onto the page-size select trigger                             | 2    | react-bug          | 否       | 是       | M      | high   | corrected |
| pagination-2 | pagination              | Jumper confirm button: Angular sets `type="button"`, React's Button renders no type                 | 2    | react-bug          | 否       | 是       | S      | medium | confirmed |
| pagination-3 | pagination              | Legacy output names `pageChanged` / `pageSizeChanged`                                               | 3    | ng-api-rename      | 是       | 是       | M      | high   | confirmed |
| pagination-4 | pagination (2)、tab (2) | Angular-only docs stories (`!dev`) used as `<ArgTypes>` sources                                     | 4    | story-mismatch     | 否       | 是       | S      | medium | corrected |
| tab-1        | tab                     | All story: extra `Uncontrolled (defaultActiveKey)` label and a defaultActiveKey React does not pass | 4    | story-mismatch     | 否       | 是       | S      | medium | corrected |
| tab-2        | tab                     | Extra `activeKeyChange` output beside `change`                                                      | 1    | ng-extra-api       | 是       | 是       | S      | high   | confirmed |

## 各 cluster 詳述

### breadcrumb-1 Closed overflow-menu popper stays in the DOM

**涵蓋的 diff**

- 35 筆（breadcrumb 35），kind：tag、extra。
- Stories：Basic、With Dropdown。
- 範例路徑：
  - `Basic //div[0]/div[3]/nav[1]/i[5]` react: i / angular: div
  - `Basic //div[0]/div[3]/nav[1]/span[9]` angular only: span.mzn-breadcrumb\_\_item--current
  - `With Dropdown //div[0]/nav[2]/i[5]` react: i / angular: div

**根因**

MznBreadcrumbOverflowMenu 永遠在 button 後面渲染 `<div mznPopper>`。MznPopper 對關閉中的 host 只加 display:none，並保留 `data-popper-placement`，所以 harness 會把它留在樹裡。React 的 Popper 關閉時回傳 null。多出來的 div 讓後面每個 sibling 位移一格：每個 overflow menu 產生 4 筆 tag diff 加 1 筆 extra，共 7 個 menu。

**證據**

- `packages/ng/breadcrumb/breadcrumb-overflow-menu.component.ts:49-71`
- `packages/ng/popper/popper.component.ts:103-105`
- `packages/react/src/Popper/Popper.tsx:181-183`
- `packages/ng/transition/translate.directive.ts:176-190`（第一次執行時 in=true 直接設為 'entered'，沒有動畫）、`:217-244`（只有之後的翻轉才會跑 enter 動畫）
- `packages/react/src/Transition/Transition.tsx:124`（appear = true）

**修法**

把 `<div mznPopper>` 包進 `@if (open())`，並給 `[open]="true"`。`popperEl` 改成 optional viewChild，等它存在後再註冊 click-away。要保留 enter 動畫：MznTranslate 在建立時 `in=true` 會跳過動畫，所以 `[in]` 要綁到第二個 signal，這個 signal 在掛載後（afterNextRender）才設為 true，不能直接綁 `open()`。

**要改的檔案**

- `packages/ng/breadcrumb/breadcrumb-overflow-menu.component.ts`
- `packages/ng/breadcrumb/breadcrumb.component.spec.ts`

**對使用端的影響**

照上述方式保留滑入動畫時沒有影響。如果只用單純的 `@if` 加 `[in]="open()"`，overflow menu 出現時會失去現在有的 translate/fade（React 在 appear 時有動畫）。

**驗證方式**

- 單元測試：關閉的 menu 沒有 `[data-popper-placement]` 元素，開啟時有一個；click-away 與點擊項目都會關閉。
- 真實瀏覽器確認 menu 開啟時仍會滑入。
- 重跑 breadcrumb parity：預期會浮現 6 筆被遮住的 id diff，以及 With Dropdown 的 nav[2]、nav[4]、nav[6] 裡被遮住的 dropdown-item diff。

**共用根因（sharedRoot）**

`packages/ng/popper/popper.component.ts` 讓關閉中的 host 以 display:none 保持掛載。每個原地使用 `<div mznPopper>` 的地方都需要同樣的 `@if (open)`（與 PR 578 對 picker 的做法相同）。

**驗證者的意見**

根因與筆數（7 個 menu x 5 = 35）成立。原本寫的修法會讓 menu 失去滑入動畫：MznTranslate 以 in=true 建立時直接進入 'entered'（沒有 appear 動畫），而現在是 in 由 false 翻成 true 才跑動畫，和 React 一樣。「對使用端沒有影響」只在修法保留這個動畫時才成立。

### breadcrumb-2 Item host always gets an id (name fallback + story passes ids React does not)

**涵蓋的 diff**

- 9 筆（breadcrumb 9），kind：attr。
- Stories：With Dropdown。
- 範例路徑：
  - `With Dropdown //div[0]/nav[1]/span[0]@id` angular: `<id>`（react: none）
  - `With Dropdown //div[0]/nav[3]/span[2]@id` angular: `<id>`
  - `With Dropdown //div[0]/nav[4]/span[0]@id` angular: `<id>`

**根因**

MznBreadcrumb 給每個 slot `id: item.id ?? item.name`，並綁到 item host 的 `id`。React 只在收合的 overflow 清單使用這個 fallback；一般渲染的 item 只有在 item 本身有 `id` 時才會有 `id`。另外 Angular story 在每個 item 都傳了 `id`，而 React 用 children 形式的 nav 都沒有傳。

**證據**

- `packages/ng/breadcrumb/breadcrumb.component.ts:122-143`（withId fallback）、`:86`（`[itemId]="slot.id"`）
- `packages/ng/breadcrumb/breadcrumb-item.component.ts:31`
- `packages/react/src/Breadcrumb/Breadcrumb.tsx:27-35,48-52`（fallback 只用於 collapsedProps）、`:16-25`
- `packages/react/src/Breadcrumb/Breadcrumb.stories.tsx:104-117,151-171`（沒有 id）
- `packages/ng/breadcrumb/breadcrumb.stories.ts:110-148`（到處都有 id）

**修法**

host 的 id 只綁 item 自己的 `id`（name fallback 保留給 `track` 與收合清單使用）。Angular 的 With Dropdown story 拿掉 React story 沒有傳的 `id` 欄位（nav 1、3、4、5；nav 2 的 `History` 與 `01`）。

**要改的檔案**

- `packages/ng/breadcrumb/breadcrumb.component.ts`
- `packages/ng/breadcrumb/breadcrumb.stories.ts`
- `packages/ng/breadcrumb/breadcrumb.component.spec.ts`

**對使用端的影響**

沒有給 `id` 的 item 不再於 host span 渲染 `id="<name>"`。只有以這個自動產生的 id 為目標的程式（CSS、anchor、測試 selector）會察覺。重複的 name 也不再產生重複的 id。

**驗證方式**

單元測試：沒有 id 的 item 不渲染 id attribute，有 id 的 item 會渲染。重跑 parity（目前還有更多 id diff 被 breadcrumb-1 的連鎖位移遮住，位置在 nav[2]、nav[4]、nav[5]；驗證者更正 condensed nav 的路徑是 nav[6]，見下）。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

9 筆 attr diff 已核對（nav[1] x4、nav[3] x3、nav[4] x2）。condensed nav 的路徑是 nav[6]，不是 nav[5]（index 5 是 h2）。另有 6 筆 id diff 被 breadcrumb-1 遮住。拿掉自動 id 只有以它為目標的 selector 看得出來；交付時要列出這一點。

### breadcrumb-3 Dropdown breadcrumb item (`options`) not ported

**涵蓋的 diff**

- 4 筆（breadcrumb 4），kind：tag、style。
- Stories：With Dropdown。
- 範例路徑：
  - `With Dropdown //div[0]/nav[1]/span[6]/div[0]` react: div (.mzn-dropdown) / angular: span
  - `With Dropdown //div[0]/nav[1]/span[6]#width` react: 28.125px / angular: 12.125px
  - `With Dropdown //div[0]/nav[3]/span[2]#width` react: 64px / angular: 48px

**根因**

React 的 BreadcrumbItem 在 item 有 `options` 時渲染 BreadcrumbDropdown（Dropdown 加 button trigger 加 chevron）。Angular 的 BreadcrumbItemData 沒有 `options`，MznBreadcrumbItem 沒有 dropdown 分支，Angular story 把這些 item 降級成純文字（story 自己的註解有寫）。Angular 也沒有 children 形式（`items` 是必填），overflow menu 裡也沒有巢狀 dropdown。

**證據**

- `packages/react/src/Breadcrumb/BreadcrumbItem.tsx:12`
- `packages/react/src/Breadcrumb/BreadcrumbDropdown.tsx:33-63`
- `packages/react/src/Breadcrumb/typings.ts:78-90`
- `packages/ng/breadcrumb/breadcrumb.component.ts:14-27,110`（沒有 options；items 必填）
- `packages/ng/breadcrumb/breadcrumb.stories.ts:106-108,142`（story 註明這個缺口）

**修法**

在 BreadcrumbItemData 與 MznBreadcrumbItem 加上 dropdown item 的介面（options、onSelect、open、onClick、Dropdown props）：host 多一個 `--expanded`，在 `button.trigger`（含 typography 與會旋轉的 chevron）外層渲染 `div mznDropdown`（placement bottom-start）。加上 overflow menu 的 dropdown item（right-start）。把 Angular 的 With Dropdown story 改寫成 React 的 items。

**要改的檔案**

- `packages/ng/breadcrumb/breadcrumb.component.ts`
- `packages/ng/breadcrumb/breadcrumb-item.component.ts`
- `packages/ng/breadcrumb/breadcrumb-overflow-menu.component.ts`
- `packages/ng/breadcrumb/breadcrumb-overflow-menu-item.component.ts`
- `packages/ng/breadcrumb/breadcrumb.stories.ts`
- `packages/ng/breadcrumb/breadcrumb.component.spec.ts`
- `packages/ng/breadcrumb/breadcrumb.mdx`

**對使用端的影響**

純新增：breadcrumb item 可以開啟 dropdown。現有行為不變，除非同時加入 children 形式（那時 `items` 就不再是必填 input）。

**驗證方式**

單元測試涵蓋 dropdown item 的開啟、選取、expanded class，以及 overflow 的巢狀 dropdown。在 breadcrumb-1 之後重跑 breadcrumb parity（breadcrumb-1 目前遮住 With Dropdown 裡同一個缺口；分析寫 nav[2] 與 nav[5]，驗證者更正為 nav[2] 與 nav[6]）。真實瀏覽器檢查 dropdown 的位置。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

4 筆 diff 已核對。被遮住的出現位置在 nav[2] 與 nav[6]（不是 nav[5]）。實作時注意：React 的 BreadcrumbDropdown 透過 `...rest` 把 item 的 `id` 轉給 Dropdown，不是給 host span（`BreadcrumbDropdown.tsx:15-48`），所以 dropdown item 的 host 不能帶 id。

**待決問題**

問題：Angular Breadcrumb 沒有 dropdown item（React：有 `options` 的 item 會渲染 Dropdown trigger），也沒有 children 形式（React 除了 `items` 也接受 `<BreadcrumbItem>` children）。要清掉 With Dropdown 的 diff，這次移植要做到哪裡？

選項與後果：

1. 只做資料驅動的 dropdown（Data-driven dropdown only）
   - BreadcrumbItemData 與 MznBreadcrumbItem 加上 dropdown props；overflow menu 加上巢狀 dropdown item；Angular story 用 `[items]` 表達 React 以 children 形式寫的 nav。
   - 看得到與被遮住的 dropdown diff 全部消失。
   - React 的 children 形式仍未移植（harness 看不到：`children` 在 `api.ts:183-185` 被跳過）。
   - 工作量超過一天。
2. 完整鏡像，含 children 形式（Full mirror incl. children form）
   - 同上，另外讓 `<nav mznBreadcrumb>` 接受投影進來的 `<span mznBreadcrumbItem>` children，並自行插入 separator 與 overflow；`items` 由必填改為選填。
   - 工作量最大，且 separator 需要新的 content projection 設計。
3. 不實作，記錄 deviation（Do not implement, record deviations）
   - 寫入 breadcrumb / With Dropdown / tag 與 style 兩列。
   - Angular 使用者仍然沒有 breadcrumb dropdown。
   - 這兩列也會遮住該 story 之後出現的任何 tag 或 style diff。

建議：選「只做資料驅動的 dropdown」。它用真正的功能消除每一筆 diff，並保留現有的 `[items]` 契約；children 形式可以另外列為明確追蹤的缺口。

### slider-1 Ticks rendered after the handles and without the Typography span

**涵蓋的 diff**

- 28 筆（slider 28），kind：tag。
- Stories：Range、Single。
- 範例路徑：
  - `Range //div[2]/div[1]/div[0]/span[2]` react: span (tick) / angular: div (handler)
  - `Range //div[2]/div[1]/div[0]/span[4]/span[0]` react: span / angular: #text
  - `Single //div[2]/div[1]/div[0]/div[7]` react: div (handler) / angular: span (tick)

**根因**

在 `.mzn-slider__controls` 內，React 的順序是 rail、track、ticks、handles，並把每個 tick label 包在 `<Typography variant="caption">`（一個 span）裡。Angular 的順序是 rail、track、handles、ticks，label 是裸文字。依位置配對的結果就是 tick 對 handler 的 tag 互換，以及 span 對 text 的子節點差異。

**證據**

- `packages/react/src/Slider/Slider.tsx:251-262,577-603`
- `packages/ng/slider/slider.component.ts:122-191`
- `packages/core/src/slider/_slider-styles.scss:186-204`（label 樣式以 `> span` 為目標）

**修法**

把 `@for (tick of ticks())` 區塊移到 handle 區塊上方，label 改渲染為 `<span mznTypography variant="caption">{{ tick.label }}</span>`（import MznTypography）。

**要改的檔案**

- `packages/ng/slider/slider.component.ts`
- `packages/ng/slider/slider.component.spec.ts`

**對使用端的影響**

這是看得見的 bug 修正。現在 Angular 的 tick label 是裸文字，core 的 `.mzn-slider__tick > span` 規則（margin-top、translateX(-50%)、fit-content）與 caption typography 都沒有套用：label 沒有置中、貼在 rail 上、字級 16px。修正後 label 位於 rail 下方、置中、caption 字級，handle 會畫在 tick 圓點上方，與 React 相同。

**驗證方式**

單元測試檢查子節點順序與 tick label 的元素。真實瀏覽器比對 withTick slider 修正前後。重跑 slider parity（Single 的兩個 tick 區段會再浮現 2 筆屬於 slider-2 的 aria-label diff）。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

根因、筆數（Range 15 + Single 13）與修法成立。原本的 consumerImpact 寫錯：這個變更是看得見的。core 透過 `.mzn-slider__tick > span` 設定 label 樣式，Angular 現在的裸文字完全沒吃到。

### slider-2 Single handle aria-label: React `Slider Handler -1`, Angular `Slider Handler`

**涵蓋的 diff**

- 4 筆（slider 4），kind：attr。
- Stories：Single、With Icon、With Icon Custom Click。
- 範例路徑：
  - `Single //div[0]/div[1]/div[0]/div[2]/div[0]@aria-label` react: Slider Handler -1 / angular: Slider Handler
  - `With Icon //div[0]/div[2]/div[1]/div[2]/div[0]@aria-label` react: Slider Handler -1 / angular: Slider Handler

**根因**

React 以 `Slider Handler ${index}` 組出 label，單值 slider 呼叫 getHandle(value, -1)，所以內部 index -1 漏進了無障礙名稱。Vue 照抄（它的 spec 斷言 `Slider Handler -1`）。Angular 對單一 handle 寫死 `Slider Handler`。這裡看起來是 React 錯。

**證據**

- `packages/react/src/Slider/Slider.tsx:231,602`
- `packages/ng/slider/slider.component.ts:174`
- `packages/vue/slider/slider.vue:560`
- `packages/vue/slider/slider.spec.ts:38`

**修法**

依 owner 的選擇：把 React 與 Vue 的單一 handle label 改為 `Slider Handler`（`Slider.tsx:231`、`slider.vue:560`、Vue spec），或把 `slider.component.ts:174` 改為 `Slider Handler -1`。

**要改的檔案**

- `packages/react/src/Slider/Slider.tsx`
- `packages/vue/slider/slider.vue`
- `packages/vue/slider/slider.spec.ts`
- `packages/ng/slider/slider.component.ts`

**對使用端的影響**

修 React/Vue：對 ng 沒有影響。Angular 照抄 React：螢幕閱讀器會念出「Slider Handler -1」，以舊 label 查詢的測試要跟著改。

**驗證方式**

每個有改動的 port 都對單一 handle 的 aria-label 做單元測試。重跑 slider parity（slider-1 之後，Single 的兩個 tick 區段會露出同一個 attribute）。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

4 筆 diff 已核對；`Slider.tsx:231,602`、`slider.vue:560` 與 Vue spec 第 38 行的內容與描述相符。Angular 改一行就能照抄 `-1`，所以 react-bug 這個分類取決於 owner 的選擇；decisionNeeded 為 true 是對的。slider-1 完成後實際筆數會變成 6。

**待決問題**

問題：單值 slider 的 handle 在 React 與 Vue 是 `aria-label="Slider Handler -1"`（內部 index 漏進無障礙名稱），在 Angular 是 `Slider Handler`。要改哪一邊？

選項與後果：

1. 修 React 與 Vue（Fix React and Vue）
   - 三個 port 的單一 handle 都變成 `Slider Handler`；Angular 不動。
   - 會改變 React/Vue 的 DOM，使用端查詢 `Slider Handler -1` 的測試會壞；Vue spec 第 38 行要改。
2. Angular 照抄 React（Angular copies React）
   - `slider.component.ts` 改一行；三個 port 一致。
   - 輔助科技在 Angular 上也會念出「minus one」。
3. 寫 deviation 列（Deviation row）
   - 每個 story 一列 slider / `<story>` / attr（3 個 story）。
   - 什麼都沒修，而且每一列也會遮住該 story 其他的 attr diff。

建議：修 React 與 Vue。`-1` 是實作用的 index，不是名稱，而 Angular 已經有合理的 label。

### slider-3 Story copy names the Angular outputs instead of React's prop names

**涵蓋的 diff**

- 2 筆（slider 2），kind：text。
- Stories：With Icon Custom Click。
- 範例路徑：
  - `With Icon Custom Click //div[0]/p[1]/#text[0]` react: 透過 onPrefixIconClick / onSuffixIconClick 自訂點擊行為。 / angular: 透過 prefixIconClick / suffixIconClick 自訂點擊行為。
  - `With Icon Custom Click //div[1]/p[1]/#text[0]` react: onPrefixIconClick 整體左移… / angular: prefixIconClick 整體左移…

**根因**

Angular story 的兩段說明文字寫 `prefixIconClick / suffixIconClick`，React 寫 `onPrefixIconClick / onSuffixIconClick`。Angular story 實際綁的是 `[onPrefixIconClick]` / `[onSuffixIconClick]` 這兩個 input，所以 React 的寫法對 Angular 也正確。

**證據**

- `packages/react/src/Slider/Slider.stories.tsx:219,237`
- `packages/ng/slider/slider.stories.ts:194,211`（文字）、`:203-204,221-222`（實際綁定的 input）

**修法**

把 Angular story 的兩段文字改成與 React 完全相同的字串。如果 slider-4 最後移除了 `onPrefixIconClick` input，文字仍必須等於 React 的文字才能維持 0 diff。

**要改的檔案**

- `packages/ng/slider/slider.stories.ts`

**對使用端的影響**

無。

**驗證方式**

重跑 slider parity。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

無。

### slider-4 Function inputs `onPrefixIconClick` / `onSuffixIconClick` beside the same-named outputs

**涵蓋的 diff**

- 2 筆（slider 2），kind：input。
- Stories：`__api__`。
- 範例路徑：
  - `__api__ input.onPrefixIconClick` react: missing / angular: present
  - `__api__ input.onSuffixIconClick` react: missing / angular: present

**根因**

React 的選填 `onPrefixIconClick` / `onSuffixIconClick` 既是通知，也會在有提供時取代預設的步進。harness 把它們對應到 output `prefixIconClick` / `suffixIconClick`，Angular 有這兩個 output（只通知）。Angular 另外宣告了 function input `onPrefixIconClick` / `onSuffixIconClick` 來承載「取代預設行為」，因為 `output()` 無法回報自己是否被綁定。這兩個 input 是 Angular 才有的名稱。

**證據**

- `packages/react/src/Slider/Slider.tsx:99-109,347-353,368-374`
- `packages/ng/slider/slider.component.ts:265,271`（input）、`:274,277`（output）、`:557-570`（先 emit，再由自訂 handler 取代預設行為）
- `tools/parity/api.ts:745-752`（onXxx 併入 output）

**修法**

依 owner 的選擇：保留 input 並在 DEVIATIONS.md 記一列（slider / `__api__` / input），或移除 input 並把覆寫行為搬到 output 上。

**要改的檔案**

- `DEVIATIONS.md`
- `packages/ng/slider/slider.component.ts`
- `packages/ng/slider/slider.stories.ts`
- `packages/ng/slider/slider.component.spec.ts`

**對使用端的影響**

保留 input：無。移除 input：`[onPrefixIconClick]` / `[onSuffixIconClick]` 綁定會編譯失敗；依選項不同，既有的 `(prefixIconClick)` listener 可能失去預設步進。

**驗證方式**

重跑 slider parity。若有改程式，加單元測試確認自訂 handler 取代預設步進，且 output 仍會 emit。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

`slider.component.ts:265,271` 的 input 與 `:274,277` 的 output 已核對；React 的 onXxx 對應到 output（`api.ts:745-750`）。已有形狀相同、已核可的先例：upload 的 `onUpload` 變成 `uploadHandler` input 加 `upload` output（DEVIATIONS.md 的 upload 列）。另外 Angular 的 output 會在覆寫之前先 emit，React 不會。

**待決問題**

問題：React 的 `onPrefixIconClick` / `onSuffixIconClick` 在有提供時取代預設的 +/- 步進。Angular 有只通知的 output `prefixIconClick` / `suffixIconClick`，加上負責取代的 function input `onPrefixIconClick` / `onSuffixIconClick`；這兩個 input 就是 diff。Angular 要怎麼表達這個覆寫？

選項與後果：

1. 保留 input，記錄 deviation（Keep the inputs, record a deviation）
   - 使用端不用改。
   - 寫一列 `slider | __api__ | input`；以 harness 的 (component, story, kind) 粒度，它也會遮住之後任何 slider input diff。
2. 移除 input，由 output 偵測 listener（Remove inputs, outputs detect listeners）
   - output 改成 `@Output() EventEmitter`，在 `.observed` 時跳過預設步進。
   - `[onPrefixIconClick]` 的使用者會壞；既有的 `(prefixIconClick)` listener 會無聲地失去預設步進；在 signal-based 元件裡混入 decorator output。
3. 移除 input，output 維持只通知（Remove inputs, outputs stay notify-only）
   - Breaking，而且 Angular 失去覆寫能力：With Icon Custom Click story 無法再鏡像。

建議：保留 input 並記錄 deviation。在 signal API 下 output 無法得知自己是否被綁定，function input 是唯一不脆弱、能鏡像 React「取代預設」語意的做法。

### slider-5 Value output is `valueChange`, React `onChange` maps to `change`

**涵蓋的 diff**

- 2 筆（slider 2），kind：output。
- Stories：`__api__`。
- 範例路徑：
  - `__api__ output.change` react: present / angular: missing
  - `__api__ output.valueChange` react: missing / angular: present

**根因**

React Slider 的 `onChange` 在 harness 裡變成 output `change`。MznSlider 用 `valueChange` emit 同樣的 payload（與 `value` input 配對成 `[(value)]`），沒有 `change` output。

**證據**

- `packages/react/src/Slider/Slider.tsx:133,142`
- `packages/ng/slider/slider.component.ts:280,728-732`
- `tools/parity/api.ts:745-750`、`:1208`（model 只算作 input）
- `.claude/skills/architecting-angular-components/SKILL.md:124-131`
- `packages/ng/cropper/cropper-element.component.ts:122`（內部使用者）；commit 94315083（新增 React 名稱、保留舊 output）

**修法**

依 owner 的選擇：把 `valueChange` 改名為 `change`（同步更新 cropper-element、stories、specs、mdx），並加上 MznTabs 使用的 native-`change` 防護，因為 withInput 的 `<input>` 會把原生 change 事件冒泡到 host；或保留 `valueChange` 並寫 deviation 列。

**要改的檔案**

- `packages/ng/slider/slider.component.ts`
- `packages/ng/slider/slider.stories.ts`
- `packages/ng/slider/slider.component.spec.ts`
- `packages/ng/slider/slider.mdx`
- `packages/ng/cropper/cropper-element.component.ts`

**對使用端的影響**

改名：mznSlider 上的 `(valueChange)` 與 `[(value)]` 會編譯失敗；`[(ngModel)]` 與 formControl 照常運作。

**驗證方式**

單元測試：開啟 withInput 時 `(change)` 只收到 slider 的值（不是原生 Event）。對使用端跑 `yarn check --templates`。重跑 slider 與 cropper 的 parity。

**共用根因（sharedRoot）**

全 repo 的 output 命名政策：React `onChange` -> `change`，相對於 Angular 雙向綁定的 `xxxChange`（SKILL.md「Output 命名規範」；DEVIATIONS.md 現有的 accordion / textarea 列走的是另一個方向）。這個決定同時決定 pagination-3 與 tab-2。

**驗證者的意見**

diff、檔案與「9 個元件」的數字已核對（9 份 report 缺 output.change）。原本的決策漏了一條不 breaking 且 0 diff 的路線，也漏了一個先例：commit 94315083 新增了 React 命名的 output，同時讓舊 output 繼續 emit。

**待決問題**

問題：MznSlider 用 `valueChange` 回報值的變更（可寫成 `[(value)]`）；React 的 `onChange` 對應到名為 `change` 的 output。Angular 要怎麼公開？同樣的 `change` 對 `xxxChange` 問題出現在 9 個元件，而 commit 94315083 先前選擇了新增 React 命名的 output 並保留舊的。

選項與後果：

1. 改名為 `change`（Rename to `change`）
   - 兩筆 diff 消失，名稱符合 SKILL.md。
   - `(valueChange)` 與 `[(value)]` 的使用者會壞（ngModel 仍可用）。
   - 需要防護內層 input 的原生 `change` 事件，做法同 `tabs.component.ts:159-173`。
2. `value` 改為 `model()`，另加 `change`（`value` becomes `model()`, add `change`）
   - `[(value)]` 與 `(valueChange)` 照常運作，並新增 `change`：0 diff、不 breaking。
   - 這依賴 `api.ts:1208` 把 model 只算作 input，隱含的 `valueChange` 因此沒有被比對。
   - Slider 本來就會寫入自己的值，行為不變；原生 change 的防護仍然需要。
3. 新增 `change`，`valueChange` 標為 deprecated 保留（Add `change`, keep `valueChange` deprecated）
   - 不 breaking，與 94315083 對 tab 和 pagination 的做法相同。
   - 會留下 1 筆 diff（多出的 `valueChange`），直到移除或寫 deviation 列。
4. 保留 `valueChange`，記錄 deviation（Keep `valueChange`, record a deviation）
   - 不改程式（先例：textarea 的 `valueChange`、accordion 的 `expandedChange`）。
   - `slider | __api__ | output` 這一列也會遮住之後任何 slider output diff。

建議：對 9 個元件一次決定。如果可以接受讓使用端壞掉，趁 ng 還是 release candidate 時改名為 `change`；如果不行，`model()` 路線是唯一不 breaking 又能到 0 diff 的做法，但它應該成為一條明確、寫進文件的規則。

### pagination-1 React leaks `value="[object Object]"` onto the page-size select trigger

**涵蓋的 diff**

- 2 筆（pagination 2），kind：attr。
- Stories：All。
- 範例路徑：
  - `All //div[1]/nav[1]/li[0]/div[0]/div[1]/div[0]@value` react: [object Object] / angular: none
  - `All //div[3]/nav[1]/li[1]/div[0]/div[1]/div[0]@value` react: [object Object] / angular: none

**根因**

React 的 PaginationPageSize 把 `value={currentValue}`（一個 `{id,name}` 物件）傳給 SelectTrigger，而 SelectTrigger 從不解構 `value`，所以它留在 `restTextFieldProps` 裡，被展開到 TextField 的 `<div>` 上成為 attribute。Angular 沒有綁這個 attribute。同一個 React 外漏已經有 5 列核可的 deviation（select x4、auto-complete x1）。

**證據**

- `packages/react/src/Pagination/PaginationPageSize.tsx:111-116`
- `packages/react/src/Select/SelectTrigger.tsx:23-48,118-121`
- `packages/react/src/Cascader/Cascader.tsx:432`（同樣把 value 傳給 SelectTrigger）
- `tools/parity/.out/cascader/diffs.json`（11 筆 attr `@value` diff，react: [object Object]）
- `DEVIATIONS.md:23,40-43`

**修法**

依 owner 的選擇：從 SelectTrigger 展開到 TextField 的 props 中剔除 `value`（之後刪掉 select / auto-complete 現有的 5 列），或新增一列 `pagination | All | attr`。

**要改的檔案**

- `packages/react/src/Select/SelectTrigger.tsx`
- `packages/react/src/Select/Select.spec.tsx`
- `DEVIATIONS.md`

**對使用端的影響**

對 @mezzanine-ui/ng 無影響。React 使用端的 div 會少一個不合法的 `value` attribute。

**驗證方式**

React 單元測試：單選與多選模式下 trigger div 都沒有 `value` attribute。移除舊的 5 列後重跑 pagination、cascader、select、auto-complete 的 parity。

**共用根因（sharedRoot）**

`packages/react/src/Select/SelectTrigger.tsx` 把 `value` 展開到 TextField 的 div 上。這是 pagination 的 2 筆 diff、cascader 的 11 筆 `@value` diff，以及 DEVIATIONS.md 中 5 列已核可 select / auto-complete 的來源。

**驗證者的意見**

外漏已核對（`PaginationPageSize.tsx:111-116`、SelectTrigger 的 rest 展開）。共用根因比原本寫的更廣：React Cascader 也渲染 SelectTrigger，它的 report 有 11 筆 `value="[object Object]"` diff 出自同一個外漏。

**待決問題**

問題：React 的 SelectTrigger 把值物件寫到 trigger `<div>` 上成為 `value="[object Object]"`，Angular 沒有。Pagination 的 page-size select 會出現它（2 筆 diff），同一個外漏已經有 select 與 auto-complete 的 5 列核可 deviation。要修 React，還是再加一列？

選項與後果：

1. 修 React 的 SelectTrigger（Fix React SelectTrigger）
   - pagination、select、auto-complete 的這個 attribute 都消失；現有 5 列可以刪掉。
   - 會改變 React 的 DOM（移除一個不合法的 attribute）；Vue port 要檢查是否有同樣的外漏。
2. 新增 deviation 列（Add a deviation row）
   - 寫入 `pagination | All | attr`：程式不變。
   - 這個三元組同時會抑制 pagination-2 的 `type` diff，以及 All story 之後任何 attr diff。

建議：修 React 的 SelectTrigger。一個小改動就能去掉 6 列 deviation 的根源，而不是再加第 7 列去遮住真正的 attr diff。

### pagination-2 Jumper confirm button: Angular sets `type="button"`, React's Button renders no type

**涵蓋的 diff**

- 2 筆（pagination 2），kind：attr。
- Stories：All。
- 範例路徑：
  - `All //div[2]/nav[1]/ul[0]/li[1]/div[0]/button[2]@type` react: none / angular: button
  - `All //div[3]/nav[1]/ul[2]/li[1]/div[0]/button[2]@type` react: none / angular: button

**根因**

MznPaginationJumper 的 template 在 `button mznButton` 上寫死 `type="button"`。React 的 PaginationJumper 渲染 `<Button size="sub">`，而 React Button 沒有預設 `type`，所以 DOM 的 button 沒有 type（放在 form 裡會當成 submit button）。React 自己的 PaginationItem 則有設 `type="button"`。

**證據**

- `packages/ng/pagination/pagination-jumper.component.ts:65-72`
- `packages/react/src/Pagination/PaginationJumper.tsx:127-129`
- `packages/react/src/Button/Button.tsx:66-87`（沒有 type 預設值）
- `packages/react/src/Pagination/PaginationItem.tsx:106`

**修法**

依 owner 的選擇：在 React（與 Vue）PaginationJumper 的 Button 加上 `type="button"`，或從 Angular jumper 的 template 拿掉這個 attribute。

**要改的檔案**

- `packages/react/src/Pagination/PaginationJumper.tsx`
- `packages/vue/pagination`
- `packages/ng/pagination/pagination-jumper.component.ts`

**對使用端的影響**

修 React/Vue：對 ng 無影響。Angular 拿掉 attribute：放在 `<form>` 裡的 pagination，點擊 jumper 按鈕會送出該 form。

**驗證方式**

每個有改動的 port 都對 jumper 按鈕的 type 做單元測試。重跑 pagination parity。

**共用根因（sharedRoot）**

React Button 沒有預設 `type`，而 Angular template 寫死 `type="button"`（彙總：attr type 在 7 個元件共 45 筆 diff）。

**驗證者的意見**

已核對：jumper template 寫死 type="button"（`pagination-jumper.component.ts:65-72`），React Button 沒有設，Vue 的 jumper 也一樣。Angular 可以刪掉 attribute 來對齊，但那會改變 form 行為，所以無論如何都需要決定。「7 個元件 45 筆 type diff」的數字正確。

**待決問題**

問題：pagination jumper 的確認按鈕在 Angular 有 `type="button"`，在 React 沒有 `type`（所以 React 會送出外層的 form）。要改哪一邊？（`type` attribute 的 diff 在 7 個元件共 45 筆，很可能是同一個模式。）

選項與後果：

1. 在 React 與 Vue 的 jumper 加上 type="button"（Add type="button" in React and Vue jumper）
   - Angular 不動。
   - React/Vue 的 jumper 不再送出外層 form（那邊的行為變更，可以說是修正；PaginationItem 已經這樣做）。
2. 從 Angular 拿掉（Remove it from Angular）
   - 改一行就完全鏡像 React。
   - 放在 form 裡的 Angular pagination，點擊 jumper 會開始送出 form。
3. 讓 React Button 預設 type="button"（Default React Button to type="button"）
   - 可以一次清掉這一整類 diff。
   - 會改到每個依賴「沒有 type 的 Button 會送出 form」的 React 使用端。
4. 寫 deviation 列（Deviation row）
   - `pagination | All | attr` 會遮住這一筆以及該 story 其他所有 attr diff，包括 pagination-1 的 value 外漏。

建議：在 React 與 Vue 的 jumper 加上 `type="button"`。這顆按鈕本來就不該送出 form，而且這樣能保留 Angular 較安全的行為。

### pagination-3 Legacy output names `pageChanged` / `pageSizeChanged`

**涵蓋的 diff**

- 3 筆（pagination 3），kind：output。
- Stories：`__api__`。
- 範例路徑：
  - `__api__ output.change` react: present / angular: missing
  - `__api__ output.pageChanged` react: missing / angular: present
  - `__api__ output.pageSizeChanged` react: missing / angular: present

**根因**

React 的 `onChange` 對應到 `change`；MznPagination 以 `pageChanged` emit 換頁，沒有 `change`。React 的 `onChangePageSize` 對應到 `changePageSize`，Angular 已經有，但舊的 `pageSizeChanged` 仍以 deprecated 的重複 output 宣告著，並一起 emit。

**證據**

- `packages/react/src/Pagination/Pagination.tsx:59,64`
- `packages/ng/pagination/pagination.component.ts:236,239,245,359-361`
- `packages/ng/table/table.component.ts:924-925`（兩個舊名稱都有綁）
- `packages/ng/pagination/pagination-jumper.component.ts:104` 與 `pagination-page-size.component.ts:122`（子元件用同樣的舊名稱）

**修法**

把 `pageChanged` 改名為 `change`，刪除 `pageSizeChanged`；更新 MznTable 的綁定、stories、specs、mdx。在 `<nav>` host 上防護從 jumper 與 page-size input 冒泡上來的原生 `change` 事件（同 `tabs.component.ts:159-173`）。另外要決定 MznPaginationJumper / MznPaginationPageSize 的 output 是否跟進（React：`onChange`）。

**要改的檔案**

- `packages/ng/pagination/pagination.component.ts`
- `packages/ng/pagination/pagination.stories.ts`
- `packages/ng/pagination/pagination.component.spec.ts`
- `packages/ng/pagination/pagination.mdx`
- `packages/ng/table/table.component.ts`
- `packages/ng/table/table.stories.ts`

**對使用端的影響**

mznPagination 上的 `(pageChanged)` 與 `(pageSizeChanged)` 會編譯失敗；使用端改用 `(change)` 與 `(changePageSize)`。

**驗證方式**

單元測試：`(change)` 只 emit 頁碼（點擊 item 與 jumper），絕不會是原生 Event；table 的分頁仍可運作。跑 `yarn check --templates`。重跑 pagination 與 table 的 parity。

**共用根因（sharedRoot）**

全 repo 的 output 命名政策（見 slider-5）：React `onChange` -> `change`。

**驗證者的意見**

`pagination.component.ts:236,239,245` 的 output 與 MznTable 在 `:924-925` 的綁定已核對。與決策相關的先例：commit 94315083 新增了 `changePageSize`，並刻意讓 `pageSizeChanged` 以 deprecated 繼續 emit，所以現在刪除它是推翻先前的選擇。`pagination-page-size.component.spec.ts` 也綁了舊名稱。

**待決問題**

問題：MznPagination 以 `pageChanged` emit 換頁（React：`onChange` -> `change`），並且在 `changePageSize` 旁邊還帶著 deprecated 的 `pageSizeChanged`。要現在改名／移除嗎（ng 目前是 1.0.0-rc.32）？

選項與後果：

1. 改名為 `change`，刪除 `pageSizeChanged`（Rename to `change`, delete `pageSizeChanged`）
   - 3 筆 diff 全部消失。
   - 對 `(pageChanged)` / `(pageSizeChanged)` 的使用者是 breaking；MznTable、stories、specs 在同一個變更中更新；host 需要原生 `change` 的防護。
2. 新增 `change`，兩個舊 output 標為 deprecated 保留（Add `change`, keep both old outputs deprecated）
   - 不 breaking。
   - 會留下 2 筆多出 output 的 diff，直到移除或寫 deviation 列（`pagination | __api__ | output`，它會遮住之後所有 output diff）。
3. 只寫 deviation 列（Deviation rows only）
   - 不改程式；Angular 無限期保留一個 React 沒有的名稱與一個 deprecated 的重複 output。

建議：現在就改名並刪除。`changePageSize` 已經開始了這個遷移，在 release candidate 階段做完可以避免把兩套名稱帶進 1.0。

### pagination-4 Angular-only docs stories (`!dev`) used as `<ArgTypes>` sources

**涵蓋的 diff**

- 4 筆（pagination 2、tab 2），kind：extra。
- Stories：Pagination Item Playground、Pagination Jumper Playground、Tab API、Tab Item API。
- 範例路徑：
  - `Pagination Item Playground /` react: null / angular: navigation-pagination--pagination-item-playground
  - `Tab API /` react: null / angular: navigation-tab--tab-api
  - `Tab Item API /` react: null / angular: navigation-tab--tab-item-api

**根因**

Angular 的 Tab 與 Pagination story 檔各自 export 了額外的 `!dev` story，唯一用途是把手寫的 argTypes 餵給 MDX 裡的 `<ArgTypes of={...}>`（React 的 MDX 用 docgen 產生的 `<ArgTypes of={Component}>`）。harness 會把每個沒有 React 對應的 target story id 報成 `extra`，不看 tag。這四個是 packages/ng 中僅有的 `!dev` story。

**證據**

- `packages/ng/tab/tab.stories.ts:21-22,85-86`
- `packages/ng/pagination/pagination.stories.ts:271-274,311-314`
- `packages/ng/filter-area/filter-area.mdx:15,23,31` 與 `packages/ng/input/input.mdx:13`（以元件 class 作為 ArgTypes 來源）
- `.storybook-ng/preview.ts:4-13` 與 commit ae00e3e1（2026-10-30 啟用 compodoc）
- `tools/parity/compare.ts:876-887`

**修法**

刪除這四個 `!dev` story，MDX 改指向 class：`<ArgTypes of={MznTabs} />`、`of={MznTabItem}`、`of={MznPaginationItem}`、`of={MznPaginationJumper}`（走 compodoc，與 filter-area.mdx 相同）。手寫 argTypes 中值得保留的說明搬進元件的 JSDoc。

**要改的檔案**

- `packages/ng/tab/tab.stories.ts`
- `packages/ng/tab/tab.mdx`
- `packages/ng/pagination/pagination.stories.ts`
- `packages/ng/pagination/pagination.mdx`

**對使用端的影響**

對函式庫無影響；Angular 的 Tab 與 Pagination 文件頁會顯示 markdown 表格而不是 ArgTypes 區塊。

**驗證方式**

打開 Angular 的 Tab 與 Pagination 文件頁，檢查四張產生的表格（compodoc 對一個 class 列出的內容可能不只 input/output）。跑 `yarn parity:stories`。重跑 tab 與 pagination 的 parity。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

根因與筆數已核對；這些是僅有的 `!dev` story。原本的選項清單漏了最明顯的修法：Angular Storybook 自 ae00e3e1 起就有 compodoc，filter-area.mdx 與 input.mdx 已經在用 `<ArgTypes of={MznComponent} />`，與 React 的 MDX 完全一樣。這些 story 是在有 compodoc 之前寫的。

**待決問題**

問題：Angular 的 Tab 與 Pagination 各 export 兩個隱藏、只供文件使用的 story（tag 為 `!dev`），只用來把手寫 argTypes 餵給 MDX 的 `<ArgTypes>`；React 沒有這類 story，所以每個都是一筆 extra-story diff（共 4 筆）。要怎麼處理？

選項與後果：

1. 刪除，MDX 改用 `<ArgTypes of={MznComponent} />`
   - 4 筆 diff 消失，harness 不用改；做法與 React 的 MDX 及 filter-area.mdx / input.mdx 相同。
   - 表格來自 compodoc 與元件的 JSDoc，所以手寫的英文說明會被取代，表格內容是 compodoc 對該 class 列出的任何東西。
2. 刪除，在 MDX 手寫 markdown 表格
   - 4 筆 diff 消失；表格要人工維護，可能與程式脫節。
3. harness 新規則：跳過沒有 `dev` tag、只存在於 target 的 story
   - story 保留；`compare.ts` 多一條遮蔽規則，之後任何 Angular 專屬的隱藏 story 也會被跳過。
4. 在 React 與 Vue 加上同樣的 story
   - 三個 story 檔都要帶著 React 不需要的文件鷹架。
5. 寫 deviation 列
   - 四列 `extra`；什麼都沒變。

建議：刪除並使用 `<ArgTypes of={MznComponent} />`。這是 React 與另外四個 Angular 文件頁已經在用的做法，也免去人工維護 API 表格。

### tab-1 All story: extra `Uncontrolled (defaultActiveKey)` label and a defaultActiveKey React does not pass

**涵蓋的 diff**

- 4 筆（tab 4），kind：style、tag、extra。
- Stories：All。
- 範例路徑：
  - `All /#grid-template-rows` react: 22px 56px 22px 56px 22px 166px 124px / angular: ...166px 22px 124px
  - `All //div[6]` react: div / angular: #text
  - `All //div[7]` angular only: div.mzn-tab--vertical

**根因**

Angular 的 All story 在第四組 tab 前面放了文字 label `Uncontrolled (defaultActiveKey)`，並綁了 `[defaultActiveKey]="'1'"`。React 的第四組沒有 label 也沒有 props（`<Tab direction="vertical">` 搭配沒有 key 的 item）。這個 label 多出一列 grid row（高度 +62px），並讓最後一組位移一格。

**證據**

- `packages/react/src/Tab/Tab.stories.tsx:50-54`
- `packages/ng/tab/tab.stories.ts:186-191`
- `packages/react/src/Tab/Tab.tsx:98,104,120-121`
- `packages/react/src/utils/flatten-children.ts:40-46`（沒有 key 的 child 保留 key `.0`）
- `packages/ng/tab/tab-item.component.ts:68`（key 是 input.required）

**修法**

從 Angular story 的第四組拿掉 label 那一行與 `[defaultActiveKey]` 綁定。字串 key 搭配數字預設值 0 時沒有 item 是 active，這正是 React 對沒有 key 的 item 所渲染的結果；以重跑結果確認。

**要改的檔案**

- `packages/ng/tab/tab.stories.ts`

**對使用端的影響**

無。

**驗證方式**

重跑 tab parity；檢查最後一組的 item class 與 active-bar 樣式，這些目前因為樹沒有對齊而沒被比對。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

story 不一致與 4 筆 diff 已核對。但直接對齊等於默默照抄 React 的缺陷：沒有 key 的 item 從 flattenChildren 拿到 key `.0`，所以 `tabItem.key ?? index` 永遠不會 fallback，結果沒有任何 tab 是 active。依規則 4 這要由 owner 決定；Angular 也會失去它唯一的 defaultActiveKey 示範。

**待決問題**

問題：Tab 的 All story 以第四組作結。React 渲染 `<Tab direction="vertical">` 搭配沒有 key 的 item，結果沒有 tab 是 active，因為 flattenChildren 給它們 key `.0`，`?? index` 的 fallback（`Tab.tsx:120`）永遠不會執行：這是 React 的 bug。Angular 的 story 顯示一組有 label `Uncontrolled (defaultActiveKey)`、tab 2 為 active 的群組。要動哪一邊？

選項與後果：

1. 把 Angular story 對齊 React 現況（Align the Angular story with React as it is）
   - 拿掉 label 與 `[defaultActiveKey]`；只改 story 就讓 4 筆 diff 消失。
   - Angular 的 story 也會出現一組沒有 active tab 的群組，並且不再示範 defaultActiveKey。
2. 修 React 與 Vue 的 keyless fallback，再對齊（Fix React and Vue keyless fallback, then align）
   - 沒有 key 的 item fallback 成它的 index，所以預設第一個 tab 是 active；Angular 那一組改用數字 key、不要 label。
   - 0 diff 且 story 合理，但會改變 React 與 Vue 元件的行為，需要獨立的修正與測試。
3. 把 React 與 Vue 的 story 改成 Angular 的版本（Change the React and Vue stories to Angular's version）
   - 三個 story 檔都加上 label、key 與 defaultActiveKey；React 的 keyless bug 仍在。
4. 寫 deviation 列（Deviation rows）
   - `tab | All | style`、`tag`、`extra` 三列；它們也會遮住該 story 中同類的其他 diff。

建議：現在先對齊 Angular story 讓 diff 消失，並把 React 的 keyless-index bug 列為另一項獨立修正；React 修好後兩邊的 story 都會顯示第一個 tab 為 active。

### tab-2 Extra `activeKeyChange` output beside `change`

**涵蓋的 diff**

- 1 筆（tab 1），kind：output。
- Stories：`__api__`。
- 範例路徑：
  - `__api__ output.activeKeyChange` react: missing / angular: present

**根因**

MznTabs 已經有 `change`（鏡像 React 的 `onChange`，payload 為 `{activeKey, index}`），另外又宣告 `activeKeyChange` 作為 `[(activeKey)]` 的雙向通道；每次切換兩者都會 emit。React 只有 `onChange`。

**證據**

- `packages/react/src/Tab/Tab.tsx:46`
- `packages/ng/tab/tabs.component.ts:95-106,215-216`
- `packages/ng/tab/tab.stories.ts:150,159,172,217,235`（story 綁了 activeKeyChange）
- `DEVIATIONS.md:22`（accordion expandedChange 的先例）

**修法**

依 owner 的選擇：移除 `activeKeyChange`，把 stories / specs 改成 `(change)="key = $event.activeKey"`；或保留它並新增一列 `tab | __api__ | output`。

**要改的檔案**

- `packages/ng/tab/tabs.component.ts`
- `packages/ng/tab/tab.stories.ts`
- `packages/ng/tab/tab.component.spec.ts`
- `packages/ng/tab/tab.mdx`
- `DEVIATIONS.md`

**對使用端的影響**

移除：`[(activeKey)]` 與 `(activeKeyChange)` 會編譯失敗；使用端改用 `(change)` 並讀取 `$event.activeKey`。

**驗證方式**

單元測試確認 `(change)` 仍會 emit `{activeKey, index}`，且 uncontrolled 模式仍會切換。跑 `yarn check --templates`。重跑 tab parity。

**共用根因（sharedRoot）**

全 repo 的 output 命名政策（見 slider-5）：Angular 的 `xxxChange` 雙向通道能否與 React 命名的 output 並存。

**驗證者的意見**

已核對：`change` 與 `activeKeyChange` 都會 emit（`tabs.component.ts:95-106,215-216`）。關於 `model()` 的說法正確：`api.ts:1208` 把 model 只算作 input。commit 94315083 是刻意新增 `change` 並保留 `activeKeyChange`，所以移除等於推翻先前的選擇；`tab.mdx` 也有 `activeKeyChange` 的文件。

**待決問題**

問題：MznTabs 透過 `change`（同 React 的 `onChange`）emit tab 切換，也透過 `activeKeyChange` emit，後者是為了讓 `[(activeKey)]` 可用而保留。第二個 output 是一筆 API diff。要移除嗎？

選項與後果：

1. 移除 `activeKeyChange`（Remove `activeKeyChange`）
   - diff 消失，監聽方式只剩一種。
   - `[(activeKey)]` / `(activeKeyChange)` 的使用者會壞；每個 Angular tab story 與 spec 都改成 `(change)`。
2. 保留，記錄 deviation（Keep it, record a deviation）
   - 不 breaking，理由與已核可的 accordion `expandedChange` 列相同。
   - `tab | __api__ | output` 這一列也會遮住之後任何 tab output diff。
3. 把 `activeKey` 改成 `model()`（Make `activeKey` a `model()`）
   - `[(activeKey)]` 照常運作，且沒有宣告明確的 output，所以 harness 不再回報（api.ts 只讀取宣告的 `output(`）。
   - 這依賴 harness 的盲點，並且改變 controlled 的語意：元件會寫入自己的值。

建議：如果 slider-5 的整體決定是 output 只鏡像 React，就移除它（ng 還是 release candidate 時，分析者的選擇是這個）；否則保留並寫 deviation 列。避免 `model()` 路線，它只是把 output 藏起來，沒有解決問題。

## 未涵蓋的 diff

無。

accounting 核對結果：

| 元件       | 實際筆數 | 已歸入 cluster |
| ---------- | -------- | -------------- |
| breadcrumb | 48       | 48             |
| slider     | 38       | 38             |
| pagination | 9        | 9              |
| tab        | 7        | 7              |

四個元件都沒有落差；unaccounted 清單為空。

## 報告看不到的差異

### 分析時的觀察（observations）

**breadcrumb**

- 修掉 breadcrumb-1 會露出目前被 sibling 位移連鎖遮住的 diff，位置在 With Dropdown 的 nav[2] 與 nav[5]（dropdown item 被渲染成純文字、多出的 id）。在 breadcrumb-2 與 breadcrumb-3 完成前，breadcrumb 的筆數會變動，不會直接少 35。（驗證者更正：condensed nav 的路徑是 nav[6]，見下方驗證者備註。）
- Angular 沒有 children 形式。`items` 是 `input.required`（`packages/ng/breadcrumb/breadcrumb.component.ts:110`），而 React 接受 `<BreadcrumbItem>` children（`typings.ts:21-27`）。harness 看不到，因為 `children` 在 SKIP_PROP_NAMES 裡（`tools/parity/api.ts:183-185`）。
- 子元件的 API 沒有被比對（api.ts 只解析 story title 的主元件）。MznBreadcrumbItem 與 React 的 BreadcrumbItem 不同：用 `itemId` 而不是 `id`、用 `itemClick` 而不是 `onClick`、沒有 `rel`、沒有 `component`，而且只在 `!current && href` 時渲染 `<a>`（`breadcrumb-item.component.ts:39`），React 在有 `onClick` 但沒有 href 時也會渲染 `<a>`（`BreadcrumbItem.tsx:29-34`）。
- Angular 的 overflow menu item 在沒有 href 時渲染可點擊的 `<span>`（`breadcrumb-overflow-menu-item.component.ts:40`）；React 的非連結 item 沒有 click handler。overflow menu 在每個 story 都是關閉的，所以它的內容從未被比對。

**slider**

- slider-1 之後，Single story 的兩個 tick 區段會再出現 2 筆 `aria-label` diff（與 slider-2 同根因）；它們目前被 tag 連鎖遮住。
- withInput 的行為不同，且沒有 story 互動會顯示出來。Angular 透過 `(valueChange)` 在每次按鍵就 commit（`slider.component.ts:527-555`）；React 保留草稿字串，在 blur 或 Enter 時 commit，Escape 時還原（`Slider.tsx:389-510`）。
- React 把 `min` / `max` 傳給原生 number input（`Slider.tsx:512-515, 531-535`）；Angular 的 mznInput 兩者都沒有拿到。harness 不比對 `min` / `max`（不在 KEEP_GENERIC 裡，`tools/parity/normalize.ts:111`）。
- Angular 只要不是 disabled 就讓 prefix/suffix icon 可互動（`iconClickable = !disabled()`，`slider.component.ts:315`）；React 另外要求有 `onChange`（`Slider.tsx:330`）。React 在 `value` 超出 [min, max] 時會重新 emit 夾過的值（`Slider.tsx:280-303`）；Angular 只夾 CSS 變數（`slider.component.ts:326-328`）。
- Angular 把數字 tick label 四捨五入到小數 2 位（`slider.component.ts:455`）；React 印出原始計算值（`Slider.tsx:586-590`）。story 用 0-100 的範圍時看不出來。

**pagination**

- MznPaginationJumper 與 React 的版本有 story 沒演到的差異：hint 的 Typography div 只在設了 `hintText` 時渲染（`pagination-jumper.component.ts:49`；React 永遠渲染，`PaginationJumper.tsx:109-111`）；輸入不合法時沒有 error 狀態（React 會設 Input 的 `error`，`PaginationJumper.tsx:95-97,115`）；`pageSize` 預設 10（React 是 5）。
- 子元件的 output 也用舊命名，而且 harness 不比對：MznPaginationJumper.pageChanged 與 MznPaginationPageSize.pageSizeChanged，對上 React 兩者的 `onChange`。MznTable 綁了 `(pageChanged)` 與 `(pageSizeChanged)`（`packages/ng/table/table.component.ts:924-925`），所以任何改名都要動到 table。

**pagination / slider 共通**

- Angular 的 output 若命名為 `change`，而 host 內含原生 input，它也會收到冒泡上來的原生 `change` Event。MznTabs 已經有防護（`tabs.component.ts:159-173`）；MznPagination 或 MznSlider 改名為 `change` 時需要同樣的防護與測試。

**tab**

- React 在 All story 中沒有 key 的 uncontrolled 群組渲染出來沒有 active tab，因為 flattenChildren 指派的 key 像 `.0`，永遠不等於預設的 `defaultActiveKey = 0`（`Tab.tsx:98,104,120-121`）。這看起來是 React 的 bug（`?? index` fallback 到不了）；它目前不是 diff，而把 Angular story 對齊會重現「沒有任何 tab 是 active」。如果這個 story 是要示範 uncontrolled 模式，值得請 owner 決定。
- Angular 的 `change` 帶一個物件 `{activeKey, index}`，React 的 `onChange(activeKey, index)` 是兩個參數；只比名稱的 API 比對看不到 payload 的形狀。

**deviations 機制**

- deviation 列只以 (component, story, kind) 比對（`tools/parity/deviations.ts:73-89`）。像 `pagination | All | attr` 或 `slider | __api__ | output` 這樣的一列會抑制該 story 中該 kind 的每一筆 diff，不只是它所描述的那一筆。

### 驗證者的備註（reviewerNotes）

- 筆數已從 diffs.json 重新計算：breadcrumb 48（35 + 9 + 4）、slider 38（28 + 4 + 2 + 2 + 2）、pagination 9（2 + 2 + 3 + 2）、tab 7（4 + 1 + pagination-4 的 2）。每一筆 diff 都剛好被一個 cluster 涵蓋；沒有漏掉的 cluster。
- 分析中重複出現的路徑筆誤：在 With Dropdown 裡，condensed breadcrumb 是 `nav[6]`；index 5 是 `Condensed` 的 h2。有 overflow menu 的 nav 是 nav[2]、nav[4]、nav[6]。
- 每一個 `@if (open)` 卸載修法共通的陷阱：MznTranslate 沒有 `appear` input，並且在以 in=true 建立時跳過 enter 動畫（`packages/ng/transition/translate.directive.ts:176-190`），而 React 的 Transition 預設 appear=true。MznFade、MznScale、MznCollapse 都有 `appear`。Dropdown 的 inline 模式已經有這個缺口（`dropdown.component.ts:157-163`）。替 MznTranslate 加上 `appear` 會是公開 API 與行為的變更，所以需要 owner 決定。
- slider-5、pagination-3、tab-2 這組決定的背景：commit 94315083（'add small React props to tab, pagination, ...'）新增了 `change` / `changePageSize`，並聲明每個既有 output 繼續 emit、只標為 deprecated。現在移除那些 output 是推翻那次選擇，不是全新的決定。
- `tools/parity/api.ts:1208` 把 `model()` 當作 input，不計它隱含的 `xxxChange` output。任何用 `model()` 達到 0 diff 的計畫都依賴這個行為；目前 packages/ng/transition 以外沒有元件使用 `model()`。
- 分析中引用的跨家族數字已對照所有 report 核對：`@type` attr diff 在 7 個元件共 45 筆（upload-picture-card 22、calendar 8、time-panel 6、navigation 3、content-header 3、pagination 2、tag 1）；9 個元件缺 `output.change`；`value="[object Object]"` diff 出現在 pagination（2）與 cascader（11）。
- breadcrumb-2 會改變渲染出來的 attribute（自動產生的 `id="<name>"` 消失）。驗證者把它當作明顯的 bug 修正而保留 decisionNeeded 為 false，但以該 id 為目標的 selector 或 anchor 看得出這個變化，交付修正時應列出。
- 什麼都沒有執行：沒有跑 Storybook、parity、測試或 build。關於修正後會浮現哪些 diff 的預測，來自閱讀已存的 snapshot 與原始碼；pagination-4 所提的 compodoc 表格也沒有實際渲染過。
