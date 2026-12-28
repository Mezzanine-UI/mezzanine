/**
 * React ↔ target-framework Storybook parity harness.
 *
 * React is always the reference side; `--target` selects which port it is
 * compared against.
 *
 * Usage:
 *   yarn parity -- <component-kebab>              # Angular, one component
 *   yarn parity:all                               # Angular, everything
 *   yarn parity:vue -- <component-kebab>          # Vue, one component
 *   yarn parity:vue:all                           # Vue, everything
 *
 * Baselines (see baseline.ts), combinable with all of the above:
 *   --save-baseline   record this run's diffs per component
 *   --baseline        report only what changed against the recorded run
 *
 * Pre-conditions:
 *   - React Storybook   on http://localhost:6006  (PARITY_REACT_URL)
 *   - Angular Storybook on http://localhost:6007  (PARITY_NG_URL)
 *   - Vue Storybook     on http://localhost:6008  (PARITY_VUE_URL)
 *
 * Exit code: 0 iff every diff is empty (or suppressed by the target's
 * deviations file). With `--baseline`: 0 iff no component gained a diff.
 */

import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium, type Browser, type Page, type Route } from 'playwright';

import {
  ARGS_SOURCE,
  SNAPSHOT_SOURCE,
  STYLE_KEYS,
  type NormalizedNode,
  type StoryArgs,
  type StoryArgsResult,
} from './normalize.ts';
import { loadDeviations, isSuppressed } from './deviations.ts';
import { renderReport } from './report.ts';
import { diffApi } from './api.ts';
import { compareWithBaseline, saveBaseline } from './baseline.ts';
import { classifyRemoteImageRequest } from './remote-image.ts';
import {
  fetchComponentDocgen,
  mergeStoryArgs,
  type DocgenResult,
} from './docgen.ts';

/** The pseudo-story API diffs are reported under. */
const API_STORY = '__api__';

const REACT_URL = process.env.PARITY_REACT_URL ?? 'http://localhost:6006';

export type TargetId = 'ng' | 'vue';

type TargetConfig = {
  id: TargetId;
  label: string;
  url: string;
  outDir: string;
  deviationsFile: string;
};

const TARGETS: Record<TargetId, TargetConfig> = {
  ng: {
    id: 'ng',
    label: 'Angular',
    url: process.env.PARITY_NG_URL ?? 'http://localhost:6007',
    outDir: resolve(process.cwd(), 'tools/parity/.out'),
    deviationsFile: resolve(process.cwd(), 'DEVIATIONS.md'),
  },
  vue: {
    id: 'vue',
    label: 'Vue',
    url: process.env.PARITY_VUE_URL ?? 'http://localhost:6008',
    outDir: resolve(process.cwd(), 'tools/parity/.out-vue'),
    deviationsFile: resolve(process.cwd(), 'DEVIATIONS-VUE.md'),
  },
};

/** Selected in `main()` before any snapshot work begins. */
let cfg: TargetConfig = TARGETS.ng;

export type Diff = {
  story: string;
  path: string;
  kind:
    | 'tag'
    | 'attr'
    | 'style'
    | 'text'
    | 'args'
    | 'missing'
    | 'extra'
    | 'error'
    | 'input'
    | 'output';
  react?: unknown;
  target?: unknown;
};

type IndexEntry = { id: string; title: string; name: string; type?: string };
type StoryIndex = { entries: Record<string, IndexEntry> };

async function fetchIndex(url: string): Promise<StoryIndex> {
  const res = await fetch(`${url}/index.json`);
  if (!res.ok)
    throw new Error(`Failed to fetch ${url}/index.json: ${res.status}`);
  return (await res.json()) as StoryIndex;
}

function lastTitleSegment(title: string): string {
  return (title.split('/').pop() ?? '').replace(/\s+/g, '');
}

function componentSlug(title: string): string {
  // PascalCase → kebab-case so that grouping matches Angular's directory naming.
  return lastTitleSegment(title)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '');
}

/** A 1×1 transparent PNG served in place of every remote image. */
const PLACEHOLDER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

/**
 * Serve remote images from memory instead of the network.
 *
 * A story that points at a real URL (SelectionCard uses
 * `https://rytass.com/logo.png`) otherwise depends on whether that request
 * has finished — or succeeded at all — when the snapshot is taken: one run
 * captured React's image at 0px tall and Vue's at 274px, a 54-diff gap that
 * said nothing about either port. Both sides now get the same placeholder,
 * instantly. Images served by the Storybooks themselves (localhost, `data:`
 * and `blob:` URLs) are untouched.
 *
 * A story may also `fetch()` the image and build a `File` from it, as the
 * Upload stories do. Those requests get the same placeholder, and the page
 * that made one is remembered in `scriptedImagePages`: what it renders from
 * the response only appears after the request, so `snapshotStory` has to
 * wait for it.
 */
