# overlay 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族包含 5 個元件，共 112 筆 diff：modal 33、drawer 22、backdrop 4、transition 40、popper 13。分成 15 個 cluster，每筆 diff 都恰好歸在一個 cluster。

各 category 的筆數：

| category           | 筆數 | cluster                                                                 |
| ------------------ | ---- | ----------------------------------------------------------------------- |
| story-mismatch     | 39   | transition-2（36）、transition-3（1）、transition-4（1）、popper-4（1） |
| ng-missing-feature | 33   | modal-1（28）、modal-2（3）、transition-1（2）                          |
| ng-api-rename      | 16   | drawer-2（12）、popper-1（4）                                           |
| ng-bug             | 14   | drawer-1（10）、backdrop-1（2）、popper-3（2）                          |
| ng-extra-api       | 10   | modal-3（1）、modal-4（3）、popper-2（6）                               |

15 個 cluster 中有 11 個需要使用者決定，4 個不需要（drawer-1、transition-2、transition-3、popper-4）。沒有 verdict 為 refuted / unverified 或 confidence 為 low 的 cluster；有 5 個 cluster 的 verdict 是 corrected（modal-3、modal-4、backdrop-1、popper-2、popper-3），原分析的部分內容已被驗證者更正，更正內容寫在各節的「驗證者的意見」。

## 總表

| ID           | 元件                    | 標題                                                                                                   | 筆數 | category           | breaking | 需要決定 | effort | 信心   | verdict   |
| ------------ | ----------------------- | ------------------------------------------------------------------------------------------------------ | ---- | ------------------ | -------- | -------- | ------ | ------ | --------- |
| modal-1      | modal                   | MznModal 沒有 React 的 flat header/footer props，改用 projection 的 mznModalHeader / mznModalFooter    | 28   | ng-missing-feature | 否       | 是       | L      | high   | confirmed |
| modal-2      | modal                   | MznModal 自己沒有 extendedSplit 版面                                                                   | 3    | ng-missing-feature | 否       | 是       | M      | high   | confirmed |
| modal-3      | modal                   | Angular 專屬的 `dialogStyle` input 取代 React 的原生 `style`                                           | 1    | ng-extra-api       | 否       | 是       | S      | medium | corrected |
| modal-4      | modal、drawer、backdrop | deprecated 的 `closed` output 與 React 命名的 `close` 並存                                             | 3    | ng-extra-api       | 否       | 是       | S      | high   | corrected |
| drawer-1     | drawer、backdrop        | Drawer 的 overlay class 與 role 放在原地的 mznBackdrop host，而不是 backdrop root                      | 10   | ng-bug             | 否       | 否       | S      | high   | confirmed |
| drawer-2     | drawer                  | React 名稱中間帶 `On` 的 callback，在 Angular 是去掉 `On` 的 output                                    | 12   | ng-api-rename      | 否       | 是       | S      | high   | confirmed |
| backdrop-1   | backdrop                | 關閉的獨立 Backdrop：React 保留隱藏的 root，Angular 全部 unmount                                       | 2    | ng-bug             | 是       | 是       | L      | high   | corrected |
| transition-1 | transition              | Transition directive 從不 unmount：`keepMount` 無作用、`lazyMount` 不存在                              | 2    | ng-missing-feature | 是       | 是       | L      | medium | confirmed |
| transition-2 | transition              | Angular 的 Slide 與 Translate story 寫法與 React 不同                                                  | 36   | story-mismatch     | 否       | 否       | S      | high   | confirmed |
| transition-3 | transition              | Rotate story 把 mznRotate 放在多出來的 span 上，而不是 icon 上                                         | 1    | story-mismatch     | 否       | 否       | S      | medium | confirmed |
| transition-4 | transition              | Angular 獨有的 Collapse story                                                                          | 1    | story-mismatch     | 否       | 是       | M      | high   | confirmed |
| popper-1     | popper                  | 兩個 Popper API 名稱與 React 不同：`arrowOptions` 對 `arrow`、`positionUpdated` 對 `onPlacementChange` | 4    | ng-api-rename      | 否       | 是       | S      | high   | confirmed |
| popper-2     | popper                  | React 的 `options` bundle 在 Angular 是五個自創的 flat input                                           | 6    | ng-extra-api       | 否       | 是       | L      | high   | corrected |
| popper-3     | popper                  | 關閉且不 portal 的 MznPopper 留下隱藏的 host 與內容；React 什麼都不 render                             | 2    | ng-bug             | 否       | 是       | M      | medium | corrected |
| popper-4     | popper                  | With Middleware story 把提示文字 render 成 Typography span 而不是 div                                  | 1    | story-mismatch     | 否       | 否       | S      | high   | confirmed |

## 各 cluster 詳述

### modal-1 MznModal 沒有 React 的 flat header/footer props，改用 projection 的 mznModalHeader / mznModalFooter

**涵蓋的 diff**

- 筆數：28（modal 28），kind：input、output
- stories：`__api__`
- 範例路徑：
  - `__api__ input.title react=present angular=missing`
  - `__api__ input.confirmText react=present angular=missing`
  - `__api__ output.confirm react=present angular=missing`

**根因**

React `ModalProps` 把 ModalHeader 與 ModalFooter 的 props 併入 Modal，並由 Modal 自己 render 兩者（Modal.tsx:27-39, 201-208, 381-409, 441-452）。MznModal 只 project `[mznModalHeader]` / `[mznModalFooter]` 子元素（modal.component.ts:141-147）。26 個 input 與 cancel/confirm 只存在於子元件上，其中一部分名稱不同（modal-header.component.ts:100-115、modal-footer.component.ts:144-200：`cancelled`、`confirmed`、`confirmButtonVariant`）。

**證據**

- packages/react/src/Modal/Modal.tsx:27-39
- packages/react/src/Modal/Modal.tsx:381-409
- packages/ng/modal/modal.component.ts:141-147
- packages/ng/modal/modal-footer.component.ts:144-200
- packages/ng/modal/modal-header.component.ts:100-115

**修法**

在 MznModal 加上 6 個 header input、20 個 footer input，以及 `cancel` / `confirm` output；當 showModalHeader / showModalFooter 為真且沒有 project 任何內容時，MznModal 依這些 input render MznModalHeader / MznModalFooter。替 MznModalFooter 補上缺少的 `*ButtonProps` bundle。四個 `xxxOnYyy` callback（auxiliaryContentOnChange、auxiliaryContentOnClick、passwordCheckedOnChange、passwordOnClick）依 drawer-2 的決定處理。

**要改的檔案**

- packages/ng/modal/modal.component.ts
- packages/ng/modal/modal-footer.component.ts
- packages/ng/modal/modal.component.spec.ts
- packages/ng/modal/modal.stories.ts
- packages/ng/modal/modal.mdx

**對使用端的影響**

採建議選項時：既有 template 不受影響（projection 繼續可用）；MznModal 多出與 React 同名的選填 input/output。

**驗證方式**

重跑 modal 的 parity（`__api__` 少 28 筆）。單元測試：flat input 會 render header/footer、有 project header/footer 時仍以 project 的為準、cancel/confirm 會 emit。在兩邊 Storybook 打開一個 modal story，手動比對 dialog DOM，因為 harness 截取時每個 modal story 都是關閉的。

**共用根因**：無。

**驗證者的意見**

重新計數為 26 個 input + cancel/confirm = 28；引用的行號成立。選項 C 的描述有誤：DEVIATIONS 的列只比對 component + story + kind，所以兩列（input、output）會隱藏 modal 所有的 API diff，不只是這 28 個名稱。新增的 flat `cancelText` / `confirmText` 不應有預設值，與 React 相同（MznModalFooter 目前預設為 '取消' / '確認'）。

**待決問題**

問題：React Modal 直接接收 title、supportingText、confirmText、cancelText、onConfirm、onCancel 以及另外 22 個 header/footer props，並自己 render header 與 footer。Angular MznModal 完全沒有這些：使用者要 project `<div mznModalHeader>` 與 `<div mznModalFooter>`。這 28 筆 API diff 要怎麼收？

選項與後果：

