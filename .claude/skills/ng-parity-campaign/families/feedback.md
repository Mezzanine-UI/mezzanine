# feedback 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族有 10 個元件、共 109 筆 diff：tooltip 19、overflow-tooltip 18、notification-center 20、message 10、alert-banner 18、inline-messages 3、result-state 1、empty 8、spin 4、progress 8。分成 21 個 cluster，全部 109 筆都有歸屬，沒有重複計算。

各 category 筆數：

| category           | 筆數 | cluster                                                                               |
| ------------------ | ---- | ------------------------------------------------------------------------------------- |
| ng-bug             | 31   | overflow-tooltip-1、overflow-tooltip-2、notification-center-1、alert-banner-1、spin-2 |
| story-mismatch     | 29   | alert-banner-2、empty-1、spin-1、progress-1                                           |
| ng-api-rename      | 19   | tooltip-1、notification-center-3                                                      |
| ng-extra-api       | 15   | message-2、notification-center-4、notification-center-5、inline-messages-1            |
| ng-missing-feature | 13   | tooltip-2、message-1、message-3、notification-center-2、result-state-1                |
| react-bug          | 2    | alert-banner-3                                                                        |

需要使用者決定的 cluster 有 10 個：tooltip-1、message-1、message-2、message-3、notification-center-3、notification-center-4、notification-center-5、alert-banner-3、inline-messages-1、spin-2。

決定之間的相依關係（驗證者整理）：

- message-1（service 自動掛載）決定 message-2、message-3、notification-center-3 的做法。
- tooltip-2 的欄位名稱跟著 tooltip-1 的命名決定走。
- spin-2（Backdrop 的 class / style 傳遞）只影響 notification-center-1 裡「報告看不到」的 overlay class 搬移，不影響 notification-center-1 已回報的 7 筆 diff。

## 總表

| ID                    | 元件                                               | 標題                                                                                                                   | 筆數 | category           | breaking | 需要決定 | effort | 信心   | verdict   |
| --------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---- | ------------------ | -------- | -------- | ------ | ------ | --------- |
| tooltip-1             | tooltip                                            | MznTooltip 的 input 帶前綴（mznTooltip / tooltipX），placement 是 flat input                                           | 16   | ng-api-rename      | 是       | 是       | M      | high   | corrected |
| tooltip-2             | tooltip                                            | MznTooltip 缺 anchor、container、placementChange                                                                       | 3    | ng-missing-feature | 否       | 否       | M      | high   | confirmed |
| overflow-tooltip-1    | overflow-tooltip                                   | MznPopper 用 top/left 定位，React Popper 用 transform: translate()                                                     | 11   | ng-bug             | 否       | 否       | S      | medium | confirmed |
| overflow-tooltip-2    | overflow-tooltip                                   | MznOverflowCounterTag 把 counter-tag class 放在外層 span 而不是 tag button                                             | 7    | ng-bug             | 否       | 否       | S      | high   | confirmed |
| notification-center-1 | notification-center                                | 關閉的 MznDrawer 在原地留下帶 mzn-drawer\_\_overlay / role=presentation 的宿主                                         | 7    | ng-bug             | 否       | 否       | M      | high   | corrected |
| message-1             | message、notification-center                       | Angular notifier 不會自己掛載 root，story 在原地手寫                                                                   | 3    | ng-missing-feature | 是       | 是       | L      | high   | confirmed |
| message-2             | message                                            | MznMessage 多出四個 Angular 專屬成員：message、messageKey、closed、keepMount                                           | 4    | ng-extra-api       | 是       | 是       | M      | high   | confirmed |
| message-3             | message                                            | MznMessage 缺 entering / exit / exiting / exited output，也從不執行離場動畫                                            | 4    | ng-missing-feature | 否       | 是       | M      | high   | corrected |
| notification-center-2 | notification-center                                | MznNotificationCenter 缺 cancelButtonProps / confirmButtonProps                                                        | 2    | ng-missing-feature | 否       | 否       | M      | high   | confirmed |
| notification-center-3 | notification-center                                | maxVisibleNotifications / viewAllButtonText / viewAll 放在 MznNotificationCenterContainer 而不是 MznNotificationCenter | 3    | ng-api-rename      | 否       | 是       | S      | high   | corrected |
| notification-center-4 | notification-center                                | showConfirmButton / showCancelButton 取代 React 的「有沒有傳 handler」判斷                                             | 2    | ng-extra-api       | 是       | 是       | M      | high   | confirmed |
| notification-center-5 | notification-center、alert-banner、inline-messages | React 命名的 output 旁邊還留著 deprecated 的過去式別名                                                                 | 7    | ng-extra-api       | 是       | 是       | S      | high   | confirmed |
| alert-banner-1        | alert-banner                                       | portal 化的 AlertBanner 留在原地的空 MznPortal 宿主是 flex item，多出一個 gap                                          | 3    | ng-bug             | 否       | 否       | S      | high   | confirmed |
| alert-banner-2        | alert-banner                                       | Angular 的 Interactive / With Actions story 用一般 flex div 而不是 vertical ButtonGroup                                | 12   | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| alert-banner-3        | alert-banner                                       | React AlertBannerData 的 duration / maxCount 在 Angular 沒有對應                                                       | 2    | react-bug          | 否       | 是       | M      | high   | corrected |
| inline-messages-1     | inline-messages                                    | role / aria-live 被宣告成 input，React 是當原生 div 屬性接收                                                           | 2    | ng-extra-api       | 是       | 是       | S      | medium | confirmed |
| result-state-1        | result-state                                       | MznResultState 沒有 `actions` input                                                                                    | 1    | ng-missing-feature | 否       | 否       | M      | high   | confirmed |
| empty-1               | empty                                              | Angular 的 Action Prop story 把 React 的 "ReactElement" 文案改寫成 "NgContent"                                         | 8    | story-mismatch     | 否       | 否       | S      | high   | corrected |
| spin-1                | spin                                               | Angular 的 Nested story 把 mznDescriptionContent 放在 div 上，React 渲染 span                                          | 1    | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| spin-2                | spin                                               | Spin 的 pointer-events: none 落在 MznBackdrop 宿主，不在 .mzn-backdrop 根節點                                          | 3    | ng-bug             | 否       | 是       | M      | high   | confirmed |
| progress-1            | progress                                           | Angular 的 Line story 用 `<span mznTypography>`，React 的 Typography 渲染 `<p>`                                        | 8    | story-mismatch     | 否       | 否       | S      | high   | confirmed |

## 各 cluster 詳述

### tooltip-1 MznTooltip 的 input 帶前綴（mznTooltip / tooltipX），placement 是 flat input

- 涵蓋的 diff：16 筆（tooltip 16），kind 為 input，story 為 `__api__`。
  - `__api__ input.arrow react: present / angular: missing`
  - `__api__ input.tooltipArrow react: missing / angular: present`
  - `__api__ input.options react: present vs input.tooltipPlacement angular: present`
- 根因：MznTooltip 是 attribute directive，input 命名都加了前綴：mznTooltip（React 的 title）、tooltipArrow、tooltipDisableInteractive、tooltipDisablePortal、tooltipMouseLeaveDelay、tooltipOffset（offsetMainAxis）、tooltipOpen，另外還有一個 flat 的 tooltipPlacement，而 React 只有 `options` bundle。harness 比對的是欄位名稱，所以 8 組各算一筆 missing 加一筆 extra。
- 證據：
  - `tools/parity/api.ts:1205-1212`（signalRe 擷取 class 欄位名稱，從不讀 input alias）
  - `packages/ng/navigation/navigation-anchor-outlet.directive.ts:47-49`（既有先例：欄位 `component` 用 alias 對到 directive selector）
  - `packages/ng/tooltip/tooltip.directive.ts:95-140`（八個帶前綴的欄位）
  - `packages/react/src/Tooltip/Tooltip.tsx:26-81,151-163`（props 與預設值：disablePortal true、mouseLeaveDelay 0.1 秒）
  - `packages/ng/slider/slider.component.ts:125-127`（repo 內的 template 綁定 tooltipOffset / tooltipPlacement）
- 修法：依使用者決定。若改名：欄位改為 arrow、disableInteractive、disablePortal、mouseLeaveDelay、offsetMainAxis、open；新增 `options` bundle（placement、middleware）取代 tooltipPlacement；宣告 `title = input<string>(undefined, { alias: 'mznTooltip' })`，template 仍寫 `[mznTooltip]`、不會寫入原生 title 屬性，也不留下任何 diff 或 deviation。預設值與單位（disablePortal、秒或毫秒）在同一次變更裡決定。
- 要改的檔案：
  - `packages/ng/tooltip/tooltip.directive.ts`
  - `packages/ng/tooltip/tooltip.directive.spec.ts`
  - `packages/ng/tooltip/tooltip.stories.ts`
  - `packages/ng/tooltip/tooltip.mdx`
  - `packages/ng/description/description-title.component.ts`
  - `packages/ng/description/description.component.ts`
  - `packages/ng/navigation/navigation-option.component.ts`
  - `packages/ng/navigation/navigation-user-menu.component.ts`
  - `packages/ng/slider/slider.component.ts`
- 對使用端的影響：所有綁定 tooltipArrow / tooltipOpen / tooltipPlacement / tooltipOffset / tooltipMouseLeaveDelay / tooltipDisablePortal / tooltipDisableInteractive 的 template 都要改名；若對齊預設值，mouseLeaveDelay 由毫秒變成秒，disablePortal 的預設值反轉。
- 驗證方式：重跑 tooltip 的 parity（`__api__` 降到核可後的剩餘數）；directive 單元測試涵蓋每個改名的 input、options.placement 路徑與選定的預設值。
- 共用根因：無。
- 驗證者的意見：筆數（8 組 = 16）與所有引用行號成立。原分析有誤之處：選項 A 不會留下 title / mznTooltip 這一組，因為 extractor 讀的是 class 欄位名稱而不是 alias，`title` 欄位加 alias `mznTooltip` 回報 0 筆。原本的選項少了「只用 alias」這條路。同名衝突風險比原先說的大：packages/ng 內有 21 個檔案宣告 `open`、18 個宣告 `options`。

#### 待決問題

MznTooltip 指令的 input 都帶 tooltip 前綴（mznTooltip、tooltipArrow、tooltipOpen、tooltipPlacement…），React 是 title、arrow、open、options…，共 16 個 API diff（2026-12-23 問過、尚未決定）。要怎麼處理？

