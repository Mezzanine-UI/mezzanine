# cards-controls 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本檔所有路徑都相對於 repo 根目錄。

本家族共 17 個元件、109 筆 diff、25 個 cluster。

- 各元件筆數：group 32、selection-card 26、tag 21、checkbox 5、base-card 4、button 4、radio 3、quick-action-card 2、toggle 2、clear-actions 2、scrollbar 2、button-group 1、typography 1、spinner-button 1、icon 1、floating-button 1、action-button 1。
- 各 category 筆數：ng-bug 73、story-mismatch 13、ng-api-rename 8、ng-missing-feature 6、ng-extra-api 5、platform-limit 3、react-bug 1。
- 需要決定的 cluster 有 16 個，不需決定的有 9 個。
- 驗證結果：confirmed 15、corrected 9、unverified 1（scrollbar-1）。
- 驗證者沒有實際執行任何東西（沒有跑 Storybook、parity、測試或 typecheck），所有結論都來自讀程式碼與既有的 `tools/parity/.out` 產出。

## 總表

| ID                    | 元件                                                              | 標題                                                                   | 筆數 | category           | breaking | 需要決定 | effort                        | 信心   | verdict    |
| --------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------- | ---- | ------------------ | -------- | -------- | ----------------------------- | ------ | ---------- |
| group-1               | group                                                             | MznCheckboxGroup.disabled 無法表達明確的 false                         | 19   | ng-bug             | 否       | 是       | S                             | high   | corrected  |
| checkbox-1            | group, checkbox                                                   | editable input 的預設值被併進已提供的 bundle                           | 15   | ng-bug             | 是       | 是       | S                             | high   | confirmed  |
| group-2               | group                                                             | default 模式的 level checkbox 沒有 detached，也沒有自己的 name         | 1    | ng-bug             | 否       | 否       | S                             | high   | confirmed  |
| selection-card-1      | selection-card                                                    | Angular 多加了 React 從不設定的 --selected（與 --focused）class        | 20   | ng-bug             | 否       | 是       | S                             | high   | corrected  |
| selection-card-2      | selection-card                                                    | story 專用元件的 host 把 group 帶離 flex parent                        | 2    | story-mismatch     | 否       | 否       | S                             | high   | confirmed  |
| selection-card-3      | selection-card                                                    | 內部 input 沒有 `id` input                                             | 1    | ng-missing-feature | 是       | 是       | S                             | high   | confirmed  |
| clear-actions-1       | selection-card, tag, clear-actions, spinner-button, action-button | native click 用自創的 output 名稱暴露（clicked / tagClick / onClick）  | 8    | ng-api-rename      | 是       | 是       | M                             | high   | corrected  |
| checkbox-2            | checkbox, radio, toggle, selection-card                           | 沒有 `change` output                                                   | 4    | ng-missing-feature | 是       | 是       | M                             | high   | corrected  |
| tag-1                 | tag                                                               | MznTagGroup 沒有像 React 一樣把每個 tag 包在 span 裡                   | 18   | ng-bug             | 否       | 是       | M                             | medium | corrected  |
| tag-2                 | tag                                                               | Angular story 在 Add tag 按鈕多寫了 type="button"                      | 1    | story-mismatch     | 否       | 否       | S                             | high   | confirmed  |
| base-card-1           | base-card                                                         | Angular story 少了 React 的外層 flex wrapper                           | 3    | story-mismatch     | 否       | 否       | S                             | high   | confirmed  |
| base-card-2           | base-card                                                         | Angular 專屬的 `active` input 只輸出一個沒有樣式的 class               | 1    | ng-extra-api       | 是       | 是       | S                             | high   | corrected  |
| quick-action-card-1   | quick-action-card                                                 | As Link story 渲染成 button 而不是 anchor                              | 2    | story-mismatch     | 否       | 否       | S                             | high   | confirmed  |
| checkbox-3            | checkbox                                                          | editableInputChange 的 deviation 記在 kind input，實際 diff 是 output  | 1    | ng-extra-api       | 否       | 是       | S                             | high   | confirmed  |
| radio-1               | radio                                                             | React Radio 的型別漏出 `segmentedStyle`                                | 1    | react-bug          | 否       | 是       | S                             | high   | confirmed  |
| radio-2               | radio                                                             | MznRadio 有 Angular 專屬的 flat `name` input                           | 1    | ng-extra-api       | 是       | 是       | S                             | high   | confirmed  |
| toggle-1              | toggle                                                            | Angular Playground 多傳了 label 並多渲染一個段落                       | 1    | story-mismatch     | 否       | 否       | S                             | high   | confirmed  |
| button-1              | button                                                            | Angular story 寫死 gap 16px，React 用 gap-base token（8px）            | 2    | story-mismatch     | 否       | 否       | S                             | high   | confirmed  |
| button-2              | button, typography                                                | React 的多型 `component` prop 對上 Angular 的 attribute selector       | 2    | platform-limit     | 否       | 是       | S                             | high   | confirmed  |
| floating-button-1     | floating-button                                                   | 內層 button 寫死，React 的 `component` 沒有對應                        | 1    | ng-missing-feature | 否       | 是       | M                             | high   | corrected  |
| button-3              | button                                                            | Angular 專屬的 `tooltipText` 取代 React 的 children-as-tooltip         | 1    | ng-extra-api       | 否       | 是       | S（只算 deviation；改寫為 L） | high   | confirmed  |
| button-group-1        | button-group                                                      | `role` 是 React 真實存在、但 extractor 看不到的 prop                   | 1    | ng-extra-api       | 是       | 是       | S                             | high   | corrected  |
| icon-1                | icon                                                              | `clickable` 代替 React 的 handler 偵測                                 | 1    | platform-limit     | 否       | 是       | S                             | high   | confirmed  |
| scrollbar-1（未確認） | scrollbar                                                         | 一個段落的文字寬度差 0.01px，可能是 text node 切分                     | 1    | story-mismatch     | 否       | 否       | S                             | low    | unverified |
| scrollbar-2           | scrollbar                                                         | Angular story 用 `<span>`，React 的 body-highlight Typography 是 `<p>` | 1    | story-mismatch     | 否       | 否       | S                             | high   | confirmed  |

合計 109 筆。

## 各 cluster 詳述

### group-1 MznCheckboxGroup.disabled 無法表達明確的 false

- **涵蓋的 diff**：19 筆（group 19），kind `attr`，story：Playground。
  - `Playground //div[0]/div[0]/label[0]/div[0]/div[0]/input[0]@aria-disabled react=false angular=(none)`
  - `Playground //div[0]/div[19]/label[0]/div[0]/div[0]/input[0]@aria-disabled react=false angular=(none)`
- **根因**：兩邊的 Playground story 都傳 `disabled=false`。React 把它交給每個 Checkbox（`disabled={optionDisabled ?? disabled}`），所以渲染出 `aria-disabled="false"`。Angular 的 group 宣告為 `disabled = input(false)`，`MznCheckbox.ariaDisabled()` 分不出「沒設」與「false」，對啟用中的 group 回傳 null。第三個 checkbox（value '3'，路徑 `div[2]`，自身 `disabled=true`）兩邊一致，其餘 19 個不同。
- **證據**：
  - `packages/react/src/Checkbox/CheckboxGroup.stories.tsx:112`
  - `packages/react/src/Checkbox/CheckboxGroup.tsx:385`
  - `packages/react/src/Checkbox/Checkbox.tsx:390`
  - `packages/ng/checkbox/checkbox-group.component.ts:158`
  - `packages/ng/checkbox/checkbox.component.ts:435-441`
- **修法**：把 group 的 `disabled` 宣告為 `input<boolean | undefined>(undefined)`，`CheckboxGroupContextValue.disabled` 放寬為 `Signal<boolean | undefined>`，`MznCheckbox.ariaDisabled` 改用 `own ?? group.disabled()`（undefined 不輸出屬性，false 輸出 `"false"`）。`resolvedDisabled` 與 `levelDisabledProp` 保留原本的 boolean 邏輯。補上 unset / false / true 三種情況的 spec。
- **要改的檔案**：
  - `packages/ng/checkbox/checkbox-group.component.ts`
  - `packages/ng/checkbox/checkbox-group-context.ts`
  - `packages/ng/checkbox/checkbox.component.ts`
  - `packages/ng/checkbox/checkbox.component.spec.ts`
- **對使用端的影響**：input 型別由 boolean（預設 false）放寬為 `boolean | undefined`（預設 undefined），匯出的 context 型別也跟著放寬。以 `[disabled]="false"` 綁定的 group，其 checkbox 會多出 `aria-disabled="false"`。沒有任何 template 會編譯失敗。
- **驗證方式**：對 group 內的 MznCheckbox 寫 unit spec（disabled unset / false / true），再重跑 group 的 parity（Playground 必須歸零）。
- **共用根因**：無。
- **驗證者的意見**：筆數（19）、story、根因與修法都成立。原分析有一處事實錯誤已更正：兩邊一致的是第三個 checkbox（value '3'，`div[2]`，自身 `disabled=true`），不是第 20 個；`div[19]` 屬於 19 筆 diff 之一。`packages/ng` 裡只有 Playground story 綁定 group 的 `[disabled]`，所以放寬型別不會在別處產生新 diff。

**待決問題**

- 問題：MznCheckboxGroup 的 `disabled` 是 `input(false)`，Angular 因此無法像 React 一樣為明確啟用的 group 輸出 `aria-disabled="false"`（19 筆）。可否把型別改為 `boolean | undefined`、預設 undefined？MznCheckbox、MznToggle、MznTag 的 `disabled` 已經做過同樣的修改。
- 選項：
  1. 放寬型別與預設值。後果：修掉 19 筆；公開 input 的型別與預設值改變，執行期行為除了多出 `aria-disabled="false"` 之外完全相同。
  2. 維持 boolean，記錄 deviation。後果：`group | Playground | attr` 這一列會蓋掉該 story 的所有 attribute diff，包含未來真正的 diff。
  3. 把 React Playground args 裡的 `disabled: false` 拿掉。後果：不動 Angular，diff 消失；但 React story 改變，元件本身的落差仍在。