- A. 在 MznModal 加上 flat input/output，保留 projection。後果：純新增、不 breaking。沒有 project 時 MznModal 依 flat input render header/footer。建立 modal 的兩種寫法並存，兩種都要測試。工作量約一天以上。
- B. 加上 flat input，並移除 header/footer projection。後果：與 React 形狀完全一致，只有一種寫法。Breaking：所有 project mznModalHeader / mznModalFooter 的既有 template（包含 MznCropperModal 與所有 modal story）都要重寫。
- C. 維持 composition，記錄 deviation 列。後果：不改程式。28 個 API 名稱在 DEVIATIONS.md 中被抑制而不是被修正；Angular 在結構上仍與 React 不同。（驗證者更正：實際上兩列會隱藏 modal 全部的 API diff，見上。）

建議：A。它 prop-for-prop 鏡像 React，又不破壞現有使用者；ng 仍是 1.0.0-rc，之後若想退役 projection 仍可進行。

### modal-2 MznModal 自己沒有 extendedSplit 版面

**涵蓋的 diff**

- 筆數：3（modal 3），kind：input
- stories：`__api__`
- 範例路徑：
  - `__api__ input.extendedSplitLeftSideContent react=present angular=missing`
  - `__api__ input.extendedSplitRightSideContent react=present angular=missing`
  - `__api__ input.extendedSplitSidebarPosition react=present angular=missing`

**根因**

React Modal 依 `extendedSplitLeftSideContent` / `extendedSplitRightSideContent`（ReactNode）與 `extendedSplitSidebarPosition` render extendedSplit 版面（Modal.tsx:76-105, 453-474）。MznModal 沒有 extendedSplit 分支，template 只 project 內容（modal.component.ts:141-147）。Angular story 是手寫 `mzn-modal__body-container__extended-split*` class 與 `--sidebar-left` modifier（modal.stories.ts:764-800, 810-815）。

**證據**

- packages/react/src/Modal/Modal.tsx:76-105
- packages/react/src/Modal/Modal.tsx:453-474
- packages/ng/modal/modal.component.ts:141-147
- packages/ng/modal/modal.stories.ts:764-800
- packages/ng/modal/modal.stories.ts:810-815

**修法**

modalType 為 `extendedSplit` 時，由 MznModal 內部 render split container：加上 `extendedSplitSidebarPosition`，兩側內容的接收方式依決定（與 React 同名的 TemplateRef input，或 projection slot），並像 React 一樣把 footer 放在左欄。把 ExtendedSplit story 改寫成使用這個功能。

**要改的檔案**

- packages/ng/modal/modal.component.ts
- packages/ng/modal/modal.component.spec.ts
- packages/ng/modal/modal.stories.ts

**對使用端的影響**

純新增。只要保留預設 projection，手寫 split class 的 template 繼續可用。

**驗證方式**

重跑 modal 的 parity（`__api__` 少 3 筆）。單元測試涵蓋兩種 sidebar 位置，以及 footer 落在左欄。在兩邊 Storybook 打開 Extended Split story，手動比對 dialog DOM。

**共用根因**：無。

**驗證者的意見**

story 與元件的行號成立；MznEmpty.pictogram 與 MznDropdownItem.headerContent 確實是 TemplateRef input。選項 B 所說的「只為這兩個名稱加 deviation 列」目前做不到：一列 (modal, api, input) 會隱藏 modal 全部的 input diff。

**待決問題**

問題：`extendedSplitLeftSideContent` 與 `extendedSplitRightSideContent` 是 React Modal 上的 ReactNode props。架構規範說 ReactNode 改用 content projection，但 projection slot 沒有 input，所以 API diff 會留著。Angular 要怎麼接收這兩側內容？

選項與後果：

- A. 使用與 React 同名的 TemplateRef input。後果：0 diff，不需要 deviation 列。使用者傳入 `<ng-template #left>` 的參照。與 MznEmpty.pictogram、MznDropdownItem.headerContent 是同一種做法。
- B. 具名 projection slot 加上 sidebarPosition input。後果：符合已明訂的 ReactNode 例外。修掉 1 筆，剩 2 筆，需要核可的 deviation 列或 harness 對這兩個名稱的 skip。（驗證者更正：只針對這兩個名稱的 deviation 列目前做不到，見上。）
- C. 維持手寫 class，三筆都記 deviation 列。後果：不改程式；使用者繼續用原始 class 名稱自己組版面。

建議：A。這是唯一不靠 deviation 就能到 0 diff 的選項，而且 packages/ng 已經有 TemplateRef input 的先例。

### modal-3 Angular 專屬的 `dialogStyle` input 取代 React 的原生 `style`

**涵蓋的 diff**

- 筆數：1（modal 1），kind：input
- stories：`__api__`
- 範例路徑：`__api__ input.dialogStyle react=missing angular=present`

**根因**

React 透過 `...rest` 把原生 `style` 套到 dialog 上（Modal.tsx:307, 428），harness 會略過 `style`（api.ts:184-196）。在 Angular，`[mznModal]` host 不是 dialog 節點（dialog 在被 portal 出去的 backdrop 裡面），所以 MznModal 提供一個 Angular 專屬的 `dialogStyle` input 綁到 dialog 上（modal.component.ts:136, 234）。MznCropperModal 會轉傳它（cropper-modal.component.ts:103, 193）。

**證據**

- tools/parity/deviations.ts:74-88
- tools/parity/compare.ts:909-912
- DEVIATIONS.md:8
- packages/ng/modal/modal.component.ts:136
- packages/ng/modal/modal.component.ts:234

**修法**

以 harness 目前的狀態，不要加 (modal, **api**, input) 列：它會隱藏 modal 所有的 input diff。依決定擇一：讓 deviations.ts 對 api 列比對成員名稱，然後記錄 `dialogStyle`；或把 MznModal、MznCropperModal 與 CropperModal service config 上的這個 input 改名為 `style`，讓 skip list 涵蓋它。

**要改的檔案**

- tools/parity/deviations.ts
- tools/parity/compare.ts
- DEVIATIONS.md
- packages/ng/modal/modal.component.ts
- packages/ng/cropper/cropper-modal.component.ts
- packages/ng/cropper/cropper-modal.service.ts

**對使用端的影響**

保留 `dialogStyle` 時沒有影響。若改名，每個 `[dialogStyle]` 綁定與 CropperModal 的 config key 都要改，而且寫在 mznModal host 上的 `style` / `[style]` 會被 input 接走，不再是替 host 加樣式。

**驗證方式**

重跑 modal 的 parity：input.dialogStyle 消失（被抑制或已改名）。若改名，要在瀏覽器量測設定 `style` 時 host div 仍是 0x0。

**共用根因**：無。

**驗證者的意見**

根因成立。原本建議的 deviation 列不安全：deviations.ts 以 component::story::kind 為 key（deviations.ts:74-88、compare.ts:909-912），所以一列 (modal, api, input) 會抑制 modal 全部 30 筆 input diff 以及未來每一筆，date-time-picker 與 media-preview-modal 現有的列已經是這種情況。

**待決問題**

問題：MznModal 有 Angular 專屬的 `dialogStyle` input，因為它的 host 元素不是 dialog 節點；React 使用者傳的是原生 `style`。DEVIATIONS.md 的一列沒辦法只隱藏這一個名稱：列是比對 component + story + kind，所以 (modal, api, input) 列會隱藏 modal 全部 30 筆 input diff 與未來任何一筆。這筆 diff 要怎麼收？

選項與後果：

- A. 保留 `dialogStyle`；先讓 deviations.ts 能對 api 列比對成員名稱，再加 deviation 列。後果：元件不用改。一項 harness 變更（需要使用者核可），同時會收窄現有兩列過寬的 deviation（date-time-picker fadeProps、media-preview-modal），這兩列目前隱藏了那些元件所有的 input diff。
- B. 保留 `dialogStyle`；以 harness 現狀加 deviation 列。後果：不改程式，但 modal 所有 input diff 會從報告消失，包含 modal-1 / modal-2 缺少的 29 個 input 與之後任何 regression。
- C. 把 input 改名為 `style`。後果：0 diff 且不需要列。MznModal、MznCropperModal 與 CropperModal service 上的 breaking rename。Angular 名為 `style` 的 input 會接走 host 上的 `[style]` 與靜態 `style`（需以編譯與瀏覽器確認）。
- D. 新增 `style`，把 `dialogStyle` 保留為 deprecated。後果：不 breaking；在移除 `dialogStyle` 或略過 deprecated 成員（modal-4）之前，diff 會留著。

