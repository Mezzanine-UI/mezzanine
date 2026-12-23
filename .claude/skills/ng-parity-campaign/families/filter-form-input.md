# filter-form-input 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族含 4 個元件，共 121 筆 diff：`filter-area` 64、`form` 6、`input` 29、`text-field` 22。分成 16 個 cluster（其中 `input-8` 是驗證者補上的，筆數為 0，因為它的差異被 deviation 列抑制、不在報告裡）。

各 category 的筆數：

| category           | 筆數 | cluster                                                                    |
| ------------------ | ---- | -------------------------------------------------------------------------- |
| ng-bug             | 91   | filter-area-1 (56)、input-1 (17)、text-field-1 (14)、input-2 (4)           |
| story-mismatch     | 12   | form-1 (6)、filter-area-2 (4)、input-4 (1)、text-field-2 (1)               |
| ng-api-rename      | 8    | filter-area-3 (4)、input-5 (2)、input-6 (2)、input-8 (0，另有 18 筆被抑制) |
| ng-extra-api       | 4    | text-field-5 (3)、text-field-4 (1)                                         |
| ng-missing-feature | 3    | input-3 (2)、input-7 (1)                                                   |
| platform-limit     | 3    | text-field-3 (3)                                                           |

16 個 cluster 中有 11 個需要決定，6 個是 breaking。沒有 verdict 為 refuted／unverified 或信心為 low 的 cluster。

## 總表

| ID            | 元件        | 標題                                                                                                              | 筆數 | category           | breaking | 需要決定 | effort | 信心   | verdict           |
| ------------- | ----------- | ----------------------------------------------------------------------------------------------------------------- | ---- | ------------------ | -------- | -------- | ------ | ------ | ----------------- |
| filter-area-1 | filter-area | 收合時非首行的 FilterLine 留在 DOM（display:none），使 row 的子元素位移                                           | 56   | ng-bug             | 否       | 是       | M      | high   | corrected         |
| filter-area-2 | filter-area | Angular stories 傳入的 args 與 React 不同（IsDirty actionsAlign、SubSize input name、VerticalLabel actionsAlign） | 4    | story-mismatch     | 否       | 否       | S      | high   | confirmed         |
| filter-area-3 | filter-area | output 改名：React `submit`/`reset` vs Angular `filterSubmit`/`filterReset`                                       | 4    | ng-api-rename      | 是       | 是       | S      | medium | corrected         |
| form-1        | form        | Angular Playground story 為 checkbox group 指定 name，React 沒有                                                  | 6    | story-mismatch     | 否       | 否       | S      | high   | confirmed         |
| input-1       | input       | 密碼強度指示器多包一層 `div.mzn-input__indicator-container`                                                       | 17   | ng-bug             | 否       | 否       | S      | high   | confirmed         |
| input-2       | input       | Measure spinner 的 suffix 被包在 `<span suffix>` 裡，spinners 不是 flex item                                      | 4    | ng-bug             | 否       | 否       | S      | high   | confirmed         |
| input-3       | input       | `selectButton.closeOnSelect` 未實作；Select Input story 缺第四個 section                                          | 2    | ng-missing-feature | 否       | 否       | M      | high   | confirmed         |
| input-4       | input       | Angular 專屬 story「Form Binding」                                                                                | 1    | story-mismatch     | 否       | 是       | S      | high   | corrected         |
| input-5       | input       | 值變更 output：React `change` vs Angular `valueChange`                                                            | 2    | ng-api-rename      | 是       | 是       | M      | high   | corrected         |
| input-6       | input       | select 變體 output：React `select(value: string)` vs Angular `selectOptionSelected(DropdownOption)`               | 2    | ng-api-rename      | 是       | 是       | M      | high   | corrected         |
| input-7       | input       | MznInput 沒有 `clear` output（React `onClear`）                                                                   | 1    | ng-missing-feature | 否       | 是       | S      | high   | confirmed         |
| input-8       | input       | deviation 列 `input \| __api__ \| input` 蓋住 MznInput 18 筆無關的 input 類 API diff                              | 0    | ng-api-rename      | 是       | 是       | L      | high   | added-by-reviewer |
| text-field-1  | text-field  | MznTextField host 沒有預設的 `role="textbox"`                                                                     | 14   | ng-bug             | 否       | 是       | S      | high   | confirmed         |
| text-field-2  | text-field  | Angular Components Example story 在 Select-like 欄位多了 `tabindex="0"`                                           | 1    | story-mismatch     | 否       | 是       | S      | high   | confirmed         |
| text-field-3  | text-field  | Angular 專屬 input：`hasPrefix` / `hasSuffix` / `noPadding`                                                       | 3    | platform-limit     | 否       | 是       | S      | high   | corrected         |
| text-field-4  | text-field  | 已 deprecated 的 `cleared` output 與 `clear` 並存                                                                 | 1    | ng-extra-api       | 是       | 是       | S      | high   | corrected         |
| text-field-5  | text-field  | 內部狀態 output 對外公開：`hoveredChange` / `focusedChange` / `hasValueChange`                                    | 3    | ng-extra-api       | 是       | 是       | S      | high   | confirmed         |

## 各 cluster 詳述

### filter-area-1 收合時非首行的 FilterLine 留在 DOM（display:none），使 row 的子元素位移

**涵蓋的 diff**

- 筆數：56（filter-area 56；4 個 story 各 14 筆）
- kinds：attr、style、tag、missing、extra
- stories：Basic、Playground、Sub Size、Vertical Label
- 範例路徑：
  - `Basic //div[0]/div[1]@class` react=`mzn-filter-area__actions mzn-filter-area__actions--align-end` angular=`mzn-filter-area__line`
  - `Basic //div[0]/div[1]#display` react=`flex` angular=`none`
  - `Basic //div[0]/div[2]` EXTRA angular=`div.mzn-filter-area__actions`（真正的 actions 區塊，晚一個索引）

**根因**

收合時，React 在 row 內只渲染第一個 FilterLine 與 actions（`FilterArea.tsx:245-252`）。Angular 把每一個 MznFilterLine 都投影進 row，後面的行以 host `display:none` 隱藏（`filter-line.component.ts:69-78`）。因此 row 的第 1 個子元素在 Angular 是一個隱藏的 line，在 React 是 actions。每個 story 的 14 筆 diff 都是這一個位置位移造成的。

**證據**

- `packages/react/src/FilterArea/FilterArea.tsx:238-253`
- `packages/ng/filter-area/filter-area.component.ts:104-115,136-149`
- `packages/ng/filter-area/filter-line.component.ts:35-39,69-78`
- `packages/core/src/filter-area/_filter-area-styles.scss`（`&__row`: display flex + gap；`> __line` flex 1 1 auto）
- `tools/parity/normalize.ts:266-288`（`isEmptyScaffold`：無文字、無被比對的 attribute、無 area；style 不是被比對的 attribute）

**修法**

收合時非首行的 MznFilterLine：host 保留 `display:none`，拿掉 host class，並以條件控制 `<ng-content />` 讓 host 變空（harness 既有的 empty-scaffold 規則會略過它）。展開切換按鈕加上 `type="button"`。可選：把 MznFilterArea 的 `<ng-content />` 包進單一 `<ng-template>`，用 `NgTemplateOutlet` 在兩個分支各輸出一次，鏡像 React 收合與展開兩棵樹。更新斷言隱藏行的 spec。

**要改的檔案**

- `packages/ng/filter-area/filter-line.component.ts`
- `packages/ng/filter-area/filter-area.component.ts`
- `packages/ng/filter-area/filter-area.component.spec.ts`

**對使用端的影響**

收合行裡的欄位會離開 DOM，但元件實例與 Angular forms 的值仍保留（React 則是卸載）。原生 `<form>` 送出或 FormData 不再包含這些欄位；對隱藏行的 CSS 與 DOM 查詢不再命中。展開切換按鈕不再送出外層的 `<form>`。

**驗證方式**

重跑 filter-area 的 parity（Basic、Playground、Sub Size、Vertical Label）。單元測試：收合時第二行沒有渲染任何子元素；收合前輸入的值在展開後仍在；切換按鈕有 `type="button"`。

**共用根因**：無。

**驗證者的意見**

筆數（4x14）與根因已對照兩邊的樹確認；隱藏的 `type` 與 `actionsAlign` diff 也已確認。原修法有誤：隱藏的 host 必須保留 `display:none`，因為 `.mzn-filter-area__row` 有 gap，空的 flex item 會讓版面位移。選項 B 被誇大了：用一個 `ng-template` 包住 `ng-content` 加上 `NgTemplateOutlet`，就能在元件內部重現 React 的兩個分支。

**待決問題**

問題：FilterArea 收合時，第 2 行以後的 FilterLine 在 React 完全不渲染，Angular 則留在 DOM 以 display:none 隱藏（filter-area 64 個 diff 中有 56 個源自這一點）。Angular 要怎麼對齊？

選項與後果：

- A. 收合時非首行的 MznFilterLine 不投影內容、不掛 class，host 保留 display:none。
  後果：diff 歸零（空 host 由 harness 既有的 empty-scaffold 規則略過，不必改 harness）。欄位元件實例與 Angular forms 的值保留（React 是卸載後遺失）；但原生 `<form>` 送出／FormData 不再包含收合行的欄位。展開狀態的 DOM 仍與 React 不同（目前沒有 story 量得到）。host 一定要留 display:none，否則 row 的 gap 會讓首行變窄。工作量 M。