- 建議：放寬型別。這是同層元件已經採用的做法，使用端寫的任何東西都不會壞。

### checkbox-1 editable input 的預設值被併進已提供的 bundle

- **涵蓋的 diff**：15 筆（group 12、checkbox 3），kind `attr`，stories：With Editable Input、With Editable Input Multiple、With Editable Input And Form。
  - `group With Editable Input //div[2]/div[0]/div[2]/label[1]/div[0]/div[0]/div[0]/input[0]@placeholder react=(none) angular=Please enter...`
  - `group With Editable Input Multiple //div[2]/div[0]/div[0]/label[1]/.../input[0]@name react=(none) angular=multiple-editable-group_input`
  - `checkbox With Editable Input And Form //div[2]/div[2]/label[1]/.../input[0]@id react=(none) angular=<id>`
- **根因**：React 只有在沒傳 `editableInput` 時才使用預設的 id / name / placeholder（`if (editableInput) return editableInput`）。Angular 的 `resolvedEditableInputConfig` 不論傳入什麼 bundle，都會把這三個預設值併進去。兩邊 story 都只傳 `{ value }`，結果只有 Angular 出現 id、name 與 `placeholder="Please enter..."`。
- **證據**：
  - `packages/react/src/Checkbox/Checkbox.tsx:294-312`
  - `packages/ng/checkbox/checkbox.component.ts:466-482`
  - `packages/react/src/Checkbox/CheckboxGroup.stories.tsx:423-433`
  - `packages/ng/checkbox/checkbox-group.stories.ts:440`
  - `packages/react/src/Checkbox/Checkbox.stories.tsx:612-621`
- **修法**：`resolvedEditableInputConfig` 在 `editableInput()` 有值時原樣回傳該 bundle，只有 undefined 時才建立三個預設值。更新目前斷言「併入預設值」的 spec。
- **要改的檔案**：
  - `packages/ng/checkbox/checkbox.component.ts`
  - `packages/ng/checkbox/checkbox.component.spec.ts`
- **對使用端的影響**：傳入不完整 `editableInput`（例如只有 `value`）的 Angular 畫面，文字輸入框會失去預設 placeholder「Please enter...」以及自動產生的 id / name，除非自行設定。
- **驗證方式**：unit spec：bundle `{ value }` 不輸出 id / name / placeholder；沒有 bundle 時輸出三個預設值。重跑 group 與 checkbox 的 parity。
- **共用根因**：無。
- **驗證者的意見**：已對照 `Checkbox.tsx:294-312` 與 `checkbox.component.ts:466-482`，重新點算 12 + 3 筆無誤。在 Angular 中 bundle 是傳 `value` 的唯一途徑，所以幾乎所有實際用法都會傳不完整的 bundle 而失去 placeholder，影響面如上所述是廣的。

**待決問題**

- 問題：`editableInput` 有傳但沒帶 placeholder / id / name 時，React 三者都不輸出，Angular 會補上「Please enter...」與自動產生的 id / name（15 筆）。哪一邊的行為才對？
- 選項：
  1. Angular 跟隨 React。後果：修掉 15 筆；現有傳不完整 bundle 的 Angular 畫面會失去預設 placeholder 與自動產生的 id / name。
  2. React（與 Vue）改成像 Angular 一樣併入預設值。後果：從另一邊修掉 diff；所有傳不完整 bundle 的 React / Vue 使用端行為改變。
  3. 兩邊都不動，記錄 deviation。後果：需要 `group` 與 `checkbox` 的 attr 列，會蓋掉三個 story 的所有 attribute diff。
- 建議：Angular 跟隨 React。React 的 JSDoc 明寫預設值只在沒提供該 prop 時套用，而且 React 是參考基準。

### group-2 default 模式的 level checkbox 沒有 detached，也沒有自己的 name

- **涵蓋的 diff**：1 筆（group 1），kind `attr`，story：With Level Control Customization。
  - `With Level Control Customization //div[0]/label[0]/div[0]/div[0]/input[0]@name react=level-control-group-level-control angular=level-control-group`
- **根因**：React 把 level checkbox 的 name（與 id）設為 `${name}-level-control`。MznCheckboxGroup 的 template 裡只有 chip 模式的 level checkbox 有 `[detached]`、`[id]`、`[name]`；default 模式的那一個都沒有，於是它 inject 到 group、name 解析成 group 的 name，並被當成 group 的成員。
- **證據**：
  - `packages/ng/checkbox/checkbox-group.component.ts:113-123`
  - `packages/ng/checkbox/checkbox-group.component.ts:125-137`
  - `packages/ng/checkbox/checkbox.component.ts:451-454`
  - `packages/react/src/Checkbox/CheckboxGroup.tsx:516-524`
- **修法**：讓外側的 level checkbox 與內側那個有相同綁定：`[detached]="true" [id]="levelControlName()" [name]="levelControlName()"`。補 spec：input 的 name、所有啟用中的 option 都選取時顯示 checked、group 的 value 永遠不含 `''`。
- **要改的檔案**：
  - `packages/ng/checkbox/checkbox-group.component.ts`
  - `packages/ng/checkbox/checkbox.component.spec.ts`
- **對使用端的影響**：level checkbox 的 input name 變成 `<name>-level-control`。依讀程式碼的結果，它也會開始在全選時顯示 checked，並且不再多發一次含 `''` 的 valueChange。
- **驗證方式**：對帶 `level.active` 的 default 模式 group 寫 unit spec；重跑 group 的 parity。
- **共用根因**：無。
- **驗證者的意見**：已在 `with-level-control-customization.ng.json`（level input 的 name 等於 group 的 name）與 template 中確認。這個修法同時改變行為（level checkbox 會顯示 checked、value 不再含 `''`、送出的欄位名稱改變）：屬於明顯的 bug 修正，所以不需決定，但交付時要列出，並用 spec 涵蓋。

### selection-card-1 Angular 多加了 React 從不設定的 --selected（與 --focused）class

- **涵蓋的 diff**：20 筆（selection-card 20），kind `attr`，stories：Horizontal、Vertical、Selection Card Group Basic、Selection Card Group With Options。
  - `Horizontal //div[0]/div[1]/div[0]/div[1]/div[0]/label[3]@class react=mzn-selection-card mzn-selection-card--horizontal angular=... mzn-selection-card--selected`
  - `Selection Card Group With Options //div[2]/div[1]/div[0]/div[1]/div[0]/div[0]/label[0]@class`：Angular 多了 `mzn-selection-card--selected`
- **根因**：`MznSelectionCard.hostClasses` 在 checked 時加上 `mzn-selection-card--selected`，在 input 取得焦點時加上 `--focused`。React 的 label 只帶 host、direction、disabled、readonly；選取與焦點的外觀來自 core 的 `:has(input:checked)` 與 `:has(input:focus-visible)` selector。20 筆 diff 都在 checked 且非 readonly 的卡片上。
- **證據**：
  - `packages/ng/selection-card/selection-card.component.ts:263-270`
  - `packages/react/src/SelectionCard/SelectionCard.tsx:203-211`
  - `packages/core/src/selection-card/_selection-card-styles.scss:178-188`
  - `packages/core/src/selection-card/_selection-card-styles.scss:228-230`
- **修法**：從 `hostClasses` 移除 `classes.selected`（即這 20 筆）。若要完整鏡像 React，另外移除 `classes.focused`、`focused` signal 與其 focus / blur handler，但保留 focus 時呼叫 `onTouched`。
- **要改的檔案**：
  - `packages/ng/selection-card/selection-card.component.ts`
  - `packages/ng/selection-card/selection-card.component.spec.ts`
- **對使用端的影響**：
  - 移除 `--selected`：有渲染 input 的卡片外觀不變，唯一差別是 checked 的卡片在滑鼠按住時會顯示 pressed（`:active`）顏色，與 React 相同。帶 `[readonly]` 與 `[checked]` 的卡片會失去選取外觀（React 也沒有）。使用端針對該 class 寫的 CSS 不再命中。
  - 移除 `--focused`：focus ring 只在鍵盤聚焦時出現。
- **驗證方式**：對 host class 寫 unit spec；在真實瀏覽器確認 checked 的卡片仍顯示選取樣式、focus ring 只在 Tab 時出現；重跑 selection-card 的 parity。
- **共用根因**：無。
- **驗證者的意見**：20 筆、根因與 core selector 都已確認。原分析低估了影響：readonly 卡片不渲染 input，`:has(input:checked)` 永遠不會命中；目前 readonly + checked 的卡片之所以看起來被選取，完全靠 `--selected`。移除後這類卡片會看起來未選取，與 React 相同。checked 的卡片也會得到 React 的 pressed（`:active`）顏色。

**待決問題**

- 問題：MznSelectionCard 設定了 React 從不設定的 `--selected` 與 `--focused`。拿掉 `--selected` 可修掉 20 筆，但 readonly + checked 的卡片（不渲染 input）會失去選取外觀，與 React 完全一致。兩個 class 是否都移除？React 對 readonly + checked 卡片顯示未選取外觀，是否為刻意設計？
- 選項：
  1. 兩個 class 都移除。後果：完整鏡像 React；readonly + checked 卡片看起來未選取，focus ring 只在鍵盤聚焦時出現。
  2. 只移除 `--selected`。後果：修掉 20 筆；readonly + checked 卡片仍失去選取外觀；滑鼠點擊時的 focus ring 保留，harness 看不到這項差異。
  3. 先把 React 的 readonly + checked 外觀當成 bug 處理。後果：React（與 Vue）為 readonly + checked 卡片加上選取外觀，Angular 再鏡像；需要改 React，可能也要改 core。
- 建議：兩個 class 都移除，但要先由負責人確認 readonly + checked 卡片本來就該看起來未選取；若不是，先修 React 再鏡像。

### selection-card-2 story 專用元件的 host 把 group 帶離 flex parent