建議：A。host 確實不是 dialog 節點，所以記錄 deviation 是誠實的做法，但前提是一列能指名單一成員；選項 B 會讓 harness 對整個元件失明。

### modal-4 deprecated 的 `closed` output 與 React 命名的 `close` 並存

**涵蓋的 diff**

- 筆數：3（modal 1、drawer 1、backdrop 1），kind：output
- stories：`__api__`
- 範例路徑：
  - `modal __api__ output.closed react=missing angular=present`
  - `drawer __api__ output.closed react=missing angular=present`
  - `backdrop __api__ output.closed react=missing angular=present`

**根因**

Commit 8ca599ec 新增了 React 命名的 `close`，並把 `closed` 保留為 deprecated 的雙胞胎（modal.component.ts:254-260、drawer.component.ts:544-550、backdrop.component.ts:147-153）。同樣的模式遍及整個 repo：18 個元件中約 36 筆 Angular-only API diff 是標了 @deprecated 的成員（calendar 7、notification-center 5、cascader 3、time-panel 3 等）。`closed` 在 7 個元件中是這種雙胞胎；Message 的 `closed` 是單純多出來的 API。

**證據**

- packages/ng/modal/modal.component.ts:254-260
- packages/ng/drawer/drawer.component.ts:544-550
- packages/ng/backdrop/backdrop.component.ts:147-153
- packages/react/src/Backdrop/Backdrop.tsx:37
- tools/parity/api.ts:744-749

**修法**

依決定擇一：刪除 `closed`，把內部綁定、story 與文件改成 `(close)`；或保留它，並讓 API diff 略過 JSDoc 帶 `@deprecated` 的 Angular 成員，移除時程排在 1.0.0 之前。

**要改的檔案**

- tools/parity/api.ts
- packages/ng/modal/modal.component.ts
- packages/ng/drawer/drawer.component.ts
- packages/ng/backdrop/backdrop.component.ts

**對使用端的影響**

保留 deprecated output 並略過時沒有影響。若移除，Backdrop、Modal、Drawer 與其他 overlay 元件上的每個 `(closed)` 綁定都要改成 `(close)`。

**驗證方式**

在 tools/parity 加 deprecated 規則的單元測試（deprecated 的 output 被略過，非 deprecated 的多餘成員仍被回報），然後重跑 modal、drawer、backdrop 的 parity。

**共用根因**

整個 repo 對 @deprecated Angular 雙胞胎的政策：在 tools/parity/api.ts 的 extractAngularApi 加一條 skip 規則，會消掉 18 個元件約 36 筆 diff；若改為移除成員，會動到 packages/ng 中 50 個 @deprecated input/output。

**驗證者的意見**

行號與 commit 8ca599ec 成立，但範圍寫錯。`closed` 是 7 個元件（不是 8 個）的 deprecated 雙胞胎：Message 的 `closed` 沒有標 deprecated，也沒有 `close`。skip 規則會隱藏 18 個元件約 36 筆 diff（packages/ng 有 50 個 @deprecated 成員），不只是 `closed`。

**待決問題**

問題：packages/ng 保留了約 50 個標 @deprecated 的 input/output，與它們的 React 命名替代品並存（`closed` 旁邊有 `close`、`dateChanged` 旁邊有 `change` 等）。其中約 36 個在 18 個元件中顯示為 Angular-only API diff，本家族佔 3 個（Modal、Drawer、Backdrop 的 `closed`）。ng 目前是 1.0.0-rc.32。deprecated 雙胞胎要怎麼處理？

選項與後果：

- A. 現在就移除 deprecated 成員。後果：約 36 筆 diff 真正修掉。對所有仍綁定舊名稱的使用端 template 是 breaking；約 28 個檔案中的內部綁定、story 與文件要改用新名稱。這會推翻 2026-12-03 選定的 deprecation 過渡期。
- B. 保留；API diff 略過 JSDoc 有 @deprecated 的 Angular 成員。後果：一條 harness 規則隱藏 18 個元件約 36 筆 diff，以及未來任何 deprecated alias。不會破壞任何東西。harness 不再提醒移除，所以移除需要一份 1.0.0 之前的獨立 checklist。Message 的 `closed` 不在涵蓋範圍（沒有標 deprecated）。
- C. 保留；加 deviation 列。後果：一列比對的是 component + kind，所以每一列會隱藏該元件所有 output（或 input）diff，不只是 deprecated 的那個名稱。不改 harness 就不可用。

建議：B，並附上一份標明日期、在 1.0.0 前完成的移除清單：這些雙胞胎是依使用者近期的決定而存在，本來就不是 parity 的目標。若不想加 harness 規則，A 是唯一真正的修法。

### drawer-1 Drawer 的 overlay class 與 role 放在原地的 mznBackdrop host，而不是 backdrop root

**涵蓋的 diff**

- 筆數：10（drawer 9、backdrop 1），kind：tag
- stories：drawer 的 Playground、With Bottom Action States、With Content Key Auto Fallback、With Control Bar Button Only、With Control Bar、With Custom Button Variants、With Filter Area On Custom Button、With Filter Bar Dropdown、With Modal While Drawer Open；backdrop 的 Drawer Modal Select Layering
- 範例路徑：
  - `drawer Playground / tag react=button angular=#roots`
  - `drawer With Modal While Drawer Open / tag react=button angular=#roots`
  - `backdrop Drawer Modal Select Layering / tag react=button angular=div`

**根因**

MznDrawer 把 `mzn-drawer__overlay` 與 `role="presentation"` 綁在 `div[mznBackdrop]` host 上（drawer.component.ts:132-139）。這個 host 留在 portal 之外的原地，而 MznBackdrop 無法把 class 轉給它的 `.mzn-backdrop` root（backdrop.component.ts:54-70）。React 把 `className={classes.overlay}` 傳給 Backdrop root，關閉時什麼都不 render（Drawer.tsx:488-493、Backdrop.tsx:111-121）。帶有 attribute 的 host 不算空的 scaffold（normalize.ts:274-281），所以 root 變成 `#roots`。

**證據**

- packages/ng/drawer/drawer.component.ts:132-139
- packages/ng/backdrop/backdrop.component.ts:54-70
- packages/react/src/Drawer/Drawer.tsx:488-501
- packages/react/src/Backdrop/Backdrop.tsx:111-121
- tools/parity/normalize.ts:274-281

**修法**

替 MznBackdrop 加一個 `className` input，併入 root 的 class。MznDrawer 傳 `[className]="overlayClass"`，並把 host 上的 `[class]` 與 `role` 拿掉（root 本來就有 role=presentation）。同樣的轉傳也套用到 MznModal 的 `backdropClassName`（modal.component.ts:119）與 MznSpin 的 `backdropProps().class`（spin.component.ts:76）。

**要改的檔案**

- packages/ng/backdrop/backdrop.component.ts
- packages/ng/backdrop/backdrop.component.spec.ts
- packages/ng/drawer/drawer.component.ts
- packages/ng/drawer/drawer.component.spec.ts
- packages/ng/modal/modal.component.ts
- packages/ng/spin/spin.component.ts

**對使用端的影響**

`mzn-drawer__overlay` 從原地的空 div 移到被 portal 的 backdrop root，與 React 相同（沒有 SCSS 規則以它為目標）。MznBackdrop 多一個 `className` input，API diff 會略過它。Modal 的 `backdropClassName` 與 Spin 的 backdrop class 會落在 backdrop root 而不是 host 上。

**驗證方式**

單元測試：backdrop root 帶有 className，host 沒有 class 也沒有 role。重跑 drawer 與 backdrop 的 parity。在兩邊 Storybook 打開 drawer，比對 backdrop root 的 class 清單，因為 harness 只看得到關閉的 drawer。

**共用根因**

packages/ng/backdrop/backdrop.component.ts（把 class 轉給 root；Modal 的 backdropClassName 與 Spin 的 backdropProps.class 也用到）。

**驗證者的意見**

9 個 drawer story 與 backdrop 的 layering story 的 snapshot 都顯示 drawer host 底下有 `div.mzn-drawer__overlay[role=presentation]`；沒有 SCSS 以這個 class 為目標。光是把 host 上的 class 與 role 拿掉就能清掉這 10 筆 diff；轉傳到 Modal backdropClassName 與 Spin 是另一個 bug 修正，交付時要另外列出。

### drawer-2 React 名稱中間帶 `On` 的 callback，在 Angular 是去掉 `On` 的 output