async function stubRemoteImage(route: Route): Promise<void> {
  const request = route.request();
  const kind = classifyRemoteImageRequest(
    request.url(),
    request.resourceType(),
  );

  if (!kind) {
    await route.continue();

    return;
  }

  if (kind === 'script') {
    const page = request.frame().page();

    scriptedImagePages.add(page);
  }

  await route.fulfill({
    body: PLACEHOLDER_PNG,
    contentType: 'image/png',
    // A scripted cross-origin request is refused without it.
    headers: { 'access-control-allow-origin': '*' },
  });
}

/** Pages whose current story fetched a remote image from script. */
const scriptedImagePages = new WeakSet<Page>();

/** The DOM counts as settled after this long without a mutation. */
const SETTLE_QUIET_MS = 150;
/** Upper bound, so a story that never stops mutating cannot stall the run. */
const SETTLE_CAP_MS = 3000;

/**
 * Resolves once the DOM has gone `SETTLE_QUIET_MS` without a mutation.
 *
 * Passed to the page as source text, not as a function: the TypeScript loader
 * wraps named functions in a `__name` helper that does not exist in the page.
 */
const SETTLE_SOURCE = `new Promise((resolve) => {
  let quiet;
  const finish = () => {
    observer.disconnect();
    clearTimeout(quiet);
    clearTimeout(cap);
    resolve();
  };
  const observer = new MutationObserver(() => {
    clearTimeout(quiet);
    quiet = setTimeout(finish, ${SETTLE_QUIET_MS});
  });
  const cap = setTimeout(finish, ${SETTLE_CAP_MS});

  observer.observe(document.body, {
    attributes: true,
    characterData: true,
    childList: true,
    subtree: true,
  });
  quiet = setTimeout(finish, ${SETTLE_QUIET_MS});
})`;

/**
 * Wait until the story has rendered what it built from a fetched image.
 *
 * React's Upload Playground shows `Loading...` until its `fetch()` resolves
 * and Angular's shows nothing, so the two were snapshotted in different
 * states: React at the placeholder, Angular (whose empty root kept the
 * harness waiting) at the loaded list. Only stories that made such a request
 * pay for this wait; every other story is snapshotted exactly as before.
 */
async function settleAfterScriptedImage(page: Page): Promise<void> {
  // A request made from an effect is issued just after the first paint.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );

  if (!scriptedImagePages.has(page)) return;

  await page.evaluate(SETTLE_SOURCE);
}

async function snapshotStory(
  page: Page,
  baseUrl: string,
  storyId: string,
): Promise<NormalizedNode | null> {
  scriptedImagePages.delete(page);
  await page.goto(
    `${baseUrl}/iframe.html?id=${encodeURIComponent(storyId)}&viewMode=story`,
    {
      waitUntil: 'domcontentloaded',
    },
  );
  // Wait until #storybook-root has rendered actual content (not just a framework wrapper).
  await page.waitForFunction(
    () => {
      const root = document.querySelector('#storybook-root');
      if (!root) return false;
      // Skip Angular's story host wrapper if present: <storybook-root> in
      // Storybook 9, a story-id-named element in Storybook 10. Both carry the
      // `ng-version` attribute Angular stamps on every bootstrapped root.
      // A story-only `<story-*>` component is skipped too, as the normalizer
      // does: it exists before its own template has rendered, so stopping at
      // it snapshotted UploadPictureCard's stories while still empty.
      let host: Element = root;
      for (
        let first = host.firstElementChild;
        first &&
        host.children.length === 1 &&
        (first.tagName.toLowerCase() === 'storybook-root' ||
          first.tagName.toLowerCase().startsWith('story-') ||
          first.hasAttribute('ng-version'));
        first = host.firstElementChild
      ) {
        host = first;
      }
      return !!host.firstElementChild;
    },
    null,
    { timeout: 15000 },
  );
  await page.evaluate(() => document.fonts.ready);
  await settleAfterScriptedImage(page);
  // An image that is still loading has no intrinsic size yet, so its box —
  // and every ancestor sized by it — depends on how far the request got.
  // Wait for each one to load or fail (capped, so a hung request cannot stall
  // the run).
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const pending = Array.from(document.images).filter(
          (image) => !image.complete,
        );
        const timer = setTimeout(() => resolve(), 3000);

        void Promise.all(
          pending.map(
            (image) =>
              new Promise<void>((done) => {
                image.addEventListener('load', () => done(), { once: true });
                image.addEventListener('error', () => done(), { once: true });
              }),
          ),
        ).then(() => {
          clearTimeout(timer);
          resolve();
        });
      }),
  );
  // Suppress CSS transitions/animations so getComputedStyle() does not return
  // mid-animation interpolated values. Storybook's .sb-show-main applies a
  // `transition: color` for theme switching; in fresh story loads it causes
  // the inherited `color` to fade from #000 → token, and React vs Angular
  // mount-timing differences would otherwise capture different frames.
  await page.addStyleTag({
    content: `*, *::before, *::after { transition: none !important; animation: none !important; }`,
  });
  // Settle animations before reading computed styles. Two kinds cannot be
  // awaited and used to hang the run indefinitely:
  //   - infinite CSS animations, and
  //   - scroll-driven animations (OverlayScrollbars creates two on every
  //     scrollbar handle), whose computed timing is expressed in percentages
  //     because progress comes from a ScrollTimeline rather than the clock.
  // Neither has an end state, so their `finished` promise never resolves.
  // They are cancelled instead, which reverts the element to its base style —
  // the same thing the injected `animation: none` does to CSS animations, and
  // symmetric across both sides. A hard cap guards anything not covered.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const settled = Promise.all(
          document.getAnimations().map((animation) => {
            let endTime: unknown;

            try {
              endTime = animation.effect?.getComputedTiming().endTime;
            } catch {
              endTime = undefined;
            }

            if (typeof endTime !== 'number' || !Number.isFinite(endTime)) {
              animation.cancel();

              return undefined;
            }

            return animation.finished.catch(() => undefined);
          }),
        );
        const timer = setTimeout(() => resolve(), 2000);

        void settled.then(() => {
          clearTimeout(timer);
          resolve();
        });
      }),
  );
  // Some components defer initialisation to `requestIdleCallback` — anything
  // built on OverlayScrollbars does, via its `defer` option. Whether that
  // callback has run by snapshot time otherwise depends on how busy the page
  // is, which differs between the two dev servers and makes the first story of
  // a run flaky. Wait for idle, then let the resulting DOM changes paint.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const idle = (
          window as unknown as {
            requestIdleCallback?: (
              cb: () => void,
              opts?: { timeout: number },
            ) => void;
          }
        ).requestIdleCallback;

        if (typeof idle === 'function')
          idle(() => resolve(), { timeout: 2000 });
        else setTimeout(resolve, 100);
      }),
  );
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
  return (await page.evaluate(
    `(${SNAPSHOT_SOURCE})(${JSON.stringify(STYLE_KEYS)})`,
  )) as NormalizedNode | null;
}

