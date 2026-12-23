# Angular parity campaign：決策紀錄

這份檔案記錄專案擁有者在 2026-12-23 對 campaign 做的決定，以及還沒決定、動工前必須先問的事項。

**效力**：本檔優先於 `families/*.md` 裡各 cluster 的「建議」。附錄寫於決策之前，裡面的選項與建議只是當時的分析；凡是與本檔不同，以本檔為準。

**怎麼讀**：每題列出決定、背景、沒被選的選項。理由欄寫「採建議」表示擁有者選了當時的建議選項，後面是該建議的理由；寫「擁有者未說明」表示選項與建議不同，理由沒有被說出來，不要自行補上。

題號沿用當時交給擁有者的「待決事項總表」：`D-xx` 是修正方向的決策，`P-xx` 是流程決策，`O-xx` 是待確認事項。

---

## 一、流程決策

### P-01 計劃檔位置

- **決定**：放在 repo 內的專案 skill `.claude/skills/ng-parity-campaign/`，從 main 另開分支提交並開 PR。
- **理由**：採建議。CLAUDE.md 已用 skills 分流工作，任何機器與 session 都讀得到，有版本歷史。
- **後果**：內容隨 repo 公開。之後每個修正 PR 要順手更新 `work-packages.md` 的狀態。
- **沒選**：`tools/parity/` 下的一般文件；只放本機 memory。

### P-02 完成定義（含原 D-27 的範圍題）

- **決定**：報告 0 diff，加上每個互動／浮層元件一張開啟狀態的真實瀏覽器檢查表。沒有 diff 的行為缺口另表追蹤，不算在這次必須完成的範圍；擴充 harness 的各項列為後續提案，逐項再問。
- **理由**：採建議。範圍仍可估算，又不會把沒比過的開啟狀態當成已對齊。
- **後果**：檢查表靠人工紀錄，之後不會自動防回歸。清單與模板見 `beyond-the-report.md`。
- **例外**：D-17（四處都做）與 P-07（補 5 個元件的 API 比對）是擁有者明確選擇納入的範圍外項目。
- **沒選**：只看報告歸零；先擴充 harness 再歸零。

### P-03 大型功能（各自超過一天，共約 15 項、約 160 筆）

- **決定**：納入這次，依相依關係穿插：共用根因類的大型項目（Transition、Backdrop、Popper）先做，讓依賴它們的元件不必重工。
- **理由**：擁有者未說明（當時的建議是「納入但排在最後」）。
- **後果**：前期進度數字下降較慢，個別 PR 較大。期間相關 diff 留在報告裡，不寫 deviation。
- **沒選**：排在最後；另案並先以 deviation 抑制。

### P-04 「+0 new」的判定

- **決定**：允許兩類新增：「被解開遮蔽的既有差異」（外層修好後內層才第一次被比到）與「路徑位移」（結構性修正讓後面節點的路徑改變）。每個 PR 要把 baseline 報告中的每一筆 new 逐筆標記為「回歸」「解開遮蔽」「路徑位移」，只有「回歸」算失敗，一筆都不行。動到共用內部元件或 `packages/core` 的 PR 要附整輪 `yarn parity:all --baseline` 的結果。
- **理由**：採建議。報告有 247 個截斷點（tag 149、missing 40、extra 58），baseline 的 key 含 DOM 路徑，嚴格的 +0 new 對結構性修正在字面上不可能通過。
- **沒選**：嚴格 +0 new；改看總數只降不升。

### P-05 baseline 與 CI

- **決定**：維持本機 baseline，靠流程自律。每個 PR 前在 main 的分岔點重錄 baseline，PR 內文寫出 baseline 的 commit。
- **理由**：擁有者未說明（當時的建議是把各元件 diff 數寫成 budget 檔進 repo）。
- **後果**：沒有自動機制阻止回歸進 main；換機器或開新 worktree 都要重錄。
- **沒選**：budget 檔進 repo；在 CI 跑瀏覽器 parity。

### P-06 `yarn parity:stories` 擴充到 Angular

- **決定**：擴充。先讓腳本在本機可跑，等缺的 story 補齊、專屬 story 處理完之後才加進 CI 的必過項目。保留的專屬 story（見 D-18）用明列的允許清單。
- **理由**：採建議。靜態檢查不需要瀏覽器，CI 已經在跑 Vue 那一半；之後 React 新增 story 而 Angular 漏做時 CI 會擋下。
- **沒選**：只在本機跑；不擴充。

### P-07 5 個沒被比對 API 的元件

- **決定**：補上檔名對應（anchor、form、group、notifier、transition），浮出的差異納入這次修。
- **理由**：採建議。主元件本來就該被比到，只是檔名對不上。
- **後果**：harness 變更並補測試；總數先上升。子元件（MznModalFooter、MznBreadcrumbItem 等）的 API 比對不在這題，屬後續提案。
- **沒選**：補上但浮出的列後續；不補、改人工對照。

### P-08 併行方式

