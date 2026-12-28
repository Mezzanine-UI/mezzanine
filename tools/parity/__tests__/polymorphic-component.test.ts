import assert from 'node:assert/strict';
import { test } from 'node:test';

import { diffApi, isHostPolymorphicRoot } from '../api.ts';

function names(component: string, target: 'ng' | 'vue'): string[] {
  return diffApi(component, target).diffs.map((d) => `${d.kind}.${d.name}`);
}

test('the allowlist holds exactly the host-is-root components', () => {
  for (const component of ['Button', 'Typography', 'Cropper']) {
    assert.ok(isHostPolymorphicRoot(component), component);
  }
  // FloatingButton gets a real `component` input instead. CropperElement's
  // host is the wrapper around the polymorphic node, not that node.
  for (const component of ['FloatingButton', 'CropperElement', 'Modal']) {
    assert.ok(!isHostPolymorphicRoot(component), component);
  }
});

test('Angular: allowlisted components do not report `component`', () => {
  for (const component of ['Button', 'Typography', 'Cropper']) {
    assert.ok(!names(component, 'ng').includes('input.component'), component);
  }
});

test('Angular: the rule hides nothing but `component`', () => {
  // Typography has no other API diff, so it must come out clean. Button and
  // Cropper keep theirs.
  assert.deepEqual(names('Typography', 'ng'), []);
  assert.ok(names('Button', 'ng').includes('input.tooltipText'));
  assert.ok(names('Cropper', 'ng').includes('input.aspectRatio'));
});

test('Angular: components off the allowlist still report `component`', () => {
  for (const component of ['FloatingButton', 'CropperElement']) {
    assert.ok(names(component, 'ng').includes('input.component'), component);
  }
});

test('Vue: `component` is still compared', async () => {
  const { extractReactApi, locateReactFile } = await import('../api.ts');

  for (const component of [
    'Button',
    'Typography',
    'Cropper',
    'CropperElement',
    'FloatingButton',
  ]) {
    const reactFile = locateReactFile(component);

    assert.ok(reactFile, component);
    // The React side keeps the prop, so a Vue port that dropped it would be
    // reported; today every one of them mirrors it.
    assert.ok(
      extractReactApi(reactFile, component).inputs.has('component'),
      component,
    );
    assert.ok(!names(component, 'vue').includes('input.component'), component);
  }
});
