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
- **補充**：以 story 對齊為主的多元件工作包怎麼切 PR，見 P-09。

### P-09 多元件工作包的 PR 切法（2026-12-23，原 O-28）

- **更新**：「一包開一個 PR」已由 P-12（2026-12-29）取代；每個元件一個 commit 不變。
- **決定**：WP-01、WP-03、WP-05、WP-06、WP-08、WP-11 這類以 story 對齊為主、跨多個元件的工作包，一包開一個 PR、每個元件一個 commit。PR 內文依 P-04 的逐筆標記分元件列出。其餘工作包仍照 P-08。
- **理由**：採建議。這幾包以 story 對齊為主，回歸風險低；照 P-08 字面約 25 個 PR，每個都要重錄 baseline。
- **注意**：WP-01、WP-03、WP-06、WP-11 各含少量元件修正，不是純 story；元件修正與 story 對齊分開 commit。
- **沒選**：照 P-08 字面，每個元件一個 PR。

### P-10 根目錄 `CLAUDE.md` 對 deviation 抑制方式的說明（2026-12-28，原 O-40 的第 45 行）

- **決定**：隨 WP-29 的 PR 582 改寫第 45 行：DOM 類比對 `(component, story, kind)` 三元組，API 類另外比對 `Member` 欄的成員名稱，沒寫成員名稱會報錯。
- **理由**：採建議。改動只有一句；這句話對 API 類已經不成立，規則檔和 harness 在同一個 PR 生效就沒有不一致的空窗。
- **後果**：之後的 session 從 `CLAUDE.md` 就能讀到新格式，不必先撞到 harness 的錯誤。
- **沒選**：先不動，留給 WP-84 一次整理。
- **還沒決定**：O-40 的另一半（第 76 行，`yarn parity:stories` 是否檢查 Angular）與 WP-80 有關，仍留在待確認事項。

### P-11 harness 的工作合併成一個 PR（2026-12-28）

- **決定**：harness（`tools/parity`）的工作不再一個工作包一個 PR。還沒做的 harness 工作包（WP-42、WP-79、WP-80）接在 WP-28 的 PR 584 上一起完成；之後再有 harness 變更，同一批也收在同一個 PR。
- **理由**：擁有者的說法是「harness 的問題可以在同一個 PR 解決，比較乾脆」。先修 harness 再修元件的順序不變。
- **取代**：SKILL「harness 變更各自成一個 PR」那一條，以及 P-08「政策類變更每條政策一個 PR」對 harness 規則的適用。P-08 對元件修正（一個元件或一個共用根因一個 PR）不變。
- **不變的要求**：每一條 harness 規則仍要有擁有者核可、限定 target、在 `tools/parity/__tests__/` 有測試；PR 內文依 P-04 逐筆標記 new，而且要分工作包列出，讓「靠規則歸零」「解開遮蔽」各自算得出來。
- **做不到的部分**：WP-80「加進 CI」那一步要等 Angular 缺的 story 補齊（WP-12、WP-38、WP-64、WP-69、WP-75），不在這個 PR。

### P-12 小型工作包合併成一個 PR（2026-12-29）

- **決定**：不再一個工作包一個 PR。像 WP-06、WP-07、WP-08 這樣的小型工作包，放在同一個 PR。
- **理由**：擁有者的說法是「一個工作包 = 1 PR 太慢了」。
- **取代**：P-09 的「一包開一個 PR」，以及 P-08 對小型元件修正的「一個元件或一個共用根因一個 PR」。
- **不變的要求**：每個元件一個 commit，元件修正與 story 對齊分開 commit；PR 內文分工作包列出結果，每一筆 new 依 P-04 標記。合併的那一批只重錄一次 baseline，收尾跑一次整輪 `yarn parity:all --baseline`，總數用實測值。
- **補充（2026-12-30）**：擁有者再次要求，可以一起放的工作包就一起執行，「才不會一直開 PR + 重錄 baseline」。挑工作包時先找能同批的，不限工作量 S；D-38 到 D-40 那一批就包含 harness 規則、破壞性不外露的內部改名與跨三個框架的修正。
- **執行時的預設（擁有者沒有逐項說，可以推翻）**：合併的對象是工作量 S、門檻「可直接動工」、彼此沒有依賴的工作包。破壞性 API 變更、動到共用內部元件的修正、跨 React／Vue 的修正仍各自一個 PR，因為它們要分開 review，或要附不同的驗證結果。

---

## 二、修正方向的決策

### D-01 破壞性改名／移除的出貨方式

- **決定**：現在就改，集中在少數幾個 rc 出貨。已標 `@deprecated` 的舊名（`closed`、`dateChanged`、`cleared`…）一併移除。
- **理由**：採建議。`@mezzanine-ui/ng` 還在 rc（1.0.0-rc.32），每個舊名都有等價的 React 名稱。
- **後果**：使用端綁舊名的樣板會編譯失敗（機械式改名）；release note 要附新舊對照表，來源是 `breaking-changes.md`。這推翻了 2026-12-03 三個 commit（96e0c1d2、94315083、8ca599ec）「新增 React 名稱、舊名照發」的過渡期，當時為舊名寫的測試要一併刪除。
- **沒選**：保留到指定版本；harness 略過 `@deprecated`；逐元件寫 deviation。
- **每一批的切法**：見 D-64。

### D-02 Angular 自創、React 沒有的 input／output

- **決定**：分三類處理。(1) 沒有任何作用的，移除。(2) React 有等價寫法的，移除。(3) 移除會失去功能的，做到該元件時逐項問。
- **理由**：採建議。(3) 每一項都是拿掉使用者現在做得到的事。
- **(1) 的範圍**：Navigation `collapsedPlacement`；AutoComplete、MultipleDatePicker、BaseCard 的 `active`。TimePanel `cellHeight` 當時也列在這一類，但它其實有作用，見 D-29。
- **(2) 的範圍**：Table `emptyText` 與 `selectedRowKeys`／`sortChange` 等簡寫；DatePicker `quickSelect` 等 3 個 flat（React 走 `calendarProps`）；MultipleDatePicker `cancelText`／`confirmText`；`hostClass`／`extraClass`（改為 `className`）；InlineMessage、ButtonGroup 的 `role`；Popper 5 個 flat（React 是 `options` bundle）；Uploader `fillWidth`；TextField `hoveredChange` 等內部狀態 output。
- **(3) 的範圍**：見 O-01 到 O-04；Radio 的 `name`（原 O-05）見 D-45。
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

- **決定**：API 類的列改為比對成員名稱，改寫現有各列，extractor 改讀 input 的 alias；浮出的差異納入這次修。精確列的格式見 D-31。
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
- **2026-12-30 修訂**：DateTimeRangePicker 的 `onHover`、`onLeave` 改成真的生效（D-46），不從型別移除；DateTimePicker 納入收窄範圍（D-47）。

### D-13 `value="[object Object]"` 洩漏

- **決定**：推翻先前「記為 deviation」的決定，改修 React 的 SelectTrigger，Vue 拿掉刻意重現的綁定。
- **理由**：採建議。根因只有一處，能同時清掉四個元件並收回粒度過粗的 5 列。
- **後果**：Cascader 11 筆、Pagination 2 筆、Table 之後浮出的 3 筆歸零。DEVIATIONS.md 現有的 select 4 列、auto-complete 1 列刪除；刪了之後被整列蓋住的其他屬性差異可能浮出，要逐一重跑。
- **沒選**：沿用並繼續加列；harness 忽略非表單元素上的 value 屬性。

### D-14 照 React 修正、但現有畫面看得出來的變化

