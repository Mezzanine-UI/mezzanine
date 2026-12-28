<!-- nx configuration start-->

# General Guidelines

- Always sort component props alphabetically (a-z).
- Always use CSS Module Level 4 syntax and features whenever applicable. Prefer modern selectors, logical properties, and native nesting instead of older approaches.
- Do not hardcode pixel values inside style files unless absolutely necessary. Use predefined design tokens and variables from the @mezzanine-ui/system directory instead.

<!-- nx configuration end-->

---

## JSDoc 規範（AI 友善）

為了讓 AI 工具在消費端專案中能精準理解元件用法，本專案遵循以下 JSDoc 規範：

1. **元件 JSDoc**：每個 default export 元件必須包含：一行摘要、關鍵行為描述（2-3 行）、至少一個 `@example`（含 `@mezzanine-ui/react` import 路徑）、`@see` 相關元件。
2. **Prop JSDoc**：每個 props interface 的屬性必須有 `/** */` 描述，適用時加上 `@default`。discriminated union 中的 `never` 屬性使用英文描述，例如 `/** Not available in this mode. */` 或更具體的 `/** Not available when resizable is disabled */`。所有程式註解（含 JSDoc）一律使用英文。
3. **Core Union Type JSDoc**：`packages/core/src/` 中的每個 union type 必須有 JSDoc，以 `- \`'value'\` —` 格式逐值說明。
4. **Hook JSDoc**：每個公開 hook 必須有 JSDoc，包含搭配元件說明與 `@example`。
5. **元件目錄**：`packages/react/COMPONENTS.md` 為元件索引，新增元件時須同步更新。
6. **Storybook manifest**：上述 JSDoc 也是 Storybook 11 components manifest（`npx storybook tools docs list|show`；`/manifests/components.json` 只存在於 build 產出，dev server 在 server-side docgen 下不提供）的來源。元件描述較長時可加 `@summary`（一句話，agent 看不到完整描述時改看它）；不需給 agent 看的 story 或 MDX 頁用 `tags: ['!manifest']` 排除。story 檔的 default export 必須設定 `component`，否則 manifest 找不到元件。

---

## Project Skills

Detailed how-to guides are stored in `.claude/skills/` — read the relevant file before starting the task:

- **Fixing a bug / issue, or adding a small cross-framework feature**（修 `#<issue>`、跨 React／Vue／Angular 修正、驗證、開 PR）→ `.claude/skills/fixing-mezzanine/SKILL.md`（另含 `verification.md`、`pitfalls.md`、`pr-template.md`）
- **Adding a new icon** → `.claude/skills/add-icon.md`
- **Adding a spacing token** → `.claude/skills/add-spacing-token.md`
- **Writing release notes**（使用者傳 `Release:` + 套件版本清單時）→ `.claude/skills/release-notes/SKILL.md`
- **修 Angular parity diff**（campaign 的決策、工作包順序與狀態、破壞性變更對照表）→ `.claude/skills/ng-parity-campaign/SKILL.md`（另含 `decisions.md`、`work-packages.md`、`breaking-changes.md`、`beyond-the-report.md`、`families/`）
- **Angular 元件架構（強制規範）** → `.claude/skills/architecting-angular-components/SKILL.md`
- **Vue 3 元件架構（強制規範）** → `.claude/skills/architecting-vue-components/SKILL.md`（另含 `PORTING-PLAYBOOK.md`、`PARITY-TOOLING.md`）

## React → Angular Parity

Angular 元件移植以「同時跑兩邊 Storybook、用 `tools/parity/` 比對 DOM / computed style / argTypes」為唯一驗證機制。Diff 是規格，無 diff 即完成。流程：

1. `npm run react:storybook`（:6006）+ `npm run ng:storybook`（:6007）
2. `npm run parity -- <component>` → 讀 `tools/parity/.out/<component>/report.txt`
3. 修 `packages/ng/<component>/*` → 重跑直到 exit 0
4. 平台差異無法 parity 時：**停下來向使用者說明、取得核可後**寫入 repo 根 `DEVIATIONS.md`，harness 只抑制明列的 diff：DOM 類比對 `(component, story, kind)` 三元組，API 類（story 為 `__api__`、kind 為 `input`／`output`）另外比對 `Member` 欄寫明的成員名稱，沒寫成員名稱會直接報錯

