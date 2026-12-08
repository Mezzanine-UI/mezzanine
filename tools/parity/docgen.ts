/**
 * Component props as Storybook's docgen server reports them.
 *
 * With `features.docgenServer` on, the preview no longer infers argTypes from
 * the component: a prepared story carries only what its own file declares, and
 * the Controls panel gets the rest from the server's `core/docgen` service.
 * The harness therefore reads the same service, through the `storybook tools`
 * CLI, and folds the result back into the shape `diffArgs` compares.
 */

import { execFile } from 'node:child_process';

import type { StoryArgs } from './normalize.ts';

export type ArgTypeSummary = StoryArgs['argTypes'][string];

export type DocgenProps = Record<string, ArgTypeSummary>;

/** Why a component's docgen could not be read. Never skipped: see compare.ts. */
export type DocgenUnreadable = { unreadable: string };

export type DocgenResult = { props: DocgenProps } | DocgenUnreadable;

/** Prefix of the reason when docgen itself answered with an error. */
const DOCGEN_FAILED = 'docgen failed';

/** Storybook offers a radio group up to this many options, a select beyond. */
const RADIO_MAX_OPTIONS = 5;

const PRIMITIVE_CONTROLS: Record<string, string> = {
  boolean: 'boolean',
  number: 'number',
  string: 'text',
};

/**
 * A type docgen could not enumerate. Storybook falls back to the object
 * control for these, which `diffArgs` treats as "a docgen gave up" rather
 * than as a scenario difference.
 */
const UNRESOLVED: ArgTypeSummary = {
  control: 'object',
  options: null,
  type: 'other',
  unresolved: true,
};

function primitive(name: string): ArgTypeSummary {
  return {
    control: PRIMITIVE_CONTROLS[name],
    options: null,
    type: name,
    unresolved: false,
  };
}

function isPrimitive(name: unknown): name is string {
  return typeof name === 'string' && name in PRIMITIVE_CONTROLS;
}

/** `"main"` or `'main'` → `main`; anything that is not a string literal → null. */
function unquote(literal: unknown): string | null {
  if (typeof literal !== 'string' || literal.length < 2) return null;

  const first = literal[0];

  if ((first !== '"' && first !== "'") || literal.at(-1) !== first) return null;

  return literal.slice(1, -1);
}

function optionList(literals: readonly unknown[]): ArgTypeSummary {
  const options = literals.map(unquote);

  if (options.length === 0 || options.some((o) => o === null)) {
    return UNRESOLVED;
  }

  return {
    control: options.length <= RADIO_MAX_OPTIONS ? 'radio' : 'select',
    options: (options as string[]).slice().sort(),
    type: 'enum',
    unresolved: false,
  };
}

type ReactPropType = { name?: unknown; value?: unknown };

type ReactProp = { name?: string; type?: ReactPropType };

function summarizeReactType(type: ReactPropType | undefined): ArgTypeSummary {
  if (!type) return UNRESOLVED;
  if (isPrimitive(type.name)) return primitive(type.name);

  if (type.name === 'enum' && Array.isArray(type.value)) {
    return optionList(
      type.value.map((member: { value?: unknown } | null) => member?.value),
    );
  }

  return UNRESOLVED;
}

/** `reactComponentMeta.props`: an object keyed by prop name. */
export function normalizeReactProps(
  props: Record<string, ReactProp>,
): DocgenProps {
  return Object.fromEntries(
    Object.entries(props)
      .filter(([name]) => name !== 'children')
      .map(([name, prop]) => [name, summarizeReactType(prop.type)]),
  );
}

type VueSchema = string | { kind?: unknown; schema?: unknown };

function summarizeVueSchema(schema: VueSchema | undefined): ArgTypeSummary {
  if (isPrimitive(schema)) return primitive(schema);
  if (!schema || typeof schema === 'string') return UNRESOLVED;
  if (schema.kind !== 'enum' || !Array.isArray(schema.schema))
    return UNRESOLVED;

  // An optional prop is reported as a union with `undefined`.
  const members = schema.schema.filter((m: unknown) => m !== 'undefined');

  if (members.some((m: unknown) => typeof m !== 'string')) return UNRESOLVED;
  if (members.length === 1 && isPrimitive(members[0])) {
    return primitive(members[0]);
  }
  if (
    members.length === 2 &&
    members.includes('false') &&
    members.includes('true')
  ) {
    return primitive('boolean');
  }

  return optionList(members);
}

/**
 * `vueComponentMeta.props`, an array of `{ name, schema }`, plus its slots.
 *
 * A slot is where Vue takes what React takes as a `ReactNode` prop, and the
 * Controls panel lists both. Neither can be operated, so a slot is a row of
 * the unresolved kind — present, to pair with React's prop, and exempt.
 */
export function normalizeVueProps(
  props: readonly { name: string; schema?: VueSchema }[],
  slots: readonly { name: string }[] = [],
): DocgenProps {
  return Object.fromEntries(
    [
      ...slots.map((slot): [string, ArgTypeSummary] => [slot.name, UNRESOLVED]),
      ...props.map((prop): [string, ArgTypeSummary] => [
        prop.name,
        summarizeVueSchema(prop.schema),
      ]),
    ].filter(([name]) => name !== 'children'),
  );
}

