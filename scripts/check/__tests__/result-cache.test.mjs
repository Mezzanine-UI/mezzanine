import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { withResultCache } from '../result-cache.mjs';

const task = {
  args: ['pkg', '--max-warnings=0'],
  bin: 'eslint',
  kind: 'lint',
  project: { name: 'demo', root: 'pkg' },
  scopes: ['pkg'],
};
let repo;
let cacheDir;
let calls;

function cachedRunner(result) {
  return withResultCache({
    cacheDir,
    repoRoot: repo,
    run: async (ranTask) => {
      calls += 1;

      return {
        code: 0,
        durationMs: 5,
        output: 'fresh',
        task: ranTask,
        ...result,
      };
    },
  });
}

beforeEach(() => {
  repo = mkdtempSync(path.join(os.tmpdir(), 'mzn-check-'));
  cacheDir = path.join(repo, 'cache');
  calls = 0;
  mkdirSync(cacheDir);
  mkdirSync(path.join(repo, 'pkg'));
  writeFileSync(path.join(repo, 'pkg/a.ts'), 'one');
});

afterEach(() => {
  rmSync(repo, { force: true, recursive: true });
});

test('replays the previous result while the inputs are unchanged', async () => {
  const run = cachedRunner();
  const first = await run(task);
  const second = await run(task);

  assert.equal(calls, 1);
  assert.equal(first.cached, undefined);
  assert.equal(second.cached, true);
  assert.equal(second.output, 'fresh');
  assert.equal(second.code, 0);
});

test('a failing verdict is replayed too, with its output', async () => {
  const run = cachedRunner({ code: 1, output: '1:1  error  bad' });

  await run(task);

  const second = await run(task);

  assert.equal(calls, 1);
  assert.equal(second.code, 1);
  assert.equal(second.output, '1:1  error  bad');
});

test('runs again once an input changes', async () => {
  const run = cachedRunner();

  await run(task);
  writeFileSync(path.join(repo, 'pkg/a.ts'), 'two, and longer');
  await run(task);

  assert.equal(calls, 2);
});

test('a different command over the same files does not share the result', async () => {
  const run = cachedRunner();

  await run(task);
  await run({ ...task, args: [...task.args, '--fix'] });

  assert.equal(calls, 2);
});

test('a crash is never replayed', async () => {
  const run = cachedRunner({ code: null, output: 'killed' });

  await run(task);
  await run(task);

  assert.equal(calls, 2);
});
