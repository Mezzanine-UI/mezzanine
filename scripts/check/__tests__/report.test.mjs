import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterCheckable } from '../changed.mjs';
import { evaluateResult } from '../report.mjs';

const REPO = '/repo';
const project = { name: 'react' };

function evaluate(result) {
  return evaluateResult({ repoRoot: REPO, result });
}

function typesResult(overrides) {
  return {
    code: 2,
    durationMs: 10,
    output: '',
    task: { kind: 'types', project, scopes: ['packages/react/src/Button'] },
    ...overrides,
  };
}

test('a clean type check passes', () => {
  assert.equal(evaluate(typesResult({ code: 0 })).ok, true);
});

test('errors inside the scope fail the check and are printed', () => {
  const evaluation = evaluate(
    typesResult({
      output: 'packages/react/src/Button/Button.tsx(1,1): error TS2322: nope.',
    }),
  );

  assert.equal(evaluation.ok, false);
  assert.equal(evaluation.problems, 1);
  assert.match(evaluation.body, /TS2322/);
});

test('errors outside the scope do not fail it, but are counted', () => {
  const evaluation = evaluate(
    typesResult({
      output: 'packages/react/src/Tag/Tag.tsx(1,1): error TS2322: elsewhere.',
    }),
  );

  assert.equal(evaluation.ok, true);
  assert.equal(evaluation.outOfScope, 1);
  assert.equal(evaluation.body, '');
});

test('a checker that fails without a readable diagnostic is never reported as passing', () => {
  const evaluation = evaluate(
    typesResult({ code: 1, output: 'FATAL ERROR: heap out of memory' }),
  );

  assert.equal(evaluation.ok, false);
  assert.match(evaluation.body, /heap out of memory/);
});

test('a checker killed by a signal fails even if it printed out-of-scope errors first', () => {
  const evaluation = evaluate(
    typesResult({
      code: null,
      output: 'packages/react/src/Tag/Tag.tsx(1,1): error TS2322: elsewhere.',
    }),
  );

  assert.equal(evaluation.ok, false);
});

test('lint passes on exit code 0 and fails otherwise', () => {
  const task = { kind: 'lint', project, scopes: ['packages/react'] };

  assert.equal(evaluate({ code: 0, durationMs: 1, output: '', task }).ok, true);

  const failed = evaluate({
    code: 1,
    durationMs: 1,
    output: '  1:1  error  bad  some/rule\n',
    task,
  });

  assert.equal(failed.ok, false);
  assert.match(failed.body, /some\/rule/);
});

test('--changed keeps only files a checker can read', () => {
  assert.deepEqual(
    filterCheckable([
      'a.ts',
      'b.tsx',
      'c.vue',
      'd.mjs',
      'e.scss',
      'README.md',
      'f.json',
      'g.js',
      'h.cjs',
      'i.jsx',
    ]),
    ['a.ts', 'b.tsx', 'c.vue', 'd.mjs', 'g.js', 'h.cjs', 'i.jsx'],
  );
});