**涵蓋的 diff**

- 筆數：12（drawer 12），kind：input、output
- stories：`__api__`
- 範例路徑：
  - `__api__ input.bottomOnPrimaryActionClick react=present angular=missing`
  - `__api__ output.bottomPrimaryActionClick react=missing angular=present`
  - `__api__ input.filterAreaOnSelect react=present angular=missing`

**根因**

React Drawer 有六個名稱中間帶 `On` 的 callback：bottomOnGhostActionClick、bottomOnPrimaryActionClick、bottomOnSecondaryActionClick、filterAreaOnCustomButtonClick、filterAreaOnRadioChange、filterAreaOnSelect（Drawer.tsx:88-96, 178-182, 207-211）。api.ts 只會把以 `on` 開頭的名稱轉成 output（api.ts:744-752），所以它們被算成 input。Angular 把它們宣告為去掉 `On` 的 output（drawer.component.ts:532-559）。每一對產生一筆 missing input 與一筆 extra output。

**證據**

- packages/react/src/Drawer/Drawer.tsx:88-96
- packages/react/src/Drawer/Drawer.tsx:178-182
- packages/react/src/Drawer/Drawer.tsx:207-211
- packages/ng/drawer/drawer.component.ts:532-559
- tools/parity/api.ts:744-752

**修法**

依決定擇一：在 api.ts 把型別為 function 的 `xxxOnYyy` React prop 對應到 output `xxxYyy`（要檢查型別，讓 `disableOnNext`、`closeOnSelect` 這類 boolean 維持 input）；或把這六個 output 換成與 React 完全同名、型別為 function 的 input。

**要改的檔案**

- tools/parity/api.ts
- packages/ng/drawer/drawer.component.ts

**對使用端的影響**

採 harness 對應時沒有影響。採 callback input 時，每個 `(bottomPrimaryActionClick)` 形式的綁定都要改成 `[bottomOnPrimaryActionClick]="fn"`。

**驗證方式**

在 tools/parity 加單元測試：`bottomOnGhostActionClick?: VoidFunction` 變成 output bottomGhostActionClick，而 `disableOnNext?: boolean` 維持 input。重跑 drawer 的 parity（`__api__` 少 12 筆）。

**共用根因**

tools/parity/api.ts 的 extractBodyProps（ModalFooter、NotificationCenterDrawer、PageFooter、Card 有同樣的模式）。

**驗證者的意見**

名稱、api.ts 的對應與 6+6 的計數成立；同模式清單（ModalFooter 4、NotificationCenterDrawer 3、PageFooter 1、Card 1）正確。選項 C 照原文不可用：一列會隱藏 drawer 全部的 input 或 output diff。另外存在第四個選項：在 output 旁邊加上 React 命名的 function input。

**待決問題**

問題：React 有名稱中間帶 `On` 的 callback props（Drawer 6 個、ModalFooter 4 個、NotificationCenterDrawer 3 個、PageFooter 1 個、Card 1 個）。Angular 把它們提供為去掉 `On` 的 output，例如 `(bottomPrimaryActionClick)`。harness 只認得開頭的 `on`，所以每一對是一筆 missing input 加一筆 extra output。要動哪一邊？

選項與後果：

- A. harness 把型別為 function 的 `xxxOnYyy` 對應到 output `xxxYyy`。後果：Angular API 不變，保留慣用的 output。api.ts 多一條必須看 prop 型別的規則。Angular 仍然無法知道 handler 有沒有被綁定，所以 React 在沒傳 handler 時會隱藏的按鈕，Angular 仍會顯示（Drawer.tsx:403, 562）。
- B. Angular 改用與 React 完全同名、型別為 function 的 input。後果：完全鏡像，而且 Angular 可以照抄 React 的 handler 存在檢查。對每個既有綁定都是 breaking，而且 callback input 在 Angular 不是慣用寫法。
- C. 兩邊都不動，每個元件加 deviation 列。後果：不改程式；5 個元件都要加列，而且每新增一個這類 prop，命名問題就再出現一次。（驗證者更正：照原文不可用，見上。）
- 驗證者補充的第四個選項：在 output 旁邊加上 React 命名的 function input。資料中沒有列出這個選項的後果。

建議：A。它把既有規則（去掉 `on`、保留為 output）延伸到名稱中間的形式；handler 是否存在的落差之後另列一項處理。

### backdrop-1 關閉的獨立 Backdrop：React 保留隱藏的 root，Angular 全部 unmount

**涵蓋的 diff**

- 筆數：2（backdrop 2），kind：missing
- stories：Custom Container、Disable Portal
- 範例路徑：
  - `Custom Container //div[1]/div[1] missing react=div.mzn-backdrop.mzn-backdrop--absolute[aria-hidden=true] angular=none`
  - `Disable Portal //div[1]/div[1] missing react=div.mzn-backdrop.mzn-backdrop--absolute[aria-hidden=true] angular=none`

**根因**

React Backdrop 永遠 render 它的 root、main 與 content wrapper，關閉時以 `aria-hidden` 與 `pointer-events: none` 隱藏（Backdrop.tsx:106-151）；只有 ModalContainer 與 Drawer 在關閉且 exited 時回傳 null（useModalContainer.tsx:101-103、Drawer.tsx:488-490）。Angular 把這個 gate 放進了 MznBackdrop 內部（backdrop.component.ts:64，commit 68ad595e），所以關閉的獨立 backdrop 什麼都不 render。harness 只會在 portal container 內丟掉 React 的 dormant root（normalize.ts:430-447）。

**證據**

- packages/react/src/Backdrop/Backdrop.tsx:106-151
- packages/react/src/Modal/useModalContainer.tsx:101-103
- packages/react/src/Drawer/Drawer.tsx:488-490
- packages/ng/backdrop/backdrop.component.ts:64
- tools/parity/normalize.ts:430-447

**修法**

把 `open() || !exited()` 的 gate 從 MznBackdrop 移到 MznModal、MznDrawer 與兩個 MediaPreviewModal 元件，像 React 一樣由它們的 Scale/Slide onEntered/onExited 驅動。MznBackdrop 永遠 render root、main 與 content，只 gate fade 元素。相依於 transition directive 在 mount 時會跑一次 enter（transition-1）。

**要改的檔案**

- packages/ng/backdrop/backdrop.component.ts
- packages/ng/modal/modal.component.ts
- packages/ng/drawer/drawer.component.ts
- packages/ng/media-preview-modal/media-preview-modal.component.ts
- packages/ng/upload/media-preview-modal.component.ts
- packages/ng/backdrop/backdrop.component.spec.ts

**對使用端的影響**

採選項 A 時，關閉的獨立 `mznBackdrop` 會保留一個帶 aria-hidden、沒有 pointer events 的 root，而沒有自己加 `@if` 的 projected 內容在關閉時會顯示而且可以點擊，這與 React 相同，也與 68ad595e（2026-08-31）之前相同。原本依賴 MznBackdrop 幫忙隱藏的使用端必須自己 gate。Modal 與 Drawer 關閉後仍然不留任何東西。

**驗證方式**

單元測試：關閉的 MznBackdrop 會 render root/main/content；關閉的 Modal 與 Drawer 什麼都不 render；exit 動畫在 unmount 前跑完。重跑 backdrop、modal、drawer、spin、media-preview-modal 的 parity。在真實瀏覽器確認開啟與關閉仍有動畫。

**共用根因**

packages/ng/backdrop/backdrop.component.ts（Modal、Drawer、MediaPreviewModal 與 Spin 也會 render 它）。

**驗證者的意見**

根因與 snapshot 成立。對使用端的影響被低估：core CSS 不會隱藏關閉的 backdrop 的內容（`.mzn-backdrop__content > *` 維持 pointer-events auto），所以沒有 gate 的 projected 內容在關閉時是看得見也點得到，不只是被 mount。effort 比 M 大。

**待決問題**

問題：在 React，關閉的獨立 Backdrop 會保留 root（aria-hidden、沒有 pointer events），並顯示呼叫端沒有 gate 的 children；Angular 從 commit 68ad595e 起什麼都不 render，那個 commit 把 unmount 放進 MznBackdrop 內部，而不是像 React 一樣放在 Modal 與 Drawer 內。harness 在兩個原地 render 的 story（Custom Container、Disable Portal）回報了這件事。unmount 應該放在哪一層？

