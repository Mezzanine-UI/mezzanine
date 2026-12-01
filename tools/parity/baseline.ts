/**
 * Baseline comparison for the parity harness.
 *
 * Absolute diff counts are not a usable pass condition while a port still has
 * pre-existing diffs: a change that fixes three and introduces one looks like
 * "two fewer", and the only way to tell was to check out main, run the same
 * component, and compare two reports by eye. A baseline stores one run's
 * diffs per component so a later run can report exactly what it added and
 * what it removed.
 *
 *   git checkout main
 *   yarn parity -- date-picker --save-baseline     # record main
 *   git checkout -
 *   yarn parity -- date-picker --baseline          # +new / -resolved
 *
 * Baselines live in `tools/parity/.baseline/<target>/<component>.json`
 * (git-ignored: they describe one machine's run of one commit). In
 * `--baseline` mode the exit code is 0 iff no component gained a diff.
 */

import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import type { Diff, TargetId } from './compare.ts';

type BaselineFile = {
  /** `git rev-parse --short HEAD` at save time, `+dirty` if uncommitted. */
  commit: string;
  savedAt: string;
  diffs: Diff[];
};

export type BaselineResult = {
  /** Commit the baseline was recorded on. */
  commit: string;
  /** Diffs in this run that the baseline did not have. */
  added: Diff[];
  /** Diffs the baseline had that this run no longer reports. */
  resolved: Diff[];
};

function baselineDir(targetId: TargetId): string {
  return resolve(process.cwd(), 'tools/parity/.baseline', targetId);
}

function currentCommit(): string {
  try {
    const sha = execSync('git rev-parse --short HEAD', {
      encoding: 'utf8',
    }).trim();
    const dirty =
      execSync('git status --porcelain', { encoding: 'utf8' }).trim() !== '';

    return dirty ? `${sha}+dirty` : sha;
  } catch {
    return 'unknown';
  }
}

/**
 * A whole-node value (`missing` / `extra`) reduced to what identifies it. The
 * full snapshot of a node carries every computed style of its subtree, so a
 * sub-pixel layout wobble made the same unmatched node look like a new diff.
 */
function nodeIdentity(value: unknown): unknown {
  if (!value || typeof value !== 'object') return value ?? null;

  const node = value as { tag?: unknown; attrs?: { class?: unknown } };

  return [node.tag ?? null, node.attrs?.class ?? null];
}

/**
 * Identity of a diff. For attribute, style, text and tag diffs every field
 * takes part, so a value that changes (a width that moved from 8px off to
 * 16px off) counts as one resolved and one added rather than as unchanged.
 */
function key(diff: Diff): string {
  const wholeNode = diff.kind === 'missing' || diff.kind === 'extra';

  return JSON.stringify([
    diff.story,
    diff.path,
    diff.kind,
    wholeNode ? nodeIdentity(diff.react) : (diff.react ?? null),
    wholeNode ? nodeIdentity(diff.target) : (diff.target ?? null),
  ]);
}

/** Multiset difference `a - b`, by `key`. */
function subtract(a: Diff[], b: Diff[]): Diff[] {
  const remaining = new Map<string, number>();

  for (const diff of b) {
    const k = key(diff);

    remaining.set(k, (remaining.get(k) ?? 0) + 1);
  }

  return a.filter((diff) => {
    const k = key(diff);
    const left = remaining.get(k) ?? 0;

    if (left === 0) return true;
    remaining.set(k, left - 1);

    return false;
  });
}

export function saveBaseline(
  targetId: TargetId,
  component: string,
  diffs: Diff[],
): void {
  const dir = baselineDir(targetId);
  const file: BaselineFile = {
    commit: currentCommit(),
    savedAt: new Date().toISOString(),
    diffs,
  };

  mkdirSync(dir, { recursive: true });
  writeFileSync(
    resolve(dir, `${component}.json`),
    JSON.stringify(file, null, 2),
  );
}

/** `null` when no baseline was saved for this component. */
export function compareWithBaseline(
  targetId: TargetId,
  component: string,
  diffs: Diff[],
): BaselineResult | null {
  const path = resolve(baselineDir(targetId), `${component}.json`);

  if (!existsSync(path)) return null;

  const file = JSON.parse(readFileSync(path, 'utf8')) as BaselineFile;

  return {
    commit: file.commit,
    added: subtract(diffs, file.diffs),
    resolved: subtract(file.diffs, diffs),
  };
}