- A. 改成 React 名稱（破壞性）。後果：欄位與綁定名稱改為 arrow / disableInteractive / disablePortal / mouseLeaveDelay / offsetMainAxis / open，新增 options bundle 取代 tooltipPlacement；標題用 title 欄位加 alias 'mznTooltip'，template 仍寫 [mznTooltip]、不會寫入原生 title 屬性。16 個 diff 全部消失，不需要 deviation。使用端所有 tooltipX 綁定要改名。無前綴名稱會同時綁到同一元素上其他同名 input：packages/ng 內有 21 個檔案宣告 open、18 個 options、8 個 anchor、7 個 disablePortal。另需決定是否對齊預設值：disablePortal（React true／Angular false）與 mouseLeaveDelay 單位（React 秒／Angular 毫秒）。
- B. 新增 React 名稱，舊名留作 deprecated 別名。後果：不破壞現有畫面；8 個 missing 消失，8 個 Angular-only diff 留到舊名移除為止，總數到不了 0。同名衝突風險與 A 相同。
- C. 維持前綴，寫入 DEVIATIONS.md。後果：不改程式；deviation 以 (元件, **api**, input) 整列抑制，tooltip 之後所有 input diff（含真正缺少的 anchor、container）都會被隱藏。
- D. 只把 class 欄位改成 React 名稱，template 綁定名稱用 alias 保留 tooltipX。後果：使用端零修改、沒有同名衝突，16 個 diff 消失。但 parity 只讀欄位名稱、看不到 alias，之後「公開綁定名稱與 React 不同」這件事不再被偵測，等同一筆沒有紀錄的 deviation，需要在 DEVIATIONS.md 補一列純文件說明。

建議：A，標題用 alias 保留 [mznTooltip]。架構規範要求 prop-for-prop 鏡像，ng 還在 1.0.0-rc.32，一次改完最乾淨。若判斷同名衝突風險不能接受，改選 D，並明確記錄這是刻意讓 harness 看不到的差異。

### tooltip-2 MznTooltip 缺 anchor、container、placementChange

- 涵蓋的 diff：3 筆（tooltip 3），kind 為 input、output，story 為 `__api__`。
  - `__api__ input.anchor react: present / angular: missing`
  - `__api__ input.container react: present / angular: missing`
  - `__api__ output.placementChange react: present / angular: missing`
- 根因：React Tooltip 繼承 PopperProps，所以接受 `anchor`（對另一個元素定位）、`container`（portal 目標）與 `onPlacementChange`。Angular directive 永遠以宿主元素為錨點，portal 時永遠 append 到 document.body，也不回報實際算出的 placement。
- 證據：
  - `packages/react/src/Popper/Popper.tsx:30-55`（container、anchor、onPlacementChange）
  - `packages/react/src/Tooltip/Tooltip.tsx:26-27,273`（extends PopperProps；`anchor={anchorProp || targetRef.current}`）
  - `packages/ng/tooltip/tooltip.directive.ts:377-381`（只 appendChild 到宿主或 document.body）
  - `packages/ng/tooltip/tooltip.directive.ts:400,457-461`（reference 永遠是 elRef；不發出算出的 placement）
- 修法：在 MznTooltip 加 `anchor`、`container` 兩個 input 與 `placementChange` output：有設 anchor 時用它當 floating-ui 的 reference，portal 時把 tooltip 元素 append 到 container，computePosition callback 算出的 placement 有變時發出事件。欄位名稱跟著 tooltip-1 的命名決定（若維持前綴名稱，這 3 筆 diff 會留著）。
- 要改的檔案：
  - `packages/ng/tooltip/tooltip.directive.ts`
  - `packages/ng/tooltip/tooltip.directive.spec.ts`
- 對使用端的影響：無（純新增）。
- 驗證方式：單元測試：tooltip 對外部 anchor 定位、掛載在指定 container 內、flip 時發出 placementChange；重跑 tooltip `__api__` 的 parity。
- 共用根因：無。
- 驗證者的意見：已確認 3 筆 diff（anchor、container、placementChange）；directive 永遠以宿主為 reference，並 append 到宿主或 document.body（`tooltip.directive.ts:377-381, 401, 457-461`）。只有 tooltip-1 最後採用無前綴欄位名稱時，這三個名稱才能消掉 diff。

### overflow-tooltip-1 MznPopper 用 top/left 定位，React Popper 用 transform: translate()

- 涵蓋的 diff：11 筆（overflow-tooltip 11），kind 為 style，stories：Dismissable Tags、Placement、Playground、Single Tag、States。
  - `Playground //div[1]#transform react: matrix(1, 0, 0, 1, 114, 34) / angular: none`
  - `Placement //div[4]#transform react: matrix(1, 0, 0, 1, 40, 266) / angular: none`
  - `States //div[2]#transform react: matrix(1, 0, 0, 1, 16, 198) / angular: none`
- 根因：React Popper 把 floating-ui 的 `floatingStyles`（top:0; left:0; transform: translate(x, y)）展開到 popper 元素上。Angular MznPopper 把算出的 x/y 綁到 `style.top.px` / `style.left.px`，沒有設 transform。`transform` 是被比對的 style key（top/left 不是），所以每個開啟的 OverflowTooltip popper 都不同。
- 證據：
  - `packages/react/src/Popper/Popper.tsx:104,193-195`（floatingStyles 展開到 style）
  - `packages/ng/popper/popper.component.ts:100-102`（`[style.top.px]` / `[style.left.px]`）
  - `packages/ng/overflow-tooltip/overflow-tooltip.component.ts:71-83`（popper 宿主是被比對的節點）
  - `tools/parity/normalize.ts:86`（'transform' 在 STYLE_KEYS 內）
- 修法：MznPopper 的 host binding 改設 top: 0、left: 0 與 `transform: translate(Xpx, Ypx)`（x/y 依 devicePixelRatio 取整，與 floating-ui 相同），不再用 top/left px。算出的 matrix 必須等於 React 的值；若不相等，剩下的差異是真正的位置偏移，要追查（offset／middleware 順序）。
- 要改的檔案：
  - `packages/ng/popper/popper.component.ts`
  - `packages/ng/popper/popper.component.spec.ts`
- 對使用端的影響：畫面上看不出差異；popper 元素多了 transform（與 React 相同），因此會成為 position: fixed 子孫的 containing block。
- 驗證方式：重跑 overflow-tooltip 與所有使用 mznPopper 的元件（breadcrumb、navigation、pickers、notification-center）的 parity；在真實瀏覽器確認開啟的 popper 在修改前後位於同一個像素位置。
- 共用根因：`packages/ng/popper/popper.component.ts`
- 驗證者的意見：已確認五個 story 共 11 筆 transform diff；popper 宿主綁 style.top/left.px（`popper.component.ts:100-102`），React 展開 floatingStyles。其他報告沒有這種 diff。修正後位置是否相等無法從 snapshot 檢查（top/left 沒有被擷取），所以信心定為 medium 是對的。MznTooltip 用同樣方式定位，但從未被 snapshot。

### overflow-tooltip-2 MznOverflowCounterTag 把 counter-tag class 放在外層 span 而不是 tag button

- 涵蓋的 diff：7 筆（overflow-tooltip 7），kind 為 tag，stories：Overflow Counter Tag Playground、Placement On Click。
  - `Overflow Counter Tag Playground //button[0] react: button / angular: span`
  - `Placement On Click //div[0]/div[1]/div[0]/button[1] react: button / angular: span`
- 根因：React 直接在 overflow-counter 的 Tag `<button>` 上加 `mzn-overflow-counter-tag`（以及 --disabled / --readonly）class。Angular 渲染 `<span mznOverflowCounterTag class="mzn-overflow-counter-tag">` > `<span #triggerEl>` > `<button mznTag>`。宿主 span 帶 class，harness 無法把它當透明 wrapper，於是拿它和 React 的 button 配對。
- 證據：
  - `packages/react/src/OverflowTooltip/OverflowCounterTag.tsx:75-95`（class 在 Tag button 上）
  - `packages/ng/overflow-tooltip/overflow-counter-tag.component.ts:46-66`（host `[class]` + 外層 span + button）
  - `packages/ng/overflow-tooltip/overflow-counter-tag.component.ts:142-147`（hostClasses）
  - `tools/parity/normalize.ts:352-357`（宿主只要有任何被比對的屬性就不算透明）
  - `packages/core/src/overflow-tooltip/_overflow-tooltip-styles.scss:33-37`（readonly cursor 規則預期 class 在 tag 元素上）
- 修法：把 counter-tag class 綁到內層 `<button mznTag>`（與 React 相同），移除宿主的 `[class]` 綁定，讓宿主 span 與 `#triggerEl` span 都沒有屬性、兩層都被攤平；或是拿掉內層 span，把 tooltip 錨定在 button 上。click-away 監聽保留在宿主。
- 要改的檔案：
  - `packages/ng/overflow-tooltip/overflow-counter-tag.component.ts`
  - `packages/ng/overflow-tooltip/overflow-tooltip.directive.spec.ts`
- 對使用端的影響：無（class 從外層 span 移到 button；read-only cursor 規則開始套用到 button，與 React 相同）。
- 驗證方式：重跑 overflow-tooltip 與 multiple-date-picker（使用 counter tag）的 parity；單元測試確認 button 帶 mzn-overflow-counter-tag 及其 modifier；瀏覽器檢查 read-only cursor。
- 共用根因：無。
- 驗證者的意見：在 `overflow-counter-tag-playground.ng.json` 確認：span.mzn-overflow-counter-tag > span > button.mzn-tag，對上 React 帶齊四個 class 的 button；1 + 6 筆 tag diff。class 移到 button 後，reachesThroughTransparent（`compare.ts:551-560`）會穿過兩層無屬性的 span，所以修法能讓兩棵樹配對。

### notification-center-1 關閉的 MznDrawer 在原地留下帶 mzn-drawer\_\_overlay / role=presentation 的宿主

- 涵蓋的 diff：7 筆（notification-center 7），kind 為 extra、style，stories：Add Method、Drawer Empty、Drawer Time Stamp、Drawer With Children、Drawer With Filter Options、Drawer With Notification List。
  - `Drawer Empty //div[1] angular only: <div> 1248x0 wrapping div.mzn-drawer__overlay[role=presentation]`
  - `Add Method //div[3] angular only: same closed drawer host`
  - `Add Method /#height react: 76px / angular: 92px`
