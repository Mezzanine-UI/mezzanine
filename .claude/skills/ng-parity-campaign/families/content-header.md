# content-header 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族只有一個元件：`content-header`，共 93 筆 diff。分成 5 個 cluster，93 筆全部有歸屬，沒有重複計算。

各 category 筆數：

| category           | 筆數 |
| ------------------ | ---- |
| ng-bug             | 85   |
| react-bug          | 3    |
| ng-missing-feature | 3    |
| story-mismatch     | 1    |
| ng-extra-api       | 1    |
| 合計               | 93   |

依 story 區分：Sub Size 82 筆（全部在 `//header[3]/span[1]/div[0]` 之下）、Main Size 7 筆（3 筆 `@type`、header[3] 的 2 筆 tag 與 1 筆 missing、header[4] 的 1 筆 tag）、`__api__` 4 筆。

5 個 cluster 中有 4 個需要 owner 決定（content-header-1、2、4、5），其中 content-header-5 是 breaking change。

## 總表

| ID               | 元件           | 標題                                                                                     | 筆數 | category           | breaking | 需要決定 | effort | 信心 | verdict   |
| ---------------- | -------------- | ---------------------------------------------------------------------------------------- | ---- | ------------------ | -------- | -------- | ------ | ---- | --------- |
| content-header-1 | content-header | `MznContentHeaderResponsive` 是包一層的元素；React 把 breakpoint class 直接放在 child 上 | 85   | ng-bug             | 否       | 是       | M      | high | corrected |
| content-header-2 | content-header | React 把 `type="button"` 漏到 back link 的 `<span>` 按鈕上                               | 3    | react-bug          | 否       | 是       | S      | high | corrected |
| content-header-3 | content-header | Angular MainSize 第 4 個 header 是一般按鈕，React story 是 Dropdown utility              | 1    | story-mismatch     | 否       | 否       | S      | high | confirmed |
| content-header-4 | content-header | Angular 沒有 `actions` / `filter` / `utilities` input（只有 content projection slot）    | 3    | ng-missing-feature | 否       | 是       | L      | high | corrected |
| content-header-5 | content-header | Angular 專屬的 `showBackButton` input 取代了 React 的「有傳 `onBackClick`」判斷          | 1    | ng-extra-api       | 是       | 是       | S      | high | confirmed |

## 各 cluster 詳述

### content-header-1 `MznContentHeaderResponsive` 是包一層的元素；React 把 breakpoint class 直接放在 child 上

**涵蓋的 diff**

- 筆數：85（Sub Size 82、Main Size 3）
- kinds：`style`、`attr`、`tag`、`extra`、`missing`
- stories：Sub Size、Main Size
- 範例路徑：
  - `Sub Size //header[3]/span[1]/div[0]@class` react: `mzn-content-header--above1080px mzn-input-container` / angular: `mzn-content-header--above1080px`
  - `Main Size //header[3]/span[1]/div[1]/button[0]` react: `button` / angular: `div`
  - `Main Size //header[3]/span[1]/span[2]/div[1]` react: `div.mzn-dropdown` / angular: missing

**根因**

React 的 `ContentHeaderResponsive` 用 `cloneElement` 把 breakpoint class 加到每個 child 上，不產生額外節點。Angular 的 `MznContentHeaderResponsive` 是 Component，無法和同樣是 Component 的 `MznInput` 共用同一個 host，所以 story 用一個 `<div>` 把 child 包起來。這多出一層 DOM：

- Sub Size header 3 的整個 filter 子樹都差一層被比對（82 筆）。
- Main Size header 3 出現 button 對 div 的 tag diff，以及沒有被攤平的 utilities wrapper（3 筆）。

**證據**

- `packages/react/src/ContentHeader/utils.tsx:268-283`（`cloneElement` child 並加上 `breakpointClass`）
- `packages/ng/content-header/content-header-responsive.component.ts:40-49`（`@Component`，template 為 `<ng-content />`）
- `packages/ng/content-header/index.ts:1-5`（只匯出 `MznContentHeader`；`MznContentHeaderResponsive` 不是 public）
- `packages/ng/input/input.component.ts:85`（host `'[style.display]': '"block"'` 是 inline style）
- `packages/core/src/content-header/_content-header-styles.scss:67-71`（media query 內的 `display: none`，沒有 `!important`）

**修法**

