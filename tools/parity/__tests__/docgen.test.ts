import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  mergeStoryArgs,
  normalizeReactProps,
  normalizeVueProps,
  parseDocgenPayload,
} from '../docgen.ts';

test('React: a literal union becomes a sorted option list', () => {
  const props = normalizeReactProps({
    size: {
      name: 'size',
      type: {
        name: 'enum',
        value: [{ value: '"main"' }, { value: '"sub"' }, { value: '"minor"' }],
      },
    },
  });

  assert.deepEqual(props.size, {
    control: 'radio',
    options: ['main', 'minor', 'sub'],
    type: 'enum',
    unresolved: false,
  });
});

test('React: more than five options get a select', () => {
  const value = ['a', 'b', 'c', 'd', 'e', 'f'].map((v) => ({
    value: `"${v}"`,
  }));
  const props = normalizeReactProps({
    variant: { name: 'variant', type: { name: 'enum', value } },
  });

  assert.equal(props.variant.control, 'select');
});

test('React: primitives map to their control', () => {
  const props = normalizeReactProps({
    count: { name: 'count', type: { name: 'number' } },
    disabled: { name: 'disabled', type: { name: 'boolean' } },
    label: { name: 'label', type: { name: 'string' } },
  });

  assert.equal(props.count.control, 'number');
  assert.equal(props.disabled.control, 'boolean');
  assert.equal(props.label.control, 'text');
});

test('React: anything else is unresolved and falls back to object', () => {
  const props = normalizeReactProps({
    onChange: { name: 'onChange', type: { name: '(key: Key) => void' } },
    mixed: {
      name: 'mixed',
      type: { name: 'enum', value: [{ value: '"a"' }, { value: 'number' }] },
    },
  });

  for (const name of ['onChange', 'mixed']) {
    assert.deepEqual(props[name], {
      control: 'object',
      options: null,
      type: 'other',
      unresolved: true,
    });
  }
});

test('React: children is left out', () => {
  const props = normalizeReactProps({
    children: { name: 'children', type: { name: 'ReactNode' } },
  });

  assert.deepEqual(props, {});
});

test('Vue: an optional literal union drops undefined', () => {
  const props = normalizeVueProps([
    {
      name: 'size',
      schema: {
        kind: 'enum',
        schema: ['undefined', '"main"', '"sub"', '"minor"'],
      },
    },
  ]);

  assert.deepEqual(props.size, {
    control: 'radio',
    options: ['main', 'minor', 'sub'],
    type: 'enum',
    unresolved: false,
  });
});

test('Vue: undefined | false | true is a boolean', () => {
  const props = normalizeVueProps([
    {
      name: 'disabled',
      schema: { kind: 'enum', schema: ['undefined', 'false', 'true'] },
    },
  ]);

  assert.equal(props.disabled.type, 'boolean');
  assert.equal(props.disabled.control, 'boolean');
});

test('Vue: an optional primitive keeps its type', () => {
  const props = normalizeVueProps([
    {
      name: 'label',
      schema: { kind: 'enum', schema: ['undefined', 'string'] },
    },
    { name: 'count', schema: 'number' },
  ]);

  assert.equal(props.label.control, 'text');
  assert.equal(props.count.control, 'number');
});

test('Vue: nested schemas and unknown are unresolved', () => {
  const props = normalizeVueProps([
    {
      name: 'icon',
      schema: {
        kind: 'enum',
        schema: ['undefined', { kind: 'object', type: 'IconDefinition' }],
      },
    },
    { name: 'value', schema: 'unknown' },
    { name: 'items', schema: { kind: 'array', schema: ['string'] } },
  ]);

  for (const name of ['icon', 'value', 'items']) {
    assert.equal(props[name].unresolved, true);
    assert.equal(props[name].control, 'object');
  }
});

test('payload: a React component yields its props', () => {
  const result = parseDocgenPayload(
    JSON.stringify({
      entry: {
        component: {
          reactComponentMeta: {
            props: {
              disabled: { name: 'disabled', type: { name: 'boolean' } },
            },
          },
        },
      },
    }),
  );

  assert.ok('props' in result);
  assert.equal(result.props.disabled.control, 'boolean');
});

test('payload: a Vue component yields its props', () => {
  const result = parseDocgenPayload(
    JSON.stringify({
      entry: {
        component: {
          vueComponentMeta: { props: [{ name: 'label', schema: 'string' }] },
        },
      },
    }),
  );

  assert.ok('props' in result);
  assert.equal(result.props.label.control, 'text');
});

test('payload: a docgen error is reported, not swallowed', () => {
  const result = parseDocgenPayload(
    JSON.stringify({
      entry: { component: { error: { name: 'No component found' } } },
    }),
  );

  assert.deepEqual(result, {
    unreadable: 'docgen failed: No component found',
  });
});