- A+. A 再加上：MznFilterArea 用單一 `<ng-template><ng-content/></ng-template>` 搭配 NgTemplateOutlet，在收合／展開兩個分支各輸出一次。
  後果：收合與展開都與 React 同構（展開時 lines 直接在 host 下、row 只包 actions），可拿掉 inline flex-direction 的 workaround。純內部改動、使用端樣板不用改；需以單元測試確認切換分支時投影內容不會被重建、欄位值保留。工作量 M。
- B. 以 TemplateRef 重構 MznFilterLine（內容改為 template，由 FilterArea 決定是否建立）。
  後果：生命週期也與 React 一致（收合即銷毀）；工作量 L，是新的抽象，使用者寫在 `<div mznFilterLine>` host 上的 class／style／屬性不再出現在 DOM。
- C. 維持現狀，新增 DEVIATIONS.md 列。
  後果：不改程式；但 (filter-area, story, kind) 的抑制粒度會連同該元件其他 attr／style／tag／missing／extra 差異一起隱藏，toggle 按鈕缺 `type="button"` 也不會被發現。

建議：選 A+：改動都在元件內部、不動公開 API，收合與展開兩種狀態都對齊 React，欄位狀態也不會因收合而遺失。若想先降低風險，可先做 A，A+ 的 template 包裝另開一個 commit。

補充（驗證者 notes）：「單一 ng-template 包 ng-content、經 NgTemplateOutlet 輸出，切換分支時不會重建投影內容」是常見的 Angular 寫法，但這次沒有實際執行過。採用 A+ 之前必須先以單元測試確認。

### filter-area-2 Angular stories 傳入的 args 與 React 不同（IsDirty actionsAlign、SubSize input name、VerticalLabel actionsAlign）

**涵蓋的 diff**

- 筆數：4（filter-area 4）
- kinds：attr、style
- stories：Is Dirty、Sub Size
- 範例路徑：
  - `Is Dirty //div[0]/div[1]@class` react=`...actions--align-start` angular=`...actions--align-end`
  - `Is Dirty //div[0]/div[1]#justify-content` react=`flex-start` angular=`flex-end`
  - `Sub Size //div[0]/div[0]/div[0]/div[0]/div[1]/div[0]/div[0]/div[0]/div[0]/input[0]@name` react=`name` angular=(none)

**根因**

- IsDirty：React 展開 `Basic.args`（`actionsAlign` 為 `'start'`）；Angular 只綁 `isDirty`，actions 落到預設的 end。
- SubSize：React 給每個 Input 一個 `name`；Angular 沒寫 `inputName`。
- VerticalLabel：Angular 寫死 `actionsAlign="end"`，React 沿用 args 的 `'start'`。這會再多出 2 筆 diff，目前被併在 filter-area-1 的 class 與 justify-content diff 裡，filter-area-1 修好後才會浮現。

**證據**

- `packages/react/src/FilterArea/FilterArea.stories.tsx:145-150,355-375`（IsDirty 展開 args）
- `packages/ng/filter-area/filter-area.stories.ts:310-315`（只綁 isDirty）
- `packages/react/src/FilterArea/FilterArea.stories.tsx:244,254`（`name="name"` / `name="remark"`）
- `packages/ng/filter-area/filter-area.stories.ts:221,226`（沒有 inputName）
- `packages/react/src/FilterArea/FilterArea.stories.tsx:465` vs `packages/ng/filter-area/filter-area.stories.ts:390-394`（VerticalLabel）

**修法**

- IsDirty：從 args 綁定 `actionsAlign`、`resetText`、`size`、`submitText`，作法同既有的 Loading story。
- SubSize：兩個 input 加上 `inputName="name"` 與 `inputName="remark"`。
- VerticalLabel：改綁 `[actionsAlign]="actionsAlign"`，不用字面值 `"end"`。

**要改的檔案**

- `packages/ng/filter-area/filter-area.stories.ts`

**對使用端的影響**：無。

**驗證方式**

重跑 filter-area 的 parity：Is Dirty 與 Sub Size 為 0；Vertical Label 要等 filter-area-1 也修好才會是 0。

**共用根因**：無。

**驗證者的意見**

已逐行確認。未涵蓋：Angular 的 Sub Size story 還手動把 `[size]` 傳給每個欄位，React 則靠 FilterArea 的 context；`MznFilter.contextSize` 沒有任何地方讀取，所以把這部分對齊會暴露元件缺口（需要 owner 決定：沒有明確指定 size 的欄位在 sub FilterArea 裡會縮小）。

### filter-area-3 output 改名：React `submit`/`reset` vs Angular `filterSubmit`/`filterReset`

**涵蓋的 diff**

- 筆數：4（filter-area 4）
- kinds：output
- stories：`__api__`
- 範例路徑：
  - `output.submit` react=present angular=missing
  - `output.filterSubmit` react=missing angular=present
  - `output.reset` react=present angular=missing

**根因**

React 宣告 `onSubmit` / `onReset`，`api.ts` 把它們對應成 output `submit` / `reset`；Angular 命名為 `filterSubmit` / `filterReset`。Angular 會為同一個名稱同時註冊 DOM listener 與 output 訂閱，但原生 submit/reset 只有在 host 內巢狀一個 `<form>`、或 host 本身是 `<form>` 時才會到達 host；放在外層 form 裡面時，事件的目標是祖先 form。

**證據**

- `packages/react/src/FilterArea/FilterArea.tsx:58,64`
- `packages/ng/filter-area/filter-area.component.ts:223,226`
- `tools/parity/api.ts:745-750`（onXxx -> xxx）
- `node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:15439-15452`
- `packages/ng/tab/tabs.component.ts:157-174`（先例：保留 React 名稱，擋下原生 change）

**修法**

二擇一：改名為 `submit` / `reset`，並加上讓原生 submit / reset 事件到不了使用端 handler 的 guard；或保留名稱，寫一列核可的 deviation（`filter-area | __api__ | output`）。

**要改的檔案**

- `packages/ng/filter-area/filter-area.component.ts`
- `packages/ng/filter-area/filter-area.stories.ts`
- `packages/ng/filter-area/filter-area.component.spec.ts`
- `packages/ng/filter-area/filter-area.mdx`
- `DEVIATIONS.md`

**對使用端的影響**

若改名：每一個 `(filterSubmit)` / `(filterReset)` 綁定都要改。`(submit)` handler 只有在 host 內巢狀 `<form>`、或 host 本身是 `<form>` 時才會另外收到原生事件。若保留名稱並寫 deviation 列：無。

**驗證方式**

若改名：單元測試確認巢狀 `<form>` 發出的原生 submit 事件不會到達 `(submit)` handler，並重跑 API parity。若寫 deviation：重跑 parity 應為 0 筆 API diff。

**共用根因**

與原生 DOM 事件同名的 output 命名原則（submit、reset、change、select、click、close）。與 input-5、input-6 及其他家族是同一個問題。

**驗證者的意見**

改名與 Angular 的雙重派發已確認。原分析誇大之處：FilterArea 放在 `<form>` 裡時，原生 submit 的目標是祖先 form，不會到達 host；要衝突需要巢狀 form 或 `<form mznFilterArea>` 的 host。原本引用的先例（dropdown `opened`）是 input／output 名稱衝突，不是這種情況；tabs 則是保留 `change` 並加 guard。

**待決問題**

問題：FilterArea 的送出／重設事件，React 是 onSubmit / onReset（對應 Angular 名稱 submit / reset），Angular 現在叫 filterSubmit / filterReset。要改名嗎？

選項與後果：

- A. 改名為 submit / reset，並在 host 上攔下來自內層 `<form>` 的原生 submit / reset（作法同 `tabs.component.ts:157-174`）。
  後果：4 個 diff 消失；breaking，所有 `(filterSubmit)` / `(filterReset)` 都要改。FilterArea 放在 `<form>` 裡面（最常見）時不會衝突，因為原生 submit 的目標是外層 form、不會經過 host。只有兩種情況會衝突：host 內再包一層 `<form>`（可用攔截解決），或直接寫 `<form mznFilterArea>`（無法攔截，否則會擋到 ngSubmit；需在文件註明 host 應為 div，與 React 一律輸出 div 一致）。
- B. 保留 filterSubmit / filterReset，新增 DEVIATIONS.md 列。
  後果：不影響使用者；4 個 diff 由 deviation 抑制。該列會抑制 filter-area 全部 output 類 API diff（目前就這 4 個）。與現有做法不一致：tabs 的 change、dropdown 的 select / close、select 的 change / clear 都是沿用 React 名稱而沒有改名。
- C. 新增 submit / reset 並把舊名標為 deprecated。
  後果：不 breaking；舊名移除前仍有 2 個 extra diff，原生事件的處理同 A。

建議：選 A。規範是 output 去 on 前綴對齊 React，專案裡同名於原生事件的 output 已有多個先例（tabs 還有現成的攔截寫法），而實際會衝突的只有「host 本身是 form」這種 React 也不存在的用法。若您認為改名的 breaking 成本不值得，再選 B。

### form-1 Angular Playground story 為 checkbox group 指定 name，React 沒有

