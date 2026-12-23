# pickers 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族共 9 個元件、135 筆 diff，歸為 18 個 cluster，沒有未涵蓋的 diff。

- 元件與 diff 數：multiple-date-picker 51、calendar 18、date-time-range-picker 13、date-picker 12、date-time-picker 12、time-panel 10、time-picker 8、date-range-picker 6、time-range-picker 5。
- 各 category 筆數：ng-bug 56（3 個 cluster）、ng-extra-api 38（8 個）、react-bug 29（3 個）、ng-missing-feature 9（2 個）、ng-api-rename 2（1 個）、story-mismatch 1（1 個）。
- 18 個 cluster 中有 16 個需要決定，只有 multiple-date-picker-1 與 multiple-date-picker-3 可以直接動工。
- 所有結論都來自既有的 `tools/parity/.out` 報告與原始碼閱讀；分析時沒有執行 Storybook、`yarn parity`、測試或 typecheck，也沒有修改 repository。

## 總表

| ID                       | 元件                                                                                                         | 標題                                                                                 | 筆數 | category           | breaking | 需要決定 | effort | 信心   | verdict   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ | ---- | ------------------ | -------- | -------- | ------ | ------ | --------- |
| date-picker-1            | date-picker、date-time-picker、date-time-range-picker、date-range-picker、time-picker、time-range-picker     | `aria-readonly="false"` 遺失：Angular `readOnly` 分不出未設定與 false                | 12   | ng-bug             | 否       | 是       | M      | high   | corrected |
| calendar-1               | calendar、time-panel                                                                                         | Footer 按鈕：React Button 沒有 `type`，Angular 寫死 `type="button"`                  | 14   | react-bug          | 否       | 是       | S      | high   | confirmed |
| calendar-2               | calendar、date-picker、date-range-picker、date-time-range-picker、time-picker、time-range-picker、time-panel | 已 deprecated 的舊 output 別名與 React 命名的 output 並存                            | 18   | ng-extra-api       | 是       | 是       | M      | high   | corrected |
| calendar-3               | calendar                                                                                                     | MznCalendar 專屬成員：`noShadow` input 與 `cellHover` output                         | 2    | ng-extra-api       | 是       | 是       | S      | high   | confirmed |
| calendar-4               | calendar、date-picker、date-range-picker                                                                     | Angular 缺 4 個 React story；其中 3 個示範 MznRangeCalendar 沒有的 disabled 範圍掃描 | 4    | ng-missing-feature | 是       | 是       | L      | high   | corrected |
| date-picker-2            | date-picker、date-range-picker、date-time-range-picker、time-picker、time-range-picker                       | 缺 `fadeProps`：Angular picker 面板沒有 Fade                                         | 5    | ng-missing-feature | 否       | 是       | L      | high   | corrected |
| date-picker-3            | date-picker、time-picker                                                                                     | React 型別漏出 DatePicker／TimePicker 一律覆寫的 trigger props                       | 8    | react-bug          | 是       | 是       | S      | high   | corrected |
| date-picker-4            | date-picker                                                                                                  | MznDatePicker 的 flat input，React 只經由 `calendarProps` 提供                       | 3    | ng-extra-api       | 是       | 是       | S      | high   | confirmed |
| date-time-picker-1       | date-time-picker                                                                                             | MznDateTimePicker 公開了 React Omit 掉的 10 個 trigger output                        | 10   | ng-extra-api       | 是       | 是       | S      | high   | confirmed |
| date-time-range-picker-1 | date-time-range-picker                                                                                       | React DateTimeRangePicker 型別繼承了 7 個從未轉傳的 props                            | 7    | react-bug          | 是       | 是       | S      | high   | confirmed |
| time-panel-1             | time-panel                                                                                                   | MznTimePanel 專屬的 `cellHeight` input                                               | 1    | ng-extra-api       | 是       | 是       | S      | high   | corrected |
| multiple-date-picker-1   | multiple-date-picker                                                                                         | Tag 沒有包在 React TagGroup 為每個 child 產生的 span 內                              | 39   | ng-bug             | 否       | 否       | S      | high   | confirmed |
| multiple-date-picker-2   | multiple-date-picker                                                                                         | Overflow counter：class 在 host span 上且多一層 span，React 只有一顆 button          | 5    | ng-bug             | 否       | 是       | M      | medium | corrected |
| multiple-date-picker-3   | multiple-date-picker                                                                                         | Custom Actions story 用 `cancelText`／`confirmText`，文案也不同                      | 1    | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| multiple-date-picker-4   | multiple-date-picker                                                                                         | MznMultipleDatePicker 的 flat `cancelText`／`confirmText` 與 `actions` bundle 並存   | 2    | ng-extra-api       | 是       | 是       | S      | high   | confirmed |
| multiple-date-picker-5   | multiple-date-picker                                                                                         | MznMultipleDatePicker 宣告了從未讀取的 `active` input                                | 1    | ng-extra-api       | 是       | 是       | S      | high   | confirmed |
| multiple-date-picker-6   | multiple-date-picker                                                                                         | MznMultipleDatePicker 專屬的 `mode` input                                            | 1    | ng-extra-api       | 是       | 是       | S      | high   | confirmed |
| multiple-date-picker-7   | multiple-date-picker                                                                                         | change output 命名為 `datesChanged`                                                  | 2    | ng-api-rename      | 是       | 是       | S      | high   | confirmed |

需要用同一個答案的 cluster：

- calendar-2、calendar-3、multiple-date-picker-7：舊 output 名稱與 Angular 專屬成員的處理政策。
- date-picker-3、date-time-range-picker-1：React 型別上存在但無效的 props（連同 MznDateTimePicker 的現況）。
- multiple-date-picker-1、multiple-date-picker-2：trigger 內 tag 與 counter 的外層 span 要一起定案。

## 各 cluster 詳述

### date-picker-1 `aria-readonly="false"` 遺失：Angular `readOnly` 分不出未設定與 false

- 涵蓋的 diff：12 筆（date-picker 1、date-time-picker 2、date-time-range-picker 4、date-range-picker 2、time-picker 1、time-range-picker 2），kind 為 attr，story 只有 Playground。
- 範例路徑：
  - `date-picker Playground //div[1]/div[0]/input[0]@aria-readonly react=false angular=(none)`
  - `date-time-range-picker Playground //div[2]/div[0]/div[0]/div[0]/div[0]/input[0]@aria-readonly react=false angular=(none)`
  - `time-range-picker Playground //div[1]/div[2]/input[0]@aria-readonly react=false angular=(none)`
- 根因：React 以 `aria-readonly={readOnly}` 輸出且沒有預設值，所以 Playground 的 arg `readOnly: false` 會輸出 `aria-readonly="false"`，未傳則不輸出。Angular 宣告 `readOnly = input(false)` 並綁 `[ariaReadonly]="readOnly() || undefined"`，false 與未設定都不輸出 attribute。
- 證據：
  - `packages/react/src/Picker/PickerTrigger.tsx:126-130`（`aria-disabled`／`aria-required` 一律輸出，`aria-readonly` 只在有傳時輸出）
  - `packages/react/src/MultipleDatePicker/MultipleDatePickerTrigger.tsx:97,269`（`readOnly = false`，一律輸出 `aria-readonly`）
  - `packages/ng/picker/picker-trigger.component.ts:84,192`
  - `packages/ng/date-picker/date-picker.stories.ts:56-88,171-186`（只有 Playground wrapper 綁 `readOnly=false`）
  - `packages/ng/checkbox/checkbox.component.ts:326`
- 修法：3 個 trigger 與 6 個 picker 的 `readOnly` 改成 `input<boolean | undefined>(undefined)`，原樣往下傳，並綁 `[ariaReadonly]="readOnly()"`；互動相關的判斷仍用 truthiness。做法與 `MznCheckbox.disabled`（`checkbox.component.ts:326,435`）相同。
- 要改的檔案：
  - `packages/ng/picker/picker-trigger.component.ts`
  - `packages/ng/picker/range-picker-trigger.component.ts`
  - `packages/ng/picker/picker-trigger-with-separator.component.ts`
  - `packages/ng/date-picker/date-picker.component.ts`
  - `packages/ng/date-range-picker/date-range-picker.component.ts`
  - `packages/ng/date-time-picker/date-time-picker.component.ts`
  - `packages/ng/date-time-range-picker/date-time-range-picker.component.ts`
  - `packages/ng/time-picker/time-picker.component.ts`
  - `packages/ng/time-range-picker/time-range-picker.component.ts`
- 對使用端的影響：Template 用法不變。只有明確綁 `[readOnly]="false"` 時，input 會多出 `aria-readonly="false"`。在 TypeScript 中讀取 `picker.readOnly()` 的程式，型別會從 `boolean` 變成 `boolean | undefined`。
- 驗證方式：每個 trigger 寫單元測試（未設定時沒有 `aria-readonly`、`[readOnly]=false` 時為 `"false"`、true 時為 `"true"`）；再重跑 6 個 picker 的 parity，Playground 的 diff 必須消失，其他 story 不得新增 diff。
- 共用根因：`packages/ng/picker/picker-trigger.component.ts`、`range-picker-trigger.component.ts`（DatePicker、TimePicker、DateRangePicker、TimeRangePicker 共用）。
- 驗證者的意見：根因、筆數（1+2+4+2+1+2=12）與修法都已核對；只有 Playground wrapper 綁 `readOnly=false`，預期不會產生新 diff。原分析漏了一個選項：React 已把 `disabled`／`required` 預設為 false（一律輸出這些 aria attribute），`MultipleDatePickerTrigger.tsx:97` 也把 `readOnly` 預設為 false；照這個方式對齊 React，就不必改動 Angular 的型別。

待決問題：

- 問題：React 的 picker 在明確傳入 `readOnly={false}` 時會輸出 `aria-readonly="false"`（未傳則不輸出）；Angular 的 `readOnly = input(false)` 分不出「未設定」與「false」，所以永遠不輸出。這 12 個 diff（6 個 picker 的 Playground）要怎麼消除？
- 選項：
  - A. Angular：6 個 picker 與 3 個 trigger 的 `readOnly` 改成 `input<boolean | undefined>(undefined)`。後果：Template 用法不變；只有明確綁 `[readOnly]="false"` 時多出 `aria-readonly="false"`；在 TS 讀 `readOnly()` 的程式型別變成 `boolean | undefined`。`MznCheckbox.disabled` 已是同樣做法。不動 React／Vue。
  - B. React／Vue：改成 `aria-readonly={readOnly || undefined}`。後果：要改參考實作與 Vue；React 使用者傳 `readOnly={false}` 時不再有 `aria-readonly="false"`；Angular 不動。
  - C. 三套 Storybook 的 Playground 拿掉 `readOnly: false`。後果：diff 消失，但元件差異仍在，只是 story 不再觸發。
  - D. React／Vue 的 picker 把 `readOnly` 預設為 false（比照同檔的 `disabled`、`required`，以及 `MultipleDatePickerTrigger`），Angular 改綁 `[ariaReadonly]="readOnly()"`。後果：三套一律輸出 `aria-readonly`（true 或 false）；Angular input 的型別與預設都不變；React／Vue 所有未傳 `readOnly` 的畫面會多出 `aria-readonly="false"`；屬於改動 React 與 Vue。
