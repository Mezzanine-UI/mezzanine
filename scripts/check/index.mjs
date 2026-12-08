#!/usr/bin/env node
/**
 * `yarn check` — type check + ESLint for any part of the repository.
 *
 * Fast because nothing is recomputed. Under `node_modules/.cache/mzn-check`:
 *  - a result per task, replayed while none of its input files changed;
 *  - an incremental TypeScript build-info file per project;
 *  - an ESLint content cache per project.
 * The checkers that do have to run are started side by side.
 * Run with `--help` for the options.
 */
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HELP, UsageError, parseArgs } from './args.mjs';
import { listChangedFiles } from './changed.mjs';
import { PROJECTS } from './projects.mjs';
import { evaluateResult, formatReport } from './report.mjs';
import { resolveTargets } from './resolve-targets.mjs';
import { withResultCache } from './result-cache.mjs';
import { runPool, runTask } from './run.mjs';
import { buildTasks } from './tasks.mjs';

const EXIT_FAILED = 1;
const EXIT_USAGE = 2;
const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
);
const CACHE_DIR = path.join(REPO_ROOT, 'node_modules', '.cache', 'mzn-check');

function describe(entries) {
  return entries
    .map(({ project, scopes }) => `${project.name} [${scopes.join(', ')}]`)
    .join('  ');
}

async function main(argv) {
  const options = parseArgs(argv);

  if (options.help) {
    process.stdout.write(HELP);

    return 0;
  }

  const targets = options.changed
    ? listChangedFiles(REPO_ROOT)
    : options.targets;

  if (options.changed && targets.length === 0) {
    process.stdout.write('✅ No changed files to check.\n');

    return 0;
  }

  const entries = resolveTargets({
    // `yarn check` always runs this script from the repo root; INIT_CWD is
    // where the user actually typed the command.
    cwd: options.changed ? REPO_ROOT : (process.env.INIT_CWD ?? process.cwd()),
    exists: existsSync,
    projects: PROJECTS,
    repoRoot: REPO_ROOT,
    targets,
  });
  const color = Boolean(process.stdout.isTTY);
  const tasks = buildTasks({
    entries,
    options: { ...options, cacheDir: CACHE_DIR, color },
  });

  mkdirSync(CACHE_DIR, { recursive: true });
  process.stdout.write(`🔍 Checking: ${describe(entries)}\n\n`);

  const startedAt = Date.now();
  const run = (task) => runTask({ repoRoot: REPO_ROOT, task });
  const results = await runPool({
    items: tasks,
    limit: options.jobs,
    worker: options.cache
      ? withResultCache({ cacheDir: CACHE_DIR, repoRoot: REPO_ROOT, run })
      : run,
  });
  const evaluations = results.map((result) =>
    evaluateResult({ repoRoot: REPO_ROOT, result }),
  );

  process.stdout.write(
    `${formatReport({ color, evaluations, wallMs: Date.now() - startedAt })}\n`,
  );

  return evaluations.every((evaluation) => evaluation.ok) ? 0 : EXIT_FAILED;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  if (error instanceof UsageError) {
    process.stderr.write(
      `❌ ${error.message}\n\nRun \`yarn check --help\` for usage.\n`,
    );
    process.exitCode = EXIT_USAGE;
  } else {
    process.stderr.write(`❌ yarn check crashed: ${error?.stack ?? error}\n`);
    process.exitCode = EXIT_FAILED;
  }
}