- **涵蓋的 diff**：2 筆（selection-card 2），kind `style`，story：Selection Card Group With Options。
  - `//div[2]/div[1]/div[0]/div[1]/div[0]/div[0]#min-height react=auto angular=0px`
  - `//div[2]/div[1]/div[0]/div[1]/div[0]/div[0]#min-width react=auto angular=0px`
- **根因**：Angular story 透過 `<story-mixed-states>` 渲染 mixed-states group，它的 inline host 夾在 flex column 與 `.mzn-selection-card-group` 之間。group 因此不是 flex item，min-width / min-height 計算為 0px 而不是 auto。harness 在配對時會把 host 提出來（報告註記 MixedStatesStoryComponent），但 computed style 不會變。
- **證據**：
  - `packages/ng/selection-card/selection-card.stories.ts:508`
  - `packages/ng/selection-card/selection-card.stories.ts:627`
  - `packages/react/src/SelectionCard/SelectionCard.stories.tsx:1310`
  - `tools/parity/compare.ts:551-590`
- **修法**：在 `MixedStatesStoryComponent` 加上 `host: { style: 'display: contents' }`，讓 group 仍是 story column 的 flex item。
- **要改的檔案**：`packages/ng/selection-card/selection-card.stories.ts`
- **對使用端的影響**：無。
- **驗證方式**：重跑 selection-card 的 parity。
- **共用根因**：story 專用元件的 host 沒有 `display: contents`（其他家族也有相同的 min-width / min-height auto 對 0px 特徵）。
- **驗證者的意見**：已確認：非 flex item 的 min-width / min-height `auto` 會計算為 0px，而 story host 夾在 flex column 與 group 之間。Angular 沒有 SelectionCardGroup，所以 story 才需要自己的元件。

### selection-card-3 內部 input 沒有 `id` input

- **涵蓋的 diff**：1 筆（selection-card 1），kind `input`，story：`__api__`。
  - `__api__ input.id react=present angular=missing`
- **根因**：React SelectionCard 接受 `id` 給 input 元素，並由它推導文字的 id（`id ?? useId()`）。MznSelectionCard 一律以 class field 產生 `mzn-selection-card-<n>`，沒有宣告 `id` input。
- **證據**：
  - `packages/react/src/SelectionCard/SelectionCard.tsx:80`
  - `packages/react/src/SelectionCard/SelectionCard.tsx:167-173`
  - `packages/ng/selection-card/selection-card.component.ts:175-177`
  - `packages/ng/selection-card/selection-card.component.ts:179-187`
- **修法**：新增 `id = input<string>()`；`inputId` / `textId` / `supportingTextId` 由 `id() ?? autoId` 計算；host 加上 `'[attr.id]': 'null'`；label 的 `for` 改為綁定計算後的 id，不再只在 constructor 設定一次。
- **要改的檔案**：
  - `packages/ng/selection-card/selection-card.component.ts`
  - `packages/ng/selection-card/selection-card.component.spec.ts`
- **對使用端的影響**：新增一個選用 input。使用端原本寫在 host label 上的 `id` 屬性，會從 label 移到內部 input。
- **驗證方式**：unit spec：`[id]` 會到達 input、label 的 `for` 以及兩個文字 id；重跑 parity。
- **共用根因**：無。
- **驗證者的意見**：已確認：React 的 `id` 在 `SelectionCard.tsx:80` 與 `167-173`；Angular 以 class field 產生 id，並在 constructor 設定一次 `for`。修法必須把 host 的 `id` 屬性設為 null，否則 label 與 input 會共用同一個 id。

**待決問題**

- 問題：為 MznSelectionCard 加上 React 的 `id` input 後，寫在 host `<label>` 上的 `id` 會改為命名內部 input（與 React 相同），不再留在 label 上。可以接受嗎？
- 選項：
  1. 可以，id 給 input。後果：diff 修掉；任何依賴 label 帶有該 id 的既有程式（CSS、錨點、查詢）都要更新。
  2. 不行，維持自動產生的 id 並記錄 deviation。後果：`selection-card | api | input` 這一列會蓋掉該元件未來所有的 input diff。
- 建議：可以。這是鏡像 React，而且 MznCheckbox 已經用同樣方式處理 `id`。

### clear-actions-1 native click 用自創的 output 名稱暴露（clicked / tagClick / onClick）

- **涵蓋的 diff**：8 筆（selection-card 2、tag 2、clear-actions 2、spinner-button 1、action-button 1），kind `output`，story：`__api__`。
  - `clear-actions __api__ output.click react=present angular=missing / output.clicked angular=present`
  - `tag __api__ output.click react=present / output.tagClick angular=present`
  - `selection-card __api__ output.click react=present / output.onClick angular=present`
- **根因**：這裡 React 的 `onClick` 就是根元素上的 native click。Angular 若在該 host 上宣告一個字面上叫 `click` 的 output，`(click)` handler 會執行兩次，因為 `listenerInternal` 既加上 DOM listener，也訂閱該 output。各個移植因此自創了 `onClick`（selection-card）、`tagClick`（tag）與 `clicked`（clear-actions、spinner-button、action-button；後兩者在 React 沒有明確的 onClick）。
- **證據**：
  - `node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:15439-15468`
  - `packages/ng/selection-card/selection-card.component.ts:220`
  - `packages/ng/tag/tag.component.ts:175`
  - `packages/ng/clear-actions/clear-actions.component.ts:43-64`
  - `packages/react/src/ClearActions/ClearActions.tsx:25`
- **修法**：等負責人選定慣例後再動工。建議做法：刪除 Angular 專屬的 output，讓使用端在 host 上綁定 native `(click)`；把 MznInputSpinnerButton 的 host 改到 `<button>` 本身；更新內部的 `(clicked)` 呼叫端；React 有明確 `onClick` 的三個元件（clear-actions、tag、selection-card）用議定的 harness 規則涵蓋。
- **要改的檔案**：
  - 元件本體：`packages/ng/selection-card/selection-card.component.ts`、`packages/ng/tag/tag.component.ts`、`packages/ng/clear-actions/clear-actions.component.ts`、`packages/ng/input/spinner-button.component.ts`、`packages/ng/input/action-button.component.ts`
  - 內部呼叫端：`packages/ng/input/input.component.ts`、`packages/ng/text-field/text-field.component.ts`、`packages/ng/drawer/drawer.component.ts`、`packages/ng/modal/modal.component.ts`、`packages/ng/media-preview-modal/media-preview-modal.component.ts`、`packages/ng/upload/media-preview-modal.component.ts`、`packages/ng/upload/upload-item.component.ts`、`packages/ng/upload/upload-picture-card.component.ts`、`packages/ng/autocomplete/autocomplete.component.ts`、`packages/ng/picker/picker-trigger.component.ts`、`packages/ng/picker/range-picker-trigger.component.ts`、`packages/ng/alert-banner/alert-banner.component.ts`、`packages/ng/inline-message/inline-message.component.ts`、`packages/ng/select/select-trigger.component.ts`、`packages/ng/select/select-trigger-tags.component.ts`、`packages/ng/date-time-picker/date-time-picker.component.ts`、`packages/ng/overflow-tooltip/overflow-counter-tag.component.ts`
  - harness：`tools/parity/api.ts`
- **對使用端的影響**：採建議選項時，這五個元件上使用 `(clicked)`、`(tagClick)`、`(onClick)` 的 template 必須改成 `(click)`，`<div mznInputSpinnerButton>` 要改成 `<button mznInputSpinnerButton>`。
- **驗證方式**：unit spec 斷言每個元件每次點擊 `(click)` handler 只執行一次；重跑這五個元件的 parity。
- **共用根因**：React callback 等同 native DOM event（onClick / onChange）時的命名政策，以及 `tools/parity/api.ts` 對它的處理；其他家族也有相同的 `output.click` / `output.clicked` diff。
- **驗證者的意見**：筆數（8）與重複觸發的機制（`listenerInternal` 加 DOM listener 並訂閱 output）已確認。原分析的 filesToChange 漏掉大部分內部呼叫端：有 14 個檔案在 mznClearActions 上綁定 `(clicked)`，2 個檔案綁定 `(tagClick)`。SpinnerButton / ActionButton 在 React 沒有 onClick（屬於多出的 API，不是改名）。名為 `click` 但永不 emit 的 output 只會觸發一次：原本的選項清單缺了這一項，已補上。

**待決問題**（應與 checkbox-2 一起問，兩者是同一個政策問題）

- 問題：ClearActions、Tag、SelectionCard 的 React `onClick`（以及 SpinnerButton、ActionButton 的 native click）在 Angular 以 `clicked`、`tagClick`、`onClick` 暴露。字面上叫 `click` 且會 emit 的 output 會讓 `(click)` handler 執行兩次。所有 Angular 元件應該遵循哪一種慣例？
- 選項：
  1. native `(click)`、不設 output，加一條 harness 規則。後果：output 被移除，使用端在 host 上綁 `(click)`；`api.ts` 對一份 allowlist（host 就是被點擊元素的元件）視 React onClick 為已滿足。5 個元件有 breaking 改名；8 筆 diff 消失；多一條 harness 規則。
  2. 宣告 `click` 但永不 emit。後果：harness 不需規則也不需 deviation 列即可通過，`(click)` 由 native event 觸發一次。同樣是 breaking 改名。這個 output 只是宣告：訂閱它的程式收不到任何東西，日後若有人加上 `emit` 會讓重複觸發回來。
  3. 統一用 `clicked` 並在 harness 加別名。後果：`tagClick` 與 `onClick` 被改名（2 個元件 breaking）；`api.ts` 把 onClick 對應到 clicked；spinner-button 與 action-button 仍會顯示多出的 `clicked`，需要移除或加 deviation 列。
  4. 維持現有名稱，加 deviation 列。後果：使用端不用改；五列 `api | output` 各自蓋掉該元件其他所有 output diff，`(onClick)` 這個不合慣例的名稱繼續存在。
  5. 宣告 `click` 並 emit。後果：每個 `(click)` handler 都觸發兩次，除非擋下 native event，但那會破壞往祖先元素的冒泡。