/**
 * A story with args belongs to a component that takes props. An empty list
 * means docgen resolved the component and then found nothing on it, which
 * would otherwise pass as "no control differs".
 */
function nonEmpty(props: DocgenProps): DocgenResult {
  return Object.keys(props).length > 0
    ? { props }
    : { unreadable: 'docgen reported no props' };
}

/**
 * Read the props out of `storybook tools docs show --json` output.
 *
 * Everything that is not a usable props list is `unreadable`, with the
 * reason: the CLI prints a plain sentence when the server is busy, and a
 * story file without `meta.component` comes back as a docgen error.
 */
export function parseDocgenPayload(stdout: string): DocgenResult {
  let payload: unknown;

  try {
    payload = JSON.parse(stdout);
  } catch {
    return { unreadable: `not JSON: ${stdout.trim().slice(0, 200)}` };
  }

  const component = (payload as { entry?: { component?: unknown } })?.entry
    ?.component as
    | {
        error?: { name?: string };
        reactComponentMeta?: { props?: unknown };
        vueComponentMeta?: { props?: unknown; slots?: unknown };
      }
    | undefined;

  if (!component) return { unreadable: 'the payload has no component entry' };
  if (component.error) {
    return {
      unreadable: `${DOCGEN_FAILED}: ${component.error.name ?? 'unknown'}`,
    };
  }

  const reactProps = component.reactComponentMeta?.props;

  if (reactProps && typeof reactProps === 'object') {
    return nonEmpty(
      normalizeReactProps(reactProps as Record<string, ReactProp>),
    );
  }

  const vueProps = component.vueComponentMeta?.props;

  if (Array.isArray(vueProps)) {
    const slots = component.vueComponentMeta?.slots;

    return nonEmpty(
      normalizeVueProps(vueProps, Array.isArray(slots) ? slots : []),
    );
  }

  return { unreadable: 'the component entry has no props metadata' };
}

/**
 * The control Storybook infers for an arg nothing describes: a story may pass
 * its render function args that are no prop of the component, and the panel
 * then goes by the value.
 */
function summarizeValue(value: unknown): ArgTypeSummary {
  const kind = typeof value;

  return isPrimitive(kind) ? primitive(kind) : UNRESOLVED;
}

/**
 * What the Controls panel shows for a story: docgen's props, overridden by
 * whatever the story file declares, completed from the args' own values,
 * minus the rows it hides.
 */
export function mergeStoryArgs(
  story: StoryArgs,
  docgen: DocgenProps,
): StoryArgs {
  const hidden = new Set(story.hidden);
  const names = new Set([
    ...Object.keys(docgen),
    ...Object.keys(story.argTypes),
    ...Object.keys(story.initialArgs),
  ]);
  const argTypes = Object.fromEntries(
    [...names]
      .filter((name) => name !== 'children' && !hidden.has(name))
      .map((name) => {
        const declared = story.argTypes[name];
        const inferred = docgen[name];

        if (!inferred) {
          return [name, declared ?? summarizeValue(story.initialArgs[name])];
        }
        if (!declared) return [name, inferred];

        return [
          name,
          {
            control: declared.control ?? inferred.control,
            options: declared.options ?? inferred.options,
            type: inferred.type,
            unresolved: inferred.unresolved,
          },
        ];
      }),
  );

  return { ...story, argTypes };
}

/** The server answers one command at a time and drops the rest when busy. */
const ATTEMPTS = 8;
const RETRY_DELAY_MS = 1500;

function runDocsShow(port: string, componentId: string): Promise<string> {
  return new Promise((resolveRun) => {
    execFile(
      'npx',
      [
        'storybook',
        'tools',
        '-p',
        port,
        '--json',
        'docs',
        'show',
        '--id',
        componentId,
      ],
      { maxBuffer: 64 * 1024 * 1024 },
      (error, stdout, stderr) => {
        resolveRun(
          stdout.trim() || stderr.trim() || String(error?.message ?? ''),
        );
      },
    );
  });
}

/**
 * Ask a running Storybook for one component's docgen.
 *
 * Retried, because the harness is loading stories from the same server and
 * a busy server answers "did not acknowledge remote command in time".
 */
export async function fetchComponentDocgen(
  storybookUrl: string,
  componentId: string,
): Promise<DocgenResult> {
  const port = new URL(storybookUrl).port;

  if (!port) return { unreadable: `no port in ${storybookUrl}` };

  let last: DocgenResult = { unreadable: 'never attempted' };

  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    last = parseDocgenPayload(await runDocsShow(port, componentId));

    // A docgen error is an answer, not a busy server: retrying cannot fix it.
    if (!('unreadable' in last) || last.unreadable.startsWith(DOCGEN_FAILED)) {
      return last;
    }

    await new Promise((r) => setTimeout(r, RETRY_DELAY_MS * (attempt + 1)));
  }

  return last;
}