1. 把 `MznContentHeaderResponsive` 改成 `@Directive`（selector 與 host class 不變；檔名改為 `.directive.ts`）。
2. story 中把它直接放在 child 上（`button[mznButton]`、`div[mznInput][contentHeaderFilter]`）；移除 wrapper div 與 inline 的 `display: contents`。
3. 移除 `MznInput` host 的 inline `display:block`（需 owner 決定，見待決問題），breakpoint class 才能把它隱藏。
4. 修正 JSDoc 的 import 範例。在 owner 回答前，不新增 `index.ts` 的匯出。

**要改的檔案**

- `packages/ng/content-header/content-header-responsive.component.ts`
- `packages/ng/content-header/content-header.stories.ts`
- `packages/ng/content-header/content-header.component.spec.ts`
- `packages/ng/content-header/content-header.component.ts`
- `packages/ng/input/input.component.ts`

**對使用端的影響**

- 改成 directive 本身沒有影響：`MznContentHeaderResponsive` 沒有從 `@mezzanine-ui/ng/content-header` 匯出，目前沒有使用端能 import 它。
- 若移除 `MznInput` host 的 inline `display:block`：放在非 div host（span、custom element）上的 `mznInput` 會變成 inline；div host（文件記載的用法）外觀不變。
- breaking：否。

**驗證方式**

- Unit test：同時有 `mznInput` 與 `mznContentHeaderResponsive` 的 host 帶有兩個 class，且沒有 inline display；原本的 wrapper 測試仍通過。
- 重跑 parity：content-header Sub Size 0 diff；Main Size header[3] 的 tag/missing 消失；input 的 report 不變。
- 真實瀏覽器，viewport 寬度 1000px 與 600px：Sub Size header 3 的 filter 與 Main Size header 3 的按鈕 computed `display: none`，與 React 相同。harness 的 viewport 很寬，看不到這一點。

**共用根因（sharedRoot）**

`packages/ng/input/input.component.ts` host 的 inline `display:block`：任何放在 `mznInput` host 上、以 class 做的隱藏，都會被它蓋掉。

**驗證者的意見**

根因與 85 筆的數量成立（內層節點與 React 的差異只有 class 與 flex-item 的 display）。原分析有兩處錯誤：

- 該 class 沒有從 `index.ts` 匯出，所以關於使用端的說法不成立。
- `MznInput` 的 host 綁了 inline `display:block`，會勝過 breakpoint class。原先提的修法可以做到 0 diff，但 filter 仍然永遠不會隱藏。

**待決問題**

問題：要與 React 一致，breakpoint class（breakpoint 以下 `display: none`）必須放在 `[mznInput]` host 本身。`MznInput` 的 host 綁了 inline `display: block`（`input.component.ts:85`），會蓋掉該 class，所以即使 parity 為 0 diff，搜尋 filter 在窄螢幕上也永遠不會隱藏。要如何解決？

選項與後果：

1. 移除 `MznInput` host 的 inline display 綁定。
   - class 可以像 React 一樣隱藏 input。div host（文件記載的用法）外觀相同；非 div host（span、custom element）上的 `mznInput` 會變成 inline。共用元件改一行，另外需要在真實瀏覽器檢查 Input。
2. `MznInput` 不動；由 directive 自己隱藏 host（`matchMedia` 或 style 綁定）。
   - 不改 Input，但 breakpoint 會在 TypeScript 中重複一份，與 core SCSS 並存：多一套要維護、要保持同步的機制。
3. 在 `packages/core` 的 breakpoint class 加上 `!important`。
   - 任何 host 都有效，Angular 不需修改；但改到的是 React 與 Vue 也在用的 core CSS。
4. 保留 input 外層的 wrapper `<div>`，並記錄 deviation。
   - Sub Size 的 82 筆 diff 留著；以 `(content-header, Sub Size, style/attr/tag/extra/missing)` 為 key 的 row 會把該 story 中同類的其他 diff 全部隱藏。

建議：選項 1。breakpoint 維持只有 core 一個來源，而且 `<div>` host 預設就是 block，文件記載的用法不會改變。修完後要在真實瀏覽器驗證 Input。

### content-header-2 React 把 `type="button"` 漏到 back link 的 `<span>` 按鈕上

**涵蓋的 diff**