- 建議：五個元件都採 native `(click)`、不設會 emit 的 output。React 型別有宣告 onClick 的三個元件，在 allowlist 與「宣告但不 emit」之間擇一；傾向 allowlist，因為它不會假裝有一個 output 存在。

### checkbox-2 沒有 `change` output：值只能透過 ControlValueAccessor 與冒泡的 native event 取得

- **涵蓋的 diff**：4 筆（checkbox 1、radio 1、toggle 1、selection-card 1），kind `output`，story：`__api__`。
  - `checkbox __api__ output.change react=present angular=missing`
  - `toggle __api__ output.change react=present angular=missing`
- **根因**：React 在 Checkbox、Radio、Toggle、SelectionCard 上宣告 `onChange`（內部 input 的 change event）。Angular 元件沒有宣告 `change` output：內部 input 的 handler 只更新狀態並呼叫 CVA callback。host 上的 `(change)` 目前能運作，只是因為 native event 從內部 input 冒泡上來，而且 editable 文字輸入框的 change 也會冒泡上來。
- **證據**：
  - `.claude/skills/architecting-angular-components/SKILL.md:126-135`
  - `packages/ng/picker/formatted-input.component.ts:100`
  - `packages/ng/upload/uploader.component.ts:216`
  - `packages/ng/checkbox/checkbox.component.ts:686-701`
  - `packages/react/src/Checkbox/Checkbox.tsx:153`
- **修法**：四個元件加上 `readonly change = output<Event>()`，在內部 input 的 change handler 裡 emit。template 內的每一個 input（主 input、checkbox 的 editable 文字輸入框、radio 的 text field）都要擋下 native change 的傳遞，做法同 `picker/formatted-input`，這樣 host 的 `(change)` 只會觸發一次。保留 CVA。檢查 checkbox-group、check-all、dropdown-item-card 內部的 `(change)` 綁定。
- **要改的檔案**：
  - `packages/ng/checkbox/checkbox.component.ts`
  - `packages/ng/radio/radio.component.ts`
  - `packages/ng/toggle/toggle.component.ts`
  - `packages/ng/selection-card/selection-card.component.ts`
  - `packages/ng/checkbox/checkbox-group.component.ts`
  - `packages/ng/checkbox/check-all.component.ts`
  - `packages/ng/dropdown/dropdown-item-card.component.ts`
- **對使用端的影響**：host 上的 `(change)` 仍可用，但來源變成 output：Checkbox / Radio 內的 editable 文字輸入框不再觸發它，祖先元素也不再收到內部 input 冒泡上來的 native change。
- **驗證方式**：unit spec：每次切換只 emit 一次、editable 文字輸入框不會 emit、CVA 仍會更新；重跑四個元件的 parity。
- **共用根因**：React callback 等同 native DOM event（onClick / onChange）時的命名政策；整體共有 9 個元件缺 `output.change`。
- **驗證者的意見**：筆數（4）與根因已確認。原分析漏掉的證據：Angular skill 已把 onChange 對應到 `change`，而 `formatted-input.component.ts:100` 已經為此擋下 native change。原修法不完整：使用端的 `(change)` 仍是 native listener，所以 checkbox 的 editable input 與 radio 的 text field 也必須擋下它們的 change。

**待決問題**（應與 clear-actions-1 一起問）

- 問題：Checkbox、Radio、Toggle、SelectionCard 有 React `onChange`，但沒有 Angular `change` output（Angular skill 已把 onChange 對應到 `change`）。使用端的 `(change)` 同時也是 native listener，所以會 emit 的 output 會讓它執行兩次，除非 host 內的 native change 停止冒泡。`change` 應該怎麼暴露？
- 選項：
  1. emit `change`，並在 template 內擋下 native change。後果：修掉 4 筆，只觸發一次，`picker/formatted-input` 已採用這個模式。祖先元素不再收到冒泡的 native change，editable 文字輸入框的 change 也不再到達 host 的 handler。使用端投影進 label 的 input 所發出的 change 仍會到達。
  2. 宣告 `change` 但永不 emit。後果：修掉 4 筆，執行期完全沒有變化：handler 仍由冒泡的 native event 觸發一次，包含 editable 文字輸入框。這個 output 只是宣告。
  3. emit `change`，不處理 native event。後果：diff 修掉，但每個 host 的 `(change)` handler 都執行兩次。
  4. 不設 output，記錄 deviation。後果：四列 `api | output`，而且與 skill 自己的命名對照表矛盾。
- 建議：emit 並在 template 內擋下 native change，並與 click 的慣例一起決定，讓兩種 native-event callback 遵循同一條規則。

### tag-1 MznTagGroup 沒有像 React 一樣把每個 tag 包在 span 裡

- **涵蓋的 diff**：18 筆（tag 18），kind `style`，stories：Addable Interactive、Tag Group。
  - `Tag Group //div[1]/span[0]#display react=inline-flex angular=flex`
  - `Tag Group //div[1]/span[0]#min-height react=0px angular=auto`
  - `Addable Interactive //div[0]/button[0]#min-width react=0px angular=auto`
- **根因**：React 的 TagGroup 把每個 child 渲染在一個沒有 class 的 `<span>` 裡，Vue 也一樣。MznTagGroup 的 template 只有 `<ng-content />`。harness 會把 React 的 span 提出來（註記 react:<span>），但在 Angular 中 tag 是 `.mzn-tag__group` 的直接 flex item（display 被 blockify 成 flex、min-\* 為 auto），在 React 中它則是 span 裡的 inline-flex box。
- **證據**：
  - `packages/react/src/Tag/TagGroup.tsx:82-94`
  - `packages/ng/tag/tag-group.component.ts:36`
  - `packages/core/src/tag/_tag-styles.scss:259-262`
  - `packages/vue/tag/tag-group.vue:18-20`
  - `tools/parity/compare.ts:551-596`
- **修法**：依負責人的選擇。候選的真正修法：在 MznTagGroup 內（以 optional injection 判斷），MznTag 把自己的 host `<span>` 留白，當作 React 的 wrapper，tag 的 class 與內容改渲染在內層的 span / button 上（它的 button fallback 已經是這樣做）；接著在該 wrapper 上實作 `transition="fade"`。兩個 story 改用 `<span mznTag>` 作為 host。動工前先做 prototype 並在真實瀏覽器量測。
- **要改的檔案**：
  - `packages/ng/tag/tag.component.ts`
  - `packages/ng/tag/tag-group.component.ts`
  - `packages/ng/tag/tag.stories.ts`
  - `packages/ng/tag/tag.component.spec.ts`
- **對使用端的影響**：採「MznTag 自行渲染 wrapper」時，group 內的 `<span mznTag>` 不需改 template，但 host 在 group 內會失去 mzn-tag 的 class（使用端加在 host 上的 class 與 style 會落在 wrapper 上），group 內的 `<button mznTag>` 必須改成 `<span mznTag>`。採 deviation 或 harness 規則則沒有影響。
- **驗證方式**：在兩套 Storybook 以真實瀏覽器量測 group 與 tag 的 box；重跑 tag 的 parity。
- **共用根因**：把透明 wrapper 提出來會改變 flex item 的 blockification（display / min-width / min-height）；其他家族也有相同特徵。
- **驗證者的意見**：18 筆與根因已確認。原選項清單漏了一個不需新增使用端 API 的真正修法：MznTag 在 MznTagGroup 內可以自行渲染 React 的 wrapper，做法與它的 button fallback 把 tag class 移到內層元素相同。原分析把 deviation 列排在第一順位，違反「先修再說」的規則；建議已更正。這個 wrapper 提案尚未在真實瀏覽器驗證，放進計畫當成定案之前必須先驗證。

**待決問題**

- 問題：React 與 Vue 的 TagGroup 把每個 tag 包在一個空的 `<span>` 裡；Angular 直接投影 tag（18 筆 computed style diff：display、min-width、min-height），而且它的 `transition="fade"` input 沒有任何作用。缺少的 wrapper 要怎麼補？
- 選項：
  1. MznTag 在 group 內自行渲染 wrapper。後果：在 MznTagGroup 內，host span 變成 React 的空 wrapper，tag 的標記移到內層元素。不新增使用端 API；每個 group 內 tag 的 DOM 都會改變，group 內的 `<button mznTag>` 必須改成 `<span mznTag>`。fade transition 也有了可以套用動畫的元素。
  2. structural item directive。後果：MznTagGroup 把每個項目蓋進一個 span；使用端必須為每個 tag 加上該 directive，屬於 breaking 的 API 新增。
  3. transition 為 'none' 時，在 React 與 Vue 移除 wrapper。後果：從源頭消除 diff；已發佈的 React / Vue 套件 DOM 改變，使用端針對 `.mzn-tag__group > span` 的 CSS 會壞。
  4. 為兩個 story 加 deviation 列。後果：`tag | Tag Group | style` 與 `tag | Addable Interactive | style` 會蓋掉這 18 筆以及該處其他任何 style diff，`transition="fade"` 繼續無效。
  5. harness 規則。後果：對於經由被提出的 wrapper 到達的節點，忽略只屬於 blockification 的差異；可能蓋掉真正的版面 bug。
- 建議：MznTag 自行渲染 wrapper。它是唯一不需新增使用端 API、不需 deviation、也不用改 React 就能重現 React DOM 的選項。只有 prototype 在真實瀏覽器失敗時，才退回 deviation 列。

### tag-2 Angular story 在 Add tag 按鈕多寫了 type="button"

- **涵蓋的 diff**：1 筆（tag 1），kind `attr`，story：Tag Group。
  - `Tag Group //button[0]@type react=(none) angular=button`
- **根因**：Angular 的 Tag Group story 寫成 `<button mznButton type="button" ...>`。React 的 story 渲染 `<Button>` 時沒有 `type`，React Button 與 MznButton directive 也都不會設定 type 屬性。
- **證據**：
  - `packages/ng/tag/tag.stories.ts:430`
  - `packages/react/src/Tag/Tag.stories.tsx:443-450`
  - `packages/react/src/Button/Button.tsx:148-170`
  - `packages/ng/button/button.directive.ts:82-88`
