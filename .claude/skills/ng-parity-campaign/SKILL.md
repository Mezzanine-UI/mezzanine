---
name: ng-parity-campaign
description: >-
  The plan for bringing the Angular port (packages/ng) to zero React parity
  diffs: the owner's decisions, the ordered work packages with their status,
  the breaking-change inventory, what the parity report cannot show, and the
  per-family root-cause appendices. Use before any work on Angular parity diffs
  ("修 angular parity diff", "繼續 parity", "下一個 parity 工作包", "parity 還剩
  多少"), before adding a DEVIATIONS.md row or a tools/parity rule, before
  renaming or removing an Angular input/output to match React, and when writing
  release notes for an rc that carries these changes.
---

# Angular parity campaign

目標：讓 `yarn parity:all` 對 Angular 回報 0 diff，而且每一筆都是靠修正歸零，不是靠解釋。

起點：2026-12-23，main `0255d0f5` 加上 PR 578，共 1,373 筆、分布在 72 個元件。分析把它們歸成 191 個根因 cluster、78 個工作包；擁有者同一天回答了 33 題決策。

完成定義：報告 0 diff，加上每個互動／浮層元件一張開啟狀態的真實瀏覽器檢查表（見 `decisions.md` 的 P-02）。

## 檔案

| 檔案                                                         | 內容                                                             | 什麼時候讀                    |
| ------------------------------------------------------------ | ---------------------------------------------------------------- | ----------------------------- |
| [`decisions.md`](decisions.md)                               | 擁有者的決定（D-xx、P-xx）、動工前要問的事（O-xx）、要先量測的事 | 每次開工前                    |
| [`work-packages.md`](work-packages.md)                       | 路線圖、每個工作包的狀態、門檻、做法與驗證                       | 挑下一件事、回報進度          |
| [`breaking-changes.md`](breaking-changes.md)                 | 破壞性變更對照表，release note 的來源                            | 做破壞性變更、寫 release note |
| [`beyond-the-report.md`](beyond-the-report.md)               | 報告看不到的事：瀏覽器檢查表、行為缺口、後續提案、風險           | 宣告某元件完成前              |
| [`families/`](families/)                                     | 13 份根因附錄，每個 cluster 的證據、要改的檔案、驗證方式         | 動手修某個 cluster 前         |
| [`analysis/triage-result.json`](analysis/triage-result.json) | 分析的原始結果（見下方說明）                                     | 核對筆數、追查 cluster 的來源 |

附錄寫於決策之前。附錄裡的「選項」與「建議」和 `decisions.md` 不同時，以 `decisions.md` 為準。

`analysis/triage-result.json` 是產生附錄與工作包時的原始資料，同樣寫於決策之前，不回頭改寫：

- `.families[].clusters`：191 個 cluster 的摘要，`n` 是筆數，加總 1,373。
- `.work.packages`：原有的 78 個工作包（WP-01 到 WP-78）；`.work.sharedRoots`、`.work.phases` 是當時的共用根因與階段。
- `.decisions`：當時交給擁有者的決策題；`.critic`：當時列出的缺口、風險與流程問題。
- WP-00 與 WP-79 到 WP-87 不在這份 JSON 裡，它們由擁有者的決定衍生，定義寫在各自的卡片上。

## 開工流程

1. 讀 `decisions.md`。
2. 在 `work-packages.md` 挑一個工作包：依賴都已合併、門檻是「可直接動工」。順序照路線圖；同一階段內可以挑任何不被擋住的。
3. 門檻寫「動工前要問」時，先問擁有者並等回答。列出選項與各自的後果，建議與理由分開寫。回答之後把結果記進 `decisions.md`（從「待確認事項」移到決策區）。
4. 門檻寫「先量測」時，先做量測。結果與預期不同就停下來回報，不要改走別的做法。
5. 讀該工作包列出的 cluster 在 `families/` 的段落，確認證據仍然成立（程式碼可能已經變了）。
6. 照 `.claude/skills/fixing-mezzanine/` 的流程實作與驗證，再加上下一節的規則。
7. 合併後更新 `work-packages.md` 的狀態與數字；破壞性變更同步更新 `breaking-changes.md`。

## 這次 campaign 額外的規則

這些規則來自擁有者的決定，疊加在 `fixing-mezzanine` 之上。

**Baseline（P-05）**

- baseline 只存在本機（`tools/parity/.baseline/`，不進 git）。每個 PR 動工前，在 main 的分岔點跑 `yarn parity:all --save-baseline` 重錄。
- PR 內文寫出 baseline 的 commit。

**新增 diff 的判定（P-04）**

- `--baseline` 報告裡的每一筆 new 都要在 PR 內文標成三類之一：「回歸」「解開遮蔽」（外層修好後內層第一次被比到）「路徑位移」（結構改變讓後面節點的路徑不同）。
- 只有「回歸」算失敗，一筆都不行。
- 解開遮蔽的 diff 要寫明由哪個工作包接手。

**動到共用程式碼時**

- 動到共用內部元件（popper、backdrop、transition、portal、text-field、button、tag、select-trigger、icon、typography）或 `packages/core`：跑整輪 `yarn parity:all --baseline` 與 `yarn parity:vue:all`，兩個總數都寫進 PR。
- 動到 `packages/react` 或 `packages/core`：這是跨框架修正。同一個 PR 內含 react、vue、ng 三邊，commit 順序 core → react → vue → ng，並附 `yarn parity:vue` 為 0 的結果。

**Harness 規則與 deviation 列**

- 每一條新的 `tools/parity` 規則、每一列 `DEVIATIONS.md` 都要有擁有者核可。已核可的清單在 `decisions.md`（D-04、D-06、D-07、D-08、D-09、D-18、D-23、D-26、D-31、D-33、D-34、P-06、P-07）；清單以外的一律先問。
- harness 規則要限定 target（多數只作用於 ng），在 `tools/parity/__tests__/` 補測試，合併前跑 `yarn parity:vue:all` 確認 Vue 仍是 0。
- harness 變更排在依賴它的元件修正之前。同一批 harness 工作收在同一個 PR（P-11），PR 內文分工作包列出各自的結果。
- API 類的 deviation 列必須指名成員（D-06）。在名稱比對完成之前，不新增任何 API 列。

**不可以用來歸零的做法**

下列做法會讓數字變 0 但差異還在，除非 `decisions.md` 明列，否則不用：

- 粗粒度的 deviation 列。
- 讓 harness 略過 `@deprecated` 成員。
- 把欄位改成 React 名稱、用 alias 保留舊的綁定名。
- 用 `model()` 讓 `xxxChange` 不被計入。
- 宣告但從不 emit 的 output、沒有作用的 input。
- 只改 story 讓元件的缺口不再被觸發，或在 Angular story 手寫 React 由元件產生的包裝節點。
- 全域的次像素容差。

**記錄歸零的方式**

每個 cluster 完成時，在 `work-packages.md` 標記它是怎麼歸零的：修正、story 對齊、核可的 deviation 列、核可的 harness 規則。後兩類另外計數。

**宣告元件完成之前**

互動或浮層元件要先填完開啟狀態的瀏覽器檢查表（模板與元件清單在 `beyond-the-report.md`）。報告 0 diff 不涵蓋開啟後的 DOM、鍵盤行為、預設值與子元件 API。

**併行與 PR 切法（P-08、P-12）**

一次只有一個 session 做會跑 Storybook 的工作。小型、可直接動工、彼此沒有依賴的工作包合併成一個 PR，每個元件一個 commit（P-12）。其餘元件修正一個元件或一個共用根因一個 PR；政策類變更每條政策一個 PR；harness 的工作同一批收在同一個 PR（P-11）。

## 數字會先升後降

下列工作會讓總數上升，這是預期中的：

- DEVIATIONS 改成比對成員名稱（約 +55）。
- 補上 5 個元件的 API 比對。
- harness 攔截 fetch 後，Upload 帶檔案的 DOM 第一次被比到。
- 外層結構修好後，內層第一次被比到（全報告最多有 247 個這樣的截斷點）。

回報進度時把「這次修掉幾筆」和「這次浮出幾筆」分開講。

## 維護這份計劃

- 狀態只寫在 `work-packages.md`，不要在別處另記一份。
- 擁有者做了新決定：寫進 `decisions.md`，註明日期與理由；理由沒說就寫「擁有者未說明」。
- 發現新的根因或新的待確認事項：加進 `work-packages.md` 或 `decisions.md` 的對應段落，不要只留在 PR 內文。
- 新的陷阱照舊寫進 `.claude/skills/fixing-mezzanine/pitfalls.md`。
- 附錄是分析當時的紀錄，不回頭改寫；事實有變就在工作包的卡片上註明。