- **決定**：單一 session 依序做。一個元件或一個共用根因一個 PR；政策類變更每條政策一個 PR。共用根因都合併之後，要不要對獨立元件併行，到時再問。
- **理由**：採建議。三套 Storybook 固定用 6006／6007／6008 並直接服務工作目錄，parity 每次執行會覆寫報告資料夾。
- **沒選**：多 session 各用 repo 外的 worktree；多 session 共用同一個目錄。

---

## 二、修正方向的決策

### D-01 破壞性改名／移除的出貨方式

- **決定**：現在就改，集中在少數幾個 rc 出貨。已標 `@deprecated` 的舊名（`closed`、`dateChanged`、`cleared`…）一併移除。
- **理由**：採建議。`@mezzanine-ui/ng` 還在 rc（1.0.0-rc.32），每個舊名都有等價的 React 名稱。
- **後果**：使用端綁舊名的樣板會編譯失敗（機械式改名）；release note 要附新舊對照表，來源是 `breaking-changes.md`。這推翻了 2026-12-03 三個 commit（96e0c1d2、94315083、8ca599ec）「新增 React 名稱、舊名照發」的過渡期，當時為舊名寫的測試要一併刪除。
- **沒選**：保留到指定版本；harness 略過 `@deprecated`；逐元件寫 deviation。
- **待確認**：每一批 rc 的切法與版本號見 O-18。

### D-02 Angular 自創、React 沒有的 input／output

- **決定**：分三類處理。(1) 沒有任何作用的，移除。(2) React 有等價寫法的，移除。(3) 移除會失去功能的，做到該元件時逐項問。
- **理由**：採建議。(3) 每一項都是拿掉使用者現在做得到的事。
- **(1) 的範圍**：Navigation `collapsedPlacement`；AutoComplete、MultipleDatePicker、BaseCard 的 `active`；TimePanel `cellHeight`。
- **(2) 的範圍**：Table `emptyText` 與 `selectedRowKeys`／`sortChange` 等簡寫；DatePicker `quickSelect` 等 3 個 flat（React 走 `calendarProps`）；MultipleDatePicker `cancelText`／`confirmText`；`hostClass`／`extraClass`（改為 `className`）；InlineMessage、ButtonGroup 的 `role`；Popper 5 個 flat（React 是 `options` bundle）；Uploader `fillWidth`；TextField `hoveredChange` 等內部狀態 output。
- **(3) 的範圍**：見 O-01 到 O-05。
- **後果**：相關綁定編譯失敗；沒設 `emptyProps` 的空表格改顯示 Empty 元件；獨立使用的 dropzone Uploader 變滿寬；Popper 內部 8 個元件 18 處綁定要改寫。
- **沒選**：三類全部移除；只移除 (1)，其餘記 deviation。

### D-03 值變更類 output 的命名

- **決定**：一律改成 React 名稱（`change`、`select`、`submit`、`reset`、`search`…），移除 `xxxChange`、`pageChanged`、`filterSubmit`、`searchChange` 這類名稱；payload 一併對齊 React。Checkbox、Radio、Toggle、SelectionCard 補上 `change`。
- **理由**：採建議。rc 階段一次改完，名稱與 payload 都和 React 一致，不依賴 harness 的盲點。
- **後果**：`[(value)]`、`[(activeKey)]`、`(valueChange)`、`(pageChanged)`、`(filterSubmit)` 等綁定失效；`ngModel`／`formControl` 不受影響。host 內有原生 input 時，名為 `change`／`select` 的 output 必須擋下原生事件冒泡（Tabs 已有寫法）。
- **必要測試**：每個受影響元件都要有「原生 `change`／`select` 事件不會讓處理函式跑兩次」的測試。
- **沒選**：`value` 改用 `model()`；新增 React 名稱後再移除舊名；保留並記 deviation。
- **待確認**：accordion `expandedChange` 與 textarea `valueChange` 這兩列已核可的 deviation 是否一併改，見 O-15。

### D-04 React `onClick` 在 Angular 的對應

- **決定**：訂為全專案慣例：React 的 `onClick` 對應 Angular 的 `clicked` output。寫進 harness 的對應規則與 `architecting-angular-components` SKILL 的命名表。
- **理由**：採建議。在 host 上寫 `(click)` 會同時訂閱同名 output 與原生 click，處理函式跑兩次；`clicked` 破壞面最小，元件也保有停用時不發事件的控制權。
- **後果**：DropdownItemCard、ClearActions 不用改。Tag（`tagClick`）與 SelectionCard（`onClick`）公開改名為 `clicked`。ActionButton、SpinnerButton 多出的 `clicked` 沒有對應的 React prop，仍要移除。DropdownAction 的 `customClicked` 改為 `clicked`（內部元件）。
- **沒選**：不宣告 output、用原生 `(click)`；宣告 `click` 並擋掉原生冒泡；逐元件記 deviation。

### D-05 用 `EventEmitter.observed` 鏡像「有沒有傳 handler」