async function readStoryArgs(
  page: Page,
  storyId: string,
): Promise<StoryArgsResult> {
  try {
    const result = (await page.evaluate(
      `(${ARGS_SOURCE})(${JSON.stringify(storyId)})`,
    )) as StoryArgsResult | null;

    return result ?? { unreadable: 'the argTypes reader returned nothing' };
  } catch (e) {
    return { unreadable: `page.evaluate failed: ${(e as Error).message}` };
  }
}

/** One docgen request per component and Storybook, shared by its stories. */
const docgenRequests = new Map<string, Promise<DocgenResult>>();

function readComponentDocgen(
  storybookUrl: string,
  storyId: string,
): Promise<DocgenResult> {
  const componentId = storyId.split('--')[0];
  const key = `${storybookUrl}::${componentId}`;
  const pending =
    docgenRequests.get(key) ?? fetchComponentDocgen(storybookUrl, componentId);

  docgenRequests.set(key, pending);

  return pending;
}

function hasNoArgs(args: StoryArgs): boolean {
  return Object.keys(args.initialArgs).length === 0;
}

/**
 * The Controls panel of one story on one side: what the story file declares,
 * read from the preview, completed with the component's props from the
 * docgen server. The preview alone stopped being enough when server-side
 * docgen took over — it only knows the story's own declarations now.
 */
async function withDocgen(
  storybookUrl: string,
  storyId: string,
  args: StoryArgs,
): Promise<StoryArgsResult> {
  const docgen = await readComponentDocgen(storybookUrl, storyId);

  if ('unreadable' in docgen) {
    return { unreadable: `component docgen: ${docgen.unreadable}` };
  }

  return mergeStoryArgs(args, docgen.props);
}

/**
 * Fail the story when either Storybook's argTypes could not be read, and
 * compare them otherwise. An unreadable side used to skip the comparison,
 * which let a run report 0 diffs with the check switched off. A component
 * whose docgen comes back empty counts as unreadable for the same reason.
 *
 * Returns both sides as compared, for the story's `.args.json`.
 */
async function diffStoryArgs(
  story: string,
  storyId: string,
  targetUrl: string,
  reactDeclared: StoryArgsResult,
  targetDeclared: StoryArgsResult,
  out: Diff[],
): Promise<{ react: StoryArgsResult; target: StoryArgsResult }> {
  const unreadable = (
    react: StoryArgsResult,
    target: StoryArgsResult,
  ): boolean => {
    if (!('unreadable' in react) && !('unreadable' in target)) return false;

    out.push({
      story,
      path: 'argTypes',
      kind: 'error',
      react: 'unreadable' in react ? react.unreadable : null,
      target: 'unreadable' in target ? target.unreadable : null,
    });

    return true;
  };

  if (
    'unreadable' in reactDeclared ||
    'unreadable' in targetDeclared ||
    // Nothing to operate, so nothing to compare: see `diffArgs`.
    (hasNoArgs(reactDeclared) && hasNoArgs(targetDeclared))
  ) {
    unreadable(reactDeclared, targetDeclared);

    return { react: reactDeclared, target: targetDeclared };
  }

  const [react, target] = await Promise.all([
    withDocgen(REACT_URL, storyId, reactDeclared),
    withDocgen(targetUrl, storyId, targetDeclared),
  ]);

  if (unreadable(react, target)) return { react, target };
  if ('unreadable' in react || 'unreadable' in target) return { react, target };

  diffArgs(story, react, target, out);

  return { react, target };
}