test('payload: output that is not JSON is unreadable', () => {
  const result = parseDocgenPayload('The Storybook did not acknowledge');

  assert.ok('unreadable' in result);
});

test('payload: a component without props metadata is unreadable', () => {
  const result = parseDocgenPayload(
    JSON.stringify({ entry: { component: { name: 'X' } } }),
  );

  assert.ok('unreadable' in result);
});

test('merge: docgen fills the props a story does not declare', () => {
  const merged = mergeStoryArgs(
    { argTypes: {}, hidden: [], initialArgs: { size: 'main' } },
    {
      size: {
        control: 'radio',
        options: ['main', 'sub'],
        type: 'enum',
        unresolved: false,
      },
    },
  );

  assert.deepEqual(merged.argTypes.size.options, ['main', 'sub']);
});

test('merge: what the story declares wins over docgen', () => {
  const merged = mergeStoryArgs(
    {
      argTypes: {
        size: {
          control: 'select',
          options: ['main'],
          type: null,
          unresolved: false,
        },
      },
      hidden: [],
      initialArgs: {},
    },
    {
      size: {
        control: 'radio',
        options: ['main', 'sub'],
        type: 'enum',
        unresolved: false,
      },
    },
  );

  assert.deepEqual(merged.argTypes.size, {
    control: 'select',
    options: ['main'],
    type: 'enum',
    unresolved: false,
  });
});

test('merge: a story-only argType is kept', () => {
  const merged = mergeStoryArgs(
    {
      argTypes: {
        extra: {
          control: 'text',
          options: null,
          type: null,
          unresolved: false,
        },
      },
      hidden: [],
      initialArgs: {},
    },
    {},
  );

  assert.equal(merged.argTypes.extra.control, 'text');
});

test('merge: a row the story hides stays hidden', () => {
  const merged = mergeStoryArgs(
    { argTypes: {}, hidden: ['size'], initialArgs: {} },
    {
      size: {
        control: 'radio',
        options: ['main', 'sub'],
        type: 'enum',
        unresolved: false,
      },
    },
  );

  assert.deepEqual(merged.argTypes, {});
});

test('merge: the input is not mutated', () => {
  const story = { argTypes: {}, hidden: [], initialArgs: {} };

  mergeStoryArgs(story, {
    size: { control: 'text', options: null, type: 'string', unresolved: false },
  });

  assert.deepEqual(story.argTypes, {});
});

test('Vue: a slot is listed as an unresolved row', () => {
  const props = normalizeVueProps([], [{ name: 'prefix' }]);

  assert.deepEqual(props.prefix, {
    control: 'object',
    options: null,
    type: 'other',
    unresolved: true,
  });
});

test('Vue: a prop wins over a slot of the same name', () => {
  const props = normalizeVueProps(
    [{ name: 'label', schema: 'string' }],
    [{ name: 'label' }],
  );

  assert.equal(props.label.control, 'text');
});

test('payload: Vue slots come along with the props', () => {
  const result = parseDocgenPayload(
    JSON.stringify({
      entry: {
        component: {
          vueComponentMeta: { props: [], slots: [{ name: 'suffix' }] },
        },
      },
    }),
  );

  assert.ok('props' in result);
  assert.equal(result.props.suffix.unresolved, true);
});

test('merge: an arg that is no prop gets a control from its value', () => {
  const merged = mergeStoryArgs(
    {
      argTypes: {},
      hidden: [],
      initialArgs: { clearable: true, count: 3, items: [], message: 'hi' },
    },
    {},
  );

  assert.equal(merged.argTypes.clearable.control, 'boolean');
  assert.equal(merged.argTypes.count.control, 'number');
  assert.equal(merged.argTypes.message.control, 'text');
  assert.equal(merged.argTypes.items.control, 'object');
  assert.equal(merged.argTypes.items.unresolved, true);
});

test('merge: a value does not override docgen or the story', () => {
  const merged = mergeStoryArgs(
    {
      argTypes: {},
      hidden: ['secret'],
      initialArgs: { secret: 'x', size: 'main' },
    },
    {
      size: {
        control: 'radio',
        options: ['main', 'sub'],
        type: 'enum',
        unresolved: false,
      },
    },
  );

  assert.equal(merged.argTypes.size.control, 'radio');
  assert.equal('secret' in merged.argTypes, false);
});

test('merge: children is never a row', () => {
  const merged = mergeStoryArgs(
    { argTypes: {}, hidden: [], initialArgs: { children: 'Button' } },
    {},
  );

  assert.deepEqual(merged.argTypes, {});
});

test('payload: a component docgen found no props for is unreadable', () => {
  const result = parseDocgenPayload(
    JSON.stringify({
      entry: { component: { reactComponentMeta: { props: {} } } },
    }),
  );

  assert.deepEqual(result, { unreadable: 'docgen reported no props' });
});
