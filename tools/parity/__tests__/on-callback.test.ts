import assert from 'node:assert/strict';
import { test } from 'node:test';

import { diffApi, onCallbackOutputName } from '../api.ts';

test('a function-typed xxxOnYyy prop maps to the output xxxYyy', () => {
  const cases: [string, string, string][] = [
    ['bottomOnGhostActionClick', 'VoidFunction', 'bottomGhostActionClick'],
    [
      'supportingActionOnClick',
      "ButtonProps['onClick']",
      'supportingActionClick',
    ],
    // The opening line of a multi-line arrow type: `name?: (`
    ['personalActionOnClick', '(', 'personalActionClick'],
    [
      'filterAreaOnSelect',
      '(option: DropdownOption) => void',
      'filterAreaSelect',
    ],
    [
      'filterAreaOnRadioChange',
      'ChangeEventHandler<HTMLInputElement>',
      'filterAreaRadioChange',
    ],
    [
      'passwordCheckedOnChange',
      '(checked: boolean) => void',
      'passwordCheckedChange',
    ],
    [
      'auxiliaryContentOnClick',
      'VoidFunction | undefined',
      'auxiliaryContentClick',
    ],
  ];

  for (const [name, type, expected] of cases) {
    assert.equal(onCallbackOutputName(name, type), expected, name);
  }
});

test('a boolean xxxOnYyy prop stays an input', () => {
  for (const name of [
    'toggleCheckedOnClick',
    'disableOnNext',
    'closeOnSelect',
    'disableCloseOnEscapeKeyDown',
    'disableCloseOnBackdropClick',
    'trimOnCreate',
  ]) {
    assert.equal(onCallbackOutputName(name, 'boolean'), null, name);
  }
});

test('the rule reads the type, not only the name', () => {
  assert.equal(onCallbackOutputName('closeOnSelect', 'string'), null);
  assert.equal(
    onCallbackOutputName('closeOnSelect', "DrawerProps['closeOnSelect']"),
    null,
  );
  // No `On<Event>` infix, or `on` as a prefix (already an output).
  assert.equal(onCallbackOutputName('renderOption', '() => void'), null);
  assert.equal(onCallbackOutputName('onClick', 'VoidFunction'), null);
  assert.equal(onCallbackOutputName('Once', 'VoidFunction'), null);
});

function names(component: string, target: 'ng' | 'vue'): string[] {
  return diffApi(component, target).diffs.map((d) => `${d.kind}.${d.name}`);
}

test('Angular: Drawer callbacks pair with the existing outputs', () => {
  const diffs = names('Drawer', 'ng');

  for (const name of [
    'bottomOnGhostActionClick',
    'bottomOnPrimaryActionClick',
    'bottomOnSecondaryActionClick',
    'filterAreaOnCustomButtonClick',
    'filterAreaOnRadioChange',
    'filterAreaOnSelect',
  ]) {
    assert.ok(!diffs.includes(`input.${name}`), `input.${name}`);
  }
  for (const name of [
    'bottomGhostActionClick',
    'bottomPrimaryActionClick',
    'bottomSecondaryActionClick',
    'filterAreaCustomButtonClick',
    'filterAreaRadioChange',
    'filterAreaSelect',
  ]) {
    assert.ok(!diffs.includes(`output.${name}`), `output.${name}`);
  }
});

test('Angular: PageFooter and the thumbnail cards pair too', () => {
  const footer = names('PageFooter', 'ng');

  assert.ok(!footer.includes('input.supportingActionOnClick'));
  assert.ok(!footer.includes('output.supportingActionClick'));

  for (const card of ['FourThumbnailCard', 'SingleThumbnailCard']) {
    const diffs = names(card, 'ng');

    assert.ok(!diffs.includes('input.personalActionOnClick'), card);
    assert.ok(!diffs.includes('output.personalActionClick'), card);
  }
});

test('Angular: a callback with no matching output is a missing output', () => {
  const diffs = names('Modal', 'ng');

  assert.ok(diffs.includes('output.passwordClick'));
  assert.ok(!diffs.includes('input.passwordOnClick'));
});

test('Angular: boolean xxxOnYyy props are still compared as inputs', () => {
  // MznDrawer has both inputs; if the rule moved them to outputs they would
  // show up as missing outputs.
  const diffs = names('Drawer', 'ng');

  assert.ok(!diffs.some((d) => d.startsWith('output.disableClose')));
});

test('Vue: the rule does not apply', () => {
  for (const component of [
    'Drawer',
    'PageFooter',
    'FourThumbnailCard',
    'SingleThumbnailCard',
    'Modal',
  ]) {
    assert.deepEqual(names(component, 'vue'), [], component);
  }
});