- 建議：選 A。只動 Angular、template 層面無感，且有 Checkbox 先例。若不想讓 Angular 的 `readOnly` 型別出現 `undefined`，D 是讓三套一致的替代方案，但要改 React 與 Vue。

### calendar-1 Footer 按鈕：React Button 沒有 `type`，Angular 寫死 `type="button"`

- 涵蓋的 diff：14 筆（calendar 8、time-panel 6），kind 為 attr，stories 為 Calendar Playground、Footer Control、Range Calendar Playground、Playground。
- 範例路徑：
  - `calendar Footer Control //div[1]/div[0]/div[1]/button[0]@type react=(none) angular=button`
  - `calendar Range Calendar Playground //div[3]/div[0]/div[1]/button[1]@type react=(none) angular=button`
  - `time-panel Playground //div[0]/div[1]/div[1]/button[0]@type react=(none) angular=button`
- 根因：React 的 `CalendarFooterControl` 與 `CalendarFooterActions` 渲染 `<Button>` 時沒有傳 `type`，`Button` 本身也不加，所以 DOM 上的 button 沒有 type attribute（HTML 預設為 submit）。Angular 在同樣的按鈕上寫死 `type="button"`。Calendar 的其他按鈕兩邊都有 `type="button"`。
- 證據：
  - `packages/react/src/Calendar/CalendarFooterControl.tsx:31`
  - `packages/react/src/Calendar/CalendarFooterActions.tsx:22,27`
  - `packages/react/src/Calendar/CalendarControls.tsx:72,85,107,120`（同層的其他按鈕有設 `type="button"`）
  - `packages/ng/calendar/calendar-footer-control.component.ts:55`
  - `packages/ng/_internal/calendar-footer-actions/index.ts:56,64`
- 修法（建議做法）：在 React 的 `CalendarFooterControl` 與 `CalendarFooterActions` 對 Button 傳 `type="button"`，放在 `{...actions.*ButtonProps}` 展開之前，讓呼叫端仍可覆寫；Vue 同步。Angular 不動。
- 要改的檔案：
  - `packages/react/src/Calendar/CalendarFooterControl.tsx`
  - `packages/react/src/Calendar/CalendarFooterActions.tsx`
  - `packages/vue/calendar`（footer control／footer actions 的對應檔）
- 對使用端的影響：建議做法下 Angular 使用者無感。React／Vue 使用者：放在 `<form>` 內的 Calendar／TimePanel footer 按鈕不再觸發表單送出。
- 驗證方式：React／Vue 單元測試斷言 footer 按鈕有 `type="button"`；重跑 calendar 與 time-panel 的 parity。
- 共用根因：`packages/react/src/Button/Button.tsx` 不輸出預設的 `type`。跨元件彙總「attr type 45 筆、7 個元件」（content-header、navigation、pagination、tag、upload-picture-card）很可能是同一種形狀，應該給一個一致的答案。
- 驗證者的意見：已核對 React Button 不設 type，`CalendarFooterControl.tsx:31` 與 `CalendarFooterActions.tsx:22,27` 也沒有傳；Angular 寫死。8+6 的重算成立。其他元件同方向的 `@type` diff：upload-picture-card 22、pagination 2、tag 1（合計 39）；content-header 3 與 navigation 3 是另一種形狀。這 39 筆應該用同一個答案。

待決問題：

- 問題：Calendar／TimePanel 的 footer 按鈕（Today、Cancel、Ok）在 React 是沒有 type 的 `<button>`（HTML 預設為 submit），Angular 則寫死 `type="button"`；同一個 Calendar 的其他按鈕 React 都有寫 `type="button"`。要以哪一邊為準？
- 選項：
  - A. 修 React（與 Vue）：footer 按鈕加上 `type="button"`。後果：React／Vue 的 footer 按鈕在 `<form>` 內不再送出表單；Angular 不動；calendar 8 個、time-panel 6 個 diff 消失。屬於改動 React。
  - B. Angular 拿掉 `type="button"`，照抄 React。後果：Angular Popper 預設就地渲染（`disablePortal` 預設 true），放在 `<form>` 內的 picker 按 Cancel／Ok／Today 會送出表單，是既有畫面的行為退步。
  - C. 新增 deviation 列。後果：`(calendar, 各 story, attr)` 與 `(time-panel, Playground, attr)` 會連同這些 story 的其他 attr diff 一起被隱藏。
- 建議：選 A。React 這裡看起來是漏寫（同檔其他按鈕都有 type），照抄到 Angular 反而會造成表單誤送出。

### calendar-2 已 deprecated 的舊 output 別名與 React 命名的 output 並存

- 涵蓋的 diff：18 筆（calendar 7、time-panel 3、date-picker 2、time-picker 2、time-range-picker 2、date-range-picker 1、date-time-range-picker 1），kind 為 output，story 為 `__api__`。
- 範例路徑：
  - `calendar __api__ output.dateChanged react=missing angular=present`（另有 `prevClicked`、`nextClicked`、`doublePrevClicked`、`doubleNextClicked`、`monthControlClicked`、`yearControlClicked`）
  - `time-panel __api__ output.timeChanged / confirmed / cancelled react=missing angular=present`
  - date-range-picker、date-time-range-picker、time-range-picker 的 `output.rangeChanged`；date-picker 的 `dateChanged`、`calendarToggled`；time-picker 的 `timeChanged`、`panelToggled`；time-range-picker 的 `panelToggled`
- 根因：每個元件都已經有 React 命名的 output（`change`、`prev`、`next`、`calendarToggle`、`panelToggle`、`confirm`、`cancel` 等），同時仍把改名前的 output 宣告為 `@deprecated` 別名，emit 相同的 payload。`extractAngularApi` 會計入檔案中每一個 `output()`，所以每個別名都成為 Angular 專屬的 output。
- 證據：
  - `packages/ng/calendar/calendar.component.ts:452-488,635-688`
  - `packages/ng/time-panel/time-panel.component.ts:119-142`
  - `packages/ng/date-picker/date-picker.component.ts:387-412`；`date-picker.stories.ts:76`
  - `packages/ng/calendar/range-calendar.component.ts:349-358`；`date-picker-calendar.component.ts:280`；`time-picker-panel.component.ts:148-154`（子元件的 output 只有舊名）
  - `tools/parity/api.ts:1207-1213`
- 修法：依決定而定。若移除：刪掉 18 個別名 output 與它們的 emit；把 MznCalendar、MznTimePanel 與 6 個 picker 上所有 `(舊名)` 綁定（元件、7 個 story 檔、10 個 spec 檔）改成 React 命名；在 release note 列出改名對照。綁在子元件 output 上的（`MznDatePickerCalendar.dateChanged`、`MznRangeCalendar.rangeChanged`、`MznTimePickerPanel.timeChanged`）不是別名，除非 owner 把改名範圍擴大到那些 class，否則不動。
- 要改的檔案：
  - 元件：`packages/ng/calendar/calendar.component.ts`、`packages/ng/calendar/range-calendar.component.ts`、`packages/ng/time-panel/time-panel.component.ts`、`packages/ng/date-picker/date-picker.component.ts`、`packages/ng/date-picker/date-picker-calendar.component.ts`、`packages/ng/date-range-picker/date-range-picker.component.ts`、`packages/ng/date-time-range-picker/date-time-range-picker.component.ts`、`packages/ng/time-picker/time-picker.component.ts`、`packages/ng/time-picker/time-picker-panel.component.ts`、`packages/ng/time-range-picker/time-range-picker.component.ts`、`packages/ng/date-time-picker/date-time-picker.component.ts`、`packages/ng/multiple-date-picker/multiple-date-picker.component.ts`
  - Stories：`packages/ng/calendar/calendar.stories.ts`、`packages/ng/time-panel/time-panel.stories.ts`、`packages/ng/date-picker/date-picker.stories.ts`、`packages/ng/date-range-picker/date-range-picker.stories.ts`、`packages/ng/date-time-range-picker/date-time-range-picker.stories.ts`、`packages/ng/time-picker/time-picker.stories.ts`、`packages/ng/time-range-picker/time-range-picker.stories.ts`
  - Specs：`packages/ng/calendar/calendar.component.spec.ts`、`packages/ng/time-panel/time-panel.component.spec.ts`、`packages/ng/date-picker/date-picker.typing.spec.ts`、`packages/ng/date-picker/date-picker.typing-validation.spec.ts`、`packages/ng/date-range-picker/date-range-picker.typing.spec.ts`、`packages/ng/date-range-picker/date-range-picker.typing-validation.spec.ts`、`packages/ng/time-picker/time-picker.click-away.spec.ts`、`packages/ng/time-picker/time-picker.typing.spec.ts`、`packages/ng/time-range-picker/time-range-picker.click-away.spec.ts`、`packages/ng/time-range-picker/time-range-picker.typing.spec.ts`
- 對使用端的影響：若移除，仍綁 `(dateChanged)`、`(rangeChanged)`、`(timeChanged)`、`(panelToggled)`、`(calendarToggled)`、`(prevClicked)` 等舊名稱的 template 會編譯失敗，需改成 `(change)`、`(panelToggle)`、`(calendarToggle)`、`(prev)` 等 React 命名。
- 驗證方式：`yarn check`（綁到已移除 output 的 template 會編譯失敗）、React 命名 output 的單元測試、重跑 7 個元件的 parity，列出的 output diff 必須消失。
- 共用根因：`packages/ng` 全套件保留 `@deprecated` output 別名的慣例（28 個檔案）。彙總中的 `output.closed` 8、`clicked` 5、`cleared` 3、`cancelled` 3、`confirmed` 3、`rangeChanged` 3 看起來是同一個原因。
- 驗證者的意見：18 個別名都已核對，全部標有 `@deprecated` 且有 React 命名的對應 output。原分析的 filesToChange 太短：另有 5 個 story 檔與 10 個 spec 檔綁了舊名（`date-picker.stories` 14 處、`date-range-picker.stories` 13 處）。對外匯出的子元件（MznRangeCalendar、MznDatePickerCalendar、MznTimePickerPanel、MznDateRangePickerCalendar）帶有舊名稱且沒有對應的新名稱，而且不在任何報告的比對範圍內。