- **決定**：核可為標準寫法，並移除替代用的布林 input。
- **理由**：採建議。React 依有沒有傳 callback 決定畫面，Angular 的 `output()` 看不出有沒有人綁定。
- **移除的 input**：ContentHeader `showBackButton`；NotificationCenter `showConfirmButton`／`showCancelButton`；UploadPictureCard `downloadEnabled`／`zoomInEnabled`／`replaceEnabled`；DropdownAction `mode`（內部）。NavigationHeader 品牌區改為有綁 `brandClick` 才是 button。
- **後果**：只要綁了事件就會出現按鈕或游標，現有畫面可能多出按鈕；執行期要切換只能用 `@if` 分支；output 型別從 `OutputEmitterRef` 變 `EventEmitter`（樣板不受影響），signal 元件裡混入 decorator 寫法。要寫進 SKILL。
- **例外**：Slider 的函式 input `onPrefixIconClick`／`onSuffixIconClick` 保留（見 D-07）。
- **沒選**：只用在不必移除 input 的地方；不採用。
- **待確認**：公開的 MznDropdown 目前依 `actionClearText`／`actionText` 決定按鈕組，是否改成依綁定判斷，見 O-12。

### D-06 DEVIATIONS 列的抑制粒度

- **決定**：API 類的列改為比對成員名稱，改寫現有各列，extractor 改讀 input 的 alias；浮出的差異納入這次修。
- **理由**：採建議。現行的 key 只有（元件、story、種類），一列會蓋住該元件全部同類 diff；現有的列實際蓋住 55 筆沒被核可過的差異，19 個「0 diff」元件中有 7 個靠這種列歸零。
- **後果**：harness 變更（`tools/parity/deviations.ts`、`compare.ts`、`api.ts`）並補測試；總數先上升約 55 筆再下降。Input 的 `inputId`／`inputName`／`selectOptions` 改名屬破壞性，依 D-01 出貨。兩列寫錯而沒生效的列（`upload | missing | style`、`checkbox-group`）一併修掉。
- **沒選**：浮出的列後續；維持粗粒度。

### D-07 平台限制的精確 deviation 列

- **決定**：核可下列 7 組為「只蓋住該名稱」的精確列。前提是 D-06 的名稱比對已完成。
  1. TextField `hasPrefix`／`hasSuffix`（元件無法得知有沒有投影內容）
  2. Button `tooltipText`（directive 沒有樣板，無法把內容當 tooltip）
  3. Icon `clickable`（偵測不到 host 上的 click 綁定）
  4. AutoComplete `onInsert`（必須同步回傳新的選項陣列，output 做不到）
  5. Modal `dialogStyle`（host 不是 dialog 節點）
  6. Checkbox `editableInputChange`（2026-04-20 已核可，只漏寫 output 那一列）
  7. Slider `onPrefixIconClick`／`onSuffixIconClick`（函式 input；改成 output 會讓監聽者無聲失去預設的加減行為）
- **理由**：採建議。這些是屬性選擇器與內容投影的直接後果；為了約 10 筆 API diff 改寫 Button 這類最常用的元件不划算。
- **同批以修正處理**：TextField 的 `noPadding` 改由 host 偵測子元素 class；AutoComplete 重複的 `onRemoveCreated` input 移除。這兩個綁定要拿掉。
- **沒選**：盡量用程式消除；不核可也不改。

### D-08 兩種寫法差異的 harness 對應規則

- **決定**：harness 加兩條窄規則，並寫進 SKILL 當明列例外。
  1. 函式型別的 `xxxOnYyy` prop 對應 output `xxxYyy`。必須看型別：`toggleCheckedOnClick`、`disableOnNext`、`closeOnSelect` 是布林，不適用。
  2. 多型 `component` prop 只對「host 即根節點」的白名單元件略過，僅 Angular；Vue 照比。
- **理由**：採建議。兩條規則都很窄、可以用測試鎖住，也讓卡片既有的 4 列粗粒度 deviation 退場。
- **後果**：FloatingButton 不進白名單，改為真的新增 `component` input（`'button' | 'a'`）。ModalFooter 的 `...Clicked`／`...Changed` 仍依 D-01 改名。
- **沒選**：Angular 改成函式 input；逐元件記 deviation。

### D-09 prefix／suffix 以外的 ReactNode、ReactElement prop

- **決定**：預設用投影，每個 slot 記一列精確 deviation（延續 accordion `actions` 的先例）。Modal 的 `extendedSplitLeftSideContent`／`extendedSplitRightSideContent` 例外，用同名的 `TemplateRef` input，因為元件本來就得自己畫分欄版面。
- **理由**：採建議。
- **適用**：Section 的 `contentHeader`／`filterArea`／`tab`；之後補元件再遇到同類 prop 時照此處理。
- **沒選**：一律加同名 `TemplateRef` input；harness 一律視為投影 slot。

### D-10 補上 React 的 bundle／flat prop 之後，現有投影寫法的去留