/**
 * Compare Storybook `argTypes` for the controls that BOTH sides declare.
 *
 * Both sides arrive here as the Controls panel shows them: the component's
 * props from the docgen server, overridden by what the story file declares
 * (see `mergeStoryArgs`).
 *
 * Intersection-only, deliberately: the two frameworks do not describe the
 * same things as props — React has `onChange` where Vue has an emit, Vue
 * lists `class` and `style` — and the source-level API check already
 * compares names. Comparing full key sets here would bury the real diffs.
 *
 * The intersection still catches what matters for story parity — a control
 * both Storybooks expose but with a different option list or control type,
 * which means the two sides are not offering the same scenario.
 */
function diffArgs(
  story: string,
  react: StoryArgs,
  target: StoryArgs,
  out: Diff[],
): void {
  // A story that declares no args has no meaningful Controls panel, and
  // Storybook populates argTypes inconsistently for those: React leaves the
  // control and options null on a render-only story while Vue still fills
  // them in. Neither offers the reader anything to operate, so there is
  // nothing to compare.
  if (
    Object.keys(react.initialArgs).length === 0 &&
    Object.keys(target.initialArgs).length === 0
  ) {
    return;
  }

  for (const [name, r] of Object.entries(react.argTypes)) {
    const t = target.argTypes[name];

    if (!t) continue;

    // Same docgen gap as the control fallback below: an unresolved type on the
    // target side means its docgen could not enumerate the union's members,
    // so React's list has no counterpart to compare against. A list the story
    // declares itself is still compared, because then both sides have one.
    const targetOptionsUnresolved = t.unresolved && t.options === null;

    if (
      !targetOptionsUnresolved &&
      JSON.stringify(r.options) !== JSON.stringify(t.options)
    ) {
      out.push({
        story,
        path: `argTypes.${name}.options`,
        kind: 'args',
        react: r.options,
        target: t.options,
      });
    }

    // A type docgen cannot reduce to a primitive or a list of literals — an
    // object, a function, a `ReactNode`, a Vue slot — is marked unresolved,
    // and Storybook falls back to the `object` control for it. That fallback
    // says a docgen gave up, not that the two stories offer different
    // scenarios, so it is not compared. Every other case still is — a control
    // the story declares itself (a `select` with its own options), or one
    // whose type both docgens resolved — and option lists are compared
    // regardless.
    // Checked on both sides, because either can be the one that gives up:
    // React on a handler or a node, Vue on an object type. Neither panel
    // offers the reader anything to operate.
    const controlIsUnresolvedFallback =
      (t.unresolved && t.control === 'object') ||
      (r.unresolved && r.control === 'object');

    if (r.control !== t.control && !controlIsUnresolvedFallback) {
      out.push({
        story,
        path: `argTypes.${name}.control`,
        kind: 'args',
        react: r.control,
        target: t.control,
      });
    }
  }
}

/**
 * The instant every page reports as "now" — the same in every run, not just
 * within one. A per-run `Date.now()` kept the two Storybooks of one run in
 * step, but two runs of the same commit then rendered different times and
 * dates, so a `--baseline` comparison reported TimePicker's digits as new
 * diffs. Picked with no repeated digit in the time, so no segment of a
 * formatted value can coincide with another.
 */
const RUN_TIMESTAMP = Date.UTC(2025, 2, 14, 1, 26, 53, 789);

/**
 * Installed into both pages before any of their own scripts. `new Date()` and
 * `Date.now()` report the run's instant; every other use of `Date` — parsing,
 * arithmetic, explicit arguments, `instanceof` — goes through untouched, so
 * only "what time is it" becomes deterministic.
 *
 * Authored as a string for the same reason as SNAPSHOT_SOURCE: a function
 * would be compiled on the way out and any esbuild helper it picked up would
 * be undefined in the page, where the failure is silent.
 */
const freezeClockSource = (fixed: number): string => `
(() => {
  const RealDate = Date;
  const fixed = ${fixed};

  window.Date = new Proxy(RealDate, {
    construct(target, args) {
      return args.length === 0 ? new target(fixed) : new target(...args);
    },
    get(target, prop, receiver) {
      if (prop === 'now') return () => fixed;

      return Reflect.get(target, prop, receiver);
    },
  });
})();
`;

function nodePath(prefix: string, idx: number, tag: string): string {
  return `${prefix}/${tag}[${idx}]`;
}

/** Same element kind with the same normalized classes. */
function sameNode(a: NormalizedNode, b: NormalizedNode): boolean {
  return a.tag === b.tag && (a.attrs.class ?? '') === (b.attrs.class ?? '');
}