待決問題：

- 問題：pickers 家族有 18 個已標 `@deprecated` 的舊 output 別名（`dateChanged`、`rangeChanged`、`timeChanged`、`panelToggled`、`calendarToggled`、`confirmed`、`cancelled`、`prevClicked` 等），React 命名的新 output 都已存在且同時 emit。這些別名要怎麼處理？（`packages/ng` 有 28 個檔案含 `@deprecated`，這個答案會成為整個套件的通用做法）
- 選項：
  - A. 現在移除（ng 仍是 1.0.0-rc）。後果：仍綁舊名稱的使用端 template 會編譯失敗，release note 需附新舊名稱對照；內部用到舊名的元件與 story 一併改名。18 個 diff 消失。
  - B. 保留到 1.0，harness 新增規則略過標有 `@deprecated` 的 output。後果：不破壞使用端；需改 harness（新規則），別名繼續存在，之後還要再移除一次。
  - C. 保留並逐元件加 deviation 列。後果：`(元件, __api__, output)` 會把該元件所有 output diff 一起隱藏，日後新增的 output 差異看不到。
- 建議：選 A。RC 階段移除成本最低，且每個別名都有等價的 React 命名 output；不建議 C，因為 deviation 的粒度會連帶隱藏其他差異。

### calendar-3 MznCalendar 專屬成員：`noShadow` input 與 `cellHover` output

- 涵蓋的 diff：2 筆（calendar 2），kind 為 input、output，story 為 `__api__`。
- 範例路徑：
  - `calendar __api__ input.noShadow react=missing angular=present`
  - `calendar __api__ output.cellHover react=missing angular=present`
- 根因：`MznCalendar.noShadow` 用來切換 `calendarClasses.noShadowHost`；React 沒有這個 prop，`RangeCalendar` 是透過 `className` 傳入該 class。`MznCalendar.cellHover` 是不分模式的 hover output；React 只有各模式各自的 `onDateHover`／`onWeekHover` 等（Angular 也都有）。
- 證據：
  - `packages/ng/calendar/calendar.component.ts:369,517`（`noShadow`）
  - `packages/ng/calendar/calendar.component.ts:428-450,458`（各模式 hover output 與 `cellHover`）
  - `packages/react/src/Calendar/RangeCalendar.tsx:503,545`（經由 `className` 傳 `noShadowHost`）
  - `packages/react/src/DatePicker/DatePickerCalendar.tsx:226-237`（各模式 hover 的接線）
  - `packages/ng/multiple-date-picker/multiple-date-picker.component.ts:393-395`（已改用 class 綁定而非 `noShadow`）
- 修法：依決定而定。若移除：range-calendar 的兩個 calendar（L143、L185）改成以 `[class]` 綁 `noShadowHost`（multiple-date-picker 已是這個做法），並刪除 `noShadow`；把 `(cellHover)` 的使用處（range-calendar L173/215、date-picker-calendar L154、date-range-picker-calendar L129）改綁各模式的 hover output，並刪除 `cellHover`。
- 要改的檔案：
  - `packages/ng/calendar/calendar.component.ts`
  - `packages/ng/calendar/range-calendar.component.ts`
  - `packages/ng/date-picker/date-picker-calendar.component.ts`
  - `packages/ng/date-range-picker/date-range-picker-calendar.component.ts`
  - `packages/ng/calendar/calendar.component.spec.ts`（驗證者補充：L625-636 斷言了 `cellHover`）
- 對使用端的影響：若移除，直接使用 `<div mznCalendar [noShadow]>` 或 `(cellHover)` 的 template 會編譯失敗；需改用 class 與各模式的 hover output（`dateHover`、`weekHover`、`monthHover` 等）。
- 驗證方式：單元測試確認 range calendar 的兩個 calendar 仍有 no-shadow class，且每種模式仍會預覽 hover 的範圍；重跑 calendar、date-picker、date-range-picker 的 parity。
- 共用根因：無。
- 驗證者的意見：已核對 `noShadow`（`calendar.component.ts:369,517`；只有 `range-calendar.component.ts:143,185` 設定它）與 `cellHover`（`:458`，在 `:595-621` 與各模式 output 一起 emit）。要把 `packages/ng/calendar/calendar.component.spec.ts:625-636` 加進要改的檔案，它斷言了 `cellHover`。改綁時，兩個內層 calendar 各需要綁 6 個各模式 output。

待決問題：

- 問題：MznCalendar 有兩個 React 沒有、也未標 deprecated 的公開成員：`noShadow` input（React 是由父層傳 class）與 `cellHover` output（React 只有各模式各自的 hover callback，Angular 也已具備）。要移除嗎？
- 選項：
  - A. 兩個都移除。後果：內部使用者改成綁 class 與各模式 hover output；外部用到 `[noShadow]` 或 `(cellHover)` 的 template 會編譯失敗。2 個 diff 消失。
  - B. 標為 `@deprecated`，依 calendar-2 的答案處理。後果：不立即破壞使用端；diff 何時消失取決於 calendar-2。
  - C. 保留並記 deviation。後果：`(calendar, __api__, input)` 與 `(calendar, __api__, output)` 兩列會隱藏 Calendar 所有 input／output diff。
- 建議：若 calendar-2 選 A，這裡也選 A 一次改完；否則選 B。

### calendar-4 Angular 缺 4 個 React story；其中 3 個示範 MznRangeCalendar 沒有的 disabled 範圍掃描

- 涵蓋的 diff：4 筆（calendar 1、date-picker 1、date-range-picker 2），kind 為 missing，stories 為 Range Calendar Disabled In Range、Near Viewport Edge、Disabled In Range Behavior、Hover Range Selection。
- 範例路徑：
  - `calendar Range Calendar Disabled In Range / react=internal-calendar--range-calendar-disabled-in-range angular=null`
  - `date-picker Near Viewport Edge / react=data-entry-datepicker--near-viewport-edge angular=null`
  - `date-range-picker Hover Range Selection / react=data-entry-daterangepicker--hover-range-selection angular=null`
- 根因：4 個 React story 在 Angular 沒有對應的 export。其中 3 個（RangeCalendarDisabledInRange、DisabledInRangeBehavior、HoverRangeSelection）示範的是 React 的 `useRangeScan`：範圍內含 disabled 日期時不高亮、也不送出。Angular 的 MznRangeCalendar 沒有掃描：`handleRangeSelection` 任何範圍都會 emit，`effectiveIsDateInRange` 一律套用 `isDateInRange`。Vue 有 `use-range-scan.ts`。NearViewportEdge 是單純缺 story。
- 證據：
  - `packages/react/src/Calendar/RangeCalendar.tsx:345-380`（`scanRange`、`shouldSuppressInRange`）
  - `packages/react/src/Calendar/useRangeScan.ts:42-55`
  - `packages/ng/calendar/range-calendar.component.ts:548-551`（`effectiveIsDateInRange`）、`709-730`（`handleRangeSelection` 無條件 emit）
  - `packages/vue/calendar/use-range-scan.ts`（Vue 已移植；`packages/ng` 除了 `calendar.stories.ts:586-608` 之外找不到 scan）
  - `packages/react/src/Calendar/Calendar.stories.tsx:514-541`；`DateRangePicker.stories.tsx:923,1007`；`DatePicker.stories.tsx:778`
- 修法：移植 4 個 story。把 `useRangeScan` 移植到 MznRangeCalendar：用該模式的 disabled 判斷式掃描 `[start, end]`，上限 4000 步；結果不是 clear 時，拿掉 in-range 高亮（含 hover 預覽），並重新開始選取而不是 emit。已移植的 RangeCalendarScanLimit story 的說明文字描述的就是這個行為，邏輯要共用。
- 要改的檔案：
  - `packages/ng/calendar/range-calendar.component.ts`
  - `packages/ng/calendar/range-calendar.component.spec.ts`
  - `packages/ng/calendar/calendar.stories.ts`
  - `packages/ng/date-picker/date-picker.stories.ts`
  - `packages/ng/date-range-picker/date-range-picker.stories.ts`
  - `packages/ng/date-range-picker/date-range-picker-calendar.component.ts`
- 對使用端的影響：只移植 story 時無影響。若同時移植 range scan：Angular 既有畫面中，跨過 disabled 日期（或超過掃描上限）的範圍不再高亮，也不能被選取，點第二下會改為重新開始選取，與 React、Vue 相同。
- 驗證方式：MznRangeCalendar 的單元測試（範圍內含 disabled 日期時不高亮也不 emit、掃描達上限時重新開始選取、沒有限制的長範圍仍正常）。`yarn parity:stories`，再重跑 calendar、date-picker、date-range-picker 的 parity。真實瀏覽器：重做 HoverRangeSelection 與 RangeCalendarScanLimit 的操作步驟，並確認 NearViewportEdge 會向上翻。
- 共用根因：無。
- 驗證者的意見：4 個 export 確實不存在，但原分析「它們用到的 input 都已存在」掩蓋了元件層的缺口：Angular 的 MznRangeCalendar 沒有 React `useRangeScan` 的對應物（Vue 有）。`handleRangeSelection` 任何範圍都會送出，`effectiveIsDateInRange` 從不抑制高亮，所以 4 個 story 中有 3 個描述的是 Angular 沒有的行為。需要 owner 決定；effort 是 L，不是 M。

待決問題：

- 問題：React 有 4 個 story 在 Angular 沒有。其中 3 個示範的是 React RangeCalendar 的規則：範圍內含 disabled 日期時不高亮、也不送出（`useRangeScan`，Vue 已移植）。Angular 的 MznRangeCalendar 沒有這個規則，任何範圍都會送出並高亮。要怎麼處理？
- 選項：
  - A. 移植 4 個 story，並把 range scan 移植到 MznRangeCalendar。後果：Angular 既有畫面行為改變：跨過 disabled 日期的範圍不再能選取、也不高亮，與 React、Vue 一致；工作量超過一天，需要單元測試。4 個 diff 消失，移植後的 story 才可能真正為 0。
  - B. 只移植 4 個 story，元件之後再補。後果：4 個 missing diff 消失，但 Range Calendar Disabled In Range 會立刻出現新的 DOM diff（Angular 仍高亮約 50 格）；另外兩個 story 的說明文字與 Angular 實際行為不符。
  - C. 先只移植 Near Viewport Edge，其餘 3 個等 range scan 完成再加。後果：剩 3 個 missing diff，直到元件補齊；不會出現說明與行為不符的 story。
