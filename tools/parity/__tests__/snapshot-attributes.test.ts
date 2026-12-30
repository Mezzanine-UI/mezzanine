import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

import { type NormalizedNode, SNAPSHOT_SOURCE } from '../normalize.ts';

/** The compared attributes of the only element in a story. */
const attrsOf = (html: string): Record<string, string> => {
  const { window } = new JSDOM(`<div id="storybook-root">${html}</div>`, {
    runScripts: 'outside-only',
  });
  const root = window.eval(`(${SNAPSHOT_SOURCE})([])`) as NormalizedNode;

  // The object comes from the jsdom realm; copy it for deepEqual.
  return { ...root.attrs };
};

test('the native readonly attribute is compared', () => {
  assert.deepEqual(attrsOf('<input type="text" readonly>'), {
    readonly: '',
    type: 'text',
  });
  assert.deepEqual(attrsOf('<input type="text">'), { type: 'text' });
});

test('attributes outside the kept list stay out of the snapshot', () => {
  assert.deepEqual(attrsOf('<input type="text" maxlength="3">'), {
    type: 'text',
  });
});