- **決定**：版面與 DOM 類整批核可，可以直接動工，每個 PR 內文逐項列出畫面變化。行為類動工前逐項問。
- **理由**：採建議。行為類會改變使用者的操作方式，各自也有做法要談。
- **版面與 DOM 類（約 120 筆，已核可）**：關閉的 Layout 側欄不再佔 240px；沒有 logo 的 NavigationHeader 不留 28px 空位；ContentHeader 少掉空白間距；Slider 刻度文字移到軌道下方置中；Breadcrumb 不再自動補 id；非圖片的 minor 圖卡不渲染；以及同類的小幅位移（Section 標題位移 4px、PageFooter 多一個空 ButtonGroup、通知抽屜與 portal host 不佔版面、Drawer 的 class 移到 backdrop 根節點、Popper 改用 transform 定位）。
- **行為類（約 160 筆，逐項問）**：見 O-08；Table 的拖曳與調整把手已回答，見 D-61、D-62；Checkbox 的 `editableInput` 已回答，見 D-42；FilterArea 收合的行已回答，見 D-58。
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

- **決定**：四處都用 DI token：父層提供，直屬子元件沒有自己設值時讀取。Section 與 PageHeader 兩處後來改為強制覆寫，見 D-30。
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
- **補充（2026-12-30，做 WP-63 時量測）**：當時以為 React 會淡入，實際上 React 的面板只有淡出，Vue 兩者都沒有。三個框架改成都淡入淡出，見 D-54。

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
- **補充（2026-12-30，做 WP-68 時確認）**：MznPopper 照原決定移出 DOM，不走退路。原型找到一個限制：原地渲染的 popper 若是 `@for` 每一項的第一個節點，在它前面插入項目時 Angular 會拋 `NotFoundError`。套件內沒有這種寫法，portal 模式原本就有同樣的限制；寫進元件文件，避開的方式是把觸發元素寫在 popper 前面。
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

### D-29 TimePanel 的 `cellHeight`（2026-12-23，原 O-45）

- **決定**：照 D-02 移除 MznTimePanel 的 `cellHeight`。
- **背景**：D-02 當時把它列在第 1 類「沒有任何作用」，實際上它會傳給三個 column，決定格高與捲動位置（`time-panel.component.ts:61、70、79`、`time-panel-column.component.ts:44-65、163`）。擁有者知道這一點之後仍選擇移除。
- **理由**：採建議。React 的 TimePanel 沒有這個 prop（只有內部的 `TimePanelColumn` 有，預設讀 CSS 變數）；套件內只有 spec 設定它。
- **後果**：`[cellHeight]` 綁定編譯失敗。自訂格高改設 CSS 變數 `--mzn-spacing-size-element-loose`；它是共用的 spacing token，覆寫會連帶影響面板內其他用到它的間距。要寫進 `breaking-changes.md`。
- **必要測試**：預設格高下，作用中的單位仍會捲動到定位。
- **沒選**：保留並記一列精確 deviation。

### D-30 Section、PageHeader 對子元件 size 的覆寫（2026-12-23，原 O-32）

- **決定**：這兩處照 React 由父層強制覆寫：Section 把直屬的 ContentHeader、FilterArea 設為 `sub`，PageHeader 把直屬的 ContentHeader 設為 `main`，不看子元件自己設的值。Description 與 FilterArea 兩處維持 D-17 的「直屬子元件沒有自己設值時讀取」。
- **背景**：D-17 把四處寫成同一種機制，但 React 只有 Description（`Description.tsx:73-77`）與 FilterArea（`Filter.tsx:121-140`）是子元件有值就不覆寫；Section（`Section.tsx:86、96`）無條件覆寫，PageHeader（`PageHeader.tsx:64-75`）印出警告後覆寫。
- **理由**：採建議。照 D-17 的字面套到這兩處，會讓 Angular 多出一個 React 沒有的行為。
- **後果**：Section、PageHeader 裡自己設了其他 size 的子元件，設定會失效。token 要能表達「強制」與「沒設才讀」兩種。PageHeader 比照 React 在子元件設了其他 size 時印出警告。
- **必要測試**：子元件自己設了 size 時，Section、PageHeader 仍採用父層的值；Description、FilterArea 採用子元件自己的值。
- **沒選**：照 D-17 的字面，子元件自己的值優先。

### D-31 精確 deviation 列的格式（2026-12-23，原 O-20）

- **決定**：
  1. `DEVIATIONS.md` 新增一欄 `Member` 寫成員名稱，既有的 API 列全部補上。
  2. React 有 X、Angular 有 Y 的改名寫成一列，同時蓋住這兩筆。
  3. `DEVIATIONS-VUE.md` 同步改成同一種格式。
  4. 沒有寫成員名稱的 API 列直接報錯。
  5. 改寫後沒有對應 diff 的既有列（例如 checkbox 的 `editableInput.*`）留作不抑制任何 diff 的紀錄，比照 `default`、`ignored` 兩種 kind。
- **理由**：採建議。現有的 `upload | missing | style` 與 `checkbox-group` 兩列就是寫錯之後無聲失效，報錯能避免再發生；React／Angular 兩欄混有說明文字，從中解析名稱容易誤判；留作紀錄的列記的是 bundle 內部的已知差異。
- **後果**：`DEVIATIONS-VUE.md` 現有 3 列要改寫。第 5 點的列不能再用會抑制的 kind（否則會因第 4 點報錯），要換成不抑制的 kind。一列寫兩個名稱時 `Member` 欄的寫法、第 5 點用哪一個 kind，實作時定下，寫進兩個檔的檔頭說明與 PR 內文。
- **必要測試**：`tools/parity/__tests__/`：寫明成員的列只抑制該成員；一列兩個名稱時兩筆都被抑制；沒有成員名稱的 API 列報錯；紀錄用的列不抑制任何 diff；Vue 目標的既有抑制不變。
- **沒選**：沿用 React／Angular 欄並解析；改名拆成兩列；只有 Angular 用新格式；缺成員名稱時視為不抑制；刪除沒有對應 diff 的舊列。

### D-32 CropperElement 的 `component`（2026-12-28，原 O-42）

- **決定**：不列入 D-08 的白名單。改為收窄 React 與 Vue 的型別，拿掉 CropperElement 的 `component` prop，併入 WP-73；Angular 不動。
- **背景**：React 的 `CropperElementComponent` 只有 `'canvas'` 一個合法值（`packages/react/src/Cropper/typings.ts:5`），`component` 套在外層 `div` 裡面的節點上（`CropperElement.tsx:1190`）；Vue 照樣鏡像（`packages/vue/cropper/cropper-element.vue:162`）；Angular 的 `[mznCropperElement]` host 對應外層 `div`，`<canvas>` 固定寫在樣板裡（`cropper-element.component.ts:92`）。這個 prop 在三套都換不了任何東西。
- **理由**：採建議。根因在 React 的型別：只有一個合法值的多型 prop 沒有多型可言，性質與 D-11、D-12 相同；白名單可以維持「host 即根節點」這個客觀條件。
- **後果**：動到已發行的 React 與 Vue 型別，寫了 `component="canvas"` 的使用端會出現 TypeScript 錯誤（這個寫法原本就等於沒寫）。cropper-element 的 `input.component` 留在報告上直到 WP-73；WP-28 的範圍縮為 3 筆，白名單定案為 Button、Typography、Cropper。
- **注意**：外層 Cropper 的 `component`（`'div' | 'span'`）不在這題的範圍，它真的能換標籤，已由 D-08 的白名單處理。
- **沒選**：仍列入白名單（白名單的定義要改成明列清單）；記一列精確 deviation。

### D-33 P-07 的比對對象（2026-12-28，原 O-34）