選項與後果：

- A. 像 React 一樣，把 gate 移到 Modal / Drawer / 兩個 MediaPreviewModal 元件。後果：結構上 parity。關閉的獨立 MznBackdrop 會再次 render root，而沒有自己加 `@if` 的 projected 內容在關閉時看得見也點得到。動到 5 個元件，而且先要讓 transition directive 在 mount 時跑 enter 並 emit onEntered。
- B. 維持 Angular；harness 也把 aria-hidden 且 pointer-events none 的原地元素排除。後果：元件不用改。把一條 harness 規則從 portal root 放寬到任何元素，可能隱藏其他原地的差異。
- C. 維持 Angular；加兩列 deviation（backdrop、Custom Container / Disable Portal、missing）。後果：不改程式。每一列會隱藏該 story 所有的 `missing` diff；與 React 的分層差異保留下來並有記錄。

建議：A，前提是先在瀏覽器確認 Modal 與 Drawer 目前開啟與關閉是否沒有動畫：這個 gate 相較於 React 放錯了層，而同一項變更可以一併修好它。

### transition-1 Transition directive 從不 unmount：`keepMount` 無作用、`lazyMount` 不存在

**涵蓋的 diff**

- 筆數：2（transition 2），kind：tag
- stories：Fade、Scale
- 範例路徑：
  - `Fade / tag react=div angular=#roots`
  - `Scale / tag react=div angular=#roots`

**根因**

React Transition 在第一次 enter 之前不 mount 子元素，exit 之後除非有 `keepMount` 否則會 unmount（Transition.tsx:169, 178；lazyMount 預設為 true）。Angular 的 directive 掛在一個永遠留在 DOM 裡、以 `visibility: hidden` 隱藏的 host 上（fade.directive.ts:57-58, 151-156）。`keepMount` 在五個 directive 中都有宣告但從未被讀取；`lazyMount` 不存在。story 還把 200px 的方塊多包了一層 host div（animations.stories.ts:74-84, 114-125）。

**證據**

- packages/react/src/Transition/Transition.tsx:169
- packages/react/src/Transition/Transition.tsx:178
- packages/ng/transition/fade.directive.ts:109
- packages/ng/transition/fade.directive.ts:151-156
- packages/ng/transition/animations.stories.ts:74-84

**修法**

依決定。建議做法：在 React 會讓子元素 unmount 的時候（exited 且沒有 keepMount，或有 lazyMount 且尚未 enter），每個 directive 對自己的 host 設 `display: none`；新增 `lazyMount` input，並讓 `appear` 生效。在 story 中把 mznFade / mznScale 直接放在 200px 的方塊本身，如同 React 的 cloneElement。

**要改的檔案**

- packages/ng/transition/fade.directive.ts
- packages/ng/transition/scale.directive.ts
- packages/ng/transition/slide.directive.ts
- packages/ng/transition/translate.directive.ts
- packages/ng/transition/collapse.directive.ts
- packages/ng/transition/animations.stories.ts

**對使用端的影響**

採建議選項時，exited 的元素除非設了 `keepMount`，否則不再佔用版面空間，與 React 相同。直接使用 mznFade / mznScale / mznSlide / mznTranslate 且依賴保留空間的使用端，版面會改變。

**驗證方式**

每個 directive 針對 exited、keepMount、lazyMount、appear 寫單元測試。重跑 transition 以及每個使用這些 directive 的元件的 parity。在真實瀏覽器確認 enter 與 exit 動畫仍會播放，第一次 enter 時版面不會跳動。

**共用根因**

packages/ng/transition/\*.directive.ts（14 個內部使用者：Backdrop、Modal、Drawer、Dropdown、Select、Slider、Accordion 等）。

**驗證者的意見**

Transition.tsx:169/178、fade/scale snapshot 中的隱藏 host，以及未被讀取的 keepMount / appear input 都成立。「mount 時就 enter」的修正（以 in=true 建立時 emit onEntered）是不論選哪個選項都需要的 bug 修正，而且 backdrop-1 相依於它。

**待決問題**

問題：React 的 transition 在 exited 時會 unmount 子元素（除非 keepMount），而且第一次 enter 之前不 mount（lazyMount）。Angular 的 attribute directive 無法移除自己的 host：它留在 DOM 裡，看不見但仍佔版面空間，而 `keepMount` input 沒有任何作用。Angular 要怎麼鏡像這件事？

選項與後果：

- A. 在 React 會 unmount 的時候以 `display: none` 隱藏 host；新增 `lazyMount`；讓 `keepMount` 與 `appear` 真正生效。後果：API 不 breaking。exited 的元素不再佔空間（對沒有設 keepMount 的直接使用者是版面變更）。子元件仍維持已建立的狀態。harness 之後會把沒有 class 的 host 當作空 scaffold 丟掉；帶有 class 的 host 仍會被回報。
- B. 改用 structural directive 或 wrapper component，真正 unmount。後果：包含子元件生命週期在內的真正 parity。API 重新設計，對 14 個內部使用者與所有使用端都是 breaking。
- C. 維持現狀；替 transition 的 story 加 deviation 列。後果：不改程式。`keepMount` 之後必須在文件中註明為無作用，或予以移除；Angular 繼續在 React 不佔空間的地方保留空間。

建議：A。它讓使用者看到與 React 相同的結果，又不改 directive 的 API，而且 `keepMount` 終於會做到它 JSDoc 所寫的事。

### transition-2 Angular 的 Slide 與 Translate story 寫法與 React 不同

**涵蓋的 diff**

- 筆數：36（transition 36），kind：attr、style、tag、missing、extra
- stories：Slide、Translate（各 18 筆）
- 範例路徑：
  - `Slide /@class react=mzn-toggle mzn-toggle--main angular=(none)`
  - `Translate /#flex-direction react=row angular=column`
  - `Slide //div[1] extra angular=div display:grid`

**根因**

React render 一個 Toggle 加上一個由 args 驅動的 `<Slide in keepMount>` / `<Translate from={from}>` 方塊（Transition.stories.tsx:164-206, 221-262）。Angular 的 story 把 toggle 包在 flex column 裡，加了一個有兩個（Slide）或四個（Translate）帶標籤變體的 grid，並且忽略自己的 args（animations.stories.ts:181-232, 241-275, 448-450, 458-460）。因此 React 的 toggle 是在跟那個 wrapper 比對：每個 story 18 筆 diff。

**證據**

- packages/react/src/Transition/Transition.stories.tsx:164-206
- packages/react/src/Transition/Transition.stories.tsx:221-262
- packages/ng/transition/animations.stories.ts:181-232
- packages/ng/transition/animations.stories.ts:241-275
- packages/ng/transition/animations.stories.ts:448-460

**修法**

把兩個 Angular story 改寫成與 React 相同：toggle 加上一個帶 `mznSlide [keepMount]="true"` 或 `mznTranslate [from]="from"` 的方塊，把 duration 與 easing 的 args 傳進去，不要外層 wrapper，也不要 grid。之後每個 story 會剩一筆 root 層級的 diff（隱藏的 host 仍然 mount 著），直到 transition-1 修好。

**要改的檔案**

- packages/ng/transition/animations.stories.ts

**對使用端的影響**

無（Angular Storybook 少了並排的方向示範；`from` 變成 control，與 React 相同）。

**驗證方式**

重跑 transition 的 parity：Slide 與 Translate 各從 18 筆降到 1 筆，transition-1 完成後降到 0。

**共用根因**：無。

**驗證者的意見**

兩個 story 檔逐行比對過；每個 story 的 18 筆重新計數為 2 attr、13 style、1 tag、1 missing、1 extra。MznSlide 與 MznTranslate 的預設值（`from`）與 React 一致，所以其中 34 筆純粹是 story 造成的；每個 story 剩下的 1 筆屬於 transition-1 的根因。

### transition-3 Rotate story 把 mznRotate 放在多出來的 span 上，而不是 icon 上

**涵蓋的 diff**

- 筆數：1（transition 1），kind：tag
- stories：Rotate
- 範例路徑：`Rotate //div[0]/button[1]/i[1] tag react=i angular=span`

**根因**

React 的 Rotate 會 clone 子元素，所以旋轉的 style 落在 `<i class="mzn-icon">` 本身（Rotate.tsx:69-73、Transition.stories.tsx:283-290）。Angular 的 story 把 `mznRotate` 套在 icon 外面多加的 `<span style="display: inline-flex">` 上（animations.stories.ts:292-294），而且它的 render 沒有傳入任何 args（animations.stories.ts:490）。

