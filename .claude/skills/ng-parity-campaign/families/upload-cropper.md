# upload-cropper 家族：Angular parity diff 根因

> 分析日期：2026-12-23，基準為 main `0255d0f5` 加上 PR 578。本附錄寫於擁有者決策之前：各 cluster 的「選項」與「建議」只是當時的分析，**實際做法以 [`../decisions.md`](../decisions.md) 與 [`../work-packages.md`](../work-packages.md) 為準**。

本家族共 7 個元件、106 筆 diff，分成 14 個 cluster，全部都有對應的 cluster（無未涵蓋的 diff）。

各元件 diff 數：

| 元件                | diff 數 |
| ------------------- | ------- |
| upload-item         | 43      |
| upload-picture-card | 33      |
| upload              | 9       |
| uploader            | 1       |
| cropper             | 12      |
| cropper-element     | 7       |
| media-preview-modal | 1       |
| 合計                | 106     |

各 category 筆數：

| category         | cluster 數 | diff 數 |
| ---------------- | ---------- | ------- |
| ng-bug           | 4          | 45      |
| react-bug        | 3          | 35      |
| ng-extra-api     | 4          | 13      |
| story-mismatch   | 1          | 7       |
| harness-artifact | 1          | 4       |
| platform-limit   | 1          | 2       |

14 個 cluster 中有 13 個需要使用者決定，只有 upload-1 可以直接修。

## 總表

| ID                    | 元件                                                  | 標題                                                                                           | 筆數 | category         | breaking | 需要決定 | effort | 信心                              | verdict   |
| --------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---- | ---------------- | -------- | -------- | ------ | --------------------------------- | --------- |
| upload-item-1         | upload-item                                           | 錯誤訊息渲染在 host 內，而不是 host 的 sibling                                                 | 31   | ng-bug           | 是       | 是       | M      | medium                            | corrected |
| upload-item-2         | upload-item                                           | 綁了 (reload) 時 reset icon 沒有 pointer cursor                                                | 9    | ng-bug           | 否       | 是       | S      | high                              | corrected |
| upload-item-3         | upload-item                                           | Angular 專屬 input `fileName`、`thumbnailUrl`                                                  | 2    | ng-extra-api     | 是       | 是       | S      | high                              | confirmed |
| upload-picture-card-1 | upload-picture-card                                   | 卡片工具按鈕在 Angular 有 `type="button"`，React 沒有                                          | 22   | react-bug        | 否       | 是       | S      | high                              | confirmed |
| upload-picture-card-2 | upload-picture-card                                   | 非圖片檔在 size minor 時 Angular 仍渲染卡片                                                    | 3    | ng-bug           | 是       | 是       | S      | high                              | confirmed |
| upload-picture-card-3 | upload-picture-card、upload-item、media-preview-modal | 舊別名 output 與 React 命名的 output 並存                                                      | 7    | ng-extra-api     | 是       | 是       | M      | high                              | confirmed |
| upload-picture-card-4 | upload-picture-card                                   | `downloadEnabled` / `zoomInEnabled` / `replaceEnabled` 取代了 React 的「是否有傳 handler」判斷 | 3    | ng-extra-api     | 是       | 是       | M      | high                              | corrected |
| upload-1              | upload                                                | 靜態 `id` / `name` 留在 mznUpload host 上成為 HTML attribute                                   | 2    | ng-bug           | 否       | 否       | S      | high                              | confirmed |
| upload-2              | upload                                                | Playground 兩邊在不同載入狀態被截圖（React "Loading..."、Angular 已載入）                      | 7    | story-mismatch   | 否       | 是       | M      | high                              | corrected |
| uploader-1            | uploader                                              | Angular 專屬 `fillWidth` input 控制了 React 一律會加的 class                                   | 1    | ng-extra-api     | 是       | 是       | S      | high                              | confirmed |
| cropper-1             | cropper                                               | React Cropper wrapper 的型別帶了整個 `CropperPropsBase`，實際只用 `size`                       | 11   | react-bug        | 是       | 是       | M      | high                              | corrected |
| cropper-2             | cropper、cropper-element                              | 多型 `component` prop 沒有對應的 Angular input                                                 | 2    | platform-limit   | 否       | 是       | S      | high                              | confirmed |
| cropper-element-1     | cropper-element                                       | 裁切尺寸標籤在 React 寬 1/64 px（文字被拆成多個 text node）                                    | 4    | harness-artifact | 否       | 是       | S      | medium（驗證者實測後認為是 high） | confirmed |
| cropper-element-2     | cropper-element                                       | 單一 slider handle 在 React 標為 "Slider Handler -1"，Angular 為 "Slider Handler"              | 2    | react-bug        | 否       | 是       | S      | high                              | confirmed |

## 各 cluster 詳述

### upload-item-1 錯誤訊息渲染在 host 內，而不是 host 的 sibling

**涵蓋的 diff**

- 筆數：31（upload-item 31）
- kinds：style、extra、missing
- stories：Size、Status、Type
- 範例路徑：
  - `Status //div[2]/div[1]/div[0]/ul[1]/li[0]/div[0]#flex-wrap` react nowrap / angular wrap
  - `Status //div[2]/div[1]/div[0]/ul[1]/li[0]/div[0]#height` react 52px / angular 70px
  - `Status //li[0]/div[1]` MISSING（react `.mzn-upload-item__error-message`）對上 `//li[0]/div[0]/div[2]` EXTRA（angular）

**根因**

React 回傳 Fragment：`.mzn-upload-item` 加上一個 sibling `.mzn-upload-item__error-message`。Angular 用 attribute selector，host 本身就是 `.mzn-upload-item`，所以訊息落在 host 裡面。元件 style 再對每個 `--error` host 設 `flex-wrap: wrap`（13 筆，即使沒有訊息也會出現），host 高度多 18px（6 筆）。2026-04-14 核可的 deviation 寫成格式錯誤的一列（`upload | missing | style`），實際上什麼都沒抑制。

**證據**

- `packages/react/src/Upload/UploadItem.tsx:266-371`
- `packages/ng/upload/upload-item.component.ts:75-83,178-195`
- `packages/ng/navigation/navigation-anchor-outlet.directive.ts:77`（packages/ng 內 `createEmbeddedView` 的先例）
- `DEVIATIONS.md:20`（被解析為 `upload::missing::style`）
- `tools/parity/compare.ts:577-600`

**修法**

首選：host 維持為 `.mzn-upload-item`，把錯誤訊息搬進 `<ng-template>`，在 status 為 error 且有訊息時用 host 的 `ViewContainerRef.createEmbeddedView` 插入，讓它成為 host 的下一個 sibling；刪除 `styles` 區塊。備案：host 改為沒有 class 的 `display: contents`，template 內放兩個 div。

**要改的檔案**

- `packages/ng/upload/upload-item.component.ts`
- `packages/ng/upload/upload-item.component.spec.ts`
- `DEVIATIONS.md`

**對使用端的影響**

- Sibling 插入：host 的 class、寬度、使用端的 `class` 都照常運作；只有錯誤訊息離開 host，所以像 `[mznUploadItem] .mzn-upload-item__error-message` 這種 CSS，以及自訂 flex/grid 父層，會多看到一個 child。
- 重組 host：除了上述之外，`.mzn-upload-item` 移到內層 div，放在 host 上的 class 或尺寸不再生效。

**驗證方式**

Unit test：錯誤訊息是 host 的 `nextElementSibling`、status 或訊息改變時消失、`@for` 清單重排時跟著 item 走；`npm run parity -- upload-item`；在真實瀏覽器檢查 MznUpload list 模式帶錯誤檔案的情況。

**共用根因**

`DEVIATIONS.md` 第 20 列（格式錯誤，什麼都沒抑制）。

**驗證者的意見**

筆數（13 flex-wrap、6 height、6 extra、6 missing）、格式錯誤的 deviation 列、harness 的 look-through 都成立。原分析有一點錯：重組 host 不是唯一能達到真正 parity 的路。元件可以透過 `ViewContainerRef` 把 template 插在自己的 host 之後，得到與 React 完全相同的 sibling DOM，而 host 仍保有它的 class。