- **修法**：從 Angular story 的 Add tag 按鈕移除 `type="button"`。
- **要改的檔案**：`packages/ng/tag/tag.stories.ts`
- **對使用端的影響**：無。
- **驗證方式**：重跑 tag 的 parity。
- **共用根因**：Angular story 在 `<button mznButton>` 上寫 `type="button"`，而 React 的 story 沒有（attr type：7 個元件共 45 筆，需逐元件確認）。
- **驗證者的意見**：無。

### base-card-1 Angular story 少了 React 的外層 flex wrapper

- **涵蓋的 diff**：3 筆（base-card 3），kind `style`，story：No Header Content。
  - `No Header Content /#display react=flex angular=block`
  - `No Header Content /#gap react=16px angular=normal`
  - `No Header Content /#width react=1248px angular=280px`
- **根因**：React story 的根是包住 280px box 的 `<div style="display:flex; gap:16px">`；Angular story 直接從 280px box 開始。
- **證據**：
  - `packages/react/src/Card/BaseCard.stories.tsx:296-303`
  - `packages/ng/card/base-card.stories.ts:404-408`
- **修法**：把 Angular story 的內容包進 `<div style="display: flex; gap: 16px;">`。
- **要改的檔案**：`packages/ng/card/base-card.stories.ts`
- **對使用端的影響**：無。
- **驗證方式**：重跑 base-card 的 parity。
- **共用根因**：無。
- **驗證者的意見**：兩個 story 檔與兩棵 normalized tree 都已確認（React 多一層根 div）。

### base-card-2 Angular 專屬的 `active` input 只輸出一個沒有樣式的 class（`mzn-base-card--active`）

- **涵蓋的 diff**：1 筆（base-card 1），kind `input`，story：`__api__`。
  - `__api__ input.active react=missing angular=present`
- **根因**：MznBaseCard 宣告 `active = input(false)` 並加上 `mzn-base-card--active`。React 的 BaseCard props 沒有 `active`，`packages/core/src/card` 也沒有該 class 的任何規則，所以這個 input 沒有可見效果。
- **證據**：
  - `packages/ng/card/base-card.component.ts:174`
  - `packages/ng/card/base-card.component.ts:261-267`
  - `packages/react/src/Card/typings.ts:28-56`
  - `packages/core/src/card/_card-styles.scss`
- **修法**：移除 `active` input、host 的 `[attr.active]`、`hostClasses` 裡的 class，以及 JSDoc 中的說明。
- **要改的檔案**：
  - `packages/ng/card/base-card.component.ts`
  - `packages/ng/card/base-card.mdx`
- **對使用端的影響**：在 mznBaseCard 上綁定 `[active]` 的 template 會編譯失敗；畫面沒有任何變化，因為該 class 沒有樣式。
- **驗證方式**：對 `packages/ng/card` 跑 `yarn check --templates`；重跑 base-card 的 parity。
- **共用根因**：無。
- **驗證者的意見**：diff、無作用的 input 與缺少的 CSS 都已確認；repo 內部沒有任何在 mznBaseCard 上綁 `[active]` 的地方。原分析的 class 名稱寫錯：prefix 是 `mzn-base-card`，所以 class 是 `mzn-base-card--active`（已更正）。

**待決問題**

- 問題：MznBaseCard 有一個 Angular 專屬的 `active` input，它加上 `mzn-base-card--active`，這個 class 在 core 沒有 CSS，React 也沒有對應。要移除嗎？
- 選項：
  1. 移除該 input。後果：diff 修掉；任何綁定 `[active]` 的 template 必須刪掉該綁定，視覺上沒有變化。
  2. 保留並記錄 deviation。後果：`base-card | api | input` 這一列會蓋掉未來所有的 input diff；無作用的 input 繼續存在。
  3. 在 core、React、Vue 把它做成真的功能。後果：新的設計工作，以及一個沒有人指定過的新 React prop。
- 建議：移除。它沒有任何可見效果。

### quick-action-card-1 As Link story 渲染成 button 而不是 anchor

- **涵蓋的 diff**：2 筆（quick-action-card 2），kinds `tag`、`attr`，story：As Link。
  - `As Link //div[0]/a[0] react=a angular=button`
  - `As Link //div[0]/a[0]@href react=https://rytass.com/ angular=(none)`
- **根因**：React 的 story 傳 `component="a" href="https://rytass.com/" target="_blank"`。Angular story 用的是沒有 href 的 `<button mznQuickActionCard>`，雖然 `[mznQuickActionCard]` selector 接受任何 host 元素。
- **證據**：
  - `packages/react/src/Card/QuickActionCard.stories.tsx:143-150`
  - `packages/ng/card/quick-action-card.stories.ts:163-167`
  - `packages/ng/card/quick-action-card.component.ts:26`
- **修法**：把 Angular story 寫成 `<a mznQuickActionCard href="https://rytass.com/" target="_blank" ...>`。
- **要改的檔案**：`packages/ng/card/quick-action-card.stories.ts`
- **對使用端的影響**：無。
- **驗證方式**：重跑 quick-action-card 的 parity。
- **共用根因**：無。
- **驗證者的意見**：無。

### checkbox-3 editableInputChange 的 deviation 記在 kind input，實際 diff 是 output

- **涵蓋的 diff**：1 筆（checkbox 1），kind `output`，story：`__api__`。
  - `__api__ output.editableInputChange react=missing angular=present`
- **根因**：Angular 以 `editableInputChange` output 取代 bundle 內的 callback `editableInput.onChange`。`DEVIATIONS.md` 只在 kind `input` 底下記錄了這件事（2026-04-20 核可）；抑制規則比對的是完整的 (component, story, kind) 三元組，所以 output 這一側的 diff 沒被涵蓋。
- **證據**：
  - `packages/ng/checkbox/checkbox.component.ts:385`
  - `packages/react/src/Checkbox/Checkbox.tsx:115`
  - `DEVIATIONS.md:32`
  - `tools/parity/deviations.ts:76-88`
- **修法**：二擇一。其一，為 editableInputChange 加一列 `checkbox | **api** | output`（four-thumbnail-card 就有成對的列），但必須等 `output.change` 解決之後再加，因為這一列會蓋掉 checkbox 所有的 output diff。其二，把 `onChange` / `onClear` callback 移進 bundle 並拿掉該 output。
- **要改的檔案**：`DEVIATIONS.md`
- **對使用端的影響**：加 deviation 列沒有影響；把 callback 移進 bundle 會讓所有 `(editableInputChange)` 綁定失效。
- **驗證方式**：`change` output 定案後重跑 checkbox 的 parity。
- **共用根因**：無。
- **驗證者的意見**：已確認：抑制規則是完整的 (component, story, kind) 比對，所以 `input` 列無法涵蓋 output。Angular 的 bundle 本來就帶有 callback（`level.onChange`、`actionButton.onClick`），所以鏡像 `editableInput.onChange` 是沿用既有程式的做法，不是引入新模式。

**待決問題**

- 問題：`editableInputChange` 已在 2026-04-20 核可為 deviation，但只記成 kind `input`，所以 output 的 diff 仍然出現。要補上對應的 `output` 列，還是在 bundle 內鏡像 React 的 `editableInput.onChange` callback？
- 選項：
  1. 加上 `checkbox | api | output` 列。後果：不改程式就能抑制 diff；這一列也會蓋掉 checkbox 其他任何 output diff，所以 `change` 必須先定案。
  2. 鏡像 React：callback 放進 bundle。後果：不需要 deviation；`(editableInputChange)` 被移除，對所有使用 editable input 的使用端是 breaking change。
- 建議：加上 output 列。這個 deviation 本身已經核可，只是 kind 記得不完整。

### radio-1 React Radio 的型別漏出 `segmentedStyle`，而 Radio 永遠會覆寫它

- **涵蓋的 diff**：1 筆（radio 1），kind `input`，story：`__api__`。
  - `__api__ input.segmentedStyle react=present angular=missing`
- **根因**：`RadioBaseProps` 繼承 `Omit<InputCheckProps, 'control' | 'htmlFor'>`，所以 `segmentedStyle` 成了 Radio 型別上的 prop。Radio 先把 `{...rest}` 展開到 InputCheck，之後才設定 `segmentedStyle={type === 'segment'}`，呼叫端傳的值永遠不會生效。Angular 的 MznRadio 沒有這個 input。
- **證據**：
  - `packages/react/src/Radio/Radio.tsx:23-24`
  - `packages/react/src/Radio/Radio.tsx:198`
  - `packages/react/src/Radio/Radio.tsx:237`
  - `packages/react/src/_internal/InputCheck/InputCheck.tsx:42`
  - `packages/vue/radio/radio.vue:49`
- **修法**：在 React 的 `RadioBaseProps` 的 Omit 清單加入 `'segmentedStyle'`，並從 Vue radio 的型別與預設值移除它。Angular 不需要新增任何東西。
- **要改的檔案**：
  - `packages/react/src/Radio/Radio.tsx`
  - `packages/vue/radio/radio.types.ts`
  - `packages/vue/radio/radio.vue`
- **對使用端的影響**：對 Angular 沒有影響。React / Vue 中對 Radio 傳 `segmentedStyle` 的程式（目前沒有任何作用）會無法通過型別檢查。
- **驗證方式**：`yarn check`；重跑 radio 的 parity（ng）與 radio 的 `parity:vue`。
- **共用根因**：無。
- **驗證者的意見**：已確認：Radio 把 `rest` 展開到 InputCheck，之後才設定 `segmentedStyle`，所以呼叫端的值一定被覆寫；Vue 也帶著同一個 prop。

**待決問題**