/**
 * Whether `other` is reached by descending through a chain of transparent
 * wrappers starting at `node` — e.g. an Angular picker host whose first child
 * is its trigger host, whose first child is the field React renders directly.
 */
function reachesThroughTransparent(
  node: NormalizedNode,
  other: NormalizedNode,
): boolean {
  const first = node.children[0];

  if (!node.transparent || !first) return false;

  return sameNode(first, other) || reachesThroughTransparent(first, other);
}

type Alignment = {
  /** Label for the report, e.g. `MznDatePicker`, `react:<div>`. */
  label: string;
  react: NormalizedNode[];
  target: NormalizedNode[];
};

/**
 * How to re-pair `react` and `target` when they are not the same node, or
 * `null` to compare them as they are. A transparent wrapper (see
 * `isTransparentHost` in normalize.ts) — an Angular component host or a plain
 * `<div>` / `<span>` on either side — is compared through when its first child
 * is exactly what the other side has at this position, so this can only ever
 * improve the pairing.
 */
function realign(
  react: NormalizedNode,
  target: NormalizedNode,
): Alignment | null {
  if (sameNode(react, target)) return null;

  if (target.transparent && reachesThroughTransparent(target, react)) {
    return {
      label: target.transparent,
      react: [react],
      target: target.children,
    };
  }

  if (react.transparent && reachesThroughTransparent(react, target)) {
    return {
      label: `react:${react.transparent}`,
      react: react.children,
      target: [target],
    };
  }

  return null;
}

/**
 * Pair two child lists position by position, applying `realign` wherever the
 * nodes at a position differ. Returns equally long lists (`null` where one
 * side has run out); every rule applied is appended to `flattened`.
 */
function alignChildren(
  react: NormalizedNode[],
  target: NormalizedNode[],
  flattened: string[],
): [Array<NormalizedNode | null>, Array<NormalizedNode | null>] {
  const reactOut: Array<NormalizedNode | null> = [];
  const targetOut: Array<NormalizedNode | null> = [];
  const reactQueue = [...react];
  const targetQueue = [...target];

  while (reactQueue.length > 0 || targetQueue.length > 0) {
    const r = reactQueue[0];
    const t = targetQueue[0];
    const alignment = r && t ? realign(r, t) : null;

    if (alignment) {
      flattened.push(alignment.label);
      reactQueue.splice(0, 1, ...alignment.react);
      targetQueue.splice(0, 1, ...alignment.target);
      continue;
    }

    reactOut.push(reactQueue.shift() ?? null);
    targetOut.push(targetQueue.shift() ?? null);
  }

  return [reactOut, targetOut];
}

function diffTree(
  story: string,
  pathStr: string,
  a: NormalizedNode | null,
  b: NormalizedNode | null,
  out: Diff[],
  flattened: string[] = [],
): void {
  if (!a && !b) return;
  // A story rendered as a fragment has several roots (`#roots`); the other
  // port often renders the same nodes inside one story component. A
  // transparent wrapper facing `#roots` stands for its children as roots.
  const asRoots = (node: NormalizedNode): NormalizedNode => ({
    tag: '#roots',
    attrs: {},
    style: {},
    children: node.children,
  });

  if (a?.tag === '#roots' && b && b.tag !== '#roots' && b.transparent) {
    flattened.push(b.transparent);
    b = asRoots(b);
  } else if (b?.tag === '#roots' && a && a.tag !== '#roots' && a.transparent) {
    flattened.push(`react:${a.transparent}`);
    a = asRoots(a);
  }
  // At the snapshot root there is no sibling list to re-pair in, so a
  // transparent wrapper with a single child simply stands aside for it.
  for (
    let alignment = a && b ? realign(a, b) : null;
    a && b && alignment;
    alignment = realign(a, b)
  ) {
    if (alignment.react.length !== 1 || alignment.target.length !== 1) break;
    flattened.push(alignment.label);
    a = alignment.react[0];
    b = alignment.target[0];
  }
  if (!a) {
    out.push({ story, path: pathStr, kind: 'extra', target: b });
    return;
  }
  if (!b) {
    out.push({ story, path: pathStr, kind: 'missing', react: a });
    return;
  }
  if (a.tag !== b.tag) {
    out.push({
      story,
      path: pathStr,
      kind: 'tag',
      react: a.tag,
      target: b.tag,
    });
    // Soft-continue: if the two nodes share the same `class` attribute,
    // they almost certainly represent the same logical element rendered as
    // a different tag (e.g. React `<p class="x">` vs Angular `<span class="x">`,
    // or Angular's pre-refactor `<mzn-empty>` vs React's `<div>` host). Keep
    // walking the subtree so descendant diffs are not silently masked.
    // Otherwise (different class or text node etc.), preserve the original
    // early-return so genuinely-divergent subtrees do not explode the report.
    const aClass = a.attrs.class ?? '';
    const bClass = b.attrs.class ?? '';
    if (a.tag === '#text' || b.tag === '#text' || aClass !== bClass) {
      return;
    }
    // fall through to attrs/styles/children walk
  }
  if (a.tag === '#text') {
    if (a.text !== b.text)
      out.push({
        story,
        path: pathStr,
        kind: 'text',
        react: a.text,
        target: b.text,
      });
    return;
  }
  // attrs
  const attrKeys = new Set([...Object.keys(a.attrs), ...Object.keys(b.attrs)]);
  for (const k of [...attrKeys].sort()) {
    if (a.attrs[k] !== b.attrs[k]) {
      out.push({
        story,
        path: `${pathStr}@${k}`,
        kind: 'attr',
        react: a.attrs[k],
        target: b.attrs[k],
      });
    }
  }
  // styles
  const styleKeys = new Set([...Object.keys(a.style), ...Object.keys(b.style)]);
  for (const k of [...styleKeys].sort()) {
    if (a.style[k] !== b.style[k]) {
      out.push({
        story,
        path: `${pathStr}#${k}`,
        kind: 'style',
        react: a.style[k],
        target: b.style[k],
      });
    }
  }
  // children
  const [aChildren, bChildren] = alignChildren(
    a.children,
    b.children,
    flattened,
  );
  for (let i = 0; i < aChildren.length; i += 1) {
    const ac = aChildren[i];
    const bc = bChildren[i];
    const tag = (ac ?? bc)?.tag ?? '?';
    diffTree(story, nodePath(pathStr, i, tag), ac, bc, out, flattened);
  }
}