- **決定**：
  1. **notifier**：不比對，明文記錄。P-07 的五個元件實際補上四個。
  2. **transition**：React 的 Collapse、Fade、Rotate、Scale、Slide、Translate 各自對 Angular 同名的 directive，一份報告比六對，浮出的差異納入這次修。
  3. **anchor**：比 React 的 `Anchor`（story 的主元件）對 MznAnchorGroup。
- **理由**：三項都採建議。notifier 的 service 方法和 React 的 props 不是同一種 API，硬比只會產生沒有意義的 diff；transition 一對一才比得到真正對應的東西，取聯集會讓個別 directive 多出或缺少的成員互相抵消；`Anchor` 才是 story 的主元件，比 `AnchorGroup` 的話 `Anchor` 仍然沒人看。
- **後果**：總數先上升。transition 的報告裡，成員名稱帶配對的前綴（`input.Fade.lazyMount`），之後要為它寫精確 deviation 列時 `Member` 欄也要寫這個帶前綴的名稱。anchor 浮出的成員（`autoScrollTo`、`disabled`、`href`、`title`、`click`）是補 Angular 元件還是記精確列，做到 anchor 時再問。
- **範圍**：對應表只作用於 Angular 目標。form 與 group 在 Vue 目標同樣沒被比到（React 端的檔名也對不上），這次沒有動，記在 WP-79 的卡片上。
- **沒選**：notifier 為 service 寫擷取規則；transition 只比基底對聯集、或不比對；anchor 比 `AnchorGroup`。

### D-34 React 有、Angular 已核可不移植的 story（2026-12-28，原 O-39）

- **決定**：`yarn parity:stories` 的 Angular 檢查直接讀 `DEVIATIONS.md`：kind 為 `missing`、story 欄是實際 story 名稱的列，視為「已核可不移植」，不回報為缺少。不另外維護允許清單。
- **理由**：採建議。同一列本來就是瀏覽器 harness 用來抑制「整個 story 不存在」的依據，兩個檢查讀同一個來源，不會記在兩個地方。
- **後果**：腳本多解析一個檔，跟著 D-31 的表格格式。`WithNextImageComponent` 由 2026-04-18 那一列涵蓋。P-06 的允許清單維持只放 D-18 保留的 Angular 專屬 story（`Internal/Picker` 整個 title、Input 的 `FormBinding`）。
- **沒選**：另列允許清單；在 Angular 補這個 story；不處理。

### D-35 12 月初提出的已知缺口（2026-12-29，原 O-17）

- **決定**：四項裡納入兩項。
  - **納入**：Dropdown 關閉時按方向鍵會開啟（WP-86）；MznNavigationUserMenu 補上 `inputPosition`、`isMatchInputValue`、`scrollbar*` input（WP-87）。
  - **不納入，留在後續清單**：Tooltip 文字在已經 hover 之後才到時不顯示；Dropdown 底部載入列出現時不會捲到底。
- **理由**：採建議。前者影響鍵盤操作，後者是缺少的 API。
- **後果**：多兩個工作包，都沒有 diff，parity 數字不會因此下降。不納入的兩項在這次完成時仍與 React 不同，記在 `beyond-the-report.md`。
- **沒選**：四項全部納入；全部不納入。
- **後續**：MznDropdown 用什麼事件請父層開啟，見 D-36。

### D-36 MznDropdown 關閉時按方向鍵，怎麼請父層開啟（2026-12-29，原 O-47）

- **決定**：只在關閉時按方向鍵，多發一次 `visibilityChange(true)` 請父層開啟；父層因此開啟時不重複發。其他時機的 `visibilityChange` 不變，仍在 `open` 改變之後才發。
- **背景**：React 的 `onVisibilityChange` 是請求，沒傳 `open` 時元件自己管理狀態。Angular 的 `open` 是 `input(false)`，一律由父層控制，`visibilityChange` 是改變之後的通知，所以關閉時按方向鍵沒有管道通知父層。
- **理由**：採建議。補上鍵盤操作，又不改既有事件的時機。
- **後果**：用 `(visibilityChange)` 同步 `open` 的使用端直接生效；只綁 `(close)` 的使用端要自己補綁定，否則按方向鍵仍打不開。`visibilityChange(true)` 從此有「請求」與「已開啟」兩種意思，要寫進 JSDoc。
- **沒選**：`visibilityChange` 整個改成 React 的請求語意並支援元件自己管理狀態（破壞性）；公開元件不改，只在套件內的使用處各自處理。

### D-37 唯讀 picker 可以被改值（2026-12-30，做 WP-26 時發現）

- **決定**：和 WP-26 放在同一個 PR，三個框架一起修。
- **背景**：`FormattedInput` 自己處理按鍵與貼上，沒有檢查 `readOnly`，原生的 `readonly` 擋不住它。Angular 與 Vue 連原生的 `readonly` 屬性都沒有，直接打數字就能覆蓋整個值。
- **理由**：擁有者未說明。建議原本是另開一個 PR。
- **後果**：唯讀時輸入、Backspace、貼上都不改值；失焦時也不再驗證與清空（同一個問題的另一個入口，實作時一併處理）。三個套件都有變動，發版時都要升版。
- **沒選**：WP-26 照做、另開 PR；只補 Angular 的原生屬性；只記錄不修。

### D-38 harness 比對原生的 `readonly` 屬性（2026-12-30，原 O-48）

- **決定**：加入比對，Angular 與 Vue 兩個 target 都適用。不單獨開 PR，和 WP-10、WP-86、WP-87 放在同一個。
- **理由**：採建議。D-37 的 bug 在三個框架都存在，報告卻完全沒有反映。
- **後果**：`tools/parity/normalize.ts` 的 `KEEP_GENERIC` 加上 `readonly`；測試在 `tools/parity/__tests__/snapshot-attributes.test.ts`。
- **沒選**：不加入，只靠單元測試與瀏覽器檢查。

### D-39 Dropdown 的觸發按鈕在 `inputPosition="inside"` 的鍵盤行為（2026-12-30，做 WP-87 時發現）

- **決定**：三個框架一起修，和 WP-87 同一個 PR。按鈕取得焦點時不開啟；click、Enter、Space、方向鍵才開啟；開啟、關閉後焦點都留在按鈕上。文字輸入框仍在取得焦點時開啟。
- **背景**：擁有者要求先確認 React 的缺陷真實存在。已在瀏覽器確認，純 `Dropdown` 配 `Button`、受控與非受控、`NavigationUserMenu`、`TextField` 都一樣：開啟時觸發元素會在清單裡重新建立，焦點掉到 `body`，方向鍵、Escape、打字都沒有反應；按鈕被 Tab 到就會開啟。AutoComplete 不受影響，它自己把焦點放回輸入框。Vue 相同；另外，Vue 用 Tab 進入 `MznTextField` 裡的輸入框時不會開啟，因為原生 `focus` 事件不冒泡。
- **理由**：採建議。擁有者的說法是「React 的行為如果有缺陷，也應一起修改掉」。
- **後果**：React、Vue、Angular 都有行為變動，發版時三個套件都要升版。
- **沒選**：Angular 照抄 React 的現況；只修 Angular。

### D-40 點選選項時焦點留在觸發元素（2026-12-30，做 WP-10 時發現）

- **決定**：這個 PR 一起修。清單的 mousedown 呼叫 `preventDefault`，header 區域除外，與 React、Vue 相同。
- **背景**：Angular 點選選項後焦點會移到 `<li>`，清單保持開啟時（多選、`closeOnSelect` 為 false）按 Escape 關不掉。
- **理由**：採建議。
- **沒選**：另開 PR；只記錄不修。

### D-41 AutoComplete 的鍵盤操作（2026-12-30，原 O-49）

