# layout-navigation 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族有兩個元件：`layout` 79 筆、`navigation` 28 筆，合計 107 筆 diff，分成 10 個 cluster。依 category 計：`ng-bug` 60 筆（5 個 cluster）、`story-mismatch` 45 筆（3 個 cluster）、`ng-extra-api` 2 筆（2 個 cluster）。沒有任何 cluster 屬於 `harness-artifact`、`platform-limit` 或 `react-bug`；每一筆 diff 都有 Angular 端或 story 端的修法。除非使用者選了「保留」類的選項，否則不需要新增 harness 規則，也不需要寫 `DEVIATIONS.md`。

10 個 cluster 中有 6 個需要使用者決定：navigation-1、navigation-2、navigation-4、navigation-5、layout-2、layout-5。

## 總表

| ID           | 元件       | 標題                                                                | 筆數 | category       | breaking | 需要決定 | effort | 信心 | verdict   |
| ------------ | ---------- | ------------------------------------------------------------------- | ---- | -------------- | -------- | -------- | ------ | ---- | --------- |
| navigation-1 | navigation | NavigationHeader 的 brand 區永遠是 `<span>`，從不是 `<button>`      | 15   | ng-bug         | 否       | 是       | M      | high | confirmed |
| navigation-2 | navigation | NavigationHeader 永遠渲染 children wrapper 與 has-children class    | 10   | ng-bug         | 否       | 是       | M      | high | corrected |
| navigation-3 | navigation | NavigationHeader 收合且有 logo 時 title 仍留在 DOM                  | 1    | ng-bug         | 否       | 否       | S      | high | corrected |
| navigation-4 | navigation | MznNavigation 宣告了沒有任何程式讀取的 `collapsedPlacement` input   | 1    | ng-extra-api   | 是       | 是       | S      | high | confirmed |
| navigation-5 | navigation | MznNavigation 有 Angular 專屬的資料驅動 `items` input               | 1    | ng-extra-api   | 是       | 是       | M      | high | corrected |
| layout-1     | layout     | Layout stories 把 nav title 當內容投影，而不是用 `title` input      | 40   | story-mismatch | 否       | 否       | S      | high | confirmed |
| layout-2     | layout     | 關閉的 side panel 仍保留有樣式的 host，佔住 240px                   | 28   | ng-bug         | 否       | 是       | S      | high | corrected |
| layout-3     | layout     | 兩個 Angular Layout story 多了帶邊框的 `:host` wrapper 樣式         | 4    | story-mismatch | 否       | 否       | S      | high | confirmed |
| layout-4     | layout     | Angular Playground story 少了 Layout.Main 的 `className="main-foo"` | 1    | story-mismatch | 否       | 否       | S      | high | confirmed |
| layout-5     | layout     | Side panel 缺 aria-label，且 `<aside>` 裡又包了一層 `<aside>`       | 6    | ng-bug         | 否       | 是       | S      | high | corrected |

建議的落地順序（來自驗證者）：

- navigation-1、navigation-2、navigation-3 改的是同一份 template（`packages/ng/navigation/navigation-header.component.ts`），應合併成一次變更。navigation-3 依賴 navigation-2 的 `hasChildren` signal。
- layout-1 必須和 navigation-2 一起落地，單做任何一邊都清不掉那 40 筆。
- layout-2 與 layout-5 改的是同一組 host binding。aria-label 只能在 open 時綁定，否則關閉的 host 會留下一個被比對的 attribute，無法再被當成空 scaffold 略過。
- layout-2 的 width diff 是 242px（240px 來自 layout-2，2px 來自 layout-3 的 story 邊框），要兩個一起修才會歸零。
- layout-2 與 navigation-2 之所以需要決定，只是因為修法會改變既有畫面；兩者都是單純的缺陷修正，建議也明確，可以合成一次確認向使用者提出。

## 各 cluster 詳述

### navigation-1 NavigationHeader 的 brand 區永遠是 `<span>`，從不是 `<button>`

**涵蓋的 diff**

- 筆數：15（navigation 15）。驗證者重算：nav0 6 筆、nav1 4 筆、nav2 5 筆。
- Stories：All
- Kinds：`tag`、`attr type`、`style text-align`
- 範例路徑：
  - `//nav[0]/header[0]/button[1] TAG` react: button / angular: span
  - `//nav[0]/header[0]/button[1]@type` react: button / angular: (none)
  - `//nav[0]/header[0]/button[1]/span[0]#text-align` react: center / angular: start

**根因**

React 依 callback 是否存在選擇 tag：`onBrandClick ? 'button' : 'span'`，並設定 `type=button`。Angular 寫死 `<span (click)="brandClick.emit()">`；`brandClick` 是 signal `output()`，無法得知自己是否被綁定。其中 9 筆 `text-align` diff 是 button 的 UA 樣式（center）被子元素繼承而來。All story 的三個 nav 都有綁 `brandClick`。

**證據**

- `packages/react/src/Navigation/NavigationHeader.tsx:48`
- `packages/react/src/Navigation/NavigationHeader.tsx:67-71`
- `packages/ng/navigation/navigation-header.component.ts:53`
- `packages/ng/navigation/navigation-header.component.ts:87`
- `packages/ng/description/description-content.component.ts:72,104-109`（既有的 EventEmitter + `.observed` 先例）