**待決問題**

問題：MznUploadItem 把錯誤訊息渲染在 `.mzn-upload-item` host 內；React 則渲染為 host 的下一個 sibling。2026-04-14 核可的 deviation 寫成一列什麼都對不上的規則（`upload | missing | style`），所以 31 筆 diff 仍然存在。要怎麼消除？

選項：

1. 把訊息插入為真正的 sibling（`ViewContainerRef`）。後果：host 維持為 `.mzn-upload-item`，與 React 的 className 目標一致。31 筆修掉，style workaround 刪除。訊息不再位於 host 內（透過 host 選到它的使用端 CSS 會失效）。對元件來說是較少見的技巧；需要針對建立、銷毀、`@for` 重排寫 spec。
2. 重組 host。後果：host 變成沒有 class 的 `display: contents` wrapper，裡面放 `.mzn-upload-item` 與訊息。31 筆修掉。破壞較大：host 元素上的 class、style、寬度不再影響 item box。
3. 修正 deviation 列。後果：不改程式。需要 `upload-item | Status | missing`、`| Status | extra` 與 `upload-item | * | style`；style 那一列會藏住 upload-item 的所有 style diff，包含 cursor bug 與未來的 regression。
4. 縮小 workaround，只記錄 Status。後果：只在有渲染訊息時才 `flex-wrap: wrap`（Size/Type 少 7 筆），再加上 Status 的 missing/extra/style 列。盲區較小，但 Status 的 style diff 仍被藏住。

建議：Sibling 插入。它得到與 React 完全相同的 DOM，對使用端的破壞最小。先用 unit test 與 parity 重跑證明可行；若 embedded view 行為不正常，再退回重組 host。

---

### upload-item-2 綁了 (reload) 時 reset icon 沒有 pointer cursor

**涵蓋的 diff**

- 筆數：9（upload-item 9）
- kinds：style
- stories：Status、Type
- 範例路徑：
  - `Status //div[2]/div[1]/div[0]/ul[1]/li[0]/div[0]/div[0]/div[1]/i[0]#--mzn-icon-cursor` react pointer / angular (none)
  - `Type //div[0]/ul[1]/li[2]/div[0]/div[0]/div[1]/i[0]#--mzn-icon-cursor` react pointer / angular (none)

**根因**

React Icon 只有在傳入 `onClick` 時才設 `--mzn-icon-cursor: pointer`，而 UploadItem 對 reset icon 傳 `onClick={onReload}`。Angular 在該 icon 上綁了 `(click)`，卻沒有綁 `[clickable]`，而那是讓 MznIcon 設定該變數的唯一途徑；signal `output()` 無法得知 `(reload)` 是否被綁定。Status/Type stories 兩邊都綁了 reload，Size 兩邊都沒綁。

**證據**

- `packages/react/src/Icon/Icon.tsx:74-75`
- `packages/react/src/Upload/UploadItem.tsx:332-339`
- `packages/ng/upload/upload-item.component.ts:154-162`（沒有 `[clickable]`）；`:171`（trash 永遠 clickable）
- `packages/ng/icon/icon.component.ts:77,108`
- `packages/ng/description/description-content.component.ts:72,104-109`（`EventEmitter.observed` 的先例）

**修法**

把 `reload`、`download`、`delete`（以及 `remove`）宣告為 `@Output() EventEmitter`，並在 reset icon 上綁 `[clickable]="reload.observed"`、download icon 上綁 `download.observed`、trash icon 上綁 `delete.observed || remove.observed`（目前是固定 true），做法同 description-content。

**要改的檔案**

- `packages/ng/upload/upload-item.component.ts`
- `packages/ng/upload/upload-item.component.spec.ts`

**對使用端的影響**

Template 不受影響。`reload`、`download`、`delete`、`remove` 的型別從 `OutputEmitterRef` 變為 `EventEmitter`。可見的變化：沒有綁 (delete)/(remove) 時 trash icon 失去 pointer cursor；綁了 (download) 時 download icon 得到 pointer cursor，與 React 相同。

**驗證方式**

Unit test：cursor 變數只在綁了 (reload) 時存在；`npm run parity -- upload-item`（Size 必須維持乾淨，Status/Type 的 cursor diff 消失）。

**共用根因**

`EventEmitter.observed` -> `[clickable]` 模式，適用於所有 React 對 Icon 傳入 optional `onClick` 的地方。

**驗證者的意見**

根因、9 筆、stories 都已驗證（Status/Type 兩邊都綁 reload，Size 都沒綁）。但修法會改變四個 public output 的宣告型別，並在 (delete) 未綁定時拿掉 trash icon 的 pointer cursor，而 packages/ng 內只有一個先例。依擁有者的規則 2，這需要決定。

**待決問題**

問題：React 只有在傳入對應 handler 時，才給 UploadItem 的 reload / download / delete icon pointer cursor。Angular 的 signal `output()` 無法得知是否有 listener，所以 reload icon 永遠沒有 pointer（9 筆），trash icon 則永遠有。這類 output 可否宣告為 `@Output() EventEmitter` 並透過 `.observed` 讀取（MznDescriptionContent.clickIcon 已經這樣做），且從此作為標準模式？

選項：

1. 可以，四個 output 都改，並作為標準模式。後果：9 筆修掉，未被回報的 trash / download cursor 差異也一併修掉。Output 成員變為 `EventEmitter`（template 不受影響）；沒有 (delete) listener 的 trash icon 失去 pointer。同一個模式之後可用於 upload-picture-card-4。
2. 只轉換 `reload`。後果：以最小變更修掉 9 筆；trash 與 download 的 cursor 仍與 React 不同（沒有 story 顯示出來）。
3. 保留 `output()` 並記錄 deviation。後果：需要 `upload-item | Status | style` 與 `| Type | style` 列，會藏住這些 story 裡所有其他 style diff。

建議：四個都採用並定為標準。這是唯一能鏡像 React「是否有傳 handler」判斷的公開方式，而且已經有一個先例在出貨。

---

### upload-item-3 Angular 專屬 input `fileName`、`thumbnailUrl`

**涵蓋的 diff**

- 筆數：2（upload-item 2）
- kinds：input
- stories：`__api__`
- 範例路徑：
  - `input.fileName` react missing / angular present
  - `input.thumbnailUrl` react missing / angular present

**根因**

MznUploadItem 宣告了 `fileName`（覆寫 React 一律由 `file.name` 或 URL 推導的名稱）與 `thumbnailUrl`（`url` 的舊別名）。React 的 UploadItemProps 兩者都沒有。MznUpload 用 Angular 專屬且必填的 `UploadFile.name` 餵給 `fileName`，並 fallback 到 Angular 專屬的 `UploadFile.thumbnailUrl`。

**證據**

- `packages/ng/upload/upload-item.component.ts:241-245,307-319`
- `packages/react/src/Upload/UploadItem.tsx:39-112,142-156`
- `packages/ng/upload/upload.component.ts:314,320,334,340`
- `packages/ng/upload/upload-file.ts:29-30,38-39`
- `packages/react/src/Upload/Upload.tsx:36-73`

**修法**

移除兩個 input，名稱照 React 的方式推導；MznUpload 不再傳 `[fileName]` 與 `thumbnailUrl` fallback；`UploadFile.name` / `thumbnailUrl` 的去留另外決定。

**要改的檔案**

- `packages/ng/upload/upload-item.component.ts`
- `packages/ng/upload/upload.component.ts`
- `packages/ng/upload/upload-file.ts`
- `packages/ng/upload/upload.stories.ts`

**對使用端的影響**

綁定 `[fileName]` 或 `[thumbnailUrl]` 的 template 會編譯失敗；只給 `name`（沒有 file、沒有 url）的 Upload 檔案會顯示空名稱。

**驗證方式**

`npm run parity -- upload-item`（`__api__` inputs 乾淨）；unit test 確認顯示的名稱來自 `file.name` / URL。