- 問題：React Radio 的型別接受 `segmentedStyle`（繼承自內部的 InputCheck），但 Radio 永遠依 `type` 覆寫它。要修正 React 的型別，還是把這個無作用的 prop 複製到 Angular？
- 選項：
  1. 從 React 與 Vue 的 Radio props 中 Omit 掉。後果：從源頭修掉 diff；React 與 Vue 只有型別改變，對象是一個從來沒有作用的 prop。
  2. 在 Angular 加一個 no-op 的 `segmentedStyle` input。後果：靠複製一個沒有作用的 prop 來修掉 diff。
  3. deviation 列。後果：`radio | api | input` 這一列也會蓋掉 `name` 的 diff 以及未來的 input diff。
- 建議：在 React 與 Vue Omit 掉。這個 prop 是型別外漏，不是功能。

### radio-2 MznRadio 有 Angular 專屬的 flat `name` input

- **涵蓋的 diff**：1 筆（radio 1），kind `input`，story：`__api__`。
  - `__api__ input.name react=missing angular=present`
- **根因**：React Radio 只從 `inputProps.name` 或 RadioGroup 取得 input 的 name。MznRadio 另外宣告了 flat 的 `name` input，作為 group name 之後的 fallback。
- **證據**：
  - `packages/ng/radio/radio.component.ts:300`
  - `packages/ng/radio/radio.component.ts:347`
  - `packages/react/src/Radio/Radio.tsx:169-173`
  - `packages/react/src/Checkbox/Checkbox.tsx:149`
- **修法**：依負責人的選擇：移除 Angular 的 `name` input（使用端改用 `inputProps` 或 group），或為 React 與 Vue 的 Radio 加上 flat 的 `name` prop（Checkbox 已經有）。
- **要改的檔案**：
  - `packages/ng/radio/radio.component.ts`
  - `packages/react/src/Radio/Radio.tsx`
- **對使用端的影響**：移除時，獨立 mznRadio 上的 `name="x"` 會無聲地不再到達 input（它仍會以 host 上的一般屬性通過編譯）。加到 React 時，對 Angular 沒有影響。
- **驗證方式**：在選定的那一側寫 unit spec；重跑 radio 的 parity。
- **共用根因**：無。
- **驗證者的意見**：已確認。沒有這個 input 時，獨立的 Angular radio 其 native input 得不到 name，同名的 radio 便不再是 native group：所謂「無聲的破壞」是真的。

**待決問題**

- 問題：MznRadio 有 flat 的 `name` input；React Radio 只能透過 `inputProps.name` 或 RadioGroup 取得 name，但 React Checkbox 有 flat 的 `name`。該改哪一邊？
- 選項：
  1. 為 React 與 Vue 的 Radio 加上 flat `name`。後果：diff 修掉，Angular 不會壞，Radio 也變得與 Checkbox 一致；React / Vue 多一個新 prop。
  2. 從 MznRadio 移除 `name`。後果：嚴格鏡像目前的 React；獨立 Angular radio 上既有的 `name="x"` 會無聲地不再命名 input。
  3. 保留並記錄 deviation。後果：`radio | api | input` 這一列也會蓋掉 segmentedStyle 以及未來的 input diff。
- 建議：為 React 與 Vue 的 Radio 加上 `name`。另一條路對 Angular 使用者是無聲的破壞，而 Checkbox 已經有這個 prop。

### toggle-1 Angular Playground 多傳了 label 並多渲染一個段落

- **涵蓋的 diff**：1 筆（toggle 1），kind `tag`，story：Playground。
  - `Playground / react=div angular=#roots`
- **根因**：React 的 Playground 只渲染一個 `<Toggle {...args} />`，args 為 checked、disabled、size。Angular 的 Playground 在 args 多加了 `label: 'Enable notifications'`，又多了一個同層的 `<p>enabled: {{ enabled }}</p>`，所以 story 有兩個根；比對在根節點就停止，根以下的一切都被隱藏。
- **證據**：
  - `packages/react/src/Toggle/Toggle.stories.tsx:54-63`
  - `packages/ng/toggle/toggle.stories.ts:76-95`
  - `tools/parity/.out/toggle/playground.ng.json`
- **修法**：從 Angular Playground 移除 `label` arg / argType 與 `<p>`，只渲染帶 checked、disabled、size 的 toggle。
- **要改的檔案**：`packages/ng/toggle/toggle.stories.ts`
- **對使用端的影響**：無。
- **驗證方式**：重跑 toggle 的 parity；原本被根節點不一致隱藏的子樹會第一次被比對。
- **共用根因**：無。
- **驗證者的意見**：兩個 story 都已確認。修正後的 Angular Playground 應該像 React 的 args 一樣綁定 `[checked]`、`[disabled]`、`[size]`，不要用 ngModel；根以下的子樹目前沒有被比對，所以修完後可能出現新的 diff。

### button-1 Angular story 寫死 gap 16px，React 用 gap-base token（8px）

- **涵蓋的 diff**：2 筆（button 2），kind `style`，story：Icon Only With Tooltip。
  - `Icon Only With Tooltip /#gap react=8px angular=16px`
  - `Icon Only With Tooltip /#width react=176px angular=200px`
- **根因**：React 的 story grid 使用 `gap: getNumericCSSVariablePixelValue('--mzn-spacing-gap-base')`（8px）；Angular story 寫的是 `gap: 16px`。24px 的寬度差就是三個多出的 8px gap。
- **證據**：
  - `packages/react/src/Button/Button.stories.tsx:218`
  - `packages/ng/button/button.stories.ts:223`
- **修法**：Angular 的 IconOnlyWithTooltip story 改用 `gap: var(--mzn-spacing-gap-base)`。
- **要改的檔案**：`packages/ng/button/button.stories.ts`
- **對使用端的影響**：無。
- **驗證方式**：重跑 button 的 parity。
- **共用根因**：無。
- **驗證者的意見**：無。

### button-2 React 的多型 `component` prop 對上 Angular 任意 host 的 attribute selector

- **涵蓋的 diff**：2 筆（button 1、typography 1），kind `input`，story：`__api__`。
  - `button __api__ input.component react=present angular=missing`
  - `typography __api__ input.component react=present angular=missing`
- **根因**：React 的 Button 與 Typography 用 `component` 選擇根元素的 tag。MznButton 與 MznTypography 是 attribute directive（`[mznButton]`、`[mznTypography]`）：host tag 由使用端自己寫，Angular 也無法用 input 改變 host 元素的 tag。`component` 不在 extractor 的略過名單內，也不屬於現有的三項例外。
- **證據**：
  - `packages/react/src/Button/Button.tsx:13-18`
  - `packages/ng/button/button.directive.ts:79-81`
  - `packages/react/src/Typography/Typography.tsx:111-119`
  - `packages/ng/typography/typography.directive.ts:40`
  - `tools/parity/api.ts:184-196`
- **修法**：無法以 input 實作。diff 只能透過負責人核可的例外消失：在 `api.ts` 加一條 `component` 略過規則，範圍限於 Angular host 就是多型根元素的元件（並在架構 skill 加上第四項例外）；或每個元件各一列 deviation。
- **要改的檔案**：
  - `tools/parity/api.ts`
  - `.claude/skills/architecting-angular-components/SKILL.md`
  - `DEVIATIONS.md`
- **對使用端的影響**：無。
- **驗證方式**：為該例外寫 harness unit test；重跑 button 與 typography 的 parity。
- **共用根因**：`input.component` 出現在 5 個元件；`tools/parity/api.ts` 的 `SKIP_PROP_NAMES`。
- **驗證者的意見**：已確認。`api.ts:495-510` 是刻意修改成讓多型 prop 的 `component` 可見的，所以加略過規則等於推翻一個刻意做出的 harness 決定；問負責人時要講明這一點。

**待決問題**

- 問題：React 的 `component` prop（覆寫根元素 tag）沒有 Angular input：使用 attribute selector 時，host tag 由使用端決定。它在 5 個元件顯示為 `input.component` missing。要怎麼記錄？請注意：`tools/parity/api.ts:495-510` 先前是刻意改成讓多型 prop 的 `component` 可見，加入略過規則會推翻那個決定。
- 選項：
  1. harness 例外加 allowlist。後果：`api.ts` 只對 Angular host 就是多型根元素的元件（button、typography 等）略過 `component`；一條規則，並記為第四項例外；floating-button 仍然看得到。
  2. 全面略過 `component`。後果：規則最簡單，但會蓋掉真正的落差，例如 floating-button 的內層 button 無法變成連結。
  3. 每個元件一列 deviation。後果：不改 harness；每一列 `api | input` 都會蓋掉該元件其他所有 input diff（對 button 而言還包含 `tooltipText`）。
- 建議：harness 例外加 allowlist。它與 prefix / suffix、ref 屬於同一類平台例外，而且不會遮蔽不相關的 input。

### floating-button-1 內層 button 寫死，React 的 `component` 沒有對應

- **涵蓋的 diff**：1 筆（floating-button 1），kind `input`，story：`__api__`。
  - `__api__ input.component react=present angular=missing`
- **根因**：`FloatingButtonProps` 繼承 `ButtonProps`，並把其餘 props 展開到內層的 `<Button>`，所以 React 可以用 `component="a"` 搭配 href。MznFloatingButton 的 template 在 host div 裡寫死 `<button mznButton>`，只轉傳 disabled、disabledTooltip、icon、iconType、loading。
- **證據**：
  - `packages/react/src/FloatingButton/FloatingButton.tsx:8-12`
  - `packages/react/src/FloatingButton/FloatingButton.tsx:45-55`
  - `packages/ng/floating-button/floating-button.component.ts:41-53`
- **修法**：依負責人的選擇：新增 `component = input<'button' | 'a'>('button')`，template 的內層元素在 `<button mznButton>` 與 `<a mznButton>` 之間切換，並把 host 上靜態的 href / target / rel 轉傳給它；或從 React 與 Vue 的 FloatingButtonProps 中 Omit 掉 `component`；或記錄 deviation。
- **要改的檔案**：
  - `packages/ng/floating-button/floating-button.component.ts`
  - `packages/ng/floating-button/floating-button.component.spec.ts`