**修法**

把 `brandClick` 宣告成 `@Output() EventEmitter<void>`；`brandClick.observed` 為 true 時渲染 `<button type="button">`，否則渲染沒有 click handler 的 `<span>`。內層 markup 用一個 `ng-template` + `ngTemplateOutlet` 共用，因為 `ng-content` 不能在兩個分支中重複。

**要改的檔案**

- `packages/ng/navigation/navigation-header.component.ts`
- `packages/ng/navigation/navigation.component.spec.ts`

**對使用端的影響**

有綁 `(brandClick)` 的 header 會得到真正的 button：可用鍵盤聚焦、有 button role、文字置中，和 React 相同。`brandClick` 的宣告型別由 `OutputEmitterRef` 變成 `EventEmitter`；template 的綁定不受影響。非 breaking。

**驗證方式**

Unit test：有 `(brandClick)` 的 header 渲染 `button[type=button].mzn-navigation-header__content`，沒有時渲染 span。重跑 navigation 的 parity（All），並重跑其他 stories 確認沒有新 diff。

**共用根因**

`packages/ng/navigation/navigation-header.component.ts`

**驗證者的意見**

重算為 15 筆（nav0: 6、nav1: 4、nav2: 5）。原始碼與 description-content 的先例（72、106-109 行）成立；`output()` 沒有公開的方法能偵測 listener。計劃需注意：`.observed` 是在 render 時讀取的，所以首次 render 之後才用程式 subscribe，不會讓 span 變成 button。

**待決問題**

問題：NavigationHeader 在 React 中，有傳 `onBrandClick` 時 brand 區（logo + title）渲染成 `<button type="button">`，沒傳時是 `<span>`；Angular 永遠渲染可點擊的 `<span>`。Angular 要怎麼知道 `brandClick` 有被綁定？

選項與後果：

1. EventEmitter + `.observed`：`brandClick` 改成 decorator `@Output` EventEmitter（`DescriptionContent.clickIcon` 已是這個做法）；只有被綁定時才是 button。15 筆 diff 消失；output 的公開型別改變，template 照常運作。
2. 永遠渲染 `<button>`：型別不變，但沒有 handler 的 header 會得到一個可聚焦卻沒作用的 button，而且每個沒綁 `brandClick` 的 story 都會多出新的 tag / type / text-align diff。
3. 新增 boolean input（例如 `brandClickable`）：保留 `output()`，但多了一個 React 沒有的 Angular 專屬 input：新的 API diff，違反鏡像規則。
4. 保留 `<span>`，記錄 deviation：15 筆 diff 留著（被抑制）；Angular 的 brand click 仍無法用鍵盤操作。

建議：EventEmitter + `.observed`。它是唯一不用發明 API 就能達到 DOM parity 的選項，而且 repo 在 description-content 已經用了同一個 pattern。

### navigation-2 NavigationHeader 永遠渲染 children wrapper 與 has-children class

**涵蓋的 diff**

- 筆數：10（navigation 10）
- Stories：All
- Kinds：`attr class`、`style height`、`style display`、`style font-weight`、`style line-height`、`style width`、`missing`、`extra`
- 範例路徑：
  - `//nav[1]/header[0]@class` react: `mzn-navigation-header` / angular: `mzn-navigation-header mzn-navigation-header--has-children`
  - `//nav[1]/header[0]/button[1]/span[0]@class` react: `mzn-navigation-header__title` / angular: `mzn-navigation-header__children-wrapper`
  - `//nav[1]/header[0]/button[1]/span[1] EXTRA` angular: `span.mzn-navigation-header__title`

**根因**

React 只在有 children 時才加上 `--has-children` 與 `__children-wrapper` span。Angular 無條件設定 `[classes.hasChildren]: true`，並且永遠在 `ng-content` 外面渲染 wrapper。因此沒有 logo 的 header 會多出一個空的 28px 位置，title 的配對也晚一格（造成 class / display / font / size diff、missing text、extra span）。

**證據**

- `packages/react/src/Navigation/NavigationHeader.tsx:57`
- `packages/react/src/Navigation/NavigationHeader.tsx:72-74`
- `packages/ng/navigation/navigation-header.component.ts:54-56`
- `packages/ng/navigation/navigation-header.component.ts:101`
- `packages/ng/navigation/navigation.stories.ts:597-601`（nav 2 沒有 logo，與 React `Navigation.stories.tsx:434-436` 相同）

**修法**

新增 `hasChildren` signal（初始為 true），以及一個 `afterRenderEffect`：當 children wrapper 沒有子節點時把它設成 false（pattern 參考 `empty.component.ts:205-218`）。這個 signal 驅動 host class 與包住 wrapper 的 `@if`。不新增 input。放在 false `@if` 裡的 logo 仍會被算成有內容：把這個限制寫進文件，並用 spec 涵蓋。

**要改的檔案**

- `packages/ng/navigation/navigation-header.component.ts`
- `packages/ng/navigation/navigation.component.spec.ts`

**對使用端的影響**

沒有 logo 的 header 不再有空的 28px 位置（title 移到起始位置）。收合且沒有 logo 的 header 會在 brand 方塊中顯示 title 的第一個字，而不是空白。logo 放在目前為 false 的 `@if` 裡的 header 不變（仍被視為有內容）。非 breaking。