- 建議：選 A。這是 React 已修、Vue 已跟上的行為修正，Angular 落後；只補 story 會讓 diff 從 missing 變成真正的 DOM diff。因為會改變既有畫面的選取行為，需要使用者確認。

### date-picker-2 缺 `fadeProps`：Angular picker 面板沒有 Fade

- 涵蓋的 diff：5 筆（date-picker、date-range-picker、date-time-range-picker、time-picker、time-range-picker 各 1），kind 為 input，story 為 `__api__`。
- 範例路徑：
  - `date-picker __api__ input.fadeProps react=present angular=missing`
  - `time-range-picker __api__ input.fadeProps react=present angular=missing`
- 根因：React 的 picker 接受 `fadeProps` 並交給 `InputTriggerPopper`，後者把 popper 包在 `<Fade>` 內。Angular 的 picker 把面板放在 `@if (isOpen())` 內渲染，沒有 fade，也沒有宣告 `fadeProps`。只有 date-time-picker 有一列 deviation；那一列的理由（Angular 沒有 transition 層）已不成立，`[mznFade]` 已存在。
- 證據：
  - `packages/react/src/_internal/InputTriggerPopper/InputTriggerPopper.tsx:8-12,47`
  - `packages/ng/date-picker/date-picker.component.ts:207-239`（面板在 `@if` 內，沒有 fade）
  - `packages/ng/transition/fade.directive.ts:55-109`
  - `DEVIATIONS.md:15`；`tools/parity/deviations.ts:82-95`；`tools/parity/compare.ts:911`
  - `CLAUDE.md`（Angular Component Input Architecture 的例外）與 `.claude/skills/architecting-angular-components/SKILL.md:158-164`
- 修法：依決定而定。若實作：6 個 picker 新增 `fadeProps` bundle input（內容為 MznFade 的 inputs），面板套上 `mznFade` 並在離場動畫結束前保持掛載，移除 date-time-picker 那一列 deviation。不要照現行格式逐元件加 `input` 列：每一列都會隱藏該元件所有的 input diff。
- 要改的檔案：
  - `packages/ng/date-picker/date-picker.component.ts`
  - `packages/ng/date-picker/date-picker-calendar.component.ts`
  - `packages/ng/date-range-picker/date-range-picker.component.ts`
  - `packages/ng/date-range-picker/date-range-picker-calendar.component.ts`
  - `packages/ng/date-time-picker/date-time-picker.component.ts`
  - `packages/ng/date-time-range-picker/date-time-range-picker.component.ts`
  - `packages/ng/time-picker/time-picker.component.ts`
  - `packages/ng/time-picker/time-picker-panel.component.ts`
  - `packages/ng/time-range-picker/time-range-picker.component.ts`
  - `DEVIATIONS.md`
  - `CLAUDE.md`
  - `.claude/skills/architecting-angular-components/SKILL.md`
- 對使用端的影響：若實作，所有 picker 的彈出面板開關時會多出淡入淡出（與 React 相同），並新增可調整的 `[fadeProps]`。若只記 deviation，使用者無感。
- 驗證方式：`fadeProps` 轉傳與「面板在離場結束前保持掛載」的單元測試；在真實瀏覽器對照 React 檢查進場／離場動畫；移除 date-time-picker 那一列後重跑 6 個 picker 的 parity。
- 共用根因：picker 的 popper 面板（Angular 沒有 React `InputTriggerPopper` 內 Fade 的對應物）；`DEVIATIONS.md` 列的粒度為 `(component, story, kind)`。
- 驗證者的意見：事實已核對：Angular 的 picker 完全沒有 `fadeProps` 也沒有 fade；那一列 deviation 抑制了 date-time-picker 所有的 input diff。原本的待決問題漏了一點：`CLAUDE.md` 與 SKILL.md 第 3 點把 `fadeProps` 明列為固定的 deviation 例外，所以選項 A 等於推翻一條寫下來的規則，那些文件必須一起改。

待決問題：

- 問題：React 的 DatePicker、DateRangePicker、DateTimeRangePicker、TimePicker、TimeRangePicker 都有 `fadeProps`，彈出面板會淡入淡出；Angular 沒有這個 input，面板是瞬間出現／消失。專案規則（`CLAUDE.md` 與 architecting-angular-components SKILL 第 3 點）目前明寫 `fadeProps` 屬於「記 deviation」的例外，但 date-time-picker 那一列自己也寫著「Angular 有 transition 層之後應補上 fadeProps 並移除此列」，而 `mznFade` directive 現在已存在。這 5 個 diff 要怎麼處理？
- 選項：
  - A. 實作：6 個 picker 的面板套上 `mznFade` 並新增 `fadeProps`，移除 date-time-picker 的 deviation 列，同步改掉 `CLAUDE.md` 與 SKILL 的例外說明。後果：使用者會看到面板開關多了淡入淡出（MultipleDatePicker 的面板在 React 也有淡入淡出，需一併決定）；離場動畫期間面板要保持掛載，必須與 PR 578「只在開啟時渲染」及 pitfall F22 一起設計；工作量超過一天。
  - B. 維持現行規則，比照 date-time-picker 再加 5 列 deviation。後果：`(元件, __api__, input)` 會把該元件全部 input diff 隱藏（date-picker 目前另有 7 個 input diff 會一起消失），之後新的 input 差異都看不到。
  - C. 維持現行規則，但先讓 deviation 列能指定單一 prop，再加 5 列並收窄既有那列。後果：需改 harness 與 `DEVIATIONS.md` 格式；元件行為不變，Angular 面板仍沒有淡入淡出。
- 建議：選 A。原本無法實作的理由已不存在，且那一列本身就要求補上。若近期不想改動畫行為則選 C。不建議 B，因為會連帶隱藏其他 input diff。

### date-picker-3 React 型別漏出 DatePicker／TimePicker 一律覆寫的 trigger props

- 涵蓋的 diff：8 筆（date-picker 4、time-picker 4），kind 為 input，story 為 `__api__`。
- 範例路徑：
  - `date-picker __api__ input.forceShowClearable react=present angular=missing`
  - `date-picker __api__ input.validate react=present angular=missing`
  - `time-picker __api__ input.hoverValue react=present angular=missing`
- 根因：`DatePickerProps`／`TimePickerProps` 繼承 `Omit<PickerTriggerProps, ...>` 時沒有 omit 這 4 個名稱，但元件在 `{...restTriggerProps}` 之後才設定 `forceShowClearable`、`hideSuffixWhenClearable`、`hoverValue`、`validate`，所以呼叫端傳的值永遠不會生效（pitfall F3）。Angular 一個都沒有宣告。
- 證據：
  - `packages/react/src/DatePicker/DatePicker.tsx:44-55`（Omit 清單）、`380-416`（先展開，再設這 4 個）
  - `packages/react/src/TimePicker/TimePicker.tsx:35-43, 375-409`
  - `.claude/skills/fixing-mezzanine/pitfalls.md:31-47`（F3 的修法：明確轉傳；F4 的修法：預設值放在展開之前）
  - `packages/react/src/DateRangePicker/DateRangePicker.tsx:74-75,459-460`（`validateFrom`／`validateTo` 是有效的）
  - `packages/ng/date-time-picker/date-time-picker.component.ts:827,872`（呼叫端的 `hoverValueLeft`／`forceShowClearable` 優先）；`packages/react/package.json:3`（1.14.0）
- 修法（建議做法）：把這 4 個名稱加進 React `DatePicker.tsx` 與 `TimePicker.tsx` 的 `Omit` 清單，以及 Vue 的 prop 型別。Angular 不改。
- 要改的檔案：
  - `packages/react/src/DatePicker/DatePicker.tsx`
  - `packages/react/src/TimePicker/TimePicker.tsx`
  - `packages/vue/date-picker` 與 `packages/vue/time-picker` 的 prop 型別
- 對使用端的影響：Angular 使用者無感。React（與 Vue）專案若有傳這 4 個本來就無效的 prop，會出現 TypeScript 錯誤；執行期行為不變。
- 驗證方式：React 與 Vue 跑 `yarn check`；重跑 date-picker 與 time-picker 的 parity，這 4 個 input 不得再出現。
- 共用根因：React picker 的 prop 型別以 `extends Omit<PickerTriggerProps | TextFieldProps, ...>` 組成；彙總中的 `input.forceShowClearable` 4 與 `input.hideSuffixWhenClearable` 4 就是這個原因（date-picker、time-picker、date-time-range-picker，另加本家族以外的一個元件）。
- 驗證者的意見：根因與筆數已核對。原本的待決問題引用 pitfall F3 來支持「收窄型別」，但 F3 記錄的修法（PR 531）是把 prop 轉傳出去，F4 則認為「預設值放在展開之後」才是 bug。React 是正式版 1.14.0，收窄型別在那邊是型別層面的破壞。`validate` 有有效的兄弟 prop（`validateFrom`／`validateTo`、`validateLeft`／`validateRight`）。

待決問題：

- 問題：React 的 DatePicker 與 TimePicker 型別上接受 `forceShowClearable`、`hideSuffixWhenClearable`、`hoverValue`、`validate`，但元件在展開 props 之後又用內部值覆寫，使用端傳了無效。Angular 沒有這 4 個 input（共 8 個 diff）。專案過去對同類問題的做法是「讓它生效」（pitfall F3 的 PR 531 改為轉傳、F4 改為預設值放在展開之前），而 Angular 的 MznDateTimePicker 也已讓 `forceShowClearable` 與 `hoverValueLeft` 由使用端覆寫。這次要以哪邊為準？
- 選項：
  - A. 收窄 React（與 Vue）型別：把這 4 個名稱加進 Omit。後果：執行期行為不變；React 已是正式版 1.14.0，有傳這些無效 prop 的專案升級後會出現 TS 錯誤；Angular 不需改動。與 TimePicker 省略 `onCancel`／`onConfirm` 的做法一致。
  - B. 三套都改成使用端的值優先（比照 F4 與 MznDateTimePicker）。後果：不破壞任何人；React／Vue 把預設值移到展開之前，Angular 在 MznDatePicker、MznTimePicker 新增 4 個 input；屬於新增行為，三套都要測試。
  - C. 拆開處理：`validate` 讓它生效（兄弟元件的 `validateFrom`／`validateTo`、`validateLeft`／`validateRight` 都有效），其餘 3 個從型別移除。後果：`validate` 成為三套都有的新功能；`forceShowClearable`、`hideSuffixWhenClearable`、`hoverValue` 從 React／Vue 型別消失（TS 層面的破壞）。
  - D. Angular 補上 4 個 input 但不生效。後果：diff 歸零，但 Angular 多出沒有作用的公開 API。
