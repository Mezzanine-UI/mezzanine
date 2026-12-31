import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  ANGULAR_API_NOT_COMPARED,
  diffAngularPairs,
  diffApi,
  locateAngularApiPairs,
} from '../api.ts';

function names(component: string, target: 'ng' | 'vue'): string[] {
  return diffApi(component, target).diffs.map((d) => `${d.kind}.${d.name}`);
}

function tails(component: string): string[] {
  return (locateAngularApiPairs(component) ?? []).map(
    (pair) =>
      `${pair.label}: ${pair.reactFile.split('/packages/')[1]} <> ` +
      pair.targetFile.split('/packages/')[1],
  );
}

test('a story title that names no file resolves through the pair table', () => {
  assert.deepEqual(tails('Anchor'), [
    'Anchor: react/src/Anchor/Anchor.tsx <> ng/anchor/anchor-group.component.ts',
  ]);
  assert.deepEqual(tails('Form'), [
    'FormField: react/src/Form/FormField.tsx <> ng/form/form-field.component.ts',
  ]);
  assert.deepEqual(tails('Group'), [
    'CheckboxGroup: react/src/Checkbox/CheckboxGroup.tsx <> ' +
      'ng/checkbox/checkbox-group.component.ts',
  ]);
});

test('Transition pairs each React component with its directive', () => {
  assert.deepEqual(tails('Transition'), [
    'Collapse: react/src/Transition/Collapse.tsx <> ng/transition/collapse.directive.ts',
    'Fade: react/src/Transition/Fade.tsx <> ng/transition/fade.directive.ts',
    'Rotate: react/src/Transition/Rotate.tsx <> ng/transition/rotate.directive.ts',
    'Scale: react/src/Transition/Scale.tsx <> ng/transition/scale.directive.ts',
    'Slide: react/src/Transition/Slide.tsx <> ng/transition/slide.directive.ts',
    'Translate: react/src/Transition/Translate.tsx <> ng/transition/translate.directive.ts',
  ]);
});

test('components found by file name are not in the table', () => {
  for (const component of ['Button', 'DatePicker', 'Modal', 'Notifier']) {
    assert.equal(locateAngularApiPairs(component), null, component);
  }
});

test('Notifier is recorded as not compared, and reports nothing', () => {
  assert.ok(ANGULAR_API_NOT_COMPARED.Notifier);
  assert.deepEqual(names('Notifier', 'ng'), []);
});

test('Angular: the newly paired components are compared', () => {
  const anchor = diffApi('Anchor', 'ng');

  assert.ok(anchor.reactFile?.endsWith('/Anchor/Anchor.tsx'));
  assert.ok(anchor.targetFile?.endsWith('/anchor-group.component.ts'));
  assert.ok(names('Anchor', 'ng').includes('input.href'));

  // FormField mirrors React member for member.
  assert.deepEqual(names('Form', 'ng'), []);
  assert.ok(
    diffApi('Form', 'ng').targetFile?.endsWith('form-field.component.ts'),
  );

  assert.ok(names('Group', 'ng').includes('input.options'));
});

test('Angular: with several pairs, each diff names its pair', () => {
  const pairs = locateAngularApiPairs('Transition') ?? [];
  const [fade, rotate] = ['Fade', 'Rotate'].map(
    (label) => pairs.find((pair) => pair.label === label)!,
  );
  // Fade against Rotate's directive, so that this pair has diffs.
  const mismatched = { ...fade, targetFile: rotate.targetFile };
  const diffs = diffAngularPairs([mismatched, rotate]).map(
    (d) => `${d.kind}.${d.name}`,
  );

  assert.ok(diffs.includes('input.Fade.lazyMount'));
  assert.ok(diffs.includes('output.Fade.entered'));
  assert.ok(diffs.every((d) => /^(input|output)\.Fade\./.test(d)));
  assert.ok(diffAngularPairs([mismatched]).some((d) => d.name === 'lazyMount'));
});

test('Angular: every transition directive mirrors its React component', () => {
  assert.deepEqual(names('Transition', 'ng'), []);
});

test('Angular: a single pair keeps plain member names', () => {
  assert.ok(names('Anchor', 'ng').every((d) => !/\.[A-Z]/.test(d)));
});

test('Angular: components outside the table resolve as before', () => {
  assert.ok(
    diffApi('Button', 'ng').targetFile?.endsWith('button.directive.ts'),
  );
  assert.ok(
    diffApi('DatePicker', 'ng').targetFile?.endsWith(
      'date-picker.component.ts',
    ),
  );
});

test('Vue: the pair table does not apply', () => {
  for (const component of ['Form', 'Group']) {
    assert.equal(diffApi(component, 'vue').reactFile, null, component);
    assert.deepEqual(names(component, 'vue'), [], component);
  }
});
