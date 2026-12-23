# 交接：計劃檔尚未完成的部分

這份檔案只在計劃檔寫完之前存在。全部完成後刪除它，並把 `SKILL.md` 檔案表中還沒有的檔案補齊。

最後更新：2026-12-23。

## 已完成

- `SKILL.md`：skill 主檔（流程、campaign 額外規則）。
- `decisions.md`：擁有者 2026-12-23 的 33 題決定、19 項待確認（O-xx）、要先量測的事。**所有其他檔案以它為準。**
- `families/*.md`：13 份根因附錄（191 個 cluster，合計 1,373 筆）。
- 根目錄 `CLAUDE.md`：Project Skills 清單加了一行指向本 skill。
- 分支：`docs/ng-parity-campaign`（從 `origin/main` 開）。

## 尚未完成

| 檔案                   | 狀態             | 怎麼完成                                                               |
| ---------------------- | ---------------- | ---------------------------------------------------------------------- |
| `work-packages.md`     | 未寫             | 見下方「工作包」                                                       |
| `breaking-changes.md`  | 由背景代理產生中 | 檔案出現後，對照 `decisions.md` 抽查；沒出現就照下方規格重寫           |
| `beyond-the-report.md` | 由背景代理產生中 | 同上                                                                   |
| 提交、推送、開 PR      | 未做             | 擁有者已同意（P-01）：提交到本分支並開 PR；PR 內文用英文，列出決策摘要 |
| memory 指標            | 未更新           | 把 `parity-harness-stabilize.md` 改成指向本 skill                      |

## 原始資料在哪裡

分析結果不在 repo 裡，放在本機（不會被暫存目錄清理掉）：

- `~/.claude/projects/-Users-travor-Desktop-rytass-mezzanine/parity-plan-work/result.json`
  - `.families[].clusters`：191 個 cluster 的摘要（`n` 是筆數）。
  - `.work.packages`：78 個工作包（`id`、`title`、`clusterIds`、`estDiffs`、`dependsOn`、`blockedByDecisions`、`effort`、`risk`、`rationale`）。
  - `.work.sharedRoots`、`.work.phases`、`.decisions`、`.critic`（gaps、risks、processQuestions）。
- 同一個資料夾的 `decisions-brief.md`：當時交給擁有者的題目全文。
- 工作包卡片的半成品（若背景代理有寫出來）：同一個資料夾的 `out/wp-part-A.md`、`wp-part-B.md`、`wp-part-C.md`；也可能還在暫存目錄的 `parity-plan/out/`。

## 工作包（`work-packages.md`）要長什麼樣

1. 開頭：起點數字（1,373；main `0255d0f5` 加 PR 578）、狀態圖例、進度總表（每階段的工作包數與筆數）。
2. 路線圖：階段 0 到 7，每階段列出工作包。階段分配如下。
   - 階段 0 前置：WP-00
   - 階段 1 Harness 與規則：WP-29、WP-79、WP-27、WP-28、WP-42、WP-80
   - 階段 2 不必再問的 Angular 修正：WP-01 到 WP-18、WP-20、WP-22 到 WP-26、WP-38 到 WP-41、WP-81
   - 階段 3 共用根因：WP-61、WP-62、WP-68、WP-63（WP-13、WP-09 是前置）
   - 階段 4 破壞性 API 批次：批 A（移除 deprecated 舊名）WP-32、33、34、46、50；批 B（output 改名）WP-30、31、35、36、37；批 C（移除自創 API、`.observed`、預設值）WP-10、44、45、47、48、49、51、52、53、54、82、85
   - 階段 5 功能補齊：WP-19、21、55、56、57、58、59、60、64、65、66、67、69
   - 階段 6 React／Vue 修正線：WP-70 到 WP-76
   - 階段 7 精確 deviation 列與收尾：WP-43、77、78、83、84
3. 索引表：每個工作包一列（編號、標題、階段、筆數、工作量、門檻、依賴、狀態）。
4. 每個工作包一張卡片，欄位：狀態、階段、筆數／工作量／元件、Cluster 與附錄、門檻（可直接動工／動工前要問 O-xx／先量測）、依賴、適用決策、做法（依決策定案的做法，不是選項）、使用端看得到的變化、風險與注意、驗證。

新增的工作包（不在 `result.json` 裡，因擁有者的決定而產生）：

- WP-00：PR 578 合併後在 main 重錄 baseline，記錄正式起點。
- WP-79：harness 補上 anchor／form／group／notifier／transition 的 API 檔名對應（P-07）。
- WP-80：`yarn parity:stories` 擴充到 Angular，補齊缺的 story 後進 CI（P-06）。
- WP-81：Section、PageHeader、FilterArea 的 size DI token（D-17，無 diff）。
- WP-82：預設值對齊 React 中未被其他工作包涵蓋的項目（D-16）。
- WP-83：開啟狀態的瀏覽器檢查表（P-02）。
- WP-84：規則文件更新（SKILL 命名表、CLAUDE.md、DEVIATIONS.md 說明）。
- WP-85：被粗粒度 deviation 列遮住的 API 差異，Input 以外（D-06）。

## 完成前必做的核對

- `result.json` 的 191 個 cluster id 每一個都恰好出現在一個工作包；筆數加總是 1,373。
- 每張卡片的做法與 `decisions.md` 一致。容易寫錯的地方：Tooltip 保留前綴（D-23）；deprecated 舊名現在移除（D-01）；`xxxChange` 移除、不用 `model()`（D-03）；`onClick` 對 `clicked`（D-04）；D-11／D-13 修 React，D-15 是 Angular 照抄；D-12 收窄型別；行為類變化先問（O-06 到 O-10）；類 3 的自創功能先問（O-01 到 O-05）。
- 檔案裡沒有本機絕對路徑、沒有人名（這個 repo 是公開的）。

## `breaking-changes.md` 與 `beyond-the-report.md` 的規格

若背景代理沒有產出，照下列章節重寫。

`breaking-changes.md`（release note 的來源），每節一張表（元件、現在、之後、使用端要做什麼、工作包、決策、狀態）：
移除 deprecated 舊名（D-01）；output 改名（D-03、D-04）；移除 Angular 自創 API（D-02 類 1、2，另列類 3 待確認）；以事件綁定取代布林 input（D-05）；預設值變更（D-16）；Input 被遮住的改名（D-06）；看得到的版面與 DOM 變化（D-14 版面類、D-17、D-20、D-21、D-22、D-24、D-25）；行為變化待確認（O-06 到 O-10）；React 與 Vue 的變更（D-11、D-12、D-13）。每個名稱都要在原始碼確認存在。

`beyond-the-report.md`：起點數字與為何先升後降；報告歸零不能證明的事；開啟狀態的瀏覽器檢查表（模板與元件清單）；沒有 diff 的行為缺口；harness 不比對的公開 API；React 與 Vue 的 bug（另案，D-28）；三套一起處理的後續議題（D-15）；後續提案（O-19）；風險與對策。來源是 `result.json` 的 `.critic` 與各附錄結尾的觀察段落。