- 建議：A 的改動最小，但與 F3／F4 的既有做法方向相反，且會讓正式版 React 的型別變嚴；若希望整個 picker 家族一致（含 date-time-range-picker-1 與 MznDateTimePicker 現況），B 或 C 較一致。請與 date-time-range-picker-1 用同一個答案。不建議 D。

### date-picker-4 MznDatePicker 的 flat input，React 只經由 `calendarProps` 提供

- 涵蓋的 diff：3 筆（date-picker 3），kind 為 input，story 為 `__api__`。
- 範例路徑：
  - `date-picker __api__ input.displayWeekDayLocale react=missing angular=present`
  - `date-picker __api__ input.quickSelect react=missing angular=present`
  - `date-picker __api__ input.renderAnnotations react=missing angular=present`
- 根因：Angular 的 `MznDatePicker` 宣告了 flat 的 `displayWeekDayLocale`、`quickSelect`、`renderAnnotations` input。React 的 `DatePickerProps` 只 Pick 固定一組 flat calendar props；這 3 個只能經由 `calendarProps` 傳入。Angular 的 `calendarProps` bundle 已包含這 3 項，flat input 會覆寫它。
- 證據：
  - `packages/ng/date-picker/date-picker.component.ts:291,336,342`（flat input）、`223,230,231`（綁定）
  - `packages/ng/date-picker/date-picker-calendar.component.ts:46-53`（bundle 含這 3 項）、`266-276`（flat ?? bundle）
  - `packages/react/src/DatePicker/DatePickerCalendar.tsx:16-32`（flat Pick 清單）、`36-60`（`calendarProps`）
  - `packages/react/src/DatePicker/DatePicker.stories.tsx:684,711`（story 用 `calendarProps`）
  - `packages/ng/date-picker/date-picker.stories.ts:739,764`（story 用 flat input）
- 修法：依決定而定。若移除：刪掉 `date-picker.component.ts` 中這 3 個 input、它們的 host attr 項目與 template 綁定，並把 `date-picker.stories.ts` L739／L764 改成 `[calendarProps]`（物件提到欄位），與 React 的 story 寫法相同。
- 要改的檔案：
  - `packages/ng/date-picker/date-picker.component.ts`
  - `packages/ng/date-picker/date-picker-calendar.component.ts`
  - `packages/ng/date-picker/date-picker.stories.ts`
- 對使用端的影響：若移除，使用 `[quickSelect]`、`[renderAnnotations]`、`[displayWeekDayLocale]` 的 template 會編譯失敗，需改放進 `[calendarProps]` 物件（物件要提到 class 欄位或 signal）。
- 驗證方式：單元測試確認 `calendarProps.quickSelect`／`renderAnnotations`／`displayWeekDayLocale` 會傳到 calendar；重跑 date-picker 的 parity（Calendar Integration story 必須維持 0 diff）。
- 共用根因：無。
- 驗證者的意見：已對照 React 的 Pick 清單（`DatePickerCalendar.tsx:16-32`）與 stories，核對 3 個 flat input（`date-picker.component.ts:291,336,342`）。對外匯出的 MznDatePickerCalendar 也宣告了同樣 3 個 flat input（`date-picker-calendar.component.ts:220,242,248`），而且不在任何報告的比對範圍內；要決定它們是否一併移除。

待決問題：

- 問題：MznDatePicker 多了 React 沒有的 3 個 flat input：`displayWeekDayLocale`、`quickSelect`、`renderAnnotations`。React 只能經由 `calendarProps` 傳入，而 Angular 的 `calendarProps` 也已支援這三項。要移除 flat input 嗎？
- 選項：
  - A. 移除，story 改用 `calendarProps`。後果：用到這 3 個 flat input 的 template 會編譯失敗，需改成 `[calendarProps]`；3 個 diff 消失，Angular story 與 React story 寫法一致。
  - B. 保留並記 deviation。後果：`(date-picker, __api__, input)` 會隱藏 DatePicker 所有 input diff。
  - C. React（與 Vue）也加上這 3 個 flat prop。後果：改動 React API，三套都要實作與測試。
- 建議：選 A，符合「React 用 bundle 的 Angular 就用 bundle」的規範，且功能經由 `calendarProps` 仍完整保留。

### date-time-picker-1 MznDateTimePicker 公開了 React Omit 掉的 10 個 trigger output

- 涵蓋的 diff：10 筆（date-time-picker 10），kind 為 output，story 為 `__api__`。
- 範例路徑：
  - `date-time-picker __api__ output.blurLeft react=missing angular=present`
  - `date-time-picker __api__ output.leftComplete react=missing angular=present`
  - `date-time-picker __api__ output.pasteIsoValueRight react=missing angular=present`
- 根因：React 的 `DateTimePickerProps` omit 了 `onBlurLeft`、`onBlurRight`、`onChangeLeft`、`onChangeRight`、`onFocusLeft`、`onFocusRight`、`onLeftComplete`、`onRightComplete`、`onPasteIsoValueLeft`、`onPasteIsoValueRight`（內部 trigger 的接線）。Angular 的 `MznDateTimePicker` 把這 10 個都宣告為公開 output 並 emit。
- 證據：
  - `packages/react/src/DateTimePicker/DateTimePicker.tsx:39-57`（Omit 清單）
  - `packages/react/src/DateTimePicker/DateTimePicker.tsx:526-537`（內部接線；`onBlurLeft`／`onBlurRight` 是空函式）
  - `packages/ng/date-time-picker/date-time-picker.component.ts:547-595`（output 宣告）
  - `packages/ng/date-time-picker/date-time-picker.component.ts:1063-1099`（emit）
- 修法：依決定而定。若移除：刪掉 10 個 output 與它們的 `emit` 呼叫，保留內部 handler，更新 spec。
- 要改的檔案：
  - `packages/ng/date-time-picker/date-time-picker.component.ts`
- 對使用端的影響：若移除，綁 `(focusLeft)`、`(blurRight)`、`(changeLeft)`、`(leftComplete)`、`(pasteIsoValueLeft)` 等事件的 template 會編譯失敗，之後無法從 DateTimePicker 取得左右輸入框各自的 focus／blur／輸入事件。
- 驗證方式：`yarn check`；DateTimePicker 既有的 typing、paste、focus spec 仍通過；重跑 date-time-picker 的 parity。
- 共用根因：無。
- 驗證者的意見：已核對 Omit 清單（`DateTimePicker.tsx:39-57`）、10 個 output（`date-time-picker.component.ts:547-595`）與它們的 emit（`:1063-1147`）。`packages/ng` 內沒有任何 template 綁這 10 個 output，所以移除只會動到這個元件與它的 spec。

待決問題：

- 問題：MznDateTimePicker 公開了 10 個 React 明確 Omit 掉的 output：`blurLeft`、`blurRight`、`changeLeft`、`changeRight`、`focusLeft`、`focusRight`、`leftComplete`、`rightComplete`、`pasteIsoValueLeft`、`pasteIsoValueRight`。要移除嗎？
- 選項：
  - A. 全部移除。後果：綁這些事件的使用端 template 會編譯失敗；之後無法取得左右輸入框各自的事件。10 個 diff 消失。
  - B. 保留並記 deviation。後果：`(date-time-picker, __api__, output)` 會隱藏 DateTimePicker 所有 output diff。
  - C. React（與 Vue）也公開這 10 個 callback。後果：改動 React API：拿掉 Omit 並串接使用端 callback（目前 `onBlurLeft`／`onBlurRight` 傳的是空函式）。
- 建議：選 A，除非已知有專案在用這些事件；它們是內部 trigger 的接線，React 刻意不公開。

### date-time-range-picker-1 React DateTimeRangePicker 型別繼承了 7 個從未轉傳的 props

- 涵蓋的 diff：7 筆（date-time-range-picker 7），kind 為 input、output，story 為 `__api__`。
- 範例路徑：
  - `date-time-range-picker __api__ input.forceShowClearable / hideSuffixWhenClearable / hoverValueLeft react=present angular=missing`
  - `date-time-range-picker __api__ output.cancel / confirm react=present angular=missing`
  - `date-time-range-picker __api__ output.hover / leave react=present angular=missing`
- 根因：React 的 `DateTimeRangePickerProps` 繼承 `Omit<DateTimePickerProps, ...>`，因此型別上有這 7 個，但元件解構並轉傳的是一份固定清單，不含它們（pitfall F3）。Angular 轉傳同一份固定清單，7 個都沒有宣告。
- 證據：
  - `packages/react/src/DateTimeRangePicker/DateTimeRangePicker.tsx:18-22`（extends `Omit<DateTimePickerProps, ...>`）
  - `packages/react/src/DateTimeRangePicker/DateTimeRangePicker.tsx:65-115,143-190`（解構與共用 props：沒有這 7 個）
  - `packages/react/src/DateTimePicker/DateTimePicker.tsx:514-520,569-570,586-587`（DateTimePicker 本身也忽略它們）
  - `packages/ng/date-time-range-picker/date-time-range-picker.component.ts:130-227`（同一份轉傳清單）、`437-452`（outputs）
  - `packages/ng/date-time-picker/date-time-picker.component.ts:404,425,431,553,565,574,577`（內層 picker 已有全部 7 個）
- 修法（建議做法）：把這 7 個名稱加進 React `DateTimeRangePicker.tsx` 的 `Omit` 與 Vue 的型別。替代做法：在 `MznDateTimeRangePicker` 宣告它們並轉傳給兩個內層 picker（內層已具備）。
- 要改的檔案：
  - `packages/react/src/DateTimeRangePicker/DateTimeRangePicker.tsx`
  - `packages/vue/date-time-range-picker` 的 prop 型別
  - `packages/ng/date-time-range-picker/date-time-range-picker.component.ts`（只有採替代做法時）
- 對使用端的影響：建議做法下 Angular 使用者無感；React（與 Vue）專案若有傳這 7 個本來就無效的 prop 會出現 TypeScript 錯誤。若改採 Angular 補上：Angular 使用者多出 3 個 input 與 `(cancel)`／`(confirm)`／`(hover)`／`(leave)`。
- 驗證方式：React 與 Vue 跑 `yarn check`；重跑 date-time-range-picker 的 parity，3 個 input 與 4 個 output 不得再出現。
- 共用根因：與 date-picker-3 相同的型別寫法（繼承另一個元件的 props，卻沒有 omit 掉不轉傳的項目）。
- 驗證者的意見：已核對：這 7 個名稱經由 `Omit<DateTimePickerProps>` 進入型別，但不在解構與 sharedProps 內（`DateTimeRangePicker.tsx:65-190`）。與 date-picker-3 相同的提醒：F3 記錄的先例（PR 531，正是這個元件）是把 props 轉傳出去，而 React 是正式版 1.14.0。兩個 cluster 請給同一個答案。