async function runComponent(
  browser: Browser,
  component: string,
  pascalName: string,
  reactIds: IndexEntry[],
  targetEntries: Map<string, IndexEntry>,
): Promise<{ component: string; diffs: Diff[]; flattenedHosts: number }> {
  const reactCtx = await browser.newContext();
  const targetCtx = await browser.newContext();

  /**
   * Pin both pages to the same instant.
   *
   * A story that renders `now` — TimePicker's Basic renders the current time
   * to the second — otherwise differs simply because the two dev servers
   * answered a few seconds apart, and reports a diff that says nothing about
   * either port. One timestamp is chosen per run and installed before any
   * page script runs, so `moment()`, `dayjs()` and friends all see it.
   *
   * Applied to every target. It started out Vue-only because the Angular
   * baseline had been signed off against a live clock, but a live clock is
   * exactly what made Angular's time stories change between two runs of the
   * same commit, so a branch could not be compared with main.
   */
  for (const ctx of [reactCtx, targetCtx]) {
    await ctx.addInitScript({ content: freezeClockSource(RUN_TIMESTAMP) });
    await ctx.route('**/*', stubRemoteImage);
  }

  const reactPage = await reactCtx.newPage();
  const targetPage = await targetCtx.newPage();
  const allDiffs: Diff[] = [];
  /** Story name → wrappers `diffTree` re-paired and portal roots left out. */
  const flattened = new Map<string, string[]>();
  const compDir = resolve(cfg.outDir, component);
  rmSync(compDir, { recursive: true, force: true });
  mkdirSync(compDir, { recursive: true });

  for (const entry of reactIds) {
    const story = entry.name;
    const targetEntry = targetEntries.get(entry.id);
    if (!targetEntry) {
      allDiffs.push({
        story,
        path: '/',
        kind: 'missing',
        react: entry.id,
        target: null,
      });
      continue;
    }
    try {
      const [r, n] = await Promise.all([
        snapshotStory(reactPage, REACT_URL, entry.id),
        snapshotStory(targetPage, cfg.url, entry.id),
      ]);
      const storyDiffs: Diff[] = [];
      const storyFlattened: string[] = [];
      diffTree(story, '/', r, n, storyDiffs, storyFlattened);
      for (const [side, snapshot] of [
        ['react', r],
        [cfg.id, n],
      ] as const) {
        const dormant = snapshot?.meta?.dormantPortalRoots ?? 0;
        const scaffolds = snapshot?.meta?.emptyScaffolds ?? 0;

        for (let i = 0; i < dormant; i += 1) {
          storyFlattened.push(`${side}: dormant portal root`);
        }
        for (let i = 0; i < scaffolds; i += 1) {
          storyFlattened.push(`${side}: empty scaffold`);
        }
      }
      if (storyFlattened.length > 0) flattened.set(story, storyFlattened);
      // Vue only. Turning argTypes comparison on for the Angular target would
      // change an acceptance criterion that port has already been signed off
      // against, so it stays off there until it is evaluated on its own.
      if (cfg.id === 'vue') {
        // Both pages are already parked on this story's iframe, so the preview
        // store can be queried without another navigation.
        const [reactArgs, targetArgs] = await Promise.all([
          readStoryArgs(reactPage, entry.id),
          readStoryArgs(targetPage, entry.id),
        ]);
        const compared = await diffStoryArgs(
          story,
          entry.id,
          cfg.url,
          reactArgs,
          targetArgs,
          storyDiffs,
        );

        writeFileSync(
          resolve(compDir, `${slug(story)}.args.json`),
          JSON.stringify(compared, null, 2),
        );
      }
      writeFileSync(
        resolve(compDir, `${slug(story)}.react.json`),
        JSON.stringify(r, null, 2),
      );
      writeFileSync(
        resolve(compDir, `${slug(story)}.${cfg.id}.json`),
        JSON.stringify(n, null, 2),
      );
      writeFileSync(
        resolve(compDir, `${slug(story)}.diff.json`),
        JSON.stringify(storyDiffs, null, 2),
      );
      allDiffs.push(...storyDiffs);
    } catch (e) {
      allDiffs.push({
        story,
        path: '/',
        kind: 'error',
        react: null,
        target: String((e as Error).message),
      });
    }
  }

  // Detect Angular-only stories.
  const reactIdSet = new Set(reactIds.map((e) => e.id));
  for (const [id, e] of targetEntries) {
    if (!reactIdSet.has(id))
      allDiffs.push({
        story: e.name,
        path: '/',
        kind: 'extra',
        react: null,
        target: id,
      });
  }

  await reactCtx.close();
  await targetCtx.close();

  // Source-level API parity (props/inputs/outputs) — runs once per component.
  // If either side has no single primary source file (e.g. meta-only React
  // dirs, multi-directive Angular folders), we silently skip API comparison.
  const apiResult = diffApi(pascalName, cfg.id);
  if (apiResult.reactFile && apiResult.targetFile) {
    for (const d of apiResult.diffs) {
      allDiffs.push({
        story: API_STORY,
        path: `${d.kind}.${d.name}`,
        kind: d.kind,
        react: d.side === 'missing' ? 'present' : 'missing',
        target: d.side === 'missing' ? 'missing' : 'present',
      });
    }
  }

  const suppressions = loadDeviations(cfg.deviationsFile);
  const filtered = allDiffs.filter(
    (d) =>
      !isSuppressed(
        suppressions,
        component,
        d.story,
        d.kind,
        // API diffs carry `<kind>.<member>` as their path; deviation rows for
        // them match on the member name, not on the whole kind.
        d.story === API_STORY ? d.path.slice(d.kind.length + 1) : undefined,
      ),
  );
  writeFileSync(
    resolve(compDir, 'report.txt'),
    renderReport(component, filtered, cfg.label, flattenedNotes(flattened)),
  );
  writeFileSync(
    resolve(compDir, 'diffs.json'),
    JSON.stringify(filtered, null, 2),
  );
  const flattenedHosts = [...flattened.values()].reduce(
    (sum, hosts) => sum + hosts.length,
    0,
  );

  return { component, diffs: filtered, flattenedHosts };
}