- **對使用端的影響**：加 `component` input：新增一個選用 input，既有用法不變。改 React / Vue 型別：在那兩邊對 FloatingButton 傳 `component` 會無法通過型別檢查。記 deviation：無。
- **驗證方式**：重跑 floating-button 的 parity。
- **共用根因**：`input.component` 出現在 5 個元件。
- **驗證者的意見**：根因已確認，但原分析對修法的定位有誤：內層的 `<button mznButton>` 位於 MznFloatingButton 自己的 template 裡，所以字面上叫 `component`（'button' | 'a'）的 input 是做得出來的，Vue 就是這樣做（`floating-button.vue:40,78`）。React 的 FloatingButtonProps 繼承的是 `ButtonProps<'button'>`，所以 `href` 在那裡甚至沒有型別。

**待決問題**

- 問題：React 的 FloatingButton 繼承 Button 的 `component` prop（Vue 也鏡像了），儘管它的型別根本不能接受 `href`。Angular 把內層 `<button>` 寫死。Angular 要加上同樣的 `component` input，還是連結樣式的 floating button 根本不在預期用途內？
- 選項：
  1. 為 Angular 加上 `component`（'button' | 'a'）。後果：用 React 自己的 prop 名稱修掉 diff，不需 deviation；內層元素變成 `<a mznButton>`，host 上靜態的 href / target / rel 會轉傳給它。無法支援 component constructor。
  2. 從 React 與 Vue 的 FloatingButtonProps Omit 掉 `component`。後果：從源頭消除 diff；React 與 Vue 的型別改變，只有在「連結式 floating button 不是支援的用法」時才正確。
  3. 記錄 deviation。後果：`floating-button | api | input` 這一列也會蓋掉未來所有的 input diff；Angular 維持只能是 button。
- 建議：加上 `component` input。它就是 React 的 prop，Vue 已經有了，而且不需要 deviation。

### button-3 Angular 專屬的 `tooltipText` 取代 React 的 children-as-tooltip

- **涵蓋的 diff**：1 筆（button 1），kind `input`，story：`__api__`。
  - `__api__ input.tooltipText react=missing angular=present`
- **根因**：在 icon-only 模式下，React 自行渲染 `icon` prop，並把 `children` 當成 tooltip 的標題。MznButton 是沒有 template 的 directive：使用端把 `<i mznIcon>` 當成內容投影進來，內容因此不能兼作 tooltip 文字，於是另外加了 `tooltipText` input。
- **證據**：
  - `packages/ng/button/button.directive.ts:161`
  - `packages/ng/button/button.directive.ts:192-197`
  - `packages/react/src/Button/Button.tsx:89-90`
  - `packages/react/src/Button/Button.tsx:208-215`
  - `packages/react/src/Button/typings.ts:42-47`
- **修法**：依負責人的選擇：在核可的 deviation 下保留 `tooltipText`；或把 MznButton 改成一個會渲染 `icon`、並以投影內容作為 icon-only tooltip 的 component，同時移除 `tooltipText`。
- **要改的檔案**：
  - `packages/ng/button/button.directive.ts`
  - `DEVIATIONS.md`
- **對使用端的影響**：記 deviation 沒有影響。改寫成 component 會改變每一個 icon button：使用端不再投影 `<i mznIcon>`，並把 `tooltipText` 換成內容。
- **驗證方式**：重跑 button 的 parity。
- **共用根因**：無。
- **驗證者的意見**：已確認。effort S 只涵蓋 deviation 選項；鏡像 React 是 L。這個 directive 本來就以命令式方式建立 DOM（spinner、tooltip），所以由它自己渲染 `icon` 是設計成本，不是做不到；提問時不應把它說成不可能。

**待決問題**

- 問題：MznButton 使用 Angular 專屬的 `tooltipText` input，因為它目前是沒有 template 的 directive，不像 React 那樣自行渲染 `icon` 並把內容當成 tooltip 文字。讓它自行渲染 `icon` 並非做不到，而是有設計與遷移成本。要保留為 deviation，還是把 MznButton 改寫成 component？
- 選項：
  1. 保留 `tooltipText`，記錄 deviation。後果：使用端不用改；`button | api | input` 這一列會蓋掉 button 其他所有 input diff，除非 harness 有更窄的規則。
  2. 把 MznButton 改寫成鏡像 React 的 component。後果：`icon` 由 button 渲染，內容變成 tooltip；所有使用 icon button 的 Angular 畫面都要做 breaking 遷移，工作量超過一天（effort L）。
- 建議：保留 `tooltipText` 並記錄為 deviation。改寫會為了一筆 API diff 破壞使用率最高的元件。

### button-group-1 `role` 是 React 真實存在、但 extractor 看不到的 prop

- **涵蓋的 diff**：1 筆（button-group 1），kind `input`，story：`__api__`。
  - `__api__ input.role react=missing angular=present`
- **根因**：React 的 ButtonGroup 從 native div props 解構出 `role = 'group'`，並用它決定 aria-orientation；但這個 prop 來自 HTML passthrough interface，`api.ts` 把它解析為空。Angular 宣告 `role = input('group')` 來渲染相同的預設值並計算 aria-orientation，所以被視為多出的 input。
- **證據**：
  - `packages/react/src/Button/ButtonGroup.tsx:73`
  - `packages/react/src/Button/ButtonGroup.tsx:83-92`
  - `packages/ng/button/button-group.component.ts:103-108`
  - `tools/parity/api.ts:213-229`
  - `packages/ng/checkbox/checkbox-group.component.ts:147-155`
- **修法**：拿掉 `role` input。在 constructor 中，host 沒有 role 時設定 `role="group"`（做法同 MznCheckboxGroup）；aria-orientation 改由讀取 host 目前 role 屬性的 host binding 計算，這樣靜態的 `role="toolbar"` 與 `[attr.role]` 都能運作。更新綁定 `[role]` 的 spec。
- **要改的檔案**：
  - `packages/ng/button/button-group.component.ts`
  - `packages/ng/button/button-group.component.spec.ts`
- **對使用端的影響**：`[role]="expr"` 這類 property binding 會編譯失敗，必須改成 `[attr.role]="expr"`；靜態的 `role="..."` 繼續可用，渲染出的 DOM 不變。
- **驗證方式**：unit spec：預設 role=group、靜態 `role="toolbar"`、會變動的 `[attr.role]` 都能渲染正確的 aria-orientation；重跑 button-group 的 parity。
- **共用根因**：無。
- **驗證者的意見**：diff 與程式碼已確認。原分析的 category 等於替一筆 Angular 程式碼就能消除的 diff 開脫：它是多出的 input，不是 harness 的假象。原本宣稱會失去動態 role，其實可以用讀取 host role 屬性的 host binding 避免。`button-group.component.spec.ts:22` 綁定了 `[role]`，必須修改。

**待決問題**

- 問題：MznButtonGroup 宣告了 `role` input（預設 'group'）；React 把 `role` 當作 native div 屬性，API extractor 不計入。要移除該 input 改讀 host 屬性，還是記錄下來？
- 選項：
  1. 讀取 host 屬性，拿掉 input。後果：不靠 deviation 修掉 diff，做法同 MznCheckboxGroup；`[role]` property binding 必須改成 `[attr.role]`。
  2. 保留 input，加 deviation 列。後果：與 clear-actions 及 input 的 `aria-*` 列是同樣的先例；`button-group | api | input` 這一列會蓋掉未來的 input diff。
- 建議：讀取 host 屬性。它用程式碼消除 diff，而且靜態寫法與 `[attr.role]` 都繼續可用。

### icon-1 `clickable` 代替 React 的 handler 偵測

- **涵蓋的 diff**：1 筆（icon 1），kind `input`，story：`__api__`。
  - `__api__ input.clickable react=missing angular=present`
- **根因**：React 的 Icon 在有 `onClick` 或 `onMouseOver` prop 時設定 `--mzn-icon-cursor: pointer`。Angular 元件無法偵測使用端是否在它的 host 上綁了 `(click)`，所以 MznIcon 暴露 `clickable` input 來設定同一個變數。
- **證據**：
  - `packages/react/src/Icon/Icon.tsx:73-78`
  - `packages/ng/icon/icon.component.ts:77`
  - `packages/ng/icon/icon.component.ts:108`
- **修法**：Angular 沒有不靠 input 的等價做法。為 `clickable` 記一列負責人核可的 `icon | **api** | input` deviation，或移除該 input、由使用端自行設定 CSS 變數。
- **要改的檔案**：`DEVIATIONS.md`
- **對使用端的影響**：加 deviation 列沒有影響；移除 input 會讓所有 `[clickable]` 綁定失效。
- **驗證方式**：重跑 icon 的 parity。
- **共用根因**：無。
- **驗證者的意見**：已確認。另外檢查過一個替代方案：名為 `click` 的 EventEmitter output 有 `.observed` 可以偵測是否綁了 handler，但 React 的 onClick 是 native passthrough，這樣做會新增一筆多出的 `output.click` diff。沒有不靠 input 的等價做法。

**待決問題**

- 問題：MznIcon 有 Angular 專屬的 `clickable` input，因為 Angular 無法像 React 的 Icon 那樣偵測是否綁了 click handler 來顯示 pointer 游標。要記為 deviation 嗎？
- 選項：
  1. 加 deviation 列。後果：diff 被抑制；`icon | api | input` 也會蓋掉 icon 未來的 input diff。
  2. 移除 `clickable`。後果：不需要 deviation；使用端以 style 設定 `--mzn-icon-cursor: pointer`，既有的 `[clickable]` 綁定失效。
- 建議：加 deviation 列。這個 input 是 Angular 做不到的偵測之下，最小且誠實的替代品。

### scrollbar-1 一個段落的文字寬度差 0.01px，可能是 text node 切分（未確認）

- **涵蓋的 diff**：1 筆（scrollbar 1），kind `style`，story：Horizontal Scroll。
  - `Horizontal Scroll //div[0]/div[0]/div[0]/p[6]#width react=1974.81px angular=1974.8px`