**驗證方式**

Unit tests：沒有內容的 header 沒有 has-children class 也沒有 wrapper；有內容時兩者都有。重跑 navigation 與 layout 的 parity；在真實瀏覽器檢查收合且沒有 logo 的 header。

**共用根因**

`packages/ng/navigation/navigation-header.component.ts`

**驗證者的意見**

根因、筆數（10）與證據成立。但修法會改變既有畫面（title 移進被拿掉的 28px 位置；收合且沒有 logo 的 header 開始顯示品牌色的首字），所以適用規則 2a，需要使用者決定。render 後偵測也留下一個缺口：放在 false `@if` 裡的 logo 會留下 comment anchor，仍被算成有內容，這點和 React 不同。

**待決問題**

問題：MznNavigationHeader 沒有投影 logo 時，React 不渲染 logo wrapper 也不加 has-children class，Angular 兩者都永遠渲染。修掉會改變既有畫面：title 會往左移進原本空著的 28px 位置；收合且沒有 logo 的 header 會開始在品牌色方塊中顯示 title 的第一個字，而不是空白。Angular 只能在首次 render 之後才知道是否有投影內容。要採用哪個做法？

選項與後果：

1. 像 MznEmpty 一樣在 render 後偵測：wrapper 沒有子節點時拿掉 wrapper 與 has-children class。navigation 的 10 筆 diff 消失，layout header 的 40 筆也隨 layout-1 一起消失。上述可見變化會到達使用端。放在 false `@if` 裡的 logo 仍算有內容（comment anchor），這種情況會保留空位，和 React 不同。
2. 新增 boolean input（例如 `hasLogo`）：結果確定，但這是 Angular 專屬 input：新的 API diff，違反鏡像規則，既有使用端也必須自己設定。
3. 維持現狀，記錄 deviation：50 筆 diff 留著（被抑制）；沒有 logo 的 header 繼續保留空位，收合且沒有 logo 的 header 繼續什麼都不顯示。

建議：render 後偵測。不新增 API 就能達到 parity，也沿用既有的 MznEmpty 先例。把「條件式 logo」的限制記錄在 pitfalls.md。

### navigation-3 NavigationHeader 收合且有 logo 時 title 仍留在 DOM

**涵蓋的 diff**

- 筆數：1（navigation 1）
- Stories：All
- Kinds：`extra`
- 範例路徑：
  - `//nav[2]/header[0]/button[1]/span[1] EXTRA` angular: `span.mzn-navigation-header__title`（width 0px，文字「企」）

**根因**

React 用 `<Fade in={!collapsed || !children}>` 包住 title；Fade 在 exit 後 unmount（Transition `keepMount=false`），所以收合且有 logo 的 header 沒有 title 節點。Angular 永遠渲染 `<span class=title>{{ displayTitle() }}</span>`，只是被 CSS 擠成寬度 0。

**證據**

- `packages/react/src/Navigation/NavigationHeader.tsx:76-80`
- `packages/react/src/Transition/Transition.tsx:128,173`
- `packages/ng/navigation/navigation-header.component.ts:57`
- `packages/ng/transition/fade.directive.ts:56-66,109`（host 保留節點；只改 opacity / visibility）
- `packages/ng/navigation/navigation-option.component.ts:164-169`（mounted signal 在 onExited 時清除）

**修法**

用 `@if (titleMounted())` 控制 title，並在它上面放 `mznFade`，`[in]="!isCollapsed() || !hasChildren()"`；該條件變成 true 時把 `titleMounted` 設為 true，在 `(onExited)` 時設為 false，做法同 `navigation-option.component.ts:164-169`。header 一開始就是收合且有 logo 時，title 必須從未掛載的狀態開始。需要 navigation-2 的 `hasChildren` signal。

**要改的檔案**

- `packages/ng/navigation/navigation-header.component.ts`
- `packages/ng/navigation/navigation.component.spec.ts`

**對使用端的影響**

無（該狀態下 title 本來就被裁成寬度 0）。非 breaking。

**驗證方式**

Unit tests：收合且有投影 logo 的 header，在首次 render 時沒有 `.mzn-navigation-header__title`，收合之後（onExited 觸發後）也沒有；展開後重新掛載。重跑 navigation 的 parity（All，第三個 nav）。

**共用根因**

`packages/ng/navigation/navigation-header.component.ts`

**驗證者的意見**

diff 與根因確認（1 筆 EXTRA，React 的 Fade 透過 unmountOnExit 卸載）。verdict 為 corrected，驗證者的修正是：只靠 `mznFade` 無法移除節點。`mznFade` 只在 host 上綁 opacity 與 visibility，從不移除 host（`keepMount` 只是一個 input），所以 title span 連同它的 class 仍會被回報為 EXTRA。實際移除節點的必須是上面修法中的 `@if (titleMounted())`，實作時不可省略。

### navigation-4 MznNavigation 宣告了沒有任何程式讀取的 `collapsedPlacement` input

**涵蓋的 diff**

- 筆數：1（navigation 1）
- Stories：`__api__`
- Kinds：`input`
- 範例路徑：
  - `input.collapsedPlacement` react: missing / angular: present

**根因**