- **決定**：Angular 全部對齊 React。對照時在 React 與 Vue 找到兩個誤選，三個框架一起修正。直接放在 PR 593，不另開分支（擁有者指定）。
  1. 方向鍵開啟時標示第一個（ArrowUp 是最後一個）選項，並捲動到看得見的位置；Escape 關閉清單並讓輸入框失焦；沒有標示時 Enter 選第一個；Home、End、左右鍵清除標示。
  2. Enter 只看方向鍵的標示。滑鼠經過不影響鍵盤，清單關閉時清除標示。原本 React 與 Vue 在滑鼠離開後，畫面上沒有標示，Enter 仍會選到滑鼠經過的選項。
  3. 搜尋結果還沒回來時，Enter 不選任何選項。原本 React 與 Vue 會選到舊清單的第一項。`asyncData` 在 debounce 與載入期間都算；沒有 `asyncData` 但設了 `disabledOptionsFilter` 時，只算 debounce 期間；由元件自己篩選時不受影響。
  4. Vue 的 `search` 從 emit 改成 prop `onSearch`，才讀得到回傳的 Promise。模板的 `@search` 寫法不變。
- **理由**：campaign 的目標是和 React 一致；React 的行為有缺陷時一起修正（擁有者在 D-39 的原則）。第 3 點擁有者起初認為不會發生，以一般打字速度重測 SingleModeAsyncSearch 後改為修正：打完字 0.1 到 1 秒內按 Enter 都會誤選。

### D-42 Checkbox 的 `editableInput` 有傳就原樣使用（2026-12-30，原 O-10）

- **決定**：和 React 相同。傳了 `editableInput` 就原樣使用；完全沒傳時才補 placeholder（`Please enter...`）與自動產生的 id、name。
- **背景**：Angular 會把沒寫的 placeholder、id、name 補進使用端傳入的設定，造成 `checkbox-1` 的 15 筆。
- **理由**：採建議。
- **沒選**：繼續自動補（要另外核可 deviation 列）；這一批先不做。

### D-43 SelectionCard 拿掉 `--focused`（2026-12-30，原 O-30）

- **決定**：`--focused` class 與內部的 `focused` 狀態一起移除，和 React 相同。
- **背景**：瀏覽器量測，滑鼠點擊後 Angular 有一圈外框，React 沒有；用 Tab 移動時兩邊都有外框，來自 core 的 `:has(input:focus-visible)`，不靠這個 class。
- **理由**：採建議。
- **沒選**：保留，列為已知差異。

### D-44 TimeRangePicker 面板的位置（2026-12-30，做 WP-13 時發現）

- **決定**：左右跟著正在編輯的輸入框，上下以整個欄位為準（間距 4px），面板不蓋住欄位。三個框架在同一個 PR 修正。
- **背景**：React 與 Vue 的面板錨定在輸入框，蓋住欄位下緣 7px（欄位底部 y=88，面板頂部 y=81）；Angular 的面板不蓋住欄位，但一律從欄位最左邊開啟，編輯結束時間時也一樣。
- **做法**：popper 錨定在整個欄位，由內部的 floating-ui middleware `alignToInput` 把水平位置與寬度換成輸入框的值。公開 API 不變。上下都放不下、面板改開在側邊時，以整個欄位為準，所以一樣不蓋住欄位。
- **理由**：採建議。
- **沒選**：Angular 照抄 React 現況；只記錄不修。

### D-45 Radio 的 `name`（2026-12-30，原 O-05）

- **決定**：React 與 Vue 補上 flat 的 `name`，和 Checkbox 相同。三個框架的優先順序都是：自己的 `name` → `inputProps.name` → 群組的 `name`。
- **背景**：Angular 原本在群組內忽略 Radio 自己的 `name`。
- **理由**：採建議。
- **沒選**：移除 Angular 的 `name`。

### D-46 三個 picker 的 `onHover`／`onLeave`（2026-12-30，做 WP-72 時發現）

- **決定**：DatePicker、DateTimePicker、DateTimeRangePicker 的 `onHover`、`onLeave` 在三個框架都生效。這兩個 prop 不照 D-12 移除。
- **背景**：React 的 DatePicker 與 DateTimePicker 接受這兩個 prop 卻從不呼叫，還把它們傳到 DOM，console 出現「Unknown event handler property」。Vue 與 Angular 的 DatePicker、DateTimePicker 會發出事件；Angular 的 DateTimeRangePicker 沒有這兩個 output。
- **理由**：採建議。
- **沒選**：照 D-12 從型別移除。

### D-47 DateTimePicker 自己決定的 prop（2026-12-30，原 O-46）

- **決定**：`forceShowClearable`、`hideSuffixWhenClearable`、`hoverValueLeft`、`onCancel`、`onConfirm` 在三個框架都移除。在 Angular 是破壞性變更。
- **背景**：React 忽略或覆寫這五個；Angular 的 `forceShowClearable`、`hoverValueLeft` 原本會生效。
- **理由**：採建議。
- **沒選**：三個框架都改成生效；維持現狀並列為已知差異。

### D-48 沒有 `type` 的內建按鈕（2026-12-30，做 WP-71 時發現）

- **決定**：除了 D-11 列的按鈕，DropdownAction（取消、確認、清除、自訂）、AlertBanner 的 actions、NotificationCenter 的按鈕也補上 `type="button"`，三個框架一起。呼叫端傳入的按鈕 props 仍可覆寫。
- **不動**：ModalFooter、PageFooter、Empty、ResultState 的按鈕。它們可能就是用來送出表單的。
- **理由**：採建議。
- **沒選**：只做 D-11 的範圍。

### D-49 標籤群組內的計數標籤（2026-12-30，原 O-43）

- **決定**：和 MznTag 相同。群組內寫 `<span mznOverflowCounterTag>`，host 就是外層 span，按鈕畫在裡面；群組外寫 `<button mznOverflowCounterTag>`，host 就是按鈕。
- **理由**：採建議。兩個標籤元件的用法一致；D-25 的「host 改成 button」只用在群組外。
- **沒選**：使用端自己在外面包 `<span>`；先記下決定、之後再做 WP-40。

### D-50 Breadcrumb 下拉項目的 `open`（2026-12-30，做 WP-65 時發現）

- **決定**：`open` 真正控制清單的開關，和 Dropdown 的 `open` 相同；`onOpen`／`onClose` 只當通知。三個框架在同一個 PR 修正。
- **背景**：React 的 `open` 沒有傳給 Dropdown，只改箭頭與底色（測試確認：`open=true` 時清單是關的，`open=false` 時點擊照樣打開），Vue 照抄了這個行為。React 的項目帶 `onOpen` 或 `onClose` 時，會蓋掉元件自己的狀態，箭頭與清單不一致；Vue 只有溢位選單有這個問題。
- **行為**：沒給 `open` 時由項目自己記住狀態。給了之後，點擊只透過 `onVisibilityChange` 要求開關。`onClick` 在觸發鈕要求開啟時呼叫。
- **理由**：採建議。
- **沒選**：Angular 照 React 現況；Angular 先不提供 `open`。

### D-51 Breadcrumb 下拉項目不支援 `inputPosition`（2026-12-30，做 WP-65 時確認）

- **決定**：Angular 支援 Dropdown 的全部設定，`inputPosition` 除外。
- **理由**：採建議。它要另一套樣板，而清單直接展開在一行高的麵包屑裡會把導覽列撐開。
- **沒選**：全部支援。

### D-52 MznSelect 的多選與清單寬度（2026-12-30，原 O-50）