- 筆數：3
- kinds：`attr`
- stories：Main Size
- 範例路徑：
  - `Main Size //header[1]/span[0]/span[0]/a[0]/span[0]@type` react: `button` / angular: (none)
  - `Main Size //header[2]/span[0]/span[0]/a[0]/span[0]@type` react: `button` / angular: (none)
  - `Main Size //header[3]/span[0]/span[0]/a[0]/span[0]@type` react: `button` / angular: (none)

**根因**

child 是 `<a href>` 時，React 會注入 `<Button component="span" type="button">`；Button 把 rest props 展開到 span 上，所以 DOM 是 `<span type="button">`，而 `type` 在 span 上不是合法屬性。Angular 由使用端自己在投影的連結內寫 span；story 的 span 沒有 `type`，元件也只對 `button:not([type])` 補上 type。

**證據**

- `packages/react/src/ContentHeader/utils.tsx:302-316`（Button component span，帶 `type="button"`）
- `packages/react/src/Button/Button.tsx:147-149`（`{...rest}` 展開到 Component）
- `packages/ng/content-header/content-header.stories.ts:74,92,108`（`<span mznButton ...>` 沒有 type）
- `packages/ng/content-header/content-header.component.ts:198-204`（只對 `button:not([type])` 補 type）
- `packages/vue/content-header/content-header-utils.ts:305-313`（Vue 把 `type: 'button'` 複製到 span 上）

**修法**

由 owner 選擇。二擇一：

- 在 React（`utils.tsx:312`）與 Vue（`content-header-utils.ts:311`）把 span 版 back button 的 `type` 拿掉；或
- 在 Angular MainSize story 的三個 `<span mznButton>` 加上 `type="button"`。

**要改的檔案**

- `packages/react/src/ContentHeader/utils.tsx`
- `packages/vue/content-header/content-header-utils.ts`
- `packages/ng/content-header/content-header.stories.ts`

**對使用端的影響**

無（span 上的 `type` 屬性在任何瀏覽器都沒有作用）。breaking：否。

**驗證方式**

重跑 content-header 的 parity（Main Size 的 `@type` diff 消失）與 page-header 的 parity。採選項 1 時另外跑 `yarn parity:vue content-header`，以及 React/Vue 的 ContentHeader unit test。

**共用根因（sharedRoot）**

React 自己注入 chevron Button 的地方，Angular 投影的是使用端自己寫的 back link 內容（`packages/ng/content-header/content-header.component.ts:99`）。`packages/ng/page-header/page-header.stories.ts:46-49` 在 main size 手寫成 `<button>`：造成 page-header Default 的 1 筆 tag + 2 筆 style diff；該 story 對齊之後，還會再出現這裡的 `@type` diff。

**驗證者的意見**

證據與筆數（3）成立；React 與 Vue 都沒有 spec 斷言這個屬性。原分析漏掉的是：同一個落差（React 注入的 chevron，Angular 使用端要手寫）已經讓 page-header 的 story 走樣（用 button 而不是 span、38px 而不是 30px），而且該 story 改用 span 之後，`@type` diff 也會在那裡出現。

**待決問題**

問題：React 的 ContentHeader 自己注入 back link 的 chevron，並渲染成 `<span type="button">`（`type` 在 span 上不合法）。Angular 讓使用端在 `<a contentHeaderBackButton>` 內自己寫 chevron，所以 story 沒有這個屬性（3 筆 diff），page-header 的 story 也已經走樣成 `<button>`。要在哪裡修？

選項與後果：

1. 在 React 與 Vue 把 span 上的 `type` 拿掉。
   - 三個 port 都是合法 HTML，3 筆 diff 消失；`packages/react` 與 `packages/vue` 各改一行（沒有 spec 斷言它），另外要重跑 Vue parity。Angular 使用端仍然要手寫 chevron。
2. 在 Angular story 的 span 加上 `type="button"`。
   - 只改 story 就能讓 diff 消失（content-header，以及 span 對齊之後的 page-header）；但 story 會示範一個真實 Angular 使用端不會有的不合法屬性。
3. 讓 Angular 像 React 一樣，對投影的 back link 自己渲染 chevron。
   - `backButtonLabel` 對連結開始生效，story 也不會再走樣；但這是新的 public 抽象，已經在連結內寫 chevron 的使用端必須刪掉它（breaking）。`type` 的問題仍然要另外回答。
4. 記錄 deviation row `(content-header, Main Size, attr)`。
   - 不改程式，但這個 row 會隱藏 Main Size 的所有 attr diff。