- 根因：React Drawer 關閉時回傳 null。Angular 在原地保留 `<div mznNotificationCenterDrawer>` > `<div mznDrawer>` > `<div mznBackdrop class="mzn-drawer__overlay" role="presentation">`；class 與 role 位在 MznBackdrop 宿主上（不是 React 放的 portal 後 .mzn-backdrop 根節點），所以 empty-scaffold 規則無法丟掉它。它是 in-flow 的 flex item，在 Add Method 還多出一個 16px gap（76px vs 92px）。
- 證據：
  - `tools/parity/.out/notification-center/drawer-empty.ng.json`（MznNotificationCenterDrawer > MznDrawer > div.mzn-drawer\_\_overlay[role=presentation]，1248x0）
  - `tools/parity/.out/notification-center/add-method.ng.json`（root 高度 92px = 22 + 16 + 38 + 16；fixed 的 notification root 不在 flow 內）
  - `packages/ng/drawer/drawer.component.ts:132-141`
  - `packages/core/src/drawer/drawer.ts:19`（有宣告 overlay class；`_drawer-styles.scss` 沒有它的規則）
  - `packages/ng/alert-banner/alert-banner.component.ts:56-59`（先例：宿主 display: contents）
- 修法：在 MznDrawer 把 MznBackdrop 宿主上的 `[class]="overlayClass"` 與 `role="presentation"` 拿掉；關閉時整條鏈就沒有被比對的屬性，會被當成空 scaffold 丟掉。給 MznNotificationCenterDrawer、MznDrawer、MznBackdrop 宿主 `display: contents`，給 MznPortal 宿主 `display: none`，消除 Add Method 的 gap。把 mzn-drawer\_\_overlay 放到 portal 後的 .mzn-backdrop 根節點是另一個沒被回報的缺口，等 spin-2 的決定。
- 要改的檔案：
  - `packages/ng/drawer/drawer.component.ts`
  - `packages/ng/backdrop/backdrop.component.ts`
  - `packages/ng/portal/portal.component.ts`
  - `packages/ng/notification-center/notification-center-drawer.component.ts`
- 對使用端的影響：drawer 宿主不再於 flex/grid 父層佔一個零高度的位置（少一個多餘的 gap）。使用端直接加在 [mznDrawer]、[mznBackdrop]、[mznNotificationCenterDrawer] 宿主元素上的 box 樣式（尺寸、定位、margin）在宿主變成 display: contents 後不再生效；交付時要列出這一點。
- 驗證方式：重跑 notification-center、drawer、modal 的 parity；單元測試確認開啟的 drawer 的 .mzn-backdrop 根節點帶 mzn-drawer\_\_overlay；瀏覽器檢查開啟的 drawer。
- 共用根因：`packages/ng/drawer/drawer.component.ts`（與 drawer 報告的 `[TAG] / button vs #roots` diff 同一個原因）以及 `packages/ng/backdrop/backdrop.component.ts`。
- 驗證者的意見：根因與筆數（6 筆 extra + 1 筆 height）在 `drawer-empty.ng.json` 與 `add-method.ng.json` 確認。兩處修正：修法不需要 spin-2 的 passthrough（mzn-drawer\_\_overlay 在 core 沒有 CSS，role 已經在根節點上）；原本的 consumerImpact 低估了 display: contents 對使用端自行加樣式的宿主的影響。

### message-1 Angular notifier 不會自己掛載 root，story 在原地手寫

- 涵蓋的 diff：3 筆（message 2、notification-center 1），kind 為 extra，stories：Basic、Loading Update、Add Method。
  - `Basic //div[2] angular only: div.mzn-message__root (fixed, 1280x0)`
  - `Loading Update //div[2] angular only: div.mzn-message__root`
  - `Add Method //div[2] angular only: div.mzn-notification-center-root (fixed, 0x0)`
- 根因：React 的 createNotifier 在第一次 add() 時才建立 root div、append 到 document.body 並渲染進去；在那之前什麼都不存在。Angular 的 MznMessageService 只維護一份 signal 清單，NotificationCenter 完全沒有 service，所以每個 story（與每個使用端）都在原地渲染 `<div class="mzn-message__root">` 加 @for，或是宿主永遠帶 mzn-notification-center-root 的 `<div mznNotificationCenterContainer>`，即使清單是空的。
- 證據：
  - `packages/react/src/Notifier/createNotifier.tsx:87-99`（第一次 add 時建立並 append root）
  - `packages/react/src/Message/Message.tsx:245-256` 與 `packages/react/src/NotificationCenter/NotificationCenter.tsx:765-778`（setRoot class）
  - `packages/ng/message/message.service.ts:33-43`（service 只轉呼叫 notifier 清單）
  - `packages/ng/message/message.stories.ts:42-54,123-135`（story 渲染 root）
  - `packages/ng/notification-center/notification-center-container.component.ts:55-56` 與 `notification-center.stories.ts:115-119`（宿主 class 永遠存在）
- 修法：依使用者決定。建議做法：service 在第一次 add() 時自己把 root 掛到 document.body（createComponent + ApplicationRef.attachView），每個 service 一個 notifier 實例；新增 MznNotificationCenterService，鏡像 NotificationCenter.add / remove / destroy / config / severity 簡寫；story 移除手寫的 root。
- 要改的檔案：
  - `packages/ng/message/message.service.ts`
  - `packages/ng/message/message.stories.ts`
  - `packages/ng/notifier/notifier.service.ts`
  - `packages/ng/notification-center/`（新增 service）
  - `packages/ng/notification-center/notification-center.stories.ts`
  - `packages/ng/message/message.mdx`
- 對使用端的影響：service 自動掛載後，已經自己渲染 message root 的 app 會把每則訊息顯示兩次，直到刪掉那段 markup；NotificationCenter 多一個 imperative service。
- 驗證方式：service 單元測試（第一次 add 建立 root、destroy 時移除、每個 service 一份清單）；重跑 message 與 notification-center 的 parity；瀏覽器確認 template 內沒有容器時訊息仍會出現。
- 共用根因：`packages/ng/notifier/notifier.service.ts`
- 驗證者的意見：已確認：React 在第一次 add 建立 root（`createNotifier.tsx:87-99`、`Message.tsx:238-250`）；Angular story 手寫 div.mzn-message\_\_root（`message.stories.ts:42-54, 123-135`），容器宿主永遠帶 mzn-notification-center-root（`notification-center-container.component.ts:55-56`）。2 + 1 筆 extra。決定、breaking、effort 的標示都屬實。

#### 待決問題

React 呼叫 Message.success() 或 NotificationCenter.add() 時會自動在 document.body 建立容器並渲染。Angular 的 MznMessageService 只維護清單，使用端（與 story）必須自己在 template 放 `<div class="mzn-message__root">` 加 @for 才看得到訊息；NotificationCenter 完全沒有 service。要補上自動掛載嗎？

- A. Service 自動掛載（對齊 React）。後果：MznMessageService 首次 add 時在 body 建立 root 並動態建立 MznMessage；新增 MznNotificationCenterService（add / remove / destroy / config / success…）。story 移除手寫容器，3 個 diff 消失。已自行渲染 root 的畫面會重複顯示，需刪掉自己的那段（破壞性）；工作量超過一天。可一併讓 Message 與 AlertBanner 不再共用同一個 MznNotifierService 清單。
- B. 提供清單為空時不輸出任何東西的容器元件。後果：仿現有 `<mzn-alert-banner-container />`：新增 `<mzn-message-container />`，NotificationCenterContainer 沒有項目時不輸出 root class。非破壞性、約半天，diff 消失；但使用端仍須自己放容器，和 React 的零設定不同。
- C. 只改 story。後果：story 在清單為空時用 @if 不渲染 root。最便宜、diff 消失，但 Angular 沒有自動掛載的缺口原封不動。

建議：A。這是功能缺口而不只是 diff：service 的 JSDoc 範例只呼叫 message.success()，但單獨這樣呼叫在 Angular 不會顯示任何東西。ng 還在 rc，適合現在補齊；時程不允許時先做 B。

### message-2 MznMessage 多出四個 Angular 專屬成員：message、messageKey、closed、keepMount

- 涵蓋的 diff：4 筆（message 4），kind 為 input、output，story 為 `__api__`。
  - `__api__ input.message react: missing / angular: present`
  - `__api__ input.messageKey react: missing / angular: present`
  - `__api__ output.closed react: missing / angular: present`
- 根因：MznMessage 被設計成使用端從 notifier 清單渲染的一列：內容透過 `message` 字串 input 傳入（React 用 children），識別靠必填的 `messageKey` 加上 `reference`（React 只有 reference），計時器透過 `closed` 請外部移除（React 在離場動畫後自己移除；MessageData 省略 onClose），MznTranslate host directive 又把 `keepMount` 再匯出，React 的 MessageConfigProps 沒有 pick 它。
- 證據：
  - `packages/react/src/Message/Message.tsx:18-53`（MessageConfigProps 的 pick；`Omit<NotifierData,'onClose'>`；reference）
  - `packages/react/src/Message/Message.tsx:186-192`（onExited -> Message.remove(reference)）
  - `packages/ng/message/message.component.ts:43-53`（hostDirectives inputs：easing、keepMount）
  - `packages/ng/message/message.component.ts:127-138,158`（message、messageKey、reference、closed）
  - `packages/ng/message/message.component.ts:217-219`（計時器發出 closed）
- 修法：依使用者決定。建議做法：從 hostDirectives inputs 拿掉 keepMount；messageKey 併入 reference；計時結束時執行離場動畫，由 service 移除項目，`closed` 不再是公開 output；內容改用投影，或保留 `message` 作為唯一有紀錄的例外。
- 要改的檔案：
  - `packages/ng/message/message.component.ts`
  - `packages/ng/message/message.service.ts`
  - `packages/ng/message/message.stories.ts`
  - `packages/ng/message/message.component.spec.ts`
  - `DEVIATIONS.md`（僅在核可時）
- 對使用端的影響：自己渲染 MznMessage 的 template 失去 [messageKey]、(closed)、[keepMount]；若 service 自動掛載（message-1 選項 A），這些綁定本來就會從使用端程式消失。
- 驗證方式：重跑 message `__api__` 的 parity；單元測試涵蓋「計時 -> 離場 -> 移除」與以 reference 為準的暫停／恢復。
- 共用根因：無。
- 驗證者的意見：已確認四個 Angular 專屬成員（`message.component.ts:51, 127, 132, 158`）。這裡的 `closed` 不是 deprecated 別名（React 的 MessageData 省略 onClose），所以不放進 notification-center-5 是對的。`message` 改用內容投影屬於規範明列的 ReactNode 例外，所以選項 A 可以不靠 deviation 歸零。