- **決定**：新增同名 input，投影保留為備援，input 優先。
- **理由**：採建議。不破壞現有樣板，有 MznEmpty 的先例。
- **範圍**：Modal 的 26 個 header／footer prop 與 `cancel`／`confirm`；PageFooter 的 `actions` 與 `dropdownProps`；ContentHeader 的 `actions`／`filter`／`utilities`。三個元件共用一個按鈕設定型別（比照 `EmptyActionConfig`）。
- **後果**：兩種寫法都要測試與文件。PageFooter overflow 類型照 React：沒傳 `dropdownProps` 就不畫那顆按鈕，現有畫面上那顆沒作用的按鈕會消失。
- **沒選**：新增 input 並移除投影；ContentHeader 的 filter 不做。
- **待確認**：ContentHeader 的 `filter` bundle 先試做；做不到完整對應時見 O-11。

### D-11 React 那一邊看起來不對的 diff

- **決定**：修 React，Vue 在同一個 PR 跟上，Angular 不動。
- **理由**：採建議。每一項都是 React 漏寫而不是設計，照抄到 Angular 會製造真的 bug。
- **範圍（107 筆）**：
  - 單值 Slider 把手的 aria-label「Slider Handler -1」（7 筆）
  - Calendar／TimePanel footer、UploadPictureCard 工具鈕、Pagination jumper 的 Button 沒有 `type`（38 筆）
  - Cascader 輸入框沒有 `role=combobox` 與 `aria-expanded`（46 筆）
  - 停用的 DropdownItemCard 沒有 `aria-disabled`（6 筆）
  - ContentHeader 返回鈕的 span 帶 `type=button`（3 筆）
  - Table 表頭與本體的拖曳欄／展開欄順序相反（2 筆）
  - 裁切尺寸文字拆成 5 個 text node 造成 1/64px 差（4 筆；先在瀏覽器確認原因再改）
  - TextField story 有鍵盤處理卻沒有 `tabIndex`（1 筆）
- **後果**：動到已發行的 React（1.14.0）與 Vue。使用者的 snapshot 或以 aria-label 查詢的測試可能要更新；form 內這些按鈕不再誤送出表單。每一項走 `fixing-mezzanine` 的跨框架流程並重跑 `yarn parity:vue`。
- **沒選**：Angular 照抄 React；逐項決定；記 deviation。

### D-12 React 型別接受、元件卻從不使用的 prop

- **決定**：收窄 React 與 Vue 的型別。
- **理由**：採建議。這些是 Omit 清單漏列，改型別最小也最誠實。
- **範圍（40 筆）**：AutoComplete 10 個；DatePicker、TimePicker 各 4 個；DateTimeRangePicker 7 個；Cropper 外層 11 個；AlertBanner `duration`／`maxCount`；Radio `segmentedStyle`；DropdownItem `sameWidth`。
- **後果**：穩定版 React 的型別變嚴，傳了這些無效 prop 的專案升級後出現 TypeScript 錯誤；Cropper 匯出的 `CropperPropsBase` 會縮小。
- **注意**：這與 pitfall F3、F4「讓它生效」的既有方向相反，而且 Angular 的 MznDateTimePicker 已讓 `forceShowClearable`、`hoverValueLeft` 真的生效。若實作時發現某個 prop 在 Angular 已經生效，停下來問，不要自行決定哪一邊改。
- **沒選**：三套都改成真的生效；拆開處理；Angular 補同名無作用 input。

### D-13 `value="[object Object]"` 洩漏

- **決定**：推翻先前「記為 deviation」的決定，改修 React 的 SelectTrigger，Vue 拿掉刻意重現的綁定。
- **理由**：採建議。根因只有一處，能同時清掉四個元件並收回粒度過粗的 5 列。
- **後果**：Cascader 11 筆、Pagination 2 筆、Table 之後浮出的 3 筆歸零。DEVIATIONS.md 現有的 select 4 列、auto-complete 1 列刪除；刪了之後被整列蓋住的其他屬性差異可能浮出，要逐一重跑。
- **沒選**：沿用並繼續加列；harness 忽略非表單元素上的 value 屬性。

### D-14 照 React 修正、但現有畫面看得出來的變化

- **決定**：版面與 DOM 類整批核可，可以直接動工，每個 PR 內文逐項列出畫面變化。行為類動工前逐項問。
- **理由**：採建議。行為類會改變使用者的操作方式，各自也有做法要談。
- **版面與 DOM 類（約 120 筆，已核可）**：關閉的 Layout 側欄不再佔 240px；沒有 logo 的 NavigationHeader 不留 28px 空位；ContentHeader 少掉空白間距；Slider 刻度文字移到軌道下方置中；Breadcrumb 不再自動補 id；非圖片的 minor 圖卡不渲染；以及同類的小幅位移（Section 標題位移 4px、PageFooter 多一個空 ButtonGroup、通知抽屜與 portal host 不佔版面、Drawer 的 class 移到 backdrop 根節點、Popper 改用 transform 定位）。
- **行為類（約 160 筆，逐項問）**：見 O-06 到 O-10。
- **沒選**：整批核可；全部逐項問。