**證據**

- packages/react/src/Transition/Rotate.tsx:69-73
- packages/react/src/Transition/Transition.stories.tsx:283-290
- packages/ng/transition/animations.stories.ts:292-294
- packages/ng/transition/rotate.directive.ts:25

**修法**

把 directive 放在 icon 上，如同 directive 自己的 JSDoc 範例：`<i mznIcon mznRotate [in]="checked" [degrees]="degrees" [duration]="…" [easing]="…" [icon]="ChevronUpIcon">`，並在 story 的 render 中傳入 degrees、durationEnter、easingEnter。

**要改的檔案**

- packages/ng/transition/animations.stories.ts

**對使用端的影響**

無。

**驗證方式**

重跑 transition 的 parity（Rotate 為 0）。在瀏覽器確認 icon 仍會旋轉：MznIcon 在同一個 host 上綁了 `[style]`（icon.component.ts:42），而 MznRotate 透過 Renderer2 設定 style。

**共用根因**：無。

**驗證者的意見**：無。

### transition-4 Angular 獨有的 Collapse story

**涵蓋的 diff**

- 筆數：1（transition 1），kind：extra
- stories：Collapse
- 範例路徑：`Collapse / extra react=null angular=motion-transition--collapse-story`

**根因**

Angular 在 Motion/Transition 底下有一個 `Collapse` story（animations.stories.ts:412-430）。React 的 story 檔只 export Fade、Scale、Translate、Slide、Rotate（Transition.stories.tsx:66, 110, 164, 221, 266），雖然 React 有提供 Collapse 元件（Transition/index.ts:14）；Vue 的 transition story 也沒有。harness 把只存在於 target 的 story 回報為 `/` 上的 `extra`（compare.ts:884）。

**證據**

- packages/ng/transition/animations.stories.ts:412-430
- packages/react/src/Transition/Transition.stories.tsx:66
- packages/react/src/Transition/index.ts:14
- tools/parity/compare.ts:884

**修法**

依決定擇一：在 React 的 Transition.stories.tsx 加一個 Collapse story 並在 Vue 鏡像（`yarn parity:stories` 要求三邊都有），或刪除 Angular 獨有的 story。

**要改的檔案**

- packages/react/src/Transition/Transition.stories.tsx
- packages/vue/transition/transition.stories.ts
- packages/ng/transition/animations.stories.ts

**對使用端的影響**

無（僅 Storybook）。

**驗證方式**

`yarn parity:stories` 通過，然後重跑 transition 的 parity 與 transition 的 Vue parity。

**共用根因**：無。

**驗證者的意見**

React 與 Vue 的 story 檔都沒有 Collapse story；React 有 export Collapse。(transition, Collapse, extra) 這一列是針對特定 story 的，所以選項 C 在這裡的描述是準確的。

**待決問題**

問題：Angular 的 Motion/Transition Storybook 有 Collapse story；React 與 Vue 都沒有，雖然 React 有 export Collapse 元件。harness 把 Angular 的 story 回報為 extra。要改哪一邊？

選項與後果：

- A. 在 React 與 Vue 加上 Collapse story。後果：Collapse 在三套 Storybook 都有文件。要改 React 與 Vue 的 story 檔；新 story 之後會被比對 DOM，可能出現新的 Collapse diff。
- B. 刪除 Angular 的 Collapse story。後果：diff 立刻消失。MznCollapse 失去唯一的 story。
- C. 保留；加 deviation 列 (transition, Collapse, extra)。後果：不變更；三套 Storybook 維持不一致。

建議：A。Collapse 是 React 的公開 export 卻沒有 story，加上去可以改善 React 的文件，並把 Collapse 納入 parity。

### popper-1 兩個 Popper API 名稱與 React 不同：`arrowOptions` 對 `arrow`、`positionUpdated` 對 `onPlacementChange`

**涵蓋的 diff**

- 筆數：4（popper 4），kind：input、output
- stories：`__api__`
- 範例路徑：
  - `__api__ input.arrow react=present angular=missing`
  - `__api__ input.arrowOptions react=missing angular=present`
  - `__api__ output.placementChange react=present angular=missing`

**根因**

React 把 arrow 設定命名為 `arrow`（`{ enabled, className, padding? } | null`，Popper.tsx:40-44）；Angular 命名為 `arrowOptions`（popper.component.ts:35-42, 165）。React 的 `onPlacementChange`（output `placementChange`）在解析後的 placement 改變時觸發（Popper.tsx:55, 123-125）；Angular 的 `positionUpdated` 在每次 computePosition 之後都 emit（popper.component.ts:226, 375），而且 packages/ng 中沒有元件綁定它。

**證據**

- packages/react/src/Popper/Popper.tsx:40-44
- packages/react/src/Popper/Popper.tsx:123-125
- packages/ng/popper/popper.component.ts:165
- packages/ng/popper/popper.component.ts:226
- packages/ng/popper/popper.component.ts:375

**修法**

新增 `arrow` input（接受 null）與 `placementChange` output（只在解析後的 placement 改變時 emit）。`arrowOptions` 與 `positionUpdated` 依決定移除或保留為 deprecated alias。更新兩個內部的 `arrowOptions` 使用處與 story。

**要改的檔案**

- packages/ng/popper/popper.component.ts
- packages/ng/popper/popper.component.spec.ts
- packages/ng/popper/popper.stories.ts

**對使用端的影響**

採 deprecated alias 時沒有影響。直接改名時：`[arrowOptions]` 變成 `[arrow]`，`(positionUpdated)` 變成 `(placementChange)`，後者觸發頻率較低。

**驗證方式**

單元測試：`arrow` 會 render 箭頭；`placementChange` 每次 placement 改變只 emit 一次，不會每次更新都 emit。重跑 popper 的 parity。

**共用根因**：無。

**驗證者的意見**

行號成立；內部有兩個 `[arrowOptions]` 使用者（overflow-tooltip、notification-center），任何地方都沒有 `(positionUpdated)` 綁定。`placementChange` 這個 output 名稱已存在於內部的 dropdown 與 input-trigger popper。選項 C 照原文不可用：列會隱藏 popper 全部的 input 或 output diff。

**待決問題**

問題：MznPopper 把 React 的 `arrow` prop 叫做 `arrowOptions`，把 React 的 `onPlacementChange` 叫做 `positionUpdated`（而且它在每次位置更新時都觸發，不只在 placement 改變時）。名稱要怎麼對齊？

選項與後果：

- A. 直接改名。後果：0 diff。對使用 `[arrowOptions]` 與 `(positionUpdated)` 的使用端是 breaking；repo 內只有兩個 `arrowOptions` 綁定要改。
- B. 新增 React 的名稱，舊名稱保留為 deprecated alias。後果：不 breaking，與 `close` / `closed` 的做法相同。多出來的 2 筆 diff 會留到移除為止，除非 deprecated 成員被略過（modal-4 選項 B）。
- C. 維持；加 deviation 列。後果：不改程式；名稱與 React 維持不同。（驗證者更正：照原文不可用，見上。）

建議：B，搭配 modal-4 的選項 B：這沿用 `close` / `closed` 已建立的先例，在 RC 期間不破壞任何人就能到 0 diff。

### popper-2 React 的 `options` bundle 在 Angular 是五個自創的 flat input

**涵蓋的 diff**

- 筆數：6（popper 6），kind：input
- stories：`__api__`
- 範例路徑：
  - `__api__ input.options react=present angular=missing`
  - `__api__ input.offsetOptions react=missing angular=present`
  - `__api__ input.disableFlip react=missing angular=present`

**根因**

React 以單一 bundle 接收 floating-ui 設定：`options?: UseFloatingOptions`（Popper.tsx:64, 87-102），自己不加任何 middleware。Angular 沒有 `options`；它提供 flat 的 `placement`、`strategy`、`middleware`、`offsetOptions`、`disableFlip`（popper.component.ts:190-221），並且一律加上 flip() 與 hide()。packages/ng 有八個元件 render mznPopper，共 18 個 flat 綁定：placement 8、offsetOptions 7、disableFlip 2、middleware 1。

**證據**