#### 待決問題

MznMessage 有四個 React 沒有的公開 API：message（React 用 children）、messageKey（React 只有 reference）、closed（計時結束時通知外部移除；React 是元件自己在離場動畫後移除）、keepMount（從 MznTranslate 漏出來）。要怎麼收斂？

- A. 照 React 收斂。後果：移除 keepMount；messageKey 併入 reference；計時結束先播離場動畫、再由 service 內部移除，closed 不再是公開 output；message 改為內容投影，或保留為唯一例外並記 deviation。破壞性：自行用 @for 渲染 MznMessage 的畫面要改（若「自動掛載」選 A，這些綁定本來就會從使用端消失）。4 個 diff 消失或剩 message 1 個。
- B. 只移除 keepMount，其餘三個寫入 DEVIATIONS.md。後果：改動最小；1 個 diff 消失，另外 3 個靠 (message, **api**, input / output) 整列抑制，會連 message 其他 input / output diff 一起隱藏。
- C. 維持現狀。後果：4 個 diff 留著，message 到不了 0。

建議：A，並和「通知容器自動掛載」一起做：自動掛載後 MznMessage 由 service 建立，messageKey 與 closed 自然變成內部接線，不需要再是公開 API。

### message-3 MznMessage 缺 entering / exit / exiting / exited output，也從不執行離場動畫

- 涵蓋的 diff：4 筆（message 4），kind 為 output，story 為 `__api__`。
  - `__api__ output.entering react: present / angular: missing`
  - `__api__ output.exit react: present / angular: missing`
  - `__api__ output.exited react: present / angular: missing`
- 根因：React Message 從 TranslateProps pick 了 onEnter、onEntering、onEntered、onExit、onExiting、onExited 並轉發。MznMessage 只轉發 enter 與 entered；MznTranslate 沒有 onEntering / onExiting output，而且 MznMessage 從不把 translate.in 設成 false（計時器發出 `closed`，由使用端移除節點），所以沒有離場階段可以回報。
- 證據：
  - `packages/react/src/Message/Message.tsx:18-30`（pick 的 transition callback）
  - `packages/react/src/Message/Message.tsx:212-218`（`Translate in={open} onExited ... {...restTransitionProps}`）
  - `packages/ng/message/message.component.ts:91-95`（只轉發 onEnter / onEntered）
  - `packages/ng/transition/translate.directive.ts:122-137`（只有 onEnter、onEntered、onExit、onExited）
  - `packages/ng/message/message.component.ts:186,217-219`（in 只設一次 true；計時器發出 closed）
- 修法：在 MznTranslate（transition 家族）加 onEntering / onExiting；在 MznMessage 加 `entering`、`exit`、`exiting`、`exited` output 轉發 host directive；計時結束時把 translate.in 設成 false，讓離場動畫在移除前執行（移除的接線依 message-2）。
- 要改的檔案：
  - `packages/ng/message/message.component.ts`
  - `packages/ng/transition/translate.directive.ts`
  - `packages/ng/message/message.component.spec.ts`
- 對使用端的影響：新增四個 output。現有畫面會變：訊息先滑出才消失，不再瞬間消失；移除（今天的 `closed` 發出時間）晚一個離場動畫長度。
- 驗證方式：單元測試確認六個 output 依序觸發且帶宿主元素；重跑 message 與 transition `__api__` 的 parity。
- 共用根因：`packages/ng/transition/translate.directive.ts`
- 驗證者的意見：根因與筆數已確認（`translate.directive.ts:122-137` 沒有 entering/exiting；`message.component.ts:217-219` 發出 closed 而沒有離場）。decisionNeeded 必須是 true：修法會改變現有畫面顯示的內容（訊息有離場動畫，且晚一個離場長度才被移除），原分析自己也把這點列為對使用端的影響。

#### 待決問題

MznMessage 計時結束時目前直接發出 closed、由外部移除節點，沒有離場動畫；React 會先播離場動畫再移除。要補齊 entering、exit、exiting、exited 四個 output，就必須真的執行離場階段，現有畫面的訊息會從「瞬間消失」變成「滑出後才消失」，移除時間點晚一個動畫長度。要這樣改嗎？

- A. 補上離場動畫與四個 output（對齊 React）。後果：4 個 diff 消失；現有畫面的訊息多了離場動畫，移除時間延後一個動畫長度。MznTranslate 需新增 onEntering、onExiting。移除的接線方式跟「MznMessage 多出的四個 API」那一題一起定。
- B. 只補 entering，不做離場階段。後果：畫面行為不變；exit、exiting、exited 3 個 diff 留著，message 到不了 0。
- C. 宣告四個 output 但不執行離場動畫。後果：4 個 diff 消失、畫面不變，但 exit、exiting、exited 永遠不會觸發，是沒有作用的 API。

建議：A，並和通知容器自動掛載、MznMessage 多出的 API 兩題一起做：三者動的是同一段移除流程，分開改會重工。

### notification-center-2 MznNotificationCenter 缺 cancelButtonProps / confirmButtonProps

- 涵蓋的 diff：2 筆（notification-center 2），kind 為 input，story 為 `__api__`。
  - `__api__ input.cancelButtonProps react: present / angular: missing`
  - `__api__ input.confirmButtonProps react: present / angular: missing`
- 根因：React 把 `cancelButtonProps` / `confirmButtonProps`（ButtonProps）展開蓋在兩個 action button 的預設值上。Angular template 把兩個 `<button mznButton>` 的 variant 與 size 寫死，沒有 bundle input。
- 證據：
  - `packages/react/src/NotificationCenter/NotificationCenter.tsx:76,84`（prop 宣告）
  - `packages/react/src/NotificationCenter/NotificationCenter.tsx:621-633`（size/variant 預設值之後接 `{...cancelButtonProps}` / `{...confirmButtonProps}`）
  - `packages/ng/notification-center/notification-center.component.ts:130-144`（固定屬性，沒有 bundle）
  - `packages/ng/dropdown/dropdown-action.component.ts:21,154-157`（既有的 ButtonProps 子集 bundle 模式）
- 修法：新增 `cancelButtonProps` 與 `confirmButtonProps` 兩個 bundle input，型別為 ButtonProps 子集（variant、size、disabled、loading、icon、iconType），比照 DropdownActionButtonProps，綁到兩個 button 上，以 React 的預設值為 fallback（cancel：base-secondary/minor，confirm：minor）。
- 要改的檔案：
  - `packages/ng/notification-center/notification-center.component.ts`
  - `packages/ng/notification-center/notification-center.component.spec.ts`
  - `packages/ng/notification-center/notification.ts`
- 對使用端的影響：無（純新增）。
- 驗證方式：單元測試確認 bundle 的值會蓋過預設的 variant/size/disabled；重跑 notification-center `__api__` 的 parity。
- 共用根因：無。
- 驗證者的意見：已確認：React 在預設值之後展開兩個 bundle（`NotificationCenter.tsx:621-633`）；Angular template 把 variant 與 size 寫死（`notification-center.component.ts:130-144`）。交付時要註明：ButtonProps 子集沿用既有的 DropdownActionButtonProps / EmptyActionConfig 慣例，不是完整的 React 型別。

### notification-center-3 maxVisibleNotifications / viewAllButtonText / viewAll 放在 MznNotificationCenterContainer 而不是 MznNotificationCenter

- 涵蓋的 diff：3 筆（notification-center 3），kind 為 input、output，story 為 `__api__`。
  - `__api__ input.maxVisibleNotifications react: present / angular: missing`
  - `__api__ input.viewAllButtonText react: present / angular: missing`
  - `__api__ output.viewAll react: present / angular: missing`
- 根因：React 把這三個宣告在 NotificationData 上（容器讀第一筆通知的 props）。Angular 三個都有實作，但是放在 MznNotificationCenterContainer 的 input / output。harness 只從單一檔案 notification-center.component.ts 擷取 Angular API，所以算 missing。
- 證據：
  - `packages/react/src/NotificationCenter/NotificationCenter.tsx:47-63,98`（onViewAll、viewAllButtonText、maxVisibleNotifications）
  - `packages/react/src/NotificationCenter/NotificationCenter.tsx:275-302`（容器讀第一筆通知的 props）
  - `packages/ng/notification-center/notification-center-container.component.ts:93-107`（三個成員）
  - `tools/parity/api.ts:122-137`（每個元件只讀一個 Angular 檔案）
- 修法：依使用者決定。不靠 deviation 也能修：在 MznNotificationCenter 加 maxVisibleNotifications、viewAllButtonText 兩個 input 與 viewAll output，容器自己的值沒設時改用第一筆項目的值（項目可以 inject 父層容器）；容器現有 API 保留作為覆寫。
- 要改的檔案：
  - `packages/ng/notification-center/notification-center.component.ts`
  - `packages/ng/notification-center/notification-center-container.component.ts`
  - `packages/ng/notification-center/notification-center.component.spec.ts`
- 對使用端的影響：以加法方式做則無影響（容器的 input 與 output 照常運作）；同一個設定會有兩個入口。
- 驗證方式：依選定的做法修改後，重跑 notification-center `__api__` 的 parity。
- 共用根因：無。
- 驗證者的意見：事實已確認（`container.component.ts:93-107`；locateAngularFile 只回傳一個檔案）。原分析把選項 A 說成會重複或破壞；它其實可以是純加法。原本的建議（整列 deviation）違反使用者「還有非破壞性修法時，deviation 是最後手段」的規則，而且這題的選擇取決於 message-1。

#### 待決問題

React 把 maxVisibleNotifications、viewAllButtonText、onViewAll 放在每筆通知的資料上（容器讀第一筆的值）；Angular 把這三個放在 MznNotificationCenterContainer，功能已存在，但 parity 只讀 notification-center.component.ts，所以算 3 個 missing。要怎麼處理？

- A. 在 MznNotificationCenter 補上這三個（加法、不破壞）。後果：容器保留現有 input / output 作為覆寫，未設定時改讀第一筆通知的值。3 個 diff 消失、不需要 deviation；代價是同一個設定有兩個入口，單筆通知元件多三個自己不使用的 API。
- B. 維持在容器，寫入 DEVIATIONS.md。後果：不改 API；但 deviation 以 (元件, **api**, input) 與 (元件, **api**, output) 整列抑制，notification-center 其他 input / output diff 也會被隱藏，必須排在其他 API diff 都修完之後。
- C. 擴充 harness，把同資料夾的容器元件 API 併入比對。後果：新增一條 harness 規則；所有多檔元件的 API diff 數字都會變動，可能多出目前看不到的 diff（例如容器的 viewAllClicked、drawer 的 closed）。