### D-15 React 的行為本身有疑慮時

- **決定**：Angular 先照抄 React 現況，疑慮逐項列為三套一起處理的後續議題。
- **理由**：採建議。每一項要修都是 React 的 API 或行為變更，範圍大。
- **範圍（45 筆）**：TextField 外框預設 `role="textbox"`（14 筆）；Layout 側欄的 aria-label 寫死英文（6 筆）；SelectionCard 不設 selected class（20 筆）；Tab 的 All story 最後一組沒有 active 分頁（4 筆）；Input 的 `clear`（1 筆）。
- **細節**：Input 的 `clear` 新增為「內建清除之後才發出」的 output，與 React「傳了就取代內建清除」的語意不同處寫進 JSDoc。
- **後果**：Angular 繼承這些行為。SelectionCard「readonly 且 checked 看起來未選取」擁有者沒有提出異議，視為接受，並列入後續議題。
- **沒選**：先修 React 與 Vue；Angular 不改並記 deviation。

### D-16 與 React 不同的預設值

- **決定**：全部改成 React 的預設。
- **理由**：採建議。趁 rc 一次對齊。
- **範圍**：AutoComplete 移除 `clearable` input（有值就能清除）；Table 欄位標題選單 `bottom-end` 改 `bottom-start`；AutoComplete `searchDebounceTime` 0 改 300；PageFooter `supportingActionType`；DropdownItemCard `toggleCheckedOnClick`；Pagination jumper `pageSize` 10 改 5；ModalFooter 按鈕文字不再預設中文；Tooltip `mouseLeaveDelay` 的單位。實作時發現清單外的預設值差異，照同一原則處理並在 PR 列出。
- **後果**：現有畫面會變；`[clearable]` 綁定編譯失敗。每一個改動都要進 `breaking-changes.md` 與 release note。
- **沒選**：只改問過的兩項；都不改、全部寫 default 列。
- **待確認**：先前核可保留的兩個預設值是否一併改，見 O-14。

### D-17 React 用 cloneElement 塞給子元件的值

- **決定**：四處都用 DI token：父層提供，直屬子元件沒有自己設值時讀取。
- **理由**：擁有者未說明（當時的建議是只做有 diff 的 Description）。
- **範圍**：Description 把 `size` 給直屬的 Badge／Button（17 筆）；Section 強制子 ContentHeader／FilterArea 為 sub；PageHeader 強制為 main；FilterArea 把 `size` 傳給每個欄位。
- **後果**：現有畫面中沒指定 size 的子元件會跟著父層改變。新增數個跨元件 token（先例：`MZN_BUTTON_GROUP`）。必須限制在直屬子元素，React 只注入直屬 child。後三處沒有 diff，要靠單元測試與瀏覽器檢查驗證。
- **沒選**：只做 Description；只改 story。

### D-18 React 沒有的 Angular 專屬 story

- **決定**：平台專屬的示範保留，其餘改掉。
  - 保留：Input 的「Form Binding」（記一列只影響該 story 的 `extra` deviation）、`Internal/Picker` 的 7 個 story。
  - 改掉：Tab、Pagination 各 2 個只用來餵手寫 API 表的隱藏 story，改由 `<ArgTypes of={元件 class}>` 產生，手寫說明搬進 JSDoc；Transition 的「Collapse」改為在 React 與 Vue 補同名 story。
- **理由**：採建議。Form Binding 示範的是 Angular 才有的用法（CVA），`extra` 列的抑制範圍剛好只有那一個 story。
- **後果**：新的 Collapse story 第一次被比較，可能帶出新的 DOM diff。
- **沒選**：一律不留；harness 以標籤排除 story。

### D-19 Table 虛擬捲動

- **決定**：用 `@tanstack/angular-virtual`。
- **理由**：採建議。與 React、Vue 同一個引擎，列範圍與 padding 列可以對齊。
- **已查證**：2026-12-23 `npm view`：6.2.4 版的 peer 是 `@angular/core >=20.0.0`，涵蓋本套件要求的 `>=21.0.0`；相依 `@tanstack/virtual-core`。
- **後果**：`@mezzanine-ui/ng` 新增一個相依套件。
- **沒選**：`@tanstack/virtual-core`；`@angular/cdk/scrolling`；自己寫。

### D-20 picker 的 `fadeProps`

- **決定**：實作。picker 面板套上 `mznFade`、新增 `fadeProps`，刪除 date-time-picker 那一列 deviation，並修改 CLAUDE.md 與 SKILL 的例外說明。
- **理由**：採建議。當初無法實作的理由已不存在，那一列本身也要求補上。
- **後果**：使用者會看到所有 picker 面板開關多了淡入淡出。離場動畫期間面板要保持掛載，必須和 PR 578「只在開啟時渲染」及 pitfall F22 一起設計。排在 D-22 之後。
- **沒選**：維持例外並改成精確列。