**涵蓋的 diff**

- 筆數：6（form 6）
- kinds：attr
- stories：Playground
- 範例路徑：
  - `Playground //div[4]/div[1]/div[0]/div[0]/div[0]/div[0]/label[0]/div[0]/div[0]/input[0]@name` react=`<id>` angular=`checkbox-group`
  - `Playground //div[5]/div[1]/div[0]/div[0]/div[1]/div[0]/div[0]/label[0]/div[0]/div[0]/input[0]@name` react=`<id>` angular=`checkall-group`

**根因**

React 的 story 渲染兩個 CheckboxGroup 時都沒有 `name`，input 取得的是產生出來的 name，harness 會把它收斂成 `<id>`。Angular 的 story 傳了 `name="checkbox-group"` 與 `name="checkall-group"`。沒有 group name 時，Angular 的 checkbox 會退回自己產生的 id，正規化後同樣是 `<id>`。

**證據**

- `packages/react/src/Form/Form.stories.tsx:199-204,234`
- `packages/react/src/Checkbox/CheckboxGroup.tsx:259-260`
- `packages/ng/form/form-field.stories.ts:288,316`
- `packages/ng/checkbox/checkbox.component.ts:448-453`
- `tools/parity/normalize.ts` GENERATED_ID（`mzn-checkbox-<n>` -> `<id>`）

**修法**

從 Angular Playground story 的兩個 `mznCheckboxGroup` host 移除 `name="checkbox-group"` 與 `name="checkall-group"`。

**要改的檔案**

- `packages/ng/form/form-field.stories.ts`

**對使用端的影響**：無。

**驗證方式**

重跑 form 的 parity：Playground 為 0。

**共用根因**：無。

**驗證者的意見**

已確認；這個 story 沒有 `<form>` 標籤，所以沒有 name 的 ngModel 是安全的。有一個元件缺口仍然看不到：未命名的 Angular group 會讓每個 checkbox 各自用 id 衍生的 name，React 則共用一個產生的 name；harness 把兩者都收斂成 `<id>`。

### input-1 密碼強度指示器多包一層 `div.mzn-input__indicator-container`

**涵蓋的 diff**

- 筆數：17（input 17）
- kinds：attr、style、extra、missing
- stories：Password Input
- 範例路徑：
  - `Password Input //section[2]/div[1]/div[1]@class` react=`mzn-input__indicator-container mzn-input__password-strength-indicator` angular=`mzn-input__indicator-container`
  - `Password Input //section[2]/div[1]/div[1]/div[0]@class` react=`...__bar ...__bar--weak` angular=`mzn-input__password-strength-indicator`
  - `Password Input //section[2]/div[1]/div[1]/span[1]` MISSING in Angular（它在更深一層）

**根因**

React 把 `classes.indicatorContainer` 當作 `className` 傳給 PasswordStrengthIndicator，所以一個 div 同時帶兩個 class。Angular 在 `<div mznPasswordStrengthIndicator>` host 外面另外渲染一個 `<div class=indicatorContainer>`，多了一層；每個子元素因此都差一層在比對。

**證據**

- `packages/react/src/Input/Input.tsx:765-773`
- `packages/react/src/Input/PasswordStrengthIndicator/PasswordStrengthIndicator.tsx:59`
- `packages/ng/input/input.component.ts:310-322`
- `packages/ng/input/password-strength-indicator.component.ts:41-42`

**修法**

拿掉外層的 wrapper div，把 `[class]="classes.indicatorContainer"` 放到 `<div mznPasswordStrengthIndicator>` host 本身。合併後比對兩邊的子樹沒有殘留差異（padding-top 12px 來自 container class）。

**要改的檔案**

- `packages/ng/input/input.component.ts`
- `packages/ng/input/input.component.spec.ts`

**對使用端的影響**

無（少一層 wrapper 元素；指示器根元素上的 class 與 React 相同）。

**驗證方式**

重跑 input 的 parity：Password Input 為 0。單元測試：指示器 host 同時帶兩個 class，且是 container 的直屬子元素。

**共用根因**：無。

**驗證者的意見**

已用合併後的子樹做 diff 確認：拿掉 wrapper 後三個子元素相符，沒有殘留差異。

### input-2 Measure spinner 的 suffix 被包在 `<span suffix>` 裡，spinners 不是 flex item

**涵蓋的 diff**

- 筆數：4（input 4）
- kinds：style
- stories：Formatter And Parser、Measure Input
- 範例路徑：
  - `Formatter And Parser //section[1]/div[1]/div[0]/div[0]/div[1]/div[0]#min-width` react=`auto` angular=`0px`
  - `Measure Input //section[4]/div[1]/div[0]/div[0]/div[1]/div[0]#min-height` react=`auto` angular=`0px`

**根因**

React 把 suffix 文字與 `div.mzn-input__spinners` 以 fragment 傳入，所以 spinners 是 flex 容器 `.mzn-text-field__suffix` 的直屬子元素。Angular 把兩者包進 `<span suffix>`；harness 會把這個 span 重新配對，但 spinners 的實際父層是 block box，所以 `min-width` / `min-height` 算出來是 `0px` 而不是 `auto`。

**證據**

- `packages/react/src/Input/Input.tsx:536-553`
- `packages/react/src/TextField/TextField.tsx:382-411`
- `packages/ng/input/input.component.ts:223-244`（`<span suffix>`）
- `packages/ng/input/input.component.ts:245-246`（非 spinner 分支已使用 `ng-container ngProjectAs`）
- `tools/parity/.out/input/formatter-and-parser.ng.json`（suffix > span > div.spinners）

**修法**

在 spinner 分支把 `<span suffix>` 換成 `<ng-container ngProjectAs="[suffix]">`，作法同另一個 suffix 分支，讓 suffix 文字與 `div.spinners` 成為 `.mzn-text-field__suffix` 的直屬子元素。

**要改的檔案**

- `packages/ng/input/input.component.ts`

**對使用端的影響**：無。

**驗證方式**

重跑 input 的 parity：Formatter And Parser 與 Measure Input 為 0，且報告不再為它們列出被重新配對的 `<span>`。

**共用根因**：無。

**驗證者的意見**

已在樹中確認：Angular 的 spinners 位於 block 的 `<span>` 之下，React 的直接位於 flex 的 suffix 之下。

### input-3 `selectButton.closeOnSelect` 未實作；Select Input story 缺第四個 section

**涵蓋的 diff**

- 筆數：2（input 2）
- kinds：style、missing
- stories：Select Input
- 範例路徑：
  - `Select Input /#height` react=`678px` angular=`524px`
  - `Select Input //section[4]` MISSING in Angular

**根因**

React 的 story 有第四個 section，使用 `selectButton.closeOnSelect=false`。Angular MznInput 的 `selectButton` bundle 型別沒有 `closeOnSelect`，`onSelectButtonOption` 一律關閉 dropdown；MznInputSelectButton 也沒有這個 input，所以 story 的這個 section 被省略了。

**證據**

- `packages/react/src/Input/Input.stories.tsx:597-610`
- `packages/react/src/Input/SelectButton/SelectButton.tsx:27,69,92-99`
- `packages/ng/input/input.component.ts:408-413,842-848`
- `packages/ng/input/input.stories.ts:313-376`（三個 section）
- `tools/parity/.out/select-button/report.txt`（`input.closeOnSelect` missing）

**修法**

在 MznInput 的 `selectButton` bundle 型別加上 `closeOnSelect?: boolean`（預設 true），在 MznInputSelectButton 加上 `closeOnSelect` input；為 false 時略過 `open.set(false)`。在 StorySelectInput 補上第四個 section。

**要改的檔案**

- `packages/ng/input/input.component.ts`
- `packages/ng/input/select-button.component.ts`
- `packages/ng/input/input.stories.ts`
- `packages/ng/input/input.component.spec.ts`

**對使用端的影響**

無（新增的選填欄位，預設值維持現有行為）。

**驗證方式**

單元測試：`closeOnSelect` 為 false 時，選取後 dropdown 保持開啟。重跑 input（Select Input）與 select-button 的 parity。

**共用根因**

`packages/ng/input/select-button.component.ts`（select-button 報告：`input.closeOnSelect`）。

**驗證者的意見**

已確認。同一次 story 修改應一併處理：Angular 第一個 section 用 `value="https://"`，React 用 `defaultValue`，這讓那三個 Angular 欄位無法編輯（`input.stories.ts:322,331,340` vs `Input.stories.tsx:555,561,567`）。

### input-4 Angular 專屬 story「Form Binding」

**涵蓋的 diff**

- 筆數：1（input 1）
- kinds：extra
- stories：Form Binding
- 範例路徑：
  - `Form Binding /` EXTRA react=null angular=`data-entry-input--form-binding`

**根因**

`packages/ng/input/input.stories.ts` 匯出 `FormBinding`，示範在 `<div mznInput>` 上使用 ngModel / formControl，並警告不要把 `mznInput` 放在原生 `<input>` 上。React 的 `Input.stories.tsx` 沒有這個 export，而 harness 會把只存在於 target 的 story 回報為 extra。

**證據**

- `packages/ng/input/input.stories.ts:395-500,786-791`
- `packages/react/src/Input/Input.stories.tsx`（exports 結束於 FormatterAndParser，第 710 行）
- `tools/parity/compare.ts:877-888`（只存在於 target 的 story 回報為 extra）

