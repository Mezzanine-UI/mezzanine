# Verification gate

Every command below has been run on this repo. Record each result (with numbers) in the
PR's Test plan. Anything skipped is an unchecked `[ ]` item.

---

## 1. Unit tests

| Package | Targeted run (from repo root unless noted)          | Full suite (only on request) |
| ------- | --------------------------------------------------- | ---------------------------- |
| React   | `yarn nx test react --testPathPatterns=<Component>` | `yarn react:test`            |
| Vue     | `cd packages/vue && npx vitest run <component>/`    | `yarn vue:test`              |
| Angular | `cd packages/ng && npx jest <component>/`           | `yarn ng:test`               |

- `--testPathPatterns` is a regex over the path: `Picker` also runs `DateTimePicker`,
  `DateRangePicker`… which is usually what you want for a shared hook.
- **Do not run the full suite by default.** It takes minutes and saturates the machine;
  CI runs it on the PR. When you touched shared code (`core` styles, `hooks/`, `utils/`,
  `_internal/`, a base component like `Tooltip` or `Popper`), widen the targeted run to the
  **direct consumers** instead: `grep -rl "<helper or component>" packages/<pkg>` and pass
  those folders / a regex that covers them. Run a full suite only when the user asks, and
  then on its own — not alongside Storybook or parity. Otherwise list it in the Test plan
  as an unchecked `[ ]` item ("full suite — left to CI").
- **One heavy job at a time.** Do not start tests in the background and then launch
  Storybooks or parity on top of them. Start only the Storybooks the next check needs
  (§4) and kill each one when that check is done.
- Report counts: "React Picker/DateTimePicker 261/261, DateTimeRangePicker 20/20".

### Revert check (mandatory for new tests)

```bash
git stash push -- <fixed source file(s)>   # keep the new tests, drop the fix
<run the targeted tests>                    # exactly the new cases must fail
git stash pop
```

Write the outcome in the PR: which cases failed, and that nothing else did.

---

## 2. Lint and types — `yarn check`

```bash
yarn check                          # whole repo
yarn check --templates              # whole repo, Angular templates included — what CI runs; run it before opening the PR
yarn check --changed                # files changed against origin/main + uncommitted
yarn check react                    # one whole project: core | system | icons | react | ng | vue | tools
yarn check packages/react/src/<Component> packages/vue/<component> packages/ng/<component>
yarn check --lint-only  <target>    # ESLint only
yarn check --types-only <target>    # type check only
yarn check ng --templates           # Angular: ngc, so templates are type-checked too
yarn check --no-cache <target>      # ignore the caches
```

**Pass condition: exit 0, which means 0 errors and 0 warnings.** `main` is clean for
every project, so there is nothing pre-existing to subtract — whatever it prints came
from your change.

- Any number of targets, mixed freely: paths (files or directories, anywhere in the
  repo) and project names. No target means the whole repo. Run it from the repo root.
- Types are always checked for the **whole owning project** and then filtered to the
  targets; a line such as `(3 more outside the requested scope)` means the project has
  errors elsewhere — they do not fail a scoped run, but they will fail the bare one.
- Each project has a `tsconfig.check.json` (sources + specs + stories). Vue uses
  `vue-tsc`; Angular uses `tsc` by default.
- **Angular templates:** plain `tsc` does not look inside templates. `--templates` runs
  `ngc` with `strictTemplates` instead (~8s whenever an Angular file changed — it has no incremental mode), which also type-checks every
  binding in components, specs and stories. It is **part of the gate**: CI runs
  `yarn check --templates`, and `main` is clean under it. Use plain `yarn check` for the
  fast loop and add `--templates` whenever you touched an Angular template, and always
  before the PR.
- What `--templates` typically catches: a value whose type the input does not accept
  (`undefined` into a non-optional input, `string` into a union), a binding to something
  that is not an input (`Can't bind to 'x'`), an `imports` entry the template never uses,
  and a `??` whose left side can never be nullish. Fix the code; do not reach for `$any()`
  unless two directives on one host genuinely disagree about an input's type.

Speed, measured on this repo (cache lives in `node_modules/.cache/mzn-check`):

| Situation                                  | Time |
| ------------------------------------------ | ---- |
| Nothing changed since the last run         | < 1s |
| Edited one component, check its folder     | 2–5s |
| Edited one file, check the whole repo      | 4–9s |
| Cold (fresh clone, CI, after `--no-cache`) | ~35s |

A task is skipped entirely when none of its input files changed (by modification time
and size), so switching branches or reinstalling dependencies makes the next run slower,
not wrong. If a result ever looks stale, rerun with `--no-cache`.

---

## 3. Baseline on `main` (for anything that is not green)

`yarn check` is **not** one of these — it is clean on `main`, with and without
`--templates`. What is still red on `main` is Angular parity. Before blaming your change,
measure the same check on `main` and compare counts:

```bash
git stash            # or commit your work first
git checkout main
yarn parity -- <component>
git checkout -       # back to your branch
git stash pop
```

Known pre-existing failures at the time of writing (re-measure — do not trust blindly):

- `yarn parity -- <component>` (Angular) → non-zero diffs on most components (host
  structure, story markup, output naming, `data-*` attributes). Do not compare counts by
  hand: record `main` with `--save-baseline` and check your branch with `--baseline`
  (§4). Pass condition is **`+0 new`**.

Report them as: "Angular parity: 23 diffs, identical to `main`, unrelated to this
change".

---

## 4. Parity (React is always the reference)

Start only the Storybooks the next comparison needs, and stop them as soon as it is done —
three Storybooks at once make the machine unusable:

```bash
yarn react:storybook   # :6006 — needed for both comparisons
yarn vue:storybook     # :6008 — for parity:vue
yarn ng:storybook      # :6007 — for parity (Angular)
```

