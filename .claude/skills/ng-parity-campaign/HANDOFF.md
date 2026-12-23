# 交接：計劃檔尚未完成的部分

這份檔案只在計劃檔完成之前存在。下列項目全部做完後刪除它。

最後更新：2026-12-23（背景產生工作在檢查階段被中斷，因為用量額度將滿）。

## 現況

所有檔案都已寫出並提交到分支 `chore/ng-parity-campaign-plan`（已推送）。尚未開 PR。

| 檔案                          | 內容狀態                                    | 檢查狀態                            |
| ----------------------------- | ------------------------------------------- | ----------------------------------- |
| `SKILL.md`                    | 完成                                        | 由撰寫者自己核對                    |
| `decisions.md`                | 完成：33 題決定、19 項待確認、11 項要先量測 | 逐題對照擁有者的回答寫成            |
| `families/*.md`               | 完成：13 份、191 個 cluster、1,373 筆       | 分析當時每個 cluster 都經過反向驗證 |
| `work-packages.md`            | 完成：86 張卡片、路線圖、索引               | **數量已核對，內容未檢查**（見下）  |
| `breaking-changes.md`         | 完成                                        | 反向檢查做完，改了 12 處            |
| `beyond-the-report.md`        | 完成                                        | **未檢查**                          |
| `analysis/triage-result.json` | 分析的原始結果                              | 原始資料                            |

`work-packages.md` 已用腳本核對過的事：191 個 cluster id 每一個恰好出現在一張卡片；筆數加總 1,373；78 個原有工作包的筆數與原始結果一致。

## 還沒做的事

1. **檢查 `work-packages.md` 的 86 張卡片。** 逐張對照 `decisions.md`，確認「做法」是擁有者選的做法、「門檻」沒有把待確認事項當成已決定。容易寫錯的地方：
   - Tooltip 保留前綴（D-23）。
   - deprecated 舊名現在移除（D-01）。
   - `xxxChange` 移除，不用 `model()`（D-03）。
   - `onClick` 對 `clicked`（D-04）。
   - D-11、D-13 是修 React；D-15 是 Angular 照抄。
   - D-12 是收窄型別。
   - 行為類變化先問（O-06 到 O-10）；類 3 的自創功能先問（O-01 到 O-05）。
   - 卡片提到的元件、input、output、檔案名稱要在原始碼確認存在。
   - 路線圖與索引表的「階段」欄，批 C 有兩種寫法，統一成一種。
2. **檢查 `beyond-the-report.md`。** 抽查至少 25 個具體陳述（harness 比什麼、不比什麼；各元件的缺口）對照 `tools/parity/` 與 `packages/` 的原始碼；確認每個 D／P／O 編號正確。
3. **處理 `work-packages.md` 裡「撰寫卡片時發現、尚未列入 `decisions.md` 的事項」那一節。** 逐項判斷：真的是新的待確認事項，就加進 `decisions.md` 第三節並問擁有者；只是註記，就併入對應卡片。處理完刪掉那一節。
4. **把 `analysis/triage-result.json` 補進 `SKILL.md` 的檔案表。**
5. **開 PR。** 擁有者已同意（P-01）。標題與內文用英文，照 `.claude/skills/fixing-mezzanine/pr-template.md`，內文摘要列出決策。這個 PR 只有文件，不需要跑 parity。不要自行合併。
6. **刪除這份 `HANDOFF.md`**，並移除 `SKILL.md` 與 `work-packages.md` 開頭提到尚未完成的那兩段。
7. **更新本機 memory**（若在原本的機器上）：把 `parity-harness-stabilize.md` 改成指向本 skill。

第 1、2 項彼此獨立，可以各交給一個代理做。給代理的指示：假設檔案有錯；對照 `decisions.md` 與原始碼；直接修正檔案；回報改了什麼。代理只能改它負責的那一個檔案，不啟動 Storybook、不跑 parity 或測試。

## 原始資料

- `analysis/triage-result.json`（在這個資料夾內，已去掉本機路徑）：
  - `.families[].clusters`：191 個 cluster 的摘要，`n` 是筆數。
  - `.work.packages`：原有的 78 個工作包。
  - `.work.sharedRoots`、`.decisions`、`.critic`。
- WP-00 與 WP-79 到 WP-85 不在這份 JSON 裡，是擁有者的決定衍生出來的，定義寫在各自的卡片上。

## 這次沒有做的事

- 沒有改任何 `packages/` 或 `tools/parity/` 的程式碼，沒有跑 parity、測試或 Storybook。
- PR 578（picker 關閉時卸載面板）仍然開著，與這個分支無關。它合併後要做 WP-00。
