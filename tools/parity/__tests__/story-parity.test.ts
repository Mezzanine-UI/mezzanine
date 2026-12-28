import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  compareStories,
  componentSlug,
  parseStories,
  unportedStories,
} from '../story-parity.mjs';

const stories = (title: string, names: string[]) => ({
  args: false,
  component: true,
  names,
  title,
});

const ANGULAR = { label: 'Angular' };

test('the title is read from the default-exported meta', () => {
  // Table's story files declare column definitions above the meta.
  const named = `
const columns = [{ title: 'Name' }];
const meta = {
  title: 'Data Display/Table',
} satisfies Meta;
export default meta;
export const Basic = {};
export const Sorting = {};
`;
  const inline = `
const columns = [{ title: 'Name' }];
export default {
  title: 'Data Display/Table',
} satisfies Meta;
export const Basic = {};
`;

  assert.equal(parseStories(named).title, 'Data Display/Table');
  assert.deepEqual(parseStories(named).names, ['Basic', 'Sorting']);
  assert.equal(parseStories(inline).title, 'Data Display/Table');
});

test('a file without a recognisable meta falls back to the first title', () => {
  assert.equal(parseStories("const x = { title: 'A/B' };").title, 'A/B');
  assert.equal(parseStories('export const Basic = {};').title, null);
});

test('the component slug matches the parity report folder', () => {
  assert.equal(
    componentSlug('Feedback/MediaPreviewModal'),
    'media-preview-modal',
  );
  assert.equal(componentSlug('Data Entry/Checkbox/Group'), 'group');
  assert.equal(componentSlug('Feedback/Inline Messages'), 'inline-messages');
});

test('identical stories report nothing', () => {
  const react = stories('A/Button', ['Basic', 'Sizes']);

  assert.deepEqual(compareStories(react, { ...react }, ANGULAR), []);
});

test('a story React has and the port lacks is reported', () => {
  const reasons = compareStories(
    stories('A/Table', ['Basic', 'VirtualScrolling']),
    stories('A/Table', ['Basic']),
    ANGULAR,
  );

  assert.equal(reasons.length, 1);
  assert.match(reasons[0], /missing story export.*VirtualScrolling/);
});

test('a story only the port has is reported, under its label', () => {
  const reasons = compareStories(
    stories('A/Tab', ['Basic']),
    stories('A/Tab', ['Basic', 'TabAPI']),
    ANGULAR,
  );

  assert.equal(reasons.length, 1);
  assert.match(reasons[0], /^Angular-only story export.*TabAPI/);
});

test('the same stories in another order are reported', () => {
  const reasons = compareStories(
    stories('A/AutoComplete', ['Basic', 'ReadOnly', 'CaseSensitivity']),
    stories('A/AutoComplete', ['Basic', 'CaseSensitivity', 'ReadOnly']),
    ANGULAR,
  );

  assert.equal(reasons.length, 1);
  assert.match(reasons[0], /story order differs/);
});

test('an allowed port-only story is not reported and does not count for order', () => {
  const react = stories('Data Entry/Input', ['Basic', 'Sizes']);
  const port = stories('Data Entry/Input', ['Basic', 'FormBinding', 'Sizes']);

  assert.deepEqual(
    compareStories(react, port, { ...ANGULAR, allowedExtra: ['FormBinding'] }),
    [],
  );
  // Only the listed story is allowed.
  assert.equal(
    compareStories(react, port, { ...ANGULAR, allowedExtra: ['Other'] }).length,
    1,
  );
});

test('a story the deviations file records as not ported is not missing', () => {
  const deviations = `
| Component           | Story                     | Kind    | Member | React  | Angular | Reason | Approved   |
| ------------------- | ------------------------- | ------- | ------ | ------ | ------- | ------ | ---------- |
| media-preview-modal | With Next Image Component | missing | —      | button | —       | why    | 2026-04-18 |
| upload              | \\*                        | missing | —      | x      | —       | why    | 2026-04-14 |
| modal               | **api**                   | input   | \`a\`    | a      | —       | why    | 2026-04-14 |
| tag                 | Basic                     | style   | —      | x      | y       | why    | 2026-04-14 |
`;
  const unported = unportedStories(deviations);

  assert.deepEqual(
    [...unported],
    ['media-preview-modal::withnextimagecomponent'],
  );

  const react = stories('Feedback/MediaPreviewModal', [
    'Basic',
    'WithNextImageComponent',
  ]);
  const port = stories('Feedback/MediaPreviewModal', ['Basic']);

  assert.deepEqual(compareStories(react, port, { ...ANGULAR, unported }), []);
  assert.equal(compareStories(react, port, ANGULAR).length, 1);
  // The row names one component: the same story elsewhere is still missing.
  assert.equal(
    compareStories(
      { ...react, title: 'Feedback/Modal' },
      { ...port, title: 'Feedback/Modal' },
      { ...ANGULAR, unported },
    ).length,
    1,
  );
});

test('the `component` check only runs when asked for', () => {
  const react = stories('A/Tag', ['Basic']);
  const port = { ...react, args: true, component: false };

  assert.deepEqual(compareStories(react, port, ANGULAR), []);
  assert.equal(
    compareStories(react, port, { label: 'Vue', checkComponent: true }).length,
    1,
  );
});
