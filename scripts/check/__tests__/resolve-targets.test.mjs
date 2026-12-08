import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PROJECTS } from '../projects.mjs';
import { resolveTargets } from '../resolve-targets.mjs';

const REPO = '/repo';
const everythingExists = () => true;

function resolve(targets, overrides = {}) {
  return resolveTargets({
    cwd: REPO,
    exists: everythingExists,
    projects: PROJECTS,
    repoRoot: REPO,
    targets,
    ...overrides,
  });
}

function scopesOf(result) {
  return Object.fromEntries(
    result.map((entry) => [entry.project.name, entry.scopes]),
  );
}

test('no target means every project, each scoped to its own root', () => {
  const scopes = scopesOf(resolve([]));

  assert.deepEqual(
    Object.keys(scopes).sort(),
    PROJECTS.map((p) => p.name).sort(),
  );
  assert.deepEqual(scopes.react, ['packages/react']);
  assert.deepEqual(scopes.tools, ['.']);
});

test('a project name selects the whole package', () => {
  assert.deepEqual(scopesOf(resolve(['react'])), { react: ['packages/react'] });
});

test('"angular" is an alias of ng', () => {
  assert.deepEqual(scopesOf(resolve(['angular'])), { ng: ['packages/ng'] });
});

test('a path inside a package is owned by that package', () => {
  assert.deepEqual(scopesOf(resolve(['packages/react/src/Button'])), {
    react: ['packages/react/src/Button'],
  });
});

test('ownership is decided on path segments, not on string prefixes', () => {
  // `packages/react-extra` must not be claimed by `packages/react`.
  assert.deepEqual(scopesOf(resolve(['packages/react-extra/x.ts'])), {
    tools: ['packages/react-extra/x.ts'],
  });
});

test('paths outside every package fall to the tools project', () => {
  assert.deepEqual(scopesOf(resolve(['tools/parity', 'eslint.config.mjs'])), {
    tools: ['tools/parity', 'eslint.config.mjs'],
  });
});

test('several targets can span packages', () => {
  assert.deepEqual(
    scopesOf(
      resolve([
        'packages/react/src/Drawer',
        'packages/vue/drawer',
        'packages/ng/drawer',
      ]),
    ),
    {
      ng: ['packages/ng/drawer'],
      react: ['packages/react/src/Drawer'],
      vue: ['packages/vue/drawer'],
    },
  );
});

test('a directory above the packages expands to every project below it', () => {
  const scopes = scopesOf(resolve(['packages']));

  assert.deepEqual(scopes.react, ['packages/react']);
  assert.deepEqual(scopes.vue, ['packages/vue']);
  assert.equal(scopes.tools, undefined);
});

test('"." is the whole repo', () => {
  assert.deepEqual(scopesOf(resolve(['.'])), scopesOf(resolve([])));
});

test('relative paths are resolved against the directory the command ran in', () => {
  assert.deepEqual(
    scopesOf(resolve(['src/Button'], { cwd: '/repo/packages/react' })),
    {
      react: ['packages/react/src/Button'],
    },
  );
});

test('a whole-package target absorbs narrower targets in the same package', () => {
  assert.deepEqual(scopesOf(resolve(['packages/react/src/Button', 'react'])), {
    react: ['packages/react'],
  });
});

test('duplicate targets are collapsed', () => {
  assert.deepEqual(
    scopesOf(resolve(['packages/vue/button', 'packages/vue/button/'])),
    {
      vue: ['packages/vue/button'],
    },
  );
});

test('paths outside the repository are rejected', () => {
  assert.throws(() => resolve(['../elsewhere']), /outside the repository/);
  assert.throws(() => resolve(['/etc/passwd']), /outside the repository/);
});

test('paths that do not exist are rejected', () => {
  assert.throws(
    () => resolve(['packages/react/src/Nope'], { exists: () => false }),
    /does not exist/,
  );
});