`collapsedPlacement` 宣告在 MznNavigation 上，但從未被讀取：template 沒用、`MZN_NAVIGATION_ACTIVATED` provider 沒用、任何子元件也沒用。React 只有 NavigationUserMenu 有 `collapsedPlacement`，而 Angular 的 MznNavigationUserMenu 有自己可運作的 input。MznNavigation 上的這個是死的 API（也列在 Basic story 的 argTypes 中）。

**證據**

- `packages/ng/navigation/navigation.component.ts:286-288`（宣告，沒有其他讀取處）
- `packages/ng/navigation/navigation.component.ts:103-127`（context provider 沒有暴露它）
- `packages/react/src/Navigation/Navigation.tsx:46-83`（沒有這個 prop）
- `packages/react/src/Navigation/NavigationUserMenu.tsx:28,85`
- `packages/ng/navigation/navigation.stories.ts:65-73`

**修法**

移除這個 input、它的 `[attr.collapsedPlacement]` host 那一行，以及 Basic story 的 argTypes 項目。

**要改的檔案**

- `packages/ng/navigation/navigation.component.ts`
- `packages/ng/navigation/navigation.stories.ts`

**對使用端的影響**

Breaking。在 `<nav mznNavigation>` 上綁 `collapsedPlacement` 的 template 會無法編譯（attribute 形式則會被靜默忽略）。執行期行為不變，因為這個值從未被使用。

**驗證方式**

重跑 navigation 的 parity API；ng typecheck 與 navigation specs。

**共用根因**

無。

**驗證者的意見**

已驗證：`packages/ng/navigation` 中對 `collapsedPlacement` 的讀取只有宣告（286）、host attr null 那一行（138）與 story argTypes（65）；可運作的那個在 MznNavigationUserMenu（239、443）。自最初的 ng commit 起就存在。breaking 與需要決定的標示屬實。

**待決問題**

問題：MznNavigation 有一個公開 input `collapsedPlacement`，React 的 Navigation 沒有，Angular 也沒有任何程式讀取它（它什麼都不做）。要移除嗎？

選項與後果：

1. 現在移除（rc）：1 筆 API diff 消失；在 mznNavigation 上寫 `[collapsedPlacement]` 的 template 會編譯失敗，必須刪掉該綁定；release note 需要一行說明。
2. 標記 deprecated，1.0 時移除：現在不會 break；diff 留到移除為止，期間需要一筆暫時的 deviation。
3. 保留並記錄 deviation：一個沒有作用的 input 永久留在公開 API 中。

建議：現在移除。這個 input 沒有任何效果，所以沒有人能依賴它的行為，而且套件仍在 rc。

### navigation-5 MznNavigation 有 Angular 專屬的資料驅動 `items` input

**涵蓋的 diff**

- 筆數：1（navigation 1）
- Stories：`__api__`
- Kinds：`input`
- 範例路徑：
  - `input.items` react: missing / angular: present

**根因**

Angular 多了 `items: NavigationItemConfig[]`，用一份手寫的三層 `@for` template 取代 content projection。React 的 Navigation 只接受 children。config 型別定義在 `navigation.component.ts`，沒有從套件入口匯出（`index.ts:5-7`）。`items` 這條路徑無法表達 `triggerClick`、更深的巢狀、投影的 badge：這是 Angular 端自己發明的第二套、較弱的 API。

**證據**

- `packages/ng/navigation/navigation.component.ts:29-65`（config 型別，只有檔案層級的 export）
- `packages/ng/navigation/index.ts:5-14`（型別沒有 re-export）
- `packages/ng/navigation/navigation.component.ts:164-246,316`
- `packages/react/src/Navigation/Navigation.tsx:46-83`
- `packages/ng/navigation/navigation.component.spec.ts:293,558` 與 `navigation-anchor.spec.ts:75`

**修法**

若獲核可：刪除 `items`、它的 host attr 那一行、config 型別、`isCategoryConfig`、`@for` 分支、`items` 的 argTypes 項目，以及用到它的 specs，只留下 `<ng-content />`；拿掉 `index.ts:5-7` 的註解。否則在 `DEVIATIONS.md` 加一筆 `(navigation, __api__, input.items)`。

**要改的檔案**

- `packages/ng/navigation/navigation.component.ts`
- `packages/ng/navigation/index.ts`
- `packages/ng/navigation/navigation.component.spec.ts`
- `packages/ng/navigation/navigation-anchor.spec.ts`
- `packages/ng/navigation/navigation.stories.ts`
- `DEVIATIONS.md`（只有保留時才需要）

**對使用端的影響**

Breaking（若移除）。每個使用 `[items]` 的使用端都必須把選單改寫成投影的 `<li mznNavigationOption>` / `<li mznNavigationOptionCategory>` 內容。不會有型別 import 壞掉，因為 config 型別從未從 `@mezzanine-ui/ng/navigation` 匯出。若保留：沒有任何變化。

**驗證方式**

重跑 navigation 的 parity API；依決定移除或保留 items specs 之後跑 navigation specs。

**共用根因**

無。

**驗證者的意見**

API diff 與根因確認。原分析有一個細節錯誤，已修正：三個 config 型別只從 `navigation.component.ts` 匯出，不是從套件入口匯出（`index.ts:5-14` 讓它們維持內部；dist 的 d.ts export 清單只有元件）。所以沒有使用端能 import 它們，`index.ts` 只需要拿掉註解。