建議：屬性的部分採選項 1。這個缺陷是 React 的，每個 port 改一行，使用者感覺不到。選項 3 另外當成一個獨立問題處理，因為 `backButtonLabel` 目前在 Angular 對連結沒有作用，而且 page-header 的 story 已經走樣。

### content-header-3 Angular MainSize 第 4 個 header 是一般按鈕，React story 是 Dropdown utility

**涵蓋的 diff**

- 筆數：1
- kinds：`tag`
- stories：Main Size
- 範例路徑：`Main Size //header[4]/span[1]/span[2]/div[2]` react: `div` / angular: `button`

**根因**

React 的第 4 個 ContentHeader 傳入的第三個 utility 是 Dropdown bundle（options 為「匯出報表」/「列印清單」，placement `bottom-end`），包住 DotHorizontal 按鈕，渲染成 `div.mzn-dropdown > button`。Angular story 投影的是一個只有 DotHorizontal icon 的 `<button mznButton>`。

**證據**

- `packages/react/src/ContentHeader/ContentHeader.stories.tsx:119-126`
- `packages/ng/content-header/content-header.stories.ts:142`
- `packages/react/src/ContentHeader/utils.tsx:151-178`（utilities 的 Dropdown 渲染）

**修法**

在 Angular MainSize story 中，把第 4 個 header 的 DotHorizontal 按鈕包進 `<div mznDropdown [anchor] [open] [options]="mainOptions4" placement="bottom-end">`，options 為「匯出報表」/「列印清單」，寫法與 header 1 到 3 相同。

**要改的檔案**

- `packages/ng/content-header/content-header.stories.ts`

**對使用端的影響**

無。breaking：否。

**驗證方式**

重跑 content-header 的 parity：`Main Size //header[4]/span[1]/span[2]/div[2]` 不再出現。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

兩邊的 story 檔逐行比對過：header 4 的第三個 utility 是唯一的內容不一致，這筆 diff 不是元件的問題。如果 owner 核可 content-header-4 的 bundle input，header 4 要改用那些 input 重寫，而不是用 slot。

### content-header-4 Angular 沒有 `actions` / `filter` / `utilities` input（只有 content projection slot）

**涵蓋的 diff**

- 筆數：3
- kinds：`input`
- stories：`__api__`
- 範例路徑：
  - `__api__ input.actions` react: present / angular: missing
  - `__api__ input.filter` react: present / angular: missing
  - `__api__ input.utilities` react: present / angular: missing

**根因**

React 接受設定 bundle：`actions: ButtonProps[]`、`filter: {variant,...}`、`utilities: (ButtonProps | DropdownProps)[]`，並由元件自己渲染（包 ButtonGroup、強制 size/variant/type、依 variant 排序）。Angular 只提供 slot：`[contentHeaderFilter]`、`[contentHeaderActions]`、`[contentHeaderUtilities]`。這些 prop 是 bundle，不是 ReactNode，所以 content projection 的例外不適用。

**證據**

- `packages/react/src/ContentHeader/ContentHeader.tsx:54,82-90,101-106`（prop 宣告）
- `packages/ng/content-header/content-header.component.ts:181-187,219-254`（只有 slot，沒有這些 input）
- `packages/ng/empty/typings.ts:13-22`（button bundle input 的先例）
- `DEVIATIONS.md:21`（已核可的先例：accordion actions 用 ng-content）
- `packages/react/COMPONENTS.md:277-283`（ContentHeader 列為 internal，只能用 sub-path import）

**修法**

新增 `actions`、`filter`、`utilities` 三個 input，使用 Angular 的 bundle 型別；有設定時優先於對應的 slot，與 React 相同。在元件內渲染：

- actions 外包 ButtonGroup，排序為 destructive-secondary、base-secondary、base-primary。
- size 強制為 header 的 size。
- utilities 強制為 icon-only 的 base-secondary。
- `type="button"`。

不做的話，就需要一筆 owner 核可的 deviation row。

**要改的檔案**

- `packages/ng/content-header/content-header.component.ts`
- `packages/ng/content-header/content-header.stories.ts`
- `packages/ng/content-header/content-header.component.spec.ts`
- `packages/ng/content-header/index.ts`

**對使用端的影響**

純新增：三個新的 optional input 與匯出的 bundle 型別；既有的 slot 用法不變。breaking：否。

**驗證方式**