**修法**

由 owner 選擇：把內容搬到 `input.mdx` 並刪除 story；或保留 story 並寫 deviation 列 `input | Form Binding | extra`（這一列只會命中這個 story）。

**要改的檔案**

- `packages/ng/input/input.stories.ts`
- `packages/ng/input/input.mdx`
- `DEVIATIONS.md`

**對使用端的影響**

無（僅文件）。

**驗證方式**

重跑 input 的 parity：報告中沒有 Form Binding 項目。

**共用根因**

Angular 專屬 story 的處理原則：同樣的 `extra /` diff 也出現在 pagination（Pagination Item Playground、Pagination Jumper Playground）、tab（Tab API、Tab Item API）、table（Virtual Scrolling (In Development)、Loading With Row State）與 transition（Collapse）。

**驗證者的意見**

story 與 harness 的行號已確認。原分析漏掉的共用根因：同樣的 Angular 專屬 story diff 也存在於 pagination (2)、tab (2)、table (2)、transition (1)，所以這是一個原則性的決定，不是只屬於 input 的決定，也會改變選項 D 與 B 之間的權衡。

**待決問題**

問題：Angular 的 Input stories 多了一個 React 沒有的 story「Form Binding」（示範 ngModel / formControl 的正確用法與誤用警告），parity 算成 1 個 extra diff。同類的 Angular 專屬 story 在 pagination、tab、table、transition 還有 7 個。要用同一個原則處理嗎？

選項與後果：

- A. 移除 story，內容搬到 `packages/ng/input/input.mdx`（文字加程式碼片段）。
  後果：diff 消失、不需 deviation；失去可互動的範例，CVA 是否運作改由 spec 保證。其他元件的 Angular 專屬 story 要逐一判斷能不能同樣處理。
- B. 保留 story，新增 DEVIATIONS.md 列（input / Form Binding / extra）。
  後果：互動範例保留；這一列只抑制這個 story 的 extra。若其他 7 個 story 也照辦，會再多 7 列。
- C. 在 React 與 Vue 也加同名 story。
  後果：diff 消失；但內容是 Angular 專屬（CVA），放在 React／Vue 沒有意義，還要動到 React。
- D. 在 harness 新增「以 tag 排除 story」的規則。
  後果：一次處理全部 8 個 Angular 專屬 story；是新的 harness 規則，日後任何 story 都能用 tag 躲過比對。

建議：請先決定原則再逐一套用。只看 Input 的話選 B（Angular 平台專屬的用法示範，這一列只影響這個 story）；若 8 個都要保留，B 會變成 8 列 deviation，這時 D 加上「僅限 React 沒有對應 story 時使用」的限制會比較好維護。

### input-5 值變更 output：React `change` vs Angular `valueChange`

**涵蓋的 diff**

- 筆數：2（input 2）
- kinds：output
- stories：`__api__`
- 範例路徑：
  - `output.change` react=present angular=missing
  - `output.valueChange` react=missing angular=present

**根因**

React 的 InputBaseProps 宣告 `onChange`（ChangeEvent），對應 output `change`。Angular 公開的是 `valueChange = output<string>()`，與 alias 為 `value` 的 input 成對，支援 `[(value)]`。host div 上若有名為 `change` 的 output，也會收到內部 `<input>` 冒泡上來的原生 change 事件。

**證據**

- `packages/react/src/Input/Input.tsx:96`
- `packages/ng/input/input.component.ts:365-367,572,762-764`
- `tools/parity/api.ts:1207-1213`（`model()` 算作 input；它隱含的 xChange output 不會被擷取）
- `packages/ng/pagination/pagination-jumper.component.ts:62`、`packages/ng/radio/radio.component.ts:157`、`packages/ng/slider/slider.component.ts:87,202`、`packages/ng/navigation/navigation.component.ts:154`（內部在 mznInput 上綁 `(valueChange)`）
- `packages/ng/transition/fade.directive.ts:103`（目前唯一使用 `model()` 之處）

**修法**

依 owner 的選擇：把 `valueChange` 改名為 `change`，或新增 `change` 並保留 `valueChange` 作為雙向綁定的管線。不論哪一種，都要阻止內部 `<input>` 的原生 change 到達 host（`(change)="$event.stopPropagation()"`）。

**要改的檔案**

- `packages/ng/input/input.component.ts`
- `packages/ng/input/input.stories.ts`
- `packages/ng/input/input.component.spec.ts`
- `packages/ng/input/input.mdx`
- `packages/ng/pagination/pagination-jumper.component.ts`
- `packages/ng/radio/radio.component.ts`
- `packages/ng/slider/slider.component.ts`
- `packages/ng/navigation/navigation.component.ts`
- `tools/parity/api.ts`

**對使用端的影響**

凡是新增 `change` 的選項：既有寫在 `<div mznInput>` 上的 `(change)` 綁定，不再於 commit 時收到原生 change Event，而是每次輸入收到一個字串。若 `valueChange` 改名：`<div mznInput>` 上的 `(valueChange)` 與 `[(value)]` 失效。若 `value = model()`：`[(value)]` 與 `(valueChange)` 照常可用，但只綁 `[value]` 而沒有 handler 時，欄位不再被鎖住。

**驗證方式**

單元測試：輸入時 `change` 發出一次且 payload 為字串，沒有原生 Event 到達 `(change)` handler；`[(value)]` 仍可雙向往返。重跑 input 的 API parity。

**共用根因**

`tools/parity/api.ts`（雙向綁定的 xChange 規則；`output.valueChange` 出現在 4 個元件，`output.change` 出現在 9 個元件）。

**驗證者的意見**

改名已確認。原本的 consumerImpact 不夠誠實：今天寫在 `<div mznInput>` 上的 `(change)` 收到的是內部 input 的原生 change 事件，所以每一個選項裡 `change` output 都會改變既有綁定的行為。內部使用 `(valueChange)` 的檔案原本沒列在要改的檔案裡。漏掉的選項：`value = model()` 可以保留 `[(value)]` 而不需要任何 harness 規則。

**待決問題**

問題：MznInput 的值變更事件，React 是 onChange（對應 change，payload 為 ChangeEvent），Angular 是 valueChange（payload 為字串，並支援 `[(value)]`）。要怎麼對齊？（不論選哪個新增 change 的方案：現在寫在 `<div mznInput>` 上的 `(change)` 收到的是內部 input 冒泡上來的原生 change 事件，之後會改成每次輸入收到字串。）

選項與後果：

- A. valueChange 改名為 change（payload 維持字串）。
  後果：2 個 diff 消失；breaking，`(valueChange)` 與 `[(value)]` 都失效；內部 pagination-jumper、radio、slider、navigation 的綁定一併改。需擋下內部 `<input>` 冒泡的原生 change。
- B. 新增 change、保留 valueChange，並在 harness 加規則：xChange 與同名 input 成對時不計入。
  後果：不 breaking；需要核可一條新的 harness 規則（要能辨識 alias），會同時影響 auto-complete、cascader、slider 的 valueChange diff。
- B2. 把 value 改成 `model<string>()`，另外新增 `change = output<string>()`。
  後果：`[(value)]` 與 `(valueChange)` 照常可用（model 內建的輸出），harness 現有規則本來就把 `model()` 只算成 input，不必改 harness 也不必寫 deviation；同時消掉被 deviation 列蓋住的 externalValue／value 差異。代價：`[value]` 綁定但沒接事件時欄位不再被鎖住；`model()` 目前只有 transition directive 在用，等於為表單元件引入新寫法。
- C. 維持 valueChange，新增 deviation 列。
  後果：不改程式；但 (input, `__api__`, output) 這一列會把 input 其他 output diff（clear、select）一起隱藏。

建議：若您接受在表單元件使用 `model()`，選 B2：不 breaking、不動 harness，diff 真的消失。否則選 A（ng 還在 1.0.0-rc.32，改名成本最低）。不建議把新增 harness 規則當成首選。

### input-6 select 變體 output：React `select(value: string)` vs Angular `selectOptionSelected(DropdownOption)`

**涵蓋的 diff**

- 筆數：2（input 2）
- kinds：output
- stories：`__api__`
- 範例路徑：
  - `output.select` react=present angular=missing
  - `output.selectOptionSelected` react=missing angular=present

**根因**

React 的 SelectInputProps 宣告 `onSelect?: (value: string) => void`，SelectButton 以 `option.id` 呼叫它。Angular 把 output 命名為 `selectOptionSelected`，發出整個 DropdownOption。`select` 同時也是原生事件，在內部 `<input>` 選取文字時會冒泡。

**證據**

- `packages/react/src/Input/Input.tsx:233`
- `packages/react/src/Input/SelectButton/SelectButton.tsx:92-95`
- `packages/ng/input/input.component.ts:581,842-848`
- `packages/ng/input/input.stories.ts:326`（`(selectOptionSelected)="prefixValue = $event.id"`）
- `tools/parity/.out/select-button/report.txt`（`output.select` vs `selected`）

**修法**

改名為 `select`（payload 依 owner 的選擇），並阻止內部 `<input>` 的原生 select 事件到達 host。更新 Select Input story 的綁定。

**要改的檔案**