### D-21 Message／NotificationCenter 的 service

- **決定**：service 自動掛載容器，新增 MznNotificationCenterService，補上離場動畫，MznMessage 的 API 照 React 收斂；同一批把 Message 與 AlertBanner 的 notifier 分開。
- **理由**：採建議。這是功能缺口而不只是 diff，三組相關修正動的是同一段移除流程。
- **後果**：已經自己渲染訊息容器的畫面會重複顯示，必須刪掉自己那一段；訊息從瞬間消失變成滑出後才消失；`messageKey`、`closed` 不再是公開 API。超過一天。
- **沒選**：提供空容器並以加法補齊；只改 story。

### D-22 關閉狀態的浮層

- **決定**：在元件層修。MznPopper 關閉時把 host 移出 DOM；transition directive 在 React 會卸載的時機隱藏，補上 `lazyMount` 與 `appear`；卸載判斷從 MznBackdrop 移到 Modal／Drawer／MediaPreviewModal。
- **理由**：採建議。根因在共用元件，只有這樣每個呼叫端都得到 React 的 DOM，內容狀態也不會因關閉而重置。
- **第一步**：先在瀏覽器確認 Modal／Drawer 目前有沒有開關動畫。讀程式碼懷疑沒有；若確實沒有，那是獨立的 bug，也是這項的前置。
- **後果**：動到 14 個內部使用處，數天。關閉的獨立 Backdrop 內沒有自己加 `@if` 的投影內容會在關閉時出現。
- **退路**：試做後搬動 host 風險過高時，停下來回報並請擁有者改選折衷（Popper 留空 host、transition 用 `display:none`）。不要自行改走退路。
- **沒選**：呼叫端各自 `@if`；折衷。

### D-23 MznTooltip 帶前綴的 input 名稱

- **決定**：維持 `tooltip` 前綴，認定為平台限制，8 個名稱各記一列精確 deviation。新增的 `anchor`／`container`／`placementChange` 也用前綴名稱（`tooltipAnchor` 等）並各記一列。
- **理由**：採建議。React 的 Tooltip 是包在外面的元件，Angular 的是掛在觸發元素上的指令；`packages/ng` 有 21 個檔案宣告 `open`、18 個宣告 `options`，同元素同名 input 會互相綁定。
- **沒選**：改成 React 名稱；欄位改名而綁定名用 alias。

### D-24 ContentHeader 的響應式隱藏

- **決定**：MznContentHeaderResponsive 改成 directive，把斷點 class 加在子元素本身；移除 MznInput host 的 inline `display:block`；從 `@mezzanine-ui/ng/content-header` 匯出這個 directive。
- **理由**：採建議。斷點維持單一來源（core）；div host 預設就是 block。
- **後果**：放在 span 或自訂元素上的 `mznInput` 會變成 inline。動到共用元件。
- **必要驗證**：修改前後都要在低於 1080px 的視窗實測，並在瀏覽器驗證 Input。「inline display 會蓋過斷點 class」目前只在程式碼確認（`packages/ng/input/input.component.ts` 的 host 綁定），尚未在瀏覽器驗證。
- **沒選**：directive 自己隱藏 host；core 的斷點 class 加 `!important`；保留外層 div 並記 deviation。

### D-25 host 元素結構做不出 React 的 DOM

- **決定**：改元件結構做出相同的 DOM。
  - UploadItem：錯誤訊息插成 host 的兄弟節點。
  - OverflowCounterTag：host 改成 button（用法變成 `<button mznOverflowCounterTag>`）。
  - TagGroup：群組內的 MznTag 讓 host 當外層 span、tag 畫在內層；`transition="fade"` 要真的生效。
- **理由**：採建議。只有它是修正而不是解釋；2026-04-14 核可的 upload-item deviation 列寫錯欄位、從未生效，等於那個差異一直沒有被處理。
- **後果**：使用端寫在 host 上的 class／樣式落點會變；群組內的 `<button mznTag>` 要改成 `<span mznTag>`。
- **必要驗證**：三項都先做原型與單元測試，再在真實瀏覽器驗證。哪一項行不通，就單獨停下來請擁有者改選，不要自行改用 harness 規則或 deviation。
- **沒選**：harness 窄規則與改正 deviation 列；TagGroup 改 React 與 Vue。

### D-26 量測方式造成的 diff

- **決定**：改 harness，也攔截以 fetch 取得的遠端圖片，並等請求結束再快照；Angular story 補上 Loading 佔位。Scrollbar 的次像素差先在瀏覽器量測，能用 story 對齊就不加容差。
- **理由**：採建議。這是把既有的遠端圖片規則補完整，React 不用動，也終於能比對真正的 Upload DOM。
- **後果**：Upload 會浮出新的、真實的 diff，總數先升。
- **不做**：不得用全域次像素容差處理，除非另外取得核可。
- **沒選**：只改 story；harness 加次像素容差。