- 每個 input 的 unit test：渲染、優先於 slot、排序、強制的 size/variant/type。
- 重跑 parity：不再有 `input.actions` / `input.filter` / `input.utilities`。
- Angular story 的 header 4 改用這些 input 重寫後，DOM diff 仍為 0。

**共用根因（sharedRoot）**

一個共用的 Angular button-config bundle 型別（先例：`packages/ng/empty/typings.ts` 的 `EmptyActionConfig`）也可以用在 page-footer 與 result-state 的 `input.actions`。

**驗證者的意見**

diff、筆數與 category 成立。但原本的待決問題少了 owner 需要知道的事實：

- 有一個已核可、答案相反的先例（accordion actions 用 ng-content）。
- React 把 ContentHeader 列為 internal、只能用 sub-path import 的元件。
- 選項 3 的 row 與選項 2 用的是同一個涵蓋整類的 key，所以在 harness 上沒有任何好處。

**待決問題**

問題：React 的 ContentHeader（在 `packages/react/COMPONENTS.md` 中列為 internal、只能用 sub-path import 的元件，用在 PageHeader 與 Section 內部）以設定物件 prop 接收 `actions`、`filter`、`utilities`；Angular 只有對應的 projection slot（3 筆 API diff）。Angular 要不要加上這三個 bundle input？

選項與後果：

1. 三個 input 都實作。
   - 3 筆 diff 消失，Angular 得到 React 的 ButtonGroup、size/variant 強制與排序。工作量超過一天。bundle 型別只能是子集：template 無法把 bundle 展開到 `MznInput` / `MznSelect` / `MznToggle` / `MznCheckbox` 上；utility Dropdown 的 `children: <Button>` 沒有 bundle 形式；callback 會變成函式欄位。
2. 只保留 slot，記錄 deviation row `(content-header, __api__, input)`。
   - 不寫程式。有已核可的先例：accordion actions 用 ng-content。這個 row 會隱藏 content-header 的所有 input diff，所以必須先修掉 `showBackButton`（content-header-5）；Angular 使用者繼續手寫 ButtonGroup、size 與 variant。
3. 實作 `actions` 與 `utilities`，`filter` 記 deviation。
   - 工作量約一半，但 `filter` 的 row 與選項 2 是同一個 key，一樣會隱藏所有 input diff，所以對 harness 而言等同選項 2。

建議：如果 ContentHeader 在 Angular 是要讓人直接使用的，採選項 1：bundle 以 bundle 鏡像，Empty 已經這樣做；同時設計一個 button-config 型別，讓 page-footer 與 result-state 也能用。如果它和 React 一樣是 internal，選項 2 比較省。

### content-header-5 Angular 專屬的 `showBackButton` input 取代了 React 的「有傳 `onBackClick`」判斷

**涵蓋的 diff**

- 筆數：1
- kinds：`input`
- stories：`__api__`
- 範例路徑：`__api__ input.showBackButton` react: missing / angular: present

**根因**

React 在有傳 `onBackClick` 時渲染內建的 back button。Angular 用 signal 的 `output()` API 宣告 `backClick`，這個 API 無法得知是否有被綁定，所以另外發明了 `showBackButton` input 來開啟按鈕。

**證據**

- `packages/react/src/ContentHeader/ContentHeader.tsx:190-202`（`onBackClick ? <Button .../> : backButton`）
- `packages/ng/content-header/content-header.component.ts:86,219,237`（`@if showBackButton()`；`backClick = output()`；`showBackButton = input(false)`）
- `packages/ng/description/description-content.component.ts:72,103-109`（先例：`@Output` EventEmitter + `.observed` 偵測是否綁了 handler）
- `packages/ng/content-header/content-header.stories.ts:131-132`
- `packages/ng/content-header/content-header.component.spec.ts:46,60`

**修法**

把 `backClick` 宣告為 `@Output() EventEmitter<void>`，在 `backClick.observed` 時渲染內建按鈕（size main），移除 `showBackButton` 以及它的 host attr reset；同步更新 story 與 spec。這會移除一個 public input，需要 owner 核可。

**要改的檔案**

- `packages/ng/content-header/content-header.component.ts`
- `packages/ng/content-header/content-header.stories.ts`
- `packages/ng/content-header/content-header.component.spec.ts`

**對使用端的影響**

breaking：是。綁了 `[showBackButton]` 的 template 會無法編譯，必須刪掉該綁定；只綁 `(backClick)`、沒有 `showBackButton` 的 header 會開始顯示 back button。

