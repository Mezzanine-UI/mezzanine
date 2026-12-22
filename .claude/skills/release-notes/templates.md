# Release Note Templates

Copy these skeletons exactly. `{…}` are placeholders; delete any section that has no content.

---

## A. Full chat reply

`````text
{繁中一段：這版的主題，例如「這版有兩個主題：…」，可用條列列出 1–3 個主題，issue 可寫 #529}

`★ Insight ─────────────────────────────────────`
- {繁中：預設行為是否改變 / opt-in 與否}
- {繁中：某個 bug 的根本原因}
- {繁中：哪些有驗證、哪些沒驗證}
`─────────────────────────────────────────────────`

---

### 1. `@mezzanine-ui/react@{version}`

````markdown
{per-package note — template B}
````

---

### 2. `@mezzanine-ui/ng@{version}`

````markdown
{per-package note — template B}
````

---

### 3. `@mezzanine-ui/vue@{version}`

````markdown
{per-package note — template B}
````

---

### 4. `@mezzanine-ui/core@{version}`

````markdown
{per-package note — template C}
````

---

### Umbrella summary（Slack 用）

````markdown
{template D}
````

---

補充：

- **{主題}**：{繁中說明：parity 缺口、semver 不一致、未宣告的 breaking change、值得對外說的事}

---

### README 版號

{繁中一行：已更新 README 並推上 main：`{hash}` docs: bump the README's releases（{pkg 版號清單}）。— 或說明為何沒有 commit / push}

---

### GitHub Release

- `@mezzanine-ui/{pkg}@{version}`：已發布（{Latest | Pre-release | 省略}）{release url}
- `@mezzanine-ui/{pkg}@{version}`：{已存在，未變更 {url} | 未建立：{原因}}

---

### Slack 草稿

{繁中一行：已在發版頻道建立草稿，請到 Slack 確認後送出：{channel_link} — 或說明為何沒有建立草稿}

---

### ⚠️ npm dist-tag（RC 版本）

這次有 RC 版本：{`@mezzanine-ui/{pkg}@{rcVersion}` 清單}。請用 npm dist-tag 修正 npm 上的 rc 版號，讓 `rc` 指向這次的版本：

```bash
npm dist-tag add @mezzanine-ui/{pkg}@{rcVersion} rc
```

{只有已發過 stable 的套件：另一個 bash fence `npm dist-tag add @mezzanine-ui/{pkg}@{highestStable} latest`。從未有 stable 的套件（ng / vue）：一行說明 `latest` 只能停在 RC。}

npm 發佈後常有延遲，`npm view` 一時看不到新版本或 tag 是正常的；指令可重複執行，直接跑即可。完成後可用 `npm view @mezzanine-ui/<pkg> dist-tags` 確認。
`````

Notes:

- `### README 版號` is always present (SKILL §7).
- `### GitHub Release` (SKILL §8) and `### Slack 草稿` (SKILL §9) are always present, one line per listed package / one line for the draft, also when nothing was created — say why.
- `### ⚠️ npm dist-tag（RC 版本）` is the **last** section, only when the release lists an `-rc.` version (SKILL §10). One `bash` fence per command, always printed regardless of what `npm view` shows (npm lags after publishing); add a `… latest` restore command for packages that already have a stable git tag.

---

## B. Framework package note (react / ng / vue)

````markdown
## `@mezzanine-ui/{pkg}@{version}`

> {One or two sentences. ng/vue: "Mirrors React `{reactVersion}`: …". Issue links like ([#529](https://github.com/Mezzanine-UI/mezzanine/issues/529)). Stable releases with real visible/requirement changes add "⚠️ Visible change: …" / "⚠️ Requirement change: …".}

---

### ✨ New Components

**`{ComponentName}`**
{2–4 sentences: purpose, key behaviour, accessibility.}

```tsx
import { {ComponentName} } from '@mezzanine-ui/react';

<{ComponentName} {prop}="{value}" />
```

### 🚀 Improvements

- **`{Component}`** — {What changed, prop in backticks, why it matters. Say when the default is unchanged.}

  ```tsx
  {one-line usage example in this framework's syntax}
  ```

### ⚠️ Breaking Changes

| What changed        | Before  | After   |
| ------------------- | ------- | ------- |
| {`Component` input} | {`old`} | {`new`} |

### 🐛 Bug Fixes

- **`{Component}`** — {Symptom, short root cause, what happens now. State verification scope if limited.}

### 🏗 Internal

- {Only consumer-relevant internal changes.}

---

**Compatibility**: requires {framework peer}, `@mezzanine-ui/core` ≥ {x}, `@mezzanine-ui/system` ≥ {x}, `@mezzanine-ui/icons` ≥ {x}

**Full Changelog**: https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/{pkg}@{prev}...@mezzanine-ui/{pkg}@{version}
````

Notes:

- `⚠️ Breaking Changes` only for `-rc.N` versions. Stable uses `⚠️ Behaviour Changes` / `⚠️ Requirement change`.
- Framework peer: react → `` `react` ≥ 19, `react-dom` ≥ 19, `` (placed first); ng → `` , `@angular/cdk` ≥ 21.0.0`` (placed last); vue → `` `vue` ≥ 3.5, `` (placed first).

### Pure version bump variant

```markdown
## `@mezzanine-ui/{pkg}@{version}`

> Compatibility release: aligns with `@mezzanine-ui/core@{coreVersion}`. No API changes.

---

### 🚀 Improvements

- **`{Component}`** — {effect of the core change on this framework} *(via core@{coreVersion})*

---

**Compatibility**: …

**Full Changelog**: …
```

Drop the Improvements section if the core change does not affect this framework (verify first).

---

## C. Core / system / icons note

```markdown
## `@mezzanine-ui/core@{version}`

> {One sentence: what was added/changed at the style/type level, with issue link.}

---

### 🚀 Improvements

- **`{area}`** — {New type/class/mixin/token, where it's exported from, union values listed as nested bullets.}

### 🐛 Bug Fixes

- **`{area}`** — {`.mzn-…` class / token change.}

---

**Full Changelog**: https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/core@{prev}...@mezzanine-ui/core@{version}
```

No Compatibility line for core / system / icons.

---

## D. Umbrella summary

````markdown
**Mezzanine UI Release**
```
@mezzanine-ui/core@{version}
@mezzanine-ui/react@{version}
@mezzanine-ui/ng@{version}
@mezzanine-ui/vue@{version}
```
版本紀錄：[github.com/Mezzanine-UI/mezzanine/releases](https://github.com/Mezzanine-UI/mezzanine/releases)
Demo：[storybook.mezzanine-ui.org](https://storybook.mezzanine-ui.org/)
````

Markdown, sent as is to the Slack draft tool: bold title, the packages in one code block (no
bullets, no blank lines around it), and the links as markdown links so Slack makes them
clickable (SKILL §6).