- **決定**：在 PR 596 一起修。多選時清單保持開啟，清單寬度與 React 相同。
- **背景**：第一次開啟時，清單裡的點擊被當成點在外面，選一項就關閉；重新開啟後才正常。清單縮成內容寬，選項名稱長時又會比輸入框寬。
- **理由**：採建議。
- **沒選**：之後另開 PR。

### D-53 transition directive 的 output 改名（2026-12-30，原 O-51）

- **決定**：併入 WP-61 的 PR。`onEnter`、`onEntered`、`onEntering`、`onExit`、`onExited`、`onExiting` 改成 `enter`、`entered`、`entering`、`exit`、`exited`、`exiting`，舊名不保留。
- **理由**：採建議。同一個 PR 會重寫這幾個 directive，使用端只需要改一次。
- **沒選**：之後另開工作包。

### D-54 picker 面板在三個框架都淡入淡出（2026-12-30，做 WP-63 時確認）

- **決定**：React、Vue、Angular 的 picker 面板都淡入也淡出，`fadeProps` 的進場設定因此真的有作用。
- **背景**：React 的 `Portal` 掛載後會把內容搬到容器裡，換掉 `Fade` 已經設好起始樣式的節點，所以只看得到淡出。Vue 的 `Transition` 接不到根節點是 portal 的元件，進場與離場都沒有，還會印警告。
- **理由**：採建議。
- **沒選**：Angular 照 React 現況只淡出；只修 Angular。

### D-55 面板淡出期間不接受操作（2026-12-30，做 WP-63 時確認）

- **決定**：三個框架的面板在淡出期間設 `inert`，點不到也聚焦不到。
- **背景**：在 React 雙擊範圍的結束日，第二下會點到正在淡出的面板，開始新的選取並清掉剛選好的範圍（瀏覽器重現）。`pointer-events: none` 擋不住，因為 `.mzn-calendar` 自己設了 `auto`。
- **理由**：採建議。
- **沒選**：照 React 現況。

### D-56 picker 面板關閉時不掛載 Portal（2026-12-31）

- **決定**：React 與 Vue 的 `InputTriggerPopper` 只在面板開啟或淡出期間掛載 Portal，在 #597 一起修正。
- **背景**：Portal 移到淡入淡出外層之後，一度在關閉時也掛載著。App 在根元件的 effect 或 `onMounted` 呼叫 `initializePortals('#app')` 時，子層的 Portal 會先把容器建在 `body`；Vue 的面板還會照元件掛載的順序疊放，不是後開的在上面。
- **過去的紀錄**：`ebfeefaa`（2025-12-03）曾寫死 `disablePortal`，沒有寫原因；`c657c636`（#437，2026-04-22）因為面板在 Modal 底部被裁切而恢復 Portal。
- **理由**：採建議。
- **沒選**：維持常駐，改要求 App 在 render 之前呼叫 `initializePortals()`。

### D-57 點另一個輸入框時關閉前一個浮層（2026-12-31）

- **決定**：React 與 Vue 的所有內建浮層（picker、Select、AutoComplete、Dropdown、Cascader、溢出選單）改在點擊被攔下之前就偵測。Angular 的 Cascader 補上「點外面關閉」。都放在 #597。
- **背景**：`TextField` 從 2022 年（`c59898eb`，沒有寫原因）起會攔下自己的點擊，浮層在 `document` 上收不到，所以兩個面板會同時開著。Angular 的 `ClickAwayService` 已經在 capture 階段偵測；Angular 的 Cascader 則完全沒有偵測。
- **理由**：採建議。`TextField` 與公開的 `useClickAway` 都不變，使用端不受影響。
- **沒選**：`TextField` 不再攔點擊（放在可點擊的列或卡片裡時，會開始觸發外層的 `onClick`）；公開的 `useClickAway` 也改（使用端的浮層裡放 DatePicker 時，點日曆會被當成點外面）。
- **補充（同日）**：公開的 `usePickerDocumentEventClose` 也採用新的偵測，使用端自製的 picker 同樣會關閉。採建議：`popperRef` 本來就應該指到面板。代價是 `popperRef` 沒有指到面板，或面板裡還有另一個 portal 浮層時，點裡面會被當成點外面。沒選：公開版維持舊行為，要多維護一個內部版本。
- **`TextField` 為什麼攔點擊**：擁有者回憶，當初的理念是元件之間不要互相影響，避免難以量測的 side effect（2026-12-31；commit 沒有記載）。例如輸入框放在可點擊的列裡，點輸入框不會觸發列的 `onClick`。這行不是多餘的，不要刪。浮層只在 `document` 上判斷點擊落在哪裡，不攔也不改事件，所以不違背這個理念。
- **後果**：點另一個輸入框和點空白處走同一套關閉規則，還沒確認的選取會被捨棄。明細在 `breaking-changes.md` 第 9i 節。

### D-58 FilterArea 收合的行留在 DOM，只是隱藏（2026-12-31，原 O-09）

- **決定**：三個框架都把第一行以後的篩選行留在 DOM 並隱藏。React 與 Vue 改成和 Angular 原本的做法相同；隱藏與展開的樣式由 core 的 `rowCollapsed`、`rowExpanded` 兩個 class 負責。
- **背景**：React 與 Vue 收合時會卸載第二行以後的內容，展開時連第一行也會重新掛載，沒有受控的欄位因此遺失輸入值。已用測試確認三個框架的實際行為。
- **理由**：採建議。使用者收合篩選器時，不會預期打好的條件消失。
- **後果**：原生 form 送出與 `FormData` 會包含收合行的欄位。收合行的欄位若設了原生 `required` 且沒有值，瀏覽器會擋下送出，而且看不到原因；三個框架的元件說明都寫明不要這樣用。
- **必要測試**：收合時每一行都在 DOM；收合再展開後值仍在；只有一行時不加這兩個 class；展開按鈕是 `type="button"`。
- **沒選**：Angular 改成和 React 一樣卸載收合的行（三個框架都會遺失輸入值）；維持兩邊不同並記 deviation。

### D-59 共用的按鈕設定型別 `ButtonProps`（2026-12-31，原 O-29）

- **決定**：在 `@mezzanine-ui/ng/button` 新增並匯出 `ButtonProps`，欄位是 `children`、`disabled`、`icon`、`iconType`、`loading`、`onClick`、`size`、`type`、`variant`。ResultState 與 NotificationCenter 使用它，之後的 PageFooter（WP-47）、Modal（WP-56）、ContentHeader（WP-67）也用同一個。既有的 `EmptyActionConfig` 等型別不變。
- **理由**：採建議。名稱與 React 相同，其他元件不必各自再定一個。
- **範圍**：樣板不能把物件展開到元件上，所以只支援上列欄位。由元件自己決定的欄位寫在該 input 的說明：ResultState 忽略 `size`、`variant`；NotificationCenter 忽略 `children`，文字用 `cancelButtonText`、`confirmButtonText`。
- **後果**：定名後再改就是破壞性變更。NotificationCenter 的 `onClick` 和 React 相同，會取代內建的處理，所以 `(cancel)`、`(confirm)` 不會發出，通知也不會自動關閉。
- **沒選**：擴充並搬移 `EmptyActionConfig`；每個元件各自定義。

### D-60 父層 size 的共用 token（2026-12-31，原 O-33）

- **決定**：在 `@mezzanine-ui/ng/_internal` 新增 `MZN_PARENT_SIZE`，由 Description、Section、PageHeader、Filter 共用，不算公開 API。已匯出的 `MZN_DESCRIPTION_CONTEXT` 不變。
- **理由**：採建議。Badge 不能反過來 import description，`_internal` 是兩邊都能用的位置。
- **範圍**：token 會到達所有後代，所以由父層用 host 的父子關係判斷是不是直屬。父層可以用 `only` 指定對象，被指定的子元件自己的 size 會被取代（D-30）；沒有 `only` 時，子元件自己的 size 優先（D-17）。FilterArea 的 size 經過 FormField 再交給欄位，和 React 的 `Filter.tsx` 相同。
- **沒選**：搬移並擴充 `MZN_DESCRIPTION_CONTEXT`；每個父層各一個 token。