If `yarn ng:storybook` fails with `Module not found` on an absolute path into
`node_modules/<pkg>/node_modules/…` that no longer exists, the Angular build is reading a cache
written before a `yarn install` or `yarn dedupe` moved that package. Clear both caches and start
again: `rm -rf .angular/cache node_modules/.cache/storybook`.

`yarn parity` and `npm run parity` are the same script (`CLAUDE.md` uses the npm form).
The Angular comparison needs :6006 + :6007, the Vue one :6006 + :6008. Then:

```bash
yarn parity:vue -- <component>          # pass: 0 diffs
yarn parity:vue:lint-api                # pass: 0 problems
yarn parity:vue:lint-styles             # pass: 0 problems (no <style> in .vue)
yarn parity:stories                     # story scenarios aligned across frameworks
yarn parity -- <component> --baseline   # Angular: pass = "+0 new" (see below)
```

Angular still has pre-existing diffs, so it is judged against a baseline recorded on
`main` rather than on its absolute count:

```bash
git stash && git checkout main
yarn parity -- <component> --save-baseline     # writes tools/parity/.baseline/ng/
git checkout - && git stash pop
yarn parity -- <component> --baseline          # "+N new, -M resolved"; exit 0 iff +0 new
```

`tools/parity/.out/<component>/baseline.txt` lists exactly which diffs are new and which
were resolved. Report both numbers in the PR. `--save-baseline` / `--baseline` work with
`parity:all` and with `--target vue` too.

- **Run one parity process at a time.** Running Angular and Vue (or two components) in
  parallel loads the machine enough to change render timing; Vue went from 0 to 17 diffs
  that way. A baseline recorded under load is not comparable either.
- **Check a new baseline's total before you use it.** Compare it with the last known total.
  If a component changed without a code change, re-run that component. In a full run started
  right after the Storybooks came up, `accordion` (the first component) was captured in the
  middle of its expand animation and gave 4 false `overflow` diffs; three re-runs gave 0.
  Re-record only that component with `yarn parity -- <component> --save-baseline`.
- In the report, "Transparent Angular component hosts flattened" lists the attribute-selector
  hosts (`[mznDatePicker]`, …) the harness compared through their children. Only neutral
  `div`/`span`/custom-element hosts qualify; a `<label>` or `<button>` host is always
  compared as itself.

- Component names are the story folder names in kebab-case (`date-picker`,
  `date-range-picker`, `button`, `table`, `tooltip`).
- Reports: `tools/parity/.out-vue/<component>/report.txt` (Vue),
  `tools/parity/.out/<component>/report.txt` (Angular).
- A diff that cannot be removed for a platform reason is **not** suppressed on your own:
  stop, explain it to the user, and only after approval add a row to `DEVIATIONS-VUE.md`
  or `DEVIATIONS.md`.
- Also run parity on components that **consume** what you changed (e.g. a Tooltip change →
  also `button`, `table`, `dropdown`).

Kill them when done:

```bash
lsof -ti tcp:6006,6007,6008 | xargs kill -9
```

Use the `tcp:` form with a bare port list: macOS `lsof` rejects `-i :6006,:6007`.

---

## 5. Real-browser checks

Needed whenever jsdom cannot observe the bug: hit-testing, `pointer-events`, stacking
order / z-index, sticky/pinned cells, layout widths, scroll, focus across portals,
`requestAnimationFrame` / same-frame timing.

Options, in order of preference:

1. **The built-in browser pane** (or Claude in Chrome) on the running Storybook:
   open `http://localhost:6006/iframe.html?id=<story-id>&viewMode=story` and inspect
   with JavaScript — e.g. `document.elementFromPoint(x, y)` over the tooltip,
   `getComputedStyle(el).zIndex`, `table.scrollWidth`.
2. **A throwaway Playwright script** in the session scratchpad (Playwright is already a
   root dev dependency). Never commit it. Template:

```ts
// scratchpad/check.ts — run with: npx tsx <path>/check.ts
import { chromium } from 'playwright';

const URL = 'http://localhost:6006/iframe.html?id=<story-id>&viewMode=story';

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(URL);
await page.waitForSelector('<root selector>');

// Example: is the tooltip actually on top of what it overlaps?
await page.hover('<trigger selector>');
const box = await page.locator('.mzn-tooltip').boundingBox();
const topmost = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('.mzn-tooltip') !== null, [box!.x + box!.width / 2, box!.y + box!.height / 2]);
console.log({ topmost });

await browser.close();
```

3. **Timing races**: type with a fixed key interval and count successes over N runs per
   interval (0 / 5 / 10 / 16 / 30 ms). Put the before/after table in the PR (#520).

4. **Sweeps** for cross-cutting changes: iterate `http://localhost:6006/index.json`,
   open each story and assert the invariant (#528 hovered every tooltip trigger in 477
   stories).

Temporary stories needed only for a manual check are not committed; say so in the PR.

---

## 6. Test-plan wording

Write what was run and what came out, with numbers:

```markdown
## Test plan

- [x] React: `yarn nx test react --testPathPatterns=Drawer` — 67/67 (8 new, failing before the fix)
- [x] Vue: `vitest run drawer/` — 32/32
- [x] Angular: `jest drawer/` — 15/15
- [x] Reverting the fix: exactly the 8 new focus-model specs fail in each framework
- [x] `yarn check` (whole repo) — exit 0
- [x] `yarn parity:vue -- drawer` — 0 diffs
- [x] `yarn parity -- drawer --baseline` (Angular) — +0 new, -0 resolved against `main`
- [ ] Manual keyboard check in Storybook — not done
- [ ] Full unit suites — not run locally, left to CI
```
