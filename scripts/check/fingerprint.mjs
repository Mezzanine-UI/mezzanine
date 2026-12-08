import { createHash } from 'node:crypto';
import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { TOOLS_PROJECT_NAME } from './projects.mjs';

/** Never an input to a check: dependencies, build output, caches, VCS. */
const IGNORED_DIRECTORIES = new Set([
  '.angular',
  '.baseline',
  '.claude',
  '.git',
  '.nx',
  '.out',
  '.out-vue',
  '.yarn',
  'coverage',
  'dist',
  'node_modules',
  'storybook-ng-static',
  'storybook-static',
  'storybook-vue-static',
]);

/** Sources every package reaches through the `@mezzanine-ui/*` path mappings. */
const SHARED_SOURCES = [
  'packages/core/src',
  'packages/icons/src',
  'packages/system/src',
];
/** A new lockfile can mean new dependency types or new lint rules. */
const TYPE_CONFIG_FILES = [
  'yarn.lock',
  'tsconfig.json',
  'tsconfig.base.json',
  'tsconfig.check.json',
];
const LINT_CONFIG_FILES = ['yarn.lock', 'eslint.config.mjs'];

/**
 * What a task reads. If none of it changed since the last run, the last
 * result still stands and the checker does not need to start at all.
 */
export function inputsFor(task) {
  if (task.kind === 'lint') {
    return { files: LINT_CONFIG_FILES, paths: task.scopes };
  }

  if (task.project.name === TOOLS_PROJECT_NAME) {
    return { files: TYPE_CONFIG_FILES, paths: ['.'] };
  }

  return {
    files: TYPE_CONFIG_FILES,
    paths: [
      task.project.root,
      ...SHARED_SOURCES.filter(
        (source) => !source.startsWith(`${task.project.root}/`),
      ),
    ],
  };
}

function statLine(absolute, relative) {
  try {
    const stats = statSync(absolute);

    return {
      isDirectory: stats.isDirectory(),
      line: `${relative}:${stats.mtimeMs}:${stats.size}`,
    };
  } catch {
    // A file that is not there is a state too: creating it must invalidate.
    return { isDirectory: false, line: `${relative}:missing` };
  }
}

function walk(absolute, relative) {
  return readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => {
    const childAbsolute = path.join(absolute, entry.name);
    const childRelative = `${relative}/${entry.name}`;

    if (entry.isDirectory()) {
      return IGNORED_DIRECTORIES.has(entry.name)
        ? []
        : walk(childAbsolute, childRelative);
    }

    return entry.isFile() ? [statLine(childAbsolute, childRelative).line] : [];
  });
}

function describePath(repoRoot, relative) {
  const absolute = path.join(repoRoot, relative);
  const { isDirectory, line } = statLine(absolute, relative);

  return isDirectory ? walk(absolute, relative) : [line];
}

/**
 * A hash over the path, modification time and size of every input file.
 * Contents are not read: a few thousand `stat` calls cost milliseconds, which
 * is the whole point. The price is that touching a file invalidates it.
 */
export function computeFingerprint({ files, paths, repoRoot, salt }) {
  const lines = [...paths, ...files]
    .flatMap((relative) => describePath(repoRoot, relative))
    .sort();

  return createHash('sha1')
    .update(salt)
    .update('\0')
    .update(lines.join('\n'))
    .digest('hex');
}