- packages/react/src/Popper/Popper.tsx:64
- packages/react/src/Popper/Popper.tsx:87-102
- packages/ng/popper/popper.component.ts:190-221
- packages/ng/popper/popper.component.ts:341
- packages/ng/popper/popper.component.ts:353

**修法**

新增鏡像 React 的 `options` input（placement、strategy、middleware）。五個 flat input 依決定處理（移除，或保留為 deprecated 並以 flat 覆寫 bundle）。把內部的 `mznPopper` 使用者改成 `[options]`，因為 OnPush，物件要 hoist 出來。原資料的修法文字寫的是「九個」內部使用者；驗證者已更正為八個元件（見下）。

**要改的檔案**

- packages/ng/popper/popper.component.ts
- packages/ng/popper/popper.component.spec.ts
- packages/ng/popper/popper.stories.ts
- packages/ng/overflow-tooltip/overflow-tooltip.component.ts
- packages/ng/breadcrumb/breadcrumb-overflow-menu.component.ts
- packages/ng/notification-center/notification-center.component.ts
- packages/ng/date-picker/date-picker-calendar.component.ts
- packages/ng/date-range-picker/date-range-picker-calendar.component.ts
- packages/ng/time-picker/time-picker-panel.component.ts
- packages/ng/time-range-picker/time-range-picker.component.ts
- packages/ng/multiple-date-picker/multiple-date-picker.component.ts

**對使用端的影響**

採建議選項時沒有影響；`options` 是新增的，flat input 繼續可用。若移除 flat input，mznPopper 上每個 `placement` / `offsetOptions` / `middleware` / `strategy` / `disableFlip` 綁定都要搬進 `[options]`，而且呼叫端要自己提供 flip。

**驗證方式**

單元測試：`options.placement` / `middleware` 會被套用，flat input 會覆寫 bundle。重跑 popper 以及八個 render mznPopper 的元件的 parity：overflow-tooltip、breadcrumb、notification-center、date-picker、date-range-picker、time-picker、time-range-picker、multiple-date-picker。

**共用根因**：無。

**驗證者的意見**

根因成立，但使用量數字與檔案清單原本有誤。MznDropdown 與 MznSelect 不使用 MznPopper（它們透過 mznDropdownPopper 使用 CDK overlay）。實際是八個元件 render mznPopper，共 18 個 flat 綁定（placement 8、offsetOptions 7、disableFlip 2、middleware 1），不是九個元件與約 45 個綁定。

**待決問題**

問題：React Popper 有一個 `options` bundle（placement、strategy、middleware）。Angular MznPopper 沒有 `options`，而是有五個 React 沒有的 flat input（placement、strategy、middleware、offsetOptions、disableFlip），外加內建的 flip 與 hide middleware。專案規範說 React 是 bundle 的就維持 bundle，Angular 不自己發明。這件事要做到什麼程度？

選項與後果：

- A. 新增 `options`，移除 flat input 與內建的 flip / hide。後果：完全鏡像，0 diff。對使用端 breaking。repo 內八個元件（18 個綁定）要以 hoist 的 options 物件改寫，而且每個都要自己傳入 offset 與 flip middleware 才能維持現有行為。
- B. 新增 `options`，flat input 保留為 deprecated。後果：不 breaking；內部逐步遷移。修掉 1 筆，5 筆 extra 會留到移除為止，或直到 deprecated 成員被略過（modal-4 選項 B）。內建的 flip / hide 暫時保留。
- C. 維持；加 deviation 列。後果：不改程式。(popper, api, input) 列會隱藏 popper 每一筆 input diff，包含 `arrow`；MznPopper 保留 React 沒有的 API 形狀。

建議：若 modal-4 的答案是 deprecated skip 規則，現在採 B，並規劃在 1.0.0 之前移除。若該規則被否決，A 的成本可以接受：只牽涉八個內部元件與 18 個綁定。

### popper-3 關閉且不 portal 的 MznPopper 留下隱藏的 host 與內容；React 什麼都不 render

**涵蓋的 diff**

- 筆數：2（popper 2），kind：tag、extra
- stories：Disable Portal
- 範例路徑：
  - `Disable Portal //button[0] tag react=button angular=div`
  - `Disable Portal //button[1] extra angular=button.mzn-button`

**根因**

React Popper 關閉時回傳 null（Popper.tsx:181-183）。MznPopper 把 host 留在 DOM 裡，帶有 `display: none` 與 `data-popper-placement`，而且 projected 內容永遠會被建立（popper.component.ts:103, 105, 134）。有 portal 時 harness 會把它當成 dormant portal root 丟掉；在 Disable Portal story 中它留在按鈕前面的原地（popper.stories.ts:464-474），所以按鈕的 index 變成 1。

**證據**

- packages/react/src/Popper/Popper.tsx:181-183
- packages/ng/popper/popper.component.ts:103-105
- packages/ng/popper/popper.component.ts:134
- packages/ng/popper/popper.stories.ts:464-474
- packages/ng/popper/popper.component.ts:389-399

**修法**

依決定擇一：像各 picker 自 PR 578 起的做法，用 `@if (anchor())` gate story 中的 `<div mznPopper>`；或讓 MznPopper 在關閉時把 host 從 DOM 取出，重用它為 portal 已有的 comment placeholder 機制（popper.component.ts:389-399）。

**要改的檔案**

- packages/ng/popper/popper.component.ts
- packages/ng/popper/popper.component.spec.ts
- packages/ng/popper/popper.stories.ts

**對使用端的影響**

採元件層級的選項時，關閉的 popper 的 host 不再存在於 document（預期能找到關閉的 popper 元素的 query 與 spec 要改）；畫面上沒有變化。採 story 層級的選項時：無。

**驗證方式**

單元測試：關閉的 popper 不留下任何會被比對的節點（host 不存在，或是空的且沒有 data-popper-placement）；開啟時內容回到同一位置；destroy 後不留任何東西。重跑 popper 與八個 render mznPopper 的元件的 parity。在真實瀏覽器確認第一次開啟時的定位。

**共用根因**

packages/ng/popper/popper.component.ts（八個 render mznPopper 的元件：overflow-tooltip、breadcrumb、notification-center 與五個 picker panel；Dropdown 與 Select 用的是 CDK overlay）。

**驗證者的意見**

根因與 snapshot 成立（按鈕前面有帶 data-popper-placement 與內容的隱藏 host）。原本的待決問題漏了一個較便宜的元件層級修法（即下列選項 C），而且共用範圍是八個直接使用 mznPopper 的元件，不是 dropdown、select、tooltip 或 navigation。

**待決問題**

問題：關閉且沒有 portal 的 MznPopper 會在 DOM 留下隱藏的 host 元素與其內容，React 則什麼都不 render。這應該在每個呼叫端修，還是在元件修？要修到什麼程度？

選項與後果：

- A. 由呼叫端用 `@if` gate（現在先改 story，如同各 picker 在 PR 578 的做法）。後果：元件不用改。React 的 story 沒有 gate，所以 story 會掩蓋元件的差異；其他原地 render 的呼叫端仍保留隱藏的 host，而且被 gate 的內容每次開啟都會失去狀態（pitfall F22）。
- B. MznPopper 在關閉時把 host 從 DOM 分離。後果：所有呼叫端一次修好，DOM 與 React 完全一致，projected 內容保有狀態。內容仍在 DOM 之外維持已建立的狀態；預期能找到關閉的 popper 元素的 spec 與使用端 query 要改；而且這是一個要維護的新內部機制。
- C. MznPopper 只在開啟時 render 內容與箭頭，也只在開啟時設定 data-popper-placement。後果：template 的小變更，不搬動 DOM，內容保有狀態。會留下一個空的隱藏 host div；harness 已經會丟掉這類空 host，但帶有 class 的 host 仍會被回報。
- D. 維持；加 deviation 列 (popper, Disable Portal, tag / extra)。後果：不改程式；隱藏的 host 保留並有記錄。

建議：B。原因出在元件，而且只有 B 能讓每個原地 render 的呼叫端都得到 React 的 DOM；若判斷搬動 host 風險太高，以 C 為備案。

### popper-4 With Middleware story 把提示文字 render 成 Typography span 而不是 div

**涵蓋的 diff**

- 筆數：1（popper 1），kind：tag
- stories：With Middleware
- 範例路徑：`With Middleware //div[0] tag react=div angular=span`

**根因**

