import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * `component::story::kind` for DOM rows, `component::api::kind::member` for
 * API rows.
 */
export type DeviationKey = string;

/** React ↔ Angular deviations. React ↔ Vue lives in `DEVIATIONS-VUE.md`. */
const DEFAULT_FILE = resolve(process.cwd(), 'DEVIATIONS.md');

/** The story name API diffs are reported under, after `stripEmphasis`. */
const API_STORY = 'api';

/** API kinds that are matched by member name. */
const MEMBER_KINDS = new Set(['input', 'output']);

/**
 * Kinds that only document something and never suppress a diff:
 *
 * - `default` — an input default that differs from React
 * - `ignored` — an attribute `normalize.ts` already drops
 * - `note` — a known difference the harness does not report (inside a bundle
 *   type, behind a ref, …)
 */
const RECORD_KINDS = new Set(['default', 'ignored', 'note']);

const SUPPRESSING_KINDS = new Set([
  'tag',
  'attr',
  'style',
  'text',
  'args',
  'missing',
  'extra',
  'error',
  ...MEMBER_KINDS,
]);

/** Member cells that mean "no member". */
const EMPTY_MEMBER = new Set(['', '—', '-', '*']);

/**
 * Strip markdown emphasis wrappers (`**`, `__`, `*`, `_`, `` ` ``) that
 * prettier/formatters may add around cell contents. E.g. a story name
 * of literal `__api__` in source gets normalized by prettier to the
 * markdown-bold form `**api**` when prettier sees the underscores as
 * emphasis. Normalizing both sides to the bare token `api` makes the
 * suppression match robust against either formatting.
 */
function stripEmphasis(cell: string): string {
  let s = cell.trim();
  const wrappers = ['**', '__', '`', '*', '_'];
  let changed = true;
  while (changed) {
    changed = false;
    for (const w of wrappers) {
      if (s.startsWith(w) && s.endsWith(w) && s.length > 2 * w.length) {
        s = s.slice(w.length, s.length - w.length);
        changed = true;
        break;
      }
    }
  }
  return s;
}

/** Split a markdown table row into trimmed cells, honouring `\|` escapes. */
function splitRow(line: string): string[] {
  return line
    .split(/(?<!\\)\|/)
    .slice(1, -1)
    .map((c) => c.trim());
}

/** `` `change`, `expandedChange` `` → `['change', 'expandedChange']`. */
function parseMembers(cell: string): string[] {
  return cell
    .split(',')
    .map((name) => stripEmphasis(name))
    .filter((name) => !EMPTY_MEMBER.has(name));
}

/**
 * Parses a deviations file and returns the set of keys to suppress.
 *
 * Expected table format (pipes, with header + separator row):
 *
 * | Component | Story   | Kind  | Member        | React | Angular | Reason | Approved   |
 * |-----------|---------|-------|---------------|-------|---------|--------|------------|
 * | dialog    | *       | tag   | —             | <div> | <ng...> | reason | 2026-04-08 |
 * | modal     | **api** | input | `dialogStyle` | —     | …       | reason | 2026-12-23 |
 *
 * DOM rows suppress a `(component, story, kind)` triple; `*` in Story matches
 * any story of that component. API rows (Story `__api__`, Kind `input` or
 * `output`) suppress only the members their `Member` cell names — several
 * names are comma-separated, and a rename lists both sides in one row. An API
 * row with no member, and a row with an unknown kind, throw: a row that
 * silently matches nothing, or everything, is how unapproved differences got
 * hidden before.
 *
 * Cell values are passed through `stripEmphasis` so markdown-bold/italic/code
 * wrappers are tolerated.
 *
 * The two ports keep separate tables on purpose: an Angular deviation is
 * evidence that Angular could not express something, which says nothing
 * about whether Vue can. Sharing one file would quietly inherit Angular's
 * compromises.
 */
export function loadDeviations(file: string = DEFAULT_FILE): Set<DeviationKey> {
  const out = new Set<DeviationKey>();
  if (!existsSync(file)) return out;
  const text = readFileSync(file, 'utf-8');
  let memberColumn = -1;

  text.split('\n').forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line.startsWith('|')) return;
    const rawCells = splitRow(line);
    const cells = rawCells.map((c) => stripEmphasis(c));
    if (cells.length < 3) return;
    const [component, story, kind] = cells;
    if (!component || /^[-:]+$/.test(component)) return;
    if (component === 'Component') {
      memberColumn = cells.indexOf('Member');
      return;
    }

    const where = `${file}:${index + 1} (${component} | ${story} | ${kind})`;

    if (RECORD_KINDS.has(kind)) return;
    if (!SUPPRESSING_KINDS.has(kind)) {
      throw new Error(
        `${where}: unknown kind "${kind}". Use one of ` +
          `${[...SUPPRESSING_KINDS, ...RECORD_KINDS].join(', ')}.`,
      );
    }

    if (story === API_STORY && MEMBER_KINDS.has(kind)) {
      const members =
        memberColumn === -1 ? [] : parseMembers(rawCells[memberColumn] ?? '');

      if (members.length === 0) {
        throw new Error(
          `${where}: an API row must name the member(s) it covers in the ` +
            '`Member` column. A row without one would hide every ' +
            `${kind} diff of the component.`,
        );
      }
      for (const member of members) {
        out.add(`${component}::${API_STORY}::${kind}::${member}`);
      }
      return;
    }

    out.add(`${component}::${story}::${kind}`);
  });

  return out;
}

export function isSuppressed(
  suppressions: Set<DeviationKey>,
  component: string,
  story: string,
  kind: string,
  member?: string,
): boolean {
  // Normalize incoming story/kind too — compare.ts may pass `__api__`
  // literally, which after `stripEmphasis` becomes `api`, matching
  // the normalized deviation key regardless of how prettier formatted
  // the source table.
  const normStory = stripEmphasis(story);
  const normKind = stripEmphasis(kind);

  if (normStory === API_STORY) {
    // API diffs never match a `*` story row: the wildcard is for DOM stories.
    return MEMBER_KINDS.has(normKind)
      ? suppressions.has(`${component}::${API_STORY}::${normKind}::${member}`)
      : suppressions.has(`${component}::${API_STORY}::${normKind}`);
  }

  return (
    suppressions.has(`${component}::${normStory}::${normKind}`) ||
    suppressions.has(`${component}::*::${normKind}`)
  );
}
