import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { computeFingerprint, inputsFor } from '../fingerprint.mjs';
import { PROJECTS } from '../projects.mjs';

const project = (name) => PROJECTS.find((candidate) => candidate.name === name);
let repo;

function write(relative, content = 'x') {
  const file = path.join(repo, relative);

  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
}

function fingerprint(overrides = {}) {
  return computeFingerprint({
    files: [],
    paths: ['pkg'],
    repoRoot: repo,
    salt: 'tsc -p x',
    ...overrides,
  });
}

beforeEach(() => {
  repo = mkdtempSync(path.join(os.tmpdir(), 'mzn-check-'));
  write('pkg/a.ts');
  write('pkg/nested/b.ts');
});

afterEach(() => {
  rmSync(repo, { force: true, recursive: true });
});

test('is stable while nothing changes', () => {
  assert.equal(fingerprint(), fingerprint());
});

test('changes when a file is edited', () => {
  const before = fingerprint();

  write('pkg/nested/b.ts', 'changed content');

  assert.notEqual(fingerprint(), before);
});

test('changes when a file is only touched', () => {
  const before = fingerprint();
  const later = new Date(Date.now() + 60_000);

  utimesSync(path.join(repo, 'pkg/a.ts'), later, later);

  assert.notEqual(fingerprint(), before);
});

test('changes when a file is added or removed', () => {
  const before = fingerprint();

  write('pkg/c.ts');

  const withExtra = fingerprint();

  assert.notEqual(withExtra, before);

  rmSync(path.join(repo, 'pkg/c.ts'));

  assert.equal(fingerprint(), before);
});

test('ignores dependencies and build output', () => {
  const before = fingerprint();

  write('pkg/node_modules/lib/index.js');
  write('pkg/dist/a.js');
  write('pkg/coverage/lcov.info');

  assert.equal(fingerprint(), before);
});

test('tracks single files, including ones that do not exist yet', () => {
  const before = fingerprint({ files: ['yarn.lock'] });

  write('yarn.lock');

  assert.notEqual(fingerprint({ files: ['yarn.lock'] }), before);
});

test('a path may be a single file', () => {
  const before = fingerprint({ paths: ['pkg/a.ts'] });

  write('pkg/nested/b.ts', 'changed content');
  assert.equal(fingerprint({ paths: ['pkg/a.ts'] }), before);

  write('pkg/a.ts', 'changed content');
  assert.notEqual(fingerprint({ paths: ['pkg/a.ts'] }), before);
});

test('differs between commands over the same files', () => {
  assert.notEqual(
    fingerprint({ salt: 'tsc -p x' }),
    fingerprint({ salt: 'ngc -p x' }),
  );
});

test('a type check depends on its package and on the shared sources it imports', () => {
  const inputs = inputsFor({
    kind: 'types',
    project: project('react'),
    scopes: ['packages/react/src/Button'],
  });

  assert.deepEqual(inputs.paths, [
    'packages/react',
    'packages/core/src',
    'packages/icons/src',
    'packages/system/src',
  ]);
  assert.ok(inputs.files.includes('yarn.lock'));
  assert.ok(inputs.files.includes('tsconfig.base.json'));
});

test('lint depends on the requested scopes and the ESLint config', () => {
  const inputs = inputsFor({
    kind: 'lint',
    project: project('vue'),
    scopes: ['packages/vue/button'],
  });

  assert.deepEqual(inputs.paths, ['packages/vue/button']);
  assert.ok(inputs.files.includes('eslint.config.mjs'));
});

test('the tools project can import from anywhere, so it depends on the whole repo', () => {
  assert.deepEqual(
    inputsFor({ kind: 'types', project: project('tools'), scopes: ['.'] })
      .paths,
    ['.'],
  );
});