**待決問題**

問題：MznNavigation 提供 `[items]`（一個 config 陣列，替你渲染 options），React 沒有。規則說 Angular 不得自己發明抽象。要怎麼處理它？

選項與後果：

1. 在 rc 移除：0 筆 API diff；對使用 `[items]` 的人是 breaking（改寫成投影的 options）；約 80 行 template 與三個 export 的型別消失。
2. 現在標記 deprecated，1.0 時移除：使用端有遷移期；diff 留著，移除前需要一筆暫時的 deviation。
3. 保留，加一筆 deviation：不會 break；這第二套 API 必須跟著 NavigationOption 的每次變更同步（它現在已經缺 `triggerClick` 與超過 3 層的巢狀）。
4. 把 `items` 也移植到 React：靠擴充參考實作達到 parity；要改 React 與 Vue，是成本最高的選項。

建議：若沒有已知的使用端依賴它，在 rc 移除；若有，標記 deprecated 並加一筆有日期的 deviation。永久保留違反鏡像規則，也讓維護面加倍。

### layout-1 Layout stories 把 nav title 當內容投影，而不是用 `title` input

**涵蓋的 diff**

- 筆數：40（layout 40），每個 story 10 筆。
- Stories：Playground、With Dual Panels (Left + Right)、Narrow Viewport、Width Limits
- Kinds：`attr class`、`style height`、`style display`、`style font-weight`、`style line-height`、`style width`、`tag`、`extra`
- 範例路徑：
  - `//div[0]/nav[0]/header[0]@class` react: `mzn-navigation-header` / angular: `mzn-navigation-header mzn-navigation-header--has-children`
  - `//div[0]/nav[0]/header[0]/span[1]/span[0]/#text[0] TAG` react: #text / angular: span
  - `//div[0]/nav[0]/header[0]/span[1]/span[1] EXTRA` angular: 空的 `span.mzn-navigation-header__title`（0x0）

**根因**

React 的四個 Layout story 用 `<NavigationHeader title="Mezzanine" />`（沒有 children）。Angular 的 stories 寫成 `<header mznNavigationHeader><span title>Mezzanine</span></header>`：沒有 `title` input，文字被投影進 logo 的位置，所以 title span 是空的。這些 diff 只會和 navigation-2 一起消失，因為 header 仍強制加上 has-children 與 wrapper。

**證據**

- `packages/react/src/Layout/Layout.stories.tsx:33,92,167,230`
- `packages/ng/layout/layout.stories.ts:34-36,127-129,225-227,311-313`
- `packages/ng/navigation/navigation-header.component.ts:54-57,101`
- `packages/ng/navigation/navigation.component.ts:78-80`（JSDoc 範例有同樣的過時用法）

**修法**

把四個 story 改成 `<header mznNavigationHeader title="Mezzanine"></header>`，並修正 `navigation.component.ts` 的 JSDoc 範例。和 navigation-2 一起落地；單做任何一邊都清不掉這些 diff。

**要改的檔案**

- `packages/ng/layout/layout.stories.ts`
- `packages/ng/navigation/navigation.component.ts`（只改 JSDoc 範例）

**對使用端的影響**

無（只動 stories 與一個文件範例）。非 breaking。

**驗證方式**

navigation-2 之後重跑 layout 的 parity：header diff 由 40 降到 0。

**共用根因**

`packages/ng/navigation/navigation-header.component.ts`（navigation-2）

**驗證者的意見**

逐行比對了兩邊的 story 檔：React 四個 story 都用 `title="Mezzanine"` 且沒有 children（33、92、167、230）；Angular 投影 `<span title>Mezzanine</span>` 且沒有 `title` input（34-36、127-129、225-227、311-313）。10 筆 x 4 = 40。如分析所述需要 navigation-2；單做任何一邊都清不掉。

### layout-2 關閉的 side panel 仍保留有樣式的 host，佔住 240px

**涵蓋的 diff**

- 筆數：28（layout 28）。驗證者重算：11 + 17 = 28。
- Stories：Playground、With Dual Panels (Left + Right)
- Kinds：`extra`、`style width`、`style overflow-x`、`style pointer-events`、`style opacity`、`attr class`
- 範例路徑：
  - `//div[1]/aside[1] EXTRA` angular: `aside.mzn-layout__side-panel.mzn-layout__side-panel--right`（240px x 768px）
  - `//div[1]/div[0]#width` react: 1008px / angular: 766px
  - `//div[1]/div[1]/div[0]/div[0]#overflow-x` react: hidden / angular: scroll

**根因**

React 在 `open` 為 false 時回傳 null。Angular 的 `@if (open())` 只移除內層 markup；`<aside>` host 仍保有 `mzn-layout__side-panel`，其 core 樣式是 `flex-shrink: 0; min-inline-size: 240px` 加上背景。關閉的 right panel 是一條空白的 240px 欄，main 窄了 242px；在 Dual Panels 中 main 掉到 720px 以下，因此出現水平捲軸（scrollbar 的 class / opacity / pointer-events diff）。

**證據**

- `packages/react/src/Layout/LayoutRightPanel.tsx:170`
- `packages/react/src/Layout/LayoutLeftPanel.tsx:170`
- `packages/ng/layout/layout-right-panel.component.ts:51-52,62,169-171`
- `packages/ng/layout/layout-left-panel.component.ts:50-51,168`
- `packages/core/src/layout/_layout-styles.scss:44-51`