### D-61 Table 拖曳把手的範圍與鍵盤排序（2026-12-31，原 O-06）

- **決定**：三個框架都從整個把手儲存格開始拖曳。Angular 補上和 React 相同的鍵盤排序：把手可聚焦（每列多一個 tab stop），Space 拿起與放下、上下鍵移動、Escape 取消，並以英文朗讀。
- **理由**：採建議。只有 14px 的圖示太難按中。
- **範圍**：由 core 的 CSS 擴大把手的點擊區，三個框架的 DOM 都不變；釘選按鈕不受影響。
- **後果**：React、Vue 原本只有圖示能拖。
- **沒選**：Angular 改成只有圖示；維持不同。

### D-62 Table 右側控制欄的調整把手（2026-12-31，原 O-07）

- **決定**：最後一個資料欄與 toggleable、collectable 欄都有調整把手，和 React 相同。
- **理由**：採建議。
- **後果**：`columnWidthsChange` 可能回報保留 key：`__mzn-toggleable__`、`__mzn-collectable__`、`__mzn-table-actions__`。
- **沒選**：維持沒有把手並記 deviation。

### D-63 Table `draggable` 的 `fixedRowKeys`（2026-12-31，做 WP-49 時確認）

- **決定**：補上 React 的 `draggable.fixed`，移除 Angular 自創的 `fixedRowKeys`，沒有替代寫法。
- **理由**：採建議。React 沒有「固定某幾列不能拖」的功能。
- **沒選**：兩個都留。

### D-64 破壞性變更的出貨方式（2026-12-31，原 O-18）

- **決定**：每個破壞性 PR 做完就合進 main，跟著下一個 rc 出貨。對照表累積在 `breaking-changes.md`，發版時整理成 release note。
- **理由**：採建議。不必維護長期分支。
- **沒選**：集中在另一個分支，湊成一批再合併。

### D-65 做 Table 時找到的 React、Vue 缺陷（2026-12-31）

- **決定**：下列缺陷都在 WP-55 的 PR 一起修，三個框架行為一致。每一項都先在真實瀏覽器確認存在。
  - React、Vue：開關欄與收藏欄都固定時，拖寬收藏欄會蓋住開關欄。改成以調整後的寬度計算位移。
  - Vue：用鍵盤拿起一列後，點別處、滾動或按 Tab，那一列會一直懸著。改成點擊、滾動、改變視窗大小時取消，Tab 不離開。
  - Vue：往上移再放下時焦點遺失，移到畫面外時不會捲動。兩項都改成和 React 相同。
  - Vue：拿掉 Enter 拿起與放下，只留 Space，和 React 相同。
  - 三個框架：拖曳時按 Escape 只取消拖曳，不關閉外層的 Modal 或 Drawer。沒有在拖曳時照舊關閉。
- **理由**：採建議。
- **沒選**：先記錄，之後再修；Enter 三個框架都支援。

---

## 三、待確認事項（動工前要問）

做到相關工作包時，停下來問擁有者，等回答後才動工。提問時列出選項與後果，建議與理由分開寫。

| 編號 | 事項                                                                                                                                                                            | 來源           | 什麼時候問                        |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | --------------------------------- |
| O-01 | Navigation 的資料驅動 `items` input 要不要移除（移除後要改寫成投影的 option）                                                                                                   | D-02 (3)       | 做 Navigation 的 API 收斂前       |
| O-02 | MultipleDatePicker 的 `mode`：有沒有專案用非 day 模式的多選                                                                                                                     | D-02 (3)       | 做 picker 家族的 API 收斂前       |
| O-03 | DateTimePicker 左右輸入框各自的 10 個 output 要不要移除                                                                                                                         | D-02 (3)       | 同上                              |
| O-04 | UploadItem 的 `fileName`／`thumbnailUrl`（連同 `UploadFile.name`／`thumbnailUrl`）要不要移除                                                                                    | D-02 (3)       | 做 Upload 的 API 收斂前           |
| O-08 | RangeCalendar 跨過停用日期的範圍不可選（移植 `useRangeScan`）                                                                                                                   | D-14 行為類    | 做 RangeCalendar 前               |
| O-11 | ContentHeader 的 `filter` 或 `utilities` bundle 做不到完整對應時，要做子集還是記精確 deviation（`utilities` 裡 Dropdown 的觸發鈕是 children，沒有 bundle 形式）                 | D-10           | 試做之後、確定做不到時            |
| O-12 | 公開的 MznDropdown 按鈕組是否改成依事件綁定判斷（目前依 `actionClearText`／`actionText`）                                                                                       | D-05           | 做 DropdownAction 前              |
| O-13 | harness 不比對的子元件（MznRangeCalendar、MznModalHeader、MznBreadcrumbItem 等）裡的非 React 名稱，要不要在同一批 rc 一併改名                                                   | D-01、P-02     | 第一批破壞性 rc 動工前            |
| O-14 | 先前核可保留的兩個預設值（popper `disablePortal`、media-preview-modal `disableCloseOnBackdropClick`）是否也改成 React 的預設                                                    | D-16           | 做預設值對齊前                    |
| O-15 | accordion `expandedChange`、textarea `valueChange` 這兩列已核可的 deviation，是否依 D-03 一併改名                                                                               | D-03           | 做值變更類 output 改名前          |
| O-16 | 共用根因都合併之後，要不要對彼此獨立的元件併行                                                                                                                                  | P-08           | 共用根因都合併時                  |
| O-19 | 擴充 harness 的後續提案（預設開啟的 story、子元件 API 比對、Angular argTypes 比對）要不要做                                                                                     | P-02           | 報告接近歸零時逐項問              |
| O-21 | MznInput `change` 的 payload：字串還是原生事件（含 formatter／parser 時 React 送自組事件的情況）                                                                                | D-03           | 做 WP-36 前                       |
| O-22 | 名為 `change`／`select` 的 output，原生事件擋在哪一層：host 層（Tabs 的寫法）還是樣板內層的 input                                                                               | D-03           | 做 WP-31 前（第一個用到的工作包） |
| O-23 | AutoComplete 的 `selectionChange`：移除後使用端拿不到「剛點了哪一個選項」                                                                                                       | D-03、D-02 (3) | 做 WP-35 前                       |
| O-24 | AutoComplete `resetSearchText()` 改名為 `reset()` 之後，是否連語意一起改成 React 的（只重置搜尋狀態，不清值、不寫 form control）                                                | D-01           | 做 WP-45 的方法改名前             |
| O-25 | MznPopper 內建的 `flip()`／`hide()` middleware 是否隨 `disableFlip` 一起移除                                                                                                    | D-02 (2)       | 做 WP-46 的 `options` bundle 前   |
| O-26 | 公開的 MznDropdown 在 `inputPosition="inside"` 時，`customWidth` 照 React 修正後不再讓清單變窄                                                                                  | D-02、D-14     | 做 WP-50 的 `dropdown-item-5` 前  |
| O-27 | MznInput 的 `prefixIcon`／`prefixText`／`suffixText`（樣板沒有投影插槽，移除會失去功能）的去留，以及 React `inputProps` 在 Angular 的對應形式                                   | D-02 (3)、D-06 | 做 WP-54 的這幾項前               |
| O-31 | 對外匯出的 MznTextFieldHost directive 自己宣告的 `hoveredChange`／`focusedChange`／`hasValueChange` 要不要連同 MznTextField 的轉出一起刪除                                      | D-02 (2)       | 做 WP-24 的 `text-field-5` 前     |
| O-35 | Tooltip 的 `tooltipDisablePortal` 預設（Angular false、React true）是否依 D-16 改成 true；牽涉 pitfall F10 的固定欄遮蓋                                                         | D-16           | 做 WP-82 前，與 O-14 一起問       |
| O-36 | Checkbox 的 Angular 專屬 input：`hint`（會渲染提示文字）、`detached`（群組內部在用的公開 input）、`error`（宣告了但沒有作用）各自的去留                                         | D-02           | 做 WP-85 的 checkbox 前           |
| O-37 | Textarea 與 MznInput 的 `readonly` 是否依 D-01 改名為 `readOnly`（Textarea 先前核可的 deviation 理由是避免破壞性改名）                                                          | D-01           | 做 WP-85 的 textarea 或 WP-54 前  |
| O-38 | DescriptionTitle 的 `text` input（先前核可的便利 input，React 只收 children）是否依 D-02 移除                                                                                   | D-02           | 做 WP-85 的 description-title 前  |
| O-40 | 根目錄 `CLAUDE.md` 第 76 行（`yarn parity:stories` 會檢查 Angular）要不要改、什麼時候改（第 45 行已於 2026-12-28 決定，見 P-10）                                                | P-06           | WP-80 準備合併時                  |
| O-41 | Message 與 AlertBanner 的 notifier 分開後，公開的 `MznNotifierService` 保留成什麼角色；AlertBanner 是否也改成自動掛載                                                           | D-21           | 做 WP-58 前                       |
| O-44 | Modal「有沒有設定 header／footer input」用什麼規則判斷（決定由元件渲染還是用投影的備援）                                                                                        | D-10           | 做 WP-56 前                       |
| O-52 | Collapse 收合後 React 卸載它，Angular 的 directive 只能把 host 設成 `display: none`，報告剩 1 筆。要記一列精確的 deviation、讓 harness 略過隱藏的 transition host，還是別的做法 | D-22           | 收尾之前                          |
| O-53 | Angular 的 TextField 要不要和 React、Vue 一樣攔下自己的點擊。現在輸入框放在可點擊的列或卡片裡，點輸入框會觸發外層的點擊，React、Vue 不會                                        | D-57           | 下次動到 TextField 前             |