React 的 WithMiddleware story 把提示文字 render 成單純的 `<div>`（Popper.stories.tsx:253）。Angular 的 story 把它 render 成 `<span mznTypography variant="body">`（popper.stories.ts:403-405）。

**證據**

- packages/react/src/Popper/Popper.stories.tsx:253
- packages/ng/popper/popper.stories.ts:403-405

**修法**

把 span 換成內容相同的單純 `<div>`，並從該 story 元件的 imports 拿掉 MznTypography。

**要改的檔案**

- packages/ng/popper/popper.stories.ts

**對使用端的影響**

無。

**驗證方式**

重跑 popper 的 parity（With Middleware 為 0）。

**共用根因**：無。

**驗證者的意見**：無。

## 未涵蓋的 diff

無。

accounting 對帳結果沒有落差：

| 元件       | 實際筆數 | 已歸類筆數 |
| ---------- | -------- | ---------- |
| modal      | 33       | 33         |
| drawer     | 22       | 22         |
| backdrop   | 4        | 4          |
| transition | 40       | 40         |
| popper     | 13       | 13         |

## 報告看不到的差異

### 分析時的觀察（observations）

1. harness 截取 snapshot 時，每個 Modal 與 Drawer story 都是關閉的，所以只比對了觸發按鈕。開啟後的 dialog DOM（header、footer、filter area、bottom actions、backdrop class）從未被 diff；modal 的 DOM diff 為 0，並不代表開啟後的 modal 沒有差異。
2. 可能存在動畫 regression（由程式碼判讀，未在瀏覽器驗證）：MznBackdrop 在 `@if (open() || !exited())` 之下 mount overlay（backdrop.component.ts:64），所以 mznFade / mznScale / mznSlide 是以 in=true 建立的。它們的第一次 effect 執行會直接把 state 設為 `entered`，沒有 transition 也沒有 emit onEntered（fade.directive.ts:163-170、scale.directive.ts:176-185），所以 `exited` 永遠不會變成 false，關閉時立刻 unmount。Angular 的 Modal、Drawer、Backdrop 因此會沒有動畫地開啟與關閉。`appear` input 在 MznFade / MznScale 有宣告但從未被讀取。
3. Drawer 開啟狀態的行為與 React 不同：React 只有在文字與 handler 都有給時才 render bottom 按鈕（Drawer.tsx:562），只有在有 handler 或 options 時才 render filter 的 custom button（Drawer.tsx:401-403）。Angular 只憑文字就 render bottom 按鈕，而 `hasFilterButton` 用的是 `filterAreaCustomButtonLabel`，其預設值是 '全部已讀'，所以只要 filterAreaShow 為 true，custom button 就會顯示（drawer.component.ts:596-604）。
4. Drawer 的 `filterAreaRadioChange` emit 的是選到的字串；React 的 `filterAreaOnRadioChange` 收到的是 `ChangeEvent<HTMLInputElement>`。
5. MznModal 的 `backdropClassName` 與 MznSpin 的 `backdropProps().class` 把 class 綁在原地的 mznBackdrop host 上，而不是 React 放 className 的 `.mzn-backdrop` root（modal.component.ts:119、spin.component.ts:76）。沒有 story 使用它們，所以沒有 diff。
6. MznModalFooter 與 MznModalHeader 沒有被比對 API（harness 只比對 story 的主元件）。MznModalFooter 有 Angular 專屬的 `confirmButtonVariant`；缺少 `cancelButtonProps` / `confirmButtonProps` / `auxiliaryContentButtonProps` / `passwordButtonProps` / `loading`；output 命名為 `cancelled` / `confirmed` / `auxiliaryContentChanged` / `auxiliaryContentClicked` / `passwordClicked` / `passwordCheckedChanged`；cancelText 預設 '取消'、confirmText 預設 '確認'，React 則沒有預設值。
7. transition 的報告沒有 `__api__` 區段：React 的 story 元件是 `Transition`，Angular 沒有對應的檔案，所以 directive 的 API 從未被比對。從程式碼看到的差異：到處都沒有 `lazyMount`；`keepMount` 與 `appear` 無作用；MznSlide / MznTranslate 沒有 `appear`；Fade / Scale / Slide / Translate 缺少 onEntering / onExiting；output 保留了 `on` 前綴（`onEnter`、`onEntered`、`onExit`、`onExited`），違反 output 命名規則。
8. diff 沒有顯示的 Popper 行為差異：Angular 一律加上 flip()（除非 disableFlip）與 hide() middleware，React 一個都不加；Angular 的箭頭是固定 12x6 px 並帶有 width/height attribute，React 用 `--mzn-spacing-size-element-slim` / `-tight` 決定尺寸；React 的 `controllerRef` 在 Angular 沒有對應物（harness 會略過 Ref props）。
9. 關閉且有 portal 的 popper 與 backdrop 被 harness 的 dormant-portal-root 規則從 diff 中隱藏（popper 的 Basic、Placement、With Arrow、With Middleware；backdrop 的 Dark / Light Variant 等）。與 popper-3、backdrop-1 相同的關閉狀態差異在那些地方也存在，只是沒有被回報。
10. Angular 的 Rotate、Slide、Translate story 宣告了 args 與 argTypes，但 render 的是固定的 template，沒有把它們傳進去，所以這些 story 的 Storybook controls 沒有作用。

### 驗證者的 notes

1. 筆數由 diffs.json 重新計算：modal 33、drawer 22、backdrop 4、transition 40、popper 13（共 112）。每筆 diff 恰好被一個 cluster 涵蓋；沒有重複計算，也沒有遺漏的 cluster。
2. 影響多個決定的 harness 限制：DEVIATIONS.md 的列只以 component + story + kind 比對（tools/parity/deviations.ts:74-88、compare.ts:909-912）。story 為 `__api__` 且 kind 為 input（或 output）的一列，會隱藏該元件現在與未來每一筆 input（或 output）diff。date-time-picker（fadeProps）與 media-preview-modal 現有的列已經是這種情況。因此本家族中針對 API diff 的每個「加 deviation 列」選項（modal-1 C、modal-2 B/C、modal-3 A、modal-4 C、drawer-2 C、popper-1 C、popper-2 C）實際的影響範圍都比分析所寫的更廣。
3. deprecated 雙胞胎是整個 repo 的問題，不是 overlay 家族的問題：packages/ng 有 50 個 input/output 帶 @deprecated，其中約 36 個在 18 個元件中被回報為 Angular-only API diff（calendar 7、notification-center 5、cascader 3、time-panel 3、auto-complete 2、date-picker 2、time-picker 2、time-range-picker 2，另有十個元件各 1）。modal-4 的問題應該針對全部一次問完。
4. 分析觀察中提到的動畫 regression 與程式碼一致，驗證者同樣沒有在瀏覽器檢查：MznFade / MznScale / MznSlide 在第一次 effect 執行時把 state 設為 'entered'，沒有 transition 也沒有 emit onEntered（fade.directive.ts:163-170、scale.directive.ts:176-185、slide.directive.ts:166-173），而 MznBackdrop 在 `@if (open() || !exited())` 之下以 in=true mount 它們（backdrop.component.ts:64）。若屬實，Modal、Drawer、Backdrop 開啟與關閉都沒有動畫；它的 parity diff 為 0，是 backdrop-1 的前置條件，應規劃為獨立的 bug 修正。
5. MznDropdown 與 MznSelect 不使用 MznPopper；它們透過 CDK overlay 定位（packages/ng/dropdown/dropdown-popper.directive.ts）。popper-2 與 popper-3 的計畫不應把 dropdown、select、tooltip 或 navigation 列為受影響對象。
6. 所有 Modal 與 Drawer story 在截取時都是關閉的，所以開啟後的 dialog DOM 從未被比對。從程式碼還看到一個開啟狀態的差異：React Modal 自己把 children 包在 `.mzn-modal__body-container` 裡（Modal.tsx:476-490），Angular 要求呼叫端自己加 `mznModalBodyContainer`。
7. 未驗證：Angular 名為 `style` 的 signal input 在 mznModal host 上的行為是否可接受（modal-3 選項 C）。驗證者的判讀是這樣的 input 會接走 host 上的 `[style]` 與靜態 `style`；選這個選項之前需要先編譯並在瀏覽器檢查。
8. 驗證為唯讀：沒有更動 repository 中任何檔案，也沒有執行 harness、Storybook、測試或 build。
