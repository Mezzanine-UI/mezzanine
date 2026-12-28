/**
 * Pure helpers behind `check-story-parity.mjs`: read a story file's title and
 * exports, and compare a port's story file with React's.
 *
 * Stories are parsed with regular expressions, which is why they must stay
 * CSF 3 (`export const Name = {...}` under a default-exported meta).
 */

const TITLE = /title:\s*['"`]([^'"`]+)['"`]/;
const COMPONENT = /^\s*component:\s*\S/m;
const ARGS = /^\s*args:\s*\S/m;
const EXPORT_CONST = /^export\s+const\s+([A-Za-z_$][\w$]*)/gm;
const EXPORT_DEFAULT_OBJECT = /^export\s+default\s*\{/m;
const EXPORT_DEFAULT_NAME = /^export\s+default\s+([A-Za-z_$][\w$]*)/m;

/**
 * Where the default-exported meta object starts, or 0 when it cannot be told.
 *
 * The first `title:` in a file is not always the meta's: Table's story files
 * declare column definitions (`title: 'Name'`) above it.
 */
function metaStart(src) {
  const inline = src.match(EXPORT_DEFAULT_OBJECT);

  if (inline) return inline.index;

  const name = src.match(EXPORT_DEFAULT_NAME)?.[1];

  if (!name) return 0;

  const declaration = src.match(
    new RegExp(`^(?:export\\s+)?(?:const|let|var)\\s+${name}\\b`, 'm'),
  );

  return declaration ? declaration.index : 0;
}

/** @returns {{ args: boolean, component: boolean, names: string[], title: string | null }} */
export function parseStories(src) {
  const meta = src.slice(metaStart(src));

  return {
    args: ARGS.test(src),
    component: COMPONENT.test(src),
    names: [...src.matchAll(EXPORT_CONST)].map((m) => m[1]),
    title: meta.match(TITLE)?.[1] ?? src.match(TITLE)?.[1] ?? null,
  };
}

/** `Data Entry/Checkbox/Group` → `group`, as the parity reports name it. */
export function componentSlug(title) {
  return (title.split('/').pop() ?? '')
    .replace(/\s+/g, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '');
}

/** `With Next Image Component` and `WithNextImageComponent` compare equal. */
function storyKey(name) {
  return name.replace(/[^A-Za-z0-9]/g, '').toLowerCase();
}

/** Drops markdown emphasis and escapes: an escaped `*` becomes empty, a bolded `api` plain. */
const stripEmphasis = (cell) => cell.replace(/[*_`\\]/g, '').trim();

/**
 * Stories a deviations file records as deliberately not ported: rows whose
 * kind is `missing` and whose story is a real story name. For a story the
 * port does not have, that row is what silences the browser harness too, so
 * the two checks read one source.
 *
 * @returns {Set<string>} `<component slug>::<story key>`
 */
export function unportedStories(deviationsText) {
  const out = new Set();

  for (const line of deviationsText.split('\n')) {
    if (!line.trim().startsWith('|')) continue;

    const [component, story, kind] = line
      .trim()
      .replace(/^\||\|$/g, '')
      .split(/(?<!\\)\|/)
      .map(stripEmphasis);

    // An empty story is the `*` wildcard: a DOM row, not an unported story.
    if (kind !== 'missing' || !story || story === 'api') continue;

    out.add(`${component}::${storyKey(story)}`);
  }

  return out;
}

/**
 * Compare one port story file with its React counterpart.
 *
 * @param {ReturnType<typeof parseStories>} react
 * @param {ReturnType<typeof parseStories>} port
 * @param {object} options
 * @param {string} options.label                 `Vue` or `Angular`, for messages
 * @param {boolean} [options.checkComponent]     require the meta's `component`
 * @param {readonly string[]} [options.allowedExtra]  port-only stories kept on purpose
 * @param {Set<string>} [options.unported]       see `unportedStories`
 * @returns {string[]} one reason per problem
 */
export function compareStories(react, port, options) {
  const {
    allowedExtra = [],
    checkComponent = false,
    label,
    unported = new Set(),
  } = options;
  const reasons = [];
  const slug = componentSlug(port.title ?? '');

  // A story that declares no `argTypes` of its own gets them from the meta's
  // `component`, via docgen. Without it Storybook infers the control from the
  // arg's value instead — `status: 'loading'` becomes a free-text control
  // where React offers the union's radio — and the harness reports an [ARGS]
  // diff for a scenario that is otherwise identical.
  //
  // Only stories with `args` are affected: the harness skips the argTypes
  // comparison when neither side has any, which is also the case where the
  // React `component` may have no counterpart to name (Message's is the
  // imperative object, not a component).
  if (checkComponent && react.component && !port.component && port.args) {
    reasons.push(
      'the React meta declares `component` and this one does not, so ' +
        "Storybook cannot derive this component's argTypes and falls back to " +
        "inferring controls from the args' values",
    );
  }

  const reactNames = react.names.filter(
    (n) => !unported.has(`${slug}::${storyKey(n)}`),
  );
  const portNames = port.names.filter((n) => !allowedExtra.includes(n));
  const missing = reactNames.filter((n) => !portNames.includes(n));
  const extra = portNames.filter((n) => !reactNames.includes(n));

  if (missing.length) {
    reasons.push(
      `missing story export(s) present in React: ${missing.join(', ')}`,
    );
  }

  if (extra.length) {
    reasons.push(
      `${label}-only story export(s) with no React counterpart: ${extra.join(', ')}`,
    );
  }

  if (
    !missing.length &&
    !extra.length &&
    reactNames.join(',') !== portNames.join(',')
  ) {
    reasons.push(
      'story order differs from React, so the two Storybook sidebars will ' +
        `not read the same.\n     react: ${reactNames.join(', ')}\n     ` +
        `${label.toLowerCase()}: ${portNames.join(', ')}`,
    );
  }

  return reasons;
}