**共用根因**

無。

**驗證者的意見**

已驗證：React UploadItemProps 兩個 prop 都沒有；MznUpload 用 Angular 專屬必填的 `UploadFile.name` 餵 `[fileName]`，並 fallback 到 `UploadFile.thumbnailUrl`。建議的選項會讓 `UploadFile.name` 仍是必填卻沒人使用；這件事要在同一個決定裡定案，不要留成未決的 follow-up。

**待決問題**

問題：MznUploadItem 有兩個 React 沒有的 input：`fileName`（名稱覆寫，由 MznUpload 從 Angular 專屬的 `UploadFile.name` 餵入）與 `thumbnailUrl`（`url` 的舊別名）。要移除嗎？

選項：

1. 兩個都移除。後果：2 筆修掉。Breaking：`[fileName]` / `[thumbnailUrl]` 綁定編譯失敗；`UploadFile.name` 與 `UploadFile.thumbnailUrl` 變成沒人使用，需要各自移除或標為 deprecated。
2. 移除 `thumbnailUrl`，保留 `fileName` 作為 Angular 擴充。後果：修掉 1 筆、留 1 筆；需要 deviation 列 `upload-item | __api__ | input`，會藏住 upload-item 未來所有 input diff。
3. 兩個都保留並記錄 deviation。後果：不破壞；同樣是那條寬的列；Angular 保留一個 React 沒有的抽象。

建議：兩個都移除。架構規則規定 Angular 不自己發明 prop，名稱也一律可以像 React 一樣從 file/url 推導。原分析建議把 `UploadFile.name` 當作同一個 breaking release 內的 follow-up；驗證者則要求在同一個決定內一併定案。

---

### upload-picture-card-1 卡片工具按鈕在 Angular 有 `type="button"`，React 沒有

**涵蓋的 diff**

- 筆數：22（upload-picture-card 22）
- kinds：attr
- stories：Basic、Non Image Files、Replace Mode
- 範例路徑：
  - `Basic //ul[0]/li[1]/div[1]/div[0]/div[1]/div[0]/div[0]/button[0]@type` react (none) / angular button
  - `Replace Mode //ul[1]/li[0]/div[0]/div[0]/div[1]/div[0]/div[0]/button[0]@type` react (none) / angular button

**根因**

Angular template 在五個 `mznButton` 工具按鈕上寫了 `type="button"`。React 透過 `<Button>` 渲染同樣的按鈕但沒給 `type`，React Button 也不會補，所以它們是隱含的 submit 按鈕：放在 `<form>` 內（React 有 Form Binding story）時，zoom/download/delete/reload 會送出表單。看起來有錯的是 React 這一邊。

**證據**

- `packages/ng/upload/upload-picture-card.component.ts:141,155,168,191,203`
- `packages/react/src/Upload/UploadPictureCard.tsx:379-405,419-434`
- `packages/react/src/Button/Button.tsx`（沒有渲染 type attribute）
- `tools/parity/.out/upload-picture-card/non-image-files.react.json`（mzn-button 節點沒有 type；ClearActions 按鈕有 `type=button`）

**修法**

建議：在 React UploadPictureCard 的五個 Button 加上 `type="button"`（Vue port 也一樣），Angular 維持不動。替代做法：從 Angular template 拿掉這個 attribute 以鏡像 React。

**要改的檔案**

- `packages/react/src/Upload/UploadPictureCard.tsx`
- `packages/react/src/Upload/UploadPictureCard.spec.tsx`
- `packages/vue`（UploadPictureCard port）

**對使用端的影響**

修 React：Angular 使用者不受影響；React 使用者的卡片按鈕不再送出外層表單。走 Angular 替代做法：表單內的 Angular 卡片按鈕會開始送出表單。

**驗證方式**

React unit test：在表單內點擊卡片工具按鈕不會 submit；`npm run parity -- upload-picture-card`。

**共用根因**

React Button 沒有渲染預設的 `type`（attr type：7 個元件共 45 筆 diff 可能共用這個根因）。

**驗證者的意見**

22 筆已驗證。React Button 沒有渲染 type，而 React 的 Form Binding story（`Upload.stories.tsx:381-402`）把 card-wall 放在帶 submit 按鈕的表單內，所以卡片按鈕在那裡確實是 submit 按鈕；一個沒有 type 的卡片按鈕若排在真正的 submit 按鈕之前，也會成為按 Enter 時表單的預設按鈕。

**待決問題**

問題：UploadPictureCard 的 zoom/download/delete/reload 按鈕在 Angular 有 `type="button"`，在 React 沒有 type（所以在 React 會送出外層表單）。要改哪一邊？

選項：

1. 修 React（與 Vue）：加上 `type="button"`。後果：22 筆消失，React 的表單送出 bug 修掉；變更落在 packages/react。
2. Angular 鏡像 React：移除 `type="button"`。後果：只改 Angular 就能消掉 22 筆，但表單內的 Angular 卡片按鈕變成 submit 按鈕（regression）。
3. 在所有 port 的 Button 元件預設 `type="button"`。後果：修掉這個，可能也修掉其他 `attr type` diff，但會改變每一個被當作隱含 submit 按鈕使用的 Button 的行為。

建議：修 React 與 Vue。Angular 的行為才是正確的，照抄 React 的遺漏會替 Angular 使用者帶來真正的 bug。

---

### upload-picture-card-2 非圖片檔在 size minor 時 Angular 仍渲染卡片

**涵蓋的 diff**

- 筆數：3（upload-picture-card 3）
- kinds：extra、style
- stories：Non Image Files
- 範例路徑：
  - `Non Image Files //ul[1]/li[5]` EXTRA（angular li 帶 `.mzn-upload-picture-card__size--minor`，42px）
  - `Non Image Files //ul[1]#height` react 750px / angular 792px
  - `Non Image Files /#height` react 828px / angular 870px

**根因**

檔案不是圖片且 `size === 'minor'` 時，React 回傳 `null`（並 console warning），所以該 story 最後一個 `<li>` 是空的，被當作 empty scaffold 丟掉。Angular 沒有這個 guard：host 保留 class、role、tabindex，並渲染帶 zoom-in icon 的 container，高 42px。

**證據**

- `packages/react/src/Upload/UploadPictureCard.tsx:292-298`
- `packages/ng/upload/upload-picture-card.component.ts:80-87,212-214,427-434`
- `packages/react/src/Upload/UploadPictureCard.stories.tsx`（最後一個 li：docFile、size minor）
- `packages/ng/upload/upload-picture-card.stories.ts:385-397`
- `tools/parity/normalize.ts:267-289`（`isEmptyScaffold`）

**修法**

新增 `unsupported` computed（`!isImage && size === 'minor'`）：不渲染 template，把 host 的 class/role/aria-disabled/tabindex 綁為 null，並 `console.warn` 一次，與 React 相同。

**要改的檔案**

- `packages/ng/upload/upload-picture-card.component.ts`
- `packages/ng/upload/upload-picture-card.component.spec.ts`

**對使用端的影響**

以 `size="minor"` 顯示的非圖片檔，不再渲染一張帶 zoom icon 的 42px 空卡片，而是什麼都不渲染（React 文件記載的行為）。

**驗證方式**

Unit test（pdf 在 size minor 時 host 沒有 class、沒有 children）；`npm run parity -- upload-picture-card`。

**共用根因**

無。

**驗證者的意見**

已驗證：`UploadPictureCard.tsx:292-298` 回傳 null；兩邊 story 都以一個 size minor 的 doc 檔結尾；React 的空 li 被當作 scaffold 丟掉。`tabindex` 是會被比對的 attribute，所以 host 必須連同 class、role、aria-disabled 一起清掉它，Angular 的 li 才會同樣被丟掉。

**待決問題**

問題：React UploadPictureCard 對 size `minor` 的非圖片檔什麼都不渲染（並警告）；Angular 渲染一張帶 zoom-in icon 的 42px 空卡片。要讓 Angular 也不渲染嗎？

選項：