待決問題：

- 問題：React 的 DateTimeRangePicker 型別繼承了 DateTimePicker 的 `forceShowClearable`、`hideSuffixWhenClearable`、`hoverValueLeft`、`onCancel`、`onConfirm`、`onHover`、`onLeave`，但元件只轉傳固定清單，這 7 個從未被使用。Angular 沒有對應的 input／output（7 個 diff）。要怎麼處理？
- 選項：
  - A. 收窄 React（與 Vue）型別，把這 7 個加進 Omit。後果：執行期不變；有傳這些 prop 的 React 專案會出現 TS 錯誤；Angular 不需改動。注意：React 的 DateTimePicker 本身也忽略這 7 個，而 Angular 的 MznDateTimePicker 讓其中多數真的生效，那一邊是否一併對齊需另行決定。
  - B. Angular 補上並轉傳給兩個內層 MznDateTimePicker。後果：diff 歸零且不破壞任何人；但 Angular 會提供 React 實際上沒有的行為（屬於新增功能）。
  - C. React、Vue、Angular 都改成真的轉傳。後果：三套都新增功能，需各自實作與測試。
- 建議：選 A，與 date-picker-3 採同一原則：React 從不使用的 prop 從型別移除，而不是在 Angular 實作。（驗證者提醒這個方向與 F3／F4 的先例相反，見上方意見。）

### time-panel-1 MznTimePanel 專屬的 `cellHeight` input

- 涵蓋的 diff：1 筆（time-panel 1），kind 為 input，story 為 `__api__`。
- 範例路徑：`time-panel __api__ input.cellHeight react=missing angular=present`
- 根因：Angular 的 `MznTimePanel` 宣告了 `cellHeight` 並傳給每一個 column。React 的 `TimePanelProps` 沒有這個 prop；只有內部的 `TimePanelColumn` 有，預設讀 CSS 變數 `--mzn-spacing-size-element-loose`。`MznTimePanelColumn` 有相同的預設值。
- 證據：
  - `packages/ng/time-panel/time-panel.component.ts:51,61,70,79,112-114`
  - `packages/ng/time-panel/time-panel-column.component.ts:86`
  - `packages/react/src/TimePanel/TimePanel.tsx:16-63`（沒有 `cellHeight`）
  - `packages/react/src/TimePanel/TimePanelColumn.tsx:18,36-40`
- 修法：依決定而定。若移除：從 `time-panel.component.ts` 拿掉 `cellHeight`（host attr、3 處綁定、input），讓每個 column 用自己的預設值。
- 要改的檔案：
  - `packages/ng/time-panel/time-panel.component.ts`
  - `packages/ng/time-panel/time-panel.component.spec.ts`
- 對使用端的影響：若移除，綁 `[cellHeight]` 的 template 會編譯失敗；自訂格高只能透過 CSS 變數 `--mzn-spacing-size-element-loose`。`packages/ng` 的元件沒有任何地方設定這個 input，只有 `time-panel.component.spec.ts:188` 的測試用到，需一併調整。
- 驗證方式：單元測試確認在預設格高下，作用中的單位仍會捲動到定位；重跑 time-panel 的 parity。
- 共用根因：無。
- 驗證者的意見：已核對：`MznTimePanel.cellHeight`（`time-panel.component.ts:51,61,70,79,112`）在 React 沒有對應物；column 共用同一個預設值。「`packages/ng` 沒有任何地方設定它」只對元件成立：`time-panel.component.spec.ts:188` 綁了 `[cellHeight]="32"`，必須隨移除一起改。

待決問題：

- 問題：MznTimePanel 有 React 沒有的 `cellHeight` input（React 只在內部的 TimePanelColumn 有，預設讀 CSS 變數）。要移除嗎？
- 選項：
  - A. 移除，由 MznTimePanelColumn 自己讀 CSS 變數。後果：綁 `[cellHeight]` 的使用端 template 會編譯失敗；自訂格高改用 CSS 變數。1 個 diff 消失。
  - B. 保留並記 deviation。後果：`(time-panel, __api__, input)` 會隱藏 TimePanel 所有 input diff。
- 建議：選 A。套件內部沒有任何使用者，column 已有相同預設值。

### multiple-date-picker-1 Tag 沒有包在 React TagGroup 為每個 child 產生的 span 內

- 涵蓋的 diff：39 筆（multiple-date-picker 39），kind 為 style，stories 為 Overflow Strategies、States。
- 範例路徑：
  - `Overflow Strategies //div[1]/div[2]/div[0]/div[0]/div[0]/div[0]/span[2]#display react=inline-flex angular=flex`
  - `States //div[0]/div[1]/div[0]/div[0]/div[0]/span[0]#min-width react=0px angular=auto`
  - `States //div[3]/div[1]/div[0]/div[0]/div[0]/span[1]#min-height react=0px angular=auto`
- 根因：React 的 `TagGroup` 把每個 child 包在一個 `<span>` 內，所以每個 tag 位於 block 的 span 裡，維持 `display: inline-flex`／`min-*: 0px`。Angular 的 `MznTagGroup` 只做 content projection，trigger 把 `span[mznTag]` 直接放進 flex group，於是 tag 成為 flex item（`display: flex`、`min-*: auto`）。harness 會重新配對 React 的 span，但 computed style 仍然不同。
- 證據：
  - `packages/react/src/Tag/TagGroup.tsx:86,91`
  - `packages/ng/tag/tag-group.component.ts:36`（template 只有 `<ng-content />`）
  - `packages/ng/multiple-date-picker/multiple-date-picker-trigger.component.ts:114-136`
  - `packages/ng/select/select-trigger-tags.component.ts:94-96`（Angular 先例：tag 包在 `<span>` 內）
  - `tools/parity/.out/multiple-date-picker/report.txt` 標頭：「react:<span> x7」被重新配對；`packages/core/src/tag/_tag-styles.scss:259-261`（group 是 inline-flex）
- 修法：在 `multiple-date-picker-trigger.component.ts` L115-136 把每個 `span[mznTag]` 包進一個單純的 `<span>`，與 `select-trigger-tags.component.ts` L96 的做法相同。counter 的外層要與 multiple-date-picker-2 一起定案。
- 要改的檔案：
  - `packages/ng/multiple-date-picker/multiple-date-picker-trigger.component.ts`
- 對使用端的影響：無。
- 驗證方式：重跑 multiple-date-picker 的 parity（39 筆 style diff 消失）；在真實瀏覽器確認 trigger 內 tag 的間距與 counter 的 overflow 量測沒有改變。
- 共用根因：`packages/ng/tag/tag-group.component.ts` 無法加上 React 為每個 child 產生的 span，所以每個 Angular 呼叫端都必須手動包。tag 報告的「Tag Group」story 有相同的 min-width diff（`packages/ng/tag/tag.stories.ts:335,434`）。
- 驗證者的意見：已核對：13 個 tag × 3 個屬性 = 39（Overflow Strategies 18、States 21）。React `TagGroup.tsx:91` 把每個 child 包在 span 內；Angular 的 trigger 把 `span[mznTag]` 直接放進 inline-flex 的 group。因為 MznTagGroup 只做 content projection，手動包 span 是唯一的做法。包完之後要在真實瀏覽器檢查 trigger 的高度。

### multiple-date-picker-2 Overflow counter：class 在 host span 上且多一層 span，React 只有一顆 button

- 涵蓋的 diff：5 筆（multiple-date-picker 5），kind 為 attr、tag、style，stories 為 Overflow Strategies、States。
- 範例路徑：
  - `Overflow Strategies //div[0]/div[2]/div[0]/div[0]/div[0]/div[0]/span[1]@class react=(none) angular=mzn-overflow-counter-tag`
  - `States //div[1]/div[1]/div[0]/div[0]/div[0]/span[1]/button[0] tag react=button angular=span`
  - `States //div[1]/div[1]/div[0]/div[0]/div[0]/span[1]#cursor react=default angular=pointer`
- 根因：React 的 `OverflowCounterTag` 只渲染一顆 `<button>`（一個 `Tag`），帶有 `mzn-overflow-counter-tag[--readonly]`。Angular 渲染的是 host `span.mzn-overflow-counter-tag[--readonly]` > `span #triggerEl` > `button[mznTag]`：counter 的 class 在 host 上（所以 host 有 `cursor: pointer`），button 之前還多一層 span。
- 證據：
  - `packages/react/src/OverflowTooltip/OverflowCounterTag.tsx:72-93`（根節點是 Tag button）
  - `packages/ng/overflow-tooltip/overflow-counter-tag.component.ts:42-75,139-144`
  - `packages/ng/select/select-trigger-tags.component.ts:117-128`（Select 用的是 span > `button[mznTag]`，不是 MznOverflowCounterTag）
  - `tools/parity/.out/overflow-tooltip/report.txt`：Overflow Counter Tag Playground `//button[0]` 與 Placement On Click ×6，react button／angular span
  - `packages/core/src/overflow-tooltip/_overflow-tooltip-styles.scss:33-37`
- 修法：
  - 窄版：把 counter 的 class 移到內層 `button[mznTag]`，拿掉 `span #triggerEl`，tooltip 改錨定在 button 上；沒有 class 的 host span 就會與 React TagGroup 的外層 span 配對。可消除這裡的 5 筆，但消不掉 overflow-tooltip 的 7 筆。
  - 完整版：讓 host 就是那顆 button（用法變成 `button[mznOverflowCounterTag]`），並在 trigger 內把它包進 span；12 筆全部消除。
- 要改的檔案：
  - `packages/ng/overflow-tooltip/overflow-counter-tag.component.ts`
  - `packages/ng/overflow-tooltip/overflow-tooltip.stories.ts`
  - `packages/ng/multiple-date-picker/multiple-date-picker-trigger.component.ts`
  - `packages/ng/multiple-date-picker/multiple-date-picker.overflow-tooltip.spec.ts`
- 對使用端的影響：窄版修法下 input／output 不變，僅 `.mzn-overflow-counter-tag` 從 host span 移到內層 button。完整修法下使用方式由 `<span mznOverflowCounterTag>` 改為 `<button mznOverflowCounterTag>`，沿用 span 的既有 template 仍可編譯但 DOM 會不正確，需列入 release note。
- 驗證方式：counter DOM 的單元測試（一顆帶有 counter class 的 button、點擊會切換 tooltip、click-away 與 portal 出去的 tooltip 內的 dismiss 仍正常）；重跑 multiple-date-picker 與 overflow-tooltip 的 parity（select 不受影響）；在真實瀏覽器確認 tooltip 錨定在 button 上。
- 共用根因：`packages/ng/overflow-tooltip/overflow-counter-tag.component.ts`，只有 multiple-date-picker 與 overflow-tooltip 的 stories 使用。它的 span host 也是 overflow-tooltip 報告中 7 筆 TAG diff 的原因（Overflow Counter Tag Playground 1、Placement On Click 6），那裡 React 的根節點就是 button 本身。
- 驗證者的意見：根因與 5 筆 diff 已核對。原分析有兩個錯誤：Select 並不使用 MznOverflowCounterTag（它自己把 `button[mznTag]` 包在 span 內）；原本提出的修法保留 span host，所以 overflow-tooltip 報告中同一個根因的 7 筆 button／span TAG diff 仍會留著。修改範圍需要 owner 決定。
- 信心為 medium：完整修法的可行性（tooltip 的佔位節點能否放在 button 內）尚未試做。

