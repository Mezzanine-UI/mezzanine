#!/usr/bin/env node
/**
 * Static check: React and a port's story files agree on `title` and on the
 * set and order of exported stories.
 *
 * The browser harness already reports missing/extra stories, but only after
 * booting two Storybooks and driving Playwright. This runs in under a second
 * and is meant to gate that slow path — a missing story is a spec violation
 * (rule R6: the Storybooks must present identical scenarios), not something
 * to discover five minutes into a parity run.
 *
 * React stories without a counterpart file are not errors: they are simply
 * not ported yet.
 *
 * Usage:
 *   node tools/parity/check-story-parity.mjs               Vue (runs in CI)
 *   node tools/parity/check-story-parity.mjs --target ng   Angular (local
 *     only until the stories it reports are ported; see WP-80)
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  compareStories,
  parseStories,
  unportedStories,
} from './story-parity.mjs';
import { repoRoot, report, walk } from './vue-fs.mjs';

/**
 * Angular-only stories kept on purpose (decision D-18). Each demonstrates
 * something only Angular has, so React has nothing to mirror.
 */
const ANGULAR_ONLY = {
  /** Whole titles with no React counterpart. */
  titles: new Set([
    // `packages/ng/picker`: the shared picker internals, shown for Angular
    // maintainers. The browser harness never sees it; this is its only record.
    'Internal/Picker',
  ]),
  /** Extra stories under a title React also has. */
  stories: {
    // ControlValueAccessor with `ngModel` / `formControl`.
    'Data Entry/Input': ['FormBinding'],
  },
};

const TARGETS = {
  vue: {
    checkComponent: true,
    deviationsFile: 'DEVIATIONS-VUE.md',
    label: 'Vue',
    onlyStories: {},
    onlyTitles: new Set(),
    root: 'packages/vue',
  },
  ng: {
    checkComponent: false,
    deviationsFile: 'DEVIATIONS.md',
    label: 'Angular',
    onlyStories: ANGULAR_ONLY.stories,
    onlyTitles: ANGULAR_ONLY.titles,
    root: 'packages/ng',
  },
};

function parseTarget(argv) {
  const index = argv.indexOf('--target');
  const inline = argv.find((a) => a.startsWith('--target='));

  if (index === -1 && !inline) return 'vue';

  const id = inline ? inline.slice('--target='.length) : argv[index + 1];

  if (!Object.hasOwn(TARGETS, id)) {
    console.error(`Unknown --target "${id}". Use one of: vue, ng.`);
    process.exit(2);
  }

  return id;
}

const target = TARGETS[parseTarget(process.argv.slice(2))];
const read = (file) => ({ file, ...parseStories(readFileSync(file, 'utf8')) });

const reactFiles = await walk(resolve(repoRoot, 'packages/react/src'), (n) =>
  n.endsWith('.stories.tsx'),
);
// `_`-prefixed directories (`_internal`, `_smoke`) are not ported components
// and have no React counterpart by design.
const portFiles = (
  await walk(resolve(repoRoot, target.root), (n) => n.endsWith('.stories.ts'))
).filter((f) => !/\/_[^/]*\//.test(f));

const deviationsPath = resolve(repoRoot, target.deviationsFile);
const unported = existsSync(deviationsPath)
  ? unportedStories(readFileSync(deviationsPath, 'utf8'))
  : new Set();

const reactByTitle = new Map();

for (const file of reactFiles) {
  const entry = read(file);

  if (entry.title) reactByTitle.set(entry.title, entry);
}

const problems = [];

for (const file of portFiles) {
  const port = read(file);

  if (!port.title) {
    problems.push({ file, reason: 'no `title` found in the story meta' });
    continue;
  }

  if (target.onlyTitles.has(port.title)) continue;

  const react = reactByTitle.get(port.title);

  if (!react) {
    problems.push({
      file,
      reason:
        `title "${port.title}" has no React counterpart. Story ids are derived ` +
        'from title + export name, so a title that differs by even one ' +
        'character makes every story of this component unpairable.',
    });
    continue;
  }

  const reasons = compareStories(react, port, {
    allowedExtra: target.onlyStories[port.title] ?? [],
    checkComponent: target.checkComponent,
    label: target.label,
    unported,
  });

  for (const reason of reasons) problems.push({ file, reason });
}

report(
  `story parity check (${reactFiles.length} react / ${portFiles.length} ${target.label.toLowerCase()})`,
  portFiles.length,
  problems,
);