1. 鏡像 React：不渲染並警告。後果：3 筆修掉；任何以 size minor 顯示非圖片檔的 Angular 畫面會失去那張空卡片。
2. 保留 Angular 的卡片並記錄 deviation。後果：需要 `upload-picture-card | Non Image Files | extra` 與 `| style` 列；Angular 保留一個 React 稱為不支援的狀態。

建議：鏡像 React。非圖片檔出現帶 zoom icon 的空卡片是 bug，而 MznUploadItem 已經用自己的 file-icon 縮圖避開這個情況。

---

### upload-picture-card-3 舊別名 output 與 React 命名的 output 並存

**涵蓋的 diff**

- 筆數：7（upload-picture-card 5、upload-item 1、media-preview-modal 1）
- kinds：output
- stories：`__api__`
- 範例路徑：
  - upload-picture-card `output.deleted` react missing / angular present
  - upload-item `output.remove` react missing / angular present
  - media-preview-modal `output.closed` react missing / angular present

**根因**

每個元件都已經有 React 命名的 output（`delete`、`download`、`reload`、`replace`、`zoomIn`、`close`），卻仍在旁邊宣告並 emit 一個較舊的別名：`deleted/downloaded/reloaded/replaced/zoomed`（已標 `@deprecated`）、upload-item 的 `remove`、media-preview-modal 的 `closed`。`api.ts` 把 `onDelete` 對應到 `delete`，所以每個別名都是 Angular 專屬的 output。MznUpload 與 stories 仍綁定這些別名。

**證據**

- `packages/ng/upload/upload-picture-card.component.ts:273-323,444-473`
- `packages/ng/upload/upload-item.component.ts:259-260,403`
- `packages/ng/media-preview-modal/media-preview-modal.component.ts:270-277,438`
- `packages/ng/upload/upload.component.ts:256-260,275-277`（綁定別名）
- `tools/parity/api.ts:744-750`（`onXxx` -> `xxx`）

**修法**

刪除別名 output 與它們的 emit 呼叫；把 MznUpload 的 template、stories（`media-preview-modal.stories.ts` 內 10 個 `(closed)` 綁定、picture-card stories）、specs 與 JSDoc 範例都改用 React 命名的 output。

**要改的檔案**

- `packages/ng/upload/upload-picture-card.component.ts`
- `packages/ng/upload/upload-item.component.ts`
- `packages/ng/media-preview-modal/media-preview-modal.component.ts`
- `packages/ng/upload/upload.component.ts`
- `packages/ng/upload/upload-picture-card.stories.ts`
- `packages/ng/media-preview-modal/media-preview-modal.stories.ts`
- `packages/ng/media-preview-modal/media-preview-modal.component.spec.ts`
- `packages/ng/upload/upload-picture-card.component.spec.ts`

**對使用端的影響**

綁定 `(deleted)`、`(downloaded)`、`(reloaded)`、`(replaced)`、`(zoomed)`、`(remove)` 或 `(closed)` 的 template 會編譯失敗，必須依序改用 `(delete)`、`(download)`、`(reload)`、`(replace)`、`(zoomIn)`、`(delete)`、`(close)`。

**驗證方式**

`npm run parity -- upload-picture-card`、`upload-item`、`media-preview-modal`（`__api__` outputs 乾淨）；`yarn check` 抓出殘留的綁定。

**共用根因**

packages/ng 各處的 deprecated 過去式別名 output（`output.closed` 出現在 8 個元件，另有 `clicked` / `cleared` / `cancelled` / `confirmed`）。

**驗證者的意見**

7 個別名 output 已對照 `api.ts` 驗證（`onDelete` 對應 `delete`）。`closed` 出現在 8 份報告。MznUpload 的 template 綁定了 (deleted)/(reloaded)/(downloaded)/(zoomed)/(replaced)，所以必須在同一個 commit 一起改。Upload 自己的別名 `fileSelect` 被寬的 `upload | __api__ | output` 列藏住，屬於同一個政策。

**待決問題**

問題：數個 Angular 元件仍在 React 命名的 output 旁邊 emit 舊別名（`deleted`、`downloaded`、`reloaded`、`replaced`、`zoomed`、`remove`、`closed`；光是 `closed` 就出現在 8 個元件）。每個別名是一筆 API diff。這些別名的政策是什麼？

選項：

1. 現在就移除別名。後果：所有元件的別名 diff 都修掉；對仍綁定舊名稱的使用端是 breaking（編譯錯誤，機械式改名）。
2. 保留到下一個 major，記錄 deviation。後果：不破壞，但每個元件需要一列 `<c> | __api__ | output`，會藏住該元件所有其他 output diff。
3. 保留別名，讓 harness 略過 `@deprecated` output。後果：不破壞、也沒有寬的 deviation 列；`tools/parity/api.ts` 多一條新規則，而且每個別名都必須標 `@deprecated`（upload-item 的 `remove` 目前還沒有）。

建議：趁 ng 還在 RC 現在就移除。對使用端是一次機械式改名，而且這與 8 個帶 `closed` 的元件是同一個決定。若不能接受 breaking，寧可採用 `@deprecated` 的 harness 規則，也不要用寬的 deviation 列。

---

### upload-picture-card-4 `downloadEnabled` / `zoomInEnabled` / `replaceEnabled` 取代了 React 的「是否有傳 handler」判斷

**涵蓋的 diff**

- 筆數：3（upload-picture-card 3）
- kinds：input
- stories：`__api__`
- 範例路徑：
  - `input.downloadEnabled` react missing / angular present
  - `input.replaceEnabled` react missing / angular present
  - `input.zoomInEnabled` react missing / angular present

**根因**

React 在傳入 `onZoomIn` / `onDownload` / `onReplace` 時顯示 zoom/download 按鈕並進入 replace 模式。Signal `output()` 無法回報是否有 listener，所以 Angular 加了三個 boolean input（預設 false）來開啟同樣的東西。React 沒有這些 prop。

**證據**

- `packages/react/src/Upload/UploadPictureCard.tsx:308-313,378,388,408`
- `packages/ng/upload/upload-picture-card.component.ts:253-265,134,148,176,431-432,469`
- `packages/ng/upload/upload.component.ts:253-255,274`
- `packages/ng/description/description-content.component.ts:72,104-109`（`.observed` 先例）

**修法**

把 `download`、`zoomIn`、`replace` 宣告為 `@Output() EventEmitter`，在原本讀取三個 input 的地方改用 `.observed`；移除這些 input；MznUpload 內把卡片分兩個分支渲染（單檔模式綁 `(replace)`，否則綁 `(download)`/`(zoomIn)`）；更新 stories。

**要改的檔案**

- `packages/ng/upload/upload-picture-card.component.ts`
- `packages/ng/upload/upload.component.ts`
- `packages/ng/upload/upload-picture-card.stories.ts`
- `packages/ng/upload/upload-picture-card.component.spec.ts`

**對使用端的影響**

`[downloadEnabled]`、`[zoomInEnabled]`、`[replaceEnabled]` 綁定會編譯失敗。綁了 `(download)` / `(zoomIn)` / `(replace)` 但沒設 flag 的卡片，會開始顯示按鈕或進入 replace 模式。在執行期切換 flag 的畫面，必須把卡片分別渲染在 `@if` / `@else` 分支，因為 Angular 的 output 無法條件式綁定。

**驗證方式**

Unit test：只有在 output 被綁定時才渲染按鈕；`npm run parity -- upload-picture-card` 與 `-- upload`（cards stories）。

**共用根因**

無（但依賴 upload-item-2 的 `EventEmitter.observed` 政策）。

**驗證者的意見**

根因與 3 筆已驗證。原分析低估了對使用端的影響：Angular 無法條件式綁定 output，所以移除 flag 就拿走了執行期切換的能力；使用端（以及 MznUpload）必須在 `@if`/`@else` 分支裡重複寫卡片。決定時必須講明這個成本。它也依賴 upload-item-2 的 `EventEmitter.observed` 政策。

**待決問題**

