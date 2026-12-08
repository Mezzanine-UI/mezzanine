/**
 * How many checker processes run at once. Each one is a full TypeScript or
 * ESLint program, so this is kept well below the core count on purpose.
 */
export const DEFAULT_JOBS = 3;

export class UsageError extends Error {}

function parseJobs(value) {
  const jobs = Number(value);

  if (!Number.isInteger(jobs) || jobs < 1) {
    throw new UsageError(
      `--jobs expects a positive integer, got: ${value ?? '(nothing)'}`,
    );
  }

  return jobs;
}

const BOOLEAN_FLAGS = {
  '--changed': { changed: true },
  '--help': { help: true },
  '--lint-only': { lintOnly: true },
  '--no-cache': { cache: false },
  '--templates': { templates: true },
  '--types-only': { typesOnly: true },
  '-h': { help: true },
};

function readArgument(state, argv, index) {
  const arg = argv[index];

  if (arg in BOOLEAN_FLAGS) {
    return { consumed: 1, state: { ...state, ...BOOLEAN_FLAGS[arg] } };
  }

  if (arg === '--jobs') {
    return {
      consumed: 2,
      state: { ...state, jobs: parseJobs(argv[index + 1]) },
    };
  }

  if (arg.startsWith('--jobs=')) {
    return {
      consumed: 1,
      state: { ...state, jobs: parseJobs(arg.slice('--jobs='.length)) },
    };
  }

  if (arg.startsWith('-')) {
    throw new UsageError(`Unknown option: ${arg}`);
  }

  return { consumed: 1, state: { ...state, targets: [...state.targets, arg] } };
}

export function parseArgs(argv) {
  let state = {
    cache: true,
    changed: false,
    help: false,
    jobs: DEFAULT_JOBS,
    lintOnly: false,
    targets: [],
    templates: false,
    typesOnly: false,
  };

  for (let index = 0; index < argv.length; ) {
    const step = readArgument(state, argv, index);

    state = step.state;
    index += step.consumed;
  }

  const { lintOnly, typesOnly, ...rest } = state;

  if (lintOnly && typesOnly) {
    throw new UsageError('--lint-only and --types-only cannot both be set.');
  }

  if (rest.changed && rest.targets.length > 0) {
    throw new UsageError(
      '--changed picks the targets itself; do not pass paths with it.',
    );
  }

  return { ...rest, lint: !typesOnly, types: !lintOnly };
}

export const HELP = `Usage: yarn check [options] [target...]

Runs the type checker and ESLint. Exit code 0 means zero errors and zero
warnings in the requested scope.

Targets (any number, mixed freely):
  (none)                 the whole repository
  core | system | icons | react | ng (angular) | vue | tools
                         one whole project
  <path>                 any file or directory in the repository

Options:
  --changed              only files changed against origin/main, plus
                         uncommitted and untracked ones
  --lint-only            ESLint only
  --types-only           type check only
  --templates            Angular: use ngc so templates are type-checked too
                         (slower, and not cached)
  --no-cache             ignore the caches in node_modules/.cache/mzn-check
  --jobs <n>             processes to run at once (default ${DEFAULT_JOBS})
  -h, --help             show this help

Examples:
  yarn check
  yarn check react
  yarn check packages/react/src/Drawer packages/vue/drawer packages/ng/drawer
  yarn check --changed
  yarn check ng --templates
`;