/**
 * One report line per story that had transparent component hosts lifted out
 * of its target snapshot, so a reader can tell the tree was reshaped and by
 * which components.
 */
function flattenedNotes(flattened: Map<string, string[]>): string[] {
  if (flattened.size === 0) return [];

  const lines = [
    'Re-paired or left out before comparing (see normalize.ts / diffTree):',
  ];

  for (const [story, hosts] of [...flattened.entries()].sort()) {
    const counts = new Map<string, number>();

    for (const host of hosts) counts.set(host, (counts.get(host) ?? 0) + 1);

    const list = [...counts.entries()]
      .map(([host, count]) => (count > 1 ? `${host} ×${count}` : host))
      .join(', ');

    lines.push(`  - ${story}: ${list}`);
  }

  return lines;
}

function slug(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

function groupByComponent(index: StoryIndex): Map<string, IndexEntry[]> {
  const out = new Map<string, IndexEntry[]>();
  for (const e of Object.values(index.entries)) {
    if (e.type && e.type !== 'story') continue;
    const slug = componentSlug(e.title);
    const arr = out.get(slug) ?? [];
    arr.push(e);
    out.set(slug, arr);
  }
  return out;
}

function pascalNameForSlug(entries: IndexEntry[]): string {
  return entries.length > 0 ? lastTitleSegment(entries[0].title) : '';
}

/**
 * Pull `--target <id>` / `--target=<id>` out of argv and return the rest, so
 * the target value is never mistaken for the component name.
 */
function parseTarget(argv: string[]): { targetId: TargetId; rest: string[] } {
  const rest: string[] = [];
  let targetId: TargetId = 'ng';

  const coerce = (value: string | undefined): TargetId => {
    if (value === 'ng' || value === 'vue') return value;
    console.error(
      `Unknown --target "${value ?? ''}". Expected one of: ng, vue.`,
    );
    process.exit(2);
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === '--target') {
      targetId = coerce(argv[i + 1]);
      i += 1;
      continue;
    }

    if (arg.startsWith('--target=')) {
      targetId = coerce(arg.slice('--target='.length));
      continue;
    }

    rest.push(arg);
  }

  return { targetId, rest };
}