- `packages/ng/input/input.component.ts`
- `packages/ng/input/input.stories.ts`
- `packages/ng/input/input.component.spec.ts`
- `packages/ng/input/input.mdx`

**對使用端的影響**

`(selectOptionSelected)` 綁定必須改名；若 payload 改成 id 字串，讀 `$event.id` 的 handler 要改讀 `$event`。既有寫在 `<div mznInput>` 上的 `(select)` 綁定不再收到內部 input 的原生文字選取事件，改為收到選項選取。

**驗證方式**

單元測試：選一個選項時 `select` 發出一次，payload 為議定的型別；在欄位中選取文字不會觸發 handler。重跑 input 的 API parity。

**共用根因**

`packages/ng/input/select-button.component.ts`（select-button 報告：`output.select` vs `selected`）。

**驗證者的意見**

名稱與 payload 已確認。原本的 consumerImpact 漏掉一點：`<div mznInput>` 上的 `(select)` 目前收到的是內部 input 的原生文字選取事件；改名並加 guard 之後只會收到選項選取。React 的 `options` / `selectedValue` 對應項被 deviation 列蓋住（見 input-8）。

**待決問題**

問題：MznInput（select 變體）選取選項的事件，React 是 onSelect(value: string)（對應 select），Angular 是 selectOptionSelected(DropdownOption)。要怎麼對齊？

選項與後果：

- A. 改名為 select，payload 改為選項 id 字串（同 React）。
  後果：2 個 diff 消失且行為與 React 一致；breaking，名稱與 payload 型別都變；需擋下內部 `<input>` 選取文字時冒泡的原生 select 事件。
- B. 只改名為 select，payload 維持 DropdownOption。
  後果：diff 消失、breaking 範圍較小；payload 仍與 React 不同，harness 量不到這個差異。
- C. 新增 select（字串）並把 selectOptionSelected 標為 deprecated。
  後果：不 breaking；舊名移除前仍留 1 個 extra diff。
- D. 維持現狀，新增 deviation 列。
  後果：不改程式；(input, `__api__`, output) 這一列會把 input 其他 output diff 一起隱藏。

建議：選 A，並與 select-button 的 select／selected 一起決定。ng 仍在 1.0.0-rc.32，名稱與 payload 一次對齊的成本最低。

### input-7 MznInput 沒有 `clear` output（React `onClear`）

**涵蓋的 diff**

- 筆數：1（input 1）
- kinds：output
- stories：`__api__`
- 範例路徑：
  - `output.clear` react=present angular=missing

**根因**

React 的 clearable 變體接受 `onClear`（`ClearableInput = Pick<TextFieldProps, 'clearable' | 'onClear'>`）；傳入時會取代內建的清除行為。Angular MznInput 在內部處理 text field 的清除（清值、發出 `valueChange('')`），沒有為它公開任何 output。

**證據**

- `packages/react/src/Input/Input.tsx:118,437-440`
- `packages/ng/input/input.component.ts:184,782-793`
- `packages/ng/text-field/text-field.component.ts:167`（`clear = output<MouseEvent>()`）

**修法**

在 MznInput 新增 `clear = output<MouseEvent>()`，從 text field 的 `(clear)` 事件發出；內部 mznTextField 上改綁 `(clear)`，不再綁已 deprecated 的 `(cleared)`。

**要改的檔案**

- `packages/ng/input/input.component.ts`
- `packages/ng/input/input.component.spec.ts`
- `packages/ng/input/input.mdx`

**對使用端的影響**

無（新增的選填 output）。

**驗證方式**

單元測試：點擊清除按鈕時，在值被清除之後發出一次 `clear`，payload 為 MouseEvent。重跑 input 的 API parity。

**共用根因**：無。

**驗證者的意見**

已確認：React 以使用端的 onClear 取代內建清除（`Input.tsx:439`），Angular 沒有 output。提議的 output 與 text-field、autocomplete、date-time-picker 已在用的 `clear = output<MouseEvent>()` 一致。

**待決問題**

問題：React Input 有 onClear（對應 clear），而且傳入後會「取代」內建的清除行為（`Input.tsx:439`）；Angular MznInput 沒有對應的 output，清除時只會清值並發出 valueChange('')。要怎麼補？

選項與後果：

- A. 新增 clear output（MouseEvent），在內建清除之後發出。
  後果：純新增、不 breaking，diff 消失；與 React「傳了就取代內建清除」的語意不同，Angular 一律會清值。
- B. 新增 clear output，且有人訂閱時不做內建清除。
  後果：語意與 React 一致；但行為取決於是否綁了事件，較難預期，且要改用能偵測訂閱者的 EventEmitter 或另加開關 input，偏離專案的 `output()` 寫法。
- C. 不新增，寫 deviation 列。
  後果：不改程式；(input, `__api__`, output) 這一列會把 input 其他 output diff 一起隱藏。

建議：選 A。Angular 使用者多半透過 ngModel 或 valueChange 管值，清除後再通知最直覺；語意差異寫進 JSDoc。

### input-8 deviation 列 `input | __api__ | input` 蓋住 MznInput 18 筆無關的 input 類 API diff

**涵蓋的 diff**

- 筆數：0（input 0）。這些差異被 deviation 列抑制，不在報告裡；實際被蓋住的有 18 筆。
- kinds：input
- stories：`__api__`
- 範例路徑（皆為被抑制的差異）：
  - `input.name` react=present angular=missing ／ `input.inputName` react=missing angular=present
  - `input.selectedValue` react=present angular=missing
  - `input.value` react=present angular=missing ／ `input.externalValue` react=missing angular=present（Angular 欄位的 alias 是 `value`）

**根因**

這一列原本是為三個 aria-\* alias 而寫，但抑制的 key 是 (component, story, kind)，所以 Input 全部 21 筆 input 類 diff 都被丟掉。其餘 18 筆是：

- 改名：`id` / `name` / `options` 變成 `inputId` / `inputName` / `selectOptions`。
- 缺少：`forceShowClearable`、`hideSuffixWhenClearable`、`inputProps`、`selectedValue`、`warning`。
- 多出：`prefixIcon` / `prefixText` / `suffixText`。
- `value` 與 `readonly`：只因為 extractor 讀的是欄位名稱而不是 alias 才被回報。

**證據**

- `DEVIATIONS.md:48`（該列為 aria-label / aria-labelledby / aria-describedby 而寫）
- `tools/parity/deviations.ts:73-88`（key 是 component::story::kind）
- `tools/parity/api.ts:1207-1213`（signal input 以欄位名稱讀取，忽略 alias）
- `packages/react/src/Input/Input.tsx:92,112,225,229`（name、value、options、selectedValue）
- `packages/ng/input/input.component.ts:365-367,418,478,481,509,512,531,558`

**修法**

依 owner 的選擇：把 `inputId` / `inputName` / `selectOptions` 改回 React 的名稱（比照 `value` 既有的作法清掉 host attribute）、補上 5 個缺少的 input、決定前後綴 bridge 的去留、讓 extractor 讀 `alias`，並把 deviation 縮小到只涵蓋 aria-\* 名稱。

**要改的檔案**

- `packages/ng/input/input.component.ts`
- `packages/ng/input/input.stories.ts`
- `packages/ng/input/input.component.spec.ts`
- `packages/ng/input/input.mdx`
- `tools/parity/api.ts`
- `tools/parity/deviations.ts`
- `DEVIATIONS.md`

**對使用端的影響**

改名會讓 `[inputId]` / `[inputName]` / `[selectOptions]` 綁定失效（packages/ng 內部也有使用，例如 filter-area 與 form 的 stories）。新增的 5 個 input 是純新增。讓 extractor 讀 alias 與縮小 deviation 列不改變任何 runtime 行為。

**驗證方式**

在忽略該列的情況下呼叫 `diffApi('Input')`，確認清單縮到只剩核可的名稱；重跑 input 的 API parity；每個新增的 input 都有單元測試。

**共用根因**

`tools/parity/deviations.ts` 的抑制粒度：每一列既有的 `| __api__ | input` 或 `| __api__ | output`（checkbox、select、textarea、dropdown、upload、accordion、clear-actions ...）都會隱藏該元件該 kind 的全部 diff。

**驗證者的意見**

第一次分析沒有這個 cluster，由驗證者補上。

**待決問題**

問題：DEVIATIONS.md 的 input / `__api__` / input 這一列原本只為 aria-\* 三個 alias 而寫，但抑制粒度是（元件, story, kind），實際上把 MznInput 另外 18 個 input 類 API 差異也蓋住了（改名 6 個、缺少 5 個、多出 3 個、extractor 不讀 alias 造成 4 個）。這些要納入這次「修完全部 diff」的範圍嗎？

選項與後果：

- A. 納入：逐項修掉，並把 deviation 的抑制範圍縮到只含 aria-\*。
  後果：這些差異才會真的被修掉並持續受 parity 保護；inputId／inputName／selectOptions 改名是 breaking；要讓 deviation 能指定名稱、extractor 能讀 alias，都是 harness 變更。工作量 L。
- B. 只修 extractor 讀 alias 與補上缺少的 5 個 input，改名部分維持並在 deviation 列明寫。
  後果：不 breaking；value／readonly 的假差異消失、功能缺口補上；inputId／inputName／selectOptions 與 prefixIcon／prefixText／suffixText 成為明文記錄的 deviation（先例：textarea 的 textareaId）。
