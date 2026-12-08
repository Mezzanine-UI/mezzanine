import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const CHECKABLE_EXTENSIONS = new Set([
  '.cjs',
  '.js',
  '.jsx',
  '.mjs',
  '.ts',
  '.tsx',
  '.vue',
]);
const BASE_CANDIDATES = ['origin/main', 'main'];

export function filterCheckable(files) {
  return files.filter((file) => CHECKABLE_EXTENSIONS.has(path.extname(file)));
}

function git(repoRoot, args) {
  return execFileSync('git', args, {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
}

function lines(text) {
  return text.split('\n').filter(Boolean);
}

function findBase(repoRoot) {
  for (const candidate of BASE_CANDIDATES) {
    try {
      return git(repoRoot, ['merge-base', 'HEAD', candidate]).trim();
    } catch {
      // This ref does not exist in the clone; try the next one.
    }
  }

  throw new Error(
    `--changed needs one of these refs to compare against: ${BASE_CANDIDATES.join(', ')}`,
  );
}

/**
 * Files that differ from the point this branch left main — committed, staged,
 * unstaged or untracked — and that still exist.
 */
export function listChangedFiles(repoRoot) {
  const base = findBase(repoRoot);
  const tracked = lines(
    git(repoRoot, ['diff', '--name-only', '--diff-filter=ACMR', base]),
  );
  const untracked = lines(
    git(repoRoot, ['ls-files', '--others', '--exclude-standard']),
  );

  return filterCheckable([...new Set([...tracked, ...untracked])]).filter(
    (file) => existsSync(path.join(repoRoot, file)),
  );
}