待決問題：

- 問題：MznOverflowCounterTag 的 host 是 `<span>`，裡面再包一層 `<span>` 與 `<button>`；React 的 OverflowCounterTag 根節點就是那顆 `<button>`。這在 multiple-date-picker 造成 5 個 diff，在 overflow-tooltip 的 story 另外造成 7 個 button／span diff。要改到什麼程度？
- 選項：
  - A. 只改內部結構：class 移到內層 button、拿掉多的 span，host 仍是 `<span>`。後果：使用方式不變；multiple-date-picker 的 5 個 diff 消失；overflow-tooltip 的 7 個 diff 仍在，之後還要再處理一次。
  - B. host 改成按鈕本身，用法變成 `<button mznOverflowCounterTag>`。後果：兩份報告共 12 個 diff 都消失；既有的 `<span mznOverflowCounterTag>` 用法要改成 `<button>`；需把 tag 內容搬到這個元件的 host，並確認 tooltip 的佔位節點能放在 button 內，工作量較大，可行性要先試做確認。
- 建議：選 B，一次對齊 React 的結構；若試做後發現 tooltip 無法放在 button 內，再退回 A 並向使用者回報。

### multiple-date-picker-3 Custom Actions story 用 `cancelText`／`confirmText`，文案也不同

- 涵蓋的 diff：1 筆（multiple-date-picker 1），kind 為 text，story 為 Custom Actions。
- 範例路徑：`Custom Actions //p[1]/#text[0] react="Override confirm/cancel button text via actions prop." angular="...via cancelText and confirmText inputs."`
- 根因：Angular 的 `CustomActions` story 設定 `cancelText`／`confirmText` 並在說明中描述它們；React 的 story 傳的是 `actions={{ primaryButtonProps, secondaryButtonProps }}`，說明寫「via actions prop」。
- 證據：
  - `packages/react/src/MultipleDatePicker/MultipleDatePicker.stories.tsx:254-265`
  - `packages/ng/multiple-date-picker/multiple-date-picker.stories.ts:256-271`
- 修法：改寫 Angular 的 story，綁 `[actions]`（物件提到欄位），說明文字用 React 的句子。與 multiple-date-picker-4 無關：元件上已有 `actions`。
- 要改的檔案：
  - `packages/ng/multiple-date-picker/multiple-date-picker.stories.ts`
- 對使用端的影響：無。
- 驗證方式：重跑 multiple-date-picker 的 parity，Custom Actions 為 0 diff。
- 共用根因：無。
- 驗證者的意見：已逐行比對兩個 story：與 React 的 `actions` bundle 相比，只有那一句說明與 `cancelText`／`confirmText` 綁定不同（React stories `:254-265`、Angular `:256-271`）。元件上已有 `actions`（`:250`），所以 story 的修正可獨立進行。

### multiple-date-picker-4 MznMultipleDatePicker 的 flat `cancelText`／`confirmText` 與 `actions` bundle 並存

- 涵蓋的 diff：2 筆（multiple-date-picker 2），kind 為 input，story 為 `__api__`。
- 範例路徑：
  - `multiple-date-picker __api__ input.cancelText react=missing angular=present`
  - `multiple-date-picker __api__ input.confirmText react=missing angular=present`
- 根因：`MznMultipleDatePicker` 宣告了 `cancelText` 與 `confirmText`，作為 `actions()?.secondaryButtonProps?.children`／`primaryButtonProps?.children` 之後的 fallback。React 只有 `actions` bundle。
- 證據：
  - `packages/ng/multiple-date-picker/multiple-date-picker.component.ts:270,276`（input）、`215-224`（fallback 的使用處）
  - `packages/react/src/MultipleDatePicker/MultipleDatePicker.tsx:66-69`（只有 `actions`）
- 修法：依決定而定。若移除：刪掉兩個 input 與它們的 host attr 項目，template（L215-224）改為 fallback 到字面值 `'Cancel'`／`'Ok'`。
- 要改的檔案：
  - `packages/ng/multiple-date-picker/multiple-date-picker.component.ts`
  - `packages/ng/multiple-date-picker/multiple-date-picker.stories.ts`
- 對使用端的影響：若移除，使用 `cancelText`／`confirmText` 的 template 會編譯失敗，需改成 `[actions]`（`secondaryButtonProps.children`／`primaryButtonProps.children`），物件要提到 class 欄位。
- 驗證方式：單元測試確認 `actions.*.children` 會設定按鈕文字，預設為 Cancel／Ok；重跑 multiple-date-picker 的 parity。
- 共用根因：無。
- 驗證者的意見：已核對 input 在 `multiple-date-picker.component.ts:270,276`、fallback 在 `:216,223`；React 只有 `actions`（`MultipleDatePicker.tsx:66-69`）。Custom Actions story 是 repo 內唯一使用這兩個 input 的地方。

待決問題：

- 問題：MznMultipleDatePicker 同時有 React 的 `actions` bundle 與 Angular 自創的 `cancelText`／`confirmText` 兩個 flat input。要移除這兩個 flat input 嗎？
- 選項：
  - A. 移除，一律用 `[actions]`。後果：使用 `cancelText`／`confirmText` 的 template 會編譯失敗，需改成 `[actions]` 物件；2 個 diff 消失。
  - B. 保留並記 deviation。後果：`(multiple-date-picker, __api__, input)` 會隱藏該元件所有 input diff（包含 `active`、`mode`）。
- 建議：選 A，符合「React 用 bundle 的 Angular 就用 bundle」的規範。

### multiple-date-picker-5 MznMultipleDatePicker 宣告了從未讀取的 `active` input

- 涵蓋的 diff：1 筆（multiple-date-picker 1），kind 為 input，story 為 `__api__`。
- 範例路徑：`multiple-date-picker __api__ input.active react=missing angular=present`
- 根因：`MznMultipleDatePicker` 宣告了 `active = input(false)` 但從未讀取；trigger 綁的是 `[active]="isOpen()"`。React 的 `MultipleDatePickerProps` 沒有 `active`（只有內部的 trigger 有）。
- 證據：
  - `packages/ng/multiple-date-picker/multiple-date-picker.component.ts:259`（宣告）、`157`（`[active]="isOpen()"`）、`115`（host attr 項目）
  - `packages/react/src/MultipleDatePicker/MultipleDatePicker.tsx:43-135`（沒有 `active`）
  - `packages/react/src/MultipleDatePicker/MultipleDatePickerTrigger.tsx:39`（trigger 專屬的 prop）
- 修法：依決定而定。若移除：刪掉 input（L259）與它的 host attr 項目（L115）。
- 要改的檔案：
  - `packages/ng/multiple-date-picker/multiple-date-picker.component.ts`
- 對使用端的影響：若移除，行為不變（這個 input 本來就無效）；有綁 `[active]` 的 template 會編譯失敗。
- 驗證方式：`yarn check`；重跑 multiple-date-picker 的 parity。
- 共用根因：無。
- 驗證者的意見：已核對：`active` 宣告在 `:259`，host 項目在 `:115`，從未被讀取；trigger 在 `:158` 綁的是 `isOpen()`。

待決問題：

- 問題：MznMultipleDatePicker 宣告了 `active` input，但元件內沒有任何地方讀它（trigger 一律綁內部的開啟狀態），React 也沒有這個 prop。可以直接移除嗎？
- 選項：
  - A. 移除。後果：行為完全不變；有綁 `[active]` 的 template 會編譯失敗（原本就沒有作用）。1 個 diff 消失。
  - B. 讓它真的生效（由外部覆寫開啟樣式）。後果：新增 React 沒有的功能，diff 仍在，還需要一列 deviation。
- 建議：選 A。這是沒有作用的公開 API。

### multiple-date-picker-6 MznMultipleDatePicker 專屬的 `mode` input

- 涵蓋的 diff：1 筆（multiple-date-picker 1），kind 為 input，story 為 `__api__`。
- 範例路徑：`multiple-date-picker __api__ input.mode react=missing angular=present`
- 根因：`MznMultipleDatePicker` 宣告了 `mode`，用於 calendar 的模式與預設格式。React 的 `MultipleDatePickerProps` 沒有 `mode`：calendar 經由 `useCalendarControls(..., 'day')` 從 `'day'` 開始，只有點日期才會切換選取。
- 證據：
  - `packages/ng/multiple-date-picker/multiple-date-picker.component.ts:338`（input）、`206`（`[mode]="mode()"`）、`427`（預設格式）
  - `packages/react/src/MultipleDatePicker/MultipleDatePicker.tsx:239`（`useCalendarControls(internalReferenceDate, 'day')`）、`268-279`、`453`
- 修法：依決定而定。若移除：刪掉 input 與它的 host attr 項目，calendar 固定綁 day 模式，L427 改用 `getDefaultModeFormat('day')`。
- 要改的檔案：
  - `packages/ng/multiple-date-picker/multiple-date-picker.component.ts`
- 對使用端的影響：若移除，以 week／month／year 等模式做多選的 Angular 畫面會失去該功能，且 `[mode]` 綁定編譯失敗。
- 驗證方式：單元測試確認 calendar 以 day 模式開啟，tag 的格式為 day 格式；重跑 multiple-date-picker 的 parity。
- 共用根因：無。
- 驗證者的意見：已核對：Angular 的 `mode` input 在 `:338`，提供給 calendar（`:206`）與預設格式（`:427`）；React 固定為 `'day'`（`MultipleDatePicker.tsx:180,239`），且只在 day 模式切換日期（`:270-279`）。

待決問題：

- 問題：MznMultipleDatePicker 有 `mode` input（可指定 week／month／year 等模式，並影響預設格式），React 的 MultipleDatePicker 沒有這個 prop，固定從 day 開始、只有點日期才會選取。要移除嗎？
- 選項：
  - A. 移除，固定為 day。後果：使用非 day 模式多選的 Angular 畫面會失去該功能，template 編譯失敗；1 個 diff 消失。
  - B. 保留並記 deviation。後果：功能保留；`(multiple-date-picker, __api__, input)` 會隱藏該元件所有 input diff。
  - C. React（與 Vue）也新增 `mode`。後果：新功能，需先定義非 day 模式下的多選規則，三套都要實作。