- C. 不納入，維持現狀。
  後果：報告的 diff 數不變；但 parity 歸零後 MznInput 仍有 18 個未對齊的 input，而且之後新增的 input 差異同樣不會被報出來。

建議：選 B 起步：不 breaking，先把真正的功能缺口（inputProps、selectedValue、warning 等）補上，並讓 deviation 列如實寫出它蓋住什麼。改名是否要做，請與 input-5／input-6 的 output 改名一起決定，一次 breaking 比分兩次好。

### text-field-1 MznTextField host 沒有預設的 `role="textbox"`

**涵蓋的 diff**

- 筆數：14（text-field 14）
- kinds：attr
- stories：Clearable、Components Example、Error State、Playground、Sizes、States、With Affix
- 範例路徑：
  - `Playground /@role` react=`textbox` angular=(none)
  - `States //div[2]@role` react=`textbox` angular=(none)
  - `Components Example //div[0]/div[1]@role` react=`textbox` angular=(none)

**根因**

React 的 TextField 一律在 wrapper 上設定 role：呼叫端傳的 role，否則有 `onClick` 時為 `button`，否則為 `textbox`。Angular 的 MznTextField 沒有 role 綁定，所以 host 只有在使用端自己寫時才有 role。Angular 內部的四個使用處都已傳 `role="presentation"`。

**證據**

- `packages/react/src/TextField/TextField.tsx:158-170,310-313,336`
- `packages/react/src/TextField/useTextFieldControl.ts:11-15`
- `packages/ng/text-field/text-field.component.ts:70-85`（host metadata，沒有 role）
- `packages/ng/input/input.component.ts:170`（`role="presentation"`）
- `packages/vue/text-field/text-field.vue:265`（Vue 鏡像了這個預設值）

**修法**

在 MznTextField 中，建構時 host 若沒有 role attribute，就設定 `role="textbox"`（靜態 attribute 此時已存在；使用端的 `[attr.role]` 綁定之後仍會勝出）。`button` 分支無法鏡像：Angular 看不到 `(click)` listener。

**要改的檔案**

- `packages/ng/text-field/text-field.component.ts`
- `packages/ng/text-field/text-field.component.spec.ts`

**對使用端的影響**

每個沒寫 role 的 `<div mznTextField>` 在無障礙樹中會多出 `role="textbox"`；包著原生 `<input>` 的使用者應加上 `role="presentation"`，React 的 JSDoc 也是這樣告訴 React 使用者的。內部元件不受影響。

**驗證方式**

單元測試：預設 role 為 textbox、明確指定的 role 勝出、`role="presentation"` 會被保留。重跑 text-field、input、autocomplete、checkbox、multiple-date-picker 的 parity，確認沒有其他變化。

**共用根因**：無。

**驗證者的意見**

已確認：14 筆 role diff、React 的預設值在 `TextField.tsx:310-336`，且四個內部 mznTextField host 都已傳 `role="presentation"`。

**待決問題**

問題：React 的 TextField 外框一律帶 role（沒指定時是 textbox，有 onClick 時是 button），Angular 的 MznTextField 完全不帶。React 自己的 JSDoc 也承認：外框裡若包著真正的 `<input>` 而沒有傳 `role="presentation"`，外框會變成一個無法命名的 textbox（axe aria-input-field-name）。Angular 要照抄這個預設值嗎？

選項與後果：

- A. 照 React：host 沒有 role 時補上 `role="textbox"`。
  後果：14 個 diff 消失；直接使用 `<div mznTextField>` 包原生 input 而沒寫 role 的使用者，無障礙樹會多出一個未命名的 textbox（與 React 現況相同）。內部 4 個使用處都已傳 `role="presentation"`，不受影響。button 分支無法鏡像。
- B. 從源頭改 React（與 Vue）：拿掉 textbox 預設，或讓 stories 傳 `role="presentation"`。
  後果：Angular 不用改、無障礙結果較正確；但會改到 React／Vue 的公開行為或 stories，範圍較大。
- C. Angular 維持不帶 role，新增 deviation 列。
  後果：不改程式；(text-field, \*, attr) 會把 text-field 之後所有 attr 差異一起隱藏。

建議：選 A。React 把這個預設值寫成文件化的行為，Vue 也已照做，Angular 內部使用處都已傳 presentation；若想檢討這個預設值本身的無障礙問題，另開 B 的議題。

### text-field-2 Angular Components Example story 在 Select-like 欄位多了 `tabindex="0"`

**涵蓋的 diff**

- 筆數：1（text-field 1）
- kinds：attr
- stories：Components Example
- 範例路徑：
  - `Components Example //div[1]/div[1]/div[0]@tabindex` react=(none) angular=`0`

**根因**

Angular 的 story 在 Select-like 的 mznTextField 上寫了 `tabindex="0"`。React 的 story（與 Vue 的）傳了 role、aria-\*、onClick、onKeyDown，但沒有 tabIndex，所以 React 的範例 combobox 有鍵盤 handler 卻無法取得鍵盤焦點。

**證據**

- `packages/ng/text-field/text-field.stories.ts:250`
- `packages/react/src/TextField/TextField.stories.tsx:316-328`
- `packages/vue/text-field/text-field.stories.ts:307,349`（tabindex 只在選項上）

**修法**

對齊 story：從 Angular story 移除 `tabindex="0"`，或在 React 與 Vue 的 story 補上 `tabIndex={0}`。

**要改的檔案**

- `packages/ng/text-field/text-field.stories.ts`
- `packages/react/src/TextField/TextField.stories.tsx`
- `packages/vue/text-field/text-field.stories.ts`

**對使用端的影響**

無（僅 story）。

**驗證方式**

重跑 text-field 的 parity（若 React story 有改，也要跑 text-field 的 `parity:vue`）。

**共用根因**：無。

**驗證者的意見**：無。

**待決問題**

問題：TextField「Components Example」story 的 Select-like 範例，Angular 在欄位上多寫了 `tabindex="0"`；React 與 Vue 的 story 沒有，所以它們的範例雖然有 onKeyDown 卻無法用鍵盤聚焦。要以哪邊為準？

選項與後果：

- A. 移除 Angular story 的 `tabindex="0"`。
  後果：1 個 diff 消失；等於把 React 範例「鍵盤到不了」的缺陷照抄過來。
- B. 在 React 與 Vue 的 story 補上 `tabIndex={0}`。
  後果：diff 消失，三邊範例都能用鍵盤操作；會動到 React／Vue 的 story 檔（不影響元件本身）。

建議：選 B。只改 story、成本很低，而且修掉的是 React 範例本身的缺陷。

### text-field-3 Angular 專屬 input：`hasPrefix` / `hasSuffix` / `noPadding`

**涵蓋的 diff**

- 筆數：3（text-field 3）
- kinds：input
- stories：`__api__`
- 範例路徑：
  - `input.hasPrefix` react=missing angular=present
  - `input.hasSuffix` react=missing angular=present
  - `input.noPadding` react=missing angular=present

**根因**

React 由 ReactNode props 是否為 truthy 推導出 prefix / suffix 的 wrapper 與 slim-gap，並由 `typeof children === 'function'` 推導 no-padding。Angular 無法得知 `[prefix]` / `[suffix]` 是否有投影內容，所以 MznTextField 透過 `hasPrefix` / `hasSuffix` 來詢問。`noPadding` 不同：使用端本來就會把 input-padding class 放在子元素上，host 可以自己偵測，不必詢問。

**證據**

- `packages/react/src/TextField/TextField.tsx:315,347,354,364,382`
- `packages/ng/text-field/text-field.component.ts:59-61,87,111,155,161`
- `packages/ng/text-field/text-field-host.directive.ts:86,92,106,148-149,156`
- `tools/parity/api.ts:184-196`（prefix / suffix 以 content projection 略過）

**修法**

- `hasPrefix` / `hasSuffix`：寫一列核可的 deviation，或改用標記 directive 並以 `contentChild` 查詢。
- `noPadding`：用同一列涵蓋；或移除這個 input，讓 MznTextFieldHost 在直屬子元素帶有 `mzn-text-field__input-padding` 時加上 no-padding class。

**要改的檔案**

- `DEVIATIONS.md`
- `packages/ng/text-field/text-field.component.ts`
- `packages/ng/text-field/text-field-host.directive.ts`

**對使用端的影響**

deviation 列：無。標記 directive 重新設計：每個投影 `[prefix]` / `[suffix]` 或設定 `hasPrefix` / `hasSuffix` 的樣板都要改。推導 `noPadding`：`[noPadding]` 綁定會編譯失敗（repo 內只有 text-field story 在用）。

**驗證方式**

重跑 text-field 的 parity：三筆 input diff 消失（由核可的列抑制，或由重新設計移除）。

**共用根因**：無。

**驗證者的意見**

input 與 React 的推導方式已確認。`hasPrefix` / `hasSuffix`：找不到更便宜的偵測方式，投影的節點在渲染前對元件是不可見的。`noPadding` 不是平台限制：host 可以由直屬子元素是否帶 input-padding class 推導，這正是 React 的 render prop 所表達的。

**待決問題**

問題：MznTextField 有三個 React 沒有的 input：hasPrefix / hasSuffix（Angular 無法得知 `[prefix]`／`[suffix]` 有沒有投影內容）與 noPadding（React 由「children 是函式」推導）。要保留還是移除？