建議：和「通知容器自動掛載」一起決定。若選自動掛載，容器變成 service 的內部接線，這三個設定自然跟著每筆通知資料走，選 A；即使不做自動掛載，A 也是唯一不靠抑制就能歸零的做法。

### notification-center-4 showConfirmButton / showCancelButton 取代 React 的「有沒有傳 handler」判斷

- 涵蓋的 diff：2 筆（notification-center 2），kind 為 input，story 為 `__api__`。
  - `__api__ input.showCancelButton react: missing / angular: present`
  - `__api__ input.showConfirmButton react: missing / angular: present`
- 根因：React 在有傳 `onConfirm` 時顯示確認鈕，有傳 `onCancel || onClose` 時顯示取消鈕。Angular 的 `output()` 無法得知是否有綁定監聽，所以加了兩個明確的 boolean input（預設 false）。
- 證據：
  - `packages/react/src/NotificationCenter/NotificationCenter.tsx:589-596`（showConfirmButton / showCancelButton 由 handler 推導）
  - `packages/ng/notification-center/notification-center.component.ts:231-243`（兩個 input 與寫明的理由）
  - `packages/ng/notification-center/notification-center.component.ts:415-420`（showActions）
  - `packages/ng/description/description-content.component.ts:72`（既有的 `.observed` 先例）
- 修法：依使用者決定。建議做法：把 confirm / cancel / close 宣告成 `@Output()` EventEmitter，用 `.observed` 推導是否顯示，和 React 從 handler 推導完全相同，並移除兩個 input；drawer、stories、specs 一起更新。
- 要改的檔案：
  - `packages/ng/notification-center/notification-center.component.ts`
  - `packages/ng/notification-center/notification-center.stories.ts`
  - `packages/ng/notification-center/notification-center.component.spec.ts`
- 對使用端的影響：[showConfirmButton] / [showCancelButton] 綁定無法編譯；綁了 (confirm) 的通知會顯示確認鈕，綁了 (cancel) 或 (close) 的會顯示 Cancel 鈕（預設文字），除非把 cancelButtonText 清空。
- 驗證方式：單元測試：只有對應的 output 有監聽時按鈕才出現；重跑 notification-center 的 parity（`__api__` 以及 Playground / Severity story）。
- 共用根因：無。
- 驗證者的意見：已確認：React 由 handler 推導兩個旗標（`NotificationCenter.tsx:589-592`）；Angular 因寫明的理由宣告兩個 input（`notification-center.component.ts:231-243`）。`.observed` 有先例（`description-content.component.ts:72`），extractor 也會讀 @Output() 欄位（`api.ts` 的 decoratorRe）。breaking 與需要決定的標示屬實。

#### 待決問題

React 依「有沒有傳 onConfirm、onCancel 或 onClose」決定要不要顯示確認、取消按鈕；Angular 的 output() 無法得知有沒有人監聽，所以多了 showConfirmButton、showCancelButton 兩個 input（預設 false）。要改成跟 React 一樣嗎？

- A. 改用可偵測監聽的 EventEmitter（.observed），移除兩個 input。後果：行為與 React 一致、2 個 diff 消失。破壞性：現有 [showConfirmButton]、[showCancelButton] 綁定要刪；只要綁了 (confirm) 就出現確認鈕，綁了 (cancel) 或 (close) 就出現取消鈕（預設文字 Cancel），現有畫面可能多出按鈕。專案已有先例（description-content 的 clickIcon.observed）。
- B. 保留兩個 input，寫入 DEVIATIONS.md。後果：不改行為；整列 deviation 會遮住 notification-center 其他 input diff。
- C. 保留但標 deprecated，未設定時改用 .observed 判斷。後果：行為向 React 靠攏、現有畫面不壞，但 2 個 diff 留到移除為止。

建議：A。這兩個 input 是 Angular 自己發明的抽象，.observed 能做到和 React 相同的判斷；ng 仍在 rc，直接移除最乾淨。

### notification-center-5 React 命名的 output 旁邊還留著 deprecated 的過去式別名

- 涵蓋的 diff：7 筆（notification-center 5、alert-banner 1、inline-messages 1），kind 為 output，story 為 `__api__`。
  - `notification-center __api__ output.cancelled react: missing / angular: present`
  - `alert-banner __api__ output.closed react: missing / angular: present`
  - `inline-messages __api__ output.closed react: missing / angular: present`
- 根因：每個元件都已經有 React 命名的 output（close、cancel、confirm、badgeClick、badgeSelect），同時還宣告標了 @deprecated 的舊過去式 output（closed、cancelled、confirmed、badgeClicked、badgeSelected），兩個都發出。舊名在 React 沒有對應。
- 證據：
  - `packages/ng/notification-center/notification-center.component.ts:299-352`（五組別名）
  - `packages/ng/notification-center/notification-center.component.ts:581-617`（兩個名稱都發出）
  - `packages/ng/alert-banner/alert-banner.component.ts:172-178,217-218`
  - `packages/ng/inline-message/inline-message.component.ts:96-102,120-121`
  - `packages/ng/alert-banner/alert-banner-container.component.ts:67`（內部使用 deprecated 名稱）
- 修法：刪除 deprecated output 與對應的 emit 呼叫；內部使用者（alert-banner container、notification-center drawer 與 stories、mdx、specs）改用 React 命名的 output。其他帶 closed / clicked / cancelled / confirmed 別名的元件套用同一個政策。
- 要改的檔案：
  - `packages/ng/notification-center/notification-center.component.ts`
  - `packages/ng/notification-center/notification-center.stories.ts`
  - `packages/ng/alert-banner/alert-banner.component.ts`
  - `packages/ng/alert-banner/alert-banner-container.component.ts`
  - `packages/ng/inline-message/inline-message.component.ts`
  - 對應的 spec 與 mdx 檔
- 對使用端的影響：綁定 (closed)、(cancelled)、(confirmed)、(badgeClicked)、(badgeSelected) 的 template 無法編譯，必須改用 (close)、(cancel)、(confirm)、(badgeClick)、(badgeSelect)。
- 驗證方式：`yarn check`（template 可編譯），並重跑三個元件 `__api__` 的 parity。
- 共用根因：全專案的共同模式（output.closed 在 8 個元件、clicked 5、cancelled 3、confirmed 3）：一個政策就能全部移除。
- 驗證者的意見：已確認 5 + 1 + 1 個別名 output，以及從所有 diffs.json 算出的全專案筆數（closed 8、clicked 5、cancelled 3、confirmed 3）。內部使用者還包括 mznBackdrop 上的 (closed)（`drawer.component.ts:140`、`modal.component.ts:124`、`media-preview-modal.component.ts:100`）與 mznDrawer 上的 (closed)（`notification-center-drawer.component.ts:120`）。

#### 待決問題

多個 Angular 元件同時保留 React 命名的 output（close、confirm、cancel、badgeClick…）與標了 @deprecated 的過去式舊名（closed、confirmed、cancelled、badgeClicked、badgeSelected）。舊名在 parity 算 Angular-only diff：本家族 7 個，全專案 closed 8 個元件、clicked 5、cancelled 3、confirmed 3。舊名什麼時候移除？

- A. 現在全部移除。後果：diff 立即消失。破壞性：使用端的 (closed)、(confirmed) 等綁定必須改名；repo 內的容器、story、mdx、spec 一起改。
- B. 訂一個移除版本（例如 1.0.0 正式版前），到時一次移除。後果：現有使用端有緩衝期；在那之前這些 diff 留著，總數到不了 0。
- C. 永久保留，寫入 DEVIATIONS.md。後果：不破壞；每個元件要加一列 (元件, **api**, output)，會連該元件其他 output diff 一起隱藏。

建議：A，在同一個 rc 版一次處理全專案，並在 release note 附改名對照表。ng 是 1.0.0-rc.32、舊名已標 deprecated，拖到正式版之後才移除成本更高。

### alert-banner-1 portal 化的 AlertBanner 留在原地的空 MznPortal 宿主是 flex item，多出一個 gap

- 涵蓋的 diff：3 筆（alert-banner 3），kind 為 style，stories：Error、Info、Warning。
  - `Info //div[0]#height react: 38px / angular: 54px`
  - `Warning //div[0]#height react: 38px / angular: 54px`
  - `Error //div[0]#height react: 38px / angular: 54px`
- 根因：React 的 AlertBanner 經 portal 後，在 story 的 flex column 內不留任何東西，所以高度是 38px（按鈕）。Angular 的宿主是 `display: contents`，但 template 裡的 `<div mznPortal layer="alert">` 宿主留在原地，是一個空的 block（MznPortal 透過 ViewContainerRef 渲染內容，從不放在宿主內）。這個 box 成為第二個 flex item，多一個 16px gap：54px。
- 證據：
  - `packages/react/src/AlertBanner/AlertBanner.tsx:334-338`（Portal，原地不留東西）
  - `packages/ng/alert-banner/alert-banner.component.ts:59,73-74`（display: contents 宿主 + mznPortal div）
  - `packages/ng/portal/portal.component.ts:36-45,101-110`（宿主留著；內容經 ViewContainerRef 附加或搬到 container）
  - `packages/ng/alert-banner/alert-banner.stories.ts:15-27`（flex column、gap 16px，與 React story :41-47 相同）
- 修法：給 `[mznPortal]` 宿主 `display: none`（不論 portal 或原地渲染，它都不含內容），讓殘留的 box 不參與父層排版。
- 要改的檔案：
  - `packages/ng/portal/portal.component.ts`
  - `packages/ng/portal/portal.component.spec.ts`
- 對使用端的影響：預期無；flex/grid 父層中 portal 化元件旁邊多出的 gap 會消失。
- 驗證方式：重跑 alert-banner 與所有 portal 使用者（modal、drawer、backdrop、portal）的 parity；單元測試確認原地（disablePortal）內容仍渲染在被隱藏的宿主旁邊。
- 共用根因：`packages/ng/portal/portal.component.ts`（同時消除 Backdrop / Modal / Drawer 宿主殘留的 box）。
- 驗證者的意見：已確認：宿主是 display: contents，它的 `<div mznPortal>` 留在原地（`alert-banner.component.ts:59, 74`）。MznPortal 透過 ViewContainerRef 把內容插成 sibling 或搬到 container（`portal.component.ts:100-116`），所以宿主永遠是空的，對它設 `display: none` 是安全的。54px = 38 + 一個 16px gap。

