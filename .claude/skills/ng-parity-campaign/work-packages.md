# Angular parity campaign：工作包

起點：2026-12-23，main `0255d0f5` 加上 PR 578，共 1,373 筆（估計值）。

**正式起點（WP-00，2026-12-28）**：main `5d267da6`，`yarn parity:all --save-baseline` 得 **1,373 筆、72 個非零元件**（91 份報告，19 份為 0），與估計值一致，各工作包的筆數不用調整。同一個 commit 的 `yarn parity:vue:all` 為 **0 筆**（91 個元件全為 0），是之後動到 React、core 或 harness 時的 Vue 比較基準。

**目前總數**：280（WP-49 之後；見下方「進度紀錄」）。比 PR 584 之前多的 76 筆是 harness 第一次比到的既有差異，不是回歸。

## 進度紀錄

每個工作包合併時加一列。「修掉」與「浮出」分開記（WP-42 的 7 筆是修正 harness 的量測時機，不是修元件）；「核可列／規則」是靠核可的 deviation 列或 harness 規則歸零的筆數，另外計數。

| 日期       | 工作包                                   | PR  | 修掉 | 靠核可列／規則歸零 | 浮出（解開遮蔽） | 路徑位移 | 回歸 | 總數  |
| ---------- | ---------------------------------------- | --- | ---- | ------------------ | ---------------- | -------- | ---- | ----- |
| 2026-12-28 | WP-00                                    | —   | 0    | 0                  | 0                | 0        | 0    | 1,373 |
| 2026-12-28 | WP-29                                    | 582 | 0    | 2                  | 25               | 1        | 0    | 1,396 |
| 2026-12-28 | WP-27                                    | 583 | 0    | 14                 | 0                | 4        | 0    | 1,382 |
| 2026-12-28 | WP-28                                    | 584 | 0    | 3                  | 0                | 0        | 0    | 1,379 |
| 2026-12-28 | WP-42                                    | 584 | 7    | 0                  | 19               | 0        | 0    | 1,391 |
| 2026-12-28 | WP-79                                    | 584 | 0    | 0                  | 70               | 0        | 0    | 1,461 |
| 2026-12-28 | WP-80                                    | 584 | 0    | 0                  | 0                | 0        | 0    | 1,461 |
| 2026-12-28 | upload 項目的 `id`（WP-42 浮出）         | 584 | 6    | 0                  | 0                | 0        | 0    | 1,455 |
| 2026-12-28 | WP-03                                    | 585 | 39   | 0                  | 1                | 0        | 0    | 1,417 |
| 2026-12-29 | WP-01                                    | 586 | 66   | 0                  | 0                | 0        | 0    | 1,351 |
| 2026-12-29 | WP-05                                    | 587 | 38   | 0                  | 2                | 0        | 0    | 1,315 |
| 2026-12-29 | WP-06                                    | 588 | 31   | 0                  | 0                | 1        | 0    | 1,284 |
| 2026-12-29 | WP-07                                    | 588 | 30   | 0                  | 2                | 0        | 0    | 1,256 |
| 2026-12-29 | WP-08                                    | 588 | 29   | 0                  | 0                | 0        | 0    | 1,227 |
| 2026-12-29 | WP-11                                    | 589 | 13   | 0                  | 0                | 0        | 0    | 1,214 |
| 2026-12-29 | WP-15                                    | 589 | 5    | 0                  | 0                | 0        | 0    | 1,209 |
| 2026-12-29 | WP-16                                    | 589 | 2    | 0                  | 0                | 0        | 0    | 1,207 |
| 2026-12-29 | WP-20                                    | 589 | 34   | 0                  | 0                | 0        | 0    | 1,173 |
| 2026-12-29 | WP-38                                    | 589 | 8    | 1                  | 0                | 0        | 0    | 1,164 |
| 2026-12-30 | WP-09                                    | 590 | 20   | 0                  | 0                | 0        | 0    | 1,144 |
| 2026-12-30 | WP-18                                    | 591 | 66   | 0                  | 0                | 0        | 0    | 1,078 |
| 2026-12-30 | WP-26                                    | 592 | 12   | 0                  | 0                | 0        | 0    | 1,066 |
| 2026-12-30 | O-48（harness 比對 `readonly`）          | 593 | 0    | 0                  | 0                | 0        | 0    | 1,066 |
| 2026-12-30 | WP-10                                    | 593 | 14   | 0                  | 0                | 0        | 0    | 1,052 |
| 2026-12-30 | WP-87                                    | 593 | 0    | 0                  | 0                | 0        | 0    | 1,052 |
| 2026-12-30 | WP-86                                    | 593 | 0    | 0                  | 0                | 0        | 0    | 1,052 |
| 2026-12-30 | WP-23                                    | 594 | 21   | 0                  | 0                | 0        | 0    | 1,031 |
| 2026-12-30 | WP-21                                    | 594 | 34   | 0                  | 0                | 0        | 0    | 997   |
| 2026-12-30 | WP-02（`breadcrumb-2`、`page-header-1`） | 594 | 16   | 0                  | 0                | 0        | 0    | 981   |
| 2026-12-30 | WP-24（`text-field-1`）                  | 594 | 14   | 0                  | 0                | 0        | 0    | 967   |
| 2026-12-30 | WP-17                                    | 594 | 85   | 0                  | 0                | 0        | 0    | 882   |
| 2026-12-30 | WP-13                                    | 594 | 11   | 0                  | 0                | 0        | 0    | 871   |
| 2026-12-30 | WP-12                                    | 594 | 11   | 0                  | 6                | 0        | 0    | 866   |
| 2026-12-30 | D-44（TimeRangePicker 面板位置）         | 594 | 0    | 0                  | 0                | 0        | 0    | 866   |
| 2026-12-30 | WP-70                                    | 595 | 46   | 0                  | 0                | 0        | 0    | 820   |
| 2026-12-30 | WP-71                                    | 595 | 51   | 0                  | 0                | 0        | 0    | 769   |
| 2026-12-30 | WP-72                                    | 595 | 25   | 0                  | 0                | 0        | 0    | 744   |
| 2026-12-30 | WP-73                                    | 595 | 17   | 0                  | 0                | 0        | 0    | 727   |
| 2026-12-30 | WP-74                                    | 595 | 16   | 0                  | 0                | 0        | 0    | 711   |
| 2026-12-30 | WP-75                                    | 595 | 10   | 0                  | 2                | 0        | 0    | 703   |
| 2026-12-30 | WP-76                                    | 595 | 9    | 0                  | 0                | 0        | 0    | 694   |
| 2026-12-30 | WP-78                                    | 595 | 5    | 0                  | 0                | 0        | 0    | 689   |
| 2026-12-30 | WP-68                                    | 596 | 2    | 0                  | 0                | 0        | 0    | 687   |
| 2026-12-30 | WP-02（`breadcrumb-1`）                  | 596 | 35   | 0                  | 0                | 0        | 0    | 652   |
| 2026-12-30 | WP-41                                    | 596 | 27   | 0                  | 0                | 0        | 0    | 625   |
| 2026-12-30 | WP-04                                    | 596 | 40   | 0                  | 0                | 0        | 0    | 585   |
| 2026-12-30 | WP-40                                    | 596 | 12   | 0                  | 0                | 0        | 0    | 573   |
| 2026-12-30 | WP-22                                    | 596 | 31   | 0                  | 0                | 0        | 0    | 542   |
| 2026-12-30 | WP-43                                    | 596 | 0    | 19                 | 0                | 0        | 0    | 523   |
| 2026-12-30 | WP-65                                    | 596 | 4    | 0                  | 0                | 0        | 0    | 519   |
| 2026-12-30 | WP-39                                    | 597 | 3    | 0                  | 0                | 0        | 0    | 516   |
| 2026-12-30 | WP-61                                    | 597 | 64   | 0                  | 0                | 0        | 0    | 452   |
| 2026-12-30 | WP-62                                    | 597 | 2    | 0                  | 0                | 0        | 0    | 450   |
| 2026-12-30 | WP-63                                    | 597 | 5    | 0                  | 0                | 0        | 0    | 445   |
| 2026-12-31 | WP-14                                    | 598 | 3    | 0                  | 0                | 0        | 0    | 442   |
| 2026-12-31 | WP-19                                    | 598 | 56   | 0                  | 0                | 0        | 0    | 386   |
| 2026-12-31 | WP-25                                    | 598 | 17   | 0                  | 0                | 0        | 0    | 369   |
| 2026-12-31 | WP-81                                    | 598 | 0    | 0                  | 0                | 0        | 0    | 369   |
| 2026-12-31 | WP-55                                    | 599 | 81   | 0                  | 0                | 0        | 0    | 288   |
| 2026-12-31 | WP-66                                    | 599 | 3    | 0                  | 0                | 0        | 0    | 285   |
| 2026-12-31 | WP-49                                    | 599 | 5    | 0                  | 0                | 0        | 0    | 280   |

狀態：未開始／進行中／已合併（PR 編號）／等待中（等哪一題）。合併時在卡片上註明歸零方式：修正、story 對齊、核可的 deviation 列、核可的 harness 規則。

## 路線圖

依階段由上而下做；同一階段內可以挑任何依賴已合併、門檻為「可直接動工」的工作包。階段 6（React／Vue 修正線）與其他階段沒有相依，可以穿插。

| 階段                                                           | 工作包數 | 筆數 | 可直接動工 |
| -------------------------------------------------------------- | -------- | ---- | ---------- |
| 階段 0 前置                                                    | 1        | 0    | 0          |
| 階段 1 Harness 與規則                                          | 6        | 25   | 3          |
| 階段 2 不必再問的 Angular 修正                                 | 29       | 724  | 16         |
| 階段 3 共用根因                                                | 4        | 11   | 2          |
| 階段 4 破壞性 API 批次（批 A 移除 deprecated 舊名）            | 5        | 66   | 1          |
| 階段 4 破壞性 API 批次（批 B output 改名對齊 React）           | 5        | 41   | 1          |
| 階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值） | 12       | 73   | 5          |
| 階段 5 功能補齊                                                | 14       | 239  | 5          |
| 階段 6 React／Vue 修正線                                       | 7        | 159  | 6          |
| 階段 7 精確 deviation 列與收尾                                 | 5        | 35   | 3          |

合計 88 個工作包、1373 筆。

依賴優先於階段順序。下列工作包的依賴與所在階段的順序相反，挑工作包時以依賴為準：

- WP-10 分在批 C，但 WP-30（批 B）、WP-50（批 A）、WP-60 都依賴它，要排在它們之前。它改的三個元件沒有對外匯出，不算破壞性變更。
- WP-50（批 A）依賴 WP-30（批 B）。
- WP-42（階段 1）與 WP-16（階段 2）同改 `upload.stories.ts`，WP-16 先合併。
- WP-82（批 C）依賴 WP-43（階段 7）：Tooltip `tooltipMouseLeaveDelay` 的單位變更屬破壞性，要跟著階段 4 的 rc 出貨，所以 WP-43 要提前到 WP-82 之前。
- WP-24（階段 2）的 `text-field-4`、`text-field-5` 與 WP-56（階段 5）的 output 改名都是破壞性變更。做到它們時 O-13 就要問，不必等到階段 4。
- O-18 已在 2026-12-31 回答（D-64）：破壞性變更直接合進 main。索引與卡片裡的「O-18（合併時）」不用再問。
- WP-04 的 `multiple-date-picker-1`（39 筆）等 WP-41；WP-02 的 `breadcrumb-1`（35 筆）等 WP-68。這兩部分在依賴合併前留在報告裡，不寫 deviation。

## 索引

| 編號  | 標題                                                                                                                                                                                       | 階段   | 筆數 | 工作量 | 門檻         | 要問／要量測                                                                                                                                                                                    | 依賴                                                                                       | 狀態                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ---- | ------ | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------- |
| WP-00 | 前置：PR 578 合併後在 main 重錄 baseline，記錄 campaign 的正式起點                                                                                                                         | 階段 0 | 0    | S      | 動工前要問   | 向擁有者確認 PR 578 已合併到 main（外部前提，不是 O-xx）                                                                                                                                        | 無                                                                                         | 已完成（2026-12-28，無 PR）      |
| WP-27 | Harness：Angular 目標把函式型別的 xxxOnYyy prop 對應到 output xxxYyy，並刪除卡片的 4 列粗粒度 deviation                                                                                    | 階段 1 | 14   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無（與 WP-29 沒有硬性先後；卡片的 4 列 deviation 由本包刪除）                              | 已合併（PR 583）                 |
| WP-28 | Harness：Angular 目標對「host 即根節點」的白名單元件略過多型 component prop                                                                                                                | 階段 1 | 3    | S      | 可直接動工   | 無（O-42 已回答，見 D-32）                                                                                                                                                                      | 無                                                                                         | 已合併（PR 584，3 筆已全部完成） |
| WP-29 | Harness：DEVIATIONS.md 的 API 列改為比對成員名稱，改寫既有各列，extractor 改讀 input 的 alias                                                                                              | 階段 1 | 1    | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 582）                 |
| WP-42 | Harness：攔截以 fetch 取得的遠端圖片並等請求結束再快照；Angular 的 Upload 預載 story 補上 Loading 佔位                                                                                     | 階段 1 | 7    | M      | 可直接動工   | 無                                                                                                                                                                                              | WP-16（JSON 原列；與階段順序相反，僅同檔衝突）                                             | 已合併（PR 584）                 |
| WP-79 | Harness：補上 anchor、form、group、notifier、transition 的 API 檔案對應                                                                                                                    | 階段 1 | 0    | M      | 部分可動工   | O-34（notifier、transition 要拿哪一對檔案比；anchor 浮出的成員怎麼收）；anchor、form、group 的檔案對應可直接動工                                                                                | WP-00                                                                                      | 已合併（PR 584）                 |
| WP-80 | yarn parity:stories 擴充到 Angular，story 都補齊後加進 CI                                                                                                                                  | 階段 1 | 0    | M      | 部分可動工   | O-39（WithNextImageComponent 要不要進允許清單；其餘可直接動工）                                                                                                                                 | WP-12、WP-38、WP-64、WP-69、WP-75                                                          | 已合併（PR 584；CI 那一步未做）  |
| WP-01 | Dropdown 家族：三個 story 檔對齊 React，加上 DropdownItemCard 與 DropdownAction 的三個內部小修正                                                                                           | 階段 2 | 66   | S      | 可直接動工   | 無（O-17 已回答，見 D-35）                                                                                                                                                                      | 無                                                                                         | 已合併（PR 586）                 |
| WP-02 | Breadcrumb：item 不再自動補 id（含 page-header、section 連帶）；關閉的 overflow popper 改由 WP-68 在 MznPopper 修                                                                          | 階段 2 | 51   | M      | 部分可動工   | 無                                                                                                                                                                                              | WP-68（D-22：breadcrumb-1 的 35 筆由 MznPopper 元件層修正帶走，只影響這一部分）            | 已合併（PR 596）                 |
| WP-03 | ContentHeader 不再渲染空的 back-button 與 utilities wrapper；page-header、content-header、description 三個 story 對齊                                                                      | 階段 2 | 39   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 585）                 |
| WP-04 | MultipleDatePicker：Custom Actions story 對齊；tag 的 per-child span 由 WP-41 的 MznTag 結構修正帶走                                                                                       | 階段 2 | 40   | S      | 部分可動工   | 無                                                                                                                                                                                              | WP-41（D-25：群組內 MznTag 自己產生外層 span，multiple-date-picker-1 的 39 筆由它帶走）    | 已合併（PR 596）                 |
| WP-05 | Transition 與 Popper 的 story 對齊（Slide、Translate、Rotate、With Middleware）                                                                                                            | 階段 2 | 38   | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 587）                 |
| WP-06 | FilterArea、Form 的 story 參數對齊；Input 密碼強度指示器與 spinner suffix 少一層包裝                                                                                                       | 階段 2 | 31   | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 588）                 |
| WP-07 | Slider：刻度移到把手之前並包上 Typography span；story 文案對齊                                                                                                                             | 階段 2 | 30   | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 588）                 |
| WP-08 | Feedback 家族四個 story 對齊：AlertBanner 的 ButtonGroup、Empty 文案、Progress 的 <p>、Spin 的 span                                                                                        | 階段 2 | 29   | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 588）                 |
| WP-09 | 浮層 host 清理：Drawer 的 backdrop host 拿掉 class 與 role，Portal、Backdrop、Drawer、通知抽屜的 host 不佔版面                                                                             | 階段 2 | 20   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 590）                 |
| WP-11 | Cards 與 Controls 的七個 story 對齊；CheckboxGroup default 模式的 level checkbox 補上 detached 與自己的 name                                                                               | 階段 2 | 13   | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 589）                 |
| WP-12 | Table：表頭 fixed class、全選 checkbox 的 aria-disabled、分頁外層 div、移植 LoadingWithRecordCallbacks story                                                                               | 階段 2 | 11   | M      | 部分可動工   | 量測：table-6 拿掉分頁外層後重跑 table 報告，確認浮出的 diff 數（附錄預測 8 筆，同一次 story 修正消掉 2 筆後剩 6 筆）                                                                           | 無                                                                                         | 已合併（PR 594）                 |
| WP-13 | MznPopper 改用 transform: translate() 定位                                                                                                                                                 | 階段 2 | 11   | S      | 先量測       | 量測：改用 transform 後的矩陣值與 React 逐值比對，8 個使用 mznPopper 的元件都要看                                                                                                               | 無                                                                                         | 已合併（PR 594）                 |
| WP-14 | 以加法補上 bundle input：ResultState 的 actions、NotificationCenter 的 cancelButtonProps／confirmButtonProps                                                                               | 階段 2 | 3    | M      | 動工前要問   | 無（O-29 已回答，見 D-59）                                                                                                                                                                      | 無                                                                                         | 已合併（PR 598）                 |
| WP-15 | Layout 的兩個 story 對齊：拿掉 :host 邊框、補上 className="main-foo"                                                                                                                       | 階段 2 | 5    | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 589）                 |
| WP-16 | Upload：host 上殘留的 id／name 屬性清掉，Id Name Binding story 對齊                                                                                                                        | 階段 2 | 2    | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 589）                 |
| WP-17 | MznContentHeaderResponsive 改成 directive 並對外匯出；移除 MznInput host 的 inline display: block                                                                                          | 階段 2 | 85   | M      | 先量測       | 量測：修改前後都在低於 1080px 的視窗確認 MznInput host 的 inline display 是否蓋過斷點 class                                                                                                     | WP-03（同一個元件與 story 檔，排在其後）                                                   | 已合併（PR 594）                 |
| WP-18 | NavigationHeader：品牌區有綁 brandClick 才是 button、沒有 logo 時不留空位、收合時卸載標題；Layout 四個 story 改用 title input                                                              | 階段 2 | 66   | M      | 可直接動工   | 無（O-17 已回答，見 D-35）                                                                                                                                                                      | 無                                                                                         | 已合併（PR 591）                 |
| WP-20 | Layout 側邊面板：關閉時隱藏 host、補上 aria-label、內層 aside 改 div                                                                                                                       | 階段 2 | 34   | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 589）                 |
| WP-22 | UploadItem：錯誤訊息改插成 host 的兄弟節點                                                                                                                                                 | 階段 2 | 31   | M      | 先量測       | 量測：以 ViewContainerRef 插入兄弟節點的原型加 spec（建立、銷毀、@for 重排），再做真實瀏覽器驗證；行不通時停下來請擁有者改選                                                                    | 無                                                                                         | 已合併（PR 596）                 |
| WP-23 | SelectionCard：不再設定 --selected class，新增 id input                                                                                                                                    | 階段 2 | 21   | S      | 可直接動工   | 無（O-30 已回答，見 D-43）                                                                                                                                                                      | 無                                                                                         | 已合併（PR 594）                 |
| WP-24 | TextField：host 預設 role="textbox"；移除 cleared 與三個內部狀態 output                                                                                                                    | 階段 2 | 18   | M      | 部分可動工   | O-13（text-field-4、text-field-5 動工前）；O-31（MznTextFieldHost 的三個 output）；O-18（合併時；text-field-1 的 14 筆可先做）                                                                  | 無                                                                                         | 部分合併（PR 594）               |
| WP-25 | Description 用 DI token 把 size 傳給直屬的 Badge 與 Button                                                                                                                                 | 階段 2 | 17   | M      | 動工前要問   | 無（O-33 已回答，見 D-60）                                                                                                                                                                      | WP-03（同一個 description story 檔的對齊先合併）                                           | 已合併（PR 598）                 |
| WP-26 | 六個 picker 的 readOnly 改成可區分未設定與 false（輸出 aria-readonly="false"）                                                                                                             | 階段 2 | 12   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 592）                 |
| WP-38 | Angular 專屬 story：Tab／Pagination 的 4 個隱藏 story 改用 <ArgTypes of={元件 class}>，Tab All 對齊 React，Input「Form Binding」保留並記一列 extra                                         | 階段 2 | 9    | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 589）                 |
| WP-39 | MznBackdrop 新增 className／style input 轉套到 .mzn-backdrop 根節點（Spin 的 pointer-events、Drawer 的 overlay class、Modal 的 backdrop class）                                            | 階段 2 | 3    | M      | 先量測       | 量測：名為 style 的 signal input 能否編譯並正確套到根節點                                                                                                                                       | WP-09                                                                                      | 已合併（PR 597）                 |
| WP-40 | MznOverflowCounterTag 的 host 改成 button，class 與內容落在 button 本身                                                                                                                    | 階段 2 | 12   | M      | 要問且要量測 | 量測：原型確認 host 改 button 後 tooltip 佔位節點位置，重跑 overflow-tooltip 與 multiple-date-picker 報告；O-43（counter 外層的 span 由誰產生）                                                 | WP-04（同一份報告，story 修正先合併）                                                      | 已合併（PR 596）                 |
| WP-41 | TagGroup：群組內的 MznTag 以 host 當外層 span、tag 畫在內層，transition="fade" 生效                                                                                                        | 階段 2 | 27   | M      | 先量測       | 量測：原型在兩套 Storybook 以真實瀏覽器量測群組與 tag 的盒子、display、min-\*、換行；O-43（與原型一起看）                                                                                       | WP-03                                                                                      | 已合併（PR 596）                 |
| WP-81 | 父層 size 的 DI token：Section、PageHeader、FilterArea                                                                                                                                     | 階段 2 | 0    | L      | 可直接動工   | 無（token 見 D-60）                                                                                                                                                                             | WP-25、WP-06                                                                               | 已合併（PR 598）                 |
| WP-87 | MznNavigationUserMenu 補上 inputPosition、isMatchInputValue 與四個 scrollbar\* input                                                                                                       | 階段 2 | 0    | S      | 可直接動工   | 無                                                                                                                                                                                              | 無（與 WP-18 同一個家族，不同檔案）                                                        | 已合併（PR 593）                 |
| WP-61 | Transition directives：在 React 會卸載的時機隱藏 host，補上 lazyMount，讓 keepMount 與 appear 生效                                                                                         | 階段 3 | 2    | L      | 先量測       | 先量測：在 Angular Storybook 實際開關 Modal、Drawer、獨立 Backdrop，確認目前有沒有開關動畫                                                                                                      | WP-05                                                                                      | 已合併（PR 597）                 |
| WP-62 | Backdrop：卸載判斷從 MznBackdrop 移到 Modal、Drawer、MediaPreviewModal                                                                                                                     | 階段 3 | 2    | L      | 先量測       | 先量測：沿用 WP-61 的動畫量測，WP-61 合併後再量一次                                                                                                                                             | WP-09、WP-39、WP-61                                                                        | 已合併（PR 597）                 |
| WP-63 | Picker 面板套上 mznFade 並新增 fadeProps，刪除 date-time-picker 的 deviation 列                                                                                                            | 階段 3 | 5    | L      | 可直接動工   | 無                                                                                                                                                                                              | WP-61、WP-62、WP-68、WP-00                                                                 | 已合併（PR 597）                 |
| WP-68 | MznPopper：關閉時把 host 移出 DOM                                                                                                                                                          | 階段 3 | 2    | M      | 可直接動工   | 無                                                                                                                                                                                              | WP-02、WP-13                                                                               | 已合併（PR 596）                 |
| WP-32 | Picker 家族移除 deprecated output 舊名、Calendar 的 noShadow／cellHover，MultipleDatePicker 的 datesChanged 改為 change                                                                    | 階段 4 | 22   | M      | 動工前要問   | O-15（datesChanged 改為 change 是第一個值變更類改名）；O-13（MznRangeCalendar、MznDatePickerCalendar、MznTimePickerPanel、MznDateRangePickerCalendar 等子元件的舊名是否同批改）；O-18（合併時） | 無                                                                                         | 未開始                           |
| WP-33 | Overlay 與 Feedback 移除 closed 等 deprecated 舊名；InlineMessage 的 role／aria-live 改為 host 的靜態預設屬性                                                                              | 階段 4 | 12   | S      | 部分可動工   | O-13（MznNotificationCenterDrawer、MznCropperModal 的 closed 等是否同批改名）；O-18（合併時）                                                                                                   | WP-09                                                                                      | 未開始                           |
| WP-34 | Upload 家族：output 改用 EventEmitter.observed、移除三個 ...Enabled input 與 7 個舊名 output                                                                                               | 階段 4 | 19   | L      | 可直接動工   | O-18（合併時）                                                                                                                                                                                  | WP-22（新增：同檔 upload-item.component.ts）、WP-33（新增：MznBackdrop closed 的內部綁定） | 未開始                           |
| WP-46 | MznPopper API 對齊 React：arrow、placementChange、options bundle，移除 5 個 flat input                                                                                                     | 階段 4 | 10   | L      | 部分可動工   | O-25（內建的 flip()／hide() 是否一起移除）；O-18（合併時）                                                                                                                                      | WP-13、WP-68（同檔，依階段順序）                                                           | 未開始                           |
| WP-50 | Dropdown：extraClass 改名為 className、移除 hovered、MznDropdownItem 不再把 customWidth 寫到清單                                                                                           | 階段 4 | 3    | M      | 要問且要量測 | O-26（inputPosition="inside" 時 customWidth 的畫面變化）；量測：popper 模式設 customWidth 時開啟清單修改前後的寬度（真實瀏覽器）；O-18（合併時）                                                | WP-10、WP-30（JSON 原列；批次順序相反，只需不同時進行）                                    | 未開始                           |
| WP-30 | click 慣例：React onClick 對應 Angular clicked（Tag、SelectionCard 改名，ActionButton、SpinnerButton 移除多出的 clicked）                                                                  | 階段 4 | 12   | M      | 可直接動工   | O-18（PR 準備合併時確認 rc 切法，不擋動工）                                                                                                                                                     | WP-10                                                                                      | 未開始                           |
| WP-31 | Checkbox、Radio、Toggle、SelectionCard 補上 change output，並擋下原生 change 冒泡                                                                                                          | 階段 4 | 4    | M      | 動工前要問   | O-22（原生事件擋在哪一層）；O-18（合併時）                                                                                                                                                      | 無                                                                                         | 未開始                           |
| WP-35 | Cascader 與 AutoComplete：移除舊名 output，searchChange 改為 search，新增 React payload 的 change 並移除 valueChange／selectionChange                                                      | 階段 4 | 10   | M      | 要問且要量測 | O-15；O-23（移除 selectionChange 的後果）；O-22；量測：樣板在內部 div[mznDropdown] 上綁的 (select) 是否收到原生 select 事件（單元測試）；O-18（合併時）                                         | 無                                                                                         | 未開始                           |
| WP-36 | FilterArea 與 Input 的 output 對齊 React：submit／reset、change、select、clear                                                                                                             | 階段 4 | 9    | M      | 動工前要問   | O-15；O-21（MznInput change 的 payload）；O-22；O-18（合併時）                                                                                                                                  | WP-06                                                                                      | 未開始                           |
| WP-37 | Slider、Pagination、Tab 的值變更 output 對齊 React：change 取代 valueChange／pageChanged，移除 pageSizeChanged／activeKeyChange                                                            | 階段 4 | 6    | M      | 動工前要問   | O-15；O-13（MznPaginationJumper pageChanged、MznPaginationPageSize pageSizeChanged）；O-22；O-18（合併時）                                                                                      | WP-07、WP-12                                                                               | 未開始                           |
| WP-10 | Dropdown 內部元件（未對外匯出）的 API 對齊 React；SelectButton 與 Input 補上 closeOnSelect                                                                                                 | 階段 4 | 14   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 593）                 |
| WP-44 | Picker 家族移除 Angular 自創的 input／output（DatePicker 3 個 flat、TimePanel cellHeight、MultipleDatePicker cancelText／confirmText／active；DateTimePicker 10 個 output 與 mode 待確認） | 階段 4 | 18   | M      | 部分可動工   | O-03（date-time-picker-1 的 10 個 output）；O-02（multiple-date-picker-6 的 mode）；O-13（MznDatePickerCalendar 的 3 個 flat）；O-18（合併時）                                                  | WP-32                                                                                      | 未開始                           |
| WP-45 | AutoComplete：Search Text Control Ref story 對齊、方法改名為 reset()／setSearchText()、移除 active／clearable／onRemoveCreated，onInsert 記精確 deviation                                  | 階段 4 | 15   | M      | 部分可動工   | O-24（reset() 的語意）；O-18（合併時）                                                                                                                                                          | WP-35、WP-29（新增：onInsert 精確列）                                                      | 未開始                           |
| WP-47 | PageFooter：actions 與 dropdownProps bundle input、空的 ButtonGroup、hostClass 改名為 className                                                                                            | 階段 4 | 9    | M      | 可直接動工   | O-18（合併時）                                                                                                                                                                                  | WP-14                                                                                      | 未開始                           |
| WP-48 | Upload：minor 尺寸的非圖片檔不渲染圖卡、移除 Uploader 的 fillWidth；UploadItem 的 fileName／thumbnailUrl 待確認                                                                            | 階段 4 | 6    | S      | 部分可動工   | O-04（upload-item-3：fileName／thumbnailUrl 與 UploadFile.name／thumbnailUrl）；O-18（合併時）                                                                                                  | WP-34                                                                                      | 未開始                           |
| WP-49 | Table：移除 emptyText 與 selection／expansion／sort 的簡寫 API                                                                                                                             | 階段 4 | 5    | M      | 可直接動工   | 無（O-18 已回答，見 D-64）                                                                                                                                                                      | WP-12                                                                                      | 已合併（PR 599）                 |
| WP-51 | 移除 BaseCard 的 active、ButtonGroup 的 role input；FloatingButton 新增 component input                                                                                                    | 階段 4 | 3    | M      | 可直接動工   | O-18（合併時）                                                                                                                                                                                  | 無                                                                                         | 未開始                           |
| WP-52 | Navigation：移除沒有作用的 collapsedPlacement；資料驅動的 items 待確認                                                                                                                     | 階段 4 | 2    | M      | 部分可動工   | O-01（navigation-5：items input）；O-18（合併時）                                                                                                                                               | 無                                                                                         | 未開始                           |
| WP-53 | ContentHeader：以 backClick.observed 決定是否渲染返回鈕，移除 showBackButton                                                                                                               | 階段 4 | 1    | S      | 可直接動工   | O-18（合併時）                                                                                                                                                                                  | WP-03                                                                                      | 未開始                           |
| WP-54 | MznInput：修掉被粗粒度 deviation 列蓋住的 18 個 input 差異，deviation 只留 aria-\*                                                                                                         | 階段 4 | 0    | L      | 部分可動工   | O-27（prefixIcon／prefixText／suffixText 的去留與 inputProps 的形式）；O-37（readonly 是否改名）；O-18（合併時）                                                                                | WP-29、WP-36                                                                               | 未開始                           |
| WP-82 | 預設值對齊 React（其他工作包沒涵蓋的項目）                                                                                                                                                 | 階段 4 | 0    | M      | 部分可動工   | O-14（popper disablePortal、media-preview-modal disableCloseOnBackdropClick）；O-35（Tooltip tooltipDisablePortal；其餘 7 項可直接動工）                                                        | WP-45、WP-47、WP-43、WP-37                                                                 | 未開始                           |
| WP-85 | 被粗粒度 deviation 列遮住的 API 差異（Input 以外）                                                                                                                                         | 階段 4 | 0    | L      | 部分可動工   | O-15（accordion expandedChange、textarea valueChange）；O-36（checkbox hint、detached、error）；O-37（textarea readonly）；O-38（description-title text）；精確列與修正兩類可直接動工           | WP-29、WP-27、WP-54、WP-31、WP-63                                                          | 未開始                           |
| WP-19 | FilterArea：收合時第二行以後的 FilterLine 不留在 DOM                                                                                                                                       | 階段 5 | 56   | M      | 動工前要問   | 無（O-09 已回答，見 D-58）                                                                                                                                                                      | WP-06（同一個 story 檔的參數對齊先合併）                                                   | 已合併（PR 598）                 |
| WP-21 | CheckboxGroup 的 disabled 改成可區分未設定與 false；editableInput 有傳時不再併入預設值                                                                                                     | 階段 5 | 34   | S      | 可直接動工   | 無（O-10 已回答，見 D-42）                                                                                                                                                                      | 無                                                                                         | 已合併（PR 594）                 |
| WP-55 | Table：拖曳改為只有把手圖示可拖，並支援鍵盤重排                                                                                                                                            | 階段 5 | 81   | L      | 動工前要問   | 無（O-06 已回答，見 D-61）                                                                                                                                                                      | WP-12                                                                                      | 已合併（PR 599）                 |
| WP-56 | Modal：新增與 React 同名的 header／footer input 與 cancel／confirm，ModalFooter 的 output 改成 React 名稱                                                                                  | 階段 5 | 28   | L      | 部分可動工   | O-44（header／footer input 的判斷規則；ModalFooter 的 input 與 output 改名可先做）；O-18（合併時）                                                                                              | WP-27、WP-14、WP-62                                                                        | 未開始                           |
| WP-57 | Modal：extendedSplit 版面由元件自己渲染，兩側內容用同名的 TemplateRef input                                                                                                                | 階段 5 | 3    | M      | 可直接動工   | 無                                                                                                                                                                                              | WP-56                                                                                      | 未開始                           |
| WP-58 | Message：service 自動掛載容器、補上離場動畫、API 照 React 收斂，並把 Message 與 AlertBanner 的 notifier 分開                                                                               | 階段 5 | 11   | L      | 部分可動工   | O-41（公開的 MznNotifierService 的角色；AlertBanner 是否自動掛載）                                                                                                                              | WP-61                                                                                      | 未開始                           |
| WP-59 | NotificationCenter：新增 MznNotificationCenterService，補上資料上的 viewAll 設定，按鈕改由事件綁定推導                                                                                     | 階段 5 | 5    | L      | 可直接動工   | 無                                                                                                                                                                                              | WP-33、WP-58                                                                               | 未開始                           |
| WP-60 | DropdownAction：移除內部的 mode，按鈕依 callback 推導；actionConfig 帶 callback                                                                                                            | 階段 5 | 5    | L      | 動工前要問   | O-12（動工時就問；MznNavigationUserMenu 轉發同一組 output，一併列出；回答「還不知道」時內部元件部分可先做）                                                                                     | WP-10、WP-30                                                                               | 未開始                           |
| WP-64 | RangeCalendar：移植跨過停用日期的範圍掃描，補上 4 個缺少的 story                                                                                                                           | 階段 5 | 4    | L      | 部分可動工   | O-08（範圍掃描與 3 個相關 story 等這題；Near Viewport Edge story 可先移植）                                                                                                                     | 無                                                                                         | 未開始                           |
| WP-65 | Breadcrumb：資料驅動的下拉項目（options）                                                                                                                                                  | 階段 5 | 4    | L      | 可直接動工   | 無                                                                                                                                                                                              | WP-02                                                                                      | 已合併（PR 596）                 |
| WP-66 | Table：resizable 時最後一個資料欄與 toggleable／collectable 欄也有調整把手                                                                                                                 | 階段 5 | 3    | M      | 動工前要問   | 無（O-07 已回答，見 D-62）                                                                                                                                                                      | WP-12                                                                                      | 已合併（PR 599）                 |
| WP-67 | ContentHeader：新增 actions／filter／utilities bundle input，投影保留為備援                                                                                                                | 階段 5 | 3    | L      | 部分可動工   | O-11（filter 與 utilities 的 bundle 試做後確定做不到完整對應時才問）                                                                                                                            | WP-14、WP-47、WP-17、WP-53、WP-29                                                          | 未開始                           |
| WP-69 | Table：以 @tanstack/angular-virtual 實作 virtual scrolling                                                                                                                                 | 階段 5 | 2    | XL     | 可直接動工   | 無                                                                                                                                                                                              | WP-12                                                                                      | 未開始                           |
| WP-86 | MznDropdown：關閉時按方向鍵會開啟清單                                                                                                                                                      | 階段 5 | 0    | M      | 可直接動工   | 無（O-47 已回答，見 D-36）                                                                                                                                                                      | 無                                                                                         | 已合併（PR 593）                 |
| WP-70 | React／Vue：Cascader 的輸入框補上 role="combobox" 與 aria-expanded                                                                                                                         | 階段 6 | 46   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 595）                 |
| WP-71 | React／Vue：非送出用途的 Button 補上 type="button"，並拿掉返回鈕 span 上的 type                                                                                                            | 階段 6 | 41   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 595）                 |
| WP-72 | React／Vue：收窄 AutoComplete、DatePicker、TimePicker、DateTimeRangePicker 型別上從未使用的 prop                                                                                           | 階段 6 | 25   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 595）                 |
| WP-73 | React／Vue：小型型別修正（Cropper、Radio segmentedStyle、DropdownItem sameWidth、AlertBanner），以及 Radio 的 name                                                                         | 階段 6 | 17   | M      | 部分可動工   | O-05（只擋 radio-2 的 1 筆，Radio 的 commit 動工前問；其餘 15 筆可直接動工）                                                                                                                    | 無                                                                                         | 已合併（PR 595）                 |
| WP-74 | React：SelectTrigger 不再把 value 物件洩漏到 div；Vue 拿掉刻意重現的綁定，刪除 5 列 deviation                                                                                              | 階段 6 | 13   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 595）                 |
| WP-75 | React／Vue：DropdownItemCard 的 aria-disabled、Table 表頭欄位順序、TextField story 的 tabIndex、Transition 的 Collapse story                                                               | 階段 6 | 10   | M      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 595）                 |
| WP-76 | React／Vue：單值 Slider 把手的 aria-label 不再帶「-1」                                                                                                                                     | 階段 6 | 7    | S      | 可直接動工   | 無                                                                                                                                                                                              | 無                                                                                         | 已合併（PR 595）                 |
| WP-43 | MznTooltip：維持 tooltip 前綴並記 8 列精確 deviation，新增 tooltipAnchor／tooltipContainer／tooltipPlacementChange 並各記一列                                                              | 階段 7 | 19   | M      | 可直接動工   | 無（O-17 已回答，見 D-35）                                                                                                                                                                      | WP-29（新增：精確列需要成員名稱比對）                                                      | 已合併（PR 596）                 |
| WP-77 | 平台限制的精確 deviation 列（Section、TextField、Slider、Icon、Button、Checkbox），以及 TextField noPadding 改由 host 偵測                                                                 | 階段 7 | 11   | S      | 可直接動工   | 無                                                                                                                                                                                              | WP-29、WP-31                                                                               | 未開始                           |
| WP-78 | 次像素寬度差：CropperElement 的尺寸文字（修 React／Vue）與 Scrollbar 的一行文字（先量測）                                                                                                  | 階段 7 | 5    | S      | 先量測       | 先量測：裁切尺寸文字 1 個與 5 個 text node 的寬度；先量測：Scrollbar Horizontal Scroll 第 7 行在兩套 Storybook 的 childNodes 數與寬度                                                           | 無                                                                                         | 已合併（PR 595）                 |
| WP-83 | 開啟狀態的瀏覽器檢查表                                                                                                                                                                     | 階段 7 | 0    | L      | 可直接動工   | 無                                                                                                                                                                                              | 每張檢查表依賴該元件的最後一個工作包；總檢查依賴其餘全部工作包                             | 未開始                           |
| WP-84 | 規則文件更新：SKILL、CLAUDE.md、DEVIATIONS.md 檔頭、pitfalls                                                                                                                               | 階段 7 | 0    | M      | 部分可動工   | O-40（根目錄 CLAUDE.md 第 45、76 行）                                                                                                                                                           | WP-29、WP-27、WP-28、WP-30、WP-53、WP-59、WP-63、WP-80、WP-66、WP-72、WP-25、WP-81、WP-77  | 未開始                           |

## 工作包卡片

### WP-00　前置：PR 578 合併後在 main 重錄 baseline，記錄 campaign 的正式起點

- **狀態**：已完成（2026-12-28，無 PR：baseline 只存本機，數字記在本檔開頭）
- **結果**：PR 578 已於 2026-12-23 合併（`7c39585e`）。在 main `5d267da6` 錄得 1,373 筆、72 個非零元件；91 個 baseline 檔的 `commit` 都是 `5d267da6`（不帶 `+dirty`）。Vue 整輪 0 筆。與估計值沒有出入，沒有工作包的筆數需要更新。
- **階段**：階段 0 前置
- **筆數**：0　**工作量**：S　**元件**：全部（91 份報告）
- **Cluster**：無 diff　**附錄**：無
- **門檻**：動工前要問：向擁有者確認 PR 578 已經合併到 main（這不是 O-xx，是外部前提；沒合併之前不要錄）
- **依賴**：無
- **適用決策**：P-01、P-04、P-05
- **做法**：PR 578（分支 `fix/ng-picker-closed-panel-unmount`）合併後，`git fetch --all`、切到 main 並 `git pull`，啟動 React（:6006）與 Angular（:6007）兩套 Storybook，跑一次 `yarn parity:all --save-baseline`（整輪約 3.5 分鐘）。把總數、非零元件數、baseline 的 commit 寫進 `.claude/skills/ng-parity-campaign/work-packages.md`，當作 campaign 的正式起點。目前計劃檔用的 1,373 是估計值：83 份報告來自 main `0255d0f5` 的同一輪（那一輪的總數是 1,449），另外 8 份 picker 報告是在 PR 578 的分支上重跑的，其中 date-picker 38→12、date-range-picker 33→6、multiple-date-picker 62→51、time-picker 20→8，合計少 76 筆。實際數字與 1,373 不同時，逐元件列出差在哪裡，並更新受影響工作包的筆數。
- **使用端看得到的變化**：無。
- **風險與注意**：baseline 只存在本機（`tools/parity/.baseline/` 在 `.gitignore`），換機器或開新的 worktree 都要重錄。機器負載高的時候錄的 baseline 不能拿來比。PR 578 同時帶進 pitfall F22（關閉的面板不保留狀態的陷阱），WP-63 的設計以它為前提。
- **驗證**：`tools/parity/.baseline/ng/` 下 91 個 `<component>.json` 的 `commit` 欄位都等於當時的 main HEAD（不帶 `+dirty`），`savedAt` 屬於同一輪；另外啟動 Vue Storybook（:6008）跑一次 `yarn parity:vue:all`，把 Vue 的起點（預期 91 個元件全為 0；不是 0 時逐元件列出並回報）也寫進 `work-packages.md`，之後動到 React、core 或 harness 的工作包都拿它當比較基準。

### WP-01　Dropdown 家族：三個 story 檔對齊 React，加上 DropdownItemCard 與 DropdownAction 的三個內部小修正

- **狀態**：已合併（PR 586，2026-12-29）
- **結果（2026-12-29，baseline `1a8b1ab9`，1,417 筆）**：整輪 1,417 → 1,351（+0 new、−66 resolved），與預估一致。
  - **歸零方式**：`dropdown-item-card-1` 19 筆、`dropdown-item-card-2` 18 筆、`dropdown-action-1` 2 筆為**修正**（元件，共 39）；`dropdown-1` 24 筆、`dropdown-2` 2 筆、`dropdown-item-1` 1 筆為 **story 對齊**（共 27）。沒有用到 deviation 列或 harness 規則。
  - **回歸**、**解開遮蔽**、**路徑位移**：都是 0。
  - **剩下的**：dropdown 0；dropdown-item 11、dropdown-action 6（都是 API 類，屬 WP-10、WP-30、WP-50、WP-60、WP-73）；dropdown-item-card 10（`aria-disabled` 6 筆歸 WP-75，API 4 筆歸 WP-30、WP-50）。select、auto-complete 的筆數不變。
  - **驗證**：dropdown、select、autocomplete 的 spec 109／109（新增 3 個；還原元件修正後正好這 3 個失敗）。Chromium 對照 React：有渲染相關元素的 14 個 story，tag、描述、append／清除圖示的位置與尺寸全部相同（描述 12px、圖示 16×16）。`yarn check --templates` exit 0。沒有動到 core、react、vue，所以沒有跑 `yarn parity:vue:all`。
  - **O-17**：開工時提出，擁有者 2026-12-29 回答，見 D-35（方向鍵 WP-86、user menu WP-87）；不影響本包。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：66　**工作量**：S　**元件**：dropdown, dropdown-item, dropdown-item-card, dropdown-action
- **Cluster**：`dropdown-1`（24）、`dropdown-2`（2）、`dropdown-item-1`（1）、`dropdown-item-card-1`（19）、`dropdown-item-card-2`（18）、`dropdown-action-1`（2）　**附錄**：`families/dropdown.md`
- **門檻**：可直接動工（O-17 已回答，見 D-35）
- **依賴**：無
- **適用決策**：decisions.md 第五節「Angular story 與 React story 不一致」「使用者感覺不到的 Angular 修正」、P-04、P-09
- **做法**：Story 部分：`packages/ng/dropdown/dropdown.stories.ts`、`dropdown-item.stories.ts`、`dropdown-item-card.stories.ts` 共 13 處 `<div mznTag>` 改成 `<span mznTag>`；Auto Complete Example 的 story 元件把 host 設為 `display: block; width: 320px` 並刪掉內層 320px 的 `div`；Shortcuts story 的註記字串改成 React story 的全形標點原文。元件部分：`dropdown-item-card.component.ts` 拿掉描述 `<p mznTypography>` 上的 `variant="caption"`，並拿掉 appendIcon 那一個 `<i mznIcon>` 的 `[size]="16"`（兩個 checked icon 的 `[size]="16"` 保留，React 也有傳）；`dropdown-action.component.ts` 清除按鈕裡的 `<i mznIcon [icon]="closeIcon">` 加上 `[size]="16"`。
- **使用端看得到的變化**：無。副標的 class 由 `mzn-typography--caption` 變成 `mzn-typography--body`，append icon 少了 `mzn-icon--size`；已存的快照顯示兩邊計算後的字級（12px）與圖示大小（16px）本來就相同。
- **風險與注意**：MznSelect 也渲染 MznDropdownItemCard，所以 select 與 auto-complete 的報告要一起重跑。本包跨四個報告元件，依 P-09 開一個 PR、每個元件一個 commit，元件修正與 story 對齊分開 commit。
- **驗證**：單元測試寫在 `packages/ng/dropdown/dropdown-parts.spec.ts`：描述 `<p>` 的 class 不含 `mzn-typography--caption`；append icon 沒有 `mzn-icon--size`；清除按鈕的 icon 有 `mzn-icon--size`。對 dropdown、dropdown-item、dropdown-item-card、dropdown-action、select、auto-complete 各跑 `yarn parity -- <component> --baseline`，前四個不應再有本包列出的 `tag`、`attr`、`style`、`text` diff。真實瀏覽器確認副標字級仍是 12px、append icon 仍是 16px。`yarn check --templates` exit 0。

### WP-02　Breadcrumb：item 不再自動補 id（含 page-header、section 連帶）；關閉的 overflow popper 改由 WP-68 在 MznPopper 修

- **狀態**：已合併（PR 596，2026-12-30；WP-02、WP-04、WP-22、WP-40、WP-41、WP-43、WP-65、WP-68 共用）
- **結果（2026-12-30，baseline `db59951f`，689 筆）**：`breadcrumb-1` −35，由 WP-68 的修正帶走。
- **結果（2026-12-30，baseline `88ed7662`，1,052 筆）**：breadcrumb −9、page-header −4、section −3，合計 −16，0 筆新增。元件修正與 story 對齊各佔一部分。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：51　**工作量**：M　**元件**：breadcrumb, page-header, section
- **Cluster**：`breadcrumb-1`（35）、`breadcrumb-2`（9）、`page-header-1`（7）　**附錄**：`families/breadcrumb-slider-pagination-tab.md`（`breadcrumb-*`）、`families/page-chrome.md`（`page-header-1`）
- **門檻**：可直接動工：`breadcrumb-2` 與 `page-header-1`（16 筆）；`breadcrumb-1`（35 筆）不在本包動手，等 WP-68 合併後回來重跑確認（WP-68 的門檻見該卡）。
- **依賴**：WP-68（D-22 決定關閉的浮層在 MznPopper 元件層修，`breadcrumb-1` 的 35 筆由它帶走；只影響 `breadcrumb-1` 這一部分）
- **適用決策**：D-14（Breadcrumb 不再自動補 id，版面與 DOM 類已核可）、D-22、P-03、P-04
- **做法**：`packages/ng/breadcrumb/breadcrumb.component.ts` 的 `[itemId]`（第 86 行，目前綁 `slot.id`）只綁 item 自己的 `id`；`item.id ?? item.name` 這個 fallback（第 128 行）只留給 `@for` 的 track 與收合的 overflow 清單使用。`packages/ng/breadcrumb/breadcrumb.stories.ts` 的 With Dropdown 拿掉 React story 沒有傳的 `id` 欄位；`packages/ng/section/section.stories.ts` 的 `breadcrumbItems` 拿掉 `id`。`breadcrumb-1`：`breadcrumb-overflow-menu.component.ts` 不加 `@if`。D-22 決定由 MznPopper 在關閉時把 host 移出 DOM（WP-68），每個呼叫端因此都得到 React 的 DOM；本包在 WP-68 合併後重跑 breadcrumb 報告，確認 7 個 overflow 選單各 5 筆的位移 diff 消失。
- **使用端看得到的變化**：沒有傳 `id` 的 breadcrumb item，host 不再輸出 `id="<name>"`；明確傳入的 `id` 照常輸出。以這個自動產生的 id 當 CSS、錨點或測試 selector 的程式要改。PR 內文與 release note 要列出。
- **風險與注意**：`breadcrumb-1` 的 35 筆在 WP-68 合併前留在報告裡，不寫 deviation（P-03）。WP-68 合併後，原本被位移遮住的 diff 會浮出：With Dropdown 裡 dropdown 項目的 diff 屬於 WP-65，breadcrumb 要到 WP-65 才歸零。triage JSON 裡 WP-68 與 WP-65 都依賴本包：對 WP-68 而言指的是同一個檔案的先後（id 修正先合併），不是要本包先加 `@if`。若 D-22 之後由擁有者改選退路（Popper 留空 host），`breadcrumb-1` 的做法要重新問，不要自行補 `@if`。WP-68 之後要在真實瀏覽器確認 overflow 選單開啟時仍有滑入動畫。
- **驗證**：單元測試寫在 `packages/ng/breadcrumb/breadcrumb.component.spec.ts`：沒有 `id` 的 item 不渲染 id 屬性、有 `id` 的 item 會渲染；收合的 overflow 清單仍以 name 當 key。對 breadcrumb、page-header、section 各跑 `yarn parity -- <component> --baseline`：breadcrumb 的 9 筆、page-header 的 4 筆、section 的 3 筆 `@id` diff 消失。WP-68 合併後再跑 breadcrumb：35 筆消失，新出現的每一筆依 P-04 標記為「解開遮蔽」或「路徑位移」。`yarn check --templates` exit 0。

### WP-03　ContentHeader 不再渲染空的 back-button 與 utilities wrapper；page-header、content-header、description 三個 story 對齊

- **狀態**：已合併（PR 585，2026-12-29 確認）
- **結果（2026-12-28，baseline `c7578f55`，1,455 筆）**：整輪 1,455 → 1,417（+1 new、−39 resolved）。
  - **歸零方式**：`section-1` 23 筆為**修正**（元件）；`page-header-2` 11 筆、`content-header-3` 1 筆、`description-2` 4 筆為 **story 對齊**。沒有用到 deviation 列或 harness 規則。
  - **解開遮蔽（1 筆）**：page-header Default 的 `a[0]/span[0]@type`（React `button`、Angular 沒有）。React 把 `type="button"` 漏到返回鈕的 `span` 上，歸 WP-71（D-11：修 React）。Angular story 沒有手寫 `type`。
  - **回歸**：0。**路徑位移**：0。
  - **剩下的**：section 6、content-header 92、page-header 5、description 20，都是原本就在、屬於其他工作包的差異。
  - **實作上與卡片不同的地方**：返回鈕的 wrapper 拆成兩個分支，`showBackButton` 的自動按鈕一個、投影內容一個。原因是 wrapper 內若留著元件自己的 `@if／@else`，Angular 會在裡面放一個註解錨點，`childNodes` 就永遠不是 0，偵測不到「沒有投影」。輸出的 DOM 不變。
  - **已知限制（與 MznResultState 相同）**：偵測是單向的。使用端完全沒有寫 `[contentHeaderBackButton]`／`[contentHeaderUtilities]` 時 wrapper 被移除；寫在 `@if` 裡的，條件為假時 wrapper 仍會留著（空的），這一點與 React 不同，但內容之後出現時才有地方放。
  - **驗證**：單元測試 29／29（新增 8 個；還原修正後 3 個失敗）；section、page-header 的 spec 一併通過。真實瀏覽器對照 React：Section Vertical 與 Content Vertical 兩個 story 的每個 ContentHeader，標題位移、動作區寬度（188.85／423.94／540.44px）、兩個 wrapper 是否存在都相同。`yarn check --templates` exit 0。沒有動到 core、react、vue，所以沒有跑 `yarn parity:vue:all`。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：39　**工作量**：M　**元件**：section, page-header, content-header, description
- **Cluster**：`section-1`（23）、`page-header-2`（11）、`content-header-3`（1）、`description-2`（4）　**附錄**：`families/page-chrome.md`（`section-1`、`page-header-2`、`description-2`）、`families/content-header.md`（`content-header-3`）
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-14（ContentHeader 少掉空白間距、Section 標題位移 4px，版面與 DOM 類已核可）、decisions.md 第五節「Angular story 與 React story 不一致」、P-04、P-09
- **做法**：`packages/ng/content-header/content-header.component.ts`：back-button 的 `span` 只在 `showBackButton()` 為 true 或有 `[contentHeaderBackButton]` 投影時渲染；utilities 的 `span` 只在有 `[contentHeaderUtilities]` 投影時渲染。偵測投影內容沿用 MznResultState、MznEmpty 現有的寫法（signal 加 `afterRenderEffect`），不新增 input。Story：`packages/ng/page-header/page-header.stories.ts` 的 Default 改用 `content-header.stories.ts` 已對齊的 markup（返回鈕是 `<a contentHeaderBackButton>` 內的 `<span mznButton variant="base-tertiary" size="sub" iconType="icon-only" aria-label="Back">`，utility 是 `div[mznDropdown]` 包圖示按鈕，icon 帶 `[size]="16"`）；`content-header.stories.ts` 的 Main Size 第 4 個 header 把 DotHorizontal 按鈕包進 `div[mznDropdown]`（選項「匯出報表」「列印清單」，`placement="bottom-end"`）；`packages/ng/description/description.stories.ts` 的 Playground 把手寫 flex 樣式的 `div` 換成 `<div mznTagGroup>`。
- **使用端看得到的變化**：沒有返回鈕的 main size ContentHeader，標題左移 4px；沒有 utilities 的 ContentHeader，動作區尾端少 12px 間距。Section 與 PageHeader 內的 ContentHeader 同樣受影響。API 不變。PR 內文逐項列出。
- **風險與注意**：`page-header-2` 對齊後會浮出 1 筆 `span@type`（React 把 `type="button"` 漏到返回鈕的 `span`）；D-11 決定修 React（WP-71），Angular story 不可以手寫 `type` 把它蓋掉。`description-2` 修完後 description 還剩 9 筆 per-tag 的 style diff，屬於 WP-41。WP-53 會依 D-05 用 `backClick.observed` 取代 `showBackButton`，back-button wrapper 的條件到時要跟著改寫。WP-67 依 D-10 補上 bundle input 後，Main Size 第 4 個 header 的 story 要改用 bundle 重寫。本包跨多個元件，依 P-09 開一個 PR、每個元件一個 commit。
- **驗證**：單元測試寫在 `packages/ng/content-header/content-header.component.spec.ts`：沒有投影內容時兩個 wrapper 都不存在；各自有投影內容時存在；`showBackButton` 為 true 時 back-button wrapper 存在。對 section、content-header、page-header、description 各跑 `yarn parity -- <component> --baseline`；page-header 新出現的那一筆依 P-04 標記為「解開遮蔽」。真實瀏覽器對照 React：Section 的 Content Vertical 與 Section Vertical 兩個 story 的標題位置與動作區寬度。`yarn check --templates` exit 0。

### WP-04　MultipleDatePicker：Custom Actions story 對齊；tag 的 per-child span 由 WP-41 的 MznTag 結構修正帶走

- **狀態**：已合併（PR 596，2026-12-30；WP-02、WP-04、WP-22、WP-40、WP-41、WP-43、WP-65、WP-68 共用）
- **結果（2026-12-30，baseline `db59951f`，689 筆）**：multiple-date-picker −40：39 筆由 WP-41 的結構修正帶走，1 筆是 story 對齊。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：40　**工作量**：S　**元件**：multiple-date-picker
- **Cluster**：`multiple-date-picker-1`（39）、`multiple-date-picker-3`（1）　**附錄**：`families/pickers.md`
- **門檻**：可直接動工：`multiple-date-picker-3`（1 筆）；`multiple-date-picker-1`（39 筆）等 WP-41，WP-41 自己要先量測（群組內 MznTag 自己產生外層 span 的原型與真實瀏覽器量測）。
- **依賴**：WP-41（D-25 決定群組內的 MznTag 讓 host 當外層 span、tag 畫在內層，`multiple-date-picker-1` 的 39 筆由它帶走）
- **適用決策**：D-25、P-03、decisions.md 第五節「Angular story 與 React story 不一致」、P-04
- **做法**：`packages/ng/multiple-date-picker/multiple-date-picker.stories.ts` 的 Custom Actions 改成綁 `[actions]`（設定物件放在 story 元件的欄位），說明文字改用 React 的句子；元件已經有 `actions` input，不必改元件。`multiple-date-picker-1`：`multiple-date-picker-trigger.component.ts` 不手動替每個 `span[mznTag]` 包一層 `span`。依 D-25，`div[mznTagGroup]` 裡的 `span[mznTag]` 會在 WP-41 之後自己變成外層 span，trigger 的樣板不需要改；本包在 WP-41 合併後重跑報告確認 39 筆消失。
- **使用端看得到的變化**：無。
- **風險與注意**：triage JSON 原本的順序是本包先手動包 span、WP-41 再回收，所以 JSON 裡 WP-40、WP-41 都依賴本包。D-25 定案後不再手動包，對 `multiple-date-picker-1` 而言依賴方向反過來；WP-40（計數 tag 的結構）仍然只需要接在本包的 story 修正之後。若 WP-41 的原型行不通，D-25 要求停下來請擁有者改選，`multiple-date-picker-1` 的做法跟著那次的答案，不要自行改回手動包 span。`cancelText`、`confirmText` 兩個 input 會在 WP-44 依 D-02 移除，本包先讓 story 不再使用它們。
- **驗證**：`yarn parity -- multiple-date-picker --baseline`：Custom Actions 為 0 diff。WP-41 合併後再跑一次：Overflow Strategies 的 18 筆與 States 的 21 筆 style diff 消失；同時跑 `packages/ng/multiple-date-picker` 現有的 spec，並在真實瀏覽器確認 trigger 的高度、tag 間距與計數 tag 的溢位量測沒有改變。`yarn check --templates` exit 0。

### WP-05　Transition 與 Popper 的 story 對齊（Slide、Translate、Rotate、With Middleware）

- **狀態**：已合併（PR 587，2026-12-29）
- **結果（2026-12-29，baseline `9d84debf`，1,351 筆）**：transition 99 → 64（+2 new、−37 resolved），popper 13 → 12（+0 new、−1 resolved），總數 1,351 → 1,315。只改這兩個元件的 story 與文件，所以只重跑這兩份報告，總數由 baseline 推算。
  - **歸零方式**：全部是 **story 對齊**。沒有用到 deviation 列或 harness 規則。
  - **解開遮蔽（2 筆）**：Slide 與 Translate 的 `/` tag（React `div`、Angular `#roots`），與 Fade、Scale 原有的那一筆同一種：隱藏的 host 仍然掛載。歸 WP-61。
  - **回歸**：0。**路徑位移**：0。
  - **剩下的**：transition 的 DOM 5 筆（Fade、Scale、Slide、Translate 歸 WP-61，Collapse 歸 WP-75）與 API 59 筆（WP-79 浮出的）；popper 12 筆歸 WP-46 與 WP-68。
  - **驗證**：Chromium 對照 React。Slide、Translate 的四個 `from`、非預設的 duration／easing args，進場與離場的 `transition` 字串、終點 transform 與方塊位置都相同；離場後 React 卸載 Translate 的方塊、Angular 仍留著隱藏的 host（即上面的 WP-61）。Rotate 的圖示在預設與 `degrees: 90` 下旋轉角度、transition、位置都相同，MznIcon 的 `[style]` 沒有蓋掉 MznRotate 寫的 style。With Middleware 的提示文字字級、行高、位置與顏色相同。`yarn check --templates` exit 0。沒有改元件，所以沒有加單元測試，也沒有跑 `yarn parity:vue:all`。
  - **順帶修正**：`animations.mdx` 的 Rotate 說明有亂碼，並改成把 directive 直接放在圖示上的寫法。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：38　**工作量**：S　**元件**：transition, popper
- **Cluster**：`transition-2`（36）、`transition-3`（1）、`popper-4`（1）　**附錄**：`families/overlay.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：decisions.md 第五節「Angular story 與 React story 不一致」、P-04、P-09
- **做法**：`packages/ng/transition/animations.stories.ts`：Slide 與 Translate 兩個 story 改寫成 React 的結構，也就是一個 Toggle 加一個方塊，方塊分別掛 `mznSlide [keepMount]="true"` 與 `mznTranslate [from]="from"`，並把 duration、easing 的 args 傳進去；外層的 flex column 與並排示範各方向的 grid 都拿掉。Rotate story 把 `mznRotate` 直接放在 `<i mznIcon>` 上，並傳入 `degrees`、duration、easing 的 args。`packages/ng/popper/popper.stories.ts` 的 With Middleware 把提示文字的 `<span mznTypography variant="body">` 換成純 `<div>`。
- **使用端看得到的變化**：無。Angular Storybook 的 Slide、Translate 不再並排示範各個方向，`from` 改由 control 切換，與 React 相同。
- **風險與注意**：Slide 與 Translate 改完後各剩 1 筆 root 層級的 diff（隱藏的 host 仍然掛載），由 WP-61 收掉，所以本包完成時 transition 還不會歸零。Rotate：MznIcon 在同一個 host 上綁了 `[style]`，MznRotate 用 Renderer2 寫 style，要確認兩者不會互相蓋掉。D-18 的 Collapse story（改為在 React 與 Vue 補同名 story）不在本包。本包跨多個元件，依 P-09 開一個 PR、每個元件一個 commit。
- **驗證**：`yarn parity -- transition --baseline`：Slide 與 Translate 各由 18 筆降到 1 筆，Rotate 為 0。`yarn parity -- popper --baseline`：With Middleware 為 0。真實瀏覽器確認 Rotate 的圖示仍會旋轉、Slide 與 Translate 切換時仍有動畫。`yarn check --templates` exit 0。

### WP-06　FilterArea、Form 的 story 參數對齊；Input 密碼強度指示器與 spinner suffix 少一層包裝

- **狀態**：已合併（PR 588，2026-12-29）
- **結果（2026-12-29，baseline `963278fd`，1,315 筆）**：form 6 → 0、filter-area 64 → 60、input 43 → 22。三包合跑的整輪結果是 1,315 → 1,227（+3 new、−91 resolved）。
  - **歸零方式**：`input-1` 17 筆、`input-2` 4 筆為**修正**（元件）；`filter-area-2` 4 筆、`form-1` 6 筆為 **story 對齊**。沒有用到 deviation 列或 harness 規則。
  - **路徑位移（1 筆）**：Vertical Label 的 `//div[0]/div[2]`。同一個多出來的節點，改成吃 args 之後 class 從 `align-end` 變成 `align-start`，所以被算成一筆新的、一筆消失的。仍歸 WP-19。
  - **回歸**、**解開遮蔽**：都是 0。
  - **驗證**：input 的 spec 新增 2 個，修正前都失敗。Chromium 對照 React：Password Input 的指示器（位置、高度、12px 上內距）與 Measure Input、Formatter And Parser 的 spinner 位置都相同。`yarn check --templates` exit 0。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：31　**工作量**：S　**元件**：filter-area, form, input
- **Cluster**：`filter-area-2`（4）、`form-1`（6）、`input-1`（17）、`input-2`（4）　**附錄**：`families/filter-form-input.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：decisions.md 第五節「Angular story 與 React story 不一致」「使用者感覺不到的 Angular 修正」、P-04、P-09
- **做法**：`packages/ng/filter-area/filter-area.stories.ts`：Is Dirty 從 args 綁 `actionsAlign`、`resetText`、`size`、`submitText`（寫法同現有的 Loading story）；Sub Size 的兩個 input 加上 `inputName="name"` 與 `inputName="remark"`；Vertical Label 把寫死的 `actionsAlign="end"` 改成 `[actionsAlign]="actionsAlign"`。`packages/ng/form/form-field.stories.ts` 的 Playground 拿掉兩個 `mznCheckboxGroup` 上的 `name`。`packages/ng/input/input.component.ts`：拿掉密碼強度指示器外層的 `div`，把 `classes.indicatorContainer` 加到 `<div mznPasswordStrengthIndicator>` host 本身；spinner 分支的 `<span suffix>` 換成 `<ng-container ngProjectAs="[suffix]">`，讓 suffix 文字與 `div.mzn-input__spinners` 成為 `.mzn-text-field__suffix` 的直屬子元素。
- **使用端看得到的變化**：無。密碼強度指示器與 spinner 各少一層包裝元素，class 與 React 相同。
- **風險與注意**：Vertical Label 另有 2 筆目前被 `filter-area-1` 的位移遮住，要等 WP-19 才會消失。`inputName` 會在 WP-54 依 D-06、D-01 改成 React 的名稱，story 屆時要跟著改。Sub Size story 目前手動把 `[size]` 傳給每個欄位；D-17 的 FilterArea size token 完成後 story 要拿掉這些綁定，那項工作屬於 WP-81，不在本包。本包跨多個元件，依 P-09 開一個 PR、每個元件一個 commit。
- **驗證**：單元測試寫在 `packages/ng/input/input.component.spec.ts`：指示器的 host 同時帶 `mzn-input__indicator-container` 與 `mzn-input__password-strength-indicator`，外面沒有多一層；spinners 是 `.mzn-text-field__suffix` 的直屬子元素。對 filter-area、form、input 各跑 `yarn parity -- <component> --baseline`：Is Dirty、Sub Size、form 的 Playground、Password Input、Formatter And Parser、Measure Input 為 0。真實瀏覽器確認指示器上方的 12px 間距與 spinner 的位置不變。`yarn check --templates` exit 0。

### WP-07　Slider：刻度移到把手之前並包上 Typography span；story 文案對齊

- **狀態**：已合併（PR 588，2026-12-29）
- **結果（2026-12-29，baseline `963278fd`，1,315 筆）**：slider 38 → 10（+2 new、−30 resolved）。三包合跑的整輪結果是 1,315 → 1,227（+3 new、−91 resolved）。
  - **歸零方式**：`slider-1` 28 筆為**修正**（元件）；`slider-3` 2 筆為 **story 對齊**。沒有用到 deviation 列或 harness 規則。
  - **解開遮蔽（2 筆）**：Single 的兩個有刻度的 Slider，把手 `aria-label`（React `Slider Handler -1`、Angular `Slider Handler`）。歸 WP-76（D-11：修 React）。
  - **回歸**、**路徑位移**：都是 0。
  - **驗證**：slider 的 spec 新增 3 個（刻度在單值與範圍把手之前、文字包在 caption `span`），修正前都失敗。Chromium 對照 React：Single 與 Range 的刻度圓點、文字（12px、上邊距 8px、置中）與把手的位置都相同。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：30　**工作量**：S　**元件**：slider
- **Cluster**：`slider-1`（28）、`slider-3`（2）　**附錄**：`families/breadcrumb-slider-pagination-tab.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-14（Slider 刻度文字移到軌道下方置中，版面與 DOM 類已核可）、D-07（`onPrefixIconClick`／`onSuffixIconClick` 兩個函式 input 保留）、decisions.md 第五節「Angular story 與 React story 不一致」、P-04
- **做法**：`packages/ng/slider/slider.component.ts`：把 `@for (tick of ticks())` 區塊移到把手之前，順序變成 rail、track、ticks、handles；刻度文字改成 `<span mznTypography variant="caption">{{ tick.label }}</span>`，並 import MznTypography。`packages/ng/slider/slider.stories.ts` 的 With Icon Custom Click 兩段說明文字改成 React 的原文（寫 `onPrefixIconClick`／`onSuffixIconClick`）；story 實際綁的就是這兩個 input，D-07 也決定保留它們，所以文字是正確的。
- **使用端看得到的變化**：有刻度的 Slider：刻度文字原本貼在軌道上、沒有置中、字級 16px，修正後位於軌道下方、置中、caption 字級，把手畫在刻度圓點上方，與 React 相同。PR 內文列出。
- **風險與注意**：修完後 Single story 會浮出 2 筆 aria-label diff（React 的「Slider Handler -1」）；D-11 決定修 React（WP-76），Angular 不動。
- **驗證**：單元測試寫在 `packages/ng/slider/slider.component.spec.ts`：controls 容器內子節點的順序；刻度文字位於帶 `mzn-typography--caption` 的 `span` 內。`yarn parity -- slider --baseline`：28 筆 tag diff 與 2 筆 text diff 消失，新出現的 2 筆依 P-04 標記為「解開遮蔽」。真實瀏覽器把有刻度的 Slider story 與 React 並排比對修正前後。`yarn check --templates` exit 0。

### WP-08　Feedback 家族四個 story 對齊：AlertBanner 的 ButtonGroup、Empty 文案、Progress 的 `<p>`、Spin 的 `span`

- **狀態**：已合併（PR 588，2026-12-29）
- **結果（2026-12-29，baseline `963278fd`，1,315 筆）**：empty 8 → 0、progress 8 → 0、alert-banner 18 → 6、spin 4 → 3。三包合跑的整輪結果是 1,315 → 1,227（+3 new、−91 resolved）。
  - **歸零方式**：29 筆全部是 **story 對齊**。沒有用到 deviation 列或 harness 規則。
  - **回歸**、**解開遮蔽**、**路徑位移**：都是 0。
  - **剩下的**：alert-banner 的高度 3 筆歸 WP-09，其餘是 API 類與 Spin Nested 的既有差異。
  - **驗證**：Chromium 對照 React：AlertBanner 的 Interactive 與 With Actions 的按鈕群組、Progress 的說明文字、Empty 與 Spin 的版面都相同，`<p>` 沒有帶來 margin。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：29　**工作量**：S　**元件**：alert-banner, empty, progress, spin
- **Cluster**：`alert-banner-2`（12）、`empty-1`（8）、`progress-1`（8）、`spin-1`（1）　**附錄**：`families/feedback.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：decisions.md 第五節「Angular story 與 React story 不一致」、P-04、P-09
- **做法**：只改 story，不改元件。`packages/ng/alert-banner/alert-banner.stories.ts` 的 Interactive 與 With Actions 把包按鈕的 inline flex `div` 換成 `<div mznButtonGroup orientation="vertical">`，兩個 demo 元件 import MznButtonGroup。`packages/ng/empty/empty.stories.ts` 的 Action Prop 把第三、第四個 Empty 的 title 與 description 改成 React 的四個原文字串（「ReactElement - Single Button」等），Vue story 已經這樣寫。`packages/ng/progress/progress.stories.ts` 的 Line 把八個說明文字的 `<span mznTypography>` 改成 `<p mznTypography>`。`packages/ng/spin/spin.stories.ts` 的 Nested 把 `<div mznDescriptionContent>` 改成 `<span mznDescriptionContent>`。
- **使用端看得到的變化**：無。Angular Storybook 的 Empty 會出現「ReactElement」字樣，Vue Storybook 已經如此。
- **風險與注意**：Progress 的說明文字改成 `<p>` 後留意是否出現 margin 差異；附錄判斷不會有，因為兩邊 class 相同、目前也沒有 style diff。本包跨多個元件，依 P-09 開一個 PR、每個元件一個 commit。
- **驗證**：對 alert-banner、empty、progress、spin 各跑 `yarn parity -- <component> --baseline`：Interactive、With Actions、Action Prop、Line、Nested 為 0。alert-banner 另外 3 筆高度 diff 屬於 WP-09，會留著。`yarn check --templates` exit 0。

### WP-09　浮層 host 清理：Drawer 的 backdrop host 拿掉 class 與 role，Portal、Backdrop、Drawer、通知抽屜的 host 不佔版面

- **狀態**：已合併（PR 590，2026-12-30）
- **結果（2026-12-30，baseline `4a225793`，1,164 筆）**：drawer 10 → 1、notification-center 20 → 13、alert-banner 6 → 3、backdrop 4 → 3，總數 1,164 → 1,144（−20）。modal、portal 與其他元件不變。
  - **歸零方式**：20 筆都是**修正**（元件）。沒有用到 deviation 列或 harness 規則。
  - **回歸、解開遮蔽、路徑位移**：都是 0。整輪實測值是 1,147（+6 new、−23 resolved），多出來的是 cropper-element 的 +6／−3：圖片還沒載入，canvas 是預設的 300×150。同一份程式碼單獨重跑三次是 0／+6／0，內容與 WP-28 卡片記的相同，它也沒有用到這次改的 host，所以不計入。
  - **剩下的**：drawer 1 筆是 `output.closed`（WP-33）；backdrop 的 2 筆 DOM 歸 WP-62，1 筆 API 歸 WP-33；alert-banner 3 筆是 API。
  - **驗證**：spec 新增 7 個，修正前都失敗。Chromium 以 19 個 story（Drawer、Modal、Spin、通知抽屜、AlertBanner、MediaPreviewModal、Backdrop、Portal）比對修改前後：只有 Add Method（根節點高 124 → 108）與 AlertBanner Info（86 → 70）的位置改變，兩者都變成與 React 相同；浮層的位置、點遮罩關閉與動畫的有無都不變。除了 Spin On Modal（既有差異，見 `beyond-the-report.md`），開啟後的 backdrop、drawer、modal、banner 盒子都與 React 相同。
  - **Vue**：`yarn parity:vue` 91 個元件全為 0（動到共用內部元件，依規則附上）。
  - **沒有檢查的**：檢查表的鍵盤、焦點與事件項目沒有在瀏覽器重測，只有既有的 Drawer spec 涵蓋；由各元件最後一個工作包填 WP-83 時補上。
  - **`overlayClass`**：Drawer 內部這個欄位已經沒有使用處，一併刪除；WP-39 新增 `className` input 時再加回根節點。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：20　**工作量**：M　**元件**：drawer, backdrop, portal, notification-center, alert-banner
- **Cluster**：`drawer-1`（10）、`notification-center-1`（7）、`alert-banner-1`（3）　**附錄**：`families/overlay.md`（`drawer-1`）、`families/feedback.md`（`notification-center-1`、`alert-banner-1`）
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-14（通知抽屜與 portal host 不佔版面、Drawer 的 class 移到 backdrop 根節點，版面與 DOM 類已核可）、decisions.md 第五節「使用者感覺不到的 Angular 修正」、P-04、D-22（本包是 WP-62 的前置）
- **做法**：`packages/ng/drawer/drawer.component.ts`：拿掉樣板中 `div[mznBackdrop]` 上的 `[class]="overlayClass"` 與 `role="presentation"`，關閉時整條 host 鏈就沒有被比對的屬性，harness 既有的 empty-scaffold 規則會略過它。MznDrawer、MznBackdrop、MznNotificationCenterDrawer 的 host 設為 `display: contents`（先例是 MznAlertBanner 的 host）；MznPortal 的 host 設為 `display: none`，因為它的內容是經 ViewContainerRef 插在旁邊或搬到 container，host 本身永遠是空的。把 `mzn-drawer__overlay` 轉套到 portal 內的 `.mzn-backdrop` 根節點要靠 MznBackdrop 新增 `className` input，那是 WP-39 的工作，本包不做。
- **使用端看得到的變化**：關閉的 Drawer、通知抽屜，以及任何 portal 化的元件，不再於 flex 或 grid 父層佔一格、多出一個 gap。使用端直接寫在 `[mznDrawer]`、`[mznBackdrop]`、`[mznNotificationCenterDrawer]`、`[mznPortal]` host 上的尺寸、定位、margin 不再生效。PR 內文逐項列出。
- **風險與注意**：WP-39 合併前，開啟中的 Drawer 的 backdrop 上暫時沒有 `mzn-drawer__overlay` class；`packages/core/src/drawer/_drawer-styles.scss` 沒有這個 class 的規則，所以畫面不受影響。harness 只看得到關閉的 Drawer，開啟狀態只能靠真實瀏覽器檢查。本包動到 Portal 與 Backdrop 兩個共用元件，要附整輪 parity 結果。本包改的是 decisions.md 第四節「Modal／Drawer／Backdrop 是否已經沒有開關動畫」要量測的同一批 host：真實瀏覽器檢查時記下修改前後各自有沒有開關動畫，兩者必須相同，結果交給 WP-61 當它的量測依據；本包不處理動畫本身。WP-33、WP-39、WP-62 依賴本包。
- **驗證**：單元測試：關閉與開啟的 drawer，`div[mznBackdrop]` host 都沒有 class 與 role（`packages/ng/drawer/drawer.component.spec.ts`）；`disablePortal` 時內容仍然渲染在被隱藏的 portal host 旁邊（`packages/ng/portal/portal.component.spec.ts`）。對 drawer、backdrop、notification-center、alert-banner、modal、portal 各跑 `yarn parity -- <component> --baseline`，並附 `yarn parity:all --baseline` 的結果，每一筆 new 依 P-04 標記。真實瀏覽器各開一次 Drawer、Modal、通知抽屜、AlertBanner：位置、遮罩、點遮罩關閉與修改前相同，並記進 P-02 的開啟狀態檢查表。`yarn check --templates` exit 0。

### WP-10　Dropdown 內部元件（未對外匯出）的 API 對齊 React；SelectButton 與 Input 補上 `closeOnSelect`

- **狀態**：已合併（PR 593，2026-12-30）
- **結果（2026-12-30，baseline `10088f2b`，1,066 筆；O-48、WP-10、WP-86、WP-87 共用一個 PR）**：整輪 1,066 → 1,052（−14），0 筆新增。dropdown-action −3、dropdown-item −5、input −2、select-button −4。
  - **歸零方式**：14 筆都是**修正**。沒有用到 deviation 列或 harness 規則。
  - **`closeOnSelect` 只管點選**：和 React、Vue 一樣，為 false 時按 Enter 選取仍會關閉。
  - **附帶修正**：點選選項後焦點會移到 `<li>`，選單保持開啟時按 Escape 關不掉。改成 React 的做法，焦點留在觸發元素（D-40）。
  - **還與 React 不同**：SelectButton 沒有用 suffix 勾選圖示標示已選項目；沒有選項時 React 會開啟空的清單，Angular 不開啟。
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：14　**工作量**：M　**元件**：dropdown-action, dropdown-item, select-button, input
- **Cluster**：`dropdown-action-3`（5）、`dropdown-item-3`（4）、`dropdown-item-4`（1）、`select-button-1`（1）、`select-button-2`（1）、`input-3`（2）　**附錄**：`families/dropdown.md`（前五個）、`families/filter-form-input.md`（`input-3`）
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：decisions.md 第五節「未對外匯出的內部元件」「Output 的目標名稱」「React 有 bundle 或 flat prop、Angular 缺少」、D-01（舊名直接移除，不留別名）、D-03（名為 `select` 的 output 必須擋下原生事件，並有對應測試）、D-04（沒有對應 React prop 的 `clicked` 要移除；D-04 明列的是 ActionButton、SpinnerButton，MznInputSelectButton 多出的 `clicked` 是同一種情況，又屬未匯出的內部元件，依第五節直接對齊）
- **做法**：MznDropdownAction、MznDropdownItem、MznInputSelectButton 都沒有從套件入口匯出，改名不算破壞性。`packages/ng/dropdown/dropdown-action.component.ts` 刪除 `cancelled`、`cleared`、`confirmed` 三個 output 與它們的 emit，只留 `cancel`、`clear`、`confirm`。`packages/ng/dropdown/dropdown-item.component.ts` 刪除 `itemHovered` 與 `headerContentTemplate`（留 `hover` 與 `headerContent`），`selected` 改名為 `select`，刪除永遠為 true 的 `showCheckIcon` input 與 `resolveTreeCheckSite` 裡對它的判斷；同一個檔案的樣板在 `mznDropdownAction` 上綁的 `(cancelled)`、`(confirmed)`、`(cleared)`（第 364 到 366 行）改成 `(cancel)`、`(confirm)`、`(clear)`，第 367 行的 `(customClicked)` 留給 WP-30。`dropdown.component.ts` 兩處 `mznDropdownItem` 的內部綁定（`[headerContentTemplate]` 第 174、247 行，`[showCheckIcon]` 第 187、260 行，`(itemHovered)` 第 195、268 行，`(selected)` 第 199、272 行）、`dropdown-action.stories.ts`、`dropdown-item.stories.ts`、`dropdown-parts.spec.ts` 一起改；spec 裡斷言新舊名一起發出的測試（例如 `emits clear together with cleared`、`emits hover with itemHovered`）依 D-01 刪除或改寫成只斷言 React 名稱。`packages/ng/input/select-button.component.ts`：`selected` 改名為 `select` 並改成發出 `option.id`（React 的 payload，`SelectButton.tsx:93`），刪除沒有人綁的 `clicked` output，新增 `closeOnSelect = input(true)`，為 false 時選取後不關閉；`select-button.stories.ts` 第 26、38 行的 `(selected)="selectedValue = $event.id"` 改成 `(select)="selectedValue = $event"`。`packages/ng/input/input.component.ts` 的 `selectButton` bundle 型別加上 `closeOnSelect?: boolean`，`onSelectButtonOption` 依它決定是否關閉；`input.stories.ts` 的 Select Input 補上 React 的第四個 section，並把第一個 section 三個欄位的 `value="https://"` 改成 `defaultValue`（React 用的是 `defaultValue`，MznInput 也有這個 input；現在的寫法讓欄位無法編輯）。清單 header 裡的 input 會冒泡原生的 `select` 事件（選取文字時），要在到達 MznDropdownItem 的 host 之前擋下。
- **使用端看得到的變化**：無。三個元件都無法從 `@mezzanine-ui/ng/dropdown`、`@mezzanine-ui/ng/input` import；`selectButton.closeOnSelect` 是新增的選填欄位，預設值維持現有行為。
- **風險與注意**：WP-30（批 B）、WP-50（批 A）、WP-60 在 triage JSON 裡都依賴本包，所以本包雖然分在批 C，實際上要排在它們之前合併。MznInput 沒有組合 MznInputSelectButton，`closeOnSelect` 要在兩處各做一次。decisions.md 第四節列的量測「MznAutocomplete 的 `(select)` 是否會收到原生 select 事件」與本包是同一條事件路徑（`packages/ng/autocomplete/autocomplete.component.ts` 第 267、343 行在 `div[mznDropdown]` 上綁 `(select)`）；那項量測的歸屬是處理 AutoComplete output 的工作包，本包的單元測試若順帶量到，把結果寫進 PR 並回報。DropdownAction 的 `customClicked` 改 `clicked` 屬於 WP-30，`mode` input 的移除屬於 WP-60；O-12 的提問時機是「做 DropdownAction 前」，本包不需要它的答案。React 的 SelectButton 還把 `disabled` 與 `onVisibilityChange` 傳給 Dropdown、用 suffix 的勾選圖示標示已選項目，Angular 都沒做，報告看不到；這些屬於 P-02 的「沒有 diff 的行為缺口」，另表追蹤。
- **驗證**：單元測試：在清單 header 的 input 選取文字時，`(select)` 的處理函式不會被呼叫，點選項目時只呼叫一次（`dropdown-parts.spec.ts`）；`[closeOnSelect]="false"` 時選取後 dropdown 保持開啟，預設值時會關閉，MznInputSelectButton 與 MznInput 的 `selectButton` 各測一次（`input.component.spec.ts`）；MznInputSelectButton 的 `select` payload 是 `option.id`，而且從 host 內冒泡上來的原生 `select` 事件不會呼叫 `(select)` 的處理函式（D-03 的必要測試，兩個改名為 `select` 的元件都要有）。對 dropdown-action、dropdown-item、select-button、input、dropdown、select、auto-complete 各跑 `yarn parity -- <component> --baseline`，並附 `yarn parity:all --baseline`。`yarn check --templates` exit 0，確認套件內沒有任何樣板還綁舊名。

### WP-11　Cards 與 Controls 的七個 story 對齊；CheckboxGroup default 模式的 level checkbox 補上 detached 與自己的 name

- **狀態**：已合併（PR 589，2026-12-29；WP-11、WP-15、WP-16、WP-20、WP-38 共用）
- **結果（2026-12-29，baseline `5cad0a9f`，1,227 筆）**：base-card 4 → 1、quick-action-card 2 → 0、button 3 → 1、toggle 2 → 1、scrollbar 2 → 1、selection-card 26 → 24、tag 21 → 20、group 38 → 37。五包合跑的整輪結果是 1,227 → 1,164（+0 new、−63 resolved）。回歸、解開遮蔽、路徑位移都是 0。
  - **歸零方式**：`group-2` 1 筆為**修正**（元件）；其餘 12 筆為 **story 對齊**。沒有用到 deviation 列或 harness 規則。
  - **附錄的兩個推論都成立**：修正前，全選時「全選」checkbox 不顯示 checked；點擊它會多發一次含 `''` 的 `valueChange`。
  - **附帶處理**：加上 `detached` 之後，「全選」checkbox 不再跟隨群組的 `size`（Angular 專屬的 input），所以同時綁上 `[size]="size()"`，外觀不變。
  - **驗證**：checkbox 的 spec 新增 4 個，修正前都失敗（`size` 那一個是在加上 `detached`、還沒綁 `size` 時失敗）。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：13　**工作量**：S　**元件**：selection-card, tag, base-card, quick-action-card, toggle, button, scrollbar, group
- **Cluster**：`selection-card-2`（2）、`tag-2`（1）、`base-card-1`（3）、`quick-action-card-1`（2）、`toggle-1`（1）、`button-1`（2）、`scrollbar-2`（1）、`group-2`（1）　**附錄**：`families/cards-controls.md`
- **門檻**：可直接動工（修改內容）；PR 的切法另有待確認事項，見「風險與注意」，擁有者回答前照 P-08 的字面每個元件一個 PR
- **依賴**：無
- **適用決策**：decisions.md 第五節「Angular story 與 React story 不一致」「使用者感覺不到的 Angular 修正」、P-04、P-09
- **做法**：Story 部分：`packages/ng/selection-card/selection-card.stories.ts` 的 `MixedStatesStoryComponent` 加上 `host: { style: 'display: contents' }`；`packages/ng/tag/tag.stories.ts` 的 Tag Group 拿掉 Add tag 按鈕上的 `type="button"`；`packages/ng/card/base-card.stories.ts` 的 No Header Content 外面包一層 `<div style="display: flex; gap: 16px;">`；`packages/ng/card/quick-action-card.stories.ts` 的 As Link 改成 `<a mznQuickActionCard href="https://rytass.com/" target="_blank">`；`packages/ng/toggle/toggle.stories.ts` 的 Playground 拿掉 `label` 的 arg 與 argType 以及多出的 `<p>`，只綁 `[checked]`、`[disabled]`、`[size]`；`packages/ng/button/button.stories.ts` 的 Icon Only With Tooltip 把 `gap: 16px` 改成 `gap: var(--mzn-spacing-gap-base)`；`packages/ng/scrollbar/scrollbar.stories.ts` 的 Nested Scrollable 把 `<span mznTypography variant="body-highlight">` 的標籤改成 `<p mznTypography variant="body-highlight">`。元件部分：`packages/ng/checkbox/checkbox-group.component.ts` 讓 default 模式（非 chip，渲染在外側，`shouldRenderLevelOutside()` 分支，第 113 到 123 行）的 level checkbox 與 chip 模式（渲染在內容區，第 126 到 137 行）那一個有相同的綁定：`[detached]="true" [id]="levelControlName()" [name]="levelControlName()"`，對應 React 的 `id`／`name` 為 `${name}-level-control`（`CheckboxGroup.tsx:518、522`）。
- **使用端看得到的變化**：只有 `group-2`：default 模式的 level checkbox，input 的 name 變成 `<name>-level-control`；所有啟用中的選項都選取時它會顯示 checked；群組的值不再多發一次含 `''` 的變更事件。原生表單送出的欄位名稱因此改變。其餘七項沒有變化。
- **風險與注意**：toggle 的 Playground 目前在 root 就停止比對，對齊後 root 以下第一次被比較，可能出現新的 diff，要依 P-04 標記為「解開遮蔽」並決定歸屬。`group-2` 是行為修正，PR 內文要列出；「全選時不顯示 checked」「多發一次含 `''` 的變更事件」是附錄讀程式碼的結論，沒有實際執行過，動工時先寫會失敗的測試確認現況，現況與結論不同時停下來回報。本包有八個互不相關的元件，依 P-09 開一個 PR、每個元件一個 commit，P-04 的逐筆標記分元件列出；`group-2` 的元件修正與 story 對齊分開 commit。
- **驗證**：單元測試寫在 `packages/ng/checkbox/checkbox.component.spec.ts`，對象是帶 `level.active` 的 default 模式群組：level input 的 name 是 `<name>-level-control`；所有啟用中的選項都選取時 level 顯示 checked；群組的值永遠不含 `''`。對 selection-card、tag、base-card、quick-action-card、toggle、button、scrollbar、group 各跑 `yarn parity -- <component> --baseline`。`yarn check --templates` exit 0。

### WP-12　Table：表頭 fixed class、全選 checkbox 的 `aria-disabled`、分頁外層 `div`、移植 LoadingWithRecordCallbacks story

- **狀態**：已合併（PR 594，2026-12-30；WP-02、WP-12、WP-13、WP-17、WP-21、WP-23、WP-24 共用）
- **結果（2026-12-30，baseline `88ed7662`，1,052 筆）**：table 105 → 100：−11，浮出 6 筆，與預測相同。
  - **浮出的 6 筆（解開遮蔽）**：With Pagination、With Row Selection、With Bulk Actions 各 2 筆：每頁筆數選單的 `value="[object Object]"`（WP-74）、跳頁按鈕的 `type`（WP-71）。
  - **新 story 帶出的缺口**：移植 `LoadingWithRecordCallbacks` 時多出 106 筆，來自三個元件缺陷，已在同一個 PR 修正：沒有設 `width` 的操作欄不參與寬度分配；載入中全選 checkbox 沒有換成 skeleton；載入中操作欄的格子不是空的。修正後這個 story 為 0。
  - **Combined 的 `thead th[2]`**：沒有 `z-index`、`position`、`background-color` 的 diff。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：11　**工作量**：M　**元件**：table
- **Cluster**：`table-3`（1）、`table-4`（4）、`table-6`（4）、`table-8`（2）　**附錄**：`families/table.md`
- **門檻**：可直接動工：`table-3`、`table-4`、`table-8`；先量測：`table-6` 拿掉分頁外層後重跑 table 報告，確認浮出的 diff 數（附錄預測 8 筆，其中 2 筆由同一次 story 修正消掉，剩 6 筆）。數字不符時停下來回報。
- **依賴**：無
- **適用決策**：decisions.md 第五節「使用者感覺不到的 Angular 修正」「Angular story 與 React story 不一致」「React 有 bundle 或 flat prop、Angular 缺少」、P-04、D-11 與 D-13（浮出的 6 筆由 React 那邊修）
- **做法**：全部在 `packages/ng/table/`。`table.component.ts`：`headerSelectionCellClass` 與 `headerExpandCellClass` 拿掉 `headerCellFixed`（toggleable、collectable、資料欄的表頭保留）；表頭全選的 `mznCheckbox` 綁上 `[disabled]="false"`，讓它像 React 一樣輸出 `aria-disabled="false"`；刪除 `div.mzn-table__pagination` 外層與 `paginationWrapperClass`，把 `#paginationHost` 移到 `<nav mznPagination>` 上（`viewChild` 用 `read: ElementRef`），高度觀察照舊。`table.stories.ts`：Create Delete Transition 補上 React 有的 `renderResultSummary`；把 React 的 `LoadingWithRecordCallbacks` 逐字移植過來，刪除 Angular 專屬的 `LoadingWithRowState`。移植需要 `rowSelection.getCheckboxProps`：在 `table-types.ts` 的 `TableRowSelectionCheckbox`（第 373 行起）新增這個欄位（鏡像 `packages/core/src/table/table.ts:361`），並在元件裡讀取。
- **使用端看得到的變化**：`rowSelection` 多一個選填欄位 `getCheckboxProps`。分頁外層的 `div.mzn-table__pagination` 消失；這個 class 沒有任何樣式，只有使用端 CSS 直接選它時才會失效。
- **風險與注意**：拿掉分頁外層後，分頁子樹第一次被比較，With Pagination、With Row Selection、With Bulk Actions 各浮出 2 筆：React 的 page-size select 帶 `value="[object Object]"`（D-13，WP-74）與 jumper 按鈕的 `type`（D-11，WP-71）。table 在這兩包完成前到不了 0，期間不寫 deviation。新 story 的 skeleton 列可能帶出新的 diff。WP-37、WP-49、WP-55、WP-66、WP-69、WP-80 依賴本包。在 P-06 的擴充（WP-80）完成前，`yarn parity:stories` 不檢查 Angular，story 名稱是否對齊只能看 parity 報告的 missing 與 extra。
- **驗證**：單元測試寫在 `packages/ng/table/table.component.spec.ts`：`fixed: true` 時表頭 selection 與 expand cell 的 class 清單不含 `mzn-table__header__cell--fixed`；表頭 checkbox 的 input 有 `aria-disabled="false"`；`nav` 是 host 的直屬子節點且 `--mzn-table-pagination-height` 仍會被寫入；`getCheckboxProps` 的回傳值會套到列的 checkbox，loading 時不會被呼叫。`yarn parity -- table --baseline`：本包的 11 筆消失，新出現的每一筆依 P-04 標記並在 PR 內文列出歸屬的工作包；Combined 的 `thead th[2]` 不得出現 `z-index`、`position`、`background-color` 的 style diff。`yarn check --templates` exit 0。

### WP-13　MznPopper 改用 `transform: translate()` 定位

- **狀態**：已合併（PR 594，2026-12-30；WP-02、WP-12、WP-13、WP-17、WP-21、WP-23、WP-24 共用）
- **結果（2026-12-30，baseline `88ed7662`，1,052 筆）**：overflow-tooltip −11，0 筆新增，都是**修正**。
  - **量測**：8 個元件在真實瀏覽器各開啟一次。DatePicker、DateRangePicker、TimePicker、MultipleDatePicker 的位置與修改前相同；Breadcrumb、OverflowTooltip 的小數值取整。這 6 個的矩陣與 React 相同。
  - **TimeRangePicker**：修改前就和 React 不同，停下來問擁有者，三個框架一起修正（D-44）；現在三邊相同。
  - **NotificationCenter**：矩陣值與 React 不同，因為 Angular 的浮層沒有進 portal，座標以項目為基準。與時間文字的相對位置相同（下方 8px、x 相同），修改前後也相同。浮層高度不同是既有差異，記在 `beyond-the-report.md`。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：11　**工作量**：S　**元件**：popper, overflow-tooltip
- **Cluster**：`overflow-tooltip-1`（11）　**附錄**：`families/feedback.md`
- **門檻**：先量測：改完後把開啟的 popper 的 transform 矩陣與 React 逐值比對，8 個使用 `mznPopper` 的元件都要看。有任何一個值不同就停下來回報。
- **依賴**：無
- **適用決策**：D-14（Popper 改用 transform 定位，版面與 DOM 類已核可）、decisions.md 第四節（MznPopper 改用 transform 後的矩陣值）、P-04
- **做法**：`packages/ng/popper/popper.component.ts` 的 host 綁定（第 101、102 行）由 `[style.top.px]`／`[style.left.px]` 改成 `top: 0`、`left: 0` 加上 `transform: translate(Xpx, Ypx)`，x、y 依 devicePixelRatio 取整，與 floating-ui 的 `floatingStyles` 相同。算出來的矩陣必須等於 React 的值。
- **使用端看得到的變化**：畫面上的位置不變。popper 元素多了 transform，因此會成為內部 `position: fixed` 子孫的 containing block，與 React 相同。
- **風險與注意**：矩陣值不相等代表 offset 或 middleware 順序有真正的位置差，那是另一個問題，要停下來回報，不要在本包順手調整。修正後的位置無法從快照檢查（harness 不擷取 top／left），只能在真實瀏覽器驗證。本包是階段 3 的前置：WP-46 與 WP-68 改同一個檔案，都排在本包之後。MznTooltip 自己定位、不經過 MznPopper，用的也是 px 的 `left`／`top`（`packages/ng/tooltip/tooltip.directive.ts:462-465`），開啟狀態從未被快照；它不在本包範圍，屬於 P-02 的「沒有 diff 的行為缺口」，另表追蹤。
- **驗證**：單元測試寫在 `packages/ng/popper/popper.component.spec.ts`：開啟的 popper host 的 style 是 `top: 0`、`left: 0` 加 `transform`，沒有 px 的 top／left。對 overflow-tooltip、breadcrumb、notification-center、date-picker、date-range-picker、time-picker、time-range-picker、multiple-date-picker 各跑 `yarn parity -- <component> --baseline`，並附 `yarn parity:all --baseline`；overflow-tooltip 的 11 筆 transform diff 消失。真實瀏覽器把上述 8 個元件各開啟一次：修改前後 popper 位於同一個像素位置，並與 React 的矩陣逐值比對，結果記進 P-02 的開啟狀態檢查表。`yarn check --templates` exit 0。

### WP-14　以加法補上 bundle input：ResultState 的 `actions`、NotificationCenter 的 `cancelButtonProps`／`confirmButtonProps`

- **狀態**：已合併（PR 598，2026-12-31；WP-14、WP-19、WP-25、WP-81 共用）
- **結果（2026-12-31，baseline `21804712`，445 筆）**：result-state −1、notification-center −2，都是修正。型別是 `@mezzanine-ui/ng/button` 的 `ButtonProps`（D-59），之後的 PageFooter、Modal、ContentHeader 直接沿用。
  - **`onClick`**：和 React 相同，會取代 NotificationCenter 內建的處理，`(cancel)`、`(confirm)` 不發出，通知也不會自動關閉。
  - **不含**：`mznNotificationItem` 沒有加這兩個 input，留給 WP-59。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：3　**工作量**：M　**元件**：result-state, notification-center
- **Cluster**：`result-state-1`（1）、`notification-center-2`（2）　**附錄**：`families/feedback.md`
- **門檻**：無（O-29 已回答，見 D-59）
- **依賴**：無
- **適用決策**：decisions.md 第五節「React 有 bundle 或 flat prop、Angular 缺少」、D-10（投影保留為備援、input 優先；共用按鈕設定型別）
- **做法**：`packages/ng/result-state/result-state.component.ts` 新增 `actions` input，外層形狀鏡像 React 的 `ResultStateActions`（只有 `secondaryButton`，或 `secondaryButton` 加 `primaryButton`；`ResultState.tsx:32-48`），每顆按鈕的設定型別用待確認事項定下的那一個，渲染方式比照 MznEmpty（secondary 用 `base-secondary`、primary 用 `base-primary`，size 取自元件）；有設 `actions` 時忽略投影的 `[actions]` 內容，與 React 忽略 children 相同。`packages/ng/notification-center/notification-center.component.ts` 新增 `cancelButtonProps` 與 `confirmButtonProps` 兩個 bundle input（React 的型別是完整的 `ButtonProps`，`NotificationCenter.tsx:76、84`），綁到樣板裡現有的兩顆 `<button mznButton>`（第 130 到 141 行），沒給的欄位用 React 的預設值（cancel：`base-secondary`、`minor`；confirm：`minor`）。bundle 的型別與支援哪些欄位等擁有者回答，本卡不先定。現有的兩個先例欄位不同：`EmptyActionConfig`（`packages/ng/empty/typings.ts`）是 children、disabled、loading、onClick，刻意不含 size、variant；`DropdownActionButtonProps`（`packages/ng/dropdown/dropdown-action.component.ts:21`）是 disabled、loading、size、variant。NotificationCenter 這兩顆按鈕在 React 可以被 bundle 蓋掉 variant 與 size，所以 `EmptyActionConfig` 原樣不夠用；要沿用哪一個、擴充哪一個、還是新定一個共用型別，等擁有者回答。
- **使用端看得到的變化**：無，純新增。ResultState 同時給 `actions` 與投影的按鈕時，以 `actions` 為準。
- **風險與注意**：這裡定下的按鈕設定型別會被 WP-47（PageFooter）、WP-56（Modal）、WP-67（ContentHeader）重用，定案後再改名就是破壞性變更。Angular 樣板無法把物件展開到元件上，bundle 只能是 React `ButtonProps` 的子集，JSDoc 要寫明支援哪些欄位。NotificationCenter 的 `showConfirmButton`／`showCancelButton` 會在 WP-59 依 D-05 改成依事件綁定判斷，本包不動它們。
- **驗證**：單元測試：ResultState 的單按鈕與雙按鈕 bundle 都渲染正確、`actions` 優先於投影內容（`packages/ng/result-state/result-state.component.spec.ts`）；NotificationCenter 的 bundle 值會蓋過預設值（實際測哪些欄位依待確認事項定下的型別），沒給 bundle 時維持現有輸出（`packages/ng/notification-center/notification-center.component.spec.ts`）。對 result-state、notification-center 各跑 `yarn parity -- <component> --baseline`：三筆 `__api__` 的 input diff 消失。`yarn check --templates` exit 0。

### WP-15　Layout 的兩個 story 對齊：拿掉 `:host` 邊框、補上 `className="main-foo"`

- **狀態**：已合併（PR 589，2026-12-29；WP-11、WP-15、WP-16、WP-20、WP-38 共用）
- **結果（2026-12-29，baseline `5cad0a9f`，1,227 筆）**：與 WP-20 一起量，layout 79 → 40。五包合跑的整輪結果是 1,227 → 1,164（+0 new、−63 resolved）。回歸、解開遮蔽、路徑位移都是 0。
  - **歸零方式**：5 筆都是 **story 對齊**。
  - **剩下的 40 筆**：都在 NavigationHeader 與 nav 標題，歸 WP-18 與 `layout-1`。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：5　**工作量**：S　**元件**：layout
- **Cluster**：`layout-3`（4）、`layout-4`（1）　**附錄**：`families/layout-navigation.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：decisions.md 第五節「Angular story 與 React story 不一致」、P-04
- **做法**：只改 `packages/ng/layout/layout.stories.ts`。刪除 `LayoutPlaygroundComponent` 與 `LayoutDualPanelsComponent` 的 `styles` 陣列（裡面的 `:host` 邊框讓 layout 根節點窄了 2px）；Playground 的 `<div mznLayoutMain>` 加上 `className="main-foo"`，MznLayoutMain 已經有會併入 host class 的 `className` input。
- **使用端看得到的變化**：無。
- **風險與注意**：Playground 與 With Dual Panels 的寬度差是 242px：本包的 2px 邊框加上 WP-20 的 240px 關閉側欄，兩包都完成後寬度 diff 才會歸零。
- **驗證**：`yarn parity -- layout --baseline`：兩邊的根節點寬度都是 1248px，Playground 的 `main-foo` class diff 消失。`yarn check --templates` exit 0。

### WP-16　Upload：host 上殘留的 `id`／`name` 屬性清掉，Id Name Binding story 對齊

- **狀態**：已合併（PR 589，2026-12-29；WP-11、WP-15、WP-16、WP-20、WP-38 共用）
- **結果（2026-12-29，baseline `5cad0a9f`，1,227 筆）**：upload 18 → 16。五包合跑的整輪結果是 1,227 → 1,164（+0 new、−63 resolved）。回歸、解開遮蔽、路徑位移都是 0。
  - **歸零方式**：2 筆都是**修正**（元件）；story 同時對齊。
  - **驗證**：新增 `packages/ng/upload/upload.component.spec.ts`（2 個，修正前都失敗）。以靜態 `id` 寫在 host 上時，修正前 `<label for>` 會對到 host 而不是檔案 input。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：2　**工作量**：S　**元件**：upload
- **Cluster**：`upload-1`（2）　**附錄**：`families/upload-cropper.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：decisions.md 第五節「使用者感覺不到的 Angular 修正」「Angular story 與 React story 不一致」、P-04
- **做法**：`packages/ng/upload/upload.component.ts` 的 host metadata 加上 `'[attr.id]': 'null'` 與 `'[attr.name]': 'null'`，寫法與 MznUploadItem 處理 `type` 相同，讓靜態寫在 `<div mznUpload>` 上的 `id`、`name` 只到隱藏的 file input。`packages/ng/upload/upload.stories.ts` 的 Id Name Binding 拿掉 React story 沒有的 `mode`、`accept`、`[multiple]` 與投影的 `<span>`。
- **使用端看得到的變化**：`<div mznUpload id="..." name="...">` 的 host 不再帶重複的 `id` 與 `name`；`<label for>`、`#id` selector 與 `getElementById` 會取到真正的 file input，而不是外層的 `div`。
- **風險與注意**：WP-42（Upload 預載 story 與 harness 攔截 fetch）在 triage JSON 裡依賴本包，但 WP-42 被排在階段 1、本包在階段 2，順序相反；排程時本包要先做，或確認 WP-42 不需要本包的修改。O-04（UploadItem 的 `fileName`／`thumbnailUrl`）的提問時機是「做 Upload 的 API 收斂前」，與本包無關。
- **驗證**：單元測試：host 沒有 `id`、`name` 屬性，內部的 file input 有；packages/ng/upload 目前沒有 MznUpload 自己的 spec 檔，要新增。`yarn parity -- upload --baseline`：Id Name Binding 的 2 筆 attr diff 消失。`yarn check --templates` exit 0。

### WP-17　MznContentHeaderResponsive 改成 directive 並對外匯出；移除 MznInput host 的 inline `display: block`

- **狀態**：已合併（PR 594，2026-12-30；WP-02、WP-12、WP-13、WP-17、WP-21、WP-23、WP-24 共用）
- **結果（2026-12-30，baseline `88ed7662`，1,052 筆）**：content-header −85，0 筆新增；input 不變。元件修正與 story 對齊。
  - **量測**：修改前，低於 1080px 時 inline 的 `display: block` 確實蓋過斷點 class。修改後在 1300、1000、600px，Sub Size 與 Main Size 的顯示與隱藏都和 React 相同。
  - **剩下的**：Main Size 的 3 筆 `span@type`（WP-71）；API 4 筆歸 WP-67（3 筆）與 WP-53（1 筆）。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：85　**工作量**：M　**元件**：content-header, input
- **Cluster**：`content-header-1`（85）　**附錄**：`families/content-header.md`
- **門檻**：先量測：修改前，在低於 1080px 的視窗確認 MznInput host 的 inline `display: block` 確實蓋過斷點 class（目前只在程式碼確認）；修改後同樣的視窗再測一次。結果與預期不同時停下來回報。
- **依賴**：WP-03（改同一個元件與同一個 story 檔，排在其後）
- **適用決策**：D-24、decisions.md 第四節（MznInput host 的 inline display 是否蓋過斷點 class）、P-04
- **做法**：`packages/ng/content-header/content-header-responsive.component.ts` 由 `@Component` 改成 `@Directive`（selector `[mznContentHeaderResponsive]` 與 host class 不變，檔名改為 `.directive.ts`），讓它能和 MznInput、MznButton 放在同一個元素上，把斷點 class 加在子元素本身。`packages/ng/content-header/index.ts` 匯出 `MznContentHeaderResponsive`，並修正 JSDoc 的 import 範例。`packages/ng/input/input.component.ts` 移除 host 的 `'[style.display]': '"block"'`，斷點 class 的 `display: none` 才不會被 inline style 蓋掉。`content-header.stories.ts` 的 Sub Size 與 Main Size 把 directive 直接放在子元素上（`button[mznButton]`、`div[mznInput][contentHeaderFilter]`），移除外層的 `div` 與 inline 的 `display: contents`。
- **使用端看得到的變化**：`@mezzanine-ui/ng/content-header` 多匯出 `MznContentHeaderResponsive`，用法是直接掛在子元素上。放在 `span` 或自訂元素上的 `mznInput` 會變成 inline；放在 `div` 上（文件記載的用法）外觀不變。PR 內文與 release note 列出。
- **風險與注意**：MznInput 是共用元件，要附整輪 parity 結果，並在真實瀏覽器檢查 Input 的 story。harness 的 viewport 是寬的，看不到斷點行為，「窄螢幕會隱藏」只能靠真實瀏覽器證明。單元測試要確認 directive 的 host class 與 MznInput 的 `[class]` 綁定會合併，不會互相覆蓋。Main Size 修完後仍有 3 筆 `span@type` 屬於 WP-71（D-11）。
- **驗證**：單元測試寫在 `packages/ng/content-header/content-header.component.spec.ts`：同時有 `mznInput` 與 `mznContentHeaderResponsive` 的 host 帶有兩邊的 class，且沒有 inline display；directive 可以從套件入口 import。`yarn parity -- content-header --baseline`：Sub Size 為 0，Main Size 第 3 個 header 的 tag 與 missing diff 消失；`yarn parity -- input --baseline` 不得有變化；另附 `yarn parity:all --baseline`。真實瀏覽器在 1000px 與 600px 的視窗：Sub Size 第 3 個 header 的 filter 與 Main Size 第 3 個 header 的按鈕計算後是 `display: none`，與 React 相同；Input 的各個 story 在一般寬度下外觀不變。`yarn check --templates` exit 0。

### WP-18　NavigationHeader：品牌區有綁 `brandClick` 才是 button、沒有 logo 時不留空位、收合時卸載標題；Layout 四個 story 改用 `title` input

- **狀態**：已合併（PR 591，2026-12-30）
- **結果（2026-12-30，baseline `77b95e5e`，1,144 筆，錄在 PR 590 的分支上）**：navigation 28 → 2、layout 40 → 0，總數 1,144 → 1,078（−66）。只有這兩份報告用到 NavigationHeader，所以只重跑這兩份，總數由 baseline 推算。
  - **歸零方式**：navigation 的 26 筆是**修正**（元件）；layout 的 40 筆是**修正加 story 對齊**，單做一邊不會消失。沒有用到 deviation 列或 harness 規則。
  - **回歸、解開遮蔽、路徑位移**：都是 0。
  - **剩下的**：navigation 的 2 筆是 API（`collapsedPlacement`、`items`），歸 WP-52。
  - **驗證**：spec 新增 8 個，其中 4 個修正前失敗，另外 4 個是防回歸。Chromium 比對 navigation 與 layout 的 9 個 story：標頭的標籤、位置、文字與 React 相同；All 的三個標頭各收合、展開一次，終點狀態與 React 相同，標題淡出後才卸載。品牌區用 Tab 聚焦，Enter、Space、點擊各觸發一次（修正前 Tab 會跳過它）。
  - **還與 React 不同**：有 logo 的標頭重新展開時，標題直接出現，React 會淡入。原因是 `mznFade` 以 `in=true` 建立時不跑進場動畫，歸 WP-61。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：66　**工作量**：M　**元件**：navigation, layout
- **Cluster**：`navigation-1`（15）、`navigation-2`（10）、`navigation-3`（1）、`layout-1`（40）　**附錄**：`families/layout-navigation.md`
- **門檻**：可直接動工（O-17 已回答，見 D-35；user menu 的 input 由 WP-87 做）
- **依賴**：無
- **適用決策**：D-05（NavigationHeader 品牌區改為有綁 `brandClick` 才是 button）、D-14（沒有 logo 的 NavigationHeader 不留 28px 空位，版面與 DOM 類已核可）、decisions.md 第五節「使用者感覺不到的 Angular 修正」「Angular story 與 React story 不一致」、P-04
- **做法**：四個 cluster 改同一個樣板，要在同一個 PR。`packages/ng/navigation/navigation-header.component.ts`：`brandClick` 改宣告為 `@Output() EventEmitter<void>`，`brandClick.observed` 為 true 時品牌區渲染 `<button type="button">`，否則渲染沒有 click 處理的 `<span>`，內層 markup 用一個 `ng-template` 加 `ngTemplateOutlet` 共用（先例：`description-content.component.ts` 的 `clickIcon.observed`）。新增 `hasChildren` signal（初始為 true），用 `afterRenderEffect` 在 children wrapper 沒有子節點時設為 false，由它控制 `--has-children` class 與 wrapper 的 `@if`（寫法參考 `empty.component.ts`）。標題改用 `@if (titleMounted())` 控制並掛 `mznFade`，`[in]` 為「未收合或沒有 children」，離場結束（`onExited`）時才把 `titleMounted` 設為 false，寫法同 `navigation-option.component.ts`；一開始就是收合且有 logo 的 header，標題從未掛載的狀態開始。`packages/ng/layout/layout.stories.ts` 的四個 story 把 `<span title>Mezzanine</span>` 的投影改成 `<header mznNavigationHeader title="Mezzanine">`，並修正 `navigation.component.ts` JSDoc 裡同樣過時的範例。
- **使用端看得到的變化**：有綁 `(brandClick)` 的 header，品牌區變成真正的 button：可用鍵盤聚焦、文字置中。沒有 logo 的 header，標題左移進原本空著的 28px 位置；收合且沒有 logo 的 header 會在品牌方塊顯示標題的第一個字，原本是空白。`brandClick` 的宣告型別由 `OutputEmitterRef` 變成 `EventEmitter`，樣板綁定不受影響。PR 內文逐項列出。
- **風險與注意**：`.observed` 是在渲染時讀取的，首次渲染之後才用程式訂閱不會讓 `span` 變成 button；執行期要切換只能用 `@if` 分支（D-05 的後果，要寫進 SKILL）。logo 放在為 false 的 `@if` 裡時會留下註解節點，仍被視為有內容、保留空位，這一點與 React 不同，要寫進 `fixing-mezzanine/pitfalls.md` 並有 spec。`layout-1` 的 40 筆只有和 `navigation-2` 一起做才會消失。WP-61 完成後，`titleMounted` 這段能不能改由 transition directive 自己處理，由 WP-61 評估。
- **驗證**：單元測試寫在 `packages/ng/navigation/navigation.component.spec.ts`：有 `(brandClick)` 時渲染 `button[type=button].mzn-navigation-header__content`，沒有時渲染 `span`；沒有投影內容的 header 沒有 `--has-children` class 也沒有 wrapper，有內容時兩者都有；logo 在為 false 的 `@if` 裡時仍視為有內容；收合且有 logo 的 header 首次渲染沒有 `.mzn-navigation-header__title`，展開後重新掛載，再收合並等離場結束後移除。對 navigation、layout 各跑 `yarn parity -- <component> --baseline`：navigation 的 All 少 26 筆，layout 四個 story 的 header diff 由 40 降到 0。真實瀏覽器：鍵盤 Tab 能聚焦到品牌 button、Enter 會觸發；收合且沒有 logo 的 header 顯示首字；收合動畫期間標題淡出。`yarn check --templates` exit 0。

### WP-19　FilterArea：收合時第二行以後的 FilterLine 不留在 DOM

- **狀態**：已合併（PR 598，2026-12-31；WP-14、WP-19、WP-25、WP-81 共用）
- **結果（2026-12-31，baseline `21804712`，445 筆）**：filter-area −56，剩下 4 筆是 output 名稱（`filterSubmit`、`filterReset`）。擁有者決定改 React 與 Vue，讓收合的行留在 DOM（D-58），所以標題寫的「不留在 DOM」不再適用。
  - **歸零方式**：React 的 DOM 改變、Angular 的展開按鈕補上 `type="button"`，再加上 story 對齊（Sub Size 的兩個 AutoComplete 補上 React 已有的 `name`）。
  - **瀏覽器**：三個框架的 Basic、Vertical Label、Sub Size 都展開再收合過。版面和修改前的展開版面逐一比對，位置相同；輸入值保留，欄位是同一個元素；放在 form 裡按展開按鈕不會送出。
- **階段**：階段 5 功能補齊
- **筆數**：56　**工作量**：M　**元件**：filter-area
- **Cluster**：`filter-area-1`（56）　**附錄**：`families/filter-form-input.md`
- **門檻**：無（O-09 已回答，見 D-58）
- **依賴**：WP-06（同一個 story 檔的參數對齊先合併；Vertical Label 被遮住的 2 筆要兩包都完成才消失）
- **適用決策**：D-14（行為類，逐項問）、D-58、P-03、P-04
- **做法**：React 與 Vue 改成單一的 row，收合與展開都放進每一行與操作區；core 新增 `rowCollapsed`、`rowExpanded` 兩個 class；Angular 改用這兩個 class 取代 inline style，展開按鈕補上 `type="button"`。
- **使用端看得到的變化**：見 `breaking-changes.md` 第 9j 節。
- **風險與注意**：收合行的欄位若用原生 `required` 且沒有值，瀏覽器會擋下送出而看不到原因；三個框架的元件說明都有註明。
- **驗證**：三個框架各有單元測試（每一行都在 row、只有一行時不加 class、收合再展開後值仍在）；`yarn parity:vue -- filter-area` 為 0。

### WP-20　Layout 側邊面板：關閉時隱藏 host、補上 aria-label、內層 `aside` 改 `div`

- **狀態**：已合併（PR 589，2026-12-29；WP-11、WP-15、WP-16、WP-20、WP-38 共用）
- **結果（2026-12-29，baseline `5cad0a9f`，1,227 筆）**：與 WP-15 一起量，layout 79 → 40。五包合跑的整輪結果是 1,227 → 1,164（+0 new、−63 resolved）。回歸、解開遮蔽、路徑位移都是 0。
  - **歸零方式**：34 筆都是**修正**（元件）。
  - **驗證**：layout 的 spec 新增 6 個（左右各 3），修正前都失敗。Chromium：關閉面板時 main 與 content wrapper 同寬（1,128px）；Playground 與 With Dual Panels 除了導覽列標題之外，位置都與 React 相同。
  - **使用端自己寫在 host 上的 `aria-label` 會被蓋掉**：這是 D-15「照抄 React 寫死的英文」的結果，已寫進 `breaking-changes.md`。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：34　**工作量**：S　**元件**：layout
- **Cluster**：`layout-2`（28）、`layout-5`（6）　**附錄**：`families/layout-navigation.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-14（關閉的 Layout 側欄不再佔 240px，版面與 DOM 類已核可）、D-15（側欄的 aria-label 寫死英文：Angular 先照抄 React，疑慮列為後續議題）、P-04
- **做法**：兩個 cluster 改同一組 host 綁定，要一起做。`packages/ng/layout/layout-left-panel.component.ts` 與 `layout-right-panel.component.ts`：關閉時 host 的 class 綁成 null、`[style.display]` 綁成 `'none'`，沒有屬性、面積為零的 host 會被 harness 既有的 empty-scaffold 規則略過，不必改 harness；開啟時 host 綁 `[attr.aria-label]` 為 `'Left panel'`／`'Right panel'`，關閉時不輸出（靜態屬性會讓關閉的 host 無法被略過）；內層包內容的 `<aside>` 改成 `<div>`，class 不變。
- **使用端看得到的變化**：關閉的左、右面板不再留下空白的 240px 欄，主區域拿回這段寬度，只因少了這段寬度而出現的水平捲軸也會消失。螢幕閱讀器對每個面板念出一個有名稱的 landmark（英文，無法翻譯），原本是兩個巢狀、沒有名稱的 landmark。以 tag 選取內層 `aside` 的 CSS 要改用 `.mzn-layout__side-panel-content`。PR 內文逐項列出。
- **風險與注意**：「面板的 aria-label 可翻譯」依 D-15 列為三套一起處理的後續議題，本包不加 label input。寬度 diff 是 242px，還需要 WP-15 拿掉 story 的 2px 邊框才會歸零。
- **驗證**：單元測試寫在 `packages/ng/layout/layout.component.spec.ts`：關閉的面板 host 沒有 `mzn-layout__side-panel` class、沒有 aria-label、display 為 none，開啟後三者都恢復；內容 wrapper 的 tag 是 `div`。`yarn parity -- layout --baseline`：Playground、With Dual Panels、Width Limits 的 34 筆消失（寬度那幾筆要 WP-15 也完成）。真實瀏覽器量測：面板關閉時主區域寬度等於 content wrapper 的寬度。`yarn check --templates` exit 0。

### WP-21　CheckboxGroup 的 `disabled` 改成可區分未設定與 false；`editableInput` 有傳時不再併入預設值

- **狀態**：已合併（PR 594，2026-12-30；WP-02、WP-12、WP-13、WP-17、WP-21、WP-23、WP-24 共用）
- **結果（2026-12-30，baseline `88ed7662`，1,052 筆）**：group −31、checkbox −3，合計 −34，0 筆新增，都是**修正**。`editableInput` 照 D-42。
- **階段**：階段 5 功能補齊
- **筆數**：34　**工作量**：S　**元件**：group, checkbox
- **Cluster**：`group-1`（19）、`checkbox-1`（15）　**附錄**：`families/cards-controls.md`
- **門檻**：可直接動工（O-10 已回答，見 D-42）
- **依賴**：無
- **適用決策**：decisions.md 第五節「需要區分未設定與明確為 false 的 input」（`group-1`）、D-14（行為類，逐項問）與 O-10（`checkbox-1`）、P-04
- **做法**：`group-1`：`packages/ng/checkbox/checkbox-group.component.ts` 的 `disabled` 由 `input(false)` 改成 `input<boolean | undefined>(undefined)`，`checkbox-group-context.ts` 的 `disabled` 型別放寬為 `Signal<boolean | undefined>`，`checkbox.component.ts` 的 `ariaDisabled` 改用「自己的值，沒有才用群組的值」：兩者都未設定時不輸出屬性，false 輸出 `"false"`；`resolvedDisabled` 與 `levelDisabledProp` 的 boolean 邏輯不變。先例是 `MznCheckbox.disabled`。`checkbox-1`：等 O-10。若擁有者同意照 React，`checkbox.component.ts` 的 `resolvedEditableInputConfig` 在 `editableInput()` 有值時原樣回傳，只有未設定時才建立三個預設值，並更新目前斷言「併入預設值」的 spec。兩個 cluster 各自成 commit，`group-1` 可以先合併。
- **使用端看得到的變化**：`group-1`：以 `[disabled]="false"` 綁定的群組，裡面的 checkbox 會多出 `aria-disabled="false"`；`MznCheckboxGroup.disabled` 的型別變寬為 `boolean | undefined`，樣板不會編譯失敗，在 TypeScript 裡讀 `group.disabled()` 的程式要處理 `undefined`。context 型別（`CheckboxGroupContextValue`）沒有從 `@mezzanine-ui/ng/checkbox` 匯出，使用端不受影響。`checkbox-1`（待 O-10）：只傳部分 `editableInput`（例如只有 `value`）的畫面，文字輸入框會失去預設的 placeholder 與自動產生的 id、name，要自己設定；在 Angular 裡 bundle 是傳 `value` 的唯一途徑，所以多數實際用法都會受影響。
- **風險與注意**：MznCheckbox 被 Table、Form 等元件使用，要附整輪 parity 結果。P-07 會補上 group 的 API 比對，屆時 group 報告會浮出新的 API diff，那不屬於本包。
- **驗證**：單元測試寫在 `packages/ng/checkbox/checkbox.component.spec.ts`：群組內的 checkbox 在群組 `disabled` 未設定、false、true 三種情況下的 `aria-disabled`（無、`"false"`、`"true"`），以及 checkbox 自己的值優先；`checkbox-1` 做的時候加上「bundle 只有 `value` 時不輸出 id、name、placeholder；沒有 bundle 時輸出三個預設值」。對 group、checkbox 各跑 `yarn parity -- <component> --baseline`：group 的 Playground 歸零；附 `yarn parity:all --baseline`。`yarn check --templates` exit 0。

### WP-22　UploadItem：錯誤訊息改插成 host 的兄弟節點

- **狀態**：已合併（PR 596，2026-12-30；WP-02、WP-04、WP-22、WP-40、WP-41、WP-43、WP-65、WP-68 共用）
- **結果（2026-12-30，baseline `db59951f`，689 筆）**：upload-item −31，都是**修正**。訊息移到正確位置後，文字節點第一次被比到（Angular 是 `<p>`、React 是 `<span>`，6 筆），在同一個 PR 改掉，沒有留下。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：31　**工作量**：M　**元件**：upload-item
- **Cluster**：`upload-item-1`（31）　**附錄**：`families/upload-cropper.md`
- **門檻**：先量測：先做原型加 spec，證明以 ViewContainerRef 把錯誤訊息插成 host 的下一個兄弟節點在建立、銷毀、`@for` 重排三種情況都正確，再在真實瀏覽器驗證。行不通時停下來請擁有者改選，不要自行改用 harness 規則、deviation 或其他結構。
- **依賴**：無
- **適用決策**：D-25、decisions.md 第四節（UploadItem 以 ViewContainerRef 插入兄弟節點）、第六節（2026-04-14 的 deviation 被推翻）、P-04
- **做法**：`packages/ng/upload/upload-item.component.ts`：host 維持是 `.mzn-upload-item`；把錯誤訊息那一段樣板搬進 `<ng-template>`，在 `status()` 為 error 且有 `errorMessage()` 時，用 host 的 `ViewContainerRef.createEmbeddedView` 插入，讓它成為 host 的下一個兄弟節點（套件內的先例：`packages/ng/portal/portal.component.ts` 的 `attachInPlace()` 就是用 host 的 `ViewContainerRef.createEmbeddedView` 把內容渲染成 host 的兄弟節點；`packages/ng/navigation/navigation-anchor-outlet.directive.ts` 也用 `createEmbeddedView`）。目前的錯誤訊息樣板在 `upload-item.component.ts` 第 178 行起。刪除元件 `styles`（第 80、81 行）裡為了容納訊息而加的 `:host(.mzn-upload-item--error) { flex-wrap: wrap; }`。`DEVIATIONS.md` 刪除 2026-04-14 那一列 `upload | **missing** | style`（檔案第 20 行；欄位寫錯、從未生效，D-25 也推翻了它）；若 WP-29 已經先處理這一列，確認它不存在即可。
- **使用端看得到的變化**：錯誤訊息不再位於 `.mzn-upload-item` host 裡面，而是緊接在它後面。透過 host 選到訊息的 CSS（例如 `[mznUploadItem] .mzn-upload-item__error-message`）會失效；把 UploadItem 放在自訂 flex 或 grid 父層的畫面，錯誤時父層會多一個子元素。host 上的 class、寬度照常運作。release note 列出。
- **風險與注意**：這是元件裡少見的寫法，`@for` 清單重排時訊息必須跟著它的 item 移動，銷毀 item 時訊息要一起消失。31 筆裡有 13 筆是 `flex-wrap`，只要 host 帶 `--error` 就會出現，與有沒有訊息無關，要刪掉 `styles` 才會消失；其餘是訊息位於 host 內造成的高度、missing、extra 各 6 筆。O-04（`fileName`／`thumbnailUrl`）與本包無關。
- **驗證**：單元測試寫在 `packages/ng/upload/upload-item.component.spec.ts`：錯誤訊息是 host 的 `nextElementSibling`；status 或訊息改變時訊息消失；`@for` 清單重排後每則訊息仍緊跟自己的 item；item 銷毀時訊息一起移除。`yarn parity -- upload-item --baseline`：Size、Status、Type 的 31 筆消失；`yarn parity -- upload --baseline` 不得新增 diff。真實瀏覽器檢查 MznUpload 清單模式帶錯誤檔案的畫面，以及刪除、重排檔案後訊息的位置。`yarn check --templates` exit 0。

### WP-23　SelectionCard：不再設定 `--selected` class，新增 `id` input

- **狀態**：已合併（PR 594，2026-12-30；WP-02、WP-12、WP-13、WP-17、WP-21、WP-23、WP-24 共用）
- **結果（2026-12-30，baseline `88ed7662`，1,052 筆）**：selection-card −21，0 筆新增，都是**修正**。
  - **O-30**：`--focused` 一併移除（D-43）。
  - **瀏覽器**：滑鼠點擊後沒有外框，用 Tab 移動時有，兩者都與 React 相同；checked 的卡片仍顯示選取樣式。
  - **`for`**：使用端自己寫在 label 上的 `for` 會保留。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：21　**工作量**：S　**元件**：selection-card
- **Cluster**：`selection-card-1`（20）、`selection-card-3`（1）　**附錄**：`families/cards-controls.md`
- **門檻**：可直接動工（O-30 已回答，見 D-43）
- **依賴**：無
- **適用決策**：D-15（SelectionCard 不設 selected class：Angular 先照抄 React，readonly 且 checked 看起來未選取視為接受並列入後續議題）、D-14（`id` 由 host 的 label 移到內部 input，DOM 類已核可）、decisions.md 第五節「React 有 bundle 或 flat prop、Angular 缺少」、P-02、P-04
- **做法**：`packages/ng/selection-card/selection-card.component.ts`：`hostClasses` 拿掉 `classes.selected`；選取外觀改由 core 既有的 `:has(input:checked)` 提供，與 React 相同。新增 `id = input<string>()`，`inputId`、`textId`、`supportingTextId` 改成由「`id()`，沒有才用自動產生的值」計算；host 加上 `'[attr.id]': 'null'`，否則 label 與 input 會共用同一個 id；label 的 `for` 改成綁計算後的 id，不再只在 constructor 設定一次。`--focused` 在擁有者回答前不動。
- **使用端看得到的變化**：有渲染 input 的卡片外觀不變，只是 checked 的卡片在滑鼠按住時會顯示 pressed 顏色，與 React 相同。帶 `[readonly]` 與 `[checked]` 的卡片會失去選取外觀（React 也沒有）。針對 `mzn-selection-card--selected` 寫的 CSS 不再命中。寫在 host `<label>` 上的 `id` 會改為命名內部的 input，依賴 label 帶有該 id 的 CSS、錨點、查詢要更新。PR 內文與 release note 逐項列出。
- **風險與注意**：「readonly 且 checked 的卡片看起來未選取」依 D-15 列入三套一起處理的後續議題，本包不另外補選取外觀。SelectionCard 的 `onClick` 改 `clicked`（D-04，WP-30）與補上 `change`（D-03，WP-31）不在本包。
- **驗證**：單元測試寫在 `packages/ng/selection-card/selection-card.component.spec.ts`：checked 時 host 的 class 不含 `mzn-selection-card--selected`；`[id]` 會到達 input、label 的 `for` 與兩個文字 id，host 本身沒有 id 屬性；沒有給 `id` 時仍用自動產生的 id。`yarn parity -- selection-card --baseline`：Horizontal、Vertical、兩個 Group story 的 20 筆與 `__api__` 的 1 筆消失。真實瀏覽器確認 checked 的卡片仍顯示選取樣式、readonly 且 checked 的卡片與 React 相同。`yarn check --templates` exit 0。

### WP-24　TextField：host 預設 `role="textbox"`；移除 `cleared` 與三個內部狀態 output

- **狀態**：部分合併（PR 594，2026-12-30；WP-02、WP-12、WP-13、WP-17、WP-21、WP-23、WP-24 共用）
- **結果（2026-12-30，baseline `88ed7662`，1,052 筆）**：text-field −14，0 筆新增，都是**修正**。套件內使用 `mznTextField` 的地方都已經寫了 `role="presentation"`，不受影響。
  - **剩下的**：`text-field-4`、`text-field-5`（4 筆）是破壞性移除，等 O-13、O-18、O-31。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：18　**工作量**：M　**元件**：text-field
- **Cluster**：`text-field-1`（14）、`text-field-4`（1）、`text-field-5`（3）　**附錄**：`families/filter-form-input.md`
- **門檻**：可直接動工：`text-field-1`（14 筆）。`text-field-4` 與 `text-field-5`（4 筆）的做法已定（D-01、D-02），屬破壞性移除：動工前要問 O-13（提問時機是「第一批破壞性 rc 動工前」；本包排在階段 4 之前，這兩項依階段順序會是第一個破壞性移除）；PR 準備合併時要問 O-18（這兩項併入哪一批 rc、版本號，以及要不要留到階段 4 的批次一起出貨）。另有：O-31（`MznTextFieldHost` 自己宣告的三個 output 要不要一起刪除，見「風險與注意」；回答前只拿掉 MznTextField 的轉出）。
- **依賴**：無
- **適用決策**：D-15（TextField 外框預設 `role="textbox"`：Angular 先照抄 React，疑慮列為後續議題）、D-01（已標 `@deprecated` 的 `cleared` 現在移除，當時為舊名寫的測試一併刪除）、D-02 第 (2) 類（TextField `hoveredChange` 等內部狀態 output 移除）、O-13、O-18、P-04
- **做法**：三個 cluster 各自成 commit。`text-field-1`：`packages/ng/text-field/text-field.component.ts` 在建構時檢查 host，沒有 `role` 屬性就設定 `role="textbox"`；使用端寫的靜態 `role` 或 `[attr.role]` 綁定仍然優先。React 的「有 `onClick` 時為 button」分支無法鏡像，因為 Angular 看不到 host 上的 `(click)`。`text-field-4`：先把套件內綁在 `mznTextField` host 上的 `(cleared)` 改成 `(clear)`（`packages/ng/input/input.component.ts:184`、`packages/ng/checkbox/checkbox.component.ts:243`、`packages/ng/multiple-date-picker/multiple-date-picker-trigger.component.ts:105`、`packages/ng/text-field/text-field.stories.ts:315`、`packages/ng/text-field/text-field.component.spec.ts:24`），再刪除 `cleared` output（`text-field.component.ts:173`）、它的 emit 與為它寫的測試。`text-field-5`：從 MznTextField 的 `hostDirectives` 拿掉 `outputs: ['hoveredChange', 'focusedChange', 'hasValueChange']`（`text-field.component.ts:67`）；套件內沒有任何樣板綁這三個事件，內部讀的是 directive 的 signal。
- **使用端看得到的變化**：每個沒寫 `role` 的 `<div mznTextField>` 會多出 `role="textbox"`；直接用它包原生 `<input>` 的使用者要自己加 `role="presentation"`，否則無障礙樹多一個沒有名稱的 textbox（與 React 現況相同）。在 `<div mznTextField>` 上綁 `(cleared)`、`(hoveredChange)`、`(focusedChange)`、`(hasValueChange)` 的樣板會編譯失敗；`(cleared)` 改成 `(clear)`，其餘三個沒有替代。這些要寫進 `breaking-changes.md` 與 release note。
- **風險與注意**：picker、select、cascader 等 trigger 各自也有名為 `cleared` 的 output（例如 `multiple-date-picker-trigger.component.ts:105` 等號右邊的 `cleared.emit($event)`、`date-picker.component.ts:191`、`select.component.ts:153`、`cascader.component.ts:103` 綁的 `(cleared)`），那些是別的元件的成員，屬於批 A 的工作包，本包不要動。套件內的 `mznTextField` 使用處都已經寫了 `role="presentation"`（`input.component.ts:170`、`autocomplete.component.ts:275`、`checkbox.component.ts:231`、`multiple-date-picker-trigger.component.ts:103`），不會被本包加上 textbox；動工時再 grep 一次確認沒有新增的使用處。O-31：`MznTextFieldHost` directive 從 `@mezzanine-ui/ng/text-field` 對外匯出，它自己宣告的 `hoveredChange`／`focusedChange`／`hasValueChange` 三個 output（`text-field-host.directive.ts:126-132`）要不要一起刪除，D-02 第 (2) 類寫的是 TextField，沒有寫到這個 directive；harness 不比對它，性質接近 O-13，與 O-13 一起問，回答前只拿掉 MznTextField 的轉出。TextField 的 `hasPrefix`／`hasSuffix` 精確 deviation 列與 `noPadding` 的修正（D-07）屬於 WP-77，不在本包。「TextField 預設 role 的無障礙疑慮」依 D-15 列為後續議題。
- **驗證**：單元測試寫在 `packages/ng/text-field/text-field.component.spec.ts`：預設 role 是 textbox；靜態寫的 role 優先；`role="presentation"` 會被保留；點清除只發出 `clear` 一次。input、checkbox、multiple-date-picker 的清除路徑各有一個測試通過。對 text-field、input、auto-complete、checkbox、multiple-date-picker 各跑 `yarn parity -- <component> --baseline`，並附 `yarn parity:all --baseline`：text-field 的 14 筆 role diff 與 4 筆 `__api__` output diff 消失，其他元件不得多出 role diff。`yarn check --templates` exit 0，確認 `mznTextField` host 上不再有 `(cleared)`。

### WP-25　Description 用 DI token 把 `size` 傳給直屬的 Badge 與 Button

- **狀態**：已合併（PR 598，2026-12-31；WP-14、WP-19、WP-25、WP-81 共用）
- **結果（2026-12-31，baseline `21804712`，445 筆）**：description −11、description-group −6，都是修正。token 是 `_internal` 的 `MZN_PARENT_SIZE`（D-60）。
  - **和 React 的小差異**：Angular 會把 size 給每一個直屬的 Badge、Button；React 只在只有一個子元件時才給，它的型別也只允許一個。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：17　**工作量**：M　**元件**：description, description-group, badge, button
- **Cluster**：`description-1`（17）　**附錄**：`families/page-chrome.md`
- **門檻**：無（O-33 已回答，見 D-60）
- **依賴**：WP-03（同一個 description story 檔的對齊先合併）
- **適用決策**：D-17（四處都用 DI token：父層提供，直屬子元件沒有自己設值時讀取；必須限制在直屬子元素）、P-04
- **做法**：由 `packages/ng/description/description.component.ts` 透過 DI token 提供自己的 `size`；`packages/ng/badge/badge.component.ts` 與 `packages/ng/button/button.directive.ts` 在自己沒有設 `size`、而且自己的 host 是 Description host 的直屬子元素時才讀取它（React 是 `children.props.size ?? size`，`Description.tsx:73-77`）。現況：MznDescription 已經提供 `MZN_DESCRIPTION_CONTEXT`（`packages/ng/description/description-context.ts`，`DescriptionContextValue` 只有 `size`，從 `@mezzanine-ui/ng/description` 對外匯出），MznDescriptionTitle 與 MznDescriptionContent 讀它。Badge 不能直接從 `@mezzanine-ui/ng/description` import 這個 token：`description-title.component.ts` 已經 import `@mezzanine-ui/ng/badge`，反向 import 會形成循環。所以 token 必須位於 badge 與 button 都能 import、又不依賴 description 的 entry（候選：`packages/ng/_internal`，它目前只 type-import popper）；是新增一個 token，還是把既有的 `MZN_DESCRIPTION_CONTEXT` 搬到中立位置並由 description 重新匯出，等擁有者回答。判斷「直屬」的寫法（例如讓 token 一併帶出 Description 的 host 元素，再和自己的 `parentElement` 比對）待實作時確認。先例是 `MZN_BUTTON_GROUP`（`packages/ng/button/button-group.token.ts`，MznButton 以「自己的值，沒有才用群組的值」解析 size）。React 只把 size 注入單一的直屬 child，所以包在 `mznDescriptionContent`、浮層或巢狀群組裡的 Badge、Button 不可以受影響；MznDescriptionTitle 自己樣板裡的 `mznBadge`（`description-title.component.ts:52`）也在 Description 的 injector 之下，同樣不可以受影響。description 與 description-group 的 story 維持與 React 相同的寫法，不在 Badge 上手寫 size。
- **使用端看得到的變化**：`mznDescription` 直屬的 Badge 或 Button 沒有自己設 size 時會跟著 Description：`size="sub"` 的 Description 內，徽章文字由 14px 變 12px、高度由 20px 變 16px，按鈕變成 sub；`size="main"` 時只多一個沒有視覺作用的 `mzn-badge--main` class。自己有設 size 的不變。PR 內文與 release note 列出。
- **風險與注意**：D-17 的另外三處（Section 強制子 ContentHeader／FilterArea 為 sub、PageHeader 強制為 main、FilterArea 把 size 傳給每個欄位）沒有 diff，不在本包的 cluster 範圍，由 WP-81 處理；本包定下的 token 寫法與「直屬子元素」的判斷方式要讓它們能沿用。Badge 與 Button 是最常用的共用元件，要附整輪 parity 結果。description 修完後還剩 `description-3` 的 9 筆，屬於 WP-41。
- **驗證**：單元測試寫在 `packages/ng/description/description.component.spec.ts`：`size="sub"` 的 Description 直屬的 Badge 得到 `mzn-badge--sub`；Badge 自己設的 size 優先；包在 `mznDescriptionContent` 裡深一層的 Badge 與 Description 外面的 Badge 不變；Description 的 `badge` input 在標題裡渲染的那顆 Badge 不變；Button 做同樣三項。對 description、description-group、description-title、description-content、badge、button 各跑 `yarn parity -- <component> --baseline`，並附 `yarn parity:all --baseline`：description 的 11 筆與 description-group 的 6 筆消失。真實瀏覽器對照 React 的 Playground（sub size）徽章字級。`yarn check --templates` exit 0。

### WP-26　六個 picker 的 `readOnly` 改成可區分未設定與 false（輸出 `aria-readonly="false"`）

- **狀態**：已合併（PR 592，2026-12-30）
- **結果（2026-12-30，baseline `e5d0e95c`，1,078 筆）**：整輪重跑，1,078 → 1,066（−12），0 筆新增。六個 picker 依序為 date −1、date-range −2、date-time −2、date-time-range −4、time −1、time-range −2，與預期相同。
  - **歸零方式**：12 筆都是**修正**。沒有用到 deviation 列或 harness 規則。
  - **卡片的假設不成立**：卡片寫「true 時輸入與清除仍被擋下」，實際上三個框架的唯讀 picker 都能用鍵盤與貼上改值，失焦驗證失敗時還會清空。擁有者決定在同一個 PR 修三邊（D-37），所以這個 PR 也動到 React 與 Vue。
  - **報告看不到的差異**：Angular 與 Vue 的原生 `<input>` 沒有 `readonly` 屬性，React 有。harness 當時不比對這個屬性，PR 593 加入（D-38）。
  - **驗證**：在三個 Storybook 對每個唯讀輸入框輸入數字、Backspace、貼上並失焦，值都不變（修正前都會變）。`yarn parity:vue:all` 91 個元件為 0。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：12　**工作量**：M　**元件**：date-picker, date-time-picker, date-time-range-picker, date-range-picker, time-picker, time-range-picker
- **Cluster**：`date-picker-1`（12）　**附錄**：`families/pickers.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：decisions.md 第五節「需要區分未設定與明確為 false 的 input」、P-04
- **做法**：`readOnly` 由 `input(false)` 改成 `input<boolean | undefined>(undefined)`，並把值原樣往下傳，`[ariaReadonly]` 的綁定由 `readOnly() || undefined` 改成 `readOnly()`；所有與互動有關的判斷仍用 truthiness，行為不變。要改的檔案：`packages/ng/picker/` 的 `picker-trigger.component.ts`、`range-picker-trigger.component.ts`、`picker-trigger-with-separator.component.ts`，以及 `date-picker`、`date-range-picker`、`date-time-picker`、`date-time-range-picker`、`time-picker`、`time-range-picker` 六個元件檔；`date-time-picker.component.ts` 自己的樣板裡也有兩處 `[ariaReadonly]` 綁定（第 226、249 行）要一起改。三個 trigger 的綁定位置：`picker-trigger.component.ts:84`、`range-picker-trigger.component.ts:95、119`、`picker-trigger-with-separator.component.ts:85、107`。`packages/ng/time-range-picker/time-range-picker.stories.ts` 第 75 行的 story 元件也宣告了 `readOnly = input(false)` 並往下轉傳，要一併檢查，避免 story 把未設定變成 false。MznMultipleDatePicker 與它的 trigger 也有 `readOnly = input(false)`，但不在本 cluster 的六個元件內，本包不動。先例是 `MznCheckbox.disabled`。
- **使用端看得到的變化**：樣板用法不變。只有明確綁 `[readOnly]="false"` 時，input 會多出 `aria-readonly="false"`。在 TypeScript 裡讀 `picker.readOnly()` 的程式，型別由 `boolean` 變成 `boolean | undefined`，PR 內文列出。
- **風險與注意**：三個 trigger 是 picker 家族共用的內部元件，要附整輪 parity 結果。只有各 picker 的 Playground 綁了 `readOnly=false`，預期不會產生新的 diff。O-02、O-03（picker 家族的 API 收斂）與本包無關。
- **驗證**：單元測試寫在 `packages/ng/picker/picker-trigger.component.spec.ts` 與 `range-picker-trigger.component.spec.ts`，`picker-trigger-with-separator` 與 date-time-picker 各補一組：未設定時沒有 `aria-readonly`、`[readOnly]="false"` 時為 `"false"`、true 時為 `"true"`，且 true 時輸入與清除仍被擋下。對 date-picker、date-time-picker、date-time-range-picker、date-range-picker、time-picker、time-range-picker 各跑 `yarn parity -- <component> --baseline`，並附 `yarn parity:all --baseline`：六個 Playground 共 12 筆消失，其他 story 不得新增 diff。`yarn check --templates` exit 0。

### WP-27　Harness：Angular 目標把函式型別的 `xxxOnYyy` prop 對應到 output `xxxYyy`，並刪除卡片的 4 列粗粒度 deviation

- **狀態**：已合併（PR 583，2026-12-28；合併前疊在 WP-29 的 PR 582 上）
- **結果（2026-12-28，baseline `dc94a4a9`，即 WP-29 分支的 HEAD）**：整輪 `yarn parity:all --baseline` 為 +4 new、−18 resolved，總數 1,396 → 1,382；`yarn parity:vue:all` 仍為 0。
  - **歸零方式**：`drawer-2` 的 12 筆（6 個 `xxxOnYyy` input 與 6 個對應的 output）與 `page-footer-4` 的 2 筆（`supportingActionOnClick`／`supportingActionClick`）由**核可的 harness 規則**（D-08 第 1 條）歸零，共 14 筆。Angular 元件沒有改動。
  - **路徑位移（4 筆）**：modal 的 `input.auxiliaryContentOnChange`、`input.auxiliaryContentOnClick`、`input.passwordCheckedOnChange`、`input.passwordOnClick` 變成 `output.auxiliaryContentChange`、`output.auxiliaryContentClick`、`output.passwordCheckedChange`、`output.passwordClick`（+4／−4），由 WP-56 承接。
  - **回歸**：0。**解開遮蔽**：0。
  - **deviation 列**：four-thumbnail-card、single-thumbnail-card 的 4 列已刪除；兩個元件的報告仍是 0 diff，這次是靠規則而不是靠列。舊列提到的「callback 參數 `event`、`active` 被當成 input」現在的 extractor 已不會發生。
  - **實作方式**：`extractBodyProps` 記下每個 `xxxOnYyy` 宣告的型別文字；改寫（input → output）只在 `diffApi` 的 Angular 分支做，Vue 路徑不經過。同一個名稱只要有任何一處宣告不是函式型別，就維持 input。indexed access 只認鍵為 `onXxx` 的形式（`ButtonProps['onClick']`）；`DrawerProps['filterAreaOnSelect']` 這種鍵不是 `on` 開頭的不認，目前只出現在 harness 不比對的 NotificationCenterDrawer，屬 O-13。
  - **SKILL**：規則已寫進 `architecting-angular-components/SKILL.md` 的例外第 4 項。
- **階段**：階段 1 Harness 與規則
- **筆數**：14　**工作量**：M　**元件**：drawer, page-footer, four-thumbnail-card, single-thumbnail-card, tools/parity
- **Cluster**：`drawer-2`（12）、`page-footer-4`（2）　**附錄**：`families/overlay.md`、`families/page-chrome.md`
- **門檻**：可直接動工
- **依賴**：無（沒有硬性的先後）。階段 1 的順序把本包排在 WP-29 之後；WP-29 改寫既有 deviation 列時，卡片那 4 列原樣留給本包刪除。WP-29 的門檻是「動工前要問」，它被擋住時本包可以先做，屆時 WP-29 就少這 4 列要處理。
- **適用決策**：D-08（第 1 條規則）、P-04
- **做法**：在 `tools/parity/api.ts` 加一條只對 Angular 目標生效的規則：React prop 名稱是 `xxxOn<Event>`，而且該行宣告的型別是函式（箭頭函式，含跨行的 `name?: (`；`VoidFunction`；`ButtonProps['onClick']` 這種 indexed access；或 `...EventHandler`，例如 `ChangeEventHandler<HTMLInputElement>`）時，視為 output `xxx<Event>`。規則必須讀型別文字，`toggleCheckedOnClick`、`disableOnNext`、`closeOnSelect`、`disableCloseOnEscapeKeyDown`、`disableCloseOnBackdropClick` 是布林，維持 input。現況：判斷 input／output 的地方是 `extractBodyProps`（第 717 行起），它只看名稱是否以 `on` 開頭、不保留型別文字，也沒有目標參數，而且 React 與 Vue 的型別檔都經過它（`getInterfaceIndex('react' | 'vue')`）；所以要讓規則只作用在 Angular 目標，得把型別資訊帶出來，或在 `diffApi` 的 Angular 分支另外處理，實際寫法待實作時確認，條件是 Vue 目標的比對結果不得改變。Drawer 的 6 個 callback（`bottomOnPrimaryActionClick`、`filterAreaOnSelect` 等）與 PageFooter 的 `supportingActionOnClick` 因此對上 Angular 既有的 output（`bottomPrimaryActionClick`、`supportingActionClick` 等），Angular 元件不用改。同一個 PR 刪除 `DEVIATIONS.md` 中 four-thumbnail-card、single-thumbnail-card 各 2 列 `**api**` 列（檔案第 25 到 28 行），並把這條規則寫進 `.claude/skills/architecting-angular-components/SKILL.md` 的明列例外。
- **使用端看得到的變化**：無。
- **風險與注意**：Vue 把這些 callback 宣告成同名 prop（例如 `packages/vue/drawer/drawer.types.ts:55` 的 `bottomOnPrimaryActionClick?: VoidFunction`），Vue 目標下只要 React 那一側被改寫成 output、Vue 那一側沒有，就會製造新 diff。D-08 的第 1 條沒有寫是否只限 Angular（第 2 條有寫），本卡限定在 Angular 目標，理由是 Vue 的比對結果因此完全不變；這個限定要在 PR 內文列出。Modal 的報告會出現路徑位移：ModalFooter 的 4 個 callback 從「缺少的 input」變成「缺少的 output」，要到 WP-56 才消失；`MznModalFooter` 的 output 目前叫 `auxiliaryContentClicked`、`passwordCheckedChanged` 等，規則本身不會讓它們對上，改名由 WP-56 依 D-01 處理。卡片 4 列刪除後，原本被整列蓋住的其他 input diff 可能浮出，逐筆標記。`MznNotificationCenterDrawer` 的 output 目前叫 `filterBarOnRadioChange` 等（名稱裡有 `On`），它是 harness 不比對的子元件，要不要改成 `filterBarRadioChange` 屬於 O-13。
- **驗證**：在 `tools/parity/__tests__/` 新增測試並以 `yarn parity:test` 執行：`bottomOnGhostActionClick?: VoidFunction`、`supportingActionOnClick?: ButtonProps['onClick']`、箭頭函式型別的 `personalActionOnClick` 變成 output；`toggleCheckedOnClick?: boolean`、`disableOnNext?: boolean`、`disableCloseOnEscapeKeyDown?: boolean` 維持 input；`filterAreaOnRadioChange?: ChangeEventHandler<HTMLInputElement>` 變成 output；Vue 目標的比對結果不變。重跑 `yarn parity -- drawer --baseline`、`page-footer`、`four-thumbnail-card`、`single-thumbnail-card`、`modal`、`dropdown`、`notification-center`。規則影響所有元件的 API 比對，PR 要附 `yarn parity:all --baseline` 與 `yarn parity:vue:all` 的結果，並依 P-04 把每一筆 new 標為「解開遮蔽」或「路徑位移」。

### WP-28　Harness：Angular 目標對「host 即根節點」的白名單元件略過多型 `component` prop

- **狀態**：已合併：規則與 button、typography、cropper 的 3 筆已完成（PR 584，分支 `chore/parity-polymorphic-component`；依 P-11，同一個 PR 另含 WP-42、WP-79、WP-80）。cropper-element 的 1 筆依 D-32 改由 WP-73 修 React 與 Vue 的型別，不再屬於本包。
- **結果（2026-12-28，baseline `4f1e8112`，即 PR 582、583 合併後的 main）**：整輪 `yarn parity:all --baseline` 為 +0 new、−3 resolved，總數 1,382 → 1,379；`yarn parity:vue:all` 仍為 0。
  - **歸零方式**：`button-2` 的 2 筆（button、typography 的 `input.component`）與 `cropper-2` 的 1 筆（cropper 的 `input.component`）由**核可的 harness 規則**（D-08 第 2 條）歸零，共 3 筆。Angular 元件沒有改動。typography 的報告因此變成 0 diff，這是靠規則而不是靠修正。
  - **回歸**：0。**解開遮蔽**：0。**路徑位移**：0。
  - **還留在報告上**：cropper-element 的 `input.component`（D-32：WP-73 收窄 React 與 Vue 的型別）、floating-button 的 `input.component`（WP-51 新增真正的 input）。
  - **實作方式**：`tools/parity/api.ts` 的 `HOST_POLYMORPHIC_ROOTS`（Button、Cropper、Typography）與 `withoutHostPolymorphicProp`，只包在 `diffApi` 的 Angular 分支外層；Vue 分支不經過，`SKIP_PROP_NAMES` 沒有動。測試在 `tools/parity/__tests__/polymorphic-component.test.ts`。
  - **SKILL**：規則已寫進 `architecting-angular-components/SKILL.md` 的例外第 5 項。
  - **baseline 的備註**：baseline 檔記的 commit 是 `4f1e8112+dirty`，多出來的只有當時還沒 commit 的新測試檔，harness 與元件都是 main 的內容。重錄那一輪 accordion 量到 4 筆（Basic story 兩個面板的 `overflow-x`／`overflow-y` 為 hidden，是收合動畫中途的值），單獨重跑三次都是 0，判定為剛啟動的 Storybook 第一輪的量測時機問題，已單獨重錄 accordion 的 baseline；再出現時要當成 harness 的等待條件問題處理，不要寫 deviation。
- **階段**：階段 1 Harness 與規則
- **筆數**：3（原 4；cropper-element 的 1 筆依 D-32 移到 WP-73）　**工作量**：S　**元件**：button, typography, cropper, tools/parity
- **Cluster**：`button-2`（2）、`cropper-2`（1；另 1 筆在 WP-73）　**附錄**：`families/cards-controls.md`、`families/upload-cropper.md`
- **門檻**：可直接動工。O-42 已於 2026-12-28 回答（D-32）：cropper-element 不進白名單。下面「做法」「驗證」裡關於 cropper-element 待確認的敘述是回答之前寫的，以 D-32 為準。
- **依賴**：無
- **適用決策**：D-08（第 2 條規則）、D-32
- **做法**：在 `tools/parity/api.ts` 加一份白名單（button、typography、cropper；cropper-element 待確認），只在 Angular 目標比對白名單元件時略過 React 的 `component` prop。button、typography、cropper 的 Angular 版本是屬性選擇器（`[mznButton]`、`[mznTypography]`、`[mznCropper]`），host 就是 React 的多型根節點，標籤由使用端直接寫，input 改不了 host 的標籤。cropper-element 的情況不同：React 的 `component` 套在外層 `div` 裡面的那個元素上，型別只允許 `'canvas'`（`packages/react/src/Cropper/typings.ts:5`、`CropperElement.tsx:1189-1198`），Angular 的 `[mznCropperElement]` host 對應外層 `div`，`<canvas>` 固定寫在樣板裡；D-08 當時估的歸零筆數含 cluster `cropper-2`（cropper、cropper-element 各 1 筆），但 D-08 的白名單條件寫的是「host 即根節點」，cropper-element 不符合字面，所以它要不要進白名單等擁有者回答，回答前白名單只放前三個。現有的 `SKIP_PROP_NAMES`（第 184 行）不分目標，所以這是新的、以目標與元件為條件的程式路徑，不是把 `component` 加進 `SKIP_PROP_NAMES`。同一個 PR 把這條規則寫進 `.claude/skills/architecting-angular-components/SKILL.md` 的「例外：不對應為 Angular input 的 React props」一節，新增一項明列例外（該節現有三項：prefix／suffix、`xxxRef`、React 專屬 lib；WP-27 的規則也會在同一節加一項，編號依合併當時的現況）。
- **使用端看得到的變化**：無。
- **風險與注意**：`tools/parity/api.ts` 先前刻意改成讓多型 prop 的 `component` 看得見（type alias 掃描那一段），這次只能加白名單，不能回頭把它整個藏起來。floating-button 不進白名單，它的 `input.component` 要留在報告上，由 WP-51 新增真正的 `component` input 來消除。Vue 鏡像了 `component`，Vue 目標必須照比。目前報告上有 `input.component` 的元件正好是 button、typography、cropper、cropper-element、floating-button 這五個。cropper 與 cropper-element 的 API diff 要等 WP-73（React 型別收窄）之後才會歸零，本包只消掉 `component` 這一筆。
- **驗證**：`yarn parity:test` 新增測試：Angular 目標下白名單元件不回報 `input.component`；floating-button 仍回報（cropper-element 在待確認事項回答前也仍回報）；Vue 目標這些元件都仍比對 `component`。重跑 `yarn parity -- button --baseline`、`typography`、`cropper`、`cropper-element`、`floating-button`，以及 `yarn parity:vue -- button`、`yarn parity:vue -- cropper`。

### WP-29　Harness：`DEVIATIONS.md` 的 API 列改為比對成員名稱，改寫既有各列，extractor 改讀 input 的 alias

- **狀態**：已合併（PR 582，2026-12-28）
- **結果（2026-12-28，baseline `5d267da6`）**：整輪 `yarn parity:all --baseline` 為 +26 new、−3 resolved，總數 1,373 → 1,396；`yarn parity:vue:all` 仍為 0。
  - **歸零方式**：`modal-3` 的 `input.dialogStyle` 與 checkbox 的 `output.editableInputChange`（D-07 第 5、6 組）各由一列**核可的 deviation 列**歸零，共 2 筆。
  - **解開遮蔽（25 筆）**：input 14（`forceShowClearable`、`hideSuffixWhenClearable`、`id`、`inputProps`、`name`、`options`、`selectedValue`、`warning` 缺少；`inputId`、`inputName`、`prefixIcon`、`prefixText`、`selectOptions`、`suffixText` 多出）→ WP-54；checkbox 5（`defaultChecked`、`inputProps` 缺少；`detached`、`error`、`hint` 多出）、upload 3（`change` 缺少；`fileSelect`、`filesChange` 多出）、media-preview-modal 2（`backdropClassName`、`container` 缺少）、select 1（`renderValue` 缺少）→ WP-85。
  - **路徑位移（1 筆）**：inline-messages 的 `input.ariaLive` 因 extractor 改讀 alias 變成 `input.aria-live`（+1／−1），仍由 WP-33 承接。
  - **回歸**：0。整輪那一次 cropper-element 另外出現 +6／−3 的 DOM 差異（canvas 為預設的 300×150，圖片還沒載入），單獨重跑兩次都是 +0／−0，屬負載下的時序雜訊，不計入。
  - **alias 的效果**：MznInput 的 `externalValue`（alias `value`）與 `readonlyState`（alias `readonly`）現在以 alias 回報，和 React 的 `value`、`readonly` 對上，所以 Input 浮出 14 筆而不是原估的 18 筆；WP-54 的清單少這 4 筆。`aria-*` 的精確列寫的是 alias（`aria-label` 等）。
  - **實作時定下的格式（D-31）**：`Member` 欄放在 `Kind` 之後；多個名稱用逗號分隔，改名的一對寫在同一列；紀錄用的 kind 取名 `note`（與 `default`、`ignored` 同為不抑制）；kind 拼錯也直接報錯；`*` story 不涵蓋 API 差異；Vue 的 `error` 列是檔案層級，不比對成員。
  - **各列的處置**：改成 `note` 的有 upload 的 `errorIcon`／`uploaderIcon`、`controllerRef`、`inputRef`，checkbox 的 6 列 `editableInput.*`，select 的 `change`（extractor 已能展開 union，現在沒有對應 diff），以及原 `checkbox-group` 那一列（元件名改為 `group`；`group` 的 API 要等 WP-79 才會被比對）。upload 的 `onUpload` 列改成 `input` + `uploadHandler`（實際多出的是這個 input）。checkbox 的 `editableInput.onChange` 列改成 `output` + `editableInputChange`。media-preview-modal 的預設值列改成 `default`。`upload | missing | style` 刪除。thumbnail card 的 4 列補上成員名稱後留給 WP-27 刪除。
  - **與卡片預估的出入**：預估浮出約 55 筆，實際 25 筆。差別在於預估把「改寫後仍由精確列蓋住」的名稱（textarea 6、accordion 3、dropdown 3、card-group 2、thumbnail card 4、clear-actions 1、description-title 1、select 的 `aria-label` 等）也算了進去；date-time-picker 的 10 個 output 本來就沒有被 `input` 列遮住。
  - **`CLAUDE.md`**：第 45 行已依 P-10（原 O-40 的前半）在同一個 PR 改寫。
  - **順手發現、未處理**：`DEVIATIONS.md` 的 `table | \* | ignored` 列，story 欄被 prettier 跳脫成 `\*`；它是紀錄列所以沒有影響，但之後若有人寫 DOM 類的 `*` 列，跳脫後的 `\*` 不會被當成萬用字元。要不要讓 harness 反跳脫屬於新的 harness 規則，需要擁有者核可。
- **階段**：階段 1 Harness 與規則
- **筆數**：1　**工作量**：M　**元件**：modal, tools/parity, DEVIATIONS.md
- **Cluster**：`modal-3`（1）　**附錄**：`families/overlay.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-06、D-07（第 5 組 `dialogStyle`）、P-04、D-31
- **做法**：`tools/parity/deviations.ts` 目前的抑制 key 是（元件、story、kind），一列 `**api**` 列會蓋住該元件全部同類 diff；改成 API 類的列另外比對成員名稱，`tools/parity/compare.ts` 套用抑制的地方跟著改。`tools/parity/api.ts` 的 `extractAngularApi` 改讀 `input()` 的 `alias`（目前只讀 class 欄位名稱，例如 MznInput 的 `externalValue` 對外其實叫 `value`）。格式依 D-31：`DEVIATIONS.md` 新增 `Member` 欄，改名的一對寫成一列，`DEVIATIONS-VUE.md` 同步改成同一種格式，沒有寫成員名稱的 API 列直接報錯，改寫後沒有對應 diff 的舊列換成不抑制的 kind 留作紀錄（一列兩個名稱時 `Member` 欄的寫法與紀錄用的 kind 在實作時定下，寫進兩個檔的檔頭與 PR 內文）。逐列改寫 `DEVIATIONS.md` 現有的 `**api**` 列，寫明各自蓋住的成員名稱；kind 為 `default`、`ignored` 的列本來就不抑制任何 diff，不用動。兩列從未生效的列一併處理：`upload | **missing** | style` 欄位寫錯，D-25 已決定改元件結構（WP-22），直接刪除；`checkbox-group` 那一列的元件名稱對不上報告資料夾（CheckboxGroup 的報告資料夾是 `group`），改成對得上的名稱（待實作時確認）。最後新增第一列精確列：`modal` 的 `dialogStyle`。
- **使用端看得到的變化**：無（只改 harness 與 `DEVIATIONS.md`）。
- **風險與注意**：總數會先上升約 55 筆，全部屬於「解開遮蔽」。已知會浮出的有：Input 18 筆（由 WP-54 承接）、Upload 的 `filesChange`／`fileSelect`、MediaPreviewModal 缺 `backdropClassName`／`container`、Checkbox 缺 `defaultChecked`／`inputProps`，以及 dropdown、date-time-picker 等元件原本被整列蓋住的差異；Input 以外各筆由 WP-85 承接，PR 仍要逐筆列出實際浮出的差異，WP-85 清單以外的另行在 `work-packages.md` 指派。`four-thumbnail-card`、`single-thumbnail-card` 的 4 列由 WP-27 的 harness 規則取代後刪除，本包改寫時原樣留下。accordion 的 `expandedChange` 與 textarea 的 `valueChange` 兩列先改成精確列保留，去留等 O-15。date-time-picker 的 `fadeProps` 列改成精確列，由 WP-63 實作後刪除。`DEVIATIONS-VUE.md` 現有的 3 列同步改寫成新格式（D-31），改寫後 Vue 的抑制結果不得改變。
- **驗證**：`yarn parity:test` 新增測試：寫明成員名稱的列只抑制該名稱；同元件其他 input／output diff 仍被回報；沒有成員名稱的 API 列直接報錯；一列寫兩個名稱時兩筆都被抑制；紀錄用的列不抑制任何 diff；帶 alias 的 signal input 以 alias 回報。PR 附整輪 `yarn parity:all --baseline` 與 `yarn parity:vue:all`，依 P-04 把每一筆 new 逐筆標記，預期全部是「解開遮蔽」，沒有「回歸」。`yarn parity -- modal --baseline` 的 `input.dialogStyle` 消失，modal 其餘 input diff 仍在。

### WP-30　click 慣例：React `onClick` 對應 Angular `clicked`（Tag、SelectionCard 改名，ActionButton、SpinnerButton 移除多出的 `clicked`）

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 B output 改名對齊 React）
- **筆數**：12　**工作量**：M　**元件**：clear-actions, tag, selection-card, spinner-button, action-button, dropdown-item-card, dropdown-action, tools/parity
- **Cluster**：`clear-actions-1`（8）、`dropdown-action-2`（4）　**附錄**：`families/cards-controls.md`、`families/dropdown.md`
- **門檻**：可直接動工
- **依賴**：WP-10（同樣修改 `packages/ng/dropdown/dropdown-action.component.ts` 的內部 API，先合併）
- **適用決策**：D-04、D-01
- **做法**：在 `tools/parity/api.ts` 加一條 Angular 目標的對應規則：React 的 `onClick` 對應 output `clicked`，並寫進 `.claude/skills/architecting-angular-components/SKILL.md` 的 Output 命名表。MznDropdownItemCard 與 MznClearActions 已經叫 `clicked`，不用改。MznTag 的 `tagClick` 與 MznSelectionCard 的 `onClick` 公開改名為 `clicked`，內部綁 `(tagClick)` 的元件一併改。MznInputActionButton 與 MznInputSpinnerButton 的 `clicked` 在 React 沒有對應的 prop，移除；這兩個元件沒有從 `packages/ng/input/index.ts` 匯出，只有 `packages/ng/input/input.component.ts` 使用，內部改綁原生 `(click)`（SpinnerButton 的 host 是 `display: contents`，內層 button 的原生 click 會冒泡到 host）。內部元件 MznDropdownAction 的 `customClicked` 改名為 `clicked`，連同 `dropdown-item.component.ts`、story、`dropdown-parts.spec.ts` 的綁定。
- **使用端看得到的變化**：`<span mznTag (tagClick)>` 改成 `(clicked)`；`mznSelectionCard` 的 `(onClick)` 改成 `(clicked)`。沒改的樣板會編譯失敗。DropdownItemCard、ClearActions 的 `(clicked)` 不變。
- **風險與注意**：`packages/ng` 內沒有任何元件宣告名為 `click` 的 output，原因是 host 上寫 `(click)` 會同時訂閱同名 output 與原生 click，處理函式跑兩次；改名時不要順手宣告 `click`。停用狀態下元件仍要能不發事件。SpinnerButton 改綁原生 `(click)` 後，停用時內層 `<button disabled>` 不會發 click，行為要用測試確認。SelectionCard 同一個檔案還有 WP-23（階段 2）與 WP-31（同批）要改，不要同時進行。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18（rc 的切法與版本號）。
- **驗證**：單元測試：Tag、SelectionCard、ClearActions、DropdownItemCard 每次點擊 `(clicked)` 處理函式只跑一次，停用時不跑；Input 的 action button 與 spinner 按鈕點擊仍觸發原本的行為。`yarn parity:test` 新增 `onClick` 對 `clicked` 的規則測試（只對 Angular 目標）。`yarn check` 確認沒有殘留的舊綁定。重跑 `yarn parity -- clear-actions --baseline`、`tag`、`selection-card`、`spinner-button`、`action-button`、`dropdown-item-card`、`dropdown-action`，加上 `yarn parity:all --baseline`（harness 規則變更）。

### WP-31　Checkbox、Radio、Toggle、SelectionCard 補上 `change` output，並擋下原生 change 冒泡

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 B output 改名對齊 React）
- **筆數**：4　**工作量**：M　**元件**：checkbox, radio, toggle, selection-card
- **Cluster**：`checkbox-2`（4）　**附錄**：`families/cards-controls.md`
- **門檻**：動工前要問：O-22（名為 `change` 的 output，原生事件擋在 host 層還是樣板內層的 input；本包是第一個用到的工作包，答案同時適用 WP-35、WP-36、WP-37）
- **依賴**：無。WP-77 的 `editableInputChange` 精確列排在本包之後。
- **適用決策**：D-03
- **做法**：在 `packages/ng/checkbox/checkbox.component.ts`、`packages/ng/radio/radio.component.ts`、`packages/ng/toggle/toggle.component.ts`、`packages/ng/selection-card/selection-card.component.ts` 各新增 `readonly change = output<Event>()`，在內部 input 的 change 處理函式裡發出，payload 是該次的原生事件（對應 React 的 `onChange`）。主 input 與 Checkbox 的 editable 文字輸入框都在各元件自己的樣板內，擋下原生 change 冒泡的寫法依 O-22 的答案（樣板內層 input 上的 `(change)="$event.stopPropagation()"`，如 `packages/ng/picker/formatted-input.component.ts`；或 host 層的 `stopImmediatePropagation`，如 `packages/ng/tab/tabs.component.ts`），讓 host 上的 `(change)` 只收到 output 的一次發送。Radio 的 text field 是 `<div mznInput>`，原生 input 在 MznInput 的樣板裡，Radio 的樣板碰不到它：在 WP-36 讓 MznInput 自己擋下原生 change 之前，Radio 要在自己這一側另外擋，做法待實作時確認。ControlValueAccessor 的行為不變。同時檢查 `checkbox-group.component.ts`、`check-all.component.ts`、`dropdown-item-card.component.ts` 內部對這些元件的 `(change)` 綁定，改成讀 output 的 payload。
- **使用端看得到的變化**：host 上的 `(change)` 仍可用，但來源從冒泡的原生事件變成元件的 output：Checkbox／Radio 內 editable 文字輸入框的 change 不再觸發它，祖先元素也不再收到這些元件冒泡上來的原生 change。使用端自己投影進 label 的 input 發出的 change 仍會冒泡。`ngModel`／`formControl` 不受影響。
- **風險與注意**：這是行為變更，要進 `breaking-changes.md`。專案內擋原生事件有兩種既有寫法：樣板內層 input 上的 `stopPropagation`（`formatted-input.component.ts`、`cascader.component.ts`）與 D-03 點名的 Tabs 寫法（`packages/ng/tab/tabs.component.ts` 在 constructor 對 host 註冊 `stopImmediatePropagation`）。兩者的差別在使用端投影進 label 的 input：樣板內層寫法擋不到它，它的原生 change 仍會進到 host 的 `(change)` 處理函式；host 層寫法會一併擋掉。Radio 的 text field 若在 `<div mznInput>` 上寫 `(change)="$event.stopPropagation()"`，WP-36 把 MznInput 的 `change` 變成 output 之後，這個處理函式收到的是 output 的 payload，不能再對它呼叫 `stopPropagation`；WP-36 合併時要回收這段防護。O-05（Radio 的 `name`）與 O-10（Checkbox `editableInput`）談的是同元件的其他成員，不擋本包。SelectionCard 同檔案與 WP-30 重疊，依序進行。PR 準備合併時先確認 O-18。MznCheckboxGroup（`checkbox-group.component.ts:176`）與 MznRadioGroup（`radio-group.component.ts:120`）的 `valueChange` 不在本包的 cluster 裡：CheckboxGroup 要等 WP-79 補上 group 的檔案對應後才會出現在報告，RadioGroup 是 harness 不比對的子元件，屬 O-13。
- **驗證**：四個元件各自的單元測試：每次切換 `(change)` 處理函式只跑一次（D-03 的必要測試）；editable 文字輸入框與 Radio 的 text field 輸入時不觸發 host 的 `(change)`；使用端投影進 label 的 input 發出原生 change 時 host 的 `(change)` 的行為（把現況寫成測試）；`ngModel`／`formControl` 仍會更新；CheckboxGroup、CheckAll、DropdownItemCard 的勾選行為不變。重跑 `yarn parity -- checkbox --baseline`、`radio`、`toggle`、`selection-card`、`group`、`dropdown-item-card`。

### WP-32　Picker 家族移除 deprecated output 舊名、Calendar 的 `noShadow`／`cellHover`，MultipleDatePicker 的 `datesChanged` 改為 `change`

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 A 移除 deprecated 舊名）
- **筆數**：22　**工作量**：M　**元件**：calendar, time-panel, date-picker, date-range-picker, date-time-range-picker, time-picker, time-range-picker, multiple-date-picker
- **Cluster**：`calendar-2`（18）、`calendar-3`（2）、`multiple-date-picker-7`（2）　**附錄**：`families/pickers.md`
- **門檻**：動工前要問：O-15（`multiple-date-picker-7` 把 `datesChanged` 改為 `change` 屬於值變更類 output 改名，批 A 排在批 B 之前，本包是第一個這類改名；答案不改變本包的內容，但決策檔指定在值變更類 output 改名動工前問）；O-15 回答後主元件的 22 筆即可動工；對外匯出但 harness 不比對的子元件（MznRangeCalendar 的 `rangeChanged`／`confirmed`／`cancelled`／`cellHover`、MznDatePickerCalendar 的 `dateChanged`、MznTimePickerPanel 的 `timeChanged`／`confirmed`／`cancelled`、MznDateRangePickerCalendar 的 `rangeChanged`／`confirmed`／`cancelled`／`cellHover`／`mouseLeave`）動工前要問：O-13（這些子元件的非 React 名稱要不要在同一批 rc 一併改名）
- **依賴**：無
- **適用決策**：D-01、D-02（第 2 類）、D-03
- **做法**：刪除 18 個標了 `@deprecated` 的舊 output 與它們的 `emit`：MznCalendar 的 `dateChanged`、`prevClicked`、`nextClicked`、`doublePrevClicked`、`doubleNextClicked`、`monthControlClicked`、`yearControlClicked`；MznTimePanel 的 `timeChanged`、`confirmed`、`cancelled`；各 picker 的 `dateChanged`、`rangeChanged`、`timeChanged`、`calendarToggled`、`panelToggled`。元件、7 個 story 檔與 10 個 spec 檔裡綁舊名的地方改成 React 名稱（`change`、`prev`、`calendarToggle`、`panelToggle` 等），2026-12-03 為舊名寫的測試一併刪除。MznCalendar 的 `noShadow` input 移除，`packages/ng/calendar/range-calendar.component.ts` 的兩個 calendar 改用 class 綁定加上 no-shadow class（`multiple-date-picker.component.ts` 已是這個寫法）；MznCalendar 的 `cellHover` output 移除，綁在 `mznCalendar` 上的三處（`range-calendar.component.ts` 的兩個 calendar、`packages/ng/date-picker/date-picker-calendar.component.ts`）改綁各模式的 hover output（`dateHover`、`weekHover`、`monthHover`、`quarterHover`、`halfYearHover`、`yearHover`，每個 calendar 要綁 6 個）；`packages/ng/date-range-picker/date-range-picker-calendar.component.ts` 綁的是子元件 MznRangeCalendar 自己的 `cellHover`，屬於 O-13 的範圍，本包不動。MznMultipleDatePicker 新增 `change = output<ReadonlyArray<DateType>>()`，在原本發 `datesChanged` 的兩處發出，並刪除 `datesChanged`。
- **使用端看得到的變化**：綁 `(dateChanged)`、`(rangeChanged)`、`(timeChanged)`、`(panelToggled)`、`(calendarToggled)`、`(confirmed)`、`(cancelled)`、`(prevClicked)` 等舊名的樣板編譯失敗，改成 `(change)`、`(panelToggle)`、`(calendarToggle)`、`(confirm)`、`(cancel)`、`(prev)` 等。`<div mznCalendar [noShadow]>` 改用 class；`(cellHover)` 改用各模式的 hover output。MultipleDatePicker 的 `(datesChanged)` 改成 `(change)`。
- **風險與注意**：`noShadow`／`cellHover` 在 `decisions.md` 的 D-02 清單裡沒有被逐一點名，是依決策題的 cluster 對應表歸入「React 有等價寫法」這一類；React 的等價寫法是由父層傳 class 與各模式的 hover callback。約 28 個檔案要改綁定，容易漏，靠 `yarn check` 的樣板編譯把關。主元件樣板裡綁在子元件舊名上的地方（例如 `date-picker.component.ts` 對 `mznDatePickerCalendar` 的 `(dateChanged)`、`date-range-picker-calendar.component.ts` 對 `mznRangeCalendar` 的 `(rangeChanged)`／`(confirmed)`／`(cancelled)`）在 O-13 回答前維持原樣，`yarn check` 不會標出它們，不要順手改。本包合併後 WP-44 才動同一批檔案。屬破壞性變更：條目要進 `breaking-changes.md`（新舊名稱對照表），PR 準備合併時先確認 O-18。
- **驗證**：`yarn check`（殘留的舊綁定會編譯失敗）。單元測試：各元件 React 名稱的 output 仍照原本的時機發出；range calendar 的兩個 calendar 仍帶 no-shadow class，每種模式的 hover 仍會預覽範圍；MultipleDatePicker 按 Ok 時 `(change)` 發出確認後的陣列、清除時發出 `[]`，payload 永遠是陣列（trigger 的 input 是唯讀，仍要斷言原生 change 不會進到處理函式）。重跑 `yarn parity -- calendar --baseline`、`time-panel`、`date-picker`、`date-range-picker`、`date-time-range-picker`、`time-picker`、`time-range-picker`、`multiple-date-picker`、`date-time-picker`。

### WP-33　Overlay 與 Feedback 移除 `closed` 等 deprecated 舊名；InlineMessage 的 `role`／`aria-live` 改為 host 的靜態預設屬性

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 A 移除 deprecated 舊名）
- **筆數**：12　**工作量**：S　**元件**：modal, drawer, backdrop, notification-center, alert-banner, inline-messages
- **Cluster**：`modal-4`（3）、`notification-center-5`（7）、`inline-messages-1`（2）　**附錄**：`families/overlay.md`、`families/feedback.md`
- **門檻**：主元件的 12 筆可直接動工；子元件 MznNotificationCenterDrawer 只有 `closed`、沒有 `close`，MznCropperModal 的 `closed`／`confirmed`／`cancelled` 也是 harness 不比對的對外匯出成員，這兩個子元件動工前要問：O-13（是否同一批改名）
- **依賴**：WP-09（先完成 Drawer 的 backdrop host 與通知抽屜 host 的清理，兩包改同一批樣板）
- **適用決策**：D-01、D-02（第 2 類：InlineMessage 的 `role`）
- **做法**：刪除 MznModal、MznDrawer、MznBackdrop、MznAlertBanner、MznInlineMessage 的 `closed`，以及 MznNotificationCenter 的 `closed`、`cancelled`、`confirmed`、`badgeClicked`、`badgeSelected`，連同它們的 `emit`；React 名稱的 `close`、`cancel`、`confirm`、`badgeClick`、`badgeSelect` 已經存在。內部綁舊名的地方一起改：`drawer.component.ts`、`modal.component.ts`、兩個 `media-preview-modal.component.ts` 裡 `mznBackdrop` 上的 `(closed)`，`notification-center-drawer.component.ts` 裡 `mznDrawer` 上的 `(closed)`，`alert-banner-container.component.ts`，`packages/ng/inline-message/inline-message-group.component.ts` 裡 `mznInlineMessage` 上的 `(closed)`，`packages/ng/cropper/cropper-modal.component.ts` 裡 `mznModal` 上的 `(closed)`（改綁 `(close)`，MznCropperModal 自己對外的 `closed` 不動），以及相關 story、mdx、spec；為舊名寫的測試刪除。InlineMessage 移除 `role` 與 `ariaLive` 兩個 input，改在 host metadata 宣告靜態的 `role="status"` 與 `aria-live="polite"`，使用端寫在元素上的屬性會蓋過預設值，和 React 的 rest 展開相同。
- **使用端看得到的變化**：`(closed)`、`(cancelled)`、`(confirmed)`、`(badgeClicked)`、`(badgeSelected)` 編譯失敗，改成 `(close)`、`(cancel)`、`(confirm)`、`(badgeClick)`、`(badgeSelect)`。InlineMessage 的靜態 `role="alert"`、`aria-live="assertive"` 照常可用；`[role]`、`[aria-live]` 這種 property 綁定要改成 `[attr.role]`、`[attr.aria-live]`。
- **風險與注意**：MznMessage 的 `closed` 不是 deprecated 舊名（沒有對應的 `close`），不在本包，由 WP-58 依 D-21 收斂。MediaPreviewModal 自己的 `closed` 屬於 WP-34，但它內部對 `mznBackdrop` 的 `(closed)` 綁定必須在本包一起改，否則編譯失敗。InlineMessage 的做法依賴 Angular 的屬性優先序（實例上的靜態屬性與 `[attr.]` 綁定蓋過 host metadata 的靜態屬性），信心為 medium，要用測試確認。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：`yarn check`。單元測試：InlineMessage 預設帶 `role="status"`、`aria-live="polite"`；樣板靜態屬性與 `[attr.role]`／`[attr.aria-live]` 都能覆寫。Modal、Drawer、Backdrop、NotificationCenter、AlertBanner 既有的關閉相關 spec 改綁新名後通過。重跑 `yarn parity -- modal --baseline`、`drawer`、`backdrop`、`notification-center`、`alert-banner`、`inline-messages`、`inline-message-group`、`media-preview-modal`、`cropper`。

### WP-34　Upload 家族：output 改用 `EventEmitter.observed`、移除三個 `...Enabled` input 與 7 個舊名 output

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 A 移除 deprecated 舊名）
- **筆數**：19　**工作量**：L　**元件**：upload-item, upload-picture-card, upload, media-preview-modal
- **Cluster**：`upload-item-2`（9）、`upload-picture-card-3`（7）、`upload-picture-card-4`（3）　**附錄**：`families/upload-cropper.md`
- **門檻**：可直接動工
- **依賴**：WP-22（同樣修改 `packages/ng/upload/upload-item.component.ts` 的結構，先合併，兩包不要同時進行）；WP-33（MznBackdrop 的 `closed` 在該包移除，MediaPreviewModal 的內部綁定同時改）
- **適用決策**：D-05、D-01
- **做法**：三個 cluster 改的是同一批 output 宣告，必須同一個 PR。`packages/ng/upload/upload-item.component.ts` 的 `reload`、`download`、`delete` 改宣告為 `@Output() EventEmitter`，圖示的 `[clickable]` 分別綁 `reload.observed`、`download.observed`、`delete.observed`（垃圾桶圖示目前固定為 `true`），寫法比照 `packages/ng/description/description-content.component.ts` 的 `clickIcon.observed`。`packages/ng/upload/upload-picture-card.component.ts` 的 `download`、`zoomIn`、`replace` 同樣改成 `EventEmitter`，原本讀 `downloadEnabled`、`zoomInEnabled`、`replaceEnabled` 的地方改讀 `.observed`，三個 input 移除。刪除舊名 output：UploadPictureCard 的 `deleted`、`downloaded`、`reloaded`、`replaced`、`zoomed`，UploadItem 的 `remove`，MediaPreviewModal 的 `closed`；`packages/ng/upload/upload.component.ts` 的樣板目前同時綁舊名與三個 `...Enabled` input，改成用 `@if`／`@else` 兩個分支渲染卡片，條件維持現在的 `isSingleFileCardMode()`：圖片卡在單檔卡片模式只綁 `(replace)`，其餘模式綁 `(download)` 與 `(zoomIn)`；非圖片卡只在非單檔卡片模式綁 `(download)`。story、spec、JSDoc 範例一併更新。`.observed` 這個標準寫法若階段 2 的 WP-18 還沒寫進 `architecting-angular-components` SKILL，由本包補上。
- **使用端看得到的變化**：`[downloadEnabled]`、`[zoomInEnabled]`、`[replaceEnabled]` 編譯失敗；只要綁了 `(download)`、`(zoomIn)`、`(replace)`，卡片就會出現對應按鈕或進入 replace 模式，執行期要切換只能把卡片寫在 `@if`／`@else` 兩個分支。`(deleted)`、`(downloaded)`、`(reloaded)`、`(replaced)`、`(zoomed)`、UploadItem 的 `(remove)`、MediaPreviewModal 的 `(closed)` 改成 `(delete)`、`(download)`、`(reload)`、`(replace)`、`(zoomIn)`、`(delete)`、`(close)`。UploadItem 沒綁 `(delete)` 時垃圾桶圖示不再有 pointer 游標，綁了 `(download)`、`(reload)` 時對應圖示才有。output 成員的型別從 `OutputEmitterRef` 變成 `EventEmitter`，樣板不受影響。
- **風險與注意**：signal 元件裡混入 decorator 寫法是 D-05 接受的後果。MznUpload 自己的 `fileSelect`（等同 `upload` 的舊名）與 `filesChange` 目前被粗粒度的 deviation 列蓋住，WP-29 之後才會出現在報告上；它們和本包是同一類問題，但不在本包的 cluster 內，由 WP-85 承接。`upload-picture-card.component.spec.ts` 目前有 5 個測試斷言新舊名稱一起發出（例如 `['zoomIn', 'zoomed']`），改成只斷言 React 名稱。`packages/ng/upload/` 沒有 MznUpload 自己的 spec 檔，驗證欄的 MznUpload 測試要新增檔案。WP-42 讓 Upload 的清單 DOM 第一次被比對之後，本包的游標修正才看得到完整結果。WP-48 排在本包之後改同一批檔案。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：UploadItem 的游標變數只在綁了對應 output 時出現；UploadPictureCard 只有在 `(download)`、`(zoomIn)`、`(replace)` 被綁定時才渲染按鈕或進入 replace 模式；MznUpload 單檔與多檔模式的卡片行為不變。`yarn check` 找出殘留的舊綁定。重跑 `yarn parity -- upload-item --baseline`（Size story 維持乾淨，Status、Type 的游標 diff 消失）、`upload-picture-card`、`upload`、`media-preview-modal`。真實瀏覽器在 Angular Storybook 確認卡片的 zoom、download、replace 三種操作。

### WP-35　Cascader 與 AutoComplete：移除舊名 output，`searchChange` 改為 `search`，新增 React payload 的 `change` 並移除 `valueChange`／`selectionChange`

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 B output 改名對齊 React）
- **筆數**：10　**工作量**：M　**元件**：cascader, auto-complete
- **Cluster**：`cascader-3`（5）、`auto-complete-3`（2）、`auto-complete-4`（3）　**附錄**：`families/cascader-autocomplete.md`
- **門檻**：動工前要問：O-15（accordion `expandedChange`、textarea `valueChange` 要不要加入同一批改名；答案不改變本包的內容，但決策檔指定在值變更類 output 改名動工前問）；動工前要問：O-23（移除 AutoComplete 的 `selectionChange` 之後，使用端拿不到「剛才點了哪一個選項」，D-03 的文字涵蓋這個 output，但當時的總表沒有寫出這個後果）；先量測：以單元測試確認 `autocomplete.component.ts` 樣板在內部 `div[mznDropdown]` 上綁的 `(select)="onOptionClick($event)"`（兩處）會不會收到內層 input 選取文字時冒泡上來的原生 select 事件（MznAutocomplete 自己沒有 `select` output；host 上 `(search)`、`(change)` 的原生事件防護屬於本包的 D-03 必要測試，不是這項量測）；擋下原生事件的寫法依 O-22 的答案（WP-31 已問過就沿用）
- **依賴**：無
- **適用決策**：D-01、D-03
- **做法**：`packages/ng/cascader/cascader.component.ts` 刪除 `cascaderBlur`、`cascaderFocus`、`valueChange` 三個舊名與它們的 `emit`，story 裡 12 處 `(valueChange)` 改成 `(change)`。`packages/ng/autocomplete/autocomplete.component.ts` 刪除 `cleared`、`inserted`；`searchChange` 改名為 `search`，並擋下內層 `type="search"` input 的原生 search 事件，讓 host 的 `(search)` 只在 debounce 後觸發一次。AutoComplete 新增 `change` output，payload 與 React 相同（單選是選項物件或 `null`，多選是選項陣列），在選取、關閉 tag、backspace、清除、建立選項時發出，並擋下內層 input 的原生 change；`valueChange` 移除。`selectionChange` 的移除等上面的待確認事項回答後再做，其餘部分不必等。
- **使用端看得到的變化**：Cascader 的 `(cascaderBlur)`、`(cascaderFocus)`、`(valueChange)` 編譯失敗，改成 `(blur)`、`(focus)`、`(change)`；`[(value)]` 也會失效，要寫成 `[value]` 加 `(change)`（Cascader 沒有表單整合，這是唯一的受控寫法）。AutoComplete 的 `(cleared)`、`(inserted)`、`(searchChange)`、`(valueChange)` 改成 `(clear)`、`(insert)`、`(search)`、`(change)`；多選模式的 `[(value)]` 失效；`(change)` 拿到的是選項物件而不是 id。`ngModel`／`formControl` 仍然寫入 id，不受影響。
- **風險與注意**：AutoComplete 會同時存在兩種資料形狀：表單路徑是 id，`change` 是選項物件，JSDoc 要寫清楚。`value` input 的 JSDoc 目前教使用者搭配 `(valueChange)`，要改。autocomplete 的 spec 有斷言舊名的測試、story 的 argTypes 文字提到 `inserted`，一併清掉。本包合併後 WP-45 才動同一個元件檔。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：AutoComplete 單選與多選模式下 `(change)` 在選取、關閉 tag、backspace、清除、建立時的 payload；原生 change、search 事件不會讓 `(change)`、`(search)` 處理函式多跑一次或收到原生 Event（D-03 的必要測試）；在輸入框選取文字時 `onOptionClick` 不會被原生 select 事件呼叫（門檻的量測，結果若是會被呼叫，在本包一併擋下）；`(search)` 每次 debounce 後只觸發一次。Cascader 的 `(change)`、`(blur)`、`(focus)` 既有 spec 通過。`yarn check`。重跑 `yarn parity -- cascader --baseline`、`auto-complete`。

### WP-36　FilterArea 與 Input 的 output 對齊 React：`submit`／`reset`、`change`、`select`、`clear`

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 B output 改名對齊 React）
- **筆數**：9　**工作量**：M　**元件**：filter-area, input
- **Cluster**：`filter-area-3`（4）、`input-5`（2）、`input-6`（2）、`input-7`（1）　**附錄**：`families/filter-form-input.md`
- **門檻**：動工前要問：O-15（同 WP-35，答案不改變本包的內容）；Input 的 `change` 動工前要問：O-21（`change` 的 payload 是字串還是原生事件：React 的 `onChange` 收到 ChangeEvent，Angular 現有的 `valueChange` 與內部使用者收的是字串，D-03 只寫「payload 一併對齊 React」）；O-15 回答後，FilterArea 與 Input 的 `select`、`clear` 就能動工，不必等 payload 的答案；擋下原生事件的寫法依 O-22 的答案（WP-31 已問過就沿用）
- **依賴**：WP-06（同一批 story 與元件檔，先合併）
- **適用決策**：D-03、D-15（Input 的 `clear`）、D-01
- **做法**：`packages/ng/filter-area/filter-area.component.ts` 的 `filterSubmit`、`filterReset` 改名為 `submit`、`reset`，並在 host 上攔下使用端放進 host 裡的 `<form>` 冒泡上來的原生 submit／reset（元件樣板本身沒有 `<form>`，送出與重設按鈕是以 `(click)` 發出事件），寫法比照 `packages/ng/tab/tabs.component.ts` 在 constructor 註冊的 `stopImmediatePropagation` 監聽。`packages/ng/input/input.component.ts` 的 `valueChange` 改名為 `change`，擋下內層 `<input>` 的原生 change；`packages/ng/pagination/pagination-jumper.component.ts`、`radio.component.ts`、`slider.component.ts`、`navigation.component.ts` 等內部對 `mznInput` 的 `(valueChange)` 綁定一併改。`selectOptionSelected` 改名為 `select`，payload 從整個 `DropdownOption` 改成選項的 id 字串，並擋下內層 input 選取文字時的原生 select 事件。新增 `clear = output<MouseEvent>()`，在內建清除完成之後才發出；它和 React「傳了 `onClear` 就取代內建清除」的語意不同，這一點寫進 JSDoc。
- **使用端看得到的變化**：`(filterSubmit)`、`(filterReset)` 改成 `(submit)`、`(reset)`。`<div mznInput>` 上的 `(valueChange)` 與 `[(value)]` 失效，改用 `(change)`；現在寫在 `<div mznInput>` 上的 `(change)` 原本收到的是內層 input 在 commit 時冒泡的原生事件，之後改成每次輸入都收到 output 的 payload。`(selectOptionSelected)` 改成 `(select)`，處理函式從讀 `$event.id` 改成直接讀 `$event`；原本寫在 host 上的 `(select)` 不再收到文字選取事件。`(clear)` 是新增。`ngModel`／`formControl` 不受影響。
- **風險與注意**：`<form mznFilterArea>` 這種把 host 寫成 form 的用法無法攔截（攔了會擋到 `ngSubmit`），文件要註明 host 應為 div，和 React 一律輸出 div 一致；FilterArea 放在外層 `<form>` 裡時原生 submit 的目標是外層 form，不經過 host。FilterArea 收合的行留在 DOM，見 D-58。內部元件 MznInputSelectButton 的 `selected` 由 WP-10 改成 `select`，兩邊的 payload 要一致。`radio.component.ts` 對 `<div mznInput>` 的綁定同時是 WP-31 的範圍：WP-31 若在那個元素上加了擋原生 change 的處理函式，本包把 `change` 變成 output 時要一併回收。待確認的 payload 若選原生事件，要注意 React 在有 formatter／parser 時送出的是自己組的事件物件，Angular 沒有對應的做法，這一點要一起問。WP-54 與本包排在同一批破壞性 rc。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：巢狀 `<form>` 發出的原生 submit／reset 不會到達 `(submit)`／`(reset)` 處理函式；Input 輸入時 `(change)` 只跑一次、收不到多餘的原生 Event（D-03 的必要測試）；選取選項時 `(select)` 發出一次 id 字串，在欄位中選取文字不觸發；點清除鈕時先清值再發出一次 `clear`。PaginationJumper、Radio 的 text field、Slider 的 withInput、Navigation 搜尋的既有 spec 通過。`yarn check`。重跑 `yarn parity -- filter-area --baseline`、`input`、`select-button`、`pagination`、`radio`、`slider`、`navigation`。

### WP-37　Slider、Pagination、Tab 的值變更 output 對齊 React：`change` 取代 `valueChange`／`pageChanged`，移除 `pageSizeChanged`／`activeKeyChange`

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 B output 改名對齊 React）
- **筆數**：6　**工作量**：M　**元件**：slider, pagination, tab, table
- **Cluster**：`slider-5`（2）、`pagination-3`（3）、`tab-2`（1）　**附錄**：`families/breadcrumb-slider-pagination-tab.md`
- **門檻**：動工前要問：O-15（同 WP-35，答案不改變本包的內容）；子元件 MznPaginationJumper 的 `pageChanged` 與 MznPaginationPageSize 的 `pageSizeChanged` 動工前要問：O-13（harness 不比對的子元件是否同一批改名）；擋下原生事件的寫法依 O-22 的答案（WP-31 已問過就沿用）
- **依賴**：WP-07（Slider 的結構與 story 先對齊）；WP-12（Table 的分頁外層先整理，本包要改 `table.component.ts` 對 `mznPagination` 的綁定）
- **適用決策**：D-03、D-01
- **做法**：`packages/ng/slider/slider.component.ts` 的 `valueChange` 改名為 `change`，並加上 `tabs.component.ts` 那種原生 change 防護，因為 withInput 的內層 input 會把原生 change 冒泡到 host；`packages/ng/cropper/cropper-element.component.ts` 對 `mznSlider` 的 `(valueChange)` 綁定一併改。`packages/ng/pagination/pagination.component.ts` 的 `pageChanged` 改名為 `change`，刪除已標 deprecated 的 `pageSizeChanged`（`changePageSize` 已存在），在 `<nav>` host 上防護 jumper 與 page-size input 冒泡上來的原生 change；`packages/ng/table/table.component.ts` 目前同時綁 `(pageChanged)` 與 `(pageSizeChanged)`，改成 `(change)` 與 `(changePageSize)`。`packages/ng/tab/tabs.component.ts` 移除 `activeKeyChange`，story 與 spec 改成 `(change)="key = $event.activeKey"`，`tab.mdx` 的說明同步。2026-12-03 為舊名保留的測試刪除。
- **使用端看得到的變化**：Slider 的 `(valueChange)` 與 `[(value)]`、Pagination 的 `(pageChanged)` 與 `(pageSizeChanged)`、Tabs 的 `(activeKeyChange)` 與 `[(activeKey)]` 編譯失敗，分別改成 `(change)`、`(change)` 與 `(changePageSize)`、`(change)`（讀 `$event.activeKey`）。Slider 的 `ngModel`／`formControl` 不受影響。
- **風險與注意**：Slider 的函式 input `onPrefixIconClick`／`onSuffixIconClick` 依 D-07 保留，不在本包（WP-77 記精確列）。Pagination jumper 的 `pageSize` 預設值（D-16：10 改 5）不在本包，由 WP-82 處理。`pagination.component.ts` 的樣板對 `mznPaginationJumper` 的 `(pageChanged)` 與 `mznPaginationPageSize` 的 `(pageSizeChanged)` 綁的是子元件的 output，O-13 回答前維持原樣。Table 分頁靠本包改的綁定運作，漏改會讓表格換頁失效，要有 spec。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：Slider 開啟 withInput 時 `(change)` 只收到 slider 的值、不會收到原生 Event；Pagination 的 `(change)` 只發出頁碼（點項目與用 jumper 兩種），不會是原生 Event；Tabs 的 `(change)` 發出 `{activeKey, index}`，uncontrolled 模式仍會切換；Table 的分頁仍可換頁與改每頁筆數（以上包含 D-03 的必要測試）。`yarn check`。重跑 `yarn parity -- slider --baseline`、`cropper`、`cropper-element`、`pagination`、`table`、`tab`。

### WP-38　Angular 專屬 story：Tab／Pagination 的 4 個隱藏 story 改用 `<ArgTypes of={元件 class}>`，Tab All 對齊 React，Input「Form Binding」保留並記一列 `extra`

- **狀態**：已合併（PR 589，2026-12-29；WP-11、WP-15、WP-16、WP-20、WP-38 共用）
- **結果（2026-12-29，baseline `5cad0a9f`，1,227 筆）**：tab 7 → 1、pagination 9 → 7、input 22 → 21。五包合跑的整輪結果是 1,227 → 1,164（+0 new、−63 resolved）。回歸、解開遮蔽、路徑位移都是 0。
  - **歸零方式**：8 筆為 **story 對齊**；`input-4` 1 筆靠**核可的 deviation 列**（D-18）。
  - **驗證**：在 Chromium 開啟 Tab 與 Pagination 的文件頁，四張表都由元件 class 產生，inputs 與 outputs 齊全。表中也會列出 class 的內部成員，與既有的 FilterArea 文件頁相同。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：9　**工作量**：S　**元件**：pagination, tab, input
- **Cluster**：`pagination-4`（4）、`tab-1`（4）、`input-4`（1）　**附錄**：`families/breadcrumb-slider-pagination-tab.md`、`families/filter-form-input.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-18、D-15（Tab 的 All story）
- **做法**：刪除 `packages/ng/tab/tab.stories.ts` 的 `TabAPI`、`TabItemAPI` 與 `packages/ng/pagination/pagination.stories.ts` 的 `PaginationItemPlayground`、`PaginationJumperPlayground` 四個 `!dev` story；`tab.mdx`、`pagination.mdx` 改成 `<ArgTypes of={MznTabs} />`、`of={MznTabItem}`、`of={MznPaginationItem}`、`of={MznPaginationJumper}`（走 compodoc，和 `packages/ng/filter-area/filter-area.mdx` 相同），手寫 argTypes 裡值得保留的說明搬進各元件的 JSDoc。Tab 的 All story 第四組拿掉 `Uncontrolled (defaultActiveKey)` 那一行文字與 `[defaultActiveKey]` 綁定，照 React 現況呈現一組沒有 active 分頁的 tab。Input 的 `FormBinding` story 保留，在 `DEVIATIONS.md` 加一列 `input | Form Binding | extra`，這一列只會命中這個 story。
- **使用端看得到的變化**：函式庫本身沒有變化。Angular Storybook 的 Tab 與 Pagination 文件頁的 API 表改由元件 class 產生；Tab 的 All story 不再示範 `defaultActiveKey`。
- **風險與注意**：Tab All 最後一組沒有 active 分頁，是 React 對沒有 key 的 item 的行為，D-15 決定 Angular 先照抄，並列為三套一起處理的後續議題，要記進 `beyond-the-report.md`。Tab All 對齊後，最後一組的 item class 與 active bar 樣式第一次被比對，可能帶出新的 diff。compodoc 對一個 class 列出的內容可能不只 input／output，表格還沒有實際渲染確認過。P-06 擴充 `yarn parity:stories` 到 Angular 時，允許清單要包含 Form Binding。
- **驗證**：重跑 `yarn parity -- tab --baseline`、`pagination`、`input`，依 P-04 標記 Tab All 新浮出的 diff（預期是「解開遮蔽」或「路徑位移」）。真實瀏覽器打開 Angular Storybook 的 Tab 與 Pagination 文件頁，檢查四張表格的內容。`yarn parity:stories` 目前只檢查 Vue，結果不應改變。

### WP-39　MznBackdrop 新增 `className`／`style` input 轉套到 `.mzn-backdrop` 根節點（Spin 的 pointer-events、Drawer 的 overlay class、Modal 的 backdrop class）

- **狀態**：已合併（PR 597，2026-12-30；WP-39、WP-61、WP-62、WP-63 共用）
- **量測**：名為 `style` 的 signal input 可以編譯；靜態 `style` 與 `[style]` 都由 input 接走，`[style.xxx]` 仍落在 host。與預期相同。
- **結果（2026-12-30，baseline `24a67d57`，519 筆）**：spin −3（歸零），靠修正。
  - **捲動鎖定**：關閉或被銷毀的 backdrop 以前會多解鎖一次，巢狀的浮層關掉一個頁面就能捲動。改成每次鎖定只解鎖一次。
  - **瀏覽器**：Spin Nested 四層的 `pointer-events` 與尺寸、開啟的 Drawer 根節點的 class 與 `role`，都和 React 相同。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：3　**工作量**：M　**元件**：backdrop, spin, drawer, modal
- **Cluster**：`spin-2`（3）　**附錄**：`families/feedback.md`
- **門檻**：先量測：名為 `style` 的 signal input 在目前的 Angular 版本能不能編譯，並在瀏覽器確認它把樣式套到根節點、host 上的 `[style]`／靜態 `style` 行為符合預期
- **依賴**：WP-09（Drawer 的 backdrop host 清理先完成）。WP-62 排在本包之後。
- **適用決策**：`decisions.md` 第五節「把 class／style 傳到不是 host 的根節點」的既定做法、D-14（版面與 DOM 類：Drawer 的 class 移到 backdrop 根節點）、P-04
- **做法**：`packages/ng/backdrop/backdrop.component.ts` 的 host 不是 `.mzn-backdrop` 根節點（根節點是樣板內層帶 `hostClasses()` 的 div，還可能被 portal 搬走），所以寫在 host 上的 class 與 style 到不了根節點。新增 `className` 與 `style` 兩個 input，轉套到內層根節點；harness 兩邊都略過這兩個名稱，不會產生新的 API diff。`packages/ng/spin/spin.component.ts` 目前在 `<div mznBackdrop>` 上寫 `style="pointer-events: none;"` 與 `[class]="backdropProps().class"`，改成經由這兩個 input 傳入。Drawer 的 overlay class 與 Modal 的 `backdropClassName`（目前綁在 `mznBackdrop` host 的 `[class]`）改走同一條路。量測結果若是 `style` input 不可用，停下來回報，不自行改用別的機制。
- **使用端看得到的變化**：Spin 的覆蓋層實務上沒有差別（滿版的 spinner 節點本來就會攔截點擊）。Drawer 的 overlay class 與 Modal 的 backdrop class 從 `mznBackdrop` host 移到 `.mzn-backdrop` 根節點，使用端若以 host 為目標寫 CSS，選擇器要調整。直接使用 `<div mznBackdrop>` 的人多了 `className`、`style` 兩個 input；一旦宣告了這兩個 input，寫在 host 上的 `style` 會被 input 接走。
- **風險與注意**：MznBackdrop 是共用內部元件，使用者有 drawer、modal、spin 與兩個 media-preview-modal。Drawer overlay class 的位置差異目前沒有被報告回報（WP-09 留下的部分），修完後相關節點的比對結果可能改變。`className` input 有先例（`drawer.component.ts` 等），`style` input 沒有先例。
- **驗證**：單元測試：`className` 與 `style` 落在 `.mzn-backdrop` 根節點而不是 host；Spin 的根節點、`__main`、`__backdrop` 三層算出的 pointer-events 都是 none；Drawer 的 overlay class 在根節點上。真實瀏覽器在 Angular Storybook 的 Spin Nested story 確認覆蓋範圍內的點擊行為不變，並開關一次 Drawer 與 Modal。動到共用內部元件，PR 要附 `yarn parity:all --baseline`，其中 `spin`、`backdrop`、`drawer`、`modal`、`media-preview-modal`、`notification-center` 逐份看，依 P-04 標記每一筆 new。

### WP-40　MznOverflowCounterTag 的 host 改成 button，class 與內容落在 button 本身

- **狀態**：已合併（PR 596，2026-12-30；WP-02、WP-04、WP-22、WP-40、WP-41、WP-43、WP-65、WP-68 共用）
- **結果（2026-12-30，baseline `db59951f`，689 筆）**：overflow-tooltip −7（歸零）、multiple-date-picker −5。0 筆新增，都是**修正**。
  - **結構**：O-43 的回答見 D-49。host 是 `<button>` 時就是計數標籤，tooltip 以 `ViewContainerRef` 放在它後面；host 是 `<span>` 時是群組的外層 span，按鈕畫在裡面。
  - **瀏覽器**：6 個 placement 的 tooltip 位置、MultipleDatePicker 內的計數 tooltip、唯讀時的游標都和 React 相同。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：12　**工作量**：M　**元件**：overflow-tooltip, multiple-date-picker
- **Cluster**：`multiple-date-picker-2`（5）、`overflow-tooltip-2`（7）　**附錄**：`families/pickers.md`、`families/feedback.md`
- **門檻**：先量測：先做原型與單元測試，確認 host 改成 button 之後 tooltip 的佔位節點放在哪裡，再重跑 overflow-tooltip 與 multiple-date-picker 兩份報告確認 12 筆都消失；動工前要問：O-43（MznTagGroup 內 counter 外面那一層 `<span>` 由誰產生）
- **依賴**：WP-04（兩包看同一份 `multiple-date-picker` 報告，WP-04 的 story 修正先合併；WP-04 不替 tag 手寫 span，`multiple-date-picker-1` 的 39 筆由 WP-41 解決）
- **適用決策**：D-25、P-04
- **做法**：React 的 `OverflowCounterTag` 根節點就是一顆帶 `mzn-overflow-counter-tag` class 的 `<button>`；Angular 目前是 host `span.mzn-overflow-counter-tag` 包一層 `span #triggerEl` 再包 `button[mznTag]`。把 `packages/ng/overflow-tooltip/overflow-counter-tag.component.ts` 的 host 改成 button 本身，用法變成 `<button mznOverflowCounterTag>`，counter 的 class（含 `--readonly`、`--disabled`）與 tag 的內容都落在 host 上，tooltip 改錨定在這顆 button。`packages/ng/multiple-date-picker/multiple-date-picker-trigger.component.ts` 與 `packages/ng/overflow-tooltip/overflow-tooltip.stories.ts` 的使用處改寫。React 的 TagGroup 會替 counter 包一層沒有 class 的 `<span>`，Angular 的 trigger 目前沒有這一層，改寫時在 `<div mznTagGroup>` 內手寫一層 `<span>` 包住 `<button mznOverflowCounterTag>`；對外使用者把 counter 放進 MznTagGroup 時這一層由誰產生屬 O-43（和 WP-41 的群組結構一起看）。原型若證明 tooltip 的佔位節點無法和 button host 共存，停下來請擁有者改選，不自行改用 harness 規則或 deviation。
- **使用端看得到的變化**：`<span mznOverflowCounterTag>` 要改成 `<button mznOverflowCounterTag>`；沿用 span 的樣板仍可能編譯通過但 DOM 不正確，release note 要寫明。`.mzn-overflow-counter-tag` 從外層 span 移到 button，唯讀時的游標規則開始套在 button 上，和 React 相同。
- **風險與注意**：信心為 medium，可行性還沒試做。click-away 與 portal 出去的 tooltip 內的 dismiss 行為要保住。Select 不使用 MznOverflowCounterTag（它自己把 `button[mznTag]` 包在 span 裡），不受影響。WP-41 會改變群組內 MznTag 的結構，WP-30 會把 `(tagClick)` 改成 `(clicked)`，三包都碰這個元件，依序進行。既有的 spec 以舊結構選取元素，要跟著改：`packages/ng/multiple-date-picker/multiple-date-picker.overflow-tooltip.spec.ts`（選擇器 `[mznTagGroup] [mznOverflowCounterTag] button`）與 `packages/ng/overflow-tooltip/overflow-tooltip.directive.spec.ts`。
- **驗證**：單元測試：counter 是一顆帶 `mzn-overflow-counter-tag` 與 modifier class 的 button；點擊切換 tooltip；click-away 與 tooltip 內的 dismiss 正常；`@for` 重排後 tooltip 仍錨定在正確的 button。真實瀏覽器確認 tooltip 錨定位置與唯讀游標。重跑 `yarn parity -- overflow-tooltip --baseline`、`multiple-date-picker`、`select`，依 P-04 標記結構改變帶出的每一筆 new。

### WP-41　TagGroup：群組內的 MznTag 以 host 當外層 span、tag 畫在內層，`transition="fade"` 生效

- **狀態**：已合併（PR 596，2026-12-30；WP-02、WP-04、WP-22、WP-40、WP-41、WP-43、WP-65、WP-68 共用）
- **結果（2026-12-30，baseline `db59951f`，689 筆）**：tag −18、description −9；multiple-date-picker 的 39 筆記在 WP-04。0 筆新增，都是**修正**。
  - **判斷是否在群組內**：以 `inject(MznTagGroup, { host: true, optional: true })`，只算和群組寫在同一個樣板的 tag（包含 `@for`、`@if` 裡的），群組內其他元件自己的 tag 不受影響。`<button mznTag>` 放在群組內時維持原樣（host 就是 tag），不會多出外層 span。
  - **`transition="fade"`**：以 MutationObserver 看群組的子節點；移除的節點放回原位淡出後再拿掉。沒有用 `animate.leave`，因為寫在 MznTag 上會讓群組外的 tag 也延後移除。Chromium 逐格取樣，時間曲線與 React 相同（首次渲染、新增、移除都是 150ms，重排不觸發）。
  - **量測**：兩套 Storybook 的 Tag Group 在 1280px 與 260px 寬，每個 tag 與外層的位置、大小、換行都相同。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：27　**工作量**：M　**元件**：tag, description, multiple-date-picker
- **Cluster**：`tag-1`（18）、`description-3`（9）　**附錄**：`families/cards-controls.md`、`families/page-chrome.md`
- **門檻**：先量測：先做原型，在 React 與 Angular 兩套 Storybook 以真實瀏覽器量測群組與每個 tag 的盒子、display、min-width／min-height，以及窄容器中的換行；O-43（counter 外層的 `<span>`）與本包的原型一起看
- **依賴**：WP-03（Description 的 story 先對齊）。WP-04 的 `multiple-date-picker-1`（39 筆）排在本包之後，由該卡依賴本包，本包不依賴 WP-04。
- **適用決策**：D-25、P-04
- **做法**：React 與 Vue 的 TagGroup 把每個子項包在一個沒有 class 的 `<span>` 裡；`packages/ng/tag/tag-group.component.ts` 的樣板只有 `<ng-content />`，所以 tag 直接成為 flex item，算出的 display、min-width、min-height 與 React 不同。讓 `packages/ng/tag/tag.component.ts` 以 optional injection 判斷自己是否在 MznTagGroup 內：在群組內時 host `<span>` 不帶任何 class，當作 React 的外層 span，tag 的 class 與內容改畫在內層的 span 或 button（它既有的 button fallback 已經是把 tag class 放在內層元素）。`MznTagGroup` 的 `transition` input 目前沒有被讀取，改成在那一層外層 span 上真的套用淡入淡出。Tag 的兩個 story 與 Description 的 Playground story 改用 `<span mznTag>` 當 host。`packages/ng/select/select-trigger-tags.component.ts` 目前替每個 tag 與 counter 各手寫一層 `<span>`，本包完成後要拿掉（否則變成兩層），其中 counter 的 `<button mznTag type="overflow-counter">` 改成 `<span mznTag>`；`multiple-date-picker-trigger.component.ts` 的 tag 已經是 `<span mznTag>`、沒有手寫的 span，不用回收。原型若在真實瀏覽器行不通，停下來請擁有者改選，不自行改用 harness 規則或 deviation。
- **使用端看得到的變化**：群組內的 `<button mznTag>` 要改成 `<span mznTag>`。群組內 MznTag 的 host 不再帶 `mzn-tag` 的 class，使用端寫在 host 上的 class 與樣式會落在外層 span。`transition="fade"` 開始有動畫。群組外單獨使用的 MznTag 不變。
- **風險與注意**：信心為 medium。`transition="fade"` 的離場動畫要在子項被使用端的 `@for` 移除時還能播放，做法要在原型階段確認；如果需要階段 3 的 WP-61（transition directive 的掛載與離場行為）才做得到，停下來請擁有者決定要不要把 fade 延到 WP-61 之後、結構先合併（D-25 要求 fade 要真的生效），不自行分段。每個群組內 tag 的 DOM 都會改變，Select、MultipleDatePicker、Description、OverflowCounterTag（WP-40）都要重看。
- **驗證**：單元測試：群組內 host 沒有 class、內層元素帶齊 tag 的 class；群組外行為不變；fade 模式新增與移除 tag 時有進場與離場；`@for` 重排不會留下孤兒節點。真實瀏覽器在兩套 Storybook 比對 Tag Group、Addable Interactive 與 Description Playground。重跑 `yarn parity -- tag --baseline`、`description`、`multiple-date-picker`、`select`、`overflow-tooltip`，依 P-04 標記每一筆 new，並確認其他元件沒有不相關的 display／min-\* diff 跟著消失或出現。

### WP-42　Harness：攔截以 fetch 取得的遠端圖片並等請求結束再快照；Angular 的 Upload 預載 story 補上 Loading 佔位

- **狀態**：已合併（PR 584，依 P-11 與其他 harness 工作包同一個 PR）
- **結果（2026-12-28，baseline `4f1e8112`）**：upload 的報告 12 → 24（+19 new、−7 resolved），連跑三次結果相同。
  - **歸零方式**：`upload-2` 的 7 筆（Playground：React 被拍到 `Loading...`、Angular 被拍到清單）由 **harness 修正**歸零：兩邊現在都在清單渲染完之後才快照。這 7 筆是量測造成的，不是靠規則或 deviation 列蓋掉。
  - **解開遮蔽（19 筆，都是 Upload 清單的 DOM 第一次被比到）**：
    - 檔案項目的 `id` 屬性 6 筆（Basic 5、Playground 1）：React 把 `uploadFile.id` 傳給 `UploadItem`／`UploadPictureCard`，經 `...rest` 落到 DOM；Angular 沒有。**已在同一個 PR 修掉**（見下方「同一個 PR 的元件修正」）。
    - 項目上圖示的 `--mzn-icon-cursor` 4 筆（React 是 `pointer`）：歸 WP-34（操作圖示依綁定決定是否可點）。
    - 按鈕的 `type` 7 筆（Angular 有 `type="button"`、React 沒有）：圖卡工具鈕 6 筆、Uploader 按鈕 1 筆，歸 WP-71（D-11：修 React 與 Vue）。
    - Uploader 按鈕內的標籤 1 筆（React `span`、Angular `p`）：**尚無工作包**，歸 Upload 家族。
    - Basic 提示清單的圖示 1 筆（React `dangerous-filled`、Angular `info-filled`）：story 對齊，可併入 WP-16。
  - **回歸**：0。**路徑位移**：0。
  - **Vue 一度不是 0**：`yarn parity:vue -- upload` 0 → 6，就是上面那 6 筆 `id` 屬性。Vue 把 `id` 宣告成 prop（`upload-item.types.ts:39`），所以它不會落到 DOM（pitfall F16）。這是被同一個量測問題遮住的既有差異。擁有者決定併進 PR 584 一起修，修完後 Vue 回到 0。
  - **同一個 PR 的元件修正（2026-12-28，擁有者核可併入）**：Vue 與 Angular 的 UploadItem 把 `id` 輸出到內層的 `.container`（React 把 `...rest` 展在那裡），UploadPictureCard 輸出到根節點。Angular 的 MznUploadItem 另外清掉 host 上的 `id`，所以靜態寫的 `<div mznUploadItem id="x">` 現在 `id` 落在內層容器而不是 host。歸零方式：**修正**，6 筆；upload 的報告 24 → 18，Vue 的 upload、upload-item、upload-picture-card、uploader 都是 0。單元測試：Vue 4 個、Angular 5 個，修正前失敗。
  - **實作方式**：`tools/parity/remote-image.ts` 的 `classifyRemoteImageRequest` 判斷要不要回佔位圖：瀏覽器以圖片類型載入的遠端請求照舊；`fetch`／XHR 的遠端請求只有路徑副檔名是圖片時才攔，並補上 CORS 標頭。`compare.ts` 記下發過這種請求的頁面，只對這些頁面多等一步（DOM 連續 150ms 沒有變動，上限 3 秒），其他 story 的快照時機不變。Angular 的 Playground story 補上 `<div>Loading...</div>`（React 只有 Playground 有這個佔位，Basic 與 Preloaded 載入中是空的）。
  - **沒涵蓋到的**：Preloaded Image From Url 兩邊都用 `setTimeout(500)` 模擬載入，不是 fetch，harness 無從得知要等；它目前兩邊都在「載入中」被拍，清單的 DOM 仍然沒被比到。列為後續提案（O-19 的範圍）。
- **階段**：階段 1 Harness 與規則
- **筆數**：7　**工作量**：M　**元件**：upload, tools/parity
- **Cluster**：`upload-2`（7）　**附錄**：`families/upload-cropper.md`
- **門檻**：可直接動工
- **依賴**：WP-16（JSON 原列：兩包都改 `packages/ng/upload/upload.stories.ts`。階段指派把本包放在階段 1、WP-16 放在階段 2，順序相反；這個相依只是避免同檔衝突，`work-packages.md` 定稿時要擇一調整）
- **適用決策**：D-26、P-04
- **做法**：React 與 Angular 的 Upload 預載 story 都用 `fetch` 取遠端圖片；React 在等待時渲染 `<div>Loading...</div>`，立刻滿足 harness 的等待條件，Angular 在載入完成前什麼都不渲染，所以兩邊被快照的狀態不同。`tools/parity/compare.ts` 的 `stubRemoteImage` 目前只攔 `resourceType` 為 image 的請求，擴充成也攔以 fetch 請求的遠端圖片網址，並在 `snapshotStory` 加一個等待步驟，等進行中的攔截請求結束後才快照。`packages/ng/upload/upload.stories.ts` 的預載 story 補上與 React 相同的 `<div>Loading...</div>` 佔位。React 的 story 不用動。Scrollbar 的次像素差不在本包（WP-78），本包不得加任何次像素容差。
- **使用端看得到的變化**：無。
- **風險與注意**：Playground、Basic、Preloaded 三個 story 的 Upload 清單 DOM 會第一次被真正比對，總數會上升，這些是真實差異，依 P-04 標為「解開遮蔽」，並指派給 Upload 家族的工作包（WP-22、WP-34、WP-48 或新增工作包，視浮出的內容而定）。少了等待步驟，被比對的狀態仍取決於時序。harness 是 Vue 目標共用的，Vue 的 Upload 報告也可能改變。
- **驗證**：`yarn parity:test` 新增 fetch 攔截的測試。連續跑三次 `yarn parity -- upload`：playground、basic、preloaded-image-from-url 三個 story 兩邊的快照每次都含有 `.mzn-upload-item` 或圖卡，三次的 diff 數相同。PR 附 `yarn parity:all --baseline` 與 `yarn parity:vue -- upload`，逐筆標記 new。

### WP-43　MznTooltip：維持 `tooltip` 前綴並記 8 列精確 deviation，新增 `tooltipAnchor`／`tooltipContainer`／`tooltipPlacementChange` 並各記一列

- **狀態**：已合併（PR 596，2026-12-30；WP-02、WP-04、WP-22、WP-40、WP-41、WP-43、WP-65、WP-68 共用）
- **結果（2026-12-30，baseline `db59951f`，689 筆）**：tooltip −19（歸零），全部靠 11 列**核可的 deviation**（D-23）。
  - **新增的三個成員**：`tooltipAnchor`、`tooltipContainer` 在提示開啟時改變也會跟著移動；`tooltipPlacementChange` 在每次開啟與翻轉時各發一次。
  - **一起修正**：提示開啟時元件被銷毀，floating-ui 的監聽沒有停掉。
- **階段**：階段 7 精確 deviation 列與收尾
- **筆數**：19　**工作量**：M　**元件**：tooltip, DEVIATIONS.md
- **Cluster**：`tooltip-1`（16）、`tooltip-2`（3）　**附錄**：`families/feedback.md`
- **門檻**：可直接動工（O-17 已回答：「Tooltip 文字晚到」不納入這次，見 D-35）
- **依賴**：WP-29（精確列要靠成員名稱比對才不會蓋住 tooltip 其他 input diff）
- **適用決策**：D-23、`decisions.md` 第五節「React 有 bundle 或 flat prop、Angular 缺少」（以加法補上同名 input）
- **做法**：`packages/ng/tooltip/tooltip.directive.ts` 的 8 個 input 名稱不改：`mznTooltip`、`tooltipArrow`、`tooltipDisableInteractive`、`tooltipDisablePortal`、`tooltipMouseLeaveDelay`、`tooltipOffset`、`tooltipOpen`、`tooltipPlacement`。在 `DEVIATIONS.md` 為這 8 個名稱各記一列精確列，寫明對應的 React 名稱（`title`、`arrow`、`disableInteractive`、`disablePortal`、`mouseLeaveDelay`、`offsetMainAxis`、`open`、`options`）與理由：React 的 Tooltip 是包在外面的元件，Angular 的是掛在觸發元素上的指令，無前綴的 `open`、`options` 會和同一個元素上其他元件的同名 input 互相綁定。新增 `tooltipAnchor`、`tooltipContainer` 兩個 input 與 `tooltipPlacementChange` output：有設 anchor 時以它當 floating-ui 的 reference，portal 時把 tooltip 掛進指定的 container，算出的 placement 改變時發出事件；這三個名稱也各記一列精確列。`tooltipMouseLeaveDelay` 的單位（D-16）與 `tooltipDisablePortal` 的預設值都不在本包，由 WP-82 處理。
- **使用端看得到的變化**：既有的 `tooltipX` 綁定名稱都不用改。新增三個選用的成員。
- **風險與注意**：`tooltipMouseLeaveDelay` 的單位變更（毫秒改秒，預設 100 改 0.1）由階段 4 的 WP-82 承接，本包不做。`tooltipDisablePortal` 的預設值（React 是 `true`、原地渲染，Angular 是 `false`、掛到 body）不在 D-16 的清單內，WP-82 把它列為要先問擁有者的新待確認事項，回答前本包不動這個預設值。每一列精確列要能同時蓋住「React 有的名稱缺少」與「Angular 帶前綴的名稱多出」這一對，寫法取決於 WP-29 定下的格式。套件內使用 tooltip 的 description、navigation、slider 因為名稱不變，不需要修改。
- **驗證**：directive 的單元測試：tooltip 對外部 anchor 定位、掛載在指定 container 內、flip 時發出 `tooltipPlacementChange`。重跑 `yarn parity -- tooltip --baseline`：19 筆由 11 列精確列抑制，之後若再多出任何 input／output 仍會被回報（可用暫時加一個假 input 的方式手動確認一次）。真實瀏覽器在 Angular Storybook 確認指定 anchor 與 container 時的定位與掛載位置，並重看 `description`、`navigation`、`slider` 三份報告沒有改變。

### WP-44　Picker 家族移除 Angular 自創的 input／output（DatePicker 3 個 flat、TimePanel `cellHeight`、MultipleDatePicker `cancelText`／`confirmText`／`active`；DateTimePicker 10 個 output 與 `mode` 待確認）

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：18　**工作量**：M　**元件**：date-picker, date-time-picker, time-panel, multiple-date-picker
- **Cluster**：`date-picker-4`（3）、`date-time-picker-1`（10）、`time-panel-1`（1）、`multiple-date-picker-4`（2）、`multiple-date-picker-5`（1）、`multiple-date-picker-6`（1）　**附錄**：`families/pickers.md`
- **門檻**：`date-picker-4`、`time-panel-1`、`multiple-date-picker-4`、`multiple-date-picker-5` 共 7 筆可直接動工；`date-time-picker-1` 動工前要問：O-03（DateTimePicker 左右輸入框各自的 10 個 output 要不要移除）；`multiple-date-picker-6` 動工前要問：O-02（有沒有專案用非 day 模式的多選）；子元件 MznDatePickerCalendar 上同樣的 3 個 flat input 動工前要問：O-13
- **依賴**：WP-32（同一批元件檔先移除舊名 output）
- **適用決策**：D-02（第 1、2 類直接移除；第 3 類等 O-02、O-03）、D-01、D-29
- **做法**：每個元件一個 commit，被待確認事項擋住的 cluster 單獨留下。`packages/ng/date-picker/date-picker.component.ts` 移除 `displayWeekDayLocale`、`quickSelect`、`renderAnnotations` 三個 flat input 與對應的 host attr、樣板綁定，story 改用 `[calendarProps]`（物件提到 class 欄位），和 React 的 story 寫法相同；Angular 的 `calendarProps` bundle 已經包含這三項。`packages/ng/time-panel/time-panel.component.ts` 移除 `cellHeight`，各 column 用自己的預設值（讀 CSS 變數 `--mzn-spacing-size-element-loose`），`time-panel.component.spec.ts` 裡綁 `[cellHeight]="32"` 的測試改寫。`packages/ng/multiple-date-picker/multiple-date-picker.component.ts` 移除 `cancelText`、`confirmText`（樣板改為 fallback 到字面值 `'Cancel'`／`'Ok'`，Custom Actions story 改用 `[actions]`）與從未被讀取的 `active`。DateTimePicker 的 10 個 output 與 MultipleDatePicker 的 `mode` 等 O-03、O-02 回答後再處理。
- **使用端看得到的變化**：`[quickSelect]`、`[renderAnnotations]`、`[displayWeekDayLocale]` 編譯失敗，改放進 `[calendarProps]` 物件。`[cellHeight]` 編譯失敗，自訂格高改用 CSS 變數。`cancelText`／`confirmText` 編譯失敗，改用 `[actions]` 的 `secondaryButtonProps.children`／`primaryButtonProps.children`。MultipleDatePicker 的 `[active]` 編譯失敗（它本來就沒有作用）。
- **風險與注意**：傳給 `[calendarProps]`、`[actions]` 的物件要提到 class 欄位或 signal，在樣板裡寫 inline 物件會讓 OnPush 元件每次變更偵測都拿到新參考。O-02 的答案若是移除 `mode`，非 day 模式的多選功能會消失；O-03 的答案若是移除，使用端拿不到左右輸入框各自的 focus／blur／輸入事件；兩者都不能先做。`cellHeight` 目前會傳給三個 column，實際決定格高與捲動位置（`time-panel.component.ts`、`time-panel-column.component.ts`），套件內只有 spec 設定它；它有實際作用，D-29 確認仍然移除；移除後使用端只能用 CSS 變數 `--mzn-spacing-size-element-loose` 調整格高（這是共用的 spacing token，覆寫會連帶影響面板內其他用到它的間距），要寫進 `breaking-changes.md`。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：`calendarProps.quickSelect`／`renderAnnotations`／`displayWeekDayLocale` 會傳到 calendar；TimePanel 在預設格高下作用中的單位仍會捲動到定位；MultipleDatePicker 的 `actions.*.children` 設定按鈕文字，預設為 Cancel／Ok。`yarn check`。重跑 `yarn parity -- date-picker --baseline`（Calendar Integration story 維持 0 diff）、`time-panel`、`multiple-date-picker`、`date-time-picker`、`time-picker`、`time-range-picker`。

### WP-45　AutoComplete：Search Text Control Ref story 對齊、方法改名為 `reset()`／`setSearchText()`、移除 `active`／`clearable`／`onRemoveCreated`，`onInsert` 記精確 deviation

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：15　**工作量**：M　**元件**：auto-complete, DEVIATIONS.md
- **Cluster**：`auto-complete-1`（11）、`auto-complete-5`（1）、`auto-complete-6`（1）、`auto-complete-7`（2）　**附錄**：`families/cascader-autocomplete.md`
- **門檻**：story 的 `<code>` 與文案、`active`、`clearable`、`onRemoveCreated` 可直接動工；方法改名動工前要問：O-24（新的 `reset()` 要不要和 React 一樣只重置搜尋狀態；現有的 `resetSearchText()` 會連已選值一起清掉並寫入 form control，D-01 只決定了改名）
- **依賴**：WP-35（同一個元件檔先完成 output 改名）；WP-29（`onInsert` 的精確列需要成員名稱比對）
- **適用決策**：D-01（方法改名）、D-02（第 1 類：`active`）、D-16（`clearable`）、D-07（第 4 組 `onInsert`；`onRemoveCreated` 以修正處理）
- **做法**：`packages/ng/autocomplete/autocomplete.stories.ts` 的 Search Text Control Ref story 把方法呼叫包進 `<code>` 並照抄 React 的文案，先消掉 9 筆。公開方法 `setSearchTextValue()`、`resetSearchText()` 改名為 `setSearchText()`、`reset()`，對齊 React `searchTextControlRef` 的 handle，舊名不保留，story 文字跟著改，其餘 5 筆 text diff 消失；`reset()` 的語意等待確認事項回答。移除沒有任何程式讀取的 `active` input。移除 `clearable` input 與兩個 computed 裡的 `!this.clearable()` 判斷，行為和 React 相同：非唯讀且有值或有保留的搜尋文字就顯示清除鈕；story、argTypes、mdx、JSDoc 範例裡的 `[clearable]` 一併拿掉。移除和 `(removeCreated)` output 完全重複的函式 input `onRemoveCreated`；`onInsert` 必須同步回傳新的選項陣列，output 做不到，保留並在 `DEVIATIONS.md` 記一列只蓋住這個名稱的精確列。
- **使用端看得到的變化**：`setSearchTextValue()`／`resetSearchText()` 的呼叫要改成 `setSearchText()`／`reset()`。`[active]`、`[clearable]`、`[onRemoveCreated]` 編譯失敗；`[onRemoveCreated]` 改用 `(removeCreated)`。所有原本沒設 `[clearable]="true"` 的 AutoComplete，只要有值就會多出清除按鈕。
- **風險與注意**：清除按鈕是現有畫面看得到的變化，release note 要寫。D-16 另外點名本元件的 `searchDebounceTime`（0 改 300），它不在本包，由 WP-82 處理（WP-82 排在本包之後改同一個元件檔）。`autocomplete.component.spec.ts` 有 3 處用到 `clearable`，隨 input 移除改寫。Slider 的函式 input `onPrefixIconClick`／`onSuffixIconClick` 是另一組精確列（D-07 第 7 組，WP-77），不要為 `onXxx` 函式 input 加通用的 harness 規則。屬破壞性變更，PR 準備合併時先確認 O-18。WP-80 會調整 AutoComplete 的 story export 順序（`CaseSensitivity` 的位置），與本包改同一個 `autocomplete.stories.ts`，兩包不要同時進行。
- **驗證**：單元測試：`reset()`、`setSearchText()` 的行為（依確認後的語意）；單選與多選模式在有值且不設任何 input 時有清除鈕，唯讀時沒有；`(removeCreated)` 仍在原本的時機發出；`onInsert` 的同步回傳值仍被使用。`yarn check`。重跑 `yarn parity -- auto-complete --baseline`（Search Text Control Ref 為 0，`__api__` 只剩被精確列抑制的 `onInsert`）。真實瀏覽器檢查一個有預設值的 story 出現清除鈕且可清除。

### WP-46　MznPopper API 對齊 React：`arrow`、`placementChange`、`options` bundle，移除 5 個 flat input

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 A 移除 deprecated 舊名）
- **筆數**：10　**工作量**：L　**元件**：popper, overflow-tooltip, breadcrumb, notification-center, date-picker, date-range-picker, time-picker, time-range-picker, multiple-date-picker
- **Cluster**：`popper-1`（4）、`popper-2`（6）　**附錄**：`families/overlay.md`
- **門檻**：`arrow` 與 `placementChange` 的改名可直接動工；`options` bundle 動工前要問：O-25（MznPopper 目前一律加上的 `flip()` 與 `hide()` middleware 要不要跟著 `disableFlip` 一起拿掉：React 的 Popper 自己不加任何 middleware，拿掉後內部 8 個元件與外部使用端都要自己傳入才能維持現有行為；D-02 只寫了移除 5 個 flat input）
- **依賴**：WP-13（MznPopper 先改用 transform 定位，本包才改寫同一個元件與它的使用處）。階段 3 的 WP-68 也改 `popper.component.ts`，依階段順序先合併。
- **適用決策**：D-01、D-02（第 2 類：Popper 5 個 flat）
- **做法**：`packages/ng/popper/popper.component.ts` 的 `arrowOptions` 改名為 `arrow`（接受 `null`），`packages/ng/overflow-tooltip/overflow-tooltip.component.ts` 與 `packages/ng/notification-center/notification-center.component.ts` 兩處 `[arrowOptions]` 綁定一併改。`positionUpdated` 改名為 `placementChange`，並改成只在解析後的 placement 改變時發出（目前是每次 computePosition 之後都發）；套件內沒有任何地方綁 `(positionUpdated)`。新增鏡像 React 的 `options` input（`placement`、`strategy`、`middleware`），移除 `placement`、`strategy`、`middleware`、`offsetOptions`、`disableFlip` 五個 flat input。套件內 8 個使用 `mznPopper` 的元件共 18 處 flat 綁定（`placement` 8、`offsetOptions` 7、`disableFlip` 2、`middleware` 1）改成傳 `[options]`，物件提到 class 欄位，各自補回 offset 與需要的 middleware。內建 `flip()`／`hide()` 的去留等待確認事項回答。
- **使用端看得到的變化**：`[arrowOptions]` 改成 `[arrow]`；`(positionUpdated)` 改成 `(placementChange)`，觸發頻率變低。`mznPopper` 上的 `[placement]`、`[strategy]`、`[middleware]`、`[offsetOptions]`、`[disableFlip]` 編譯失敗，要搬進 `[options]` 物件；offset 要自己以 middleware 傳入。
- **風險與注意**：8 個內部元件的浮層位置都靠這 18 處綁定，任何一處漏補 offset 或 flip，位置就會跑掉，而報告只比對關閉狀態，看不出來，必須逐一在瀏覽器開啟確認。Dropdown（Select 經由它）走 CDK overlay，Tooltip 在 `tooltip.directive.ts` 直接呼叫 `@floating-ui/dom`，都不經過 MznPopper，不受影響。`breadcrumb-overflow-menu.component.ts` 與 `notification-center.component.ts` 的 `placement` 是靜態屬性寫法（`placement="bottom-start"`、`placement="bottom"`），搜尋 `[placement]` 找不到，要另外找。`options` 物件若寫成樣板內的 inline 物件，OnPush 下每次變更偵測都會重算位置。MznPopper 的 `disablePortal` 預設值是 O-14 的題目，不在本包；若擁有者回答要改，應排進同一批 rc。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：`arrow` 會渲染箭頭、傳 `null` 不渲染；`placementChange` 只在 placement 改變時發出一次；`options.placement`／`middleware` 會被套用。動到共用內部元件，PR 附 `yarn parity:all --baseline`，並逐份看 `popper`、`overflow-tooltip`、`breadcrumb`、`notification-center`、`date-picker`、`date-range-picker`、`time-picker`、`time-range-picker`、`multiple-date-picker`。真實瀏覽器把這 8 個元件的浮層各開啟一次，和修改前比對位置、offset 與貼近視窗邊緣時的翻轉，結果記進 `beyond-the-report.md` 的開啟狀態檢查表。

### WP-47　PageFooter：`actions` 與 `dropdownProps` bundle input、空的 ButtonGroup、`hostClass` 改名為 `className`

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：9　**工作量**：M　**元件**：page-footer
- **Cluster**：`page-footer-1`（5）、`page-footer-2`（2）、`page-footer-3`（1）、`page-footer-5`（1）　**附錄**：`families/page-chrome.md`
- **門檻**：可直接動工
- **依賴**：WP-14（共用的按鈕設定型別在該包建立，本包沿用；型別是 D-59 的 `ButtonProps`，本包的 `actions` 直接使用）。WP-67、WP-82 排在本包之後。
- **適用決策**：D-10、D-14（版面與 DOM 類：PageFooter 多一個空 ButtonGroup）、D-02（第 2 類：`hostClass` 改為 `className`）、D-01、P-04
- **做法**：`packages/ng/page-footer/page-footer.component.ts` 新增 `actions` input（`{ primaryButton, secondaryButton? }`），型別沿用 WP-14 的共用按鈕設定型別（比照 `packages/ng/empty/typings.ts` 的 `EmptyActionConfig`），由元件自己在內部的 `mznButtonGroup` 以 size main 與 React 的預設 variant 渲染；`<ng-content select="[actions]" />` 投影保留為備援，兩者都有時 input 優先。沒有 `actions` input 也沒有投影內容時，元件自己渲染一個空的 `<div mznButtonGroup>`，和 React 永遠渲染 ButtonGroup 相同；Basic story 改成單純的 `<footer mznPageFooter></footer>`。新增 `dropdownProps` bundle input（選項、placement 預設 `'top'`、選取與關閉的 callback），`type="overflow"` 時把觸發鈕包進 `mznDropdown` 並在內部維護開關狀態，圖示補上 `[size]="16"`；沒傳 `dropdownProps` 就不畫那顆按鈕，Overflow Type story 改為傳入 `dropdownProps`。`hostClass` input 改名為 `className`，host attr、story argType、mdx、spec 同步。
- **使用端看得到的變化**：`hostClass` 編譯失敗，改成 `className`。`type="overflow"` 但沒傳 `dropdownProps` 的畫面，那顆原本按了沒有反應的圖示按鈕會消失；傳了之後才有可用的選單。完全沒有 actions 的 footer 多出一個 0×0 的空 button group 與一個 flex gap，靠右的警告訊息會往左移一個間距。`actions` input 是新增，既有的 `[actions]` 投影寫法繼續可用。
- **風險與注意**：Overflow Type 目前的 tag diff 會中止往下比對，修好後觸發鈕的 `aria-*` 與圖示尺寸第一次被比對，數字可能先升後降。Angular 的按鈕設定型別只是 React `ButtonProps` 的子集，JSDoc 要寫明省略了哪些欄位。元件 JSDoc 現有的範例投影的是沒有 `mznButtonGroup` 的 `<div actions>`，要一起改正。`supportingActionType` 的預設值在 Angular 是 `'button'`、React 沒有預設值，D-16 決定改成 React 的預設；它沒有 diff，不在本包，由 WP-82 處理（WP-82 排在本包之後改同一個元件檔）。`dropdownProps` 在 React 是 `Partial<DropdownProps>`，Angular 的 bundle 型別收哪些欄位，待實作時確認，並在 JSDoc 寫明省略了哪些。兩種寫法（input 與投影）都要有測試與文件。屬破壞性變更，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：沒有 actions 時恰好渲染一個空的 `.mzn-button-group`；有投影 `[actions]` 時不會渲染第二個 group；`actions` input 依序渲染 secondary 再 primary、input 優先於投影、按鈕的 click 會觸發設定裡的 callback；overflow 類型渲染 `mzn-dropdown` 外層、觸發鈕帶 `aria-haspopup`、選取選項會呼叫 callback、沒傳 `dropdownProps` 時什麼都不渲染；host 上的 `className` 與 `mzn-page-footer` 並存。真實瀏覽器確認 overflow 選單往上開啟且能關閉。重跑 `yarn parity -- page-footer --baseline`，依 P-04 標記 Overflow Type 新浮出的 diff。

### WP-48　Upload：minor 尺寸的非圖片檔不渲染圖卡、移除 Uploader 的 `fillWidth`；UploadItem 的 `fileName`／`thumbnailUrl` 待確認

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：6　**工作量**：S　**元件**：upload-item, upload-picture-card, uploader, upload
- **Cluster**：`upload-item-3`（2）、`upload-picture-card-2`（3）、`uploader-1`（1）　**附錄**：`families/upload-cropper.md`
- **門檻**：`upload-picture-card-2` 與 `uploader-1` 共 4 筆可直接動工；`upload-item-3` 動工前要問：O-04（UploadItem 的 `fileName`／`thumbnailUrl`，連同 `UploadFile.name`／`thumbnailUrl`，要不要移除）
- **依賴**：WP-34（同一批 Upload 檔案先完成 output 改寫，使用端一次遷移）
- **適用決策**：D-14（版面與 DOM 類：非圖片的 minor 圖卡不渲染）、D-02（第 2 類：Uploader `fillWidth`；第 3 類等 O-04）
- **做法**：`packages/ng/upload/upload-picture-card.component.ts` 新增一個 computed 判斷「不是圖片且 `size` 為 `minor`」：成立時不渲染樣板，host 的 class、role、aria-disabled、tabindex 都綁成 `null`，並 `console.warn` 一次，和 React 回傳 `null` 並警告的行為相同。`packages/ng/upload/uploader.component.ts` 移除 `fillWidth` input，改成只要 `type() !== 'button'` 且是 dropzone 就加上 `mzn-uploader--fill-width`；`packages/ng/upload/upload.component.ts` 裡兩處 `[fillWidth]` 綁定與 `mainUploaderFillWidth` 拿掉，MznUpload 的結果不變。UploadItem 的 `fileName`、`thumbnailUrl` 等 O-04 回答後再處理，`UploadFile.name` 與 `UploadFile.thumbnailUrl` 的去留要在同一個答案裡定案。
- **使用端看得到的變化**：以 `size="minor"` 顯示的非圖片檔不再出現一張帶 zoom 圖示的 42px 空圖卡。`[fillWidth]` 編譯失敗；沒設它的獨立 dropzone Uploader 變成滿寬，和 React 相同。
- **風險與注意**：`tabindex` 是會被比對的屬性，host 必須連同 class、role、aria-disabled 一起清掉，Angular 那個空的 `<li>` 才會和 React 一樣被 harness 當成空骨架丟掉。兩邊的 Uploader story 都沒有 dropzone story，`fillWidth` 的 DOM 差異報告看不到，只能靠單元測試。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：pdf 檔在 `size="minor"` 時 host 沒有 class、沒有子節點，並有一次 warning；dropzone 的 Uploader 不需任何 input 就帶 `mzn-uploader--fill-width`，`type="button"` 時不帶。重跑 `yarn parity -- upload-picture-card --baseline`（Non Image Files 的 3 筆消失）、`uploader`、`upload`、`upload-item`。

### WP-49　Table：移除 `emptyText` 與 selection／expansion／sort 的簡寫 API

- **狀態**：已合併（PR 599，2026-12-31；WP-49、WP-55、WP-66 共用）
- **結果（2026-12-31，baseline `b5ebae8d`，369 筆）**：table −5，都是**修正**。`emptyProps` 補上 `actions`、`pictogram`。移除簡寫時一併修正：`expandable.expandedRowKeys` 有傳就完全由外部控制，和 React 相同。
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：5　**工作量**：M　**元件**：table
- **Cluster**：`table-10`（1）、`table-11`（4）　**附錄**：`families/table.md`
- **門檻**：可直接動工
- **依賴**：WP-12（Table 不需決策的修正先合併，同一個 `table.component.ts`）
- **適用決策**：D-02（第 2 類：Table `emptyText` 與 `selectedRowKeys`／`sortChange` 等簡寫）、D-01
- **做法**：`packages/ng/table/table.component.ts` 移除 `emptyText` input 與它的 host attr；沒有資料列時一律渲染 `<div mznEmpty>`，`size` 預設跟著 table 的 size（目前預設是 `'main'`），並展開 `emptyProps` 的欄位，和 React 的 `TableBody` 相同。移除 `selectedRowKeys` input、`selectedRowKeysChange`、`expandedRowKeysChange`、`sortChange` 三個 output、`rowSelection`／`expandable` 接受 `true` 的布林形式，以及元件內部替簡寫保留的 selection 狀態；只留下和 React 相同的 bundle callback（`rowSelection.onChange`、`expandable.onExpandedRowsChange`、`column.onSort`）。`table.component.spec.ts` 的測試宿主目前綁了 `[emptyText]`、`[selectedRowKeys]` 與三個簡寫 output，改寫成走 bundle；`table.mdx` 與 story 的樣板都沒有使用這些簡寫，元件 JSDoc 裡提到布林形式與簡寫的說明一併更新。
- **使用端看得到的變化**：`[emptyText]`、`[selectedRowKeys]`、`(selectedRowKeysChange)`、`(expandedRowKeysChange)`、`(sortChange)`、`[rowSelection]="true"`、`[expandable]="true"` 編譯失敗，處理函式要搬進 `rowSelection`／`expandable` 物件與 `column.onSort`。沒有設 `emptyProps` 的空表格從顯示文字 `No data` 改成顯示 Empty 元件。
- **風險與注意**：傳給 `[rowSelection]`、`[expandable]` 的物件要提到 class 欄位或 signal。Empty State story 之後比對的是 Empty 元件的 DOM，可能帶出新的 diff。Table 其他待確認的行為（O-06、O-07）屬於 WP-55、WP-66，不擋本包。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：沒有 `emptyProps` 的空表格以 table 的 size 渲染 `mznEmpty`；selection、expansion、sorting 只透過 bundle callback 運作。`yarn check`（story 與 spec 的型別檢查）。重跑 `yarn parity -- table --baseline`（`__api__` 的 5 筆消失，Empty State story 的結果逐筆看）。

### WP-50　Dropdown：`extraClass` 改名為 `className`、移除 `hovered`、MznDropdownItem 不再把 `customWidth` 寫到清單

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 A 移除 deprecated 舊名）
- **筆數**：3　**工作量**：M　**元件**：dropdown-item, dropdown-item-card, dropdown
- **Cluster**：`dropdown-item-5`（1）、`dropdown-item-card-4`（1）、`dropdown-item-card-5`（1）　**附錄**：`families/dropdown.md`
- **門檻**：`dropdown-item-card-4`、`dropdown-item-card-5` 可直接動工；`dropdown-item-5` 動工前要問：O-26（照 React 修正後，公開的 MznDropdown 在 `inputPosition="inside"` 時 `customWidth` 不再讓清單變窄，`decisions.md` 的 D-02 後果清單沒有列出這個畫面變化）；先量測：在真實瀏覽器量 popper 模式下設了 `customWidth` 時，開啟的清單在修改前後的寬度
- **依賴**：WP-10（MznDropdownItem 等內部元件的 API 先收斂，同一批檔案）；WP-30（JSON 原列。D-04 決定 MznDropdownItemCard 維持 `clicked` 之後，WP-30 不再改 `dropdown-item-card.component.ts`，兩包只剩 `dropdown-item.component.ts` 可能同檔；本包在批 A、WP-30 在批 B，這個相依只需要「不要同時進行」，`work-packages.md` 定稿時要調整）
- **適用決策**：D-01（`hovered`）、D-02（第 2 類：`extraClass` 改為 `className`；`customWidth` 沒有被 D-02 點名，是依決策題的 cluster 對應表歸入）、`decisions.md` 第五節「未對外匯出的內部元件」（MznDropdownItem 直接對齊）
- **做法**：公開元件 MznDropdownItemCard（`packages/ng/dropdown/dropdown-item-card.component.ts`）的 `extraClass` input 改名為 `className`，套件內唯一的綁定在 `dropdown-item.component.ts`，一併改。刪除已標 deprecated 的 `hovered` output 與它的 `emit`，`dropdown-item.component.ts` 的三處 `(hovered)` 改綁 `(mouseEnter)`；`dropdown-parts.spec.ts` 的測試宿主同時綁了 `(hovered)` 與 `(mouseEnter)`，拿掉 `(hovered)`，斷言兩個名稱一起發出的測試（`emits mouseEnter with hovered`）改成只斷言 `mouseEnter`。內部元件 MznDropdownItem 移除 `customWidth` input 與 `<ul>` 上的 inline 寬度；popper 模式下改由 `packages/ng/dropdown/dropdown.component.ts` 讓外層填滿浮層，清單靠 core 的 `width: 100%` 維持浮層寬度，和 React 只把 `customWidth` 套在浮動元素上的做法相同。`dropdown.component.spec.ts` 目前有一個測試斷言設了 `customWidth` 時外層寬度是空字串，要改寫而不是擴充。
- **使用端看得到的變化**：MznDropdownItemCard 上的 `[extraClass]` 改成 `[className]`，`(hovered)` 改成 `(mouseEnter)`，沒改會編譯失敗。popper 模式（預設，包含 MznInput 的 select 變體）預期外觀不變。`inputPosition="inside"` 加 `customWidth` 的清單會變回滿寬（待確認事項回答後才做）。
- **風險與注意**：`dropdown-item-5` 的信心為 medium。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：`className` 落在 `<li>` 上；`(mouseEnter)` 在滑入時發出；popper 模式設了 `customWidth` 時外層與清單的寬度。`yarn check`。真實瀏覽器在 Angular Storybook 開啟 MznDropdown 與 MznInput 的 select 變體（`dropdownWidth` 120），修改前後清單寬度相同。重跑 `yarn parity -- dropdown --baseline`、`dropdown-item`、`dropdown-item-card`、`select-button`、`input`、`select`。

### WP-51　移除 BaseCard 的 `active`、ButtonGroup 的 `role` input；FloatingButton 新增 `component` input

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：3　**工作量**：M　**元件**：base-card, button-group, floating-button
- **Cluster**：`base-card-2`（1）、`button-group-1`（1）、`floating-button-1`（1）　**附錄**：`families/cards-controls.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-02（第 1 類：BaseCard `active`；第 2 類：ButtonGroup `role`）、D-08（FloatingButton 不進白名單，新增真正的 `component` input）
- **做法**：三題各一個 commit。`packages/ng/card/base-card.component.ts` 移除 `active` input、host 的 `[attr.active]` 與 `mzn-base-card--active` class；這個 class 在 `packages/core/src/card` 沒有任何樣式，畫面不會變。`packages/ng/button/button-group.component.ts` 移除 `role` input：host 沒有 role 時在 constructor 設 `role="group"`（做法比照 `packages/ng/checkbox/checkbox-group.component.ts`），aria-orientation 改由讀取 host 目前 role 屬性的 host binding 計算，靜態的 `role="toolbar"` 與 `[attr.role]` 都能運作；`button-group.component.spec.ts` 裡綁 `[role]` 的測試改寫。`packages/ng/floating-button/floating-button.component.ts` 新增 `component = input<'button' | 'a'>('button')`，樣板的內層元素在 `<button mznButton>` 與 `<a mznButton>` 之間切換，host 上靜態的 `href`／`target`／`rel` 轉給內層的 `<a>`；Vue 的 `packages/vue/floating-button/floating-button.vue` 已經是這個做法。
- **使用端看得到的變化**：`mznBaseCard` 上的 `[active]` 編譯失敗，刪掉即可，畫面不變。ButtonGroup 的 `[role]="expr"` 編譯失敗，改成 `[attr.role]="expr"`；靜態的 `role="..."` 照常可用，DOM 不變。FloatingButton 多一個選用的 `component` input，既有用法不變。
- **風險與注意**：FloatingButton 的 `component` 只支援 `'button'` 與 `'a'`，不支援傳入元件建構子，JSDoc 要寫明。ButtonGroup 的 host binding 改讀 host 上的 role 屬性之後，使用端的 `[attr.role]` 變動時 aria-orientation 會不會在同一輪變更偵測跟上，待實作時以測試確認。host 上的 `href`／`target`／`rel` 轉給內層之後是否留在 host、動態的 `[attr.href]` 是否支援，待實作時確認並寫進 JSDoc。WP-28 的白名單不得包含 floating-button，否則這筆 diff 會被藏起來而不是被修掉。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：ButtonGroup 預設 `role="group"`，靜態 `role="toolbar"` 與會變動的 `[attr.role]` 都算出正確的 aria-orientation；FloatingButton 的 `component="a"` 渲染 `<a>` 並帶上 host 的 `href`，預設仍是 `<button>`，disabled、loading、icon 的轉傳不變。`yarn check`。重跑 `yarn parity -- base-card --baseline`、`button-group`、`floating-button`，以及 `yarn parity:vue -- floating-button` 確認 Vue 不受影響。

### WP-52　Navigation：移除沒有作用的 `collapsedPlacement`；資料驅動的 `items` 待確認

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：2　**工作量**：M　**元件**：navigation
- **Cluster**：`navigation-4`（1）、`navigation-5`（1）　**附錄**：`families/layout-navigation.md`
- **門檻**：`navigation-4` 可直接動工；`navigation-5` 動工前要問：O-01（Navigation 的資料驅動 `items` input 要不要移除，移除後使用端要改寫成投影的 option）
- **依賴**：無。階段 2 的 WP-18 改同一個家族的檔案，依階段順序先合併。
- **適用決策**：D-02（第 1 類：`collapsedPlacement`；第 3 類等 O-01）、D-01
- **做法**：`packages/ng/navigation/navigation.component.ts` 的 `collapsedPlacement` 只有宣告，樣板、`MZN_NAVIGATION_ACTIVATED` provider、子元件都沒有讀它（真正有作用的那個在 MznNavigationUserMenu）；移除這個 input、它的 `[attr.collapsedPlacement]` host 那一行，以及 `navigation.stories.ts` Basic story 的 argTypes 項目。`items` 等 O-01 回答：若決定移除，要刪除 `items`、三個設定型別、`isCategoryConfig`、樣板裡約 80 行的三層 `@for` 分支、argTypes 項目，以及 `navigation.component.spec.ts`、`navigation-anchor.spec.ts` 裡走 `items` 的測試，只留下 `<ng-content />`。
- **使用端看得到的變化**：`<nav mznNavigation>` 上的 `[collapsedPlacement]` 編譯失敗，刪掉即可，執行期行為不變。`items` 的變化視 O-01 的答案：移除的話，所有 `[items]` 的使用端要把選單改寫成投影的 `<li mznNavigationOption>`／`<li mznNavigationOptionCategory>`；設定型別從未從 `@mezzanine-ui/ng/navigation` 匯出，不會有型別 import 壞掉。
- **風險與注意**：屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：`yarn check`。navigation 既有的 spec 通過（`items` 的測試依 O-01 的答案刪除或保留）。重跑 `yarn parity -- navigation --baseline`、`layout`。

### WP-53　ContentHeader：以 `backClick.observed` 決定是否渲染返回鈕，移除 `showBackButton`

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：1　**工作量**：S　**元件**：content-header
- **Cluster**：`content-header-5`（1）　**附錄**：`families/content-header.md`
- **門檻**：可直接動工
- **依賴**：WP-03（改同一段返回鈕樣板，先合併）。階段 2 的 WP-17 也改這個元件，依階段順序先合併；WP-67 與 WP-71 之後才動同一段。
- **適用決策**：D-05
- **做法**：`packages/ng/content-header/content-header.component.ts` 的 `backClick` 從 signal 的 `output()` 改宣告為 `@Output() EventEmitter<void>`，樣板的 `@if (showBackButton())` 改成 `@if (backClick.observed)`，寫法比照 `packages/ng/description/description-content.component.ts`。移除 `showBackButton` input 與它的 host attr。`content-header.stories.ts` 與 `content-header.component.spec.ts` 裡的 `[showBackButton]` 拿掉。元件自己的 JSDoc 已經寫著綁了 `(backClick)` 就會出現返回鈕，修改後行為與文件一致。
- **使用端看得到的變化**：`[showBackButton]` 編譯失敗，刪掉即可。只綁了 `(backClick)`、沒設 `showBackButton` 的 header 會開始顯示返回鈕。執行期要切換返回鈕只能用 `@if` 分支寫兩個 header。`backClick` 的型別從 `OutputEmitterRef` 變成 `EventEmitter`，樣板不受影響。
- **風險與注意**：size 為 sub 時不渲染返回鈕的既有規則要保住。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。
- **驗證**：單元測試：綁了 `(backClick)` 才渲染返回鈕，沒綁不渲染；點擊只發出一次；size sub 不渲染。重跑 `yarn parity -- content-header --baseline`（`input.showBackButton` 消失，Main Size 的返回鈕不變）、`page-header`、`section`。

### WP-54　MznInput：修掉被粗粒度 deviation 列蓋住的 18 個 input 差異，deviation 只留 `aria-*`

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：0　**工作量**：L　**元件**：input, tools/parity, DEVIATIONS.md
- **Cluster**：`input-8`（0）　**附錄**：`families/filter-form-input.md`
- **門檻**：`inputId`／`inputName`／`selectOptions` 改名與補上 `forceShowClearable`、`hideSuffixWhenClearable`、`selectedValue`、`warning` 可直接動工；`prefixIcon`／`prefixText`／`suffixText` 與 `inputProps` 動工前要問：O-27（這三個 input 是 React `prefix`／`suffix` 的替代品，MznInput 的樣板沒有投影插槽，直接移除會失去功能；要改成投影、保留並記精確 deviation、還是別的做法，D-02 與 D-06 都沒有點名。React 的 `inputProps` 是任意原生屬性的 bundle，Angular 要用什麼形式對應也一併確認）
- **依賴**：WP-29（成員名稱比對與 extractor 讀 alias 完成後，這 18 筆才會出現在報告上，`aria-*` 的列也才能只蓋住自己）；WP-36（Input 的 output 改名排在同一批破壞性 rc，使用端一次遷移）
- **適用決策**：D-06、D-01、`decisions.md` 第五節「以加法補上同名 input」
- **做法**：`DEVIATIONS.md` 的 `input | **api** | input` 列原本只為三個 `aria-*` alias 而寫，卻蓋住 MznInput 全部 input 類 diff；WP-29 之後這一列只蓋住 `aria-label`、`aria-labelledby`、`aria-describedby`，其餘 18 筆浮出，本包逐項修掉。`packages/ng/input/input.component.ts` 的 `inputId`、`inputName`、`selectOptions` 改回 React 的名稱 `id`、`name`、`options`，並比照 `value` 既有的做法清掉 host 上的同名屬性。補上 React 有而 Angular 缺少的 `forceShowClearable`、`hideSuffixWhenClearable`、`selectedValue`、`warning`；`inputProps` 的形式等待確認事項回答後再補。`value`（欄位名 `externalValue`）與 `readonly`（欄位名 `readonlyState`）兩組只是 extractor 讀欄位名稱造成的假差異，WP-29 改讀 alias 之後自動消失，本包只需確認。`prefixIcon`、`prefixText`、`suffixText` 等待確認事項回答。
- **使用端看得到的變化**：`[inputId]`、`[inputName]`、`[selectOptions]` 編譯失敗，改成 `[id]`、`[name]`、`[options]`；寫在 `<div mznInput>` 上的靜態 `id`／`name` 之後會被 input 接走、轉到內層的 `<input>`，不再留在 host。新增的 5 個 input 是純新增。
- **風險與注意**：報告上是 0 筆，但屬於真實落差；不做的話 parity 歸零後 MznInput 仍有 18 個未對齊的 input。套件內綁 `[inputId]`／`[inputName]`／`[selectOptions]` 的只有 `packages/ng/input/input.stories.ts` 與 `input.component.spec.ts`，`yarn check` 會標出來；另一個影響面是套件內現有寫在 `<div mznInput>` 上的靜態 `id`／`name`，改名後會被 input 接走，這些不會編譯失敗，要用搜尋找齊。`id` 被 input 接走後，host 是否還需要保留 id 給 label 關聯，待實作時確認。屬破壞性變更：條目要進 `breaking-changes.md`，PR 準備合併時先確認 O-18。MznInput 的 `readonly`（`input.component.ts:531`，alias `readonly`）與 React 的 `readOnly` 只差大小寫，是否改名與 Textarea 一起依 O-37 決定。2026-12-23 以 extractor 靜態列出時，Input 被粗粒度列遮住的名稱是 21 個，triage 記的是 18 個，差的 3 個沒有追查；WP-29 合併後以實際報告為準。
- **驗證**：每個新增的 input 各有單元測試（`warning` 的外框狀態、`selectedValue` 對應的選項、`forceShowClearable`／`hideSuffixWhenClearable` 的清除鈕與後綴顯示；`inputProps` 依確認後的形式）；`id`、`name` 落在內層 `<input>` 而不是 host。`yarn check`。重跑 `yarn parity -- input --baseline`：`__api__` 的 input 類 diff 只剩被精確列抑制的三個 `aria-*`（以及待確認的三個前後綴 input），並重跑 `filter-area`、`form`、`pagination`、`radio`、`slider`、`navigation` 確認使用 `mznInput` 的元件沒有回歸。

### WP-55　Table：拖曳改為只有把手圖示可拖，並支援鍵盤重排

- **狀態**：已合併（PR 599，2026-12-31；WP-49、WP-55、WP-66 共用）
- **結果（2026-12-31，baseline `b5ebae8d`，369 筆）**：table −81，都是**修正**。把手範圍依 D-61 改成三個框架都用整格，由 core 的 CSS 做，DOM 不變。鍵盤重排是 `packages/ng/table/table-keyboard-drag.ts`。做的時候找到 React 與 Vue 的缺陷，一併修正（D-65）。
- **階段**：階段 5 功能補齊
- **筆數**：81　**工作量**：L　**元件**：table
- **Cluster**：`table-1`（81）　**附錄**：`families/table.md`
- **門檻**：動工前要問：O-06（鍵盤排序的做法與把手範圍：拖曳是否改成只有圖示可拖、每列多一個 tab stop 是否接受、操作鍵與朗讀文字）
- **依賴**：WP-12（Table 不需決策的修正先落地，後續 table 工作包在乾淨的基準上進行）
- **適用決策**：D-14（行為類，逐項問）、P-03、P-04
- **做法**：O-06 回答後才動工。附錄建議的做法是把 `packages/ng/table/table.component.ts` 的 `cdkDragHandle` 從整個 `td` 移到把手的 `span`，`span` 加上 `role="button"`、`tabindex="0"`，以及指向一個視覺隱藏說明元素的 `aria-describedby`。CDK drag-drop 沒有鍵盤拖曳，所以要自己實作：Space 拿起與放下、ArrowUp／ArrowDown 移動、Escape 取消，加上 live region 的朗讀；放下時走和滑鼠拖放相同的路徑（`onDrop` → `draggable.onDragEnd`）。Vue 已經有手寫的實作可以移植（`packages/vue/table/use-table-drag-and-drop.ts`）。不可以只補三個屬性而不做功能：把手會自稱是可聚焦的按鈕，鍵盤卻沒有作用。
- **使用端看得到的變化**：每一個可拖曳的列多一個可聚焦的把手（多一個 tab stop）；列可以用鍵盤重新排序；滑鼠拖曳只能從把手圖示開始，不再是整個 40px 的儲存格。沒有 API 變更。
- **風險與注意**：鍵盤操作與朗讀是專案自己要維護的程式。視覺隱藏的說明元素放在哪裡會不會被報成新的 DOM diff，待實作時確認（React 由 `@hello-pangea/dnd` 產生這個元素）。WP-69 的虛擬捲動在 virtualized 時不渲染拖曳包裝，兩包動到同一段樣板。
- **驗證**：`yarn parity -- table --baseline`，Draggable Rows、Draggable Rows With Refetch、Combined 各少 27 筆，新增的每一筆依 P-04 標記。單元測試：Space／Arrow／Escape 的重排結果、鍵盤放下時 `onDragEnd` 的 payload 與滑鼠拖放相同、Escape 還原順序、拖曳停用時把手不可聚焦。真實瀏覽器：鍵盤完整操作一次並搭配螢幕閱讀器，確認滑鼠從圖示拖曳仍可用、從儲存格其他位置拖不動。

### WP-56　Modal：新增與 React 同名的 header／footer input 與 `cancel`／`confirm`，ModalFooter 的 output 改成 React 名稱

- **狀態**：未開始
- **階段**：階段 5 功能補齊
- **筆數**：28　**工作量**：L　**元件**：modal
- **Cluster**：`modal-1`（28）　**附錄**：`families/overlay.md`
- **門檻**：動工前要問：O-44（「有沒有設定 header／footer input」用什麼規則判斷）；MznModalFooter 補上缺少的 input 與 6 個 output 改名不取決於這一題，可先做；O-18（合併時：output 改名屬破壞性）
- **依賴**：WP-27（4 個函式型別的 `xxxOnYyy` prop 先由 harness 規則對應成 output）；WP-14（Modal、PageFooter、ContentHeader 共用的按鈕設定型別在那一包定名；型別是 D-59 的 `ButtonProps`，本包的 `...ButtonProps` 直接使用）；WP-62（卸載判斷先移進 `modal.component.ts`，避免同檔重工）
- **適用決策**：D-10、D-08、D-01、D-16、P-03
- **做法**：在 `packages/ng/modal/modal.component.ts` 新增 React `ModalProps` 併入的 26 個 header／footer 成員與 `cancel`／`confirm` output，名稱與 React 相同；其中 `auxiliaryContentOnChange`、`auxiliaryContentOnClick`、`passwordCheckedOnChange`、`passwordOnClick` 依 D-08 宣告為 output `auxiliaryContentChange`、`auxiliaryContentClick`、`passwordCheckedChange`、`passwordClick`。`showModalHeader`／`showModalFooter` 為真而且有設定這些 input 時，由 MznModal 自己渲染 MznModalHeader／MznModalFooter；投影的 `[mznModalHeader]`／`[mznModalFooter]` 保留為備援，兩者都有時 input 優先（D-10）。「有沒有設定」要用哪些 input 判斷（例如 header 以 `title` 是否有值、footer 以 `confirmText` 是否有值），D-10 沒有寫，屬 O-44；定下後寫進 JSDoc 並加測試。MznModalFooter 補上缺少的 `cancelButtonProps`、`confirmButtonProps`、`auxiliaryContentButtonProps`、`passwordButtonProps`、`loading`，並把 6 個 output 改成 React 名稱：`cancelled`→`cancel`、`confirmed`→`confirm`、`auxiliaryContentChanged`→`auxiliaryContentChange`、`auxiliaryContentClicked`→`auxiliaryContentClick`、`passwordClicked`→`passwordClick`、`passwordCheckedChanged`→`passwordCheckedChange`。MznModal 新增的 `cancelText`／`confirmText` 不設預設值；MznModalFooter 現有的 `'取消'`／`'確認'` 預設值由 WP-82 移除。
- **使用端看得到的變化**：MznModal 多出與 React 同名的選填 input 與 output，既有的投影寫法照常可用。綁了 MznModalFooter 舊 output 名稱（`(cancelled)`、`(confirmed)`、`(auxiliaryContentChanged)`、`(auxiliaryContentClicked)`、`(passwordClicked)`、`(passwordCheckedChanged)`）的樣板會編譯失敗，要改成新名稱；這 6 組要登記到 `breaking-changes.md`。
- **風險與注意**：兩種組裝方式並存，都要測試與文件。名為 `cancel` 的 output 可能收到 dialog 內 `<input type="file">` 冒泡上來的原生 `cancel` 事件，待實作時以單元測試確認，會重複觸發就比照 Tabs 擋下。MznModalFooter 的 `confirmButtonVariant`（React 沒有）屬於 O-13 的範圍，這包不動；MznModalHeader 目前的 6 個 input（`title`、`showStatusTypeIcon`、`statusTypeIconLayout`、`supportingText`、`supportingTextAlign`、`titleAlign`）都已經是 React 名稱。MznModalFooter 的 6 個 output 改名是破壞性變更，卻排在階段 5，PR 準備合併時先確認 O-18（併入哪一批 rc）。所有 Modal story 快照時都是關閉的，報告歸零不代表開啟後的 DOM 對齊。React 的 Modal 自己把 children 包在 `.mzn-modal__body-container`，Angular 要呼叫端加 `mznModalBodyContainer`，這個差異報告看不到，記到 `beyond-the-report.md`。
- **驗證**：`yarn parity -- modal --baseline`，`__api__` 少 28 筆。單元測試：flat input 會渲染 header 與 footer；input 與投影並存時以 input 為準；只有投影時行為不變；`cancel`／`confirm` 與 4 個改由 output 表達的事件各觸發一次；按一次按鈕處理函式不會跑兩次。真實瀏覽器：在 React 與 Angular 各開一個以 flat 成員組成的 modal，手動比對 dialog DOM，結果填進 WP-83 的 Modal 檢查表。

### WP-57　Modal：extendedSplit 版面由元件自己渲染，兩側內容用同名的 `TemplateRef` input

- **狀態**：未開始
- **階段**：階段 5 功能補齊
- **筆數**：3　**工作量**：M　**元件**：modal
- **Cluster**：`modal-2`（3）　**附錄**：`families/overlay.md`
- **門檻**：可直接動工
- **依賴**：WP-56（extendedSplit 的 footer 要放進左欄，依賴 MznModal 自己渲染 footer）
- **適用決策**：D-09（Modal 是明列的例外：用同名 `TemplateRef` input）、D-10、P-03
- **做法**：`modalType` 為 `extendedSplit` 時，由 MznModal 在 `packages/ng/modal/modal.component.ts` 內部渲染分欄容器。新增 `extendedSplitLeftSideContent`、`extendedSplitRightSideContent`（型別 `TemplateRef`）與 `extendedSplitSidebarPosition`（`'left' | 'right'`，預設 `'right'`）三個 input，名稱與 React 相同，並像 React 一樣把 footer 放在左欄。把 `packages/ng/modal/modal.stories.ts` 的 Extended Split story 從手寫 `mzn-modal__body-container__extended-split*` class 改成使用這三個 input。手寫 class 加預設投影的舊寫法保留為備援，設了 input 時以 input 為準。
- **使用端看得到的變化**：純新增。原本手寫分欄 class 的樣板不設新 input 就不受影響。
- **風險與注意**：`TemplateRef` input 與預設投影並存時的優先順序要寫進 JSDoc 並加測試。這是 D-09 唯一用 `TemplateRef` 的地方，其他 ReactNode prop 仍然用投影加一列精確 deviation，不要把這個做法推廣出去。
- **驗證**：`yarn parity -- modal --baseline`，`__api__` 再少 3 筆。單元測試：兩種 sidebar 位置的 class、footer 落在左欄、同時給 input 與投影時以 input 為準。真實瀏覽器：在兩邊 Storybook 打開 Extended Split story 手動比對 dialog DOM，填進 WP-83 的 Modal 檢查表。

### WP-58　Message：service 自動掛載容器、補上離場動畫、API 照 React 收斂，並把 Message 與 AlertBanner 的 notifier 分開

- **狀態**：未開始
- **階段**：階段 5 功能補齊
- **筆數**：11　**工作量**：L　**元件**：message、notifier、transition
- **Cluster**：`message-1`（3）、`message-2`（4）、`message-3`（4）　**附錄**：`families/feedback.md`
- **門檻**：可直接動工（service 自動掛載、離場動畫、MznMessage 的 API 收斂）；動工前要問：O-41（notifier 分開後公開的 `MznNotifierService` 保留成什麼角色；AlertBanner 是否也改成自動掛載）
- **依賴**：WP-61（同一個 `packages/ng/transition/translate.directive.ts`；離場後隱藏與 `appear` 的語意先定案，這包才在上面加 `onEntering`／`onExiting`）
- **適用決策**：D-21、D-01、P-03、P-04
- **做法**：`MznMessageService` 在第一次 `add()` 時自己把 root 掛到 `document.body`（`createComponent` 加 `ApplicationRef.attachView`），對應 React `createNotifier` 第一次 `add` 才建立 root 的行為（`packages/react/src/Notifier/createNotifier.tsx` 的 `ensureInitialized`）；React 在訊息全部消失後仍把 root 留在 `document.body`，只有 `destroy()` 才移除，Angular 照做。`MznMessageService` 與 `MznAlertBannerService` 目前注入同一個 `providedIn: 'root'` 的 `MznNotifierService`（預設 `maxCount: 4`），改成每個 service 各自一份 notifier 狀態。MznMessage 的 API 收斂成 React 的樣子：`messageKey` 併入 `reference`、`closed` 不再是公開 output、`hostDirectives` 不再轉出 `keepMount`、內容從 `message` 字串 input 改為投影。計時結束時把 `translate.in` 設成 false，離場動畫跑完後由 service 移除；MznTranslate 新增 `onEntering`／`onExiting`（目前只有 `onEnter`、`onEntered`、`onExit`、`onExited`；名稱跟著 directive 當時的命名，WP-79 之後若已改成不帶 `on` 前綴就用 `entering`／`exiting`），MznMessage 補上 `entering`、`exit`、`exiting`、`exited` 四個 output。`packages/ng/message/message.stories.ts` 移除手寫的 `<div class="mzn-message__root">`。
- **使用端看得到的變化**：已經在樣板裡自己渲染訊息容器的畫面會把每則訊息顯示兩次，必須刪掉自己那一段。訊息從瞬間消失變成滑出後才消失，移除時間晚一個離場動畫的長度。`[messageKey]`、`[message]`、`(closed)`、`[keepMount]` 綁定不再存在。Message 與 AlertBanner 不再共用同一個顯示上限。`MznNotifierService` 是從 `@mezzanine-ui/ng/notifier` 公開匯出的；直接注入它讀 `displayed()` 來渲染訊息的使用端（`message.stories.ts` 現在就是這樣寫），在 notifier 分開後讀不到 Message 的清單。這些都要登記到 `breaking-changes.md`。
- **風險與注意**：notification-center 報告裡的 1 筆（Add Method 的 root）要等 WP-59 才消失。WP-79 補上 notifier 與 transition 的 API 比對之後，這包動到的成員會第一次被比到，兩包誰先合併，後合併的要重跑對方的報告。root 的掛載在 zoneless 與 SSR 下的行為待實作時確認。`packages/ng/alert-banner/alert-banner-container.component.ts` 目前注入共用的 `MznNotifierService`（讀 `displayed()` 並呼叫 `setSortBeforeUpdate`），notifier 分開後要改讀 AlertBanner 自己那一份；「每個 service 各自一份」要怎麼實作（公開的 `MznNotifierService` 保留成什麼角色）屬 O-41。AlertBanner 是否也改成自動掛載同屬 O-41，回答之前這包不做。
- **驗證**：`yarn parity -- message --baseline`、`yarn parity -- transition --baseline`、`yarn parity -- alert-banner --baseline`、`yarn parity -- notification-center --baseline`，新增的每一筆依 P-04 標記；因為動到共用的 transition directive，另附 `yarn parity:all --baseline` 的結果。單元測試：第一次 `add` 建立 root、訊息全部移除後 root 仍在、`destroy()` 之後才移除；Message 與 AlertBanner 的清單與上限互不影響；「計時 → 離場 → 移除」的順序；六個 transition output 依序觸發；hover 暫停與恢復以 `reference` 為準。真實瀏覽器：樣板裡沒有容器時訊息仍會出現、滑入與滑出都有動畫，填進 WP-83 的 Message 檢查表。

### WP-59　NotificationCenter：新增 MznNotificationCenterService，補上資料上的 viewAll 設定，按鈕改由事件綁定推導

- **狀態**：未開始
- **階段**：階段 5 功能補齊
- **筆數**：5　**工作量**：L　**元件**：notification-center
- **Cluster**：`notification-center-3`（3）、`notification-center-4`（2）　**附錄**：`families/feedback.md`
- **門檻**：可直接動工
- **依賴**：WP-33（先移除 `closed`、`cancelled`、`confirmed` 等舊別名，這包才改同一批 output 的宣告方式）；WP-58（沿用它建立的自動掛載機制）
- **適用決策**：D-21、D-05、D-01、P-03
- **做法**：新增 `MznNotificationCenterService`，鏡像 React 的 `NotificationCenter.add`／`remove`／`destroy`／`config` 與各 severity 的簡寫，容器由 service 自動掛載；`packages/ng/notification-center/notification-center.stories.ts` 的 Add Method story 不再手寫 `<div mznNotificationCenterContainer>`。在 MznNotificationCenter 新增 `maxVisibleNotifications`、`viewAllButtonText` 兩個 input 與 `viewAll` output（React 把這三個放在每筆通知的資料上）；容器自己沒設值時讀第一筆通知的值，容器現有的 input／output 保留作為覆寫。把 `confirm`、`cancel`、`close` 改宣告成 `@Output()` 的 `EventEmitter`，用 `.observed` 推導確認鈕與取消鈕要不要顯示，條件與 React 相同（確認鈕：有文字而且有綁 `confirm`；取消鈕：有文字而且有綁 `cancel` 或 `close`），並移除 `showConfirmButton`、`showCancelButton` 兩個 input。
- **使用端看得到的變化**：`[showConfirmButton]`、`[showCancelButton]` 綁定編譯失敗。只要綁了 `(confirm)` 就會出現確認鈕，綁了 `(cancel)` 或 `(close)` 就會出現取消鈕（文字預設 `Cancel`），現有畫面可能多出按鈕；不想顯示時要把對應的文字清空，或用 `@if` 分支不綁事件。多一個 imperative 的 service。
- **風險與注意**：樣板裡寫了事件綁定就一定會訂閱，所以執行期要切換按鈕只能用 `@if` 分支；這一點要寫進元件的 JSDoc。output 的型別從 `OutputEmitterRef` 變成 `EventEmitter`，樣板不受影響，以程式訂閱的使用端要檢查。容器的 `viewAllButtonText` 預設 `'查看更多'` 與 React 相同，不用改。
- **驗證**：`yarn parity -- notification-center --baseline`，`__api__` 少 5 筆、Add Method 的 root 那 1 筆消失，Playground 與 Severity story 不得出現回歸。單元測試：只有對應的 output 有監聽時按鈕才出現；service 的 `add`／`remove`／`destroy`／`config`；第一筆通知的 viewAll 設定被容器採用、容器自己的值優先。真實瀏覽器：通知抽屜開啟狀態的 DOM 與 React 比對，填進 WP-83 的 NotificationCenter 檢查表。

### WP-60　DropdownAction：移除內部的 `mode`，按鈕依 callback 推導；`actionConfig` 帶 callback

- **狀態**：未開始
- **階段**：階段 5 功能補齊
- **筆數**：5　**工作量**：L　**元件**：dropdown-action、dropdown-item、dropdown、navigation
- **Cluster**：`dropdown-action-4`（1）、`dropdown-item-2`（4）　**附錄**：`families/dropdown.md`
- **門檻**：動工前要問：O-12（公開的 MznDropdown 的按鈕組，是否從依 `actionClearText`／`actionText` 判斷改成依事件綁定判斷；`decisions.md` 訂的提問時點是「做 DropdownAction 前」，所以這包一動工就先問。MznNavigationUserMenu 轉發同一組 action output，O-12 的原文只提 MznDropdown，提問時一併列出）。擁有者回答「還不知道」時，內部元件的部分（D-05 已決定移除 `mode`）可以先做，公開行為維持現狀
- **依賴**：WP-10（Dropdown 內部元件的 API 收斂先落地）；WP-30（DropdownAction 的 `customClicked` 依 D-04 改名為 `clicked`，兩包改同一組 output）
- **適用決策**：D-05、D-04、P-03；`decisions.md` 第五節「未對外匯出的內部元件」（MznDropdownItem 四個 action output 的移除）
- **做法**：不取決於 O-12 的部分：移除 MznDropdownAction 的 `mode` input，四個 output（WP-10、WP-30 之後是 `cancel`、`clear`、`confirm`、`clicked`）改宣告成 `EventEmitter`，由 `.observed` 像 React 一樣推導模式（只有 clear、只有 custom、其餘為 default）；MznDropdownItem 每個模式各寫一個 `<div mznDropdownAction>` 分支，只綁該模式的 output。MznDropdown 的 `resolvedActionConfig` 加上 `onCancel`／`onClear`／`onConfirm`／`onClick` 四個 closure（各自 emit 自己的 output），MznDropdownItem 改呼叫 `actionConfig` 上的 callback，移除 `actionCancelled`、`actionCleared`、`actionConfirmed`、`actionCustomClicked` 四個 output。O-12 還沒有答案時，MznDropdown 依現行的文字規則決定要放進哪些 closure（設了 `actionClearText` 才放 `onClear`、設了 `actionText` 才放 `onClick`，與 `dropdown-item.component.ts` 現有的 `resolvedActionMode` 判斷相同），公開行為不變。等 O-12 的部分：MznDropdown 的四個 action output 是否也改成 `EventEmitter` 並只轉發有人訂閱的，以及 MznNavigationUserMenu 是否停止無條件重發四個 action output。
- **使用端看得到的變化**：只做內部部分時無（MznDropdownItem、MznDropdownAction 沒有從套件入口匯出，MznDropdown 自己的 output 名稱不變）。O-12 若決定改成依綁定判斷：開了 `showDropdownActions` 但沒綁任何 action output 時不再渲染操作區（目前是 Cancel 加 Confirm）；只綁 `(actionClear)` 時沒有 `actionClearText` 也會顯示 Clear。
- **風險與注意**：兩個 cluster 必須同一個 PR 落地：`actionConfig` 一旦固定帶 closure，`dropdown-item.component.ts` 的 `resolvedActionMode` 會永遠回傳 `clear`。
- **驗證**：`yarn parity -- dropdown-action --baseline`、`yarn parity -- dropdown-item --baseline`、`yarn parity -- dropdown --baseline`、`yarn parity -- navigation --baseline`，合計少 5 筆。單元測試：各種 output 綁定組合渲染出哪些按鈕（含透過樣板綁定時的 `.observed`）；MznDropdown 的每個 action 按鈕仍各 emit 一次對應的 output。真實瀏覽器：打開帶操作區的下拉選單，三種模式各看一次，填進 WP-83 的 Dropdown 檢查表。

### WP-61　Transition directives：在 React 會卸載的時機隱藏 host，補上 `lazyMount`，讓 `keepMount` 與 `appear` 生效

- **狀態**：已合併（PR 597，2026-12-30；WP-39、WP-61、WP-62、WP-63 共用）
- **結果（2026-12-30，baseline `24a67d57`，519 筆）**：transition 65 → 1，靠修正；API 差異 59 筆全部歸零（output 改名見 D-53）。
  - **剩下的 1 筆**：Collapse 收合後 React 卸載它，Angular 的 directive 不能移除自己的 host，只能隱藏。怎麼處理見 O-52。
  - **一起修正**：Accordion 內容的淡入改成直接跟著展開狀態，和 React 相同；以前等 MznCollapse 的事件，會讓它在隱藏的 host 裡量到 0（pitfall F39）。
  - **瀏覽器**：Modal、Drawer、MediaPreviewModal、獨立 Backdrop 的進場與離場逐格取樣，和 React 相同。Select、Breadcrumb、Message、Accordion、NavigationHeader 的標題也相同（標題重新展開時會淡入）。
- **量測（2026-12-30，WP-09 時做的，修改前後相同；Chromium 逐格取樣）**：與預期**部分不同**。Angular 的 Modal 與 MediaPreviewModal，面板**進場**有 opacity 與 scale 的動畫（約 250ms）。沒有動畫的是：Modal、Drawer、獨立 Backdrop 的遮罩（進場與離場），Drawer 面板的進場與離場，以及 Modal 面板的離場。React 這些全部都有。動工時依門檻先把這個結果回報給擁有者。
- **補充（2026-12-30，WP-18）**：動工時一併確認 NavigationHeader 的標題，重新展開時應該淡入。
- **階段**：階段 3 共用根因
- **筆數**：2（WP-05 之後另有 Slide、Translate 各 1 筆，WP-75 之後另有 Collapse 2 筆，共 6）　**工作量**：L　**元件**：transition
- **Cluster**：`transition-1`（2）　**附錄**：`families/overlay.md`
- **門檻**：先量測：在 Angular Storybook 把 Modal、Drawer、獨立的 Backdrop 各實際開關一次，確認目前有沒有開關動畫（讀程式碼的預期是沒有；結果與預期不同時停下來回報）
- **依賴**：WP-05（Slide、Translate、Rotate 的 story 先對齊）
- **適用決策**：D-22、P-03、P-04
- **做法**：先做量測。若 Modal、Drawer 確實沒有動畫，那是獨立的 bug，也是這包的第一步：MznFade、MznScale、MznSlide、MznTranslate 以 `in=true` 建立時目前直接進入 `entered`，不跑進場也不發 `onEntered`（各檔 constructor 裡 `isFirstRun` 那一段），要改成依 `appear` 決定是否跑一次進場並發出事件；MznCollapse 已經這樣做（`collapse.directive.ts` 的 `sync()`），不用改。接著在 `packages/ng/transition/` 的 fade、scale、slide、translate、collapse 五個 directive 上，於 React 會卸載子元素的時機（已離場而且沒有 `keepMount`，或有 `lazyMount` 而尚未進場）對自己的 host 設 `display: none`（目前五個 directive 離場後都只設 `visibility: hidden`，host 仍佔版面）；新增 `lazyMount` input（React 的預設是 true）；`keepMount` 在五個 directive 都有宣告但沒被讀取，`appear` 在 MznFade、MznScale 有宣告但沒被讀取，MznSlide、MznTranslate 沒有宣告，都改成真的生效（MznCollapse 的 `appear` 已經生效）。`packages/ng/transition/animations.stories.ts` 的 Fade 與 Scale story 把 directive 直接放在 200px 的方塊上，不再多包一層。同時把 `animations.mdx` Fade 段落的 `<mzn-fade [in]="boolean">` 改成實際的 selector `mznFade`（WP-05 的 review 發現）。
- **使用端看得到的變化**：直接使用 `mznFade`、`mznScale`、`mznSlide`、`mznTranslate`、`mznCollapse` 而且沒有設 `keepMount` 的地方，離場後的元素不再佔版面，原本靠它保留空間的版面會變。多一個 `lazyMount` input。API 沒有被移除。
- **風險與注意**：`packages/ng` 內使用這些 directive 的元件，`decisions.md` 記為 14 處，2026-12-23 靜態搜尋到 15 個元件檔（accordion、backdrop、breadcrumb overflow menu、cascader、cropper-element、drawer、dropdown、media-preview-modal、message、modal、navigation option、notification-center、overflow-tooltip、select、slider），動工時重新清點並逐一檢查。story 的方塊若帶 class，`display: none` 的 host 仍可能被報成 diff；Fade、Scale 兩筆沒有歸零時停下來回報，不要自行加規則或 deviation（D-22 的退路是搬動 Popper host 風險過高時由擁有者改選的折衷，transition 這一半在兩個方案裡做法相同）。WP-79 補上 transition 的 API 比對後會浮出的差異（Fade、Scale、Slide、Translate 缺少 `onEntering`／`onExiting`，五個 directive 的 output 都帶 `on` 前綴）在那一包分流；`on` 前綴改名屬破壞性，依 D-01 出貨。
- **驗證**：`yarn parity -- transition --baseline` 少 4 筆（Fade、Scale、Slide、Translate）；動到共用內部元件，附整輪 `yarn parity:all --baseline` 的結果，每一筆 new 依 P-04 標記。單元測試：每個 directive 的 exited 隱藏、`keepMount` 保留、`lazyMount` 首次進場前不顯示、`appear` 開與關、以 `in=true` 建立時會發 `onEntered`。真實瀏覽器：上列每個使用處的進場與離場動畫都還在，第一次進場時版面不跳動；把量測結果與修正後的狀態寫進 `work-packages.md`。

### WP-62　Backdrop：卸載判斷從 MznBackdrop 移到 Modal、Drawer、MediaPreviewModal

- **狀態**：已合併（PR 597，2026-12-30；WP-39、WP-61、WP-62、WP-63 共用）
- **量測**：WP-61 之後重量一次，Modal、Drawer、MediaPreviewModal 的進場與離場都有動畫，和 React 相同。
- **結果（2026-12-30，baseline `24a67d57`，519 筆）**：backdrop −2，靠修正；剩 1 筆是 `closed`，歸 WP-33。
  - **Upload 的預覽**：加上 MznScale，離場時機由它決定，和 React 的 MediaPreviewModal 相同。
  - **MediaPreviewModal**：關閉鈕、上一張、下一張與分頁移到 MznScale 裡面，和 React 相同，會跟著一起縮放。它另外自己鎖一次捲動，不理會 `disableScrollLock`，已移除。
- **階段**：階段 3 共用根因
- **筆數**：2　**工作量**：L　**元件**：backdrop、modal、drawer、media-preview-modal、upload
- **Cluster**：`backdrop-1`（2）　**附錄**：`families/overlay.md`
- **門檻**：先量測：沿用 WP-61 對 Modal、Drawer 開關動畫的量測結果；WP-61 合併後要再量一次，確認動畫已經正常才動這包
- **依賴**：WP-09（Drawer、Portal 的 host 清理）；WP-39（`className`／`style` 轉到 `.mzn-backdrop` 根節點）；WP-61（directive 在掛載時會跑一次進場並發出 `onEntered`，卸載判斷才有依據）
- **適用決策**：D-22、P-03、P-04
- **做法**：把 `packages/ng/backdrop/backdrop.component.ts` 樣板裡的 `@if (open() || !exited())` 移到 `packages/ng/modal/modal.component.ts`、`packages/ng/drawer/drawer.component.ts`、`packages/ng/media-preview-modal/media-preview-modal.component.ts` 與 `packages/ng/upload/media-preview-modal.component.ts`，由它們各自的 Scale／Slide 的 `onEntered`／`onExited` 驅動，對應 React 的 `useModalContainer` 與 `Drawer` 在關閉且離場後回傳 null。`packages/ng/upload/media-preview-modal.component.ts` 目前只包了一層 `mznBackdrop`，裡面沒有 Scale 或 Slide，它的離場時機要由什麼驅動待實作時確認。MznBackdrop 改成永遠渲染 root、main 與 content 三層，關閉時以 `aria-hidden` 與 `pointer-events: none` 隱藏，只有淡入淡出的遮罩那一層會卸載，與 React 的 `Backdrop` 相同。
- **使用端看得到的變化**：關閉的獨立 `mznBackdrop` 會留下一個帶 `aria-hidden` 的 root；投影在裡面而沒有自己加 `@if` 的內容，關閉時會出現而且點得到（與 React 相同，也與 commit `68ad595e` 之前相同），原本靠 MznBackdrop 幫忙隱藏的使用端要自己加判斷。Modal、Drawer、MediaPreviewModal 關閉後仍然不留任何節點。要登記到 `breaking-changes.md`。
- **風險與注意**：core 的 CSS 不會隱藏關閉的 backdrop 的內容（`.mzn-backdrop__content > *` 維持 `pointer-events: auto`），所以上述變化是看得到的，不只是多掛一個節點。MznSpin 也渲染 MznBackdrop，spin 的報告要一起重跑。試做後若搬動卸載判斷的風險過高，停下來回報，不要自行改走折衷。
- **驗證**：`yarn parity -- backdrop --baseline`（Custom Container、Disable Portal 各少 1 筆），並重跑 modal、drawer、spin、media-preview-modal、upload；動到共用內部元件，附整輪 `yarn parity:all --baseline` 的結果，每一筆 new 依 P-04 標記。單元測試：關閉的 MznBackdrop 渲染 root／main／content；關閉的 Modal 與 Drawer 不留節點；離場動畫跑完才卸載；開啟中再關閉、關閉中再開啟。真實瀏覽器：Modal、Drawer、MediaPreviewModal 的開與關都有動畫，填進 WP-83 的檢查表。

### WP-63　Picker 面板套上 `mznFade` 並新增 `fadeProps`，刪除 date-time-picker 的 deviation 列

- **狀態**：已合併（PR 597，2026-12-30；WP-39、WP-61、WP-62、WP-63 共用）
- **結果（2026-12-30，baseline `24a67d57`，519 筆）**：date-picker、date-range-picker、date-time-range-picker、time-picker、time-range-picker 各 −1，靠修正。刪掉 `DEVIATIONS.md` 那一列之後 date-time-picker 沒有新的 diff。
  - **React 與 Vue 一起修**：React 的面板只有淡出，Vue 兩者都沒有（D-54）；淡出期間點得到面板，雙擊會清掉範圍（D-55）。Portal 只在面板開啟或淡出期間掛載（D-56）。
  - **做法**：面板共用內部的 `MznPickerPopper`，掛載到什麼時候由 `createPanelPresence` 決定。
  - **瀏覽器**：七個 picker 在三個框架逐格取樣，淡入、淡出、時間、位置都相同；單擊與雙擊結束日的結果相同。
- **階段**：階段 3 共用根因
- **筆數**：5　**工作量**：L　**元件**：date-picker、date-range-picker、date-time-picker、date-time-range-picker、time-picker、time-range-picker、multiple-date-picker（只有面板動畫）
- **Cluster**：`date-picker-2`（5）　**附錄**：`families/pickers.md`
- **門檻**：可直接動工
- **依賴**：WP-61（`mznFade` 的離場、`appear` 與 `lazyMount` 語意）；WP-68（picker 面板用 `mznPopper`，關閉時移除 host 的機制要先定案，離場動畫期間才知道面板掛在哪裡）；WP-62（D-20 的原文是「排在 D-22 之後」，D-22 由 WP-61、WP-62、WP-68 三包組成）；WP-00（PR 578 的「面板只在開啟時渲染」與 pitfall F22 已在 main）
- **適用決策**：D-20、D-22、P-03、P-04
- **做法**：六個 picker 新增 `fadeProps` bundle input（內容是 MznFade 的設定），面板套上 `mznFade`，對應 React `InputTriggerPopper` 把 popper 包在 `<Fade>` 裡。面板目前在 `@if (isOpen())` 內渲染（PR 578），要改成「開啟中，或離場動畫還沒結束」都保持掛載，動畫結束才卸載。PR 578 定下的狀態規則不變：DatePicker、MultipleDatePicker、DateTimePicker 保留月份與檢視，DateRangePicker 重置。MultipleDatePicker 的面板也套上淡入淡出（React 的 MultipleDatePicker 同樣用 `InputTriggerPopper`），但不新增 `fadeProps`：React 的 `MultipleDatePickerProps` 沒有這個 prop，`popperProps` 的型別還把它 Omit 掉（`packages/react/src/MultipleDatePicker/MultipleDatePicker.tsx` 第 119–122 行）。刪除 `DEVIATIONS.md` 的 `date-time-picker | api | input | fadeProps` 那一列，並依 WP-84 修改根目錄 `CLAUDE.md` 與 `.claude/skills/architecting-angular-components/SKILL.md` 把 `fadeProps` 列為例外的段落。
- **使用端看得到的變化**：所有 picker 的彈出面板開與關都多了淡入淡出（與 React 相同），並多一個可調整的 `[fadeProps]`。沒有東西被移除。
- **風險與注意**：離場期間面板仍在 DOM 裡，要確認這段時間點不到、也不會擋住下方元素。離場中再次開啟、離場中元件被銷毀都要處理。`fadeProps` 裡的 callback 在 Angular 是函式欄位，bundle 寫成 inline 物件會踩到 OnPush 的陷阱，JSDoc 的範例要示範 hoist 的寫法。
- **驗證**：`yarn parity -- date-picker --baseline`、date-range-picker、date-time-range-picker、time-picker、time-range-picker 各少 1 筆；刪掉那一列後 `yarn parity -- date-time-picker --baseline` 不得出現新的 diff；multiple-date-picker 也要重跑。單元測試：`fadeProps` 轉傳到 `mznFade`；面板在離場結束前保持掛載、結束後卸載；重新開啟後月份與檢視依 F22 的規則保留或重置。真實瀏覽器：對照 React 看進場與離場動畫，填進 WP-83 的各 picker 檢查表。

### WP-64　RangeCalendar：移植跨過停用日期的範圍掃描，補上 4 個缺少的 story

- **狀態**：未開始
- **階段**：階段 5 功能補齊
- **筆數**：4　**工作量**：L　**元件**：calendar、date-picker、date-range-picker
- **Cluster**：`calendar-4`（4）　**附錄**：`families/pickers.md`
- **門檻**：動工前要問：O-08（跨過停用日期的範圍改成不可選、不高亮，是否接受；這會改變現有畫面的選取行為）。DatePicker 的 Near Viewport Edge story 不必等，可直接移植
- **依賴**：無
- **適用決策**：D-14（行為類，逐項問）、P-03、P-04、P-06
- **做法**：現在可以做的部分：把 React 的 `NearViewportEdge` story 移植到 `packages/ng/date-picker/date-picker.stories.ts`（純 story，元件已具備）。等 O-08 的部分：把 React 的 `useRangeScan`（`packages/react/src/Calendar/useRangeScan.ts`，Vue 在 `packages/vue/calendar/use-range-scan.ts`）移植到 `packages/ng/calendar/range-calendar.component.ts`，用該模式的停用判斷掃描起訖之間的日期，上限 4000 步；結果不是乾淨的範圍時，拿掉 in-range 高亮（含 hover 預覽），第二下點擊改為重新開始選取而不是送出。同時移植 `RangeCalendarDisabledInRange`、`DisabledInRangeBehavior`、`HoverRangeSelection` 三個 story；它們示範的就是這個行為，元件沒補之前不要先加，否則 missing 會變成真正的 DOM diff，story 的說明文字也與實際行為不符。已存在的 `RangeCalendarScanLimit` story 與這段邏輯共用。
- **使用端看得到的變化**：只移植 Near Viewport Edge 時無。移植範圍掃描後：Angular 現有畫面中，跨過停用日期（或超過掃描上限）的範圍不再高亮，也不能被選取，點第二下會重新開始選取，與 React、Vue 相同。
- **風險與注意**：新 story 第一次被比較，可能帶出新的 DOM diff，依 P-04 逐筆標記。MznRangeCalendar 是 harness 不比對 API 的子元件，它的非 React 名稱屬於 O-13，這包不改名。
- **驗證**：`yarn parity -- calendar --baseline`、`yarn parity -- date-picker --baseline`、`yarn parity -- date-range-picker --baseline`，共少 4 筆。單元測試：範圍內含停用日期時不高亮也不送出；掃描達上限時重新開始選取；沒有限制的長範圍照常送出；hover 預覽同樣受掃描結果限制。真實瀏覽器：重做 Hover Range Selection 與 Range Calendar Scan Limit 的操作步驟，並確認 Near Viewport Edge 的面板會向上翻。WP-80 的腳本可用之後，確認這 4 個 story 不再被列為缺少。

### WP-65　Breadcrumb：資料驅動的下拉項目（`options`）

- **狀態**：已合併（PR 596，2026-12-30；WP-02、WP-04、WP-22、WP-40、WP-41、WP-43、WP-65、WP-68 共用）
- **結果（2026-12-30，baseline `db59951f`，689 筆）**：breadcrumb −4（連同 WP-68 歸零）。WP-68 之後浮出的 6 筆（觸發鈕與寬度）由這包一起解決，沒有留下。元件功能補齊加上 story 對齊。
  - **`open`**：React 與 Vue 的 `open` 只改外觀，不控制清單。擁有者決定三個框架一起修（D-50）。
  - **設定範圍**：Dropdown 的設定全部支援，`inputPosition` 除外（D-51）。
  - **一起修正**：Angular 的溢位選單把選單內的點擊當成點在外面，會讓巢狀下拉一開就關；Vue 把沒傳的 `shift`、`globalPortal`、`scrollbarDefer`、`toggleCheckedOnClick` 當成 `false`，溢位選單裡的巢狀清單也因為沒傳的 `placement` 蓋掉預設值而開在下方，不是右側。
  - **瀏覽器**：清單位置、箭頭、方向鍵、Enter、Escape、溢位選單內的巢狀下拉與點擊外部關閉，都和 React 相同。
- **階段**：階段 5 功能補齊
- **筆數**：4　**工作量**：L　**元件**：breadcrumb
- **Cluster**：`breadcrumb-3`（4）　**附錄**：`families/breadcrumb-slider-pagination-tab.md`
- **門檻**：可直接動工
- **依賴**：WP-02（先修掉關閉的 overflow popper 與自動補的 id；它修好之後 With Dropdown 裡被遮住的同類 diff 才會浮出）
- **適用決策**：P-03、P-02、P-04
- **做法**：在 `BreadcrumbItemData` 與 MznBreadcrumbItem 加上下拉項目的介面（`options`、`onSelect`、`open`、`onClick` 與 Dropdown 的設定），名稱照 React 的 `packages/react/src/Breadcrumb/typings.ts`。有 `options` 的項目，host 多一個 `--expanded` class，並在 `button` 觸發鈕（含文字與會旋轉的 chevron）外層渲染 `div mznDropdown`，placement 為 `bottom-start`；overflow 選單裡的下拉項目 placement 為 `right-start`。React 把項目的 `id` 轉給 Dropdown 而不是 host span，所以下拉項目的 host 不能帶 id。`BreadcrumbItemData` 是資料物件，callback 欄位沿用 React 的 `onSelect`／`onClick`；MznBreadcrumbItem 元件上新增的事件依 output 命名規範宣告（`onSelect` 對 `select`，並擋下原生 `select` 事件冒泡），既有的 `itemClick` 不在這包改名（O-13）。把 `packages/ng/breadcrumb/breadcrumb.stories.ts` 的 With Dropdown story 改成 React 的 items（目前被降級成純文字）。React 的 children 形式（直接寫 `<BreadcrumbItem>`）harness 看不到，依 P-02 不在這包，記到 `beyond-the-report.md`。
- **使用端看得到的變化**：純新增：`items` 裡的項目可以帶 `options` 開出下拉選單。`items` 仍是必填。
- **風險與注意**：WP-02 之後 breadcrumb 的筆數是「移動」而不是直接減少，With Dropdown 裡 `nav[2]`、`nav[6]` 兩處被遮住的差異會浮出，由這包收掉。MznBreadcrumbItem 的 `itemId`、`itemClick` 等非 React 名稱屬於 O-13，這包不改名。
- **驗證**：`yarn parity -- breadcrumb --baseline` 歸零（含 WP-02 之後浮出的部分），並重跑 page-header 與 section（它們的 story 內嵌 breadcrumb）。單元測試：下拉項目的開啟、選取、`--expanded` class、host 不帶 id；overflow 選單裡的巢狀下拉。真實瀏覽器：下拉選單的位置與鍵盤操作，填進 WP-83 的 Breadcrumb 檢查表。

### WP-66　Table：resizable 時最後一個資料欄與 toggleable／collectable 欄也有調整把手

- **狀態**：已合併（PR 599，2026-12-31；WP-49、WP-55、WP-66 共用）
- **結果（2026-12-31，baseline `b5ebae8d`，369 筆）**：table −3，都是**修正**。table 剩下的 2 筆是虛擬捲動，屬於 WP-69。
- **階段**：階段 5 功能補齊
- **筆數**：3　**工作量**：M　**元件**：table
- **Cluster**：`table-5`（3）　**附錄**：`families/table.md`
- **門檻**：動工前要問：O-07（resizable 表格在最後一欄與控制欄多出調整把手，是否接受；`columnWidthsChange` 可能回報控制欄的保留 key）
- **依賴**：WP-12（Table 不需決策的修正先落地）
- **適用決策**：D-14（行為類，逐項問）、P-03、P-04
- **做法**：O-06 與這題無關，只等 O-07。回答後的做法：React 把 toggleable、collectable、actions 併進欄位清單（`columnsWithRightControls`），header、把手與 `sanitizeColumnWidths` 都用這份清單；Angular 把右側控制欄留在 `columns()` 之外，把手只在資料欄的迴圈裡渲染而且跳過最後一欄。在 `packages/ng/table/table.component.ts` 與 `packages/ng/table/calculate-column-widths.ts` 建立一份合併後的 resize 欄位清單（資料欄、toggleable、collectable、actions，連同保留 key 與寬度），用於把手渲染、起始寬度快照、兩種 resize 策略與 `sanitizeColumnWidths`；在 toggleable、collectable 的表頭儲存格渲染把手。
- **使用端看得到的變化**：開了 `resizable` 而且有右側控制欄的表格，最後一個資料欄與 toggleable、collectable 欄變成可以拖曳調整寬度，畫面上多出把手；`columnWidthsChange` 可能帶有這些欄位的保留 key。
- **風險與注意**：pitfall F19 記錄的正是這個既有差異（當時註明不要在無關的 PR 裡修）；修好後由 WP-84 更新那一條。resize 的兩種策略都要測，寬度向 actions 欄借的計算容易出錯。
- **驗證**：`yarn parity -- table --baseline`，Combined 少 3 筆。在 `packages/ng/table/table.resize.spec.ts` 補測試：有 toggleable／collectable／actions 時的把手數量、兩種策略下拖曳最後一個資料欄、回報的 key。真實瀏覽器：在 Combined story 實際拖曳這三個把手。

### WP-67　ContentHeader：新增 `actions`／`filter`／`utilities` bundle input，投影保留為備援

- **狀態**：未開始
- **階段**：階段 5 功能補齊
- **筆數**：3　**工作量**：L　**元件**：content-header
- **Cluster**：`content-header-4`（3）　**附錄**：`families/content-header.md`
- **門檻**：可直接動工（`actions`、`utilities` 與 `filter` 的試做）；`filter` bundle 試做後確定做不到完整對應時，動工前要問：O-11（做子集，還是記一列精確 deviation）
- **依賴**：WP-14（共用的按鈕設定型別）；WP-47（PageFooter 的 `actions` bundle 先用同一個型別）；WP-17（響應式隱藏改成 directive）與 WP-53（移除 `showBackButton`）動同一個元件檔，這包排在它們之後；WP-29（O-11 若選精確 deviation，需要名稱粒度的列）
- **適用決策**：D-10、P-03
- **做法**：在 `packages/ng/content-header/content-header.component.ts` 新增 `actions`、`filter`、`utilities` 三個 input，名稱與 React 相同，bundle 型別沿用 WP-14 定下的按鈕設定型別（先例是 `packages/ng/empty/typings.ts` 的 `EmptyActionConfig`），並從 `packages/ng/content-header/index.ts` 匯出型別。有設定 input 時由元件自己渲染並優先於對應的投影 slot（`[contentHeaderActions]`、`[contentHeaderFilter]`、`[contentHeaderUtilities]`），投影保留為備援。渲染規則照 React：`actions` 外包 ButtonGroup，順序是 destructive-secondary、base-secondary、base-primary；size 強制為 header 的 size；`utilities` 強制為 icon-only 的 base-secondary；按鈕一律 `type="button"`。`filter` 先試做：樣板無法把 bundle 展開到 MznInput、MznSelect、MznToggle、MznCheckbox 上，做不到完整對應時停下來問 O-11。
- **使用端看得到的變化**：純新增：三個選填 input 與匯出的 bundle 型別；既有的投影寫法不變。
- **風險與注意**：React 的 `utilities` 可以放 Dropdown，它的觸發鈕是 children，沒有 bundle 形式；這一項若也做不到完整對應，同樣依 O-11 處理（O-11 涵蓋 `filter` 與 `utilities`）。React 的 `filter` 有 `segmentedControl` 這個 variant，但 `packages/react/src/ContentHeader/utils.tsx` 只印出警告並回傳 null；Angular 照 React 現況不渲染。
- **驗證**：`yarn parity -- content-header --baseline`，`__api__` 少 3 筆；把 Angular story 的第 4 個 header 改用這些 input 之後 DOM diff 仍為 0；重跑 page-header 與 section。單元測試：每個 input 的渲染、優先於 slot、`actions` 的排序、強制的 size／variant／type。真實瀏覽器：main 與 sub 兩種 size 各看一次，視窗寬度低於 1080px 再看一次。

### WP-68　MznPopper：關閉時把 host 移出 DOM

- **狀態**：已合併（PR 596，2026-12-30；WP-02、WP-04、WP-22、WP-40、WP-41、WP-43、WP-65、WP-68 共用）
- **結果（2026-12-30，baseline `db59951f`，689 筆）**：popper −2；`breadcrumb-1` 的 35 筆記在 WP-02。0 筆新增，都是**修正**。
  - **原型發現的限制**：popper 是 `@for` 每一項的第一個節點時，在它前面插入項目，Angular 會拋 `NotFoundError`。擁有者決定照 D-22 移出 DOM，把限制寫進元件文件（見 D-22 的補充）。
  - **一起修正**：`@for` 重排時，Angular 會把被搬動的 host 放回 DOM。關閉中的 popper 會再被取出，portal 出去的會回到 container，佔位節點跟著換到新位置。portal 的部分是既有問題。
  - **瀏覽器**：Breadcrumb、OverflowTooltip、MultipleDatePicker 的計數 tooltip 與 Popper story 的開啟位置和 React 相同。
- **階段**：階段 3 共用根因
- **筆數**：2　**工作量**：M　**元件**：popper
- **Cluster**：`popper-3`（2）　**附錄**：`families/overlay.md`
- **門檻**：可直接動工
- **依賴**：WP-02（breadcrumb 的呼叫端 `@if` 先落地，這包完成後可以拿掉）；WP-13（定位改用 transform 先落地，避免同檔衝突）
- **適用決策**：D-22、P-03、P-04
- **做法**：`packages/ng/popper/popper.component.ts` 目前關閉時只在 host 上設 `display: none`，host、`data-popper-placement` 與投影內容都留在 DOM。改成關閉時把 host 從 DOM 取出，原位留一個註解節點當佔位，開啟時放回；這個機制元件為 portal 已經有一份（`document.createComment('mzn-popper')` 那一段），重用它。投影內容不銷毀，所以關閉再開啟不會重置內容的狀態。完成後拿掉 WP-02 在 breadcrumb overflow 選單加的呼叫端 `@if`，`packages/ng/popper/popper.stories.ts` 的 Disable Portal story 不必加判斷。picker 面板的 `@if`（PR 578）留給 WP-63 一起設計，這包不動。
- **使用端看得到的變化**：畫面沒有變化。關閉的 popper 的 host 不再存在於 document，查詢「關閉的 popper 元素」的測試與使用端程式要改。
- **風險與注意**：這是新的內部機制，要處理元件銷毀時佔位節點的清理、host 不在 DOM 時 floating-ui 的 autoUpdate，以及 host 被搬動時 Angular 的 change detection。試做後若搬動 host 的風險過高，停下來回報並請擁有者改選折衷（Popper 只在開啟時渲染內容與 `data-popper-placement`，留空 host）；不要自行改走退路。有 portal 的關閉 popper 目前被 harness 的 dormant-portal 規則遮住，這包修好後那些地方才真的與 React 相同，但筆數不會變。
- **驗證**：`yarn parity -- popper --baseline` 少 2 筆，並重跑 8 個直接渲染 `mznPopper` 的元件：overflow-tooltip、breadcrumb、notification-center、date-picker、date-range-picker、time-picker、time-range-picker、multiple-date-picker；動到共用內部元件，附整輪 `yarn parity:all --baseline` 的結果，每一筆 new 依 P-04 標記。單元測試：關閉時 host 不在 document；開啟時回到原位（就地與 portal 兩種）；銷毀後不留佔位節點；關閉再開啟，投影內容裡輸入框的值還在。真實瀏覽器：這 8 個元件第一次開啟時的定位正確、沒有閃動。

### WP-69　Table：以 `@tanstack/angular-virtual` 實作 virtual scrolling

- **狀態**：未開始
- **階段**：階段 5 功能補齊
- **筆數**：2　**工作量**：XL　**元件**：table
- **Cluster**：`table-9`（2）　**附錄**：`families/table.md`
- **門檻**：可直接動工
- **依賴**：WP-12（Table 不需決策的修正先落地）
- **適用決策**：D-19、P-03、P-04、P-06
- **做法**：在 `packages/ng/package.json` 新增相依套件 `@tanstack/angular-virtual`（2026-12-23 已查證 6.2.4 版的 peer 是 `@angular/core >=20.0.0`，涵蓋本套件的 `>=21.0.0`）。`packages/ng/table/table-types.ts` 的 `TableScroll` 加上 `virtualized`，`packages/ng/table/table.component.ts` 實作與 React `useTableVirtualization` 輸出相同的列視窗化：overscan 5、帶 `aria-hidden` 的上下 padding 列、量測列高、virtualized 時不渲染拖曳包裝；同時刪掉該檔關於 virtualized 的 TODO 註解。把 `packages/ng/table/table.stories.ts` 的 `VirtualScrollingInDevelopment` 改名為 `VirtualScrolling`，使用 React 的 10,000 列資料與 `scroll { virtualized: true, y: 420 }`，移除警告橫幅。
- **使用端看得到的變化**：`scroll.virtualized` 開始生效（目前被默默忽略，所有列都會渲染）。`@mezzanine-ui/ng` 多一個相依套件，使用端安裝時會一併裝到。
- **風險與注意**：React 用 `@tanstack/react-virtual` `^3.13.13`、Vue 用 `@tanstack/vue-virtual` `3.13.13`；`@tanstack/angular-virtual` 6.2.4 帶進來的 `@tanstack/virtual-core` 版本是否相同，待實作時確認，版本不同時渲染的列範圍可能對不上。`packages/ng/ng-package.json` 的 `allowedNonPeerDependencies` 是明列的清單（目前 9 項），新套件加進 `dependencies` 時要一併列進去，否則 ng-packagr 的 build 會失敗。新的 story 第一次被比較，列數與 padding 列高度的差異都會變成 DOM diff。展開列、sticky 表頭、固定欄與虛擬捲動的組合報告看不到。
- **驗證**：`yarn parity -- table --baseline`，Virtual Scrolling 與 Virtual Scrolling (In Development) 兩筆消失，新增的每一筆依 P-04 標記。單元測試：渲染的視窗範圍、padding 列的高度、捲動後範圍更新、virtualized 時沒有拖曳包裝。真實瀏覽器：10,000 列的捲動、展開、sticky 表頭。WP-80 的腳本可用之後，確認 `VirtualScrolling` 不再被列為缺少、`VirtualScrollingInDevelopment` 不再被列為多出。

### WP-70　React／Vue：Cascader 的輸入框補上 `role="combobox"` 與 `aria-expanded`

- **狀態**：已合併（PR 595）
- **結果（2026-12-30）**：修正。React 與 Vue 的 `inputProps` 補上兩個屬性。
- **階段**：階段 6 React／Vue 修正線
- **筆數**：46　**工作量**：M　**元件**：cascader
- **Cluster**：`cascader-1`（46）　**附錄**：`families/cascader-autocomplete.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-11、P-04
- **做法**：修 React，Vue 在同一個 PR 跟上，Angular 不動。React 的 `Select` 經 `inputProps` 給 SelectTrigger `role: 'combobox'`，`Dropdown` 再補上 `aria-expanded`；`Cascader` 直接用 Popper，只傳了 `onKeyDown` 與 `title`，所以兩個屬性都沒有。在 `packages/react/src/Cascader/Cascader.tsx` 傳給 SelectTrigger 的 `inputProps` 加上 `role="combobox"` 與 `aria-expanded={open}`，`packages/vue/cascader/cascader.vue` 鏡像。走 `fixing-mezzanine` 的跨框架流程，commit 順序 react → vue。
- **使用端看得到的變化**：React 與 Vue 的 Cascader 輸入框多出 `role="combobox"` 與 `aria-expanded`；使用端的 DOM snapshot 或以 role 查詢的測試可能要更新。`@mezzanine-ui/ng` 無變化。
- **風險與注意**：動到已發行的 `@mezzanine-ui/react`（1.14.0）與 Vue（1.0.0-rc.21），要寫進兩邊的 release note。三套的 CascaderPanel 是否有 `role="listbox"` 沒有被比對；combobox 指向的彈出層若沒有 role，記到 `beyond-the-report.md`，不在這包處理。
- **驗證**：`yarn parity -- cascader --baseline` 少 46 筆、新增 0 筆；`yarn parity:vue -- cascader` 維持 0。React 與 Vue 的單元測試：輸入框有 `role="combobox"`，`aria-expanded` 隨開關切換。三套的 cascader 單元測試都要跑，`yarn check` 通過。

### WP-71　React／Vue：非送出用途的 Button 補上 `type="button"`，並拿掉返回鈕 span 上的 `type`

- **狀態**：已合併（PR 595）
- **結果（2026-12-30）**：修正。比預估多 10 筆，是 page-header、table 與 upload 浮出的同一類 `@type`。另依 D-48 補了 DropdownAction、AlertBanner、NotificationCenter 的按鈕（三個框架），這部分沒有對應的 diff。
- **階段**：階段 6 React／Vue 修正線
- **筆數**：41　**工作量**：M　**元件**：calendar、time-panel、upload-picture-card、pagination、content-header、page-header、table
- **Cluster**：`calendar-1`（14）、`upload-picture-card-1`（22）、`pagination-2`（2）、`content-header-2`（3）　**附錄**：`families/pickers.md`、`families/upload-cropper.md`、`families/breadcrumb-slider-pagination-tab.md`、`families/content-header.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-11、P-04
- **做法**：修 React，Vue 在同一個 PR 跟上，Angular 不動。React 的 `Button` 不輸出預設的 `type`，下列呼叫端又沒傳，所以這些按鈕在 `<form>` 裡是送出鈕。加上 `type="button"` 的位置：`packages/react/src/Calendar/CalendarFooterControl.tsx` 與 `CalendarFooterActions.tsx`（放在 `{...actions.*ButtonProps}` 展開之前，呼叫端仍可覆寫）、`packages/react/src/Upload/UploadPictureCard.tsx` 的五個工具鈕、`packages/react/src/Pagination/PaginationJumper.tsx` 的確認鈕；Vue 對應 `packages/vue/calendar/calendar-footer-control.vue`、`calendar-footer-actions.vue`、`packages/vue/upload/upload-picture-card.vue`、`packages/vue/pagination/pagination-jumper.vue`。方向相反的一項：`packages/react/src/ContentHeader/utils.tsx` 第 307–312 行注入的返回鈕是 `component` 為 `'span'` 又帶 `type="button"` 的 Button，`type` 在 span 上不合法，把它拿掉，Vue 的 `packages/vue/content-header/content-header-utils.ts` 同步。走 `fixing-mezzanine` 的跨框架流程，commit 順序 react → vue。
- **使用端看得到的變化**：React 與 Vue：放在 `<form>` 裡的 Calendar／TimePanel footer 按鈕、圖卡工具鈕、分頁跳頁鈕不再誤送出表單；ContentHeader 返回鈕的 span 少一個無效的 `type` 屬性。`@mezzanine-ui/ng` 無變化。
- **風險與注意**：有使用端可能正靠這些按鈕送出表單（屬於依賴缺陷的用法），release note 要寫明。WP-03 對齊 page-header story、WP-12 拿掉 Table 分頁外層之後，會在 page-header 與 table 的報告浮出同一類 `@type` diff，由這包一併收掉，所以這包要排在它們之後重跑一次。
- **驗證**：`yarn parity -- calendar --baseline`、time-panel、upload-picture-card、pagination、content-header、page-header、table，合計少 41 筆（加上屆時已浮出的同類 diff）；`yarn parity:vue` 對同一批元件維持 0。React 與 Vue 的單元測試：這些按鈕有 `type="button"`、在表單內點擊不會送出、footer 的 `*ButtonProps` 仍可覆寫 `type`；返回鈕的 span 沒有 `type`。三套的相關單元測試都要跑，`yarn check` 通過。

### WP-72　React／Vue：收窄 AutoComplete、DatePicker、TimePicker、DateTimeRangePicker 型別上從未使用的 prop

- **狀態**：已合併（PR 595）
- **結果（2026-12-30）**：修正。`onHover`、`onLeave` 沒有移除，改成三個框架都生效（D-46）；DateTimePicker 一併收窄（D-47）。
- **階段**：階段 6 React／Vue 修正線
- **筆數**：25　**工作量**：M　**元件**：auto-complete、date-picker、time-picker、date-time-range-picker
- **Cluster**：`auto-complete-2`（10）、`date-picker-3`（8）、`date-time-range-picker-1`（7）　**附錄**：`families/cascader-autocomplete.md`、`families/pickers.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-12、P-04
- **做法**：收窄 React 與 Vue 的型別，Angular 不動。`packages/react/src/AutoComplete/AutoComplete.tsx`：把 `forceShowClearable`、`hideSuffixWhenClearable`、`isForceClearable`、`onTagClose`、`searchText`、`showTextInputAfterTags`、`suffixAction`、`type`、`warning` 加進 `AutoCompleteBaseProps` 的 Omit 清單，並從兩個 mode 型別刪除 `selector`；Vue 改 `packages/vue/auto-complete/auto-complete.vue`（props 預設值與 `tagClose` emit）與 `auto-complete.types.ts`。`packages/react/src/DatePicker/DatePicker.tsx` 與 `packages/react/src/TimePicker/TimePicker.tsx`：把 `forceShowClearable`、`hideSuffixWhenClearable`、`hoverValue`、`validate` 加進 Omit。`packages/react/src/DateTimeRangePicker/DateTimeRangePicker.tsx`：把 `forceShowClearable`、`hideSuffixWhenClearable`、`hoverValueLeft`、`onCancel`、`onConfirm`、`onHover`、`onLeave` 加進 Omit。Vue 三個 picker 的 `*.types.ts` 同步。走 `fixing-mezzanine` 的跨框架流程，commit 順序 react → vue。
- **使用端看得到的變化**：React 與 Vue：傳了這些本來就無效的 prop（或在 Vue 監聽 `tagClose`）的 TypeScript 專案，升級後會出現型別錯誤；執行期行為不變。`@mezzanine-ui/ng` 無變化。
- **風險與注意**：這是穩定版 React 的型別變嚴，release note 要逐一列出。方向與 pitfall F3、F4「讓它生效」相反，WP-84 要在那兩條補上說明。實作時若發現其中某個 prop 在 Angular 已經生效，停下來問，不要自行決定哪一邊改。已知的相鄰情況：Angular 的 MznDateTimePicker 讓 `forceShowClearable`、`hoverValueLeft` 真的生效，而 React 的 DateTimePicker 忽略它們；兩邊都有宣告所以沒有 diff，不在這包的 25 筆內，記到 `beyond-the-report.md`。MznDateTimePicker 不在本包的四個元件裡，但它的 `forceShowClearable`、`hoverValueLeft` 在 Angular 已經生效而 React 忽略；D-12 的注意事項要求這種情況停下來問，屬 O-46，做本包時一併提出，不擋本包。
- **驗證**：`yarn parity -- auto-complete --baseline`（少 10）、date-picker（少 4）、time-picker（少 4）、date-time-range-picker（少 7）；`yarn parity:vue` 對這四個元件維持 0。`yarn check` 對 react 與 vue 通過，repo 內的 story 與測試不得再傳這些 prop。三套的相關單元測試都要跑。

### WP-73　React／Vue：小型型別修正（Cropper、Radio `segmentedStyle`、DropdownItem `sameWidth`、AlertBanner），以及 Radio 的 `name`

- **狀態**：已合併（PR 595）
- **結果（2026-12-30）**：修正。Radio 的 `name` 依 D-45 補到 React 與 Vue。`RadioGroup` 的 `segmentedStyle` 同樣沒有作用，一併移除；`CropperElementComponent` 型別不保留。`cropper-1` 的 11 個成員移到新匯出的 `CropperElementPropsBase`。
- **階段**：階段 6 React／Vue 修正線
- **筆數**：17（原 16；加上 D-32 移來的 cropper-element `component` 1 筆）　**工作量**：M　**元件**：cropper、cropper-element、radio、dropdown-item、alert-banner
- **Cluster**：`cropper-1`（11）、`cropper-2`（1，cropper-element 的 `component`）、`radio-1`（1）、`radio-2`（1）、`dropdown-item-6`（1）、`alert-banner-3`（2）　**附錄**：`families/upload-cropper.md`、`families/cards-controls.md`、`families/dropdown.md`、`families/feedback.md`
- **門檻**：可直接動工（`cropper-1`、`cropper-2` 的 1 筆、`radio-1`、`dropdown-item-6`、`alert-banner-3`，共 16 筆）；動工前要問：O-05（Radio 的 `name`：移除 Angular 的 input，還是在 React 與 Vue 補上 flat `name`；`radio-2` 的 1 筆等這題。`decisions.md` 訂的提問時點是「做 Radio 前」，Radio 那個 commit 動工前就問）
- **依賴**：無
- **適用決策**：D-12、D-32、D-02（3）、P-04
- **D-32 新增的項目（2026-12-28）**：拿掉 CropperElement 的 `component` prop。React：`CropperElementProps` 不再經由 `ComponentOverridableForwardRefComponentPropsFactory<CropperElementComponent, …>` 帶出 `component`，`CropperElement.tsx` 內層節點固定寫 `<canvas>`，`typings.ts` 的 `CropperElementComponent` 是否保留匯出待實作時確認（它是公開型別）。Vue：`cropper-element.types.ts` 移除 `component`，`cropper-element.vue` 的 `<component :is>` 改成 `<canvas>`。外層 Cropper 的 `component`（`'div' | 'span'`）不動。驗證：`yarn parity -- cropper-element --baseline` 少 1（`input.component`），`yarn parity:vue -- cropper-element` 維持 0；`tools/parity/__tests__/polymorphic-component.test.ts` 裡「CropperElement 仍回報 `component`」的斷言要改成不再回報。
- **做法**：收窄 React 與 Vue 的型別，Angular 不動；走 `fixing-mezzanine` 的跨框架流程，每個元件一個 commit，順序 react → vue。Cropper：`packages/react/src/Cropper/typings.ts` 的 `CropperPropsBase` 只留 `size` 與 `children`，新增 `CropperElementPropsBase extends CropperPropsBase` 承接 11 個 element 成員，供 `CropperElementProps` 與 `cropperProps` 使用；只收窄 `CropperProps` 沒有用，因為 harness 會合併 `CropperPropsBase`。Vue 在 `packages/vue/cropper/` 做同樣的拆分，並從 `cropper.vue` 拿掉沒有作用的 props。Radio：`packages/react/src/Radio/Radio.tsx` 的 `RadioBaseProps` Omit 加入 `segmentedStyle`，Vue 從 `radio.types.ts` 與 `radio.vue` 移除（`packages/vue/radio/radio-group.vue` 也宣告了 `segmentedStyle` 的預設值，它是否同樣沒有作用待實作時確認）。DropdownItem：從 `packages/react/src/Dropdown/DropdownItem.tsx` 的型別與 `Dropdown.tsx` 的轉傳刪除 `sameWidth`，Vue 改 `dropdown-item.types.ts`、`dropdown-item.vue` 與 `dropdown.vue` 的轉傳。AlertBanner：`packages/react/src/AlertBanner/AlertBanner.tsx` 的 `AlertBannerData` 不再帶 `duration` 與 `maxCount`，Vue 的 `alert-banner.types.ts` 同步。Radio 的 `name` 等 O-05。
- **使用端看得到的變化**：React 與 Vue：匯出的 `CropperPropsBase` 縮小，用它標註 element props 的程式要改用新型別；把 `imageSrc`、裁切 callback 傳給外層 `<Cropper>`、對 Radio 傳 `segmentedStyle`、對 DropdownItem 傳 `sameWidth`、對 AlertBanner 傳 `duration`／`maxCount` 都會變成型別錯誤（這些值原本就沒有作用）。`@mezzanine-ui/ng` 無變化；O-05 若選移除 Angular 的 `name`，獨立使用的 `mznRadio` 上的 `name="x"` 會無聲地不再到達原生 input。
- **風險與注意**：`CropperPropsBase` 與 `DropdownItemProps` 是公開匯出的型別，release note 要寫明。Cropper 做完後，cropper 的 API diff 歸零（`component` 已由 WP-28 的規則處理）。MznAlertBannerService 缺 `config({ maxCount })` 是沒有 diff 的另一個缺口，記到 `beyond-the-report.md`。實作時若發現其中某個 prop 在 Angular 已經生效，依 D-12 停下來問。
- **驗證**：`yarn parity -- cropper --baseline`（少 11）、radio（少 1，O-05 後再少 1）、dropdown-item（少 1）、alert-banner（少 2），並重跑 cropper-element；`yarn parity:vue` 對 cropper、cropper-element、radio、dropdown-item、dropdown、alert-banner 維持 0。`yarn check` 對 react 與 vue 通過。三套的相關單元測試都要跑。

### WP-74　React：SelectTrigger 不再把 value 物件洩漏到 div；Vue 拿掉刻意重現的綁定，刪除 5 列 deviation

- **狀態**：已合併（PR 595）
- **結果（2026-12-30）**：修正。Table 的 3 筆（分頁裡的 Select）一起歸零。DEVIATIONS.md 的 5 列已刪除，刪除後沒有浮出其他屬性差異。
- **階段**：階段 6 React／Vue 修正線
- **筆數**：13　**工作量**：M　**元件**：cascader、pagination、select、auto-complete、table
- **Cluster**：`cascader-2`（11）、`pagination-1`（2）　**附錄**：`families/cascader-autocomplete.md`、`families/breadcrumb-slider-pagination-tab.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-13、P-04
- **做法**：這是推翻先前「記為 deviation」的決定。`packages/react/src/Select/SelectTrigger.tsx` 的 `SelectTriggerComponent`（第 22–48 行）沒有解構 `value`，它留在 `restTextFieldProps` 裡被展開到 TextField 的根 `div`，物件字串化後成為 `value="[object Object]"`。在展開到 TextField 之前剔除 `value`；`packages/vue/select/select-trigger.vue` 拿掉為了重現這個洩漏而加的 `:value="value"` 綁定（第 214 行，連同第 175–178 行說明這個綁定的註解）。Angular 不動。走 `fixing-mezzanine` 的跨框架流程，commit 順序 react → vue。接著刪除 `DEVIATIONS.md` 的 select 4 列（Basic、Multiple、With Read Only、With Tree 的 `attr`）與 auto-complete 1 列（Read Only 的 `attr`）。
- **使用端看得到的變化**：React 與 Vue：Select、AutoComplete、Cascader、Pagination 每頁筆數選單的觸發 `div` 少一個無意義的 `value` 屬性，DOM snapshot 會變。`@mezzanine-ui/ng` 無變化。
- **風險與注意**：被刪掉的 5 列是以整個 story 的 `attr` 為單位抑制的，刪了之後那 5 個 story 裡被一起蓋住的其他屬性差異可能浮出，要逐一重跑並依 P-04 標記，歸到對應元件的工作包。WP-12 拿掉 Table 分頁外層之後，table 的報告會浮出同一來源的 3 筆，由這包收掉。
- **驗證**：`yarn parity -- cascader --baseline`（少 11）、pagination（少 2）、select、auto-complete、table；`yarn parity:vue -- select`、auto-complete、cascader、pagination 維持 0。React 單元測試：單選與多選模式下觸發元件的根節點都沒有 `value` 屬性；Vue 做同樣的斷言。三套的相關單元測試都要跑，`yarn check` 通過。

### WP-75　React／Vue：DropdownItemCard 的 `aria-disabled`、Table 表頭欄位順序、TextField story 的 `tabIndex`、Transition 的 Collapse story

- **狀態**：已合併（PR 595）
- **結果（2026-12-30）**：修正與 story 對齊。三個控制欄在 core 都是 40px，所以 colgroup 的順序在畫面上看不出來，測試用不同寬度的 mock 才驗得到。Collapse story 第一次被比到，浮出 2 筆（React 關閉時不渲染，MznCollapse 保留 host），由 WP-61 接手。
- **階段**：階段 6 React／Vue 修正線
- **筆數**：10　**工作量**：M　**元件**：dropdown-item-card、table、text-field、transition
- **Cluster**：`dropdown-item-card-3`（6）、`table-2`（2）、`text-field-2`（1）、`transition-4`（1）　**附錄**：`families/dropdown.md`、`families/table.md`、`families/filter-form-input.md`、`families/overlay.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-11、D-18、P-04、P-06
- **做法**：四項都是修 React，Vue 同一個 PR 跟上，Angular 的元件不動；走 `fixing-mezzanine` 的跨框架流程，commit 順序 react → vue。(1) `packages/react/src/Dropdown/DropdownItemCard.tsx` 的 `<li>` 加上 `aria-disabled={disabled || undefined}`，Vue 改 `packages/vue/dropdown/dropdown-item-card.vue`。(2) React 的表頭與 colgroup 先畫拖曳欄再畫展開欄，本體卻相反：對調 `packages/react/src/Table/components/TableHeader.tsx` 與 `TableColGroup.tsx` 的順序，Vue 改 `packages/vue/table/table-header.vue` 與 `table-col-group.vue`。(3) React 的 TextField「Components Example」story 有鍵盤處理卻沒有 `tabIndex`：在 `packages/react/src/TextField/TextField.stories.tsx` 與 `packages/vue/text-field/text-field.stories.ts` 的 Select-like 欄位補上。(4) 在 `packages/react/src/Transition/Transition.stories.tsx` 與 `packages/vue/transition/transition.stories.ts` 新增 `CollapseStory`（`name: 'Collapse'`），export 名稱與位置要和 Angular 的 `packages/ng/transition/animations.stories.ts` 一致（排在 `ScaleStory` 之後），之後 Angular 的 story 以 React 的寫法為準重新對齊。
- **使用端看得到的變化**：React 與 Vue：停用的下拉選項多出 `aria-disabled="true"`；只有在 `expandable.fixed` 與 `draggable`／`pinnable.fixed` 只設其中一個時，表頭固定欄的位置會改變成與本體一致。兩項 story 變更使用端無感。`@mezzanine-ui/ng` 無變化。
- **風險與注意**：新的 Collapse story 在 React 與 Vue 第一次被比較，Angular 那邊也從「多出的 story」變成逐節點比對，可能帶出新的 DOM diff，依 P-04 標記；MznCollapse 的缺口若因此浮出，歸到 WP-61。story 新增要過 `yarn parity:stories`；不加 `play` 函式。
- **驗證**：`yarn parity -- dropdown-item-card --baseline`（少 6）、table（少 2）、text-field（少 1）、transition（少 1）；`yarn parity:vue` 對這四個元件維持 0；`yarn parity:stories` 通過。React 與 Vue 的單元測試：停用選項有 `aria-disabled`；同時啟用 draggable 與 expandable 時表頭欄位順序等於本體。三套的相關單元測試都要跑，`yarn check` 通過。

### WP-76　React／Vue：單值 Slider 把手的 aria-label 不再帶「-1」

- **狀態**：已合併（PR 595）
- **結果（2026-12-30）**：修正。比預估多 2 筆（With Icon、With Icon Custom Click）。
- **階段**：階段 6 React／Vue 修正線
- **筆數**：7　**工作量**：S　**元件**：slider、table、cropper-element
- **Cluster**：`slider-2`（4）、`table-7`（1）、`cropper-element-2`（2）　**附錄**：`families/breadcrumb-slider-pagination-tab.md`、`families/table.md`、`families/upload-cropper.md`
- **門檻**：可直接動工
- **依賴**：無
- **適用決策**：D-11、P-04
- **做法**：修 React，Vue 同一個 PR 跟上，Angular 不動（`packages/ng/slider/slider.component.ts` 的單值把手已經是 `Slider Handler`）；走 `fixing-mezzanine` 的跨框架流程，commit 順序 react → vue。`packages/react/src/Slider/Slider.tsx` 第 231 行以 `Slider Handler ${index}` 組出 label，單值 slider 的內部 index 是 -1，所以無障礙名稱變成「Slider Handler -1」。改成 index 小於 0 時輸出 `Slider Handler`，range 的兩個把手維持 `Slider Handler 0`／`Slider Handler 1`。Vue 改 `packages/vue/slider/slider.vue` 第 560 行與 `packages/vue/slider/slider.spec.ts` 第 38 行的斷言。table 與 cropper-element 的 3 筆來自 story 內嵌的 Slider，不需要改那兩個元件。
- **使用端看得到的變化**：React 與 Vue：單值 Slider 的螢幕閱讀器名稱從「Slider Handler -1」變成「Slider Handler」；以舊 label 查詢的測試要更新。`@mezzanine-ui/ng` 無變化。
- **風險與注意**：WP-07 修正 Slider 的刻度順序之後，Single story 會再浮出 2 筆同樣的 diff，由這包收掉；這包若先做，WP-07 之後要重跑確認。
- **驗證**：`yarn parity -- slider --baseline`（少 4）、table（少 1）、cropper-element（少 2）；`yarn parity:vue -- slider`、table、cropper-element 維持 0。React 與 Vue 的單元測試：單一把手的 `aria-label` 是 `Slider Handler`，range 的兩個把手不變。三套的 slider 單元測試都要跑，`yarn check` 通過。

### WP-77　平台限制的精確 deviation 列（Section、TextField、Slider、Icon、Button、Checkbox），以及 TextField `noPadding` 改由 host 偵測

- **狀態**：未開始
- **階段**：階段 7 精確 deviation 列與收尾
- **筆數**：11　**工作量**：S　**元件**：section、text-field、slider、icon、button、checkbox
- **Cluster**：`section-2`（3）、`text-field-3`（3）、`slider-4`（2）、`icon-1`（1）、`button-3`（1）、`checkbox-3`（1）　**附錄**：`families/page-chrome.md`、`families/filter-form-input.md`、`families/breadcrumb-slider-pagination-tab.md`、`families/cards-controls.md`
- **門檻**：可直接動工
- **依賴**：WP-29（`DEVIATIONS.md` 的 api 列先改成比對成員名稱，否則每一列都會蓋住該元件全部同類 diff）；WP-31（Checkbox 的 `change` output 先定案，再寫 checkbox 的 output 列）
- **適用決策**：D-06、D-07、D-09
- **做法**：以 WP-29 定下的格式，在 `DEVIATIONS.md` 寫入下列 10 列，每一列只蓋住寫明的那一個名稱：Section 的 `contentHeader`、`filterArea`、`tab`（ReactNode prop 用投影，D-09）；TextField 的 `hasPrefix`、`hasSuffix`（元件無法得知有沒有投影內容）；Slider 的 `onPrefixIconClick`、`onSuffixIconClick`（函式 input，改成 output 會讓監聽者無聲失去預設的加減行為）；Icon 的 `clickable`（偵測不到 host 上的 click 綁定）；Button 的 `tooltipText`（directive 沒有樣板，內容不能兼作 tooltip）；Checkbox 的 `editableInputChange` output（2026-04-20 已核可，當時只記了 input 那一列）。TextField 的 `noPadding` 不記 deviation，改成修正：從 `packages/ng/text-field/text-field-host.directive.ts` 與 `text-field.component.ts` 移除這個 input，host 在直屬子元素帶有 `mzn-text-field__input-padding` class 時自己加上 no-padding class。
- **使用端看得到的變化**：`[noPadding]` 綁定編譯失敗（repo 內只有 text-field 的 story 在用），拿掉綁定即可，畫面不變；登記到 `breaking-changes.md`。其餘 10 列只是文件，使用端無感。
- **風險與注意**：`noPadding` 的移除屬破壞性，不要單獨發；要併進哪一批 rc 依 O-18 的答案（切法與版本號還沒有決定，這包準備合併時 O-18 若還沒回答就先問）。D-07 的另外兩組不在這包：AutoComplete 的 `onInsert` 在 WP-45、Modal 的 `dialogStyle` 在 WP-29；Tooltip 的列在 WP-43。Slider 的 output 會在函式 input 覆寫預設行為之前先 emit，React 不會，這個行為差異報告看不到，記到 `beyond-the-report.md`。Section 不強制子元件 size 的缺口由 WP-81 處理。
- **驗證**：`yarn parity -- section --baseline`、text-field、slider、icon、button、checkbox，共少 11 筆；每份報告的摘要要列出每一列恰好抑制 1 筆，沒有多蓋。在每個元件暫時多宣告一個假的 input 重跑一次，確認新的差異會被報出（驗證列沒有變回粗粒度），再還原。單元測試：直屬子元素帶 `mzn-text-field__input-padding` 時 host 有 no-padding class、沒有時沒有。

### WP-78　次像素寬度差：CropperElement 的尺寸文字（修 React／Vue）與 Scrollbar 的一行文字（先量測）

- **狀態**：已合併（PR 595）
- **結果（2026-12-30）**：修正與 story 對齊。**量測（2026-12-30，Chromium）**：裁切尺寸文字 React 五個 text node 寬 78.8359px，合併成一個後 78.8125px，等於 Angular；Scrollbar 第 7 行 React 兩個 text node 寬 1974.8047px，Angular 一個 1974.7969px，合併或拆開後數字互換。兩個假設都成立。
- **階段**：階段 7 精確 deviation 列與收尾
- **筆數**：5　**工作量**：S　**元件**：cropper-element、scrollbar
- **Cluster**：`cropper-element-1`（4）、`scrollbar-1`（1）　**附錄**：`families/upload-cropper.md`、`families/cards-controls.md`
- **門檻**：先量測：在真實瀏覽器確認裁切尺寸文字的 1/64px 差來自 text node 切分（一個 text node 與五個 text node 的 `getBoundingClientRect().width`）；先量測：Scrollbar 的 Horizontal Scroll story 第 7 行在兩套 Storybook 的 `childNodes.length` 與寬度，再用 devtools 合併或拆開 text node 重量一次（成因尚未證實）
- **依賴**：無
- **適用決策**：D-11、D-26、P-04
- **做法**：兩項都先量測，結果與預期不同時停下來回報。CropperElement：React 的 `packages/react/src/Cropper/CropperElement.tsx` 把尺寸文字寫成 `{w} ×{' '}{h} px`，產生五個 text node，Angular 是一個；確認成因後把 React 改成單一字串，Vue 的 `packages/vue/cropper/cropper-element.vue` 目前刻意拆成五段來重現 React，一併改成單一 text node，Angular 不動。Scrollbar：十行文字只有第 7 行差 1/64px，推測是 React 的 `{i + 1}. This is…` 產生兩個 text node；量測證實後，在 `packages/ng/scrollbar/scrollbar.stories.ts` 把數字輸出成獨立的 text node 來對齊。量測否定這個假設時，剩下的做法只有在 `tools/parity/compare.ts` 加次像素容差，那需要另外取得核可，不得自行加。
- **使用端看得到的變化**：無（1/64px；React 與 Vue 只是 text node 的切法改變）。
- **風險與注意**：CropperElement 那一項動到已發行的 React 與 Vue，雖然肉眼看不出差別，仍要走跨框架流程。這類差異在 `--baseline` 下會表現成假的 new；遇到時先重跑一次再判斷。
- **驗證**：`yarn parity -- cropper-element --baseline`（少 4）、`yarn parity -- scrollbar --baseline`（少 1）；`yarn parity:vue -- cropper-element` 維持 0。把兩項的量測數字（節點數與寬度）寫進 PR 與 `work-packages.md`。React 與 Vue 的 cropper 單元測試要跑，`yarn check` 通過。

### WP-79　Harness：補上 anchor、form、group、notifier、transition 的 API 檔案對應

- **狀態**：已合併（PR 584，依 P-11 與其他 harness 工作包同一個 PR）
- **結果（2026-12-28，baseline `4f1e8112`）**：浮出 70 筆，都是第一次被比到的 API 差異（解開遮蔽），沒有回歸。O-34 已回答，見 D-33。
  - **anchor（+5）**：`input.autoScrollTo`、`input.disabled`、`input.href`、`input.title`、`output.click`。React 放在每個 `<Anchor>` 上，Angular 放在 `AnchorItemData`。**尚無工作包**；補 Angular 元件還是記精確列，做到 anchor 時問。
  - **form（+0）**：FormField 兩邊的成員完全相同。
  - **group（+6）**：`input.defaultValue`、`input.options`、`input.value`（缺）、`input.size`（多）、`output.change`／`output.valueChange`。值變更改名歸 WP-31／WP-37 那一批（D-03）；其餘歸 WP-21 或 WP-85。
  - **transition（+59）**：每個 directive 的 output 都帶 `on` 前綴（React 的 `enter`…`exited` 對 Angular 的 `onEnter`…`onExited`，Collapse 12 筆、其餘四個各 10 筆，共 52 筆）；缺 `lazyMount` 5 筆；Slide、Translate 缺 `appear` 2 筆。Rotate 完全相同。歸 WP-61（`lazyMount`、`appear`、`entering`／`exiting`）；output 去掉 `on` 前綴是破壞性改名，併入 WP-61 或另開，做到時依 D-01 處理。
  - **notifier**：不比對（D-33），記在 `api.ts` 的 `ANGULAR_API_NOT_COMPARED`。
  - **實作方式**：`tools/parity/api.ts` 的 `ANGULAR_API_PAIRS`，以 story title 最後一段為鍵，查不到才走檔名規則。一份報告有多對時（transition），成員名稱帶配對前綴（`input.Fade.lazyMount`）；單一配對維持原名。對應的檔案不存在時回報 `error`，不會無聲略過。只作用於 Angular 目標。
  - **Vue 仍沒比到的**：form 與 group 在 Vue 目標同樣對不上檔名（React 端找不到 `Form.tsx`、`Group.tsx`），這次沒有動。要不要比照補上，屬 Vue 那一邊的待辦，另外提出。
- **階段**：階段 1 Harness 與規則
- **筆數**：0　**工作量**：M　**元件**：anchor、form、group、notifier、transition
- **Cluster**：無 diff　**附錄**：無
- **門檻**：可直接動工（anchor、form、group）；動工前要問：O-34（notifier 與 transition 沒有一對一的元件檔，要拿哪一對檔案來比）
- **依賴**：WP-00（先有正式起點，才能把浮出的筆數另外記錄）
- **適用決策**：P-07、P-04、P-02
- **做法**：`tools/parity/api.ts` 的 `locateAngularFile` 用 story title 最後一段的 kebab 名稱去找 `<name>.component.ts` 或 `<name>.directive.ts`，`locateReactFile` 找 `<Name>.tsx`；任一邊找不到，`diffApi` 就回傳空結果，報告沒有 `__api__` 區段。五個元件落空的原因：anchor 的 Angular 檔是 `packages/ng/anchor/anchor-group.component.ts`；form 的 title 是「Data Entry/Form」，兩邊實際的元件是 FormField（`FormField.tsx`、`form-field.component.ts`）；group 的 title 是「Data Entry/Checkbox/Group」，實際是 CheckboxGroup（`CheckboxGroup.tsx`、`checkbox-group.component.ts`）；notifier 的 Angular 端是 `notifier.service.ts`，不是元件；transition 的 Angular 端是六個 directive 檔（fade、scale、slide、translate、collapse、rotate）。做法是在 `api.ts` 加一張明列的對應表（報告資料夾名稱對應 React 檔與 Angular 檔），查不到才走現行的檔名規則，並在 `tools/parity/__tests__/` 補測試。anchor、form、group 可以直接做。notifier（service 沒有 input／output）與 transition（React 的 story 元件是 `Transition`，Angular 是 Fade、Scale、Slide、Translate、Collapse 各一檔）要比哪一對，先列出選項請擁有者決定。
- **使用端看得到的變化**：無（只動 harness）。
- **風險與注意**：總數會先上升。第一次跑完後，浮出的差異要逐筆分流到既有或新的工作包，並把各元件浮出的筆數寫進 `work-packages.md`。已知會浮出的：transition 的 output 帶 `on` 前綴、缺 `lazyMount`、缺 `onEntering`／`onExiting`（歸 WP-61、WP-58）；group 的差異歸 WP-21 或 WP-11。anchor 對上之後比的是 React story 的主元件 `Anchor`（`packages/react/src/Anchor/Anchor.tsx`，`AnchorProps` 是兩個型別的 union，帶 `autoScrollTo`、`disabled`、`href`、`onClick`、`title`）與 Angular 唯一的元件 MznAnchorGroup（只有 `anchors`、`className`）；React 另有 `AnchorGroup.tsx`，props 才與 MznAnchorGroup 相同。extractor 不展開 union，實際會浮出幾筆待實作時確認；浮出的若是 React 放在每個 `<Anchor>`、Angular 放在 `AnchorItemData` 的成員，怎麼收屬 O-34（anchor 要比 React 的 `Anchor` 還是 `AnchorGroup`；比 `Anchor` 時多出的成員是補 Angular 元件、還是記精確 deviation）。`DEVIATIONS.md` 那一列寫成 `checkbox-group` 的列對不到 `group` 這個報告資料夾，由 WP-29 改正。form 與 group 的 React 檔目前也找不到，所以 Vue 那邊同樣沒比過這兩個元件；對應表以 target 為條件、預設只作用於 Angular，若要連 React 端的定位一起改，Vue 會第一次比到它們。子元件（MznModalFooter、MznBreadcrumbItem 等）的 API 比對不在這包，屬 O-19。
- **驗證**：`yarn parity:test` 通過；新增的測試斷言五個名稱各自解析到預期的檔案、既有元件（例如 button、date-picker）的解析結果不變。重跑這五個元件的 `yarn parity -- <component>`，確認報告出現 `__api__` 區段。共用程式有變更，跑 `yarn parity:vue:all` 確認 Vue 仍為 0；不是 0 時停下來回報。最後重錄 baseline（P-05）。

### WP-80　`yarn parity:stories` 擴充到 Angular，story 都補齊後加進 CI

- **狀態**：部分合併（PR 584）：本機可跑的腳本已完成；「加進 CI」那一步等下列 story 補齊。O-39 已回答，見 D-34。
- **結果（2026-12-28）**：`yarn parity:stories:ng`（`check-story-parity.mjs --target ng`）回報 9 個問題；原本的 `yarn parity:stories`（Vue，CI 在跑的那一個）仍是 0。
  - **缺少（React 有、Angular 沒有）**：calendar `RangeCalendarDisabledInRange`；date-picker `NearViewportEdge`；date-range-picker `DisabledInRangeBehavior`、`HoverRangeSelection`（以上 WP-64）；table `VirtualScrolling`（WP-69）。
  - **多出（Angular 才有）**：pagination `PaginationItemPlayground`、`PaginationJumperPlayground`、tab `TabAPI`、`TabItemAPI`（WP-38）；table `VirtualScrollingInDevelopment`（WP-69）；transition `CollapseStory`（WP-75）；**textarea `Types`**（2026-12-23 的靜態比對沒有列到，**尚無工作包**）。
  - **已處理**：AutoComplete 的 `CaseSensitivity` 移到 `ReadOnly` 之後，順序與 React 相同。`WithNextImageComponent` 由 `DEVIATIONS.md` 2026-04-18 那一列涵蓋，不回報。
  - **實作方式**：可測試的部分拆到 `tools/parity/story-parity.mjs`（`parseStories`、`compareStories`、`unportedStories`），`check-story-parity.mjs` 只剩 CLI。title 改成讀 default export 的 meta。允許清單只有 D-18 的兩項（`Internal/Picker` 整個 title、Input 的 `FormBinding`），寫在 CLI 的 `ANGULAR_ONLY`。Angular 目標不做 Vue 那一項「meta 要有 `component`」的檢查。
- **階段**：階段 1 Harness 與規則
- **筆數**：0　**工作量**：M　**元件**：全部 story 檔（`packages/ng`）
- **Cluster**：無 diff　**附錄**：無
- **門檻**：可直接動工（本機可跑的腳本、D-18 的允許清單、AutoComplete 的 export 順序）；動工前要問：O-39（`Feedback/MediaPreviewModal` 的 `WithNextImageComponent` 是 React 有、Angular 刻意不移植的 story，`DEVIATIONS.md` 2026-04-18 已核可不移植；P-06 的允許清單只提到 D-18 保留的 Angular 專屬 story，這一項要不要也列進允許清單）
- **依賴**：加進 CI 的最後一步依賴 WP-12（Table 的 `LoadingWithRecordCallbacks`）、WP-38（Tab、Pagination 各 2 個隱藏 story 與 Input 的 Form Binding）、WP-64（4 個 picker／calendar story）、WP-69（`VirtualScrolling`）、WP-75（Collapse story 補到 React 與 Vue）。本機可跑的部分不依賴任何工作包
- **適用決策**：P-06、D-18
- **做法**：`tools/parity/check-story-parity.mjs` 目前只走 `packages/vue`，比對 title、story export 的集合與順序。加上對 `packages/ng` 的同一套檢查，並放一張明列的允許清單，每一項註明依據：Angular 專屬而保留的 `Data Entry/Input` 的 `FormBinding` 與 `Internal/Picker` 的 7 個 story（D-18）。React 有而 Angular 刻意不移植的 `Feedback/MediaPreviewModal` 的 `WithNextImageComponent` 會被腳本列為缺少，它要不要進允許清單等門檻那一題；回答之前這一筆留在本機檢查的輸出裡。CI 的 `.github/workflows/test.yml` 已經在跑 `yarn parity:stories`，所以 Angular 的檢查先做成另外的入口（例如旗標或另一個 script），只在本機跑；等下列項目都處理完，最後一步才把它加進 CI 的必過項目。2026-12-23 靜態比對的結果：Angular 缺 `NearViewportEdge`、`DisabledInRangeBehavior`、`HoverRangeSelection`、`RangeCalendarDisabledInRange`、`LoadingWithRecordCallbacks`、`VirtualScrolling`、`WithNextImageComponent`；Angular 多出 `LoadingWithRowState`、`VirtualScrollingInDevelopment`、`PaginationItemPlayground`、`PaginationJumperPlayground`、`TabAPI`、`TabItemAPI`、`CollapseStory`；`Data Entry/AutoComplete` 的 export 順序與 React 不同，在這包直接把 Angular 的順序改成 React 的。
- **使用端看得到的變化**：無。
- **風險與注意**：腳本用檔案裡第一個 `title:` 當 story title；Table 的 story 檔兩邊都先遇到欄位定義的 `title: 'Name'`，目前剛好配得上，擴充時改成讀 default export 的 meta 並補測試。腳本以 regex 解析 CSF 3，不要把 story 遷移到 CSF 4。`Internal/Picker`（`packages/ng/picker/picker.stories.ts`）在 React 沒有對應的 title，瀏覽器 parity 完全看不到它，允許清單是它唯一的紀錄。Angular 的 AutoComplete 資料夾是 `packages/ng/autocomplete/`（沒有連字號），story 檔是 `autocomplete.stories.ts`；兩邊的差別只有 `CaseSensitivity` 的位置（React 排在 `ReadOnly` 之後，Angular 排在最後）。CI 那一步合併後，根目錄 `CLAUDE.md` 第 76 行「Vue 與 Angular 必須鏡像同名 story（`yarn parity:stories` 會檢查）」那一句才成立；在那之前要不要先改寫，屬 WP-84 的待確認事項。WP-45 也改 `autocomplete.stories.ts`，兩包不要同時進行。
- **驗證**：在 `tools/parity/__tests__/` 補測試：缺少、多出、順序不同、允許清單四種情況；`yarn parity:test` 通過。本機跑 Angular 的檢查，輸出恰好是上面列的缺口。原本的 `yarn parity:stories`（Vue）結果不變。加進 CI 之前，本機的 Angular 檢查要是 0 個問題。

### WP-81　父層 size 的 DI token：Section、PageHeader、FilterArea

- **狀態**：已合併（PR 598，2026-12-31；WP-14、WP-19、WP-25、WP-81 共用）
- **結果（2026-12-31，baseline `21804712`，445 筆）**：原本就沒有 diff，做完也沒有新增。Section 與 PageHeader 強制覆寫，FilterArea 只補沒有設定的（D-30、D-17）。
  - **改了 `size` 預設值的元件**：Autocomplete、Cascader、Checkbox、ContentHeader、DatePicker、DateRangePicker、DateTimePicker、DateTimeRangePicker、FilterArea、Input、MultipleDatePicker、Radio、RadioGroup、Select、TextField、TimePicker、TimeRangePicker、Toggle。input 沒有設定時是 `undefined`，沒有父層時解析結果仍是 `main`。
  - **一起修正**：Radio 與 Checkbox 自己設的 `size` 在群組裡沒有作用，React 會採用。
  - **瀏覽器**：Section、PageHeader、Description、ResultState 的每個 story，三個框架裡 Badge、Button、ContentHeader、FilterArea、TextField 的 size、字級與高度都相同。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：0　**工作量**：L　**元件**：section、page-header、filter-area、content-header，以及會放進 FilterArea 的欄位元件（input、select、auto-complete、各 picker 等）
- **Cluster**：無 diff　**附錄**：`families/page-chrome.md`（`section-2`、`description-1` 的說明）、`families/filter-form-input.md`
- **門檻**：可直接動工（token 見 D-60）
- **依賴**：WP-25（Description 先建立同一套機制：父層提供 token、只作用於直屬子元素）；WP-06（FilterArea、Form、Input 的 story 先對齊）
- **適用決策**：D-17、P-02、D-30
- **做法**：沿用 WP-25 的機制（先例是 `packages/ng/button/button-group.token.ts` 的 `MZN_BUTTON_GROUP`）：父層提供 token。Section 與 PageHeader 照 React 強制覆寫（D-30）：直屬子元件不論自己有沒有設 size 都採用父層的值，PageHeader 並比照 React 在子元件設了其他 size 時印出警告；FilterArea 維持「直屬子元件沒有自己設 size 時才讀取」（D-17）。token 要能表達這兩種。Section 提供 `sub` 給直屬的 MznContentHeader 與 MznFilterArea（React：`packages/react/src/Section/Section.tsx` 第 86、96 行的 `cloneElement(…, { size: 'sub' })`，不看子元件自己的值）；PageHeader 提供 `main` 給直屬的 MznContentHeader（React：`packages/react/src/PageHeader/PageHeader.tsx` 第 64–75 行，子元件自己設了別的 size 時印出警告並覆寫成 `main`）；FilterArea 已經有 `MZN_FILTER_AREA_CONTEXT`（`packages/ng/filter-area/filter-area-context.ts`），MznFilter 也算出了 `contextSize`，但欄位元件沒有讀它，改成讓放在 `mznFilter` 內 `mznFormField` 直屬位置的欄位元件在自己沒設 size 時採用。React 的 FilterArea 正是「欄位自己有 size 就不覆寫」（`packages/react/src/FilterArea/Filter.tsx` 第 121–140 行，只處理 FormField 的直屬 children），所以這一處照 D-17。為了分辨「沒設定」，相關元件的 `size` 要從有預設值改成 `input<… | undefined>(undefined)` 加一個解析後的 computed（MznContentHeader、MznFilterArea、MznInput、MznSelect、MznAutocomplete、各 picker 目前都預設 `'main'`）；要改哪些欄位元件，在實作時列出並寫進 PR。Angular 的 story 中手寫的 size，凡是 React 的 story 沒寫的就拿掉。
- **使用端看得到的變化**：現有畫面中沒有指定 size 的子元件會跟著父層改變：Section 裡沒設 size 的 ContentHeader 與 FilterArea 變成 sub；FilterArea 設為 sub 時，裡面沒設 size 的欄位變成 sub。Section、PageHeader 裡自己設了其他 size 的 ContentHeader、FilterArea，設定會失效。沒有 API 被移除。
- **風險與注意**：必須限制在直屬子元素，React 只注入直屬 child；token 會到達所有後代，要用 host 的父子關係判斷。這三處沒有 diff，報告不會告訴你做對了沒有。`size` 的預設值改成 undefined 會動到很多常用元件，每個元件的解析結果在沒有父層時必須仍是 `'main'`。Section 與 PageHeader 是強制覆寫，子元件自己設的 size 會無聲失效，要寫進 `breaking-changes.md`。
- **驗證**：單元測試（每一處各一組）：直屬子元件沒設 size 時採用父層的值；巢狀更深一層的同類元件不受影響；父層之外的元件不受影響；子元件自己設了 size 時，Section、PageHeader 仍採用父層的值（D-30），FilterArea 採用子元件自己的值（D-17）。真實瀏覽器：Section、PageHeader、FilterArea 的 story 在 main 與 sub 各看一次，與 React 對照。`yarn parity -- section --baseline`、page-header、filter-area、content-header、input、select、auto-complete、form 都要 +0 new：拿掉 story 裡手寫的 size 之後仍然沒有新的 diff，本身就是 token 有作用的證據。

### WP-82　預設值對齊 React（其他工作包沒涵蓋的項目）

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：0　**工作量**：M　**元件**：table、auto-complete、page-footer、dropdown-item-card、pagination、modal、tooltip、popper、media-preview-modal
- **Cluster**：無 diff　**附錄**：`families/cascader-autocomplete.md`、`families/page-chrome.md`、`families/dropdown.md`、`families/breadcrumb-slider-pagination-tab.md`、`families/overlay.md`、`families/feedback.md`（各檔的「報告看不到的差異」）
- **門檻**：可直接動工（下列 7 項）；動工前要問：O-14（popper `disablePortal` 與 media-preview-modal `disableCloseOnBackdropClick` 這兩個先前核可保留的預設值是否也改）；動工前要問：O-35（Tooltip 的 `tooltipDisablePortal` 預設 false，React 的 `disablePortal` 預設 true；這一項不在 D-16 的清單內，而且牽涉 pitfall F10 的固定欄遮蓋問題）
- **依賴**：WP-45（AutoComplete 的 `clearable` 在那一包，同一個元件檔）；WP-47（PageFooter 同一個元件檔）；WP-43（Tooltip 的前綴名稱與精確列）；WP-37（Pagination 的 output 改名動同一組檔案）
- **適用決策**：D-16、D-01、D-23
- **做法**：每一項都已對照過兩邊的程式。(1) Table 欄位標題選單：`packages/ng/table/table.component.ts` 用 `tm.placement ?? 'bottom-end'`，React 的 `TableColumnTitleMenu` 不給預設值、落到 Dropdown 的 `bottom-start`；改成 `bottom-start`，並修正 `packages/ng/table/table-types.ts` 的 `@default`。操作欄下拉的 `'bottom-end'` 兩邊相同，不動。(2) AutoComplete `searchDebounceTime`：`input(0)` 改成 300。(3) PageFooter `supportingActionType`：預設 `'button'` 改成不設定，按鈕不再輸出 `type`。(4) DropdownItemCard `toggleCheckedOnClick`：未設定時視為 true（目前只有明確為 true 才切換）；MznDropdown 轉傳的同名 input 待實作時確認是否要跟著改。(5) PaginationJumper `pageSize`：`input(10)` 改成 5。(6) MznModalFooter 的 `cancelText`、`confirmText`：移除 `'取消'`、`'確認'` 預設值。(7) Tooltip `tooltipMouseLeaveDelay`：單位從毫秒改成秒，預設 100 改成 0.1，名稱依 D-23 保留前綴。AutoComplete 的 `clearable` 由 WP-45 處理，不在這包。實作時發現清單外的預設值差異，照同一原則處理並在 PR 列出。
- **使用端看得到的變化**：欄位標題選單改成靠左對齊展開；AutoComplete 的搜尋多了 300ms 防抖；PageFooter 的 supporting 按鈕在 `<form>` 裡會變成送出鈕，除非明確設 `supportingActionType`；multiple 模式的 DropdownItemCard 點整列就會切換勾選；獨立使用的 PaginationJumper 沒給 `pageSize` 時總頁數以每頁 5 筆計算；MznModalFooter 沒給文字時不再顯示「取消」「確認」；`[tooltipMouseLeaveDelay]="300"` 這類寫法要改成 `0.3`，否則 tooltip 會晚 300 秒才關。每一項都要進 `breaking-changes.md` 與 release note。
- **風險與注意**：這些改動沒有任何 diff，也不會編譯失敗，使用端只會在畫面或行為上發現，release note 是唯一的通知管道；Tooltip 的單位變更最容易被忽略。PageFooter 那一項是照 React 把按鈕變成會送出表單，依 D-16 照做。門檻的兩題沒回答之前，popper、media-preview-modal、Tooltip 的 portal 預設值不動；O-14 若決定也改，`DEVIATIONS.md` 的 popper `default` 列與 media-preview-modal 那一列要一併刪除。
- **驗證**：每一項補一個單元測試斷言新的預設行為（不設 input 時的結果），並更新原本斷言舊預設值的測試。`yarn parity -- table --baseline`、auto-complete、page-footer、dropdown-item-card、pagination、modal、tooltip 都要 +0 new。真實瀏覽器：欄位標題選單的展開方向、AutoComplete 輸入後的請求次數、tooltip 離開後約 0.1 秒關閉、沒給文字的 ModalFooter。

### WP-83　開啟狀態的瀏覽器檢查表

- **狀態**：未開始
- **階段**：階段 7 精確 deviation 列與收尾
- **筆數**：0　**工作量**：L　**元件**：所有互動與浮層元件（清單見 `beyond-the-report.md`）
- **Cluster**：無 diff　**附錄**：無
- **門檻**：可直接動工
- **依賴**：每張檢查表依賴該元件的最後一個工作包；最後的總檢查依賴其餘全部工作包
- **適用決策**：P-02、D-28
- **做法**：harness 快照時，Modal、Drawer、Dropdown、Select、Tooltip、各 picker、Cascader、Popper、MediaPreviewModal、Navigation、Breadcrumb、Message 的 story 都是關閉的，報告歸零對開啟後的 DOM 沒有任何保證。每個互動或浮層元件一張檢查表，模板與元件清單在 `.claude/skills/ng-parity-campaign/beyond-the-report.md`。程序：某個元件的最後一個工作包合併時，在 React（:6006）與 Angular（:6007）兩套 Storybook 打開同一個 story 的開啟狀態，逐項對照 DOM 結構、ARIA 屬性、位置、進場與離場動畫、鍵盤操作、點擊外部關閉，把結果填進該元件的檢查表。全部工作包完成後再整輪做一次總檢查，因為共用元件後來的變更可能影響先前檢查過的元件。
- **使用端看得到的變化**：無。
- **風險與注意**：檢查靠人工紀錄，之後不會自動防回歸；要自動防回歸得擴充 harness（預設開啟的 story、子元件 API 比對、Angular argTypes 比對），那些屬於後續提案，報告接近歸零時依 O-19 逐項問，不在這包做。檢查時發現的差異不能只記在表上：是這次修正造成的回歸，就在同一個 PR 修掉；是既有的行為缺口，就登記到 `beyond-the-report.md` 的非 diff 待辦表；需要擁有者決定的，列為新的待確認事項。React 自己的 bug 依 D-28 不納入，只記重現方式。
- **驗證**：完成的定義：`beyond-the-report.md` 清單上的每個元件都有一張填完的檢查表，每一項不是「相同」就是連到一筆待辦或待確認事項；每張表記下檢查日期與當時的 commit；`work-packages.md` 記錄每個元件檢查表的完成狀態與總檢查的日期。

### WP-84　規則文件更新：SKILL、`CLAUDE.md`、`DEVIATIONS.md` 檔頭、pitfalls

- **狀態**：未開始
- **階段**：階段 7 精確 deviation 列與收尾
- **筆數**：0　**工作量**：M　**元件**：無（文件）
- **Cluster**：無 diff　**附錄**：無
- **門檻**：可直接動工（決策明文要求的修改：D-04 的命名表、D-05 的 `.observed` 寫法、D-08 的兩條明列例外、D-20 的 `fadeProps` 例外；以及其餘隨實作同步的說明）；動工前要問：O-40（根目錄 `CLAUDE.md` 是擁有者的規則檔，決策明文要求修改的只有 D-20 那一句；第 45 行「只抑制明列的三元組」在 D-06 之後不再正確、第 76 行「`yarn parity:stories` 會檢查」目前對 Angular 不成立，這兩處要不要改、什麼時候改）
- **依賴**：每一項文件修改跟著實作該規則的 PR 一起合併：WP-29（名稱比對）、WP-27 與 WP-28（harness 兩條窄規則）、WP-30（`clicked`）、WP-53 或 WP-59（`.observed` 的第一個實作）、WP-63（`fadeProps`）、WP-80（`parity:stories`）、WP-66（F19）、WP-72（F3、F4）、WP-25 與 WP-81（父層 DI token）、WP-77（D-09 的投影例外）
- **適用決策**：D-03、D-04、D-05、D-06、D-08、D-09、D-12、D-17、D-20、P-04、P-06
- **做法**：這包不是一個 PR，而是一張追蹤表，確認下列修改都跟著對應的 PR 落地。決策原文明寫要改文件的只有 D-04、D-05、D-08、D-20 四題；其餘各項是讓規則文件不與已定的決策矛盾的同步修改，每一項都要在對應 PR 的內文列出。`.claude/skills/architecting-angular-components/SKILL.md`：「Output 命名規範」的表目前只有 `onChange`→`change` 等六列，要補上 `onClick`→`clicked`（D-04）、值變更類一律用 React 名稱而不用 `xxxChange`（D-03；accordion `expandedChange` 與 textarea `valueChange` 的去留等 O-15，回答之前不要寫成已經沒有例外）、函式型別的 `xxxOnYyy` 對應 output `xxxYyy` 與 `component` 的白名單（D-08）；新增一節說明用 `EventEmitter.observed` 鏡像「有沒有傳 handler」是標準寫法，以及切換要用 `@if` 分支（D-05）；例外第 1 點補上「`prefix`／`suffix` 以外的 ReactNode prop 也用投影，每個 slot 記一列精確 deviation」（D-09）；刪除例外第 3 點（`fadeProps`）、checklist 第 6 點的「無對應 lib 寫 deviation」與參考實作那一行的「除 `fadeProps` deviation」（D-20）；補上父層用 DI token 提供值、只作用於直屬子元素的做法（D-17）。根目錄 `CLAUDE.md`：第 55 行的例外清單拿掉 `fadeProps`（D-20 明文要求）。第 45 行「只抑制明列的 `(component, story, kind)` 三元組」在 WP-29 之後不再正確（api 列改以成員名稱比對，D-06）、第 76 行「`yarn parity:stories` 會檢查」在 WP-80 進 CI 之前對 Angular 不成立；這兩處沒有決策明文要求修改，等門檻那一題的答案，回答之前不動。`DEVIATIONS.md` 檔頭：說明 api 列的名稱欄怎麼寫、一列只蓋住一個名稱，並修正 `ignored` 那一段以三元組為前提的說明。`.claude/skills/fixing-mezzanine/`：`SKILL.md`、`verification.md`、`pr-template.md` 的「`+0 new`」改成 P-04 的逐筆標記規則；`pitfalls.md` 新增這次踩到的陷阱（與原生事件同名的 output 會讓處理函式跑兩次、樣板綁定一定會讓 `.observed` 為真），F19 在 WP-66 之後更新，F3、F4 補上「元件從不使用的 prop 改為收窄型別」（D-12）。
- **使用端看得到的變化**：無（專案內的規則文件）。
- **風險與注意**：文件比程式先改或後改都會讓下一個 session 讀到錯的規則，所以每一項綁在實作的 PR 上，不集中成一個文件 PR。根目錄 `CLAUDE.md` 的 `storybook-skills` 區塊由 Storybook 自動維護，不要改。這些文件屬於規則與紀錄，用繁體中文；`fixing-mezzanine` 的檔案目前是英文，沿用該檔既有的語言。
- **驗證**：每個相關 PR 的檢查清單加一項「規則文件已同步」。campaign 收尾時逐項核對這張追蹤表，並在這些文件搜尋 `fadeProps`、`三元組`、`+0 new`、`xxxChange`，確認沒有殘留與 `decisions.md` 相反的說法。

### WP-85　被粗粒度 deviation 列遮住的 API 差異（Input 以外）

- **狀態**：未開始
- **階段**：階段 4 破壞性 API 批次（批 C 移除自創 API、.observed、預設值）
- **筆數**：0（WP-29 之後浮出 34 筆：textarea 6、checkbox 5、upload 4、accordion 3、dropdown 3、card-group 2、four-thumbnail-card 2、single-thumbnail-card 2、media-preview-modal 2、select 2、clear-actions 1、description-title 1、date-time-picker 1）　**工作量**：L　**元件**：textarea、checkbox、upload、accordion、dropdown、card-group、four-thumbnail-card、single-thumbnail-card、media-preview-modal、select、clear-actions、description-title
- **Cluster**：無 diff（目前被既有的列整列抑制；Input 的 21 筆屬 WP-54）　**附錄**：`families/cards-controls.md`、`families/upload-cropper.md`、`families/filter-form-input.md`（各檔的「報告看不到的差異」）
- **門檻**：可直接動工（下列「改寫成精確列」與「修正」兩類）；動工前要問：O-15（accordion `expandedChange` 與 textarea `valueChange` 是否依 D-03 改名）；動工前要問：O-36（Checkbox 的 `hint`、`detached`、`error`）、O-37（textarea 的 `readonly`）、O-38（description-title 的 `text`），見做法
- **依賴**：WP-29（列改成比對成員名稱後這些差異才會浮出，精確列也才寫得出來）；WP-27（thumbnail card 的 `personalActionOnClick` 由 harness 規則對應）；WP-54（Input 的 `readonly`、`inputId` 怎麼處理，textarea 比照）；WP-31（Checkbox 的 `change` output）；WP-63（date-time-picker 的 `fadeProps`）
- **適用決策**：D-06、D-01、D-02、D-03、D-08、D-09
- **做法**：2026-12-23 以 harness 的 extractor 靜態列出被遮住的名稱，逐一分類如下。改寫成精確列（已核可，屬平台限制或投影例外）：accordion `actions`（投影）；card-group `loadingType`／`cardType`；dropdown `anchor` 與 `open`／`opened`（input 與 output 不能同名）；upload `uploadHandler`（`onUpload` 需要回傳值）；clear-actions 與 select 的 `aria-label` alias；textarea 的 `placeholder`、`rows`、`textareaId`（host 是外框 `div`，原生屬性到不了內層）。由其他工作包收掉、這包只確認列已刪除：four-thumbnail-card 與 single-thumbnail-card 的 `personalActionOnClick`／`personalActionClick`（WP-27 的規則，4 列退場）；date-time-picker `fadeProps`（WP-63）。要修正：upload 的 `filesChange` 改名為 `change`（D-03，host 內有原生 file input，要擋下冒泡的原生 `change`），並移除註明為相容用途、等同 `upload` 的 `fileSelect`（`packages/ng/upload/upload.component.ts` 第 458–459 行；D-01，React 的等價寫法是 `onUpload`）；media-preview-modal 補上 `backdropClassName` 與 `container` 兩個 input（加法，MznModal 已有同名 input）；select 補上 `renderValue` 函式 input（加法）；checkbox 補上 `defaultChecked` 與 `inputProps`（加法，MznRadio 已有這兩個 input）；checkbox 宣告了卻沒被讀取的 `error`（`packages/ng/checkbox/checkbox.component.ts` 第 329 行）符合 D-02 第 1 類的原則，但不在該題列舉的範圍內，去留等 O-36。等 O-15：accordion 的 `change`／`expandedChange`、textarea 的 `valueChange`。待確認（O-36、O-37、O-38）：checkbox 的 `hint`（會渲染提示文字，React 沒有，屬 D-02 第 3 類）與 `detached`（MznCheckboxGroup 內部的全選 checkbox 在用，能否改成不公開的內部機制）；textarea 的 `readonly`（那一列的理由是避免破壞性改名，與 D-01 相反，是否改成 `readOnly`）；description-title 的 `text`（已核可的便利 input，React 只收 children，是否依 D-02 移除）。回答之前：textarea 的 `readonly` 與 description-title 的 `text` 各有一列已核可的列（2026-11-11、2026-04-16），由 WP-29 改寫成精確列保留；checkbox 的 `hint`（第 332 行）與 `detached`（第 401 行）沒有核可過的列，不新增 deviation，diff 留在報告裡。
- **使用端看得到的變化**：`(filesChange)` 要改成 `(change)`，`(fileSelect)` 要改成 `(upload)`，`[error]` 綁在 `mznCheckbox` 上的要拿掉（本來就沒有作用）；這三項登記到 `breaking-changes.md`。MznMediaPreviewModal、MznSelect、MznCheckbox 多出與 React 同名的選填 input。其餘視 O-15 與四題新待確認事項的答案而定。
- **風險與注意**：media-preview-modal 現有那一列記的是 `disableCloseOnBackdropClick` 的預設值，卻用了會抑制 diff 的 `input` 種類，應改成 `default` 種類（不抑制任何 diff），要不要連預設值一起改由 O-14 決定。checkbox 現有的 7 列描述的都是 `editableInput` bundle 裡的欄位，不是任何一個被遮住的頂層名稱，WP-29 改寫時要確認這些列在名稱比對下還有沒有對應的 diff；沒有對應 diff 的列依 D-31 換成不抑制的 kind 留作紀錄。alias 的列要寫哪個名稱，取決於 WP-29 的 extractor 讀到的是欄位名還是 alias。upload 的報告另有被 WP-42 解開的 DOM diff，兩包的 new 要分開標記。
- **驗證**：WP-29 合併後先重跑這 12 個元件，確認浮出的名稱與上面的清單一致，有出入就更新這張卡。每完成一項，`yarn parity -- <component> --baseline` 對應的 `__api__` 行消失，或由恰好一列精確列抑制。單元測試：upload 的原生 `change` 事件不會讓 `(change)` 的處理函式跑兩次；`renderValue` 決定觸發鈕顯示的文字；`backdropClassName` 與 `container` 轉到 backdrop；`defaultChecked` 只影響初始狀態；`inputProps` 的屬性到達原生 input。

### WP-86　MznDropdown：關閉時按方向鍵會開啟清單

- **狀態**：已合併（PR 593，2026-12-30）
- **結果（2026-12-30，與 WP-10 同一個 PR）**：0 筆，總數不變。套件內每一個使用 MznDropdown 的元件都接上了：AutoComplete、BaseCard、ThumbnailCardInfo、Drawer、Input 的 select 按鈕、NotificationCenter、Table（標題選單、列操作、批次操作）、每頁筆數下拉。每頁筆數下拉自己的 keydown 處理已移除。
  - **user menu 的 keydown 處理保留**：React 的 user menu 在 `disabled` 時方向鍵仍會開啟，MznDropdown 不會，收回會改變行為。
  - **stories**：dropdown、button、accordion、page-header、content-header 補上 `(visibilityChange)`。Section 的 story 把 `[open]` 固定為 false，點擊也打不開，不在這次處理。
  - **驗證**：每個使用處都有方向鍵的測試。Chromium 對照三個 Storybook 的卡片、表格（分頁、列操作、批次操作）、Drawer、NotificationCenter、Input、Dropdown，操作結果相同。Table 標題選單的觸發圖示在三個框架都不能聚焦，鍵盤到不了。
  - **AutoComplete**：鍵盤操作另外全部對齊 React，並修正 React 與 Vue 的兩個誤選（D-41）。Chromium 逐步對照單選、多選、inside、可建立、載入更多的 story，開關、焦點、標示與選取結果都相同。
- **階段**：階段 5 功能補齊
- **筆數**：0　**工作量**：M　**元件**：dropdown（連帶檢查 pagination、navigation、select、auto-complete、input 的 select button）
- **Cluster**：無 diff（報告只比關閉後的靜態 DOM）　**附錄**：無；缺口記在 `beyond-the-report.md`
- **門檻**：可直接動工（O-47 已回答，見 D-36）
- **依賴**：無
- **適用決策**：D-35、D-36
- **做法**：對照 `packages/react/src/Dropdown/Dropdown.tsx` 的 `handleBuiltinKeyDown`：清單關閉時，在觸發元素按 `ArrowDown` 或 `ArrowUp` 會 `preventDefault` 並開啟；IME 組字中，或 `activeIndex` 由外部控制時不處理。Angular 目前擋在兩處：`packages/ng/dropdown/dropdown.component.ts` 的 `onHostKeyDown` 在 `open()` 為 false 時直接返回；轉發 anchor keydown 的 effect 也只在開啟時掛監聽。依 D-36，關閉時按方向鍵發一次 `visibilityChange(true)`；父層因此把 `open` 設為 true 時，transition detector 不再重複發 `visibilityChange`，但 `opened` 照常發。父層沒有開啟時，下一次按鍵要能再請求一次。MznPaginationPageSize 與 MznNavigationUserMenu 各自有一段同樣用途的 keydown 處理，本包完成後能收回就收回。
- **使用端看得到的變化**：焦點在觸發元素、清單關閉時按方向鍵，會收到一次 `visibilityChange(true)`；用它同步 `open` 的使用端就會開啟清單。只綁 `(close)` 的使用端要補綁定。已登記在 `breaking-changes.md` 第 8a 節。
- **風險與注意**：同一次按鍵可能同時經過 host 與 anchor 的監聽，也可能已被外層元件（AutoComplete、每頁筆數下拉、user menu）處理過，要靠 `event.defaultPrevented` 避免開兩次。`disabled` 時不開啟（Angular 現有的行為）。套件內已綁 `(visibilityChange)` 的地方要逐一確認能分辨請求與已開啟：user menu 的 `onOpenChanged` 收到 true 會直接發 `opened`，MznAutocomplete 有 `onDropdownVisibilityChangeFromInline`，`tag.stories.ts` 收到任何值都呼叫 `closeDropdown()`。底部載入列捲動不在本包（D-35 不納入）。
- **驗證**：單元測試寫在 `packages/ng/dropdown/dropdown.component.spec.ts`：關閉時 `ArrowDown`、`ArrowUp` 各請求開啟一次；父層開啟後 `visibilityChange` 總共只發一次、`opened` 發一次；父層沒開啟時再按會再請求；IME 組字中、`disabled`、`activeIndex` 受控、事件已被處理時不請求；其他按鍵不開啟；開啟後的既有鍵盤行為不變。連同 pagination、navigation、select、autocomplete、input 的 spec 一起跑。真實瀏覽器對照 React 操作一次，填進 WP-83 的 Dropdown 檢查表。`yarn parity -- dropdown --baseline` 與上列使用處為 +0 new。`yarn check --templates` exit 0。

### WP-87　MznNavigationUserMenu 補上 `inputPosition`、`isMatchInputValue` 與四個 `scrollbar*` input

- **狀態**：已合併（PR 593，2026-12-30）
- **結果（2026-12-30，與 WP-10 同一個 PR）**：0 筆，總數不變。六個 input 都轉給 MznDropdown，預設值相同。
  - **`inputPosition="inside"`**：按鈕的位置與尺寸和 React 相同。對照時發現 React 在這個模式會弄丟焦點，三個框架一起修正（D-39），所以這個 PR 也動到 React 與 Vue。
  - **驗證**：Chromium 對照 React：`scrollbarDisabled` 的清單尺寸相同；`inside` 的 Tab、Enter、Space、方向鍵、Escape 結果相同。選取後 Angular 會關閉、React 保持開啟，是 D-28 的決定。
- **階段**：階段 2 不必再問的 Angular 修正
- **筆數**：0　**工作量**：S　**元件**：navigation
- **Cluster**：無 diff（`navigation` 的報告不比子元件的 API）　**附錄**：無；缺口記在 `beyond-the-report.md`
- **門檻**：可直接動工
- **依賴**：無。與 WP-18 同一個家族但不同檔案；兩包都會重跑 navigation 的報告，不要同時進行。
- **適用決策**：D-35；`decisions.md` 第五節「React 有 bundle 或 flat prop、Angular 缺少」
- **做法**：React 的 `NavigationUserMenuProps` 是 `Omit<DropdownProps, 'children' | 'type'>`，其餘 prop 都轉給 Dropdown。`packages/ng/navigation/navigation-user-menu.component.ts` 新增 `inputPosition`、`isMatchInputValue`、`scrollbarDefer`、`scrollbarDisabled`、`scrollbarMaxWidth`、`scrollbarOptions` 六個 input，型別與預設值照抄 `MznDropdown`，轉給內部的 `div[mznDropdown]`，並在 host 補上對應的 `[attr.xxx]: null`。
- **使用端看得到的變化**：多六個選用的 input；不設定時行為不變。
- **風險與注意**：`isMatchInputValue` 在這裡沒有看得到的效果：user menu 的觸發元素是 `<button>`，React 的 Dropdown 對 button 也不讀它。轉發只是鏡像 React 的 API，JSDoc 要寫明。`inputPosition="inside"` 會走 MznDropdown 的 inline 分支，user menu 的按鈕目前是當 anchor 投影進去的，動工時先對照 React 的畫面；做不到一致時停下來回報。`scrollbarOptions` 是物件，JSDoc 要提醒 OnPush 的 inline 物件陷阱。
- **驗證**：單元測試寫在 `packages/ng/navigation/navigation-user-menu.component.spec.ts`：六個 input 都轉到 MznDropdown，不設定時的值與 MznDropdown 的預設相同。真實瀏覽器：設 `maxHeight` 後切換 `scrollbarDisabled`，以及 `inputPosition="inside"`，對照 React。`yarn parity -- navigation --baseline` 為 +0 new。`yarn check --templates` exit 0。