選項與後果：

- A. 三個都保留，新增 DEVIATIONS.md 列（text-field / `__api__` / input）。
  後果：不影響使用者；該列會抑制 text-field 全部 input 類 API diff，目前就是這 3 個，之後新增的差異也會被蓋住。
- B. 以標記 directive 加 contentChild 自動偵測前後綴，移除 hasPrefix / hasSuffix。
  後果：2 個 diff 以程式修掉；breaking，所有使用 `[prefix]`／`[suffix]` 或 hasPrefix／hasSuffix 的樣板（含 input、autocomplete、checkbox、multiple-date-picker 內部）都要改，並多一層抽象。工作量 L。
- C. 前後綴外層一律渲染，空的時候用 CSS 隱藏。
  後果：可移除 hasPrefix／hasSuffix；但沒有前後綴時 DOM 會比 React 多出空 div，換來新的 DOM diff，還可能要動 core 樣式。
- D. noPadding 單獨處理：移除這個 input，改由 host 偵測直屬子元素是否帶 `mzn-text-field__input-padding` class 來加上 no-padding。
  後果：noPadding 的 diff 以程式修掉，可與 A 或 B 併用（deviation 只需涵蓋 hasPrefix／hasSuffix）；breaking，`[noPadding]` 綁定要拿掉；偵測是讀 DOM，子元素的 class 若是動態切換需另外處理。

建議：hasPrefix／hasSuffix 選 A：這是規範列出的 content projection 例外的直接後果，B 的 breaking 範圍很大而使用者看不到差別。noPadding 建議加選 D，讓 deviation 列只為真正的平台限制存在；若不想多一段 DOM 偵測，就一併用 A 涵蓋。

### text-field-4 已 deprecated 的 `cleared` output 與 `clear` 並存

**涵蓋的 diff**

- 筆數：1（text-field 1）
- kinds：output
- stories：`__api__`
- 範例路徑：
  - `output.cleared` react=missing angular=present

**根因**

MznTextField 已有鏡像 React `onClear` 的 `clear = output<MouseEvent>()`，同時仍宣告較舊的 `cleared` output（標了 `@deprecated`）；每次點擊清除兩者都會發出。React 只有 `onClear`。

**證據**

- `packages/react/src/TextField/TextField.tsx:90`
- `packages/ng/text-field/text-field.component.ts:163-173,205-210`
- `packages/ng/input/input.component.ts:184`
- `packages/ng/checkbox/checkbox.component.ts:243`
- `packages/ng/multiple-date-picker/multiple-date-picker-trigger.component.ts:105`

**修法**

把內部綁在 mznTextField host 上的 `(cleared)` 改成 `(clear)`（input、checkbox、multiple-date-picker-trigger、text-field story），再刪除 `cleared` output 與它的 emit。

**要改的檔案**

- `packages/ng/text-field/text-field.component.ts`
- `packages/ng/text-field/text-field.component.spec.ts`
- `packages/ng/input/input.component.ts`
- `packages/ng/checkbox/checkbox.component.ts`
- `packages/ng/multiple-date-picker/multiple-date-picker-trigger.component.ts`
- `packages/ng/text-field/text-field.stories.ts`

**對使用端的影響**

在 `<div mznTextField>` 上綁 `(cleared)` 的樣板會編譯失敗，必須改用 `(clear)`。其他元件（picker 與 select 的 trigger）的 `cleared` output 是分開的，不受影響。

**驗證方式**

`yarn check packages/ng --templates`（mznTextField host 上不再有 `(cleared)`）；input / checkbox / multiple-date-picker 清除路徑的單元測試；重跑 text-field 的 API parity。

**共用根因**

與 React 同名替代品並存的 deprecated output 的處理原則：`output.cleared` 在 auto-complete（`autocomplete.component.ts:822`）與 dropdown-action（`dropdown-action.component.ts:219`）也是 extra diff。

**驗證者的意見**

已確認。原分析漏掉的背景：`cleared` 是三週前刻意保留的（commit 96e0c1d2，2026-12-03：output 照常發出，只在 JSDoc 標 deprecated），而且同樣的 extra diff 也存在於 auto-complete 與 dropdown-action。要改的檔案原本漏了 `text-field.component.spec.ts`，它有綁 `(cleared)`。

**待決問題**

問題：MznTextField 同時有 clear（對齊 React onClear）與標了 @deprecated 的 cleared。cleared 是 2026-12-03 新增 clear 時刻意保留的（commit 96e0c1d2：舊 output 照常發出、只在 JSDoc 標 deprecated）；auto-complete 與 dropdown-action 也有同樣的 cleared diff。現在要移除嗎？建議三個元件用同一個原則。

選項與後果：

- A. 現在移除：先把內部綁在 mznTextField 上的 `(cleared)` 改成 `(clear)`，再刪掉 output。
  後果：1 個 diff 消失（三個元件都做則 3 個）；breaking，外部在這些元件上綁 `(cleared)` 的樣板要改成 `(clear)`。等於提前結束三週前才開始的 deprecation 期。
- B. 保留到您指定的 breaking 版本，期間寫 deviation 列。
  後果：不 breaking；(text-field, `__api__`, output) 這一列會把 text-field 其他 output diff（目前還有 hoveredChange 等 3 個）一起隱藏。
- C. 保留，也不寫 deviation。
  後果：不改程式；這個 diff 一直留在報告裡，text-field、auto-complete、dropdown-action 都無法歸零。
- D. harness 新增規則：JSDoc 標 @deprecated 的 output 不計入。
  後果：三個元件的 cleared diff 一次消失且不 breaking；是新的 harness 規則，日後任何多出來的 output 只要標 deprecated 就不會被報出來。

建議：選 A，並請同時指定版本：目標是 0 diff，替代的 clear 已存在，ng 仍在 1.0.0-rc.32。若您當初保留 cleared 是為了給使用者一段過渡期，請告訴我要保留到哪一版，期間用 C（留在報告裡）比用 B 或 D 把它藏起來安全。

### text-field-5 內部狀態 output 對外公開：`hoveredChange` / `focusedChange` / `hasValueChange`

**涵蓋的 diff**

- 筆數：3（text-field 3）
- kinds：output
- stories：`__api__`
- 範例路徑：
  - `output.focusedChange` react=missing angular=present
  - `output.hasValueChange` react=missing angular=present
  - `output.hoveredChange` react=missing angular=present

**根因**

MznTextField 把它的 host directive MznTextFieldHost 的三個 output 重新匯出。React 把 hover、focus、has-value 當作內部 `useState`，沒有 callback props。packages/ng 底下沒有任何地方綁定這些 output；內部程式碼改讀 directive 的 signal。

**證據**

- `packages/react/src/TextField/TextField.tsx:199-202`
- `packages/ng/text-field/text-field.component.ts:67`
- `packages/ng/text-field/text-field-host.directive.ts:125-132`
- `packages/ng/text-field/text-field.component.ts:182-189`（直接讀 signal）
- `tools/parity/api.ts:1214-1235`（hostDirectives 的 output 計入公開 API）

**修法**

從 MznTextField 的 `hostDirectives` 拿掉 `outputs` 項目。directive 的 signal（`isHoveredState`、`isFocusedState`、`hasValueState`）保留供內部使用；directive 自己是否保留這些 output 屬於同一個決定。

**要改的檔案**

- `packages/ng/text-field/text-field.component.ts`
- `packages/ng/text-field/text-field-host.directive.ts`
- `packages/ng/text-field/text-field.component.spec.ts`

**對使用端的影響**

外部樣板在 `<div mznTextField>` 上綁 `(hoveredChange)`、`(focusedChange)` 或 `(hasValueChange)` 會編譯失敗。

**驗證方式**

`yarn check packages/ng --templates`、text-field 單元測試、重跑 text-field 的 API parity。

**共用根因**：無。

**驗證者的意見**

已確認：三個 output 來自 hostDirectives（`text-field.component.ts:67`），packages/ng 底下沒有樣板綁定它們。

**待決問題**

問題：MznTextField 透過 hostDirectives 對外公開 hoveredChange / focusedChange / hasValueChange 三個 output；React 把這些當內部狀態、不對外，packages/ng 內也沒有任何元件綁定它們。要移除嗎？

選項與後果：

- A. 從 MznTextField 的 hostDirectives.outputs 拿掉。
  後果：3 個 diff 消失；breaking，外部若有樣板綁這三個事件會編譯失敗。內部以 signal 讀取狀態的寫法不受影響。
- B. 保留，新增 deviation 列。
  後果：不 breaking；(text-field, `__api__`, output) 這一列會把 text-field 其他 output diff 一起隱藏。
- C. 先標 @deprecated，下一個 breaking 版本再移除。
  後果：不 breaking；移除前這 3 個 diff 一直留在報告裡。

建議：選 A。React 沒有對應的 API、內部沒有使用者，ng 還在 1.0.0-rc.32。

## 未涵蓋的 diff

無。

accounting 逐元件相符：

| 元件        | 實際 | 已歸因 |
| ----------- | ---- | ------ |
| filter-area | 64   | 64     |
| form        | 6    | 6      |
| input       | 29   | 29     |
| text-field  | 22   | 22     |

## 報告看不到的差異

### 分析階段的 observations

