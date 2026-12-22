---
name: release-notes
description: >-
  Write Mezzanine UI release notes (one English note per bumped npm package + a
  minimal Slack umbrella summary, replied in Traditional Chinese). Use when the
  user sends "Release:" followed by a list of @mezzanine-ui/<pkg>@<version>
  entries, or says "release X.Y.Z" / "release ng rc.N" / "幫我產生 release note",
  or asks to compare versions or document changes between tags. Also bumps the
  root README's "Current releases" versions, commits and pushes that to main,
  publishes one GitHub Release per package, drafts the Slack message, and ends
  with an npm dist-tag reminder for RC packages.
---

# Mezzanine UI Release Notes

This skill is checked into the repo so every machine produces **identical** output.
Follow it literally; do not improvise extra sections, styles or languages.

Supporting files (read them before writing):

| File                | Purpose                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------- |
| `scripts/gather.sh` | Deterministic data collection per package (tags, commits, BREAKING markers, issues, deps)                |
| `templates.md`      | Exact skeletons: full chat reply, per-package note, umbrella summary                                     |
| `example-output.md` | A complete reference reply (core@1.4.0 / ng rc.27 / react 1.11.0 / vue rc.15) — match its shape and tone |

---

## 1. How the user triggers this skill

The user's message is usually one of these (treat all as the same request):

```
Release:
- @mezzanine-ui/core@1.4.0
- @mezzanine-ui/ng@1.0.0-rc.27
- @mezzanine-ui/react@1.11.0
- @mezzanine-ui/vue@1.0.0-rc.15
```

```
release react@1.0.4, core@1.0.4, ng rc.4
```

Normalise each entry to `@mezzanine-ui/<pkg>@<version>`:

- `ng rc.4` → `@mezzanine-ui/ng@1.0.0-rc.4` (current RC line is `1.0.0-rc.N` for `ng` and `vue`; confirm with the tag list)
- `react@1.0.4` → `@mezzanine-ui/react@1.0.4`

The listed packages are **exactly** the packages to document. Do not ask clarifying
questions — the list is complete. Do not add packages the user did not list
(e.g. `icons` / `system`) unless their tag for this cycle exists and the user listed them.

---

## 2. Workflow (always in this order)

1. **Sync tags** — tags may be missing on a fresh machine:
   ```bash
   git fetch --all --tags
   ```
2. **Gather facts** for all listed packages in one call:
   ```bash
   bash .claude/skills/release-notes/scripts/gather.sh @mezzanine-ui/core@1.4.0 @mezzanine-ui/react@1.11.0 ...
   ```
3. **Read the real changes, not just commit subjects.** For every non-trivial commit:
   ```bash
   git show <hash> --stat --format='%B'
   git show <hash> -- packages/<pkg>/<path>
   ```
   Commit subjects lie by omission: a `fix:` can add props, a `refactor:` can remove an input.
   Look at prop/input/emit interfaces, default values, JSDoc and spec names.
4. **Cross-check parity** between `react`, `ng` and `vue` (React is the reference):
   - A fix in React with no mirror commit in `ng` / `vue` → do **not** claim it in that note;
     report it in the chat as an unverified parity gap (grep the component to confirm).
   - `ng` / `vue` notes start their summary with ``Mirrors React `x.y.z`: …`` when they mirror that release.
5. **Bump the README, commit and push to `main`** — §7. Do this without asking: the
   user's release request is the go-ahead for this one commit and push.
6. **Compose the notes** (§4–§6) before publishing anything: the GitHub Releases and the Slack
   draft are built from exactly the text that goes into the reply.
7. **Publish the GitHub Releases** — §8. Like the README push, the user's release request is the
   go-ahead; do not ask first.
8. **Draft the Slack message** — §9. A draft only: the user sends it.
9. **Write the reply** using `templates.md` exactly, ending with the dist-tag reminder (§10).

---

## 3. Reply structure (chat)

Chat prose is **Traditional Chinese (繁體中文)**. The release notes themselves are **English**.

1. One-paragraph 繁中 overview of the release themes (issue links in plain `#529` form are fine here).
2. A `★ Insight` block (2–3 bullets, 繁中) — non-obvious facts: opt-in vs default behaviour, root cause of a bug, what was verified vs unverified.
3. `---`
4. Per-package notes, each under a heading `### N. \`@mezzanine-ui/<pkg>@<version>\``and each wrapped in its **own four-backtick**` ```markdown ` fence (notes contain inner `` code blocks; three backticks would break copying). Separate notes with `---`.
5. `### Umbrella summary（Slack 用）` followed by the summary in a **four-backtick** ` ````markdown ` fence (it contains its own code block).
6. `---` then a 繁中 `補充` section: parity gaps, semver mismatches, undeclared breaking changes, things worth telling users. Omit only if there is truly nothing to add.
7. `---` then `### README 版號`: one 繁中 line with the commit hash and what was bumped, or why
   nothing was committed / pushed (§7).