- 建議：需要使用者確認是否有專案以非 day 模式使用 MultipleDatePicker；沒有的話選 A。

### multiple-date-picker-7 change output 命名為 `datesChanged`

- 涵蓋的 diff：2 筆（multiple-date-picker 2），kind 為 output，story 為 `__api__`。
- 範例路徑：
  - `multiple-date-picker __api__ output.change react=present angular=missing`
  - `multiple-date-picker __api__ output.datesChanged react=missing angular=present`
- 根因：React 的 `onChange` 對應到 output 名稱 `change`（`api.ts` 的 `outputName`）。`MznMultipleDatePicker` 只透過 `datesChanged` emit 確認後的日期，沒有宣告 `change`，與其他 picker 不同。
- 證據：
  - `packages/react/src/MultipleDatePicker/MultipleDatePicker.tsx:107`（`onChange`）
  - `packages/ng/multiple-date-picker/multiple-date-picker.component.ts:385`（`datesChanged`）、`624`、`639`（emit）
  - `packages/ng/multiple-date-picker/multiple-date-picker.stories.ts:54`
  - `tools/parity/api.ts:825-831`（`onXxx` -> `xxx`）
- 修法：新增 `change = output<ReadonlyArray<DateType>>()`，在 L624 與 L639 emit，story（L54）改用 `(change)`；`datesChanged` 依決定移除或標為 deprecated。
- 要改的檔案：
  - `packages/ng/multiple-date-picker/multiple-date-picker.component.ts`
  - `packages/ng/multiple-date-picker/multiple-date-picker.stories.ts`
  - `multiple-date-picker.spec.ts`（驗證者補充）
- 對使用端的影響：若直接改名，使用端的 `(datesChanged)` 需改成 `(change)`，否則編譯失敗。若保留舊名為 deprecated，使用端無感。
- 驗證方式：單元測試確認 `(change)` 在按 Ok 時 emit 確認後的日期、清除時 emit `[]`；重跑 multiple-date-picker 的 parity。
- 共用根因：與 calendar-2 是同一個政策問題（`packages/ng` 的舊 output 名稱）；彙總 `output.change` 涉及 9 個元件。
- 驗證者的意見：已核對：`datesChanged`（`:385`，在 `:624`、`:639` emit）是唯一的值 output；沒有 `change` output。要把 `multiple-date-picker.spec.ts` 加進要改的檔案。名為 `change` 的 output 也會收到冒泡上來的原生 change 事件；trigger 的 input 是唯讀的，所以不會觸發，但要斷言 payload 永遠是陣列。

待決問題：

- 問題：MznMultipleDatePicker 的值變更 output 叫 `datesChanged`，React 是 `onChange`（對應 `change`），其他 picker 也都已有 `change`。要直接改名，還是新增 `change` 並暫時保留舊名？
- 選項：
  - A. 新增 `change` 並刪除 `datesChanged`。後果：使用端 `(datesChanged)` 需改成 `(change)`，否則編譯失敗；2 個 diff 都消失。
  - B. 新增 `change`，`datesChanged` 標 `@deprecated` 保留。後果：不破壞使用端；剩 1 個 extra diff，依 calendar-2 的政策處理。
- 建議：與 calendar-2 的答案一致：calendar-2 選 A 時這裡也選 A。

## 未涵蓋的 diff

無。

各元件的實際筆數與已歸類筆數一致：multiple-date-picker 51/51、calendar 18/18、date-picker 12/12、date-time-picker 12/12、date-time-range-picker 13/13、date-range-picker 6/6、time-picker 8/8、time-range-picker 5/5、time-panel 10/10。驗證者從 `diffs.json` 重算為 135 筆，18 個 cluster 合計也是 135 筆，沒有重複計算，也沒有遺漏的 cluster。

## 報告看不到的差異

分析時的觀察：

1. `DEVIATIONS.md:15`（`date-time-picker | __api__ | input | fadeProps`）抑制了 date-time-picker 的每一筆 input diff，因為 `tools/parity/deviations.ts:66,82-87` 以 `component::story::kind` 為 key。報告顯示 date-time-picker 的 input diff 為 0，無法得知是否還有其他差異；若再逐元件新增 `fadeProps` 列，會讓另外 5 個 picker 以同樣方式失去能見度。
2. 那一列記錄的理由（Angular 沒有 transition 層）已過時：`packages/ng/transition/fade.directive.ts`（`[mznFade]`）已存在，而那一列本身也寫著有了之後要補上 `fadeProps` 並移除該列。
3. 沒有任何報告呈現的行為落差：React picker 的面板會淡入淡出（`InputTriggerPopper.tsx:47` 把 Popper 包在 Fade 內）；Angular 的 picker 在 `@if (isOpen())` 內掛載與卸載面板，沒有 `mznFade`，所以面板是瞬間出現與消失。
4. Angular 的 MznDateTimePicker 把 React 忽略的 props 當成有效：`forceShowClearable`（`date-time-picker.component.ts:872`）與 `hoverValueLeft`（`:827`）會覆寫內部狀態，`cancel`／`confirm`／`hover`／`leave` 也會 emit；React 的 DateTimePicker 則覆寫或從不呼叫使用端的值（`DateTimePicker.tsx:514-520,569-570,586-587`）。它的 `hideSuffixWhenClearable` input（`:425`）有宣告但從未讀取。
5. API diff 每份報告只比對一個 class。帶有非 React 命名 output 的子元件沒有在任何地方被比對：MznRangeCalendar（`cellHover`、`rangeChanged`，`range-calendar.component.ts:352,358`）、MznDatePickerCalendar（`dateChanged`，`:280`）、MznDateRangePickerCalendar（`cellHover` `:289`、`rangeChanged` `:298`）、MznTimePickerPanel（`timeChanged`／`confirmed`／`cancelled`，`:148-154`）、MznMultipleDatePickerTrigger（`cleared`、`focused`、`suffixClicked`、`tagClosed`，`:321-330`）。
6. PR 578 之後，每個 picker story 都是在面板關閉的狀態下擷取，所以 picker 的開啟狀態（popper 內的 calendar 或 time panel、footer actions、placement）只能透過 calendar 與 time-panel 的 story 間接比對。
7. 4 個缺少的 story（calendar-4）目前各算 1 筆 diff；移植之後才會第一次被比對，可能帶來它們自己的 DOM diff。
8. MznTagGroup（`packages/ng/tag/tag-group.component.ts:36`）只做 content projection，無法產生 React TagGroup 為每個 child 加上的 span；每個 Angular 呼叫端都要手動加（select 有加，multiple-date-picker 與 `tag.stories.ts:335,434` 沒有）。tag 報告的 Tag Group story 有相同的 min-width diff。
9. React 沒有 type 的 footer 按鈕是 submit 按鈕：就地渲染在 form 內的 React Calendar、RangeCalendar 或 TimePanel，按 Today／Cancel／Ok 會送出表單。Portal 出去的 picker 面板之所以沒有這個問題，只是因為 portal 把它們移出了 form 元素。

驗證者的補充：

1. 最大的發現（calendar-4）：Angular 的 MznRangeCalendar 沒有 React `useRangeScan` 的對應物（`packages/react/src/Calendar/useRangeScan.ts`；Vue 有 `packages/vue/calendar/use-range-scan.ts`）。`packages/ng/calendar/range-calendar.component.ts:709-730` 任何範圍都會送出，`:548-551` 一律套用 `isDateInRange`。已移植的 RangeCalendarScanLimit story（`calendar.stories.ts:586-608`）描述的是 Angular 沒有實作的行為；它顯示 0 diff 只是因為擷取是靜態的。
2. date-picker-3 與 date-time-range-picker-1 都拿 pitfall F3 來支持收窄 React 型別。F3 記錄的修法（PR 531，DateTimeRangePicker 的 `inputLeftProps`／`inputRightProps`）是把 props 轉傳出去，F4 則把「預設值放在展開之後」視為 bug。React 是正式版 1.14.0（ng 為 1.0.0-rc.32、vue 為 1.0.0-rc.21），所以收窄型別是對已發布套件的型別層面破壞。owner 應該對這兩個 cluster 以及 MznDateTimePicker（已讓 `forceShowClearable` 與 `hoverValueLeft` 覆寫內部狀態）給同一個答案。
3. date-picker-2：`CLAUDE.md` 與 `.claude/skills/architecting-angular-components/SKILL.md:158-164` 把 `fadeProps` 明列為固定的 deviation 例外，而 `DEVIATIONS.md:15` 寫著 Angular 有 transition 層之後要補上 `fadeProps`，且 MznFade 現在已存在。兩條寫下來的規則互相矛盾；無論 owner 選哪個選項，其中一份文件都必須修改。
4. date-time-picker 那一列 input deviation 目前隱藏了什麼：與 date-time-range-picker 對照（它繼承 `DateTimePickerProps`，只顯示 `fadeProps`、`forceShowClearable`、`hideSuffixWhenClearable`、`hoverValueLeft` 為 React 專屬），那一列在 date-time-picker 目前隱藏的 input diff 很可能只有 `fadeProps` 本身。這是從原始碼推論，沒有實測。
5. multiple-date-picker-2：原分析的共用根因對 Select 的描述是錯的。grep 顯示 `mznOverflowCounterTag` 只用在 `multiple-date-picker-trigger.component.ts:140` 與 `overflow-tooltip.stories.ts:311,498`；Select 與 AutoComplete 是在自己的 span 內渲染 `button[mznTag type=overflow-counter]`。
6. calendar-2 的範圍：對外匯出的子元件帶有非 React 命名的 output，沒有 React 命名的對應 output，也不在任何報告的比對範圍內：MznRangeCalendar（`rangeChanged`、`cellHover`、`confirmed`、`cancelled`）、MznDatePickerCalendar（`dateChanged`）、MznDateRangePickerCalendar（`rangeChanged`、`cellHover`、`confirmed`、`cancelled`、`mouseLeave`）、MznTimePickerPanel（`timeChanged`、`confirmed`、`cancelled`）、MznMultipleDatePickerTrigger（`cleared`、`focused`、`suffixClicked`、`tagClosed`）。移除 18 個別名不會動到這些；是否改名是要另外問 owner 的問題。
7. 依指示沒有執行：Storybook、`yarn parity`、測試、typecheck。每個 verdict 都建立在 `tools/parity/.out` 下既有的報告與原始碼閱讀之上；repository 沒有任何修改。