### D-28 沒有 diff 的 React bug，以及 NavigationUserMenu

- **決定**：React 的 bug 不納入這次，各自另案；計劃檔列出清單與重現方式。NavigationUserMenu 視為 React 的不一致，Angular 維持滑鼠與鍵盤選取後都關閉。
- **理由**：採建議。這些和 parity 歸零沒有相依關係。
- **清單**：見 `beyond-the-report.md`。
- **沒選**：納入這次、三套一起修；Angular 選單照 React 改成滑鼠選取後不關。

---

## 三、待確認事項（動工前要問）

做到相關工作包時，停下來問擁有者，等回答後才動工。提問時列出選項與後果，建議與理由分開寫。

| 編號 | 事項                                                                                                                                                                         | 來源           | 什麼時候問                          |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------- |
| O-01 | Navigation 的資料驅動 `items` input 要不要移除（移除後要改寫成投影的 option）                                                                                                | D-02 (3)       | 做 Navigation 的 API 收斂前         |
| O-02 | MultipleDatePicker 的 `mode`：有沒有專案用非 day 模式的多選                                                                                                                  | D-02 (3)       | 做 picker 家族的 API 收斂前         |
| O-03 | DateTimePicker 左右輸入框各自的 10 個 output 要不要移除                                                                                                                      | D-02 (3)       | 同上                                |
| O-04 | UploadItem 的 `fileName`／`thumbnailUrl`（連同 `UploadFile.name`／`thumbnailUrl`）要不要移除                                                                                 | D-02 (3)       | 做 Upload 的 API 收斂前             |
| O-05 | Radio 的 `name`：移除，還是改在 React 與 Vue 補上 flat `name`（Checkbox 已有）                                                                                               | D-02 (3)       | 做 Radio 前                         |
| O-06 | Table 拖曳改成只有圖示可拖並支援鍵盤排序：做法與把手範圍                                                                                                                     | D-14 行為類    | 做 Table 鍵盤拖曳前                 |
| O-07 | resizable 表格在最後一欄與控制欄多出調整把手                                                                                                                                 | D-14 行為類    | 做 Table resize 把手前              |
| O-08 | RangeCalendar 跨過停用日期的範圍不可選（移植 `useRangeScan`）                                                                                                                | D-14 行為類    | 做 RangeCalendar 前                 |
| O-09 | FilterArea 收合行的欄位離開 DOM（原生 form 送出不再包含那些欄位）                                                                                                            | D-14 行為類    | 做 FilterArea 前                    |
| O-10 | Checkbox `editableInput` 不再自動補 placeholder 與 id／name                                                                                                                  | D-14 行為類    | 做 CheckboxGroup／Checkbox 前       |
| O-11 | ContentHeader 的 `filter` bundle 做不到完整對應時，要做子集還是記精確 deviation                                                                                              | D-10           | 試做之後、確定做不到時              |
| O-12 | 公開的 MznDropdown 按鈕組是否改成依事件綁定判斷（目前依 `actionClearText`／`actionText`）                                                                                    | D-05           | 做 DropdownAction 前                |
| O-13 | harness 不比對的子元件（MznRangeCalendar、MznModalHeader、MznBreadcrumbItem 等）裡的非 React 名稱，要不要在同一批 rc 一併改名                                                | D-01、P-02     | 第一批破壞性 rc 動工前              |
| O-14 | 先前核可保留的兩個預設值（popper `disablePortal`、media-preview-modal `disableCloseOnBackdropClick`）是否也改成 React 的預設                                                 | D-16           | 做預設值對齊前                      |
| O-15 | accordion `expandedChange`、textarea `valueChange` 這兩列已核可的 deviation，是否依 D-03 一併改名                                                                            | D-03           | 做值變更類 output 改名前            |
| O-16 | 共用根因都合併之後，要不要對彼此獨立的元件併行                                                                                                                               | P-08           | 共用根因都合併時                    |
| O-17 | 12 月初提出、仍未回答的已知缺口是否納入：Dropdown 關閉時方向鍵打不開、Tooltip 文字晚到、Dropdown 載入列捲動、user menu 缺 `inputPosition`／`isMatchInputValue`／`scrollbar*` | 先前的 backlog | 做 Dropdown／Tooltip／Navigation 前 |
| O-18 | 破壞性變更每一批 rc 的切法與版本號                                                                                                                                           | D-01           | 第一批破壞性 PR 準備合併時          |
| O-19 | 擴充 harness 的後續提案（預設開啟的 story、子元件 API 比對、Angular argTypes 比對）要不要做                                                                                  | P-02           | 報告接近歸零時逐項問                |

擁有者回答「還不知道」是正常的：保留在這張表，並在 `work-packages.md` 把相關工作包標為等待中，先做不被擋住的項目。

---

## 四、量測後才能定案的事項

這些項目的做法已決定，但前提還沒在瀏覽器驗證。驗證結果與預期不同時，停下來回報。