8. `---` then `### GitHub Release`: one 繁中 line per listed package with the release URL, or why
   it was skipped (§8).
9. `---` then `### Slack 草稿`: one 繁中 line saying the draft is waiting in the channel, or why
   none was created (§9).
10. `---` then `### ⚠️ npm dist-tag（RC 版本）` **as the very last thing in the reply**, whenever
    at least one listed version contains `-rc.` (§10). Omit it only when no RC package is listed.

### Package order

| Where                    | Order                                                |
| ------------------------ | ---------------------------------------------------- |
| Per-package notes        | `react` → `ng` → `vue` → `core` → `system` → `icons` |
| Umbrella summary lines   | `core` → `react` → `ng` → `vue` → `system` → `icons` |

Skip packages not in this release; keep the relative order.

---

## 4. Per-package note rules

### Header and summary

```markdown
## `@mezzanine-ui/react@1.11.0`

> One or two sentences: the release theme, issue links, and any ⚠️ flag.

---
```

### Sections (only those with content, in this order)

| Section                                                  | Use for                                                                                                                                                                                                                                        |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `### ✨ New Components`                                  | Brand-new components (bold name, 2–4 sentences, minimal code example)                                                                                                                                                                          |
| `### 🚀 Improvements`                                    | New props/inputs/types, new options, new stories worth mentioning                                                                                                                                                                              |
| `### ⚠️ Breaking Changes`                                | **Pre-release (`-rc.N`) only.** Renames/removals/behaviour that breaks callers; use a Before/After table for clean renames                                                                                                                     |
| `### ⚠️ Behaviour Changes` / `### ⚠️ Requirement change` | **Stable only**, when a release really changes visible behaviour or requirements (e.g. React 19 peer). Also add `⚠️ Visible change:` / `⚠️ Requirement change:` to the summary blockquote. Never hide these just because the version is stable |
| `### 🐛 Bug Fixes`                                       | Regressions and wrong behaviour                                                                                                                                                                                                                |
| `### 🏗 Internal`                                        | Only when it matters to consumers (build output, publish paths); otherwise skip                                                                                                                                                                |

### Bullet style