**驗證方式**

- Unit test：綁了 `(backClick)` 時渲染按鈕，否則不渲染；點擊只 emit 一次；size sub 不渲染。
- 重跑 parity：不再有 `input.showBackButton`；Main Size header 4 的 back button 不變。

**共用根因（sharedRoot）**

無。

**驗證者的意見**

引用的行號全部成立；`api.ts:1202-1206` 認得 `@Output`，所以不會產生新的 output diff。元件自己的 JSDoc（39-40 行、215-218 行）已經承諾綁了 `(backClick)` 就會出現按鈕。ng 目前發布為 `1.0.0-rc.32`，所以標為 breaking 是誠實的。在同一次修改中一併修掉永遠渲染的 back-button span（見「報告看不到的差異」的驗證者 notes）。

**待決問題**

問題：Angular 的 ContentHeader 除了 `(backClick)` 之外，還需要 `[showBackButton]="true"` 才會顯示內建的 back button；React 只要有傳 `onBackClick` 就顯示。要不要移除 `showBackButton`，改成只要綁了 `(backClick)` 就顯示按鈕？

選項與後果：

1. 移除 `showBackButton`，用 `EventEmitter.observed` 偵測 output 是否被綁定。
   - diff 消失，用法與 React 一致；綁了 `showBackButton` 的 template 會壞（編譯錯誤），只綁 `(backClick)` 的 header 會開始顯示按鈕。
2. 保留 `showBackButton` 作為 deprecated alias，同時在綁了 `(backClick)` 時也顯示按鈕。
   - 現在不會壞任何東西；但 API diff 會留到之後的 major 移除 alias 為止，期間需要一筆暫時的 deviation row，否則就一直是紅的。
3. 維持現有 API，記錄 deviation row `(content-header, __api__, input)`。
   - 不改程式；這個 row 也會隱藏 content-header 的其他所有 input diff。

建議：選項 1。repo 已經用 `.observed` 這個做法處理完全相同的需求，而且這個 port 還在 pre-release，現在移除這個自己發明的 input，比一直帶著它便宜。

## 未涵蓋的 diff

無。

accounting：content-header 實際 93 筆、已歸屬 93 筆，沒有落差。驗證者從 `tools/parity/.out/content-header/diffs.json` 重新計算：93 = Sub Size 82 + Main Size 7 + `__api__` 4；五個 cluster 以 85 + 3 + 1 + 3 + 1 涵蓋，沒有重複計算，也沒有剩餘。

## 報告看不到的差異

### 分析的 observations

1. Angular 永遠渲染 `<span class="mzn-content-header__utilities">`（`content-header.component.ts:184-186`）；React 只在有 utilities 時渲染（`ContentHeader.tsx:239-243`）。沒有 utilities 的 header 在 Angular 會多一個空的 flex item，以及多一段 action 區的 gap。原分析說沒有 story 涵蓋這個情況；驗證者指出這個說法在本報告之外不成立（見下方 notes 第 2 點）。
2. Angular 在 size main 時永遠渲染 `<span class="mzn-content-header__back-button">`（`content-header.component.ts:84-101`）；React 只在有 back button 時渲染（`ContentHeader.tsx:212-214`）。沒有 back button 的 main header 會多一個空 span 與 title 區的 gap。原分析同樣說沒有 story 涵蓋；同樣見下方 notes 第 2 點。
3. 投影的內容得不到 React 的任何自動處理：size 強制為 header 的 size（`utils.tsx:46-50,68`）、utilities 強制為 icon-only 的 base-secondary（`utils.tsx:121-128`）、actions 依 variant 排序並丟掉不允許的 variant（`utils.tsx:393-423`）、actions 外包 ButtonGroup（`ContentHeader.tsx:236-238`）。Angular 使用端必須自己寫 `mznButtonGroup`、size 與 variant（`content-header.stories.ts:171-178`）。
4. `backButtonLabel` 在 Angular 對投影的 back link 沒有作用：React 把帶有 `aria-label={backButtonLabel}` 的 chevron 按鈕注入 `<a>`（`utils.tsx:302-316`），Angular 投影的是使用端自己的內容（`content-header.component.ts:99`），story 則寫死 `aria-label="Back"`（`content-header.stories.ts:74`）。
5. Angular 的 Sub Size story 在 responsive wrapper 上放了 `style="display: contents"`（`content-header.stories.ts:205`）。這個 inline style 會蓋掉 breakpoint class 的 `display: none`（`packages/core/src/content-header/_content-header-styles.scss:67-71`），所以在 Angular story 中該 filter 在 1080px 以下永遠不會隱藏。harness 的 viewport 比較寬，所以沒有被報出來。content-header-1 的修法會把它移除。
6. 在 Angular 的 responsive wrapper 內，被包住的按鈕 computed `display: inline-flex`，wrapper 則是 block 的 flex item（`main-size.ng.json` header 3）；React 的按鈕本身就是 flex item。harness 遇到 tag 不一致就停止往下比，所以這些 style 差異沒有列出；它們會隨 content-header-1 一起消失。
7. Vue 鏡像了 React 在 back link span 上的 `type="button"`（`packages/vue/content-header/content-header-utils.ts:305-313`），所以 content-header-2 若在 React 端修，Vue 也要一起修。
8. content-header API diff 的 deviation row 是以 `(content-header, __api__, input)` 為 key，所以一筆 row 會一次抑制全部四筆 input diff（`tools/parity/deviations.ts`，key = `component::story::kind`）。