問題：MznUploadPictureCard 有三個 React 沒有的 input（`downloadEnabled`、`zoomInEnabled`、`replaceEnabled`）；React 以是否傳入 `onDownload` / `onZoomIn` / `onReplace` 決定同樣的事。要用 listener 偵測取代這些 input 嗎？

選項：

1. 移除 input，用 `EventEmitter.observed` 偵測 listener。後果：3 筆修掉，規則與 React 相同。Breaking：三個綁定編譯失敗；output 變為 `EventEmitter`；執行期切換只能靠把卡片渲染在 `@if` / `@else` 分支達成（MznUpload 自己也需要兩個分支）。
2. 保留 input，記錄 deviation。後果：不破壞，執行期切換維持簡單；需要 `upload-picture-card | __api__ | input`，會藏住該元件未來所有 input diff，且 Angular 保留 React 沒有的 prop。

建議：若 `EventEmitter.observed` 模式獲得核可（upload-item-2），就移除這些 input，並與別名 output 的移除一起出貨，讓使用端只遷移一次。若現有畫面需要執行期切換，則保留並記錄 deviation。

---

### upload-1 靜態 `id` / `name` 留在 mznUpload host 上成為 HTML attribute

**涵蓋的 diff**

- 筆數：2（upload 2）
- kinds：attr
- stories：Id Name Binding
- 範例路徑：
  - `Id Name Binding //div[1]@id` react (none) / angular `<id>`
  - `Id Name Binding //div[1]@name` react (none) / angular storybookUpload

**根因**

Angular story 在 `<div mznUpload>` 上寫了靜態 attribute `id="storybook-upload-field"` 與 `name="storybookUpload"`；Angular 把值餵進 input，同時也把兩個 attribute 留在 host 上。React 解構 `id`/`name` 後只給隱藏的 input。host 因此與 input 的 id 重複，story 的 `<label for>` 會解析到 div。

**證據**

- `packages/ng/upload/upload.stories.ts:518-521`
- `packages/ng/upload/upload.component.ts:164-166`（host 沒有 attr reset）、210、219
- `packages/react/src/Upload/Upload.tsx:242-243,255,747`
- `packages/ng/upload/upload-item.component.ts:71-73`（先例：`'[attr.type]': 'null'`）

**修法**

在 MznUpload 的 host metadata 加上 `'[attr.id]': 'null'` 與 `'[attr.name]': 'null'`（與 upload-item 處理 `type` 的技巧相同）。同時讓 Angular story 對齊 React：拿掉多出來的 `mode`、`accept`、`[multiple]` 與投影的 `<span>`。

**要改的檔案**

- `packages/ng/upload/upload.component.ts`
- `packages/ng/upload/upload.stories.ts`

**對使用端的影響**

無（host div 失去重複的 id/name；`<label for>` 現在會指到 file input）。

**驗證方式**

Unit test：host 沒有 id/name attribute，input 有；`npm run parity -- upload`。

**共用根因**

無。

**驗證者的意見**

已驗證：靜態 id/name 留在 `[mznUpload]` host 上，與 input 綁定並存；React 只把兩者給 input。`[attr.x]: null` 是 upload-item 與 cropper-element 已在使用的技巧。唯一可觀察到的變化：`#id` selector 與 `getElementById` 現在會取到 input 而不是 host，這同時消除了重複的 id。

此 cluster 不需要決定。

---

### upload-2 Playground 兩邊在不同載入狀態被截圖（React "Loading..."、Angular 已載入）

**涵蓋的 diff**

- 筆數：7（upload 7）
- kinds：attr、style、tag、extra
- stories：Playground
- 範例路徑：
  - `Playground /@class` react (none) / angular mzn-upload
  - `Playground //#text[0]` react #text ("Loading...") / angular div
  - `Playground /#height` react 22px / angular 224px

**根因**

兩邊 story 都用 `fetch('https://rytass.com/logo.png')` 預載一個檔案。React 在等待期間渲染 `<div>Loading...</div>`，這立刻就滿足 harness 的「root 有內容」等待條件；Angular 在載入完成前什麼都不渲染，所以 harness 會等到 fetch 完成。Harness 只對 resourceType `image` 的遠端請求做 stub，不含 `fetch`，也從不等待它。

**證據**

- `packages/react/src/Upload/Upload.stories.tsx:308-342`
- `packages/ng/upload/upload.stories.ts:30-45,64-84`
- `tools/parity/compare.ts:137-151`（`stubRemoteImage`：只處理 image）
- `tools/parity/compare.ts:165-190`（等待條件：`host.firstElementChild`）
- `tools/parity/.out/upload/playground.react.json`（div > "Loading..."）

**修法**

在 Angular 的預載 stories 鏡像 `<div>Loading...</div>`；在 `stubRemoteImage` 對以 fetch 請求的遠端圖片 URL 做 stub；並在 `snapshotStory` 加一個 settle 步驟，等進行中的 stub 請求完成後才截圖。少了這個等待，被比對的狀態仍取決於時序。Upload 真正被比對之後，預期會出現新的 diff。

**要改的檔案**

- `packages/ng/upload/upload.stories.ts`
- `tools/parity/compare.ts`
- `packages/react/src/Upload/Upload.stories.tsx`

**對使用端的影響**

無。

**驗證方式**

連續跑三次 `npm run parity -- upload`：playground、basic、preloaded-image-from-url 的 snapshot 每次兩邊都必須含有 `.mzn-upload-item` 或 picture card，且 diff 數相同。

**共用根因**

`tools/parity/compare.ts` 的 `stubRemoteImage`（只處理 resourceType image）與 snapshot 的等待條件。

**驗證者的意見**

根因與 7 筆已驗證（React 回傳 `Loading...`、Angular 什麼都不渲染、等待條件略過 `story-*` host、只有 resourceType image 被 stub）。原修法不完整：`snapshotStory` 裡沒有任何東西會等 fetch，而等待條件在 placeholder 出現時就通過，所以「stub 加鏡像 placeholder」仍會在 loading 與 loaded 之間競速。

**待決問題**

問題：Upload 的 Playground（以及 Basic，見「報告看不到的差異」）透過網路預載檔案，所以 harness 截到的 React 是 "Loading..."、Angular 是載入後。要怎麼讓這些 story 可以比對？

選項：

1. 只在 Angular story 鏡像 Loading placeholder。後果：7 筆消失，不改 harness 也不改 React，但兩邊被比對的都是 "Loading..."：Upload 的 list UI 仍未被測到，結果也取決於網路時序。
2. Harness：也對以 fetch 請求的遠端圖片 URL 做 stub。後果：延伸既有的 `stubRemoteImage` 規則（本來就是為這個 URL 寫的）；兩邊在截圖前都到達已載入狀態。屬於 harness 變更；會浮現新的、真實的 Upload diff。
3. Stories：在 React、Angular、Vue 都於本地建立預載的 File。後果：不改 harness 就能 deterministic，但要改 React stories（3 個）與它們的鏡像；同樣會浮現新的 Upload diff。

建議：在 harness stub fetch 並鏡像 placeholder。它重用既有規則、不動 React，也終於讓 Playground 與 Basic 比對到真正的 Upload DOM。依驗證者的意見，這個做法必須同時包含 `snapshotStory` 的 settle 等待，否則仍會競速。

---

### uploader-1 Angular 專屬 `fillWidth` input 控制了 React 一律會加的 class

**涵蓋的 diff**

- 筆數：1（uploader 1）
- kinds：input
- stories：`__api__`
- 範例路徑：`input.fillWidth` react missing / angular present

**根因**

React 只要 `type !== 'button'` 且 mode 是 dropzone 就加上 `mzn-uploader--fill-width`。Angular 則還要額外的 `fillWidth` input（預設 false）為 true 才加；MznUpload 會替自己的 uploader 設定它。因此獨立使用的 Angular dropzone uploader 也少了 React 會渲染的 class（報告看不到：Playground story 是 `basic`）。

**證據**