| 項目                                                          | 要量測什麼                                             | 相關決策                          |
| ------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------- |
| Modal／Drawer／Backdrop 是否已經沒有開關動畫                  | 在 Angular Storybook 實際開關一次                      | D-22                              |
| MznInput host 的 inline display 是否蓋過斷點 class            | 低於 1080px 的視窗                                     | D-24                              |
| UploadItem 以 ViewContainerRef 插入兄弟節點                   | 原型加 spec（建立、銷毀、`@for` 重排）                 | D-25                              |
| TagGroup 內 MznTag 自己產生外層 span                          | 原型加真實瀏覽器量測                                   | D-25                              |
| OverflowCounterTag host 改成 button 後 tooltip 佔位節點的位置 | 重跑 overflow-tooltip 與 multiple-date-picker 兩份報告 | D-25                              |
| MznPopper 改用 transform 後的矩陣值                           | 與 React 逐值比對；8 個使用 mznPopper 的元件都要看     | D-14                              |
| 名為 `style` 的 signal input 是否可用                         | 編譯並在瀏覽器確認                                     | Backdrop 的 className／style 轉傳 |
| Scrollbar 0.01px 的文字寬度差                                 | 真實瀏覽器量文字寬度；成因未證實                       | D-26                              |
| 裁切尺寸文字的 1/64px 差                                      | 確認是 text node 切分造成                              | D-11                              |
| Table 拿掉分頁外層後會浮出的 diff 數                          | 重跑 table 報告                                        | P-04                              |
| MznAutocomplete 的 `(select)` 是否會收到原生 select 事件      | 單元測試                                               | D-03                              |

---

## 五、不需要擁有者決定、已有依據的做法

| 主題                                         | 做法                                                                                                    | 依據                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Output 的目標名稱                            | React 的 `onXxx` 對應去掉 on、首字小寫的 output                                                         | `architecting-angular-components` SKILL 的命名規範 |
| React 有 bundle 或 flat prop、Angular 缺少   | 以加法補上同名 input，flat 覆寫 bundle，既有寫法不動                                                    | 同上；先例 MznEmpty                                |
| 需要區分「未設定」與「明確為 false」的 input | 宣告為 `input<boolean \| undefined>(undefined)`                                                         | SKILL；先例 MznCheckbox.disabled                   |
| 修 React 時 Vue 怎麼辦                       | 三套一起找、同一個 PR 修完，commit 順序 core → react → vue → ng，跑 `yarn parity:vue`                   | `fixing-mezzanine` pitfall F1                      |
| Angular story 與 React story 不一致          | 以 React 的 story 為準逐字鏡像；React 有而 Angular 沒有的直接移植                                       | 根目錄 CLAUDE.md                                   |
| 使用者感覺不到的 Angular 修正                | 屬性、包裝元素、class 名稱、DOM 順序直接改，交付時完整列出                                              | 擁有者的通用規則                                   |
| 未對外匯出的內部元件                         | MznDropdownItem、MznDropdownAction、MznInputSelectButton 的改名不算破壞性，直接對齊                     | 各自的 `index.ts` 沒有匯出                         |
| 把 class／style 傳到不是 host 的根節點       | 用名為 `className`（必要時加 `style`）的 input 轉套                                                     | 既有先例；harness 兩邊都略過這兩個名稱             |
| 破壞性變更怎麼公告                           | rc 版 release note 的 Breaking Changes 區塊，乾淨的改名用 Before／After 對照表                          | `release-notes` SKILL                              |
| 只有預設值不同時怎麼記錄                     | Kind 為 `default` 的列，不抑制任何 diff                                                                 | DEVIATIONS.md 開頭的說明                           |
| picker 關閉時的面板與檢視狀態                | 面板只在開啟時渲染；DatePicker、MultipleDatePicker、DateTimePicker 保留月份與檢視，DateRangePicker 重置 | PR 578；pitfall F22                                |
| 每個修正的工作流程與驗證                     | 沿用 `fixing-mezzanine`                                                                                 | 該 SKILL                                           |

---

## 六、這次被推翻的先前決定

| 先前的決定                                                              | 現在的決定                      | 題號 |
| ----------------------------------------------------------------------- | ------------------------------- | ---- |
| 2026-12-03：新增 React 名稱，舊 output 保留並標 deprecated              | 現在移除                        | D-01 |
| Select、AutoComplete 的 `value="[object Object]"` 洩漏記為 deviation    | 改修 React 與 Vue，刪除那 5 列  | D-13 |
| `fadeProps` 屬於明文例外、記 deviation                                  | 實作，並修改 CLAUDE.md 與 SKILL | D-20 |
| 2026-04-14：UploadItem 錯誤訊息的位置記為 deviation（該列實際從未生效） | 改元件結構                      | D-25 |
| accordion `expandedChange`、textarea `valueChange` 記為 deviation       | 尚未決定，見 O-15               | D-03 |