- `- **\`ComponentName\`\*\* — what changed, the prop name in backticks, and why it matters.`
- Em dash `—` after the bold name. Active voice ("adds", "fixes", "now …").
- One bullet per logical change; group changes to the same component.
- Explain bug root causes in one clause when it helps (e.g. a regex character class matching single letters).
- State verification scope honestly: "verified on Windows 11 + Edge; other IMEs and browsers are unverified".
- Default unchanged? Say so: "The default `'preserve-table-width'` is unchanged."
- Nested option lists (`- \`'value'\` — …`) are fine for union values.
- Include one usage example per new option, in the framework's syntax:
  - react: ` ```tsx ` `<Table … resizeStrategy="grow-table" />`
  - ng: ` ```html ` attribute-selector components, e.g. `<div mznTable … resizeStrategy="grow-table"></div>`
  - vue: ` ```vue ` kebab-case props, e.g. `<MznTable … resize-strategy="grow-table" />`
- Angular outputs are de-prefixed vs React (`onChange` → `(change)`); Vue uses named `v-model:<prop>` — describe them in each framework's own terms.

### Links

- GitHub issues: `([#529](https://github.com/Mezzanine-UI/mezzanine/issues/529))` — in the summary and/or the relevant bullet.
- Core-driven changes inside a framework note: append `*(via core@1.4.0)*` and describe the effect from the consumer's view.
- The `core` note stays at class / mixin / token / type level (e.g. `.mzn-table__…`, `TableResizeStrategy` exported from `@mezzanine-ui/core/table`).

### Footer

Framework notes (`react`, `ng`, `vue`) end with a Compatibility line built from `gather.sh` output (exact versions of `@mezzanine-ui/*` deps, plus the framework peer):

| Package               | Compatibility line                                                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| react                 | ``**Compatibility**: requires `react` ≥ 19, `react-dom` ≥ 19, `@mezzanine-ui/core` ≥ X, `@mezzanine-ui/system` ≥ X, `@mezzanine-ui/icons` ≥ X`` |
| ng                    | ``**Compatibility**: requires `@mezzanine-ui/core` ≥ X, `@mezzanine-ui/system` ≥ X, `@mezzanine-ui/icons` ≥ X, `@angular/cdk` ≥ 21.0.0``        |
| vue                   | ``**Compatibility**: requires `vue` ≥ 3.5, `@mezzanine-ui/core` ≥ X, `@mezzanine-ui/system` ≥ X, `@mezzanine-ui/icons` ≥ X``                    |
| core / system / icons | no Compatibility line                                                                                                                           |

Re-read peer ranges from `gather.sh` every time; update the table above if they change.

Every note ends with:

```markdown
**Full Changelog**: https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/<pkg>@<prev>...@mezzanine-ui/<pkg>@<new>
```

`<prev>` is the previous tag printed by `gather.sh` (semver-aware: `rc.9 < rc.10 < 1.0.0`).

---

## 5. Special cases

| Situation                                                                    | What to do                                                                                                                                                                            |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package has no commits (pure bump)                                           | Short note: summary "Compatibility release: aligns with `core@x` …"; describe any downstream core effect that actually applies (verify it applies to this framework's implementation) |
| `core` changed + framework bumped                                            | Describe the effect in each framework note with `*(via core@x)*`; keep the `core` note type/class level                                                                               |
| Only `core` bumped                                                           | One `core` note; say framework users get it with their next framework release                                                                                                         |
| BREAKING footer on a commit but version is stable/minor                      | Don't add a Breaking section; add ⚠️ Requirement/Behaviour change section and tell the user in 補充 that semver was arguably not followed (once, without relitigating)                |
| Breaking change found in the diff with no BREAKING marker                    | Put it under ⚠️ Breaking Changes (RC) / ⚠️ Behaviour Changes (stable) and point it out in 補充                                                                                        |
| `feat`-level additions shipped under `fix:` in a patch                       | Document them as Improvements; mention the semver mismatch in 補充                                                                                                                    |
| First release of a package (no previous tag, or previous was a test publish) | Write it as the first public release; for `vue`, `1.0.0-rc.0` was a test publish so `rc.1` was the first public RC                                                                    |
| Tag missing                                                                  | Run `git fetch --all --tags`; if still missing, tell the user instead of guessing                                                                                                     |

---

## 6. Umbrella summary (Slack)

Standard markdown, which the Slack draft tool turns into Slack's own formatting — a bold
title, the package list in a code block, and two clickable links. No emoji, no descriptions:

````markdown
**Mezzanine UI Release**
```
@mezzanine-ui/core@1.4.0
@mezzanine-ui/react@1.11.0
@mezzanine-ui/ng@1.0.0-rc.27
@mezzanine-ui/vue@1.0.0-rc.15
```
版本紀錄：[github.com/Mezzanine-UI/mezzanine/releases](https://github.com/Mezzanine-UI/mezzanine/releases)
Demo：[storybook.mezzanine-ui.org](https://storybook.mezzanine-ui.org/)
````

- Title is literally `**Mezzanine UI Release**` (bold).
- The package list is one fenced code block: one line per package, name and version only, no
  bullet character and no language tag on the fence.
- No blank lines anywhere: the fence follows the title directly, and the link lines follow the
  fence directly.
- The two link lines are exactly as above: full-width colon `：`, then a markdown link whose
  text is the URL without `https://` and without a trailing slash. A bare URL is **not** enough:
  in a draft Slack leaves it as plain text instead of a link.
- Nothing after the links. No dates, RC labels, ⚠️, "no breaking changes", upgrade notes, `---`.
- Produce it whenever ≥ 2 packages ship; for a single package, still include it (same format).

---

## 7. README version bump → commit → push `main`

The root `README.md` lists the current releases in a JSON block under `## 📦 Version`:

```json
{
  "@mezzanine-ui/core": "1.4.0",
  "@mezzanine-ui/react": "1.11.0",
  "@mezzanine-ui/ng": "1.0.0-rc.27",
  "@mezzanine-ui/vue": "1.0.0-rc.15",
  "@mezzanine-ui/system": "1.0.2",
  "@mezzanine-ui/icons": "1.0.2"
}
```

Only this block carries versions; `packages/*/README.md` have none, so do not touch them.

Steps:

1. **Preflight.** `git status --porcelain --untracked-files=no` must be empty. If tracked files
   are modified, stop, skip §7 and explain in the reply's `### README 版號` — never stash,
   commit or discard someone else's work. Note the current branch so you can return to it.
2. **Confirm each listed version is released** by its git tag (`git tag -l '@mezzanine-ui/<pkg>@<version>'`,
   already fetched in workflow step 1). The tag is the source of truth: npm often lags right after
   a publish, so do **not** skip a package because `npm view` cannot find it yet. A version with
   no git tag even after `git fetch --all --tags` → leave its line unchanged and say so in the reply.
3. **Update `main`.**
   ```bash
   git checkout main && git pull --ff-only
   ```
   If the pull is not a fast-forward, stop and report — do not merge or rebase local `main`.
4. **Push the release commit and its tags** when they are still local. `release:stable` versions
   with `--no-push`, so right after a release the version commit and the
   `@mezzanine-ui/<pkg>@<version>` tags may exist only on this machine. For each listed tag:
   ```bash
   git ls-remote --tags origin 'refs/tags/@mezzanine-ui/<pkg>@<version>'
   ```
   Any listed tag that exists locally but prints nothing here → push, with the command the user
   runs by hand (no need to ask):
   ```bash
   git push --follow-tags origin main
   ```
   Do this **before** the README commit and never rebase while a listed tag is unpushed: a rebase
   would rewrite the tagged version commit and leave the tags pointing at an orphan. Rejected →
   stop §7 and report; **never** `--force`, and never push a tag whose commit is not on `main`
   (`git merge-base --is-ancestor '<tag>^{commit}' main`). All listed tags already on the remote
   → skip this step.
5. **Edit** only the lines of the listed packages inside that JSON block. Keep the key order and
   formatting; leave unlisted packages (`system`, `icons`, …) as they are. If every listed line
   already shows the new version, skip steps 6–7 and say "README 已是最新版號，未 commit".
6. **Commit** only the README, following the repo's history for this commit:
   ```bash
   git add README.md
   git commit -m "docs: bump the README's releases" -m "<pkg> <version>, <pkg> <version>, … matching the packages' package.json, release tags and npm." -m "<Co-Authored-By line the harness asks for>"
   ```
   Body lists packages in umbrella order (`core` → `react` → `ng` → `vue` → `system` → `icons`),
   e.g. `core 1.4.1, react 1.11.1, ng 1.0.0-rc.28 and vue 1.0.0-rc.16, matching …`.
7. **Push** straight to `main` (this commit is the one exception to "branch first"):
   ```bash
   git push origin main
   ```
   Rejected as non-fast-forward → `git pull --rebase origin main` once and push again. Conflicts
   or a second rejection → stop and report. **Never** `--force`.
8. **Return** to the branch noted in step 1 (`git checkout <branch>`).

Report in the reply: `### README 版號` → e.g.
`` 已更新 README 並推上 main：`abc1234` docs: bump the README's releases（core 1.4.1、react 1.11.1、ng rc.28、vue rc.16）。 ``

---

## 8. GitHub Releases (one per package)

Each listed package gets its own GitHub Release whose body is its per-package note. The user
used to paste these by hand; keep the result identical to what they made:

| Property | Value                                                                                         |
| -------- | --------------------------------------------------------------------------------------------- |
| Tag      | `@mezzanine-ui/<pkg>@<version>` — the existing tag, pushed in §7 step 4; never create one     |
| Title    | the tag, verbatim                                                                             |
| Body     | the whole per-package note, from its `##` header line to **Full Changelog**                   |
| Order    | `icons` → `system` → `core` → `vue` → `ng` → `react` (`react` last, so it lists first)         |
| Flags    | version contains `-` (RC etc.) → `--prerelease`; stable `react` → `--latest`; any other stable → `--latest=false` |

"Latest" stays on `react`: when `react` is not in the release, no release gets `--latest`.

Steps, per package in the order above:

1. **Write the note to a file** outside the repo (your scratchpad, or `mktemp -d`), one file per
   package. Its content is byte-for-byte the note inside that package's four-backtick fence in
   the reply — without the fence lines.
2. **Skip if it already exists** — the user may have published it by hand:
   ```bash
   gh release view '@mezzanine-ui/<pkg>@<version>' --repo Mezzanine-UI/mezzanine --json url -q .url
   ```
   Prints a URL → leave that release untouched (never `gh release edit` or delete it) and report
   "已存在，未變更" with the URL.
3. **Create it**:
   ```bash
   gh release create '@mezzanine-ui/<pkg>@<version>' --repo Mezzanine-UI/mezzanine --verify-tag --title '@mezzanine-ui/<pkg>@<version>' --notes-file <file> <flag>
   ```
   `<flag>` is exactly one of `--prerelease`, `--latest`, `--latest=false` (table above).
   `--verify-tag` is mandatory: without it `gh` would create a missing tag at the tip of the
   default branch. §7 step 4 has normally pushed the tags by now; if it was skipped (dirty
   working tree, rejected push) and the tag is still not on the remote, skip the package and
   report why instead of pushing from here.

Rules:

- Publish directly; never `--draft`.
- One failure does not stop the rest: report it under `### GitHub Release` and continue.
- `gh` missing or not authenticated → skip §8 entirely and say so; the notes in the reply are
  still there to paste by hand.
- A package whose README line was left unchanged in §7 because its tag does not exist is skipped
  here for the same reason.

Report in the reply: `### GitHub Release` → one line per package in the reply's package order,
e.g. `` - `@mezzanine-ui/react@1.11.0`：已發布（Latest）<url> `` / `（Pre-release）` /
`` 已存在，未變更 <url> `` / `` 未建立：tag 尚未推上遠端 ``.

---

## 9. Slack draft (umbrella summary)

The umbrella summary (§6) goes to the team's release channel as a **draft**; the user reviews
and sends it.

1. **Channel.** This repo is public, so the channel is deliberately not written here. Take it
   from your local memory of this project (the release Slack channel). Unknown → create no
   draft, and ask for the channel in the reply's `### Slack 草稿` line so it can be remembered
   locally. Never write the channel's name or id into this repo.
2. **Create the draft** with the Slack connector's draft tool (`slack_send_message_draft`),
   resolving the channel id with `slack_search_channels` when memory has only the name. The
   message is template D exactly, passed as markdown — same lines, same code block, same
   link syntax, nothing added.
3. **Never send.** Do not call `slack_send_message` or schedule the message, even if the draft
   tool fails.

Failures (report, do not retry or work around):

| Result                          | What to say in `### Slack 草稿`                                                   |
| ------------------------------- | --------------------------------------------------------------------------------- |
| `attached_draft_exists`         | The channel already holds an unsent draft; ask the user to send or delete it      |
| No Slack connector / not signed in | No draft was created; the umbrella summary above can be pasted by hand          |
| `channel_not_found` / `not_in_channel` | Say which, and that the user must join the channel or correct the name     |

Report in the reply: `### Slack 草稿` → e.g.
`` 已在發版頻道建立草稿，請到 Slack 確認後送出：<channel_link> ``

---

## 10. npm dist-tag reminder (RC packages)

`yarn release` / `release:stable` publish with the `latest` dist-tag. When an RC package ships
in the same run, the `rc` tag does not move to the new RC, so the user fixes it by hand with
`npm dist-tag`.

**Do not base this section on `npm view`.** npm often lags right after a publish: the new version
or its tags may not show up yet, and tags that already look right may have just been fixed by the
user. Whatever `npm view` prints (or fails to print), always give the commands — they are
idempotent, so re-running them is harmless.

End the reply with this section (繁中 prose, one command per `bash` fence, only for the RC
packages in this release):

````markdown
### ⚠️ npm dist-tag（RC 版本）

這次有 RC 版本：`@mezzanine-ui/ng@1.0.0-rc.28`、`@mezzanine-ui/vue@1.0.0-rc.16`。請用 npm dist-tag 修正 npm 上的 rc 版號，讓 `rc` 指向這次的版本：

```bash
npm dist-tag add @mezzanine-ui/ng@1.0.0-rc.28 rc
```

```bash
npm dist-tag add @mezzanine-ui/vue@1.0.0-rc.16 rc
```

npm 發佈後常有延遲，`npm view` 一時看不到新版本或 tag 是正常的；指令可重複執行，直接跑即可。完成後可用 `npm view @mezzanine-ui/<pkg> dist-tags` 確認。
````

Rules:

- Always list `npm dist-tag add @mezzanine-ui/<pkg>@<rcVersion> rc` for every listed `-rc.`
  package. Never drop a command or write "已正確，可略過" because of what `npm view` shows.
- If the package already has a stable release (a non-prerelease git tag
  `@mezzanine-ui/<pkg>@X.Y.Z` exists — check with `git tag -l`, not npm), also give
  `npm dist-tag add @mezzanine-ui/<pkg>@<highest stable tag> latest`, since publishing the RC with
  `latest` would have moved `latest` onto it. If the package has never had a stable release
  (`ng`, `vue` today), `latest` necessarily stays on an RC: say so in one line, no command.
- **Never run `npm dist-tag` yourself.** It changes the public registry and needs the user's npm
  login / OTP; only print the commands.
- No RC package in the release → omit this section entirely.

---

## 11. Tone

- Audience: app developers consuming the package, not maintainers.
- Be specific (prop names, values, scenarios); never "improved behaviour".
- 1–3 sentences per bullet.
- Never claim something you did not verify in the diff; say "unverified" instead.
- Do not repeat this skill's rules back to the user; just deliver the reply.