- `packages/react/src/Upload/Uploader.tsx:364-370`
- `packages/ng/upload/uploader.component.ts:173-174,248-254`
- `packages/ng/upload/upload.component.ts:181,218,571-573`

**修法**

移除 `fillWidth` input，照 React 以 `type() !== 'button' && isDropzone()` 套用 class，並拿掉 MznUpload 內兩個 `[fillWidth]` 綁定與 `mainUploaderFillWidth`（結果不變：只有 `list` 與 card-wall-top 是 dropzone）。

**要改的檔案**

- `packages/ng/upload/uploader.component.ts`
- `packages/ng/upload/upload.component.ts`

**對使用端的影響**

`mznUploader` 上的 `[fillWidth]` 綁定會編譯失敗；沒有設定它的獨立 dropzone uploader 會變成全寬，與 React 相同。

**驗證方式**

Unit test：dropzone host 不需任何 input 就有 `mzn-uploader--fill-width`；`npm run parity -- uploader` 與 `-- upload`。

**共用根因**

無。

**驗證者的意見**

已驗證：`Uploader.tsx:364-370` 以 `type !== 'button' && isDropzone` 套用 class；Angular 另外要求 `fillWidth()`。移除後 MznUpload 的結果不變（只有 list 與 card-wall 頂端的 uploader 是 dropzone）。兩邊的 Uploader story 檔都沒有 dropzone story，所以 DOM 差異沒有被回報。

**待決問題**

問題：MznUploader 有一個 React 沒有的 `fillWidth` input；React 一律讓 dropzone uploader 全寬，Angular 只有在 `[fillWidth]="true"` 時才是。要移除這個 input 並跟隨 React 嗎？

選項：

1. 移除 input，dropzone 一律全寬。後果：1 筆修掉，隱藏的 DOM 差異也修掉。Breaking：`[fillWidth]` 綁定編譯失敗；沒設定它的獨立 dropzone uploader 變寬。
2. 保留 input，記錄 deviation。後果：不破壞；需要 `uploader | __api__ | input`（藏住未來的 input diff），且 Angular 預設的 dropzone 仍比 React 的窄。

建議：移除 input。它是 Angular 自己發明的，而且它的預設值讓 Angular 的 dropzone 看起來與 React 不同。

---

### cropper-1 React Cropper wrapper 的型別帶了整個 `CropperPropsBase`，實際只用 `size`

**涵蓋的 diff**

- 筆數：11（cropper 11）
- kinds：input、output
- stories：`__api__`
- 範例路徑：
  - `input.imageSrc` react present / angular missing
  - `input.aspectRatio` react present / angular missing
  - `output.cropChange` react present / angular missing

**根因**

React 匯出的 `CropperPropsBase` 裝的是 CropperElement 的 props，而 `CropperProps` 是由它組成的；`Cropper` 只使用 children、className、component、size，其餘全部 spread 到 DOM 上。Harness 對 Cropper 會同時讀 `CropperPropsBase` 與 `CropperProps`，所以 11 個都被算進去。Angular 的 MznCropper 只公開 `size`，是正確的。

**證據**

- `packages/react/src/Cropper/typings.ts:7-64`
- `packages/react/src/Cropper/Cropper.tsx:46,83-115`
- `packages/react/src/Cropper/CropperElement.tsx:33-38`
- `tools/parity/api.ts:1121-1150`（每個存在的 candidate 都會貢獻）
- `packages/vue/cropper/cropper.types.ts:37,93` 與 `cropper.vue:29-32`

**修法**

拆分 React interface：`CropperPropsBase` 只留 `size` 與 `children`；新增 `CropperElementPropsBase extends CropperPropsBase` 承接 11 個 element props，供 CropperElementProps 與 `cropperProps` 使用。Vue 鏡像同樣的拆分，並從 `cropper.vue` 拿掉沒有作用的 props。Angular 不需要改。

**要改的檔案**

- `packages/react/src/Cropper/typings.ts`
- `packages/react/src/Cropper/Cropper.tsx`
- `packages/react/src/Cropper/CropperElement.tsx`
- `packages/react/src/Cropper/index.ts`
- `packages/react/src/index.ts`
- `packages/vue/cropper/cropper.types.ts`
- `packages/vue/cropper/cropper.vue`
- `packages/vue/cropper/cropper-element.types.ts`
- `packages/vue/cropper/cropper-modal.types.ts`
- `packages/vue/cropper/index.ts`

**對使用端的影響**

`@mezzanine-ui/ng` 無影響。React 與 Vue：匯出的 `CropperPropsBase` 縮減為 size/children，用它來標註 `cropperProps` 或 element props 型別的程式必須改用新型別；把 imageSrc 或 crop callback 傳給 `<Cropper>`（在那裡本來就沒有作用）會變成型別錯誤。

**驗證方式**

`yarn check`（React 與 Vue 型別可編譯）、`npm run parity -- cropper`（只剩 `input.component`）、`npm run parity -- cropper-element` 與 `yarn parity:vue -- cropper` 維持乾淨。

**共用根因**

無。

**驗證者的意見**

根因已驗證，但原分析寫的修法一筆 diff 都消不掉：`api.ts` 會依名稱合併每個存在的 candidate，而 `CropperPropsBase` 本身就裝著那 11 個 props，只收窄 `CropperProps` 它們還是在。必須拆分匯出的 interface，這也會動到 CropperElementProps、`CropperModalProps.cropperProps`，以及 runtime props 宣告了它們的 Vue Cropper。

**待決問題**

問題：React 的 `<Cropper>` wrapper 在型別上接受 imageSrc、aspectRatio、minWidth、crop callback 等，但實際上忽略它們並 spread 到一個 div 上。Angular 的 MznCropper 只有 `size`，造成 11 筆 API diff。要改哪一邊？

選項：

1. 拆分 React（與 Vue）的 props interface。後果：不改 Angular 就能消掉 11 筆。匯出的 `CropperPropsBase` 縮減為 size/children，其餘由新的 `CropperElementPropsBase` 承接：對 import `CropperPropsBase` 的 React 與 Vue 使用者是型別層級的 breaking，Vue 的 Cropper 也會失去沒有作用的 runtime props。
2. 記錄 deviation。後果：`cropper | __api__ | input` 與 `| output` 列；它們會藏住 cropper 未來所有 API diff。
3. 在 MznCropper 加上 11 個沒有作用的 input/output。後果：diff 消失，但 Angular 多出什麼都不做的 API。

建議：拆分 React interface。這些 props 在該元件上沒有作用，所以錯的是 React 這一邊。只收窄 `CropperProps` 不夠，因為 harness 也會讀 `CropperPropsBase`。

---

### cropper-2 多型 `component` prop 沒有對應的 Angular input

**涵蓋的 diff**

- 筆數：2（cropper 1、cropper-element 1）
- kinds：input
- stories：`__api__`
- 範例路徑：
  - cropper `input.component` react present / angular missing
  - cropper-element `input.component` react present / angular missing

**根因**

React 的 props factory 加入 `component` 來選擇渲染的 tag（Cropper：'div' | 'span'；CropperElement：只有 'canvas'）。Angular 元件使用 attribute selector，使用端直接寫 tag 來選擇（`<span mznCropper>`）；input 無法改變 host 的 tag，而 CropperElement 的 canvas 是固定的。這不在 skill 明列的例外之中，所以 diff 留著。

**證據**

- `packages/react/src/Cropper/Cropper.tsx:83-88,100`
- `packages/react/src/Cropper/typings.ts:4-5`
- `packages/react/src/Cropper/CropperElement.tsx:33-38,67,1190`
- `packages/ng/cropper/cropper.directive.ts:25-27`
- `tools/parity/api.ts:184-196`（`SKIP_PROP_NAMES`）

**修法**

沒有任何元件變更能消掉它。要嘛在 `tools/parity/api.ts` 對 Angular target 略過 `component`（如同略過 prefix/suffix；Vue 必須繼續比對它），要嘛逐元件記錄 deviation 列。

**要改的檔案**