擁有者回答「還不知道」是正常的：保留在這張表，並在 `work-packages.md` 把相關工作包標為等待中，先做不被擋住的項目。

### O-21 起各題的選項與後果

O-06、O-07、O-18 在 2026-12-31 回答，移到 D-61、D-62、D-64；O-09、O-29、O-33 在 2026-12-31 回答，移到 D-58、D-59、D-60；O-51 在 2026-12-30 回答，移到 D-53；O-05 與 O-46 在 2026-12-30 回答，移到 D-45 與 D-47；O-43 與 O-50 在 2026-12-30 回答，移到 D-49 與 D-52；O-10 與 O-30 在 2026-12-30 回答，移到 D-42 與 D-43；O-49 是 2026-12-30 做 WP-86 時找到的，同一天已回答，移到 D-41；O-48 是 2026-12-30 做 WP-26 時找到的，同一天已回答，移到 D-38；O-47 是 2026-12-29 建立 WP-86 時找到的，同一天已回答，移到 D-36；O-20 到 O-46 是 2026-12-23 反向檢查計劃檔時找到的（O-20、O-28、O-32、O-45 同一天已回答，移到 D-31、P-09、D-30、D-29；O-42、O-34、O-39 於 2026-12-28 回答，移到 D-32、D-33、D-34）：決策沒有涵蓋、卡片原本自行選了做法或留白的地方。下面只列選項與後果；提問時建議與理由另外寫。位置都是 2026-12-23 的原始碼。

**O-21 MznInput `change` 的 payload**（React `Input.tsx:96` 收 `ChangeEvent`；Angular 現有 `valueChange` 發字串，`input.component.ts:572`）

- (A) 原生事件：符合 D-03「payload 一併對齊 React」的字面，也與 WP-31 的 Checkbox、Radio、Toggle、SelectionCard 一致。使用端要讀 `$event.target.value`；套件內 8 個綁定處要改寫（drawer、pagination-jumper、radio、autocomplete、cropper-element、navigation、slider、modal-body-for-verification）；React 在有 formatter／parser 時送的是自組事件物件（`Input.tsx:383-397`），Angular 要另定對應做法。
- (B) 字串：使用端與內部綁定只需改名；payload 與 React 不同（harness 不比 payload），同一套件內 Input 發字串、Checkbox 發事件。

**O-22 原生 `change`／`select` 擋在哪一層**（影響 WP-31、WP-35、WP-36、WP-37）

- (A) host 層 `stopImmediatePropagation`（`tabs.component.ts:166-174`，D-03 點名的寫法）：經過 host 的同名原生事件全部擋下，包含使用端投影進來的 input；host 的祖先元素也收不到這些原生事件。
- (B) 樣板內層 input 上 `stopPropagation`（`formatted-input.component.ts:100`、`cascader.component.ts:102`）：只擋元件自己的 input；使用端投影的 input 發出的原生 change 仍會進到 host 的 `(change)`，處理函式會收到原生事件。
- (C) 依元件而定：有投影內容的用 (A)，沒有的用 (B)；兩種寫法並存。

**O-23 AutoComplete 的 `selectionChange`**（React 的 `onChange` 只給結果值）

- (A) 照 D-03 移除：使用端要自己比對前後的值才知道剛點了哪一個選項。
- (B) 保留並記一列精確 deviation：多一個 React 沒有的 output，要等 WP-29。
- (C) 在 React 與 Vue 補上對應的 callback：三套一致，但動到已發行的 React API。

**O-24 AutoComplete `reset()` 的語意**（Angular 的 `resetSearchText()` 會清掉已選值並寫入 form control，`autocomplete.component.ts:1269-1274`；React 的 `searchTextControlRef.reset()` 只重置搜尋狀態）

- (A) 語意一起改成 React 的：名稱與行為都一致；依賴「會清除選取」的使用端行為無聲改變。
- (B) 只改名：使用端行為不變；同名方法在兩邊行為不同，報告看不到。
- (C) `reset()` 照 React，另外保留一個會清值的方法：多一個 Angular 專屬的公開方法。

**O-25 MznPopper 內建的 `flip()`／`hide()`**（`popper.component.ts:340-353`；React 的 Popper 不自己加 middleware）

- (A) 一起拿掉，套件內 8 個使用端各自在 `options.middleware` 傳入：與 React 一致；外部使用端若沒有自己傳，貼邊時不再翻轉、參考元素捲出時不再隱藏。
- (B) 保留內建：使用端行為不變；與 React 不同，而且移除 `disableFlip` 之後沒有關閉 flip 的方法。

**O-26 Dropdown 的 `customWidth`（`inputPosition="inside"`）**

- (A) 照 React：`customWidth` 只套在浮動元素上，inside 模式下清單回到容器寬度；現有畫面看得到變化，要進 `breaking-changes.md`。
- (B) inside 模式保留現有的寬度套用：畫面不變；與 React 不同，`dropdown-item-5` 要改用別的方式歸零。

**O-27 MznInput 的 `prefixIcon`／`prefixText`／`suffixText` 與 `inputProps`**（`input.component.ts:509-558`；樣板沒有 `<ng-content>`）