### 驗證者的 notes

1. 筆數從 `tools/parity/.out/content-header/diffs.json` 重新計算：93 = Sub Size 82（全部在 `//header[3]/span[1]/div[0]` 之下）+ Main Size 7（3 筆 `@type`、header[3] 的 2 筆 tag + 1 筆 missing、header[4] 的 1 筆 tag）+ `__api__` 4。五個 cluster 以 85 + 3 + 1 + 3 + 1 涵蓋，沒有重複計算，也沒有剩餘。
2. 分析的 observations 1 與 2 說沒有 story 涵蓋永遠渲染的 span，這在本報告之外是錯的：`tools/parity/.out/section` 的 29 筆 diff 中有 23 筆（Section Vertical 12、Content Vertical 11）來自 `MznContentHeader` 在 size main 永遠渲染 `span.mzn-content-header__back-button`，以及永遠渲染 `span.mzn-content-header__utilities`（`packages/ng/content-header/content-header.component.ts:84-101` 與 `184-186`），而 React 只在有內容時渲染（`ContentHeader.tsx:212-214, 239-243`）。修正要做在 `content-header.component.ts`，改到的 template 區塊與 content-header-5 相同，所以要和本家族一起規劃。這是使用者看得到的 ng-bug（一個空的 flex item 加上多出來的 gap）。
3. 一個沒有掛在任何 diff 上、需要 owner 回答的問題：`MznContentHeaderResponsive` 沒有從 `packages/ng/content-header/index.ts` 匯出，但它的 JSDoc 示範從 `@mezzanine-ui/ng/content-header` import。Vue 有匯出（`packages/vue/content-header/index.ts`）；React 只能用 deep path 取得。匯出它會新增 public API，所以需要 owner 回答；不匯出的話，Angular 使用端無法做出 React 的 responsive header。
4. page-header Default 有 3 筆 diff（1 筆 tag、2 筆 style，位置 `//div[0]/header[0]/header[1]/span[0]/span[0]`），原因是 `packages/ng/page-header/page-header.stories.ts:46-49` 手寫的 back link（main size 的 `<button mznButton>`，而不是 React 的 sub size `<span>`）。對齊該 story 後會露出與 content-header-2 相同的 `@type` diff，所以 content-header-2 的決定也一併決定 page-header。
5. `MznInput` host 的 inline `display:block`（content-header-1）是讀程式碼得出的結論，不是在瀏覽器觀察到的：這次分析禁止啟動 Storybook。修正前後都必須在 viewport 小於 1080px 的真實瀏覽器確認。
6. 目前 Angular 的 Sub Size story 中，filter 在 1080px 以下也永遠不會隱藏，因為 wrapper 帶有 inline 的 `display: contents`（`packages/ng/content-header/content-header.stories.ts:205`）。分析有注意到這點，但單靠它提的修法，在 `mznInput` host 上仍然治不好。
7. 尚未檢查：Angular 在 runtime 是否如預期地把 directive 的 `[class]` 綁定與 `MznInput` 自己的 `[class]` host 綁定合併。這是標準的 Ivy 行為，但 content-header-1 提的 unit test 應該斷言 host 上兩個 class 都在。