**修法**

兩個 panel 在關閉時：host class 綁成 null、`[style.display]` 綁成 `'none'`（aria-label 也維持只在 open 時才有）。沒有 attribute、面積為零的 host 會被既有的 `isEmptyScaffold` 規則略過（`tools/parity/normalize.ts:274-281`）；不需要改 harness。

**要改的檔案**

- `packages/ng/layout/layout-right-panel.component.ts`
- `packages/ng/layout/layout-left-panel.component.ts`
- `packages/ng/layout/layout.component.spec.ts`

**對使用端的影響**

關閉的 left / right panel 不再留下空白的 240px 欄；main 區拿回那段寬度，只因少了這段寬度而出現的水平捲軸也會消失。自己把 panel 藏起來的畫面（例如用 `@if`）沒有變化。非 breaking。

**驗證方式**

Unit test：關閉的 panel host 沒有 `mzn-layout__side-panel` class 且 display 為 none，打開後兩者都恢復。在真實瀏覽器量測：panel 關閉時 main 的寬度等於 content-wrapper 的寬度。和 layout-3 一起重跑 layout 的 parity（Playground、Dual Panels），因為 width diff 是本 cluster 的 240px 加上 story 邊框的 2px。

**共用根因**

無。

**驗證者的意見**

根因、筆數（11 + 17 = 28）與 `isEmptyScaffold` 的說法成立：`class=""` 與 `style` 不是被比對的 attribute，而且關閉時投影內容是 detached 的。原分析漏掉的是：每個有關閉 panel 的畫面，main 都會拿回 240px，這是可見的變化（規則 2a），所以需要使用者決定。另外 width diff 是 242px：還需要 layout-3 才會歸零。

**待決問題**

問題：關閉的 MznLayoutLeftPanel / MznLayoutRightPanel 在 Angular 仍佔住一條空白的 240px 欄，React 則什麼都不渲染。修法是把關閉的 host 元素藏起來（沒有 side-panel class、`display: none`），所以在既有畫面上，只要 panel 關閉，main 區就會變寬 240px。要套用嗎？

選項與後果：

1. 把關閉的 host 藏起來：28 筆 diff 消失，不用改 harness；既有畫面在 panel 關閉時拿回寬度。已經用 `@if` 包住 panel 的畫面沒有變化。
2. 維持現狀，記錄 deviation：28 筆 diff 留著（被抑制）；空白欄仍在，窄版面中多出來的水平捲軸也仍在。
3. 請使用端用 `@if` 包住 panel：元件不改；stories 也得照做才能清掉 diff，這等於對 harness 隱藏缺陷，並讓 `open` 只有一半有作用。

建議：把關閉的 host 藏起來。`open=false` 的意思就是什麼都不顯示，React 正是如此；目前的空白欄是缺陷，不是任何人能依賴的行為。

### layout-3 兩個 Angular Layout story 多了帶邊框的 `:host` wrapper 樣式

**涵蓋的 diff**

- 筆數：4（layout 4）
- Stories：Playground、With Dual Panels (Left + Right)
- Kinds：`style width`
- 範例路徑：
  - `/#width` react: 1248px / angular: 1246px
  - `//div[1]#width` react: 1008px / angular: 1006px

**根因**

Playground 與 Dual Panels 的 Angular story 元件宣告了 `:host { display: block; height: 600px; border: 1px solid …; overflow-x: auto }`。左右各 1px 的邊框讓 layout root 窄了 2px（1246 對 1248），content wrapper 也跟著窄。React 的 stories 直接渲染 Layout，沒有 wrapper；Narrow Viewport 與 Width Limits 的 story 元件沒有這種樣式，也沒有 width diff。

**證據**

- `packages/ng/layout/layout.stories.ts:80-90`
- `packages/ng/layout/layout.stories.ts:175-185`
- `packages/react/src/Layout/Layout.stories.tsx:25-26,84-85`
- `tools/parity/normalize.ts:372-386`（story-\* host 會被略過，但它的樣式仍然生效）

**修法**

刪除 `LayoutPlaygroundComponent` 與 `LayoutDualPanelsComponent` 的 `styles` 陣列。

**要改的檔案**

- `packages/ng/layout/layout.stories.ts`

**對使用端的影響**

無。非 breaking。

**驗證方式**

重跑 layout 的 parity：兩邊的 root 寬度都是 1248px。

**共用根因**

無。

**驗證者的意見**

已驗證：只有 `LayoutPlaygroundComponent`（80-90）與 `LayoutDualPanelsComponent`（175-185）宣告了 `:host` 邊框；4 筆 diff 正好是這兩個 story 的 root 與 content-wrapper 寬度。另外兩個 story 元件沒有 styles，也沒有這種 diff。只改 story，不需要決定。證據行號有小幅偏移：story wrapper 的略過邏輯實際在 `tools/parity/normalize.ts` 約 377-391 行（`isWrapper` 與 container 迴圈），說法本身正確。

### layout-4 Angular Playground story 少了 Layout.Main 的 `className="main-foo"`

**涵蓋的 diff**