- 三個 input：(A) 改成投影（依 `prefix`／`suffix` 用內容投影的既有例外），三個 input 移除，屬破壞性；(B) 保留並各記一列精確 deviation，不破壞現有樣板；(C) 新增投影、input 留作備援（比照 D-10），兩種寫法都要測試。
- `inputProps`：(A) 新增同名的物件 input，元件把內容逐一設到原生 input 上；(B) 不提供並記精確 deviation（checkbox 的 `editableInput.inputProps` 已有同樣的列）。

**O-31 MznTextFieldHost 的三個 output**（`text-field-host.directive.ts:126-132`，從 `@mezzanine-ui/ng/text-field` 匯出）

- (A) 連 directive 的宣告一起刪：直接使用 `mznTextFieldHost` 並綁這三個事件的樣板編譯失敗；套件內沒有這種綁定。
- (B) 只拿掉 MznTextField 的轉出：報告的 3 筆同樣歸零；directive 繼續帶著 React 沒有的 output，harness 看不到。

**O-35 Tooltip 的 `tooltipDisablePortal` 預設**（`tooltip.directive.ts:111` 為 false；`Tooltip.tsx:154` 為 true）

- (A) 依 D-16 改成 true（原地渲染）：預設與 React 一致，屬破壞性；固定欄或有 overflow 的容器裡的 tooltip 可能被蓋住（pitfall F10）。
- (B) 維持 false 並記一列 `default`：畫面不變；與 O-14 的 popper `disablePortal` 屬同一類例外。

**O-36 Checkbox 的三個 Angular 專屬 input**（`checkbox.component.ts:329、332、401`）

- `hint`：(A) 移除，失去提示文字；(B) 保留並記精確列；(C) 在 React 與 Vue 補上。
- `detached`：(A) 改成不公開的內部機制，公開 API 少一個；(B) 保留並記精確列。
- `error`：(A) 移除，`[error]` 綁定編譯失敗，畫面不變；(B) 讓它生效，變成 React 沒有的功能。

**O-37 Textarea 與 MznInput 的 `readonly`**（`textarea.component.ts:116`；`input.component.ts:531` 的 alias 也是 `readonly`；React 兩邊都是 `readOnly`）

- (A) 改名為 `readOnly`：符合 D-01，與 picker 家族的 `readOnly` 一致；綁定編譯失敗。
- (B) 維持並保留精確列：沿用 2026-11-11 核可的理由；MznInput 要另外新增一列。

**O-38 DescriptionTitle 的 `text`**

- (A) 移除，改用內容投影：符合 D-02 第 2 類；`[text]` 綁定編譯失敗。
- (B) 保留並改寫成精確列：沿用 2026-04-16 的核可。

**O-40 根目錄 `CLAUDE.md` 的兩行**

- 第 45 行：已決定，見 P-10。
- 第 76 行（`yarn parity:stories` 會檢查）：(A) 現在先改成只檢查 Vue，WP-80 進 CI 後改回，要改兩次；(B) 只在 WP-80 進 CI 時改一次，期間這句對 Angular 不成立。

**O-41 notifier 分開後的 `MznNotifierService`**（`notifier.service.ts:56`，`providedIn: 'root'`，對外匯出）

- (A) Message、AlertBanner 各持有自己的實例，公開的 service 保留為獨立的通用服務：直接注入它讀清單的使用端會無聲地讀到空清單。
- (B) 改成不能直接注入：編譯期就擋下，屬破壞性。
- (C) 各自匯出專用的 token 或 service，並在文件寫明遷移方式：公開 API 變多。
- 另一題：React 的 AlertBanner 也是自動掛載（`AlertBanner.tsx:371`），Angular 要使用端自己放 `<mzn-alert-banner-container />`。(A) 這次一併做；(B) 記到 `beyond-the-report.md` 的另表。

**O-44 Modal 何時由元件渲染 header／footer**

- (A) 以代表性成員判斷（header 看 `title`、footer 看 `confirmText`）。
- (B) 任何一個 header／footer input 有值。
- (C) `showModalHeader`／`showModalFooter` 為真且沒有投影內容。
- 三者在「設了 `showModalHeader` 又投影自訂 header」時結果不同；(C) 等於投影優先，與 D-10 的「input 優先」相反。

**O-53 Angular 的 TextField 要不要攔下自己的點擊**（React `TextField.tsx`、Vue `text-field.vue` 都在 root 攔；Angular 的 `text-field.component.ts` 沒有）

- (A) 攔下：三個框架一致，也符合 D-57 記下的理念。使用端若靠外層或 `document` 接這個點擊，會收不到，屬於行為變更。內建浮層用 `ClickAwayService` 在 capture 階段偵測，不受影響。
- (B) 維持現狀：使用端不受影響，但同一個畫面在 Angular 會多觸發一次外層的點擊。parity 報告看不到這個差異。
- 建議 (A)，排在破壞性變更的 rc 裡做，並先確認沒有元件靠這個點擊運作。

---

## 四、量測後才能定案的事項

這些項目的做法已決定，但前提還沒在瀏覽器驗證。驗證結果與預期不同時，停下來回報。

| 項目                                                          | 要量測什麼                                                                                            | 相關決策                          |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------- |
| Modal／Drawer／Backdrop 是否已經沒有開關動畫                  | 在 Angular Storybook 實際開關一次。已量測（2026-12-30）：部分沒有，結果見 WP-61 的卡片                | D-22                              |
| MznInput host 的 inline display 是否蓋過斷點 class            | 低於 1080px 的視窗                                                                                    | D-24                              |
| UploadItem 以 ViewContainerRef 插入兄弟節點                   | 原型加 spec（建立、銷毀、`@for` 重排）。已量測（2026-12-30）：可行，見 WP-22                          | D-25                              |
| TagGroup 內 MznTag 自己產生外層 span                          | 原型加真實瀏覽器量測。已量測（2026-12-30）：可行，見 WP-41                                            | D-25                              |
| OverflowCounterTag host 改成 button 後 tooltip 佔位節點的位置 | 重跑 overflow-tooltip 與 multiple-date-picker 兩份報告。已量測（2026-12-30）：12 筆全部消失，見 WP-40 | D-25                              |
| MznPopper 改用 transform 後的矩陣值                           | 與 React 逐值比對；8 個使用 mznPopper 的元件都要看                                                    | D-14                              |
| 名為 `style` 的 signal input 是否可用                         | 編譯並在瀏覽器確認                                                                                    | Backdrop 的 className／style 轉傳 |
| Scrollbar 0.01px 的文字寬度差                                 | 真實瀏覽器量文字寬度；成因未證實                                                                      | D-26                              |
| 裁切尺寸文字的 1/64px 差                                      | 確認是 text node 切分造成                                                                             | D-11                              |
| Table 拿掉分頁外層後會浮出的 diff 數                          | 重跑 table 報告                                                                                       | P-04                              |
| MznAutocomplete 的 `(select)` 是否會收到原生 select 事件      | 單元測試                                                                                              | D-03                              |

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

| 先前的決定                                                              | 現在的決定                                | 題號 |
| ----------------------------------------------------------------------- | ----------------------------------------- | ---- |
| 2026-12-03：新增 React 名稱，舊 output 保留並標 deprecated              | 現在移除                                  | D-01 |
| Select、AutoComplete 的 `value="[object Object]"` 洩漏記為 deviation    | 改修 React 與 Vue，刪除那 5 列            | D-13 |
| `fadeProps` 屬於明文例外、記 deviation                                  | 實作，並修改 CLAUDE.md 與 SKILL（已完成） | D-20 |
| 2026-04-14：UploadItem 錯誤訊息的位置記為 deviation（該列實際從未生效） | 改元件結構                                | D-25 |
| accordion `expandedChange`、textarea `valueChange` 記為 deviation       | 尚未決定，見 O-15                         | D-03 |
