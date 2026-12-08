import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_JOBS, parseArgs } from '../args.mjs';

test('defaults to lint + types on the whole repo', () => {
  assert.deepEqual(parseArgs([]), {
    cache: true,
    changed: false,
    help: false,
    jobs: DEFAULT_JOBS,
    lint: true,
    targets: [],
    templates: false,
    types: true,
  });
});

test('--lint-only and --types-only narrow the checks', () => {
  assert.equal(parseArgs(['--lint-only']).types, false);
  assert.equal(parseArgs(['--lint-only']).lint, true);
  assert.equal(parseArgs(['--types-only']).lint, false);
  assert.equal(parseArgs(['--types-only']).types, true);
});

test('--lint-only together with --types-only is rejected', () => {
  assert.throws(() => parseArgs(['--lint-only', '--types-only']), /both/);
});

test('collects every positional argument as a target', () => {
  assert.deepEqual(parseArgs(['react', 'packages/vue/button']).targets, [
    'react',
    'packages/vue/button',
  ]);
});

test('parses the boolean flags', () => {
  const parsed = parseArgs(['--changed', '--templates', '--no-cache']);

  assert.equal(parsed.changed, true);
  assert.equal(parsed.templates, true);
  assert.equal(parsed.cache, false);
});

test('--jobs accepts both spellings and validates the value', () => {
  assert.equal(parseArgs(['--jobs', '2']).jobs, 2);
  assert.equal(parseArgs(['--jobs=5']).jobs, 5);
  assert.throws(() => parseArgs(['--jobs', '0']), /positive integer/);
  assert.throws(() => parseArgs(['--jobs', 'many']), /positive integer/);
  assert.throws(() => parseArgs(['--jobs']), /positive integer/);
});

test('unknown flags are rejected instead of being read as paths', () => {
  assert.throws(() => parseArgs(['--fast']), /Unknown option: --fast/);
});

test('--changed cannot be combined with explicit targets', () => {
  assert.throws(() => parseArgs(['--changed', 'react']), /--changed/);
});
