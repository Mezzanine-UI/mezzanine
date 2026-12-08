import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PROJECTS } from '../projects.mjs';
import { buildTasks } from '../tasks.mjs';

const project = (name) => PROJECTS.find((candidate) => candidate.name === name);
const OPTIONS = {
  cache: true,
  cacheDir: '/repo/node_modules/.cache/mzn-check',
  lint: true,
  templates: false,
  types: true,
};

function tasksFor(entries, overrides = {}) {
  return buildTasks({ entries, options: { ...OPTIONS, ...overrides } });
}

test('each project gets one lint task and one types task', () => {
  const tasks = tasksFor([
    { project: project('react'), scopes: ['packages/react/src/Button'] },
  ]);

  assert.deepEqual(
    tasks.map((task) => `${task.kind}:${task.project.name}`),
    ['types:react', 'lint:react'],
  );
});

test('--lint-only and --types-only drop the other kind', () => {
  const entries = [{ project: project('react'), scopes: ['packages/react'] }];

  assert.deepEqual(
    tasksFor(entries, { types: false }).map((task) => task.kind),
    ['lint'],
  );
  assert.deepEqual(
    tasksFor(entries, { lint: false }).map((task) => task.kind),
    ['types'],
  );
});

test('lint runs on the scopes only, with a per-project content cache', () => {
  const [, lint] = tasksFor([
    { project: project('react'), scopes: ['packages/react/src/Button'] },
  ]);

  assert.equal(lint.bin, 'eslint');
  assert.ok(lint.args.includes('packages/react/src/Button'));
  assert.ok(lint.args.includes('--max-warnings=0'));
  assert.deepEqual(
    lint.args.slice(
      lint.args.indexOf('--cache-location'),
      lint.args.indexOf('--cache-location') + 2,
    ),
    ['--cache-location', '/repo/node_modules/.cache/mzn-check/eslint-react'],
  );
});

test('types always check the whole project, incrementally', () => {
  const [types] = tasksFor([
    { project: project('react'), scopes: ['packages/react/src/Button'] },
  ]);

  assert.equal(types.bin, 'tsc');
  assert.deepEqual(types.args.slice(0, 2), [
    '-p',
    'packages/react/tsconfig.check.json',
  ]);
  assert.ok(types.args.includes('--incremental'));
  assert.ok(
    types.args.includes(
      '/repo/node_modules/.cache/mzn-check/react.tsbuildinfo',
    ),
  );
  assert.ok(!types.args.includes('packages/react/src/Button'));
});

test('--no-cache disables both caches', () => {
  const [types, lint] = tasksFor(
    [{ project: project('react'), scopes: ['packages/react'] }],
    { cache: false },
  );

  assert.ok(!types.args.includes('--tsBuildInfoFile'));
  assert.ok(!lint.args.includes('--cache'));
});

test('vue is type-checked with vue-tsc', () => {
  const [types] = tasksFor([
    { project: project('vue'), scopes: ['packages/vue'] },
  ]);

  assert.equal(types.bin, 'vue-tsc');
});

test('angular uses tsc by default and ngc with --templates', () => {
  const entries = [{ project: project('ng'), scopes: ['packages/ng'] }];

  assert.equal(tasksFor(entries)[0].bin, 'tsc');

  const [withTemplates] = tasksFor(entries, { templates: true });

  assert.equal(withTemplates.bin, 'ngc');
  // ngc gains nothing from a build-info file, so it is not given one.
  assert.ok(!withTemplates.args.includes('--incremental'));
});

test('the tools project never lints into the packages', () => {
  const [, lint] = tasksFor([{ project: project('tools'), scopes: ['.'] }]);

  assert.deepEqual(
    lint.args.slice(
      lint.args.indexOf('--ignore-pattern'),
      lint.args.indexOf('--ignore-pattern') + 2,
    ),
    ['--ignore-pattern', 'packages/'],
  );
});

test('ngc reports paths relative to its project, tsc relative to the repo root', () => {
  const entries = [{ project: project('ng'), scopes: ['packages/ng'] }];

  assert.equal(tasksFor(entries)[0].diagnosticsCwd, '.');
  assert.equal(
    tasksFor(entries, { templates: true })[0].diagnosticsCwd,
    'packages/ng',
  );
});