### alert-banner-2 Angular 的 Interactive / With Actions story 用一般 flex div 而不是 vertical ButtonGroup

- 涵蓋的 diff：12 筆（alert-banner 12），kind 為 attr、style，stories：Interactive、With Actions。
  - `Interactive //div[0]@class react: mzn-button-group mzn-button-group--vertical / angular: (none)`
  - `Interactive //div[0]#align-items react: center / angular: normal`
  - `With Actions //div[0]/button[0]#width react: 254.516px / angular: 294px`
- 根因：React 的 story 用 `<ButtonGroup orientation="vertical">` 包住按鈕（class mzn-button-group mzn-button-group--vertical、role=group、align-items: center，按鈕維持自己的寬度）。Angular 的 story 用 `<div style="display: flex; flex-direction: column; gap: 8px;">`，所以沒有 class 與 role，align-items 是 normal，每個按鈕都被拉伸。
- 證據：
  - `packages/react/src/AlertBanner/AlertBanner.stories.tsx:219,323`
  - `packages/ng/alert-banner/alert-banner.stories.ts:162,225`
  - `packages/ng/message/message.stories.ts:22`（Angular 在同樣的版面已經用 `<div mznButtonGroup orientation="vertical">`）
- 修法：兩個 Angular story 都把 inline style 的 div 換成 `<div mznButtonGroup orientation="vertical">`，並在兩個 demo 元件 import MznButtonGroup。
- 要改的檔案：
  - `packages/ng/alert-banner/alert-banner.stories.ts`
- 對使用端的影響：無。
- 驗證方式：重跑 alert-banner 的 parity（Interactive 與 With Actions 歸零）。
- 共用根因：無。
- 驗證者的意見：比對過兩邊的 story 檔：React 用 ButtonGroup orientation="vertical"（`AlertBanner.stories.tsx:219, 323`），Angular 用 flex div（`alert-banner.stories.ts:162, 225`）。每個 story 2 筆 attr + 4 筆 style = 12。元件本身沒有問題。

### alert-banner-3 React AlertBannerData 的 duration / maxCount 在 Angular 沒有對應

- 涵蓋的 diff：2 筆（alert-banner 2），kind 為 input，story 為 `__api__`。
  - `__api__ input.duration react: present / angular: missing`
  - `__api__ input.maxCount react: present / angular: missing`
- 根因：React 的 AlertBannerData 繼承 NotifierConfig，因此每筆 banner 的資料型別都帶 duration 與 maxCount。兩者對單筆 banner 都沒有作用：add() 用全域設定蓋掉單筆的 maxCount，元件再把它丟棄；duration 從未被讀取，而且會被展開到根 div 上。Angular 沒有這兩個 input。service 缺 config() 是另一個缺口，沒有任何 diff 回報。
- 證據：
  - `packages/react/src/AlertBanner/AlertBanner.tsx:46-50`（AlertBannerData extends NotifierConfig）
  - `packages/react/src/Notifier/createNotifier.tsx:103-110`（`...notifier, ...currentConfig`：全域設定蓋過單筆的 maxCount）
  - `packages/react/src/AlertBanner/AlertBanner.tsx:306-316`（maxCount 被丟棄；rest（含 duration）展開到 div）
  - `packages/vue/alert-banner/alert-banner.types.ts:21-25`（Vue 鏡像同樣的繼承）
  - `packages/ng/alert-banner/alert-banner.service.ts:8-16,33-78`（沒有 duration / maxCount / config）
- 修法：依使用者決定。建議做法：把 React 的 AlertBannerData 收窄成 `Omit<NotifierData, 'onClose' | 'duration'>`，不含 AlertBannerConfigProps（config 型別留在 AlertBanner.config），Vue 型別同步；兩筆 diff 消失，不需要 deviation。MznAlertBannerService.config({ maxCount }) 以及和 Message 共用的 notifier 另開一項追蹤。
- 要改的檔案：
  - `packages/react/src/AlertBanner/AlertBanner.tsx`
  - `packages/vue/alert-banner/alert-banner.types.ts`
  - `packages/ng/alert-banner/alert-banner.service.ts`（另一個功能缺口，消除這兩筆 diff 不需要改它）
- 對使用端的影響：Angular 無影響。React 與 Vue 的 TypeScript 使用端若把 duration 或 maxCount 傳給 AlertBanner.add() 或 `<AlertBanner>`，會得到型別錯誤，而這些值原本就沒有效果。
- 驗證方式：service config({ maxCount }) 排隊行為的單元測試；重跑 alert-banner `__api__` 的 parity。
- 共用根因：無。
- 驗證者的意見：diff 已確認。原分析的根因講得不夠：在 React 裡 maxCount 對單筆 banner 和 duration 一樣沒有作用。createNotifier.add 把 currentConfig 展開蓋在 notifier 上，元件又丟棄 maxCount（`AlertBanner.tsx:306-310`）。兩個名稱只是透過型別繼承進到 React 的 API，所以這是 React 的型別漏洞，不需要 deviation 就能修。

#### 待決問題

React 的 AlertBannerData 繼承整個 NotifierConfig，所以型別上每筆 banner 都能傳 duration 與 maxCount。但兩者對單筆 banner 都沒有作用：maxCount 在 add() 時被全域設定蓋掉、元件再把它丟棄；duration 沒有任何程式讀取，傳了還會變成根 div 上的 duration 屬性。Angular 沒有這兩個 input，所以算 2 個 missing。要怎麼處理？

- A. 修 React 的型別（Vue 同步）。後果：AlertBannerData 不再繼承 NotifierConfig、也不含 duration；AlertBanner.config 的型別不變。2 個 diff 消失、不需要 deviation。屬於 React 與 Vue 的變更：在 add() 或 JSX 傳這兩個欄位的 TypeScript 使用端會出現型別錯誤（原本就沒有效果）。
- B. 在 MznAlertBanner 加 duration、maxCount 兩個 input。後果：2 個 diff 消失，但這兩個 input 沒有任何作用，等於把 React 的型別漏洞照抄過來。
- C. 寫入 DEVIATIONS.md。後果：不改程式；(alert-banner, **api**, input) 整列抑制，alert-banner 之後所有 input diff 都會被隱藏。
- D. 在 React 實作 duration（自動關閉），Angular 跟著加。後果：變成新功能：三個框架都要實作與測試，maxCount 那 1 個 diff 仍需另外處理。

建議：A。這 2 個 diff 的來源是 React 型別多繼承了一層，不是 Angular 少做；修型別後不用加無作用的 input，也不用 deviation。Angular service 缺 config()、以及和 Message 共用同一份 notifier 設定（上限 4 筆）另開一項處理。

### inline-messages-1 role / aria-live 被宣告成 input，React 是當原生 div 屬性接收

- 涵蓋的 diff：2 筆（inline-messages 2），kind 為 input，story 為 `__api__`。
  - `__api__ input.ariaLive react: missing / angular: present`
  - `__api__ input.role react: missing / angular: present`
- 根因：React 在 `{...rest}` 之前設 `aria-live="polite"` 與 `role="status"`，使用端用原生屬性就能覆寫，這兩個不屬於 InlineMessageProps。Angular 透過 host binding 綁這兩個屬性，來源是兩個宣告的 input（`role`、alias 為 `aria-live` 的 `ariaLive`），API extractor 把它們回報為 Angular-only。
- 證據：
  - `packages/react/src/InlineMessage/InlineMessage.tsx:19-41`（props：content、icon、onClose、severity）
  - `packages/react/src/InlineMessage/InlineMessage.tsx:107-111`（預設值之後接 `{...rest}`）
  - `packages/ng/inline-message/inline-message.component.ts:40-44`（host `[attr.role]` / `[attr.aria-live]`）
  - `packages/ng/inline-message/inline-message.component.ts:80-90`（role、ariaLive input）
- 修法：依使用者決定。建議做法：移除兩個 input，把 `role: 'status'` / `'aria-live': 'polite'` 宣告成靜態 host attribute，讓使用端寫在元素上的屬性蓋過預設值，和 React 的 rest 展開一樣。
- 要改的檔案：
  - `packages/ng/inline-message/inline-message.component.ts`
  - `packages/ng/inline-message/inline-message.component.spec.ts`
  - `packages/ng/inline-message/inline-message.mdx`
- 對使用端的影響：靜態的 `role="alert"` / `aria-live="assertive"` 照常運作；property 形式的綁定 `[role]` / `[aria-live]` 必須改成 `[attr.role]` / `[attr.aria-live]`。
- 驗證方式：單元測試：預設的 role/aria-live 存在；template 屬性與 `[attr.]` 綁定都能覆寫；重跑 inline-messages 的 parity。
- 共用根因：無。
- 驗證者的意見：已確認：React 在 `{...rest}` 之前設兩個屬性（`InlineMessage.tsx:107-111`）；Angular 宣告 role 與 ariaLive（alias aria-live）input（`inline-message.component.ts:80-90`）。選項 A 符合 Angular 的綁定衝突規則（實例上的靜態屬性勝過靜態 host attribute；動態 `[attr.]` 綁定勝過兩者），所以可行；它要求的單元測試仍然需要。

#### 待決問題

InlineMessage 的 role 與 aria-live：React 是預設值加原生屬性覆寫（不算 props），Angular 宣告成 role、ariaLive 兩個 input，所以多 2 個 API diff。要怎麼處理？

- A. 移除兩個 input，改成靜態 host attribute 預設值。後果：使用端在元素上寫 role="alert"、aria-live="assertive" 照樣可覆寫（與 React 相同），2 個 diff 消失。破壞性：用 [role]、[aria-live] 綁定 input 的地方要改成 [attr.role]、[attr.aria-live]。需以單元測試確認 template 屬性確實蓋過 host 預設值。
- B. 保留 input，比照 clear-actions、input 的 aria-\* 別名寫入 DEVIATIONS.md。後果：不改 API，有既有先例；但整列 (inline-messages, **api**, input) 會遮住之後所有 input diff。
- C. 維持現狀。後果：2 個 diff 留著。

建議：A。宿主元素本身就是根節點，原生屬性可以直接到位，不需要 input 轉發；clear-actions、input 的先例是因為屬性要送到內層元素，這裡沒有那個限制。

### result-state-1 MznResultState 沒有 `actions` input

- 涵蓋的 diff：1 筆（result-state 1），kind 為 input，story 為 `__api__`。
  - `__api__ input.actions react: present / angular: missing`