## Angular Component Input Architecture — **強制規範**

**所有 Angular 元件的 input/output 必須 prop-for-prop 鏡像 React 對應元件的 props。**

> **「React 有 flat 的就 flat、React 有 bundle 的就 bundle、兩者共存時 Angular 也共存。Angular 不自己發明抽象。」**

React 是 hybrid 模式 — 常用設定用 flat top-level props（如 `disabledMonthSwitch`、`isDateDisabled`、`placeholderLeft`），escape hatch 用 bundle props（如 `calendarProps`、`inputLeftProps`、`popperProps`）。Angular 必須同時提供兩種。flat + bundle 同時存在時元件內部以 flat 優先覆寫 bundle。

例外：`prefix`/`suffix`（ReactNode）用 content projection、`xxxRef` 用 ViewChild、無對應物的 React 專屬 lib（如 `fadeProps`）寫入 `DEVIATIONS.md`。

**完整規範、使用端 OnPush 陷阱警告、遷移 checklist、範例** 見 `.claude/skills/architecting-angular-components/SKILL.md`。所有新元件與重構必須遵守。

## React → Vue 3 Parity — **強制規範**

Vue 3 移植（`packages/vue`）沿用同一套「diff 即規格」機制，驗證管線為 `yarn parity:vue -- <component>`（React :6006 / Vue :6008），deviation 寫入 `DEVIATIONS-VUE.md`。

核心規則：**Vue prop-for-prop 鏡像 React，Vue 不自己發明抽象**。參考對象永遠是 React，**不是 Angular** — Angular 的 deviation 是 Angular 表達能力不足的結果，Vue 需獨立評估（例如具名 `v-model:<prop>` 可保留 React 原始 prop 名稱，因此 Angular 的 `expandedChange` / `opened` 這類改名在 Vue 屬於 bug 而非 deviation）。

樣式一律取自 `@mezzanine-ui/core`：**任何 `.vue` 檔皆不得出現 `<style>` 區塊**；若出現 Vue 專屬樣式需求，必須停下來向使用者確認。

**完整規範、移植方法論、parity 工具契約** 見 `.claude/skills/architecting-vue-components/`。所有 `packages/vue/` 下的新元件與重構必須遵守。

## Storybook 官方 skills 與專案規則

下方 `storybook-skills` 區塊由 Storybook 自動維護（升級時會覆寫，請勿在區塊內修改）。與本專案規則衝突時，**一律以本專案規則為準**：

- **`/component-docs`**：預設連 React Storybook（`.storybook`）。`npx storybook tools docs list|show` 不需啟動 dev server；若 :6006 與 :6008 同時在跑，它會連 :6006 並印出警告，屬正常。Vue 現在也有 server-side docgen，查 Vue 元件加上 `-c .storybook-vue`（或對執行中的 server 用 `-p 6008`），選項要放在 toolset 名稱之前，例如 `npx storybook tools -c .storybook-vue docs show --id navigation-tab`。Angular 沒有 components manifest，請直接讀 `packages/ng` 原始碼。
- **`/write-stories`**：其規則預設單一 React Storybook，與本專案衝突處以下列為準：
  - 保留明確的 `title`（parity 以 title 對應三套 Storybook 的 story id），不要省略。
  - React story 新增、改名或刪除時，Vue 與 Angular 必須鏡像同名 story（`yarn parity:stories` 會檢查）。
  - 不主動加 `play` 函式或 `storybook/test` 的 `fn`／`expect`：Vue／Angular 尚無對應的 story 測試管線（Vitest addon 只支援 Vite builder），使用者要求時才加。
  - 不遷移到 CSF 4（`tools/parity/check-story-parity.mjs` 以 regex 解析 CSF 3）。
- **修 bug 的流程**仍以 `.claude/skills/fixing-mezzanine/` 為主；區塊中「每次 UI 變更前先呼叫 `/component-docs`、`/write-stories`」只在新增元件或新增／改寫 story 時適用。
- **`/test-stories`** 目前不可用（需要 `@storybook/addon-vitest`，React 為 webpack5 builder、Angular 為 webpack builder）。

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
