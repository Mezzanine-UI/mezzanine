import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { extractAngularApi } from '../api.ts';
import { isSuppressed, loadDeviations } from '../deviations.ts';

const dir = mkdtempSync(join(tmpdir(), 'parity-deviations-'));
let seq = 0;

function tempFile(name: string, content: string): string {
  seq += 1;
  const file = join(dir, `${seq}-${name}`);

  writeFileSync(file, content);

  return file;
}

function table(target: string, rows: string[]): string {
  return tempFile(
    'DEVIATIONS.md',
    [
      `| Component | Story | Kind | Member | React | ${target} | Reason | Approved |`,
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
      ...rows,
    ].join('\n'),
  );
}

test('an API row suppresses only the member it names', () => {
  const s = loadDeviations(
    table('Angular', [
      '| modal | **api** | input | `dialogStyle` | — | dialogStyle | reason | 2026-12-23 |',
    ]),
  );

  assert.equal(
    isSuppressed(s, 'modal', '__api__', 'input', 'dialogStyle'),
    true,
  );
  assert.equal(isSuppressed(s, 'modal', '__api__', 'input', 'title'), false);
  assert.equal(
    isSuppressed(s, 'modal', '__api__', 'output', 'dialogStyle'),
    false,
  );
  assert.equal(
    isSuppressed(s, 'drawer', '__api__', 'input', 'dialogStyle'),
    false,
  );
});

test('a rename row lists both names and suppresses both diffs', () => {
  const s = loadDeviations(
    table('Angular', [
      '| accordion | **api** | output | `change`, `expandedChange` | onChange | expandedChange | reason | 2026-04-15 |',
    ]),
  );

  assert.equal(
    isSuppressed(s, 'accordion', '__api__', 'output', 'change'),
    true,
  );
  assert.equal(
    isSuppressed(s, 'accordion', '__api__', 'output', 'expandedChange'),
    true,
  );
  assert.equal(
    isSuppressed(s, 'accordion', '__api__', 'output', 'open'),
    false,
  );
});

test('an API row without a member name is rejected', () => {
  for (const member of ['—', '', '-', '*']) {
    assert.throws(
      () =>
        loadDeviations(
          table('Angular', [
            `| upload | **api** | input | ${member} | a | b | reason | 2026-04-14 |`,
          ]),
        ),
      /upload.*member/i,
    );
  }
});

test('an API row in a table with no Member column is rejected', () => {
  const file = tempFile(
    'DEVIATIONS.md',
    [
      '| Component | Story | Kind | React | Angular | Reason | Approved |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      '| upload | **api** | input | a | b | reason | 2026-04-14 |',
    ].join('\n'),
  );

  assert.throws(() => loadDeviations(file), /member/i);
});

test('an unknown kind is rejected instead of silently matching nothing', () => {
  assert.throws(
    () =>
      loadDeviations(
        table('Angular', [
          '| upload | Basic | stlye | — | a | b | reason | 2026-04-14 |',
        ]),
      ),
    /upload.*kind/i,
  );
});

test('record-only rows suppress nothing', () => {
  const s = loadDeviations(
    table('Angular', [
      '| checkbox | **api** | note | `editableInput.inputRef` | a | b | reason | 2026-04-20 |',
      '| popper | **api** | default | `disablePortal` | a | b | reason | 2026-12-02 |',
      '| table | \\* | ignored | — | a | b | reason | 2026-12-03 |',
    ]),
  );

  assert.equal(
    isSuppressed(s, 'checkbox', '__api__', 'input', 'editableInput.inputRef'),
    false,
  );
  assert.equal(isSuppressed(s, 'checkbox', '__api__', 'input', 'hint'), false);
  assert.equal(
    isSuppressed(s, 'popper', '__api__', 'input', 'disablePortal'),
    false,
  );
  assert.equal(isSuppressed(s, 'table', 'Basic', 'attr'), false);
});

test('a wildcard story row does not reach API diffs', () => {
  const s = loadDeviations(
    table('Angular', ['| tag | * | extra | — | a | b | reason | 2026-01-01 |']),
  );

  assert.equal(isSuppressed(s, 'tag', 'Basic', 'extra'), true);
  assert.equal(isSuppressed(s, 'tag', '__api__', 'extra', 'foo'), false);
});

test('DOM rows keep the (component, story, kind) match', () => {
  const s = loadDeviations(
    table('Angular', [
      '| select | Basic | attr | — | value | — | reason | 2026-06-18 |',
      '| textarea | * | missing | — | a | b | reason | 2026-11-11 |',
    ]),
  );

  assert.equal(isSuppressed(s, 'select', 'Basic', 'attr'), true);
  assert.equal(isSuppressed(s, 'select', 'Multiple', 'attr'), false);
  assert.equal(isSuppressed(s, 'textarea', 'Types', 'missing'), true);
});

test('Vue: API rows match by member, the file-level error row by kind', () => {
  const s = loadDeviations(
    table('Vue', [
      '| transition | `__api__` | input | `appear`, `duration`, `in` | a | b | reason | 2026-09-03 |',
      '| transition | `__api__` | output | `enter`, `exited` | a | b | reason | 2026-09-03 |',
      '| transition | `__api__` | error | — | a | b | reason | 2026-09-03 |',
    ]),
  );

  assert.equal(isSuppressed(s, 'transition', '__api__', 'input', 'in'), true);
  assert.equal(
    isSuppressed(s, 'transition', '__api__', 'input', 'timeout'),
    false,
  );
  assert.equal(
    isSuppressed(s, 'transition', '__api__', 'output', 'exited'),
    true,
  );
  assert.equal(
    isSuppressed(s, 'transition', '__api__', 'error', 'no SFC found'),
    true,
  );
});

test('the checked-in deviation tables load without errors', () => {
  assert.doesNotThrow(() => loadDeviations('DEVIATIONS.md'));
  assert.doesNotThrow(() => loadDeviations('DEVIATIONS-VUE.md'));
});

test('Angular: an aliased input is reported under its alias', () => {
  const file = tempFile(
    'input.component.ts',
    `
export class MznInput {
  readonly externalValue = input<string | undefined>(undefined, {
    alias: 'value',
  });
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly formatter = input<(value: string) => string>();
  readonly readonlyState = input(false, { alias: 'readonly' });
  readonly size = input<'main' | 'sub'>('main');
  readonly required = input.required<string>({ alias: 'requiredName' });
  readonly opened = model(false, { alias: 'open' });
  readonly picked = output<string>({ alias: 'select' });
  readonly cleared = output<void>();
  @Input({ alias: 'legacy-name' }) legacy = '';
  @Input('shortAlias') shortForm = '';
  @Input() plain = '';
  @Output('renamed') emitter = new EventEmitter<void>();
}
`,
  );
  const api = extractAngularApi(file);

  assert.deepEqual(
    [...api.inputs].sort(),
    [
      'aria-label',
      'formatter',
      'legacy-name',
      'open',
      'plain',
      'readonly',
      'requiredName',
      'shortAlias',
      'size',
      'value',
    ].sort(),
  );
  assert.deepEqual([...api.outputs].sort(), ['cleared', 'renamed', 'select']);
});