1. DEVIATIONS.md 的 `input | __api__ | input` 列（為 aria-label alias 而寫）抑制了 `input` 全部 input 類 API diff，因為抑制的 key 只有 (component, story, kind)（`tools/parity/deviations.ts:73-88`）。它蓋住的實際差異（`Input.tsx` 對 `input.component.ts`）：React 的 `id` / `name` / `options` / `value` / `readonly` 對 Angular 的 `inputId` / `inputName` / `selectOptions` / `externalValue`（alias `value`）/ `readonlyState`（alias `readonly`）；React 的 `inputProps`、`selectedValue`、`forceShowClearable`、`hideSuffixWhenClearable`、`warning` 在 Angular 沒有 input；Angular 專屬的 `prefixIcon` / `prefixText` / `suffixText`。任何新的 deviation 列都有同樣粗的涵蓋範圍。
2. API extractor 讀的是 Angular 的欄位名稱而不是 alias（`tools/parity/api.ts:1207-1213`），所以 `externalValue` 與 `readonlyState` 會被算成改名，雖然樣板綁的是 `value` 與 `readonly`。
3. filter-area：filter-area-1 修好後，展開切換按鈕缺少的 `type="button"`（`filter-area.component.ts:137-149` vs `FilterArea.tsx:219`）會浮現為 4 筆新的 attr diff。這在今天就是真的 bug：`<form>` 裡沒有 type 的 `<button>` 會送出表單。
4. filter-area 的展開狀態沒有任何 story 渲染，所以未被量測：React 把 lines 直接放在 host 下，只用 row 包住 actions（`FilterArea.tsx:238-244`）；Angular 保留同一個 row，以 inline 樣式切成 `flex-direction: column`（`filter-area.component.ts:109-113`）。
5. filter-area 的 `size` 在 Angular 不會傳遞給巢狀欄位：React 的 Filter 以 context size clone 每個欄位（`Filter.tsx:121-140`）；Angular 的 `MznFilter.contextSize`（`filter.component.ts:108`）沒有任何地方讀取，Sub Size story 以手動在每個欄位傳 `[size]` 掩蓋了這一點（`filter-area.stories.ts:221-238`）。
6. Angular 的 `submitButtonProps` / `resetButtonProps` 只接受 `disabled`、`loading`、`variant`（`filter-area.component.ts:32-39`）；React 接受完整的 ButtonProps（`FilterArea.tsx:69,84`）。input 名稱相同，所以 API diff 看不出來。
7. React 會卸載收合的 FilterLine，所以在後面幾行輸入的非受控欄位值在收合時會遺失；Angular 不論採用哪個修法選項，投影的欄位實例都會保留。與 pitfall F22 是同一類陷阱。
8. form：元件 API 從未被比對。報告資料夾對應到 pascal 名稱 `Form`，但沒有 `Form.tsx` 或 `FormProps`，所以 `diffApi` 找不到檔案並被靜默略過（`compare.ts:896-897`、`api.ts:89-120`）。FormField / FormLabel / FormHintText 的 props 與 Angular input 之間是否一致，未經驗證。
9. Form Playground：React 的 story 把 checkbox 的 label 當作 children 傳入，而 Checkbox 不渲染 children（`Form.stories.tsx:234-239`），所以 React story 顯示的是沒有 label 的 checkbox；Angular story 刻意照抄這個結果（註解在 `form-field.stories.ts:286-287`）。這是被靜默鏡像的 React story 缺陷。
10. 未命名的 CheckboxGroup：React 讓整個 group 共用一個產生的 name（`CheckboxGroup.tsx:259-260`）；Angular 退回每個 checkbox 自己的 id（`checkbox.component.ts:448-453`），所以每個 checkbox 的 name 都不同。harness 把兩者都收斂成 `<id>`，看不到這個差異。
11. Input 的 Select Input story：React 用 `defaultValue` `'https://'`（`Input.stories.tsx:555,561,567`）；Angular 用 `value="https://"` 且沒有 valueChange handler（`input.stories.ts:324,333,342`）。綁了外部值時，`onInput` 會把原生 input 重新同步成未改變的顯示值（`input.component.ts:628-632,771-775`），所以那三個 Angular 欄位無法編輯。DOM diff 看不到。
12. 同名或改名的 output 背後的 payload 與語意差異，名稱層級的 API diff 看不到：React `onChange` 傳 ChangeEvent，Angular 發出字串；React `onSelect` 傳選項 id，Angular 傳整個 DropdownOption；React 的 `onClear` 會取代內建清除（`Input.tsx:439`）。
13. TextField role：有 `onClick` 時 React 把預設 role 切成 `button`（`useTextFieldControl.ts:12`）。Angular 偵測不到 `(click)` listener，所以即使做完 text-field-1，這個分支仍無法鏡像；沒有任何 story 在不指定 role 的情況下走到這個分支。
14. Angular 21.2.6 會為同名事件同時註冊 DOM listener 與 output 訂閱（`node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:15439-15452`）。既有以會冒泡的原生事件命名的 output，除非像 `tabs.component.ts:157-174` 那樣加 guard，否則都會受影響；例如 dropdown 的 `select` 與 `close` output（`dropdown.component.ts:532,570`）就沒有這種 guard。

### 驗證者的 notes

1. 筆數與 diffs.json 相符：filter-area 64（56 + 4 + 4）、form 6、input 29（17 + 4 + 2 + 1 + 2 + 2 + 1）、text-field 22（14 + 1 + 3 + 1 + 3）。沒有重複計算，也沒有未涵蓋的 diff。input-8 以筆數 0 加入，因為它的 diff 被抑制、不在報告裡。
2. 為了驗證「被隱藏的 diff」這個 observation，驗證者以唯讀方式執行了 harness 自己的 extractor（透過 tsx 呼叫 `tools/parity/api.ts` 的 `diffApi`，腳本在 （一次性腳本，未保留））。沒有跑 parity、沒有啟動 Storybook、沒有在 repo 內寫任何檔案。結果：Input 有 21 筆 input 類 diff（3 筆 aria-\* 加上 input-8 的 18 筆）；TextField 與 FilterArea 與各自的報告相符；FormField、Filter、FilterLine 為 0 筆 API diff；`Form` 在兩邊都解析不到檔案，所以 form 的報告從未比對 API（分析的 observation 得到確認）。
3. 分析沒有衡量到的先例：許多 Angular output 已經為了鏡像 React 而沿用原生事件的名稱（tabs 的 `change`，在 `tabs.component.ts:157-174` 有 guard；dropdown 的 `select` / `close`；select 的 `change` / `clear`；date-picker、time-picker、calendar、cascader 的 `change`）。目前核可的改名列只針對不同的限制：dropdown 的 `opened`（input 與 output 不能同名）與 accordion 的 `expandedChange`（雙向綁定）。這削弱了本家族裡每一個「保留 Angular 名稱加 deviation 列」的建議。
4. input-5 與 input-6 共有、而分析漏掉的行為變更：一旦 `<div mznInput>` 上存在名為 `change` 或 `select` 的 output，且內部 input 的原生事件被擋下，既有寫在該 host 上的 `(change)` / `(select)` 綁定就會從原生 DOM 事件變成 output 的 payload。依 owner 的規則 2a，這是既有畫面的使用者會察覺的變化。
5. 應該只問一次、而不是每個元件各問一次的共用決定：
   1. 與原生事件同名的 output 命名（filter-area-3、input-5、input-6、select-button 等）。
   2. Angular 專屬 story（input-4 加上 pagination、tab、table、transition）。
   3. 與替代品並存的 deprecated output（text-field-4 加上 auto-complete 與 dropdown-action）。
   4. 抑制整個 (component, kind) 的 deviation 列（input-8）。
6. filter-area-1：「單一 ng-template 包 ng-content、經 NgTemplateOutlet 輸出，切換分支時不會重建投影內容」是常見的 Angular 寫法，但這裡沒有實際執行；計劃應要求先以單元測試確認，再依賴選項 A+。
7. 沒有任何 diff 顯示、但已在原始碼確認、值得在計劃裡寫一行的缺口：
   - FilterArea 的 size 不會傳遞給巢狀欄位（`filter.component.ts:108` 未被使用；`Filter.tsx:121-140` 會 clone size），Sub Size story 掩蓋了它。
   - `submitButtonProps` / `resetButtonProps` 只接受 `disabled`、`loading`、`variant`。
   - FilterArea 的展開狀態在兩邊都沒有 story。
   - 未命名的 Angular CheckboxGroup 讓每個 checkbox 的 name 都不同。
   - React 的 Form Playground story 把 checkbox label 當作 children 傳入，而 Checkbox 不渲染它（Angular story 刻意照抄的 React story 缺陷，`form-field.stories.ts:286-287`）。依規則 4，最後這一項由 owner 決定。
8. 看起來有疑問、卻正被鏡像或被拿來詢問的 React 行為：
   - TextField 在內含真正 input 的 wrapper 上預設 `role="textbox"`（React 自己的 JSDoc 稱之為 axe 違規，而 React 的 TextField stories 正是這樣做）。
   - Input 的 `onClear` 取代內建清除，使非受控欄位不會被清除。
   - FilterArea 丟棄收合行的非受控值。
   - Select-like 的 TextField story 有鍵盤 handler 卻沒有 tabIndex。