- `tools/parity/api.ts`
- `DEVIATIONS.md`
- `.claude/skills/architecting-angular-components/SKILL.md`

**對使用端的影響**

無。

**驗證方式**

`npm run parity -- cropper` / `-- cropper-element`；`yarn parity:vue -- cropper` 必須仍會比對 `component`。

**共用根因**

`tools/parity/api.ts` 的 `SKIP_PROP_NAMES`（`input.component` 出現在 5 個元件）。

**驗證者的意見**

已驗證：`component` 透過 factory 型別進入 React 的 API 表面；五份報告帶有 `input.component`（button、cropper、cropper-element、floating-button、typography）。Angular input 無法改變 host tag，而 `SKIP_PROP_NAMES` 目前不分 target，所以「只對 Angular 略過」是新的 harness 程式碼。

**待決問題**

問題：React 的多型 `component` prop（5 個元件，此處是 Cropper 與 CropperElement）無法成為 Angular input：使用 attribute selector 時，使用端直接選擇 host tag。`input.component` 這筆 diff 要怎麼結案？

選項：

1. Harness 規則：在 Angular target 略過 `component`。後果：`tools/parity/api.ts` 內一條有文件的規則，就能消掉全部 5 個元件的 diff；必須只限 Angular，因為 Vue 會鏡像 `component`。
2. 每個元件一列 deviation。後果：五列 `<c> | __api__ | input`；每一列都會藏住該元件所有其他 input diff。
3. 加一個沒有作用的 `component` input。後果：diff 消失，但該 input 無法改變 host tag，會是誤導人的 API。

建議：只限 Angular 的 harness 規則，並在架構 skill 中記為第四個明列的例外。它與 prefix/suffix 屬於同一類，也避免了寬的 deviation 列。

---

### cropper-element-1 裁切尺寸標籤在 React 寬 1/64 px（文字被拆成多個 text node）

**涵蓋的 diff**

- 筆數：4（cropper-element 4）
- kinds：style
- stories：Basic、With Aspect Ratio
- 範例路徑：
  - `Basic //div[0]/span[1]#width` react 50.0312px / angular 50.0156px
  - `Basic //div[0]/span[1]#transform` react `matrix(1, 0, 0, 1, -50.0312, -20)` / angular `matrix(1, 0, 0, 1, -50.0156, -20)`

**根因**

同樣的文字（`1 × 1 px`）、同樣的字型，寬度剛好差 1/64 px。React 的 JSX `{w} ×{' '}{h} px` 產生五個 text node；Angular 把一個字串 interpolate 成一個 node。每個 text node 的寬度各自被對齊到 layout unit，這與差值吻合；transform（translate -100%）跟著寬度走。原分析註明這是從 DOM tree 推論，未經實測；驗證者之後做了實測（見下）。

**證據**

- `packages/react/src/Cropper/CropperElement.tsx:1200-1211`
- `packages/ng/cropper/cropper-element.component.ts:101-110,260`
- `tools/parity/.out/cropper-element/basic.react.json` / `basic.ng.json`（`span.mzn-cropper__tag`）
- `tools/parity/normalize.ts:243-252`（text run 會為了文字內容合併，但不會為了寬度合併）

**修法**

建議：在 React 把標籤文字渲染為單一字串（``{`${w} × ${h} px`}``），讓兩邊都產生一個 text node。替代做法：在 harness 加 sub-pixel 容差，或把 Angular 的文字拆成多個 node。

**要改的檔案**

- `packages/react/src/Cropper/CropperElement.tsx`
- `packages/vue`（cropper element，如果它也拆了文字）

**對使用端的影響**

無（1/64 px）。

**驗證方式**

先在真實瀏覽器量測：span 內一個 text node 與五個 text node 時的 `getBoundingClientRect().width`；再跑 `npm run parity -- cropper-element`。

**共用根因**

JSX text node 拆分對上 Angular 的單一 interpolation；可能也能解釋其他 sub-pixel 的 `style width` diff。

**驗證者的意見**

已在 headless Chromium 的空白頁以相同字型與 padding 實測：`1 × 1 px` 作為一個 text node 寬 42.0156px，作為 React 的五個 node 寬 42.0312px；加上 8px padding 剛好是 50.0156 對 50.0312。信心為 high。這個差異是真實的瀏覽器 layout，不是 harness 產生的（category 標為 harness-artifact，但實際上是瀏覽器行為）。

**待決問題**

問題：cropper 的尺寸標籤差 1/64 px，因為 React 把文字寫成五個 JSX text node，Angular 寫成一個。沒有人看得出來，但它是 4 筆 diff。要怎麼結案？

選項：

1. React：輸出一個 template string。後果：packages/react 內一行修改，沒有可見變化；兩邊都把文字當成一個 run 來排版。
2. Harness：容許 width/height/transform 的 sub-pixel 差異。後果：一條全域規則，可能也清掉其他地方類似的 diff，但可能藏住真正的 sub-pixel regression。
3. Angular：把文字拆成多個 node。後果：不改 React 也不改 harness，但 template 被扭曲，只為了重現一個捨入現象。

建議：React 的一行修改。沒有行為變化，也不新增遮蔽規則。原建議要求先在瀏覽器確認根因；驗證者已完成該量測。

---

### cropper-element-2 單一 slider handle 在 React 標為 "Slider Handler -1"，Angular 為 "Slider Handler"

**涵蓋的 diff**

- 筆數：2（cropper-element 2）
- kinds：attr
- stories：Basic、With Aspect Ratio
- 範例路徑：`Basic //div[0]/div[2]/div[0]/div[1]/div[2]/div[0]@aria-label` react "Slider Handler -1" / angular "Slider Handler"

**根因**

這筆 diff 來自 cropper 內嵌的 Slider。React Slider 以 `Slider Handler ${index}` 組出 label，單值 slider 使用 index -1，把內部 index 洩漏到 accessible name。Angular 的 slider 對單一 handle 寫死 `'Slider Handler'`（range 則是 `0` / `1`）。slider 的報告裡同樣的 diff 出現 4 次。

**證據**

- `packages/react/src/Slider/Slider.tsx:207,231`
- `packages/ng/slider/slider.component.ts:135,154,174-175`
- `packages/ng/cropper/cropper-element.component.ts:113-123`
- `tools/parity/.out/slider/report.txt:54-58,104-113`

**修法**

建議：在 React Slider 讓單一 handle 的 label 不帶 index（`index < 0 ? 'Slider Handler' : ...`），Vue 鏡像。替代做法：把 `-1` 抄進 Angular 的 slider。

**要改的檔案**

- `packages/react/src/Slider/Slider.tsx`
- `packages/vue`（slider）
- `packages/ng/slider/slider.component.ts`

**對使用端的影響**

修 React：React 單值 slider 的螢幕閱讀器使用者聽到 "Slider Handler" 而不是 "Slider Handler -1"；查詢該 label 的測試必須更新。走 Angular 替代做法：Angular 多出 "-1"。

**驗證方式**

針對 label 的 Slider unit test；`npm run parity -- slider` 與 `-- cropper-element`。

**共用根因**

`packages/react/src/Slider/Slider.tsx:231` 對上 `packages/ng/slider/slider.component.ts:174`（slider 家族）。

**驗證者的意見**

已驗證：`Slider.tsx:231` 由 index 組出 label（單值為 -1）；Angular 寫死 `Slider Handler`；Vue 照抄 React（`` `Slider Handler ${handle.index}` ``），所以修 React 需要同步鏡像到 Vue。slider 的報告裡同樣的 diff 出現 4 次。

**待決問題**

問題：單值 Slider 的 handle 在 React 的 aria-label 是 "Slider Handler -1"（洩漏內部 index），在 Angular 是 "Slider Handler"。這出現在 slider 與 cropper-element。哪個 label 是基準？

選項：

1. 修 React（與 Vue）為 "Slider Handler"。後果：slider 與 cropper-element 的 diff 消失；packages/react 的 accessible name 有變更。
2. 把 "Slider Handler -1" 抄進 Angular。後果：只改 Angular 就能消掉 diff，但 Angular 會開始唸出 "minus one"。
3. 記錄 deviation。後果：slider 與 cropper-element stories 的 `attr` 列；它們會藏住這些 story 裡所有其他 attribute diff。