async function main(): Promise<void> {
  const { targetId, rest: args } = parseTarget(process.argv.slice(2));

  cfg = TARGETS[targetId];

  const all = args.includes('--all');
  const shouldSaveBaseline = args.includes('--save-baseline');
  const shouldCompareBaseline = args.includes('--baseline');
  const component = args.find((a) => !a.startsWith('--'));

  if (shouldSaveBaseline && shouldCompareBaseline) {
    console.error('Pass either --save-baseline or --baseline, not both.');
    process.exit(2);
  }
  if (!all && !component) {
    console.error(
      'Usage: yarn parity -- <component>   |   yarn parity:all\n' +
        '       yarn parity:vue -- <component>   |   yarn parity:vue:all',
    );
    process.exit(2);
  }

  if (all) rmSync(cfg.outDir, { recursive: true, force: true });
  mkdirSync(cfg.outDir, { recursive: true });
  const [reactIndex, targetIndex] = await Promise.all([
    fetchIndex(REACT_URL),
    fetchIndex(cfg.url),
  ]);
  const reactByComp = groupByComponent(reactIndex);
  const targetByComp = groupByComponent(targetIndex);

  // `main` has already exited when neither `--all` nor a component is given.
  const components =
    all || !component ? [...reactByComp.keys()].sort() : [component];
  const browser = await chromium.launch();
  let totalDiffs = 0;
  let totalAdded = 0;
  let totalResolved = 0;
  let totalFlattened = 0;
  const withoutBaseline: string[] = [];
  const summary: {
    component: string;
    count: number;
    added?: number;
    resolved?: number;
  }[] = [];
  for (const c of components) {
    const reactIds = reactByComp.get(c) ?? [];
    if (reactIds.length === 0) {
      // eslint-disable-next-line no-console
      console.log(`! ${c}: no React stories found, skipping`);
      continue;
    }
    const targetEntries = new Map(
      (targetByComp.get(c) ?? []).map((e) => [e.id, e] as const),
    );
    const pascalName = pascalNameForSlug(reactIds);
    const { diffs, flattenedHosts } = await runComponent(
      browser,
      c,
      pascalName,
      reactIds,
      targetEntries,
    );
    totalDiffs += diffs.length;
    totalFlattened += flattenedHosts;

    if (shouldSaveBaseline) saveBaseline(cfg.id, c, diffs);

    const baseline = shouldCompareBaseline
      ? compareWithBaseline(cfg.id, c, diffs)
      : null;

    if (shouldCompareBaseline && !baseline) withoutBaseline.push(c);

    if (baseline) {
      const compDir = resolve(cfg.outDir, c);

      totalAdded += baseline.added.length;
      totalResolved += baseline.resolved.length;
      summary.push({
        component: c,
        count: diffs.length,
        added: baseline.added.length,
        resolved: baseline.resolved.length,
      });
      writeFileSync(
        resolve(compDir, 'baseline.txt'),
        [
          `Compared with the baseline recorded on ${baseline.commit}.`,
          '',
          renderReport(`${c} — new since baseline`, baseline.added, cfg.label),
          renderReport(
            `${c} — resolved since baseline`,
            baseline.resolved,
            cfg.label,
          ),
        ].join('\n'),
      );
    } else {
      summary.push({ component: c, count: diffs.length });
    }

    // eslint-disable-next-line no-console
    console.log(
      baseline
        ? `${baseline.added.length === 0 ? 'OK' : 'XX'} ${c}: ` +
            `+${baseline.added.length} new, -${baseline.resolved.length} resolved ` +
            `(${diffs.length} total, baseline ${baseline.commit})`
        : `${diffs.length === 0 ? 'OK' : 'XX'} ${c}: ${diffs.length} diff(s)`,
    );
  }
  await browser.close();

  writeFileSync(
    resolve(cfg.outDir, 'summary.json'),
    JSON.stringify(summary, null, 2),
  );
  const footer = [`\nTotal diffs (react vs ${cfg.label}): ${totalDiffs}`];

  if (totalFlattened > 0) {
    footer.push(
      `Wrappers re-paired / dormant portal roots left out: ${totalFlattened} (listed in each report.txt)`,
    );
  }
  if (shouldSaveBaseline) {
    footer.push(`Baseline saved to tools/parity/.baseline/${cfg.id}/`);
  }
  if (shouldCompareBaseline) {
    footer.push(
      `Against baseline: +${totalAdded} new, -${totalResolved} resolved`,
    );
    if (withoutBaseline.length > 0) {
      footer.push(
        `No baseline for: ${withoutBaseline.join(', ')} — judged on absolute count. ` +
          'Record one on main with --save-baseline.',
      );
    }
  }
  // eslint-disable-next-line no-console
  console.log(footer.join('\n'));

  if (shouldCompareBaseline) {
    // No baseline means nothing to subtract, so every diff counts as new.
    const unbaselined = summary
      .filter((s) => withoutBaseline.includes(s.component))
      .reduce((sum, s) => sum + s.count, 0);

    process.exit(totalAdded + unbaselined === 0 ? 0 : 1);
  }
  process.exit(totalDiffs === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