- **根因**：尚未證實。十個 nowrap 段落在兩邊的文字、class、字型都相同，其中九個寬度完全一致；只有「7.」那一行差一個 layout unit。React 的 JSX `{i + 1}. This is...` 產生兩個 text node，Angular 的 interpolation 只有一個，這可能改變「7」與「.」之間的字形配對 shaping。
- **證據**：
  - `packages/react/src/Scrollbar/Scrollbar.stories.tsx:38-43`
  - `packages/ng/scrollbar/scrollbar.stories.ts:105-115`
  - `tools/parity/.out/scrollbar/horizontal-scroll.react.json`
  - `tools/parity/.out/scrollbar/horizontal-scroll.ng.json`
- **修法**：先量測。若證實是 text node 切分，讓 Angular story 把數字輸出成獨立的 text node（`<ng-container>{{ i }}</ng-container>. This is ...`）。否則唯一的辦法是在 `compare.ts` 加上 sub-pixel 容差，這需要負責人核可。
- **要改的檔案**：`packages/ng/scrollbar/scrollbar.stories.ts`
- **對使用端的影響**：無。
- **驗證方式**：真實瀏覽器：在兩套 Storybook 讀取第 7 個段落的 `childNodes.length` 與 `getBoundingClientRect().width`，再用 devtools 合併或拆開 text node 後重新量測；重跑 scrollbar 的 parity。
- **共用根因**：無。
- **驗證者的意見**：需要瀏覽器，而驗證任務是唯讀的，不能開。已檢查的資料：只有 `p[6]` 不同，差距剛好一個 layout unit（1974.8125 對 1974.796875，即 1/64px）；`normalize.ts:243-263` 會合併相鄰的 text node，所以 React 的兩個 JSX text node 在 tree 裡看不出來。這與 text node 切分的假設相符，但不是證明。
- **注意**：本 cluster 標為不需決定，但若量測結果否定 text node 假設，就會變成「是否在 `compare.ts` 加 sub-pixel 容差」的待決問題，屆時要停下來問負責人。

### scrollbar-2 Angular story 用 `<span>`，React 的 body-highlight Typography 渲染為 `<p>`

- **涵蓋的 diff**：1 筆（scrollbar 1），kind `tag`，story：Nested Scrollable。
  - `Nested Scrollable //div[0]/div[0]/div[0]/div[2]/div[0]/div[0]/div[0]/p[0] react=p angular=span`
- **根因**：React 的 Typography 把所有 `body*` variant 對應到 `<p>`，所以巢狀的標題 `variant="body-highlight"` 是段落。Angular story 寫成 `<span mznTypography variant="body-highlight">`。
- **證據**：
  - `packages/react/src/Scrollbar/Scrollbar.stories.tsx:125-130`
  - `packages/react/src/Typography/Typography.tsx:30-32`
  - `packages/ng/scrollbar/scrollbar.stories.ts:149-154`
- **修法**：把 Angular story 的該元素改成 `<p mznTypography variant="body-highlight" ...>`。
- **要改的檔案**：`packages/ng/scrollbar/scrollbar.stories.ts`
- **對使用端的影響**：無。
- **驗證方式**：重跑 scrollbar 的 parity。
- **共用根因**：無。
- **驗證者的意見**：無。

## 未涵蓋的 diff

無。

- unaccounted：無。
- accounting 落差：無。17 個元件的實際筆數與已歸因筆數全部相同（group 32/32、selection-card 26/26、tag 21/21、base-card 4/4、quick-action-card 2/2、checkbox 5/5、radio 3/3、toggle 2/2、button 4/4、button-group 1/1、clear-actions 2/2、typography 1/1、spinner-button 1/1、icon 1/1、floating-button 1/1、action-button 1/1、scrollbar 2/2）。
- 驗證者重新點算：17 個 `diffs.json` 共 109 筆，25 個 cluster 逐元件加總也是 109，沒有重複計算，沒有遺漏的 cluster。

## 報告看不到的差異

### observations

1. CheckboxGroup 的 API 從未被比對：報告資料夾叫 `group`，而 `locateReactFile('Group')` 找不到 `Group.tsx` 或 `GroupProps`（`tools/parity/api.ts:88-121`），所以沒有 `__api__` 區段。依讀程式碼的結果，MznCheckboxGroup 沒有 `options`、`defaultValue`、`value` input，emit 的是 `valueChange` 而不是 `change`，還有一個 Angular 專屬的 `size`。`DEVIATIONS.md` 第 39 行名為 `checkbox-group` 的列對不到任何報告資料夾。
2. MznCheckboxGroup 的 default 模式 level checkbox（`checkbox-group.component.ts:113-123`）沒有 `detached`：依讀程式碼的結果，它的 checked 狀態來自 `group.value().includes('')`，所以全選時永遠不會顯示 checked；點擊時會先呼叫 `group.toggle('')` 再進 level handler，多發一次含 `''` 的 valueChange。沒有實際執行；由 group-2 的修法涵蓋。
3. Angular 沒有 SelectionCardGroup 元件（React：`packages/react/src/SelectionCard/SelectionCardGroup.tsx`，帶 `selections`）。Angular story 手寫 `<div class="mzn-selection-card-group">`，harness 對該 title 只比對 SelectionCard 的 API。
4. MznSelectionCard 在每次 input 取得焦點時都加上 `--focused`，包含滑鼠；React 只透過 `:has(input:focus-visible)` 顯示 focus ring。沒有任何 story 會讓卡片聚焦，所以 harness 看不到。
5. MznTagGroup 的 `transition` input 從未被讀取（`tag-group.component.ts:43-45`）：`transition="fade"` 在 Angular 沒有任何作用，而且 group 不像 React 會驗證它的 children。
6. MznButton 的 `icon` input 從未被讀取（`button.directive.ts:146`）：使用端必須自己投影 `<i mznIcon>`。它的 icon-only tooltip 是手刻的，附加到 `document.body`，只在 mouseenter / mouseleave 顯示（沒有 focus、沒有 aria-describedby、在 aria-expanded 的彈出層開啟時也不會隱藏），與 React 以 portal 渲染的 Tooltip 不同。
7. MznFloatingButton 在 icon-only 模式不渲染內容，也不轉傳 `tooltipText`，所以在 React 顯示 children 的地方它沒有 tooltip；它的 JSDoc 範例用的是 `mzn-floating-button`，與 selector `[mznFloatingButton]` 不符。
8. `checkbox | api | input` 的 deviation 列抑制了 checkbox 所有的 input diff。被蓋住的有：React 的 `defaultChecked` 與 `inputProps` 沒有 Angular input；Angular 多了 `error`（元件內從未讀取）、`hint`、`detached` 三個 input。`clear-actions | api | input` 列以同樣方式遮蔽未來的 input diff。
9. 綁在 mznCheckbox 或 mznRadio host 上的 `(change)` 也會收到其內部 editable 文字輸入框的 native change，因為兩種事件都冒泡到 host；React 的 onChange 只看得到 checkbox / radio 的 input。
10. Toggle Playground：根節點不一致（div 對 `#roots`）讓比對停止，該 story 根以下的內容目前完全沒有被比對。
11. MznInputSpinnerButton 的 host 是一個 `display: contents` 元素，包著真正的 `<button>`（React 的根就是 button）；harness 把 host 提出來（報告註記 MznInputSpinnerButton x6），所以這個結構差異不產生 diff。
12. quick-action-card、base-card：React 在那裡也有 `component` prop，卻沒有產生 `input.component` diff，表示 extractor 沒有為 card 的 props 型別解析出它；多型 prop 的 API 涵蓋率在各元件之間不一致。

### 驗證者的 notes

1. 重新點算：17 個 `diffs.json` 共 109 筆（group 32、selection-card 26、tag 21、checkbox 5、base-card 4、button 4、radio 3，其餘如摘要所列）。25 個 cluster 逐元件加總為 109，沒有重複計算，所以沒有遺漏的 cluster。
2. clear-actions-1 與 checkbox-2 是同一個政策問題（React callback 等同 native DOM event），應該一起問。skill 已經定了名稱（`onChange` 對應 `change`，`.claude/skills/architecting-angular-components/SKILL.md:126-135`），`packages/ng/picker/formatted-input.component.ts:100` 也已經為此擋下 native change；click 沒有對應的既有做法。
3. 這兩個 cluster 原本都漏了一個選項：宣告但永不 emit 的 output。Angular 會由 native event 觸發 handler 一次，harness 不需規則也不需 deviation 列就通過，執行期沒有任何變化。代價是這個 output 只以宣告的形式存在。它已寫入更正後的待決問題，但不是建議選項。
4. 許多待決問題都帶有「這一列會蓋掉該元件其他所有 input / output diff」的後果，因為 `tools/parity/deviations.ts:72-88` 只比對 (component, story, kind)。若 deviation 的 key 也包含 prop 名稱，checkbox-3、button-3、icon-1、floating-button-1 與 radio 的這項代價就會消失。這是 harness 的變更，所以是要另外問負責人的一個問題。
5. 檢查 observations 時確認的隱藏落差：`group` 報告沒有 `__api__` 區段，所以 CheckboxGroup 的 API 從未被比對（MznCheckboxGroup 沒有 options / defaultValue / value input、emit valueChange、多一個 size）；`DEVIATIONS.md:39` 名為 `checkbox-group` 的列對不到任何報告資料夾；toggle Playground 根以下沒有被比對。
6. group-2（讀程式碼的結論）：default 模式的 level checkbox 會 inject group，所以它的 checked 狀態來自 `group.value().includes('')`，點擊時先呼叫 `group.toggle('')`。這是超出那一筆 name diff 的功能性 bug；沒有實際執行。
7. 沒有執行任何東西（沒有 Storybook、parity、測試或 typecheck）。scrollbar-1 的根因與 tag-1 的 wrapper 提案（MznTag 在 group 內渲染 React 的 span）都需要先在真實瀏覽器檢查，才能當成定案寫進計畫。