- 根因：React ResultState 除了 Button children 之外，還接受 `actions`（`{ secondaryButton, primaryButton? }`，值為 ButtonProps）。Angular 只支援透過 `<ng-content select="[actions]">` 的內容投影；bundle input 從未加上（MznEmpty 兩種都有）。
- 證據：
  - `packages/react/src/ResultState/ResultState.tsx:31-57`（ResultStateActions、actions prop）
  - `packages/react/src/ResultState/ResultState.tsx:135-151,204-205`（由 actions 渲染）
  - `packages/ng/result-state/result-state.component.ts:75-76,86-101`（只有投影；input 為 description、size、title、type）
  - `packages/ng/empty/empty.component.ts:124-126,197` 與 `packages/ng/empty/typings.ts:13-41`（既有模式）
- 修法：在 MznResultState 加 `actions = input<ResultStateActions>()`，型別與渲染比照 MznEmpty（secondary：base-secondary，primary：base-primary，size 取自元件）；有設 input 時忽略投影的 `[actions]` 內容，和 React 忽略 children 一樣。
- 要改的檔案：
  - `packages/ng/result-state/result-state.component.ts`
  - `packages/ng/result-state/result-state.component.spec.ts`
  - `packages/ng/result-state/result-state.stories.ts`
- 對使用端的影響：無（純新增）。
- 驗證方式：單元測試涵蓋單按鈕與雙按鈕的 bundle，以及 input 優先於投影；重跑 result-state 的 parity。
- 共用根因：無。
- 驗證者的意見：已確認：React 以 ButtonProps bundle 接收 `actions`（`ResultState.tsx:31-57, 135-151`）；Angular 只投影 [actions]（`result-state.component.ts:74-78, 86-101`）。MznEmpty 已有 bundle 加投影的模式（`empty.component.ts:124-126`、`typings.ts:13-41`）。純新增，不需要決定。

### empty-1 Angular 的 Action Prop story 把 React 的 "ReactElement" 文案改寫成 "NgContent"

- 涵蓋的 diff：8 筆（empty 8），kind 為 text、style，story：Action Prop。
  - `Action Prop //div[2]/div[0]/p[1]/#text[0] react: ReactElement - Single Button / angular: NgContent - Single Button`
  - `Action Prop //div[2]/div[0]#width react: 259.266px / angular: 240px`
  - `Action Prop //div[3]/div[0]/p[2]/#text[0] react: Using ReactElements for both ... / angular: Using ng-content for both ...`
- 根因：story 裡第三與第四個 Empty 的 title / description 字串兩邊不同（"ReactElement - Single Button" / "Using ReactElement directly as children" 對上 "NgContent - Single Button" / "Using ng-content directly as actions"）。四筆 width diff 是 fit-content 的 box 跟著不同文字長度變化。
- 證據：
  - `packages/react/src/Empty/Empty.stories.tsx:182-193`
  - `packages/ng/empty/empty.stories.ts:95-105`
  - `packages/vue/empty/empty.stories.ts:173-184`（Vue 逐字照抄 React 文案）
- 修法：把 React 的四個字串逐字抄進 Angular 的 Action Prop story（"ReactElement - Single Button"、"Using ReactElement directly as children"、"ReactElement - Two Buttons"、"Using ReactElements for both primary and secondary buttons"），Vue story 已經這樣做。三個 port 都改成框架中立的文案是之後可選的變更，需要使用者決定。
- 要改的檔案：
  - `packages/ng/empty/empty.stories.ts`
- 對使用端的影響：無（只是 Storybook 文案；Angular Storybook 會出現 ReactElement 字樣，Vue Storybook 已經如此）。
- 驗證方式：重跑 empty 的 parity（Action Prop 歸零）；`yarn parity:stories` 仍通過。
- 共用根因：無。
- 驗證者的意見：diff 與 story 行號已確認（4 筆 text + 4 筆 width）。decisionNeeded 應為 false：依使用者的規則 3，讓 Angular story 對齊 React 是不需要決定的修正，而且 Vue story 已經逐字照抄 React 的四個字串（`packages/vue/empty/empty.stories.ts:173-184`）。原分析建議的選項 B（兩邊改成框架中立文案）會改動 React 與 Vue 的 story，對 parity 沒有幫助。原分析列出的另外兩個選項僅供參考：B. 兩邊都改成框架中立的文案（例如 Element - Single Button），需要動 React story，Vue story 也要同步；C. 各自保留並寫入 DEVIATIONS.md，要加 (empty, Action Prop, text) 與 (empty, Action Prop, style) 兩列，這個 story 之後的 text、style diff 都會被隱藏。

### spin-1 Angular 的 Nested story 把 mznDescriptionContent 放在 div 上，React 渲染 span

- 涵蓋的 diff：1 筆（spin 1），kind 為 tag，story：Nested。
  - `Nested //div[0]/div[0]/div[0]/span[1] react: span / angular: div`
- 根因：React 的 DescriptionContent 渲染 `<span>`。Angular 的 Spin story 把這個 attribute component 套在 `<div>` 上（`<div mznDescriptionContent>`），而 Description 自己的 Angular story 用的是 `<span mznDescriptionContent>`。
- 證據：
  - `packages/react/src/Spin/Spin.stories.tsx:61-65`
  - `packages/react/src/Description/DescriptionContent.tsx:86`（根節點是 span）
  - `packages/ng/spin/spin.stories.ts:87`
  - `packages/ng/description/description-content.stories.ts:35`（其他地方用 span 宿主）
- 修法：把 story 的 markup 改成 `<span mznDescriptionContent>…</span>`。
- 要改的檔案：
  - `packages/ng/spin/spin.stories.ts`
- 對使用端的影響：無。
- 驗證方式：重跑 spin 的 parity。
- 共用根因：無。
- 驗證者的意見：在 `nested.react.json` / `nested.ng.json` 確認：React 的 span.mzn-description-content 對上 Angular 帶相同 class 的 div；story 寫的是 `<div mznDescriptionContent>`（`spin.stories.ts:87`），而 React 的 DescriptionContent 渲染 span（`DescriptionContent.tsx:86`）。

### spin-2 Spin 的 pointer-events: none 落在 MznBackdrop 宿主，不在 .mzn-backdrop 根節點

- 涵蓋的 diff：3 筆（spin 3），kind 為 style，story：Nested。
  - `Nested //div[0]/div[1]#pointer-events react: none / angular: auto`
  - `Nested //div[0]/div[1]/div[0]#pointer-events react: none / angular: auto`
  - `Nested //div[0]/div[1]/div[0]/div[0]#pointer-events react: none / angular: auto`
- 根因：React 把 `style={{ pointerEvents: 'none' }}` 傳給 Backdrop，Backdrop 把它展開到 `.mzn-backdrop` 根節點，蓋過 `.mzn-backdrop--open { pointer-events: auto }`；main 與 backdrop 兩層繼承 none。Angular 把同樣的 style 寫在 `<div mznBackdrop>` 宿主上，而宿主只是包在真正根節點外面的一層，所以根節點、**main、**backdrop 算出來都是 auto。
- 證據：
  - `packages/react/src/Spin/Spin.tsx:106-112`（style 給 Backdrop）
  - `packages/react/src/Backdrop/Backdrop.tsx:108-121`（`{...rest}` 展開到根 div）
  - `packages/ng/spin/spin.component.ts:73-84`（style 在 mznBackdrop 宿主上）
  - `packages/ng/backdrop/backdrop.component.ts:52-67`（根節點是內層帶 hostClasses() 的 div）
  - `packages/core/src/backdrop/_backdrop-styles.scss:9-17`（根節點 none，--open 為 auto）
- 修法：給 MznBackdrop 一個 passthrough，把使用端的 class / style 套到它的 `.mzn-backdrop` 根節點（機制依使用者決定），MznSpin 透過它送出 `pointer-events: none`；`backdropProps.class` 以同樣方式搬過去。
- 要改的檔案：
  - `packages/ng/backdrop/backdrop.component.ts`
  - `packages/ng/spin/spin.component.ts`
  - `packages/ng/backdrop/backdrop.component.spec.ts`
  - `packages/ng/spin/spin.component.spec.ts`
- 對使用端的影響：實務上無：滿版的 .mzn-spin\_\_spin 元素（兩邊都是 pointer-events: auto）本來就會攔截覆蓋範圍內的點擊。
- 驗證方式：單元測試確認根節點收到 class / style；重跑 spin、backdrop、drawer、modal 的 parity。
- 共用根因：`packages/ng/backdrop/backdrop.component.ts`（drawer 的 overlay class 需要同一個 passthrough，見 notification-center-1）。
- 驗證者的意見：在 `nested.ng.json` 確認：MznBackdrop 宿主算出 pointer-events none，它的 .mzn-backdrop 根節點、**main、**backdrop 算出 auto；React 三者都是 none。名為 `className` 的 input 有先例（`drawer.component.ts:524` 與另外六處）；名為 `style` 的 input 沒有先例。Modal 的 backdropClassName 也是以同樣方式落在宿主上（`modal.component.ts:119`）。

#### 待決問題

MznBackdrop 的宿主元素不是 .mzn-backdrop 根節點（根節點在內層，還可能被 portal 搬走），所以加在宿主上的 class、style 到不了根節點：Spin 的 pointer-events: none（3 個 diff）與 Drawer 的 mzn-drawer\_\_overlay class 都落在錯的元素上。要用什麼方式把 class、style 傳到根節點？

- A. MznBackdrop 新增 className 與 style 兩個 input，轉套到根節點。後果：與 React Backdrop 接受的原生 className、style 同名，parity 的 API 比對本來就略過這兩個名稱，不會產生新 diff；Spin 與 Drawer 都改走這條路。共用元件多兩個公開 input，需先確認 Angular 21 允許名為 style 的 input 正常運作。
- B. 只在 MznSpin 內處理，不經 MznBackdrop 自己輸出 backdrop 結構。後果：不動共用元件；但 Spin 會複製一份 backdrop 模板，Drawer 的同樣問題還在。
- C. 不修，寫入 DEVIATIONS.md (spin, Nested, style)。後果：使用者的點擊行為其實相同（滿版的 spinner 節點本來就攔截點擊）；但這個 story 之後所有 style diff 都會被隱藏。

建議：A。同一個缺口同時影響 Spin 與 Drawer（之後還可能有 Modal），在共用元件補一次最省，而且沿用 React 既有的 prop 名稱，不是新抽象。