- 筆數：1（layout 1）
- Stories：Playground
- Kinds：`attr class`
- 範例路徑：
  - `//div[1]/div[0]@class` react: `main-foo mzn-layout__main` / angular: `mzn-layout__main`

**根因**

React 的 Playground 傳 `className="main-foo"` 給 Layout.Main。Angular 的 story 渲染 `<div mznLayoutMain>` 時沒帶它，儘管 MznLayoutMain 有一個會併入 host class 的 `className` input。

**證據**

- `packages/react/src/Layout/Layout.stories.tsx:42`
- `packages/ng/layout/layout.stories.ts:52`
- `packages/ng/layout/layout-main.component.ts:56,81-83`

**修法**

在 Angular Playground story 的 `<div mznLayoutMain>` 加上 `className="main-foo"`。

**要改的檔案**

- `packages/ng/layout/layout.stories.ts`

**對使用端的影響**

無。非 breaking。

**驗證方式**

重跑 layout 的 parity（Playground）。

**共用根因**

無。

**驗證者的意見**

已驗證：React `Layout.stories.tsx:42` 傳 `className="main-foo"`；Angular `layout.stories.ts:52` 沒有；MznLayoutMain 有併入 host class 的 `className` input（`layout-main.component.ts:56, 81-83`）。harness 會排序 class token，所以順序不影響結果。

### layout-5 Side panel 缺 aria-label，且 `<aside>` 裡又包了一層 `<aside>`

**涵蓋的 diff**

- 筆數：6（layout 6）。驗證者重算：Dual Panels 2 筆、Width Limits 4 筆；3 筆 aria-label + 3 筆 tag。
- Stories：With Dual Panels (Left + Right)、Width Limits
- Kinds：`attr aria-label`、`tag`
- 範例路徑：
  - `//div[1]/aside[0]@aria-label` react: Left panel / angular: (none)
  - `//div[1]/aside[0]/div[0] TAG` react: div / angular: aside
  - `//div[1]/aside[2]@aria-label` react: Right panel / angular: (none)

**根因**

React 的 panel root 是 `<aside aria-label="Left panel" | "Right panel">`，內容 wrapper 是 `<div class=side-panel-content>`。Angular 的 host 沒有 aria-label，內容 wrapper 是第二個 `<aside>`，形成兩個巢狀、沒有名稱的 complementary landmark（開啟的 panel 上共 3 筆 aria-label + 3 筆 tag diff）。

**證據**

- `packages/react/src/Layout/LayoutLeftPanel.tsx:174,178`
- `packages/react/src/Layout/LayoutRightPanel.tsx:174,196`
- `packages/ng/layout/layout-left-panel.component.ts:49-59,62,71`
- `packages/ng/layout/layout-right-panel.component.ts:50-60,75,84`

**修法**

兩個 panel 的內層 `<aside>` 改成 `<div>`，並在 host 上綁 `[attr.aria-label]` 為 `'Left panel'` / `'Right panel'`，只在 open 時才綁（靜態 attribute 會讓關閉的 host 無法被略過，見 layout-2）。

**要改的檔案**

- `packages/ng/layout/layout-left-panel.component.ts`
- `packages/ng/layout/layout-right-panel.component.ts`
- `packages/ng/layout/layout.component.spec.ts`

**對使用端的影響**

螢幕閱讀器對每個 panel 會念出一個有名稱的 landmark，而不是兩個沒名稱的；名稱是 React 寫死的英文（'Left panel' / 'Right panel'），無法翻譯。以 tag 選取內層 `aside` 的 CSS 需要改用 `.mzn-layout__side-panel-content`。非 breaking。

**驗證方式**

對 host 的 aria-label 與內容 wrapper 的 tag 寫 unit test（spec 101-124 行是用 class 查 wrapper）；重跑 layout 的 parity（Dual Panels、Width Limits）。

**共用根因**

無。

**驗證者的意見**

根因與筆數確認（Dual Panels 2、Width Limits 4）。原分析漏掉規則 4：被複製的 label 是 React 寫死的英文字串；`LayoutLeftPanelProps` / `LayoutRightPanelProps` 不接受 label，也不接受 native props，所以無法翻譯。repo 已經用 `collapseToggleLabel` 為 NavigationHeader 修過同樣的問題。這是擁有者的決定，不能默默照抄。

**待決問題**

問題：React 的 Layout panel 帶有寫死的英文 aria-label（'Left panel' / 'Right panel'，旁邊還有已經被照抄的 'Resize left panel' / 'Resize right panel'），而且沒有 prop 可以翻譯。Angular 的 panel host 目前沒有 label。要原樣照抄 React 的英文 label，還是先讓它們可翻譯？

選項與後果：

1. 現在照抄英文 label：6 筆 diff 消失。Angular 應用的螢幕閱讀器使用者會開始聽到英文的 landmark 名稱；在之後加上 label props 以前，每個 port 都無法翻譯。
2. 先在 React、Vue、Angular 加上 label props：達到 parity 且 label 可翻譯（如同 `collapseToggleLabel` 對 NavigationHeader 的做法），但會改變 React 與 Vue 的 API，是較大的另一件工作。
3. 只修巢狀的 `<aside>`，不加 label：3 筆 tag diff 消失；3 筆 aria-label diff 需要一筆 deviation，panel 仍是沒有名稱的 landmark。

