/**
 * Every part of the repo `yarn check` knows how to type-check.
 *
 * - `root` is repo-relative and decides which project owns a path.
 * - `tsconfig` is the dedicated check config (`noEmit`, explicit `include`).
 * - `checker` is the binary in `node_modules/.bin` that reads it.
 * - `templateChecker` replaces `checker` when `--templates` is passed.
 *
 * `tools` is the catch-all: it owns everything outside `packages/*`.
 */
export const TOOLS_PROJECT_NAME = 'tools';

export const PROJECTS = Object.freeze(
  [
    {
      aliases: [],
      checker: 'tsc',
      name: 'core',
      root: 'packages/core',
      tsconfig: 'packages/core/tsconfig.check.json',
    },
    {
      aliases: [],
      checker: 'tsc',
      name: 'system',
      root: 'packages/system',
      tsconfig: 'packages/system/tsconfig.check.json',
    },
    {
      aliases: [],
      checker: 'tsc',
      name: 'icons',
      root: 'packages/icons',
      tsconfig: 'packages/icons/tsconfig.check.json',
    },
    {
      aliases: [],
      checker: 'tsc',
      name: 'react',
      root: 'packages/react',
      tsconfig: 'packages/react/tsconfig.check.json',
    },
    {
      aliases: ['angular'],
      checker: 'tsc',
      name: 'ng',
      root: 'packages/ng',
      templateChecker: 'ngc',
      tsconfig: 'packages/ng/tsconfig.check.json',
    },
    {
      aliases: [],
      checker: 'vue-tsc',
      name: 'vue',
      root: 'packages/vue',
      tsconfig: 'packages/vue/tsconfig.check.json',
    },
    {
      aliases: [],
      checker: 'tsc',
      name: TOOLS_PROJECT_NAME,
      root: '.',
      tsconfig: 'tsconfig.check.json',
    },
  ].map((project) => Object.freeze(project)),
);

export function findProjectByName(projects, name) {
  return (
    projects.find(
      (project) => project.name === name || project.aliases.includes(name),
    ) ?? null
  );
}
