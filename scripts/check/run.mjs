import { spawn } from 'node:child_process';
import path from 'node:path';

/** Runs one task from the repo root and resolves with its combined output. */
export function runTask({ repoRoot, task }) {
  const startedAt = Date.now();

  return new Promise((resolve) => {
    const chunks = [];
    const finish = (code, extra = '') =>
      resolve({
        code,
        durationMs: Date.now() - startedAt,
        output: Buffer.concat(chunks).toString('utf8') + extra,
        task,
      });
    const child = spawn(
      path.join(repoRoot, 'node_modules', '.bin', task.bin),
      task.args,
      {
        cwd: repoRoot,
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );

    child.stdout.on('data', (chunk) => chunks.push(chunk));
    child.stderr.on('data', (chunk) => chunks.push(chunk));
    // A binary that cannot start (missing install) must surface, not hang.
    child.on('error', (error) =>
      finish(null, `Could not start ${task.bin}: ${error.message}\n`),
    );
    child.on('close', (code) => finish(code));
  });
}

/** Runs `worker` over `items`, at most `limit` at a time, keeping input order. */
export async function runPool({ items, limit, worker }) {
  const results = new Array(items.length);
  let next = 0;

  async function drain() {
    while (next < items.length) {
      const index = next;

      next += 1;
      results[index] = await worker(items[index]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, drain),
  );

  return results;
}