建議：現在照抄英文 label，因為 Angular 已經帶有 React 的英文 divider label；並把「可翻譯的 panel label」記為跨三個 port 的後續工作。

## 未涵蓋的 diff

無。

- `layout`：實際 79 筆，已歸戶 79 筆（40 + 28 + 4 + 1 + 6）。
- `navigation`：實際 28 筆，已歸戶 28 筆（15 + 10 + 1 + 1 + 1）。

驗證者從 `diffs.json` 重算過筆數：沒有重複計算，也沒有未涵蓋的 diff，因此沒有遺漏的 cluster。

## 報告看不到的差異

以下差異 parity 報告不會顯示，來自分析的 observations 與驗證者的 notes。

**API 比對範圍的限制**

- API diff 只比對主元件檔（`tools/parity/api.ts:1393-1460`：Layout 對 `layout.component.ts`、Navigation 對 `navigation.component.ts`）。子元件的 API 從未被檢查：
  - MznLayoutMain / LeftPanel / RightPanel 暴露 flat 的 `scrollbarDisabled`、`scrollbarMaxHeight`、`scrollbarMaxWidth`，React 則是 bundle prop `scrollbarProps`（其他 ScrollbarProps 無法設定；違反 flat / bundle 鏡像規則）。
  - MznNavigationOption 有 Angular 專屬的 `hasChildren`，用 `optionId` 對應 React 的 `id`，`triggerClick` emit 一個物件，React 則傳 `(path, currentKey, href)`。
  - MznNavigationHeader 的 `title` 是 optional，React 是必填。
- MznLayoutLeftPanel 與 MznLayoutRightPanel 沒有 `className` input，React 的 panel 有（`packages/react/src/Layout/LayoutLeftPanel.tsx:175`、`LayoutRightPanel.tsx:21,175`）；API diff 只讀 `layout.component.ts`。
- Angular 的 Narrow Viewport story 綁的是 flat 的 `[scrollbarMaxHeight]`（`packages/ng/layout/layout.stories.ts:245`），React 傳的是 `scrollbarProps={{ maxHeight }}`（`packages/react/src/Layout/Layout.stories.tsx:177`）。沒有 diff 只是因為 checkbox 預設關閉；這就是上面列出的 flat 對 bundle 落差。

**Navigation 缺少的行為**

- Angular Navigation 沒有依 pathname 自動 activate 的功能（React `Navigation.tsx:180-236` 搭配 `useCurrentPathname`）。Angular 的 All story 用 `['數據分析','銷售報表']` 預先設定 `activatedPath`（`packages/ng/navigation/navigation.stories.ts:907-913`）蓋住了這個落差，所以 parity 看不到。
- Angular Navigation 沒有收合狀態的 overflow menu（React `useVisibleItems` + `NavigationOverflowMenu`，`Navigation.tsx:238-254,303-307`）。沒有 story 渲染比 viewport 高的收合 nav，所以 harness 看不到。
- 因為 has-children 被強制開啟（navigation-2），收合且沒有 logo 的 Angular header 什麼都不顯示，React 則在品牌色方塊中顯示 title 的第一個字。沒有 story 涵蓋「收合 + 沒有 logo」。
- navigation-1 落地之前，Angular 的 brand 點擊目標是一個帶 click listener 的 span：不能聚焦，也不能用鍵盤操作。

**Layout 缺少或不同的行為**

- MznLayout 永遠渲染 navigation wrapper div（`packages/ng/layout/layout.component.ts:42-44`）；React 只在有 Navigation child 時才渲染（`Layout.tsx:63-67`）。沒有 navigation 的 layout 在 Angular 會多出一個空的 sticky 100dvh div；每個 story 都有 navigation，所以沒有 diff。
- Angular 的 side panel 在 mouseup 時多 emit 一次 `widthChange`（`layout-right-panel.component.ts:246-250`），而且每次 mousemove 都 emit、沒有 requestAnimationFrame；React 只從 rAF 節流過的 move handler emit（`LayoutRightPanel.tsx:141-156`）。
- Angular 的 panel 用 `document.querySelector('.mzn-layout__main')` 找 main 區（`layout-right-panel.component.ts:204-206`），也就是文件中的第一個；React 用自己所屬 Layout 的 LayoutContext `mainRef`。同一頁有兩個 layout 時，會對錯誤的 main 做 clamp。
- React 寫死英文 aria-label（'Left panel'、'Right panel'、'Resize left panel'、'Resize right panel'），沒有 prop 可翻譯，這點和 `NavigationHeader.collapseToggleLabel` 不同。layout-5 原樣照抄；React 是否該加 label props 是 diff 之外的擁有者決定。

**過時的用法**

- `packages/ng/navigation/navigation.component.spec.ts:21` 與 `navigation.component.ts:78-80` 的 JSDoc 範例仍在 header 內使用 `<span title>`，和 layout stories 是同樣的過時用法。

**其他驗證者備註**

- `items` 與 `collapsedPlacement` 兩個 MznNavigation input 都來自第一個 ng commit（a517948a），而 `@mezzanine-ui/ng` 目前是 1.0.0-rc.32；這和 navigation-4、navigation-5 的「在 rc 移除」選項有關。
- 驗證為唯讀審查：沒有改動 repository 中的任何檔案，也沒有啟動 Storybook、parity、測試或 build。