建議：修 React。"-1" 是出現在 accessible name 裡的實作細節，所以看起來有錯的是 React 這一邊。

## 未涵蓋的 diff

無。

- unaccounted：無。
- accounting 落差：無。七個元件的實際筆數與已歸因筆數全部相符（upload-item 43/43、upload-picture-card 33/33、upload 9/9、uploader 1/1、cropper 12/12、cropper-element 7/7、media-preview-modal 1/1）。

## 報告看不到的差異

### 分析的 observations

1. `DEVIATIONS.md:20` 格式錯誤：`upload | **missing** | style` 被解析為 component=upload、story=missing、kind=style，什麼都沒抑制；它描述的 deviation（upload-item 錯誤訊息在 host 內）於 2026-04-14 核可，但所有 diff 仍被回報。
2. `DEVIATIONS.md:16-19`（`upload | __api__ | input` / `output`）抑制了 Upload 的每一筆 API diff，而不只是文件記載的四筆。被藏住且沒有文件的有：`output.change` 在 Angular 缺少（它叫 `filesChange`，`upload.component.ts:438`）、`output.filesChange` 多出、`output.fileSelect` 多出（舊別名，`upload.component.ts:459`）。
3. `DEVIATIONS.md:30`（`media-preview-modal | __api__ | input`）文件只寫了一個預設值，但因為 kind 是 `input` 而不是 `default`，它抑制了所有 input diff：`backdropClassName` 與 `container` 在 React 存在（`MediaPreviewModal.tsx:26`、`useModalContainer.tsx:16`），在 `packages/ng/media-preview-modal/media-preview-modal.component.ts` 缺少。
4. Upload 的 Basic 與 Preloaded Image From Url stories 回報 0 筆 diff，卻完全沒比對到 Upload：兩邊都在預載完成前被截圖（React 載入中回傳空 fragment，`Upload.stories.tsx:557-559` 與 `731-733`；Angular 是 `@if (!isLoading())`），所以只比對了標題。帶檔案的 Upload 其 list / cards / card-wall DOM 實際上從未被比對；upload-2 修好後應預期出現新的 diff。
5. MznUpload 對 list item 傳入 `[errorMessage]`、`[errorIcon]`、`[fileName]` 與 `(cancel)`（`upload.component.ts:308-325`）；React Upload 一個都沒傳給 UploadItem（`Upload.tsx:659-671`），所以 list 模式下 React 永遠不顯示逐檔錯誤訊息，Angular 會顯示。任何報告都看不到。
6. Angular 的 `UploadFile`（`packages/ng/upload/upload-file.ts`）有 React 的 UploadFile 沒有的必填 `name` 與 `thumbnailUrl`，並缺少 React 的 `errorIcon`（`Upload.tsx:36-73`）。API harness 只比對元件 props，不比對這些 interface。
7. MznUpload 透過一份私有的精簡複本 `MznUploadMediaPreviewModal` 做預覽（`packages/ng/upload/media-preview-modal.component.ts`：backdrop 加一張圖，沒有導覽，有自己的 Escape listener），而 React Upload 使用真正的 MediaPreviewModal（`Upload.tsx:836-842`）。因為每個 story 裡預覽都是關閉的，所以看不到。
8. MznUploadItem 計算了 `_isTruncated`（`upload-item.component.ts:293,370-383`）卻從未使用：React 用 Tooltip 包住檔名，截斷時顯示完整名稱（`UploadItem.tsx:292-307`）；Angular 沒有 tooltip。
9. upload-item 除了回報的 9 筆之外還有潛在的 cursor 差異：trash icon 永遠是 `[clickable]="true"`（`upload-item.component.ts:171`），而 React 只有在傳入 onDelete 時才是 pointer；download icon 在 Angular 永遠不是 clickable，但 React Upload 一律傳 onDownload。
10. 所有 media-preview-modal stories，以及 cropper 的 With Button / With Uploader stories，都是在 modal 關閉時被截圖，所以只比對了觸發按鈕；modal 內容（導覽、分頁、cropper modal 版面）從未被 diff。CropperModal 的 API（CropperModalProps 對上 MznCropperModal / MznCropperModalService）完全沒被比對：harness 把 React 的 `Cropper` 配對到 `cropper.directive.ts`。
11. Attribute-selector host 上的靜態字串 input 會留成 HTML attribute（例如 `<div mznUpload>` 上的 `mode="list"`、`accept="image/*"`）；harness 只看通用名稱（id、name、type、title、value ...），所以這種洩漏只在 id/name 的情況被回報。
12. Angular 的 Id Name Binding story 與 React 的差異不只回報的兩個 attribute：它多傳了 `mode`、`accept`、`[multiple]="false"`，投影了一個 MznUpload 從不渲染的 `<span>`（沒有 ng-content），並透過 Angular 專屬的 `(fileSelect)` output 記錄，而不是在 input ref 上掛原生 change listener（`upload.stories.ts:516-530` 對上 `Upload.stories.tsx:475-487`）。
13. cropper-element stories 是以 harness 的 1x1 px placeholder 圖片比對（裁切標籤顯示 `1 × 1 px`），所以真實圖片的裁切區域幾何沒有被 parity 檢驗到。

### 驗證者的 notes

1. 從 `diffs.json` 重新計數：upload-item 43、upload-picture-card 33、upload 9、uploader 1、cropper 12、cropper-element 7、media-preview-modal 1，合計 106。14 個 cluster 加總為 106，沒有重複計算，也沒有未涵蓋的 diff。
2. 有一個政策問題橫跨 upload-item-2 與 upload-picture-card-4：`@Output() EventEmitter` + `.observed` 是否為鏡像 React「是否有傳 handler」判斷的核可做法。目前只有一個先例（`packages/ng/description/description-content.component.ts:72,104-109`）。在動任一個修正之前，問一次就好。
3. upload-item-2、upload-picture-card-3、upload-picture-card-4 都會改寫 `upload-item.component.ts` 與 `upload-picture-card.component.ts` 裡相同的 output 宣告，而 MznUpload 的 template 綁定了別名與三個 Enabled input。把它們規劃成同一個 change set，否則 `.observed` 的判斷也必須涵蓋別名（`delete.observed || deleted.observed`）。
4. upload-item-1：sibling 插入這個選項沒有在此實際執行（唯讀任務）。它的依據是 Angular 文件記載的行為（元件自己的 `ViewContainerRef` 會把 view 插在 host 元素之後），以及 `packages/ng/navigation/navigation-anchor-outlet.directive.ts:77` 的 `createEmbeddedView` 先例。在 spec 與 parity 重跑證明之前，視為 medium 信心。
5. cropper-element-1 是用一次性的 headless Chromium 在空白頁量測（沒有 Storybook、沒有動 repo 檔案）。腳本在 （一次性腳本，未保留）。使用真實裁切尺寸時差距可能是 2/64 px（`320 × 240 px` 實測 75.5938 對 75.625）。
6. upload-2：Angular 的 Playground snapshot 目前會等待對 `https://rytass.com/logo.png` 的真實請求（最長到 15 秒的等待上限），所以現在的 upload 報告取決於網路。Basic 與 Preloaded Image From Url 有同樣的 loading 分支（`Upload.stories.tsx:556,723`；`upload.stories.ts:230-317,597-642`）。
7. 分析中關於寬 deviation 列的 observations 已抽查，成立：`upload | __api__ | output` 藏住了 `output.change`（Angular 叫 `filesChange`，`upload.component.ts:438`）與 Angular 專屬的 `fileSelect`（`:459`）；`media-preview-modal | __api__ | input` 藏住了缺少的 `backdropClassName` 與 `container` input。
8. cropper-2 依賴 cropper-1：React interface 拆分之後，`input.component` 是 cropper 唯一剩下的 API diff，所以這兩個決定可以一起問。
