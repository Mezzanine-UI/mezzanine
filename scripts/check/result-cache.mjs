import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { computeFingerprint, inputsFor } from './fingerprint.mjs';

/**
 * Exit codes that are a verdict (clean, or diagnostics reported). Anything
 * else — a crash, a signal, a binary that would not start — is not replayed.
 */
const CACHEABLE_EXIT_CODES = new Set([0, 1, 2]);

function commandOf(task) {
  return [process.version, task.bin, ...task.args].join('\0');
}

function slotFor({ cacheDir, task }) {
  const key = createHash('sha1')
    .update(commandOf(task))
    .digest('hex')
    .slice(0, 16);

  return path.join(
    cacheDir,
    `result-${task.project.name}-${task.kind}-${key}.json`,
  );
}

function readSlot(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    // Missing or unreadable: the same as never having run.
    return null;
  }
}

/**
 * Wraps a task runner so that a task whose inputs have not changed since its
 * last run returns that run's result without starting the checker.
 */
export function withResultCache({ cacheDir, repoRoot, run }) {
  return async (task) => {
    const startedAt = Date.now();
    const file = slotFor({ cacheDir, task });
    const fingerprint = computeFingerprint({
      ...inputsFor(task),
      repoRoot,
      salt: commandOf(task),
    });
    const stored = readSlot(file);

    if (stored?.fingerprint === fingerprint) {
      return {
        cached: true,
        code: stored.code,
        durationMs: Date.now() - startedAt,
        output: stored.output,
        task,
      };
    }

    const result = await run(task);

    if (CACHEABLE_EXIT_CODES.has(result.code)) {
      // The fingerprint was taken before the run, so an edit made while the
      // checker was working misses next time instead of being hidden.
      writeFileSync(
        file,
        JSON.stringify({
          code: result.code,
          fingerprint,
          output: result.output,
        }),
      );
    }

    return result;
  };
}
