import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  isInScope,
  parseDiagnostics,
  partitionDiagnostics,
} from '../diagnostics.mjs';

const REPO = '/repo';

function parse(output, cwd = REPO) {
  return parseDiagnostics({ cwd, output, repoRoot: REPO });
}

test('parses a tsc diagnostic line', () => {
  const output =
    "packages/react/src/Tag/Tag.stories.tsx(389,11): error TS2322: Type 'Element[]' is not assignable.";

  assert.deepEqual(parse(output), [
    {
      code: 'TS2322',
      column: 11,
      file: 'packages/react/src/Tag/Tag.stories.tsx',
      line: 389,
      text: output,
    },
  ]);
});

test('normalises files to repo-relative paths whatever directory the checker ran in', () => {
  const [diagnostic] = parse(
    "../core/src/button/index.ts(1,1): error TS6059: File is not under 'rootDir'.",
    '/repo/packages/ng',
  );

  assert.equal(diagnostic.file, 'packages/core/src/button/index.ts');
});

test('keeps continuation lines with the diagnostic they belong to', () => {
  const output = [
    "a.ts(1,2): error TS2322: Type 'A' is not assignable to type 'B'.",
    "  Property 'x' is missing in type 'A'.",
    'b.ts(3,4): error TS6133: unused.',
  ].join('\n');
  const diagnostics = parse(output);

  assert.equal(diagnostics.length, 2);
  assert.match(diagnostics[0].text, /Property 'x' is missing/);
});

test('parses Angular template diagnostics', () => {
  const [diagnostic] = parse(
    "packages/ng/button/button.component.ts(12,5): error NG8002: Can't bind to 'foo'.",
  );

  assert.equal(diagnostic.code, 'NG8002');
});

test('diagnostics without a file are kept as project-level errors', () => {
  const [diagnostic] = parse(
    "error TS5083: Cannot read file '/repo/tsconfig.nope.json'.",
  );

  assert.equal(diagnostic.file, null);
  assert.equal(diagnostic.code, 'TS5083');
});

test('ignores output that is not a diagnostic', () => {
  assert.deepEqual(parse('\nFound 2 errors in 1 file.\n'), []);
});

test('isInScope matches on path segments', () => {
  assert.equal(
    isInScope(
      'packages/react/src/Button/Button.tsx',
      'packages/react/src/Button',
    ),
    true,
  );
  assert.equal(
    isInScope(
      'packages/react/src/ButtonGroup/ButtonGroup.tsx',
      'packages/react/src/Button',
    ),
    false,
  );
  assert.equal(
    isInScope(
      'packages/react/src/Button/Button.tsx',
      'packages/react/src/Button/Button.tsx',
    ),
    true,
  );
  assert.equal(isInScope('anything/at/all.ts', '.'), true);
});

test('partitions diagnostics into in-scope, out-of-scope and dependency noise', () => {
  const diagnostics = parse(
    [
      'packages/react/src/Button/Button.tsx(1,1): error TS1: in scope.',
      'packages/react/src/Tag/Tag.tsx(1,1): error TS2: elsewhere.',
      'node_modules/some-lib/index.d.ts(1,1): error TS3: dependency.',
      'packages/react/node_modules/x/index.d.ts(1,1): error TS4: nested dependency.',
      'error TS5083: project level.',
    ].join('\n'),
  );
  const { inScope, outOfScope } = partitionDiagnostics(diagnostics, [
    'packages/react/src/Button',
  ]);

  assert.deepEqual(
    inScope.map((d) => d.code),
    ['TS1', 'TS5083'],
  );
  assert.deepEqual(
    outOfScope.map((d) => d.code),
    ['TS2'],
  );
});

test('parses the pretty format ngc always prints, relative to its project', () => {
  const output = [
    "\u001b[96mtag/tag.component.ts\u001b[0m:\u001b[93m262\u001b[0m:\u001b[93m14\u001b[0m - \u001b[91merror\u001b[0m\u001b[90m TS2322: \u001b[0mType 'string' is not assignable to type 'number'.",
    '',
    '\u001b[7m262\u001b[0m export const __probe: number = "x";',
    '\u001b[7m   \u001b[0m \u001b[91m             ~~~~~~~\u001b[0m',
    '',
    "badge/badge.component.ts:10:5 - error NG9: Property 'nope' does not exist on type 'MznBadge'.",
  ].join('\n');
  const diagnostics = parse(output, '/repo/packages/ng');

  assert.deepEqual(
    diagnostics.map(({ code, column, file, line }) => ({
      code,
      column,
      file,
      line,
    })),
    [
      {
        code: 'TS2322',
        column: 14,
        file: 'packages/ng/tag/tag.component.ts',
        line: 262,
      },
      {
        code: 'NG9',
        column: 5,
        file: 'packages/ng/badge/badge.component.ts',
        line: 10,
      },
    ],
  );
  // Rewritten to the one-line form so every checker reads the same and the
  // path can be opened from the repo root; the code frame is dropped.
  assert.equal(
    diagnostics[0].text,
    "packages/ng/tag/tag.component.ts(262,14): error TS2322: Type 'string' is not assignable to type 'number'.",
  );
});