### progress-1 Angular 的 Line story 用 `<span mznTypography>`，React 的 Typography 渲染 `<p>`

- 涵蓋的 diff：8 筆（progress 8），kind 為 tag，story：Line。
  - `Line //div[1]/div[1]/div[0]/div[1]/div[0]/p[0] react: p / angular: span`
  - `Line //div[1]/div[1]/div[2]/div[1]/div[2]/p[0] react: p / angular: span`
- 根因：React 的 `<Typography>` 預設渲染 `<p>`。Angular story 把八個說明文字寫成 `<span mznTypography>`。
- 證據：
  - `packages/react/src/Progress/Progress.stories.tsx:198-258`（八個 `<Typography>` 說明文字）
  - `packages/react/src/Typography/Typography.tsx:31,69`（預設 component 為 'p'）
  - `packages/ng/progress/progress.stories.ts:172,183,205,216,227,249,255,266`
- 修法：把 Angular story 的八個說明文字改成 `<p mznTypography>…</p>`。
- 要改的檔案：
  - `packages/ng/progress/progress.stories.ts`
- 對使用端的影響：無。
- 驗證方式：重跑 progress 的 parity（Line 歸零；tag 變成 p 之後留意是否出現 margin 差異）。
- 共用根因：無。
- 驗證者的意見：已確認：八個 `<span mznTypography>` 說明文字（`progress.stories.ts:172-266`）對上八個預設為 p 的 React `<Typography>`（`Typography.tsx:31`）。兩邊 class 相同，所以 differ 在 tag diff 之下已經比過 style 且沒有回報差異；預期不會有後續 diff。

## 未涵蓋的 diff

無。unaccounted 為空，accounting 沒有落差：

| 元件                | 實際 | 已歸屬 |
| ------------------- | ---- | ------ |
| tooltip             | 19   | 19     |
| overflow-tooltip    | 18   | 18     |
| notification-center | 20   | 20     |
| message             | 10   | 10     |
| alert-banner        | 18   | 18     |
| inline-messages     | 3    | 3      |
| result-state        | 1    | 1      |
| empty               | 8    | 8      |
| spin                | 4    | 4      |
| progress            | 8    | 8      |

## 報告看不到的差異

### 分析時的觀察（observations）

1. MznMessageService 與 MznAlertBannerService 注入同一個 root 提供的 MznNotifierService（`packages/ng/message/message.service.ts:35`、`packages/ng/alert-banner/alert-banner.service.ts:34`、`packages/ng/notifier/notifier.service.ts:55`）：兩者共用一份顯示清單、一份設定（maxCount 4）與一個排序函式。MznAlertBannerContainer 以 `typeof severity === 'string'` 挑項目（`alert-banner-container.component.ts:81-88`），所以帶 severity 的 Message 也會被渲染成 AlertBanner，banner 的排序會重排 message，MznMessageService.destroy() 會清掉 banner。React 是每個元件一個 notifier。
2. Angular 的 Message 從不播離場動畫：計時器發出 `closed`，由使用端移除節點（`message.component.ts:217-219`）；React 設 open=false、執行 Translate 離場、再移除（`Message.tsx:186-192, 212-218`）。
3. Angular 沒有 NotificationCenter.add / success / error / remove / destroy / config 的對應；MznAlertBannerService 沒有 config()；Angular 的 MessageData 缺 reference、easing、from 與 transition callback；message 內容只能是字串，React 接受 ReactNode。
4. harness 沒有比對的 Tooltip 差異：disablePortal 預設值（React true = 原地渲染，Angular tooltipDisablePortal false = append 到 body）；mouseLeaveDelay 單位（React 秒、預設 0.1；Angular 毫秒、預設 100）；Angular 的 tooltipOpen=false 會強制關閉 tooltip，React 用 `open || hovered/focused`；Angular 把 offset 8 與 arrow padding 12 寫死，React 讀 spacing CSS variable；title 只能是字串。
5. Angular NotificationCenter 的取消鈕永遠發出 `cancel`（`notification-center.component.ts:587-591`）；React 在沒有 onCancel 時退回用 reference 呼叫 onClose（`NotificationCenter.tsx:622`）。Angular 只在 ngOnInit 讀一次 `duration`，之後的變更被忽略。
6. MznOverflowCounterTag：`mzn-overflow-counter-tag--readonly` 的 cursor 規則（core `_overflow-tooltip-styles.scss:33-37`）是寫給同時帶 mzn-tag 的元素；class 在外層 span 上時，read-only 的 counter button 可能維持 `cursor: default`（需要在瀏覽器確認）。React 還會轉發其餘 span props 與 onClick，Angular 都沒有提供。
7. MznPopper 把 arrow middleware 排在使用端額外的 flip/shift middleware 之前（`popper.component.ts:343-357`）；React 的順序是 offset、flip/shift、然後 arrow（`Popper.tsx:90-98`、`OverflowTooltip.tsx:69-80`），所以 shift 移動 popper 時 arrow 的偏移可能不對。top/left 不是被比對的 style key，所以目前沒有比對 popper 位置本身。
8. drawer 開啟時，`mzn-drawer__overlay` 位在原地的 MznBackdrop 宿主上，而不是像 React 那樣在 portal 後的 `.mzn-backdrop` 根節點（`drawer.component.ts:132-139` 對上 `Drawer.tsx:493`）；沒有任何 story snapshot 開啟的 drawer，所以這個 class 差異沒有被回報。
9. 本家族的 harness 涵蓋缺口：story 在任何互動之前就被 snapshot，所以渲染出來的 toast（Message、NotificationCenter Add Method、AlertBanner Interactive）、開啟的 notification drawer、開啟的 counter-tag tooltip 以及所有 Tooltip 都從未被比對；React append 到 body 的 notifier root（mzn-message\_\_root、mzn-notification-center-root）不在 PORTAL_CONTAINER_IDS 內（`normalize.ts:437`）。API extractor 每個元件只讀一個 Angular 檔案（`api.ts:122-137`），所以 MznNotificationCenterContainer / Drawer、MznOverflowCounterTag、MznAlertBannerContainer 與各 service 從未做 API 比對（例如容器的 deprecated viewAllClicked、drawer 的 `closed`）。
10. DEVIATIONS.md 的列只以 (component, story, kind) 比對（`tools/parity/deviations.ts:76-89`）：一列 `__api__ / input` 會隱藏該元件所有 input diff，包含現在與未來的。上面每個「寫入 deviation」選項都帶這個代價，除非 harness 加上以名稱為單位的抑制。
11. React AlertBanner：`duration` 透過 AlertBannerData 被接受但從未使用，有設值時會被展開成根 div 上的 `duration` 屬性（`AlertBanner.tsx:306-316`）；這是 React 端的缺陷候選，不是要照抄的東西。
12. Spin：React 在展開 backdropProps 之後強制 variant="light"（`Spin.tsx:106-112`）；Angular 讓 backdropProps.variant 蓋過它（`spin.component.ts:82`）。
13. Angular 的 OverflowTooltip 在 popper 與 `.mzn-overflow-tooltip__content` 之間多渲染一層 `<div mznFade>`（`overflow-tooltip.component.ts:84-91`）；React 的 Fade 是 clone 它的 child。harness 把這層攤平，所以沒有回報。
14. Angular 的 Add Method story 少了 React 在 drawer 上的 drawerSize="narrow" 與 filterBarDefaultValue / filterBarValue，而且仍綁定 deprecated 的 (viewAllClicked)、(confirmed)、(cancelled)、(closed) output（`notification-center.stories.ts:115-133`）。

### 驗證者的備註（reviewerNotes）

1. 從所有 diffs.json 重新計數：tooltip 19、overflow-tooltip 18、notification-center 20、message 10、alert-banner 18、inline-messages 3、result-state 1、empty 8、spin 4、progress 8 = 109。21 個 cluster 涵蓋全部 109 筆，沒有重複計算，也沒有遺漏的 cluster。
2. 這次是唯讀審查：沒有執行、重新產生或修改任何東西。關於修正後行為的說法（popper transform 的值、Angular 靜態屬性的覆寫、透過 ngTemplateOutlet 的 content query 或 injection）都是讀程式碼得來，沒有實測。
3. API extractor 讀的是 Angular class 欄位名稱，從不讀 input alias（`tools/parity/api.ts:1205-1212`）。把欄位改成 React 的名稱、舊綁定名稱留作 alias，會回報 0 筆 diff 且使用端不用改。這對 title / mznTooltip 是正當的（selector 兼作 input 的慣用寫法，先例 `navigation-anchor-outlet.directive.ts:47-49`）；整批使用的話，等於對 harness 隱藏公開名稱的差異，所以和 deviation 一樣需要使用者核可。
4. DEVIATIONS.md 的列已經在第 4 欄寫出 prop 名稱（fadeProps、onUpload、aria-label…），但 `deviations.ts:52-66` 只以 (component, story, kind) 當 key，所以現有的列實際抑制的範圍已經比它記載的大。要不要把抑制改成以名稱為範圍，是一個跨家族的使用者決定（harness 規則變更）；它會改變 tooltip-1、message-2、notification-center-3、notification-center-4、alert-banner-3、inline-messages-1 裡每個 deviation 選項的代價。
5. 決定的相依關係：message-1（service 自動掛載）決定 message-2、message-3、notification-center-3；spin-2（Backdrop class / style passthrough）只影響 notification-center-1 裡未被回報的 overlay class 搬移，不影響已回報的 diff；tooltip-2 的名稱跟著 tooltip-1。
6. 檢查時確認、但沒有任何 diff 回報的 Angular 行為缺口：MznAlertBannerService 與 MznMessageService 共用同一個 root MznNotifierService（maxCount 4、一份清單、一個排序），所以 Angular 的 banner 上限是 4 筆，而 React 的 AlertBanner notifier 的 maxCount 是 undefined；MznAlertBannerService 沒有 config()。
7. 檢查 alert-banner-3 時看到的 React 怪異行為：createNotifier 只在第一次 render 時把 maxCount 傳給 NotifierManager（`createNotifier.tsx:113-124`），所以在第一次 add() 之後呼叫 AlertBanner.config({ maxCount })，看起來要到 destroy() 之後才會生效。未經執行驗證；是要交給使用者判斷的 React issue 候選。
8. 分析中的證據行號都已打開比對過，只有幾行的偏移（例如 Message.tsx 的 setRoot 在 238-250，不是 245-256；normalize.ts 的 isEmptyScaffold 在 272-281）。
