import { TOOLS_PROJECT_NAME } from './projects.mjs';

function typesTask({ options, project, scopes }) {
  const useTemplates = options.templates && Boolean(project.templateChecker);
  const bin = useTemplates ? project.templateChecker : project.checker;
  // ngc re-checks every template whatever the build info says, so a cache
  // file would only cost a write.
  const cacheArgs =
    options.cache && !useTemplates
      ? [
          '--incremental',
          '--tsBuildInfoFile',
          `${options.cacheDir}/${project.name}.tsbuildinfo`,
        ]
      : [];

  return {
    args: [
      '-p',
      project.tsconfig,
      '--noEmit',
      '--pretty',
      'false',
      ...cacheArgs,
    ],
    bin,
    // tsc prints paths relative to where it runs (the repo root); ngc prints
    // them relative to the directory of its tsconfig.
    diagnosticsCwd: useTemplates ? project.root : '.',
    kind: 'types',
    project,
    scopes,
  };
}

function lintTask({ options, project, scopes }) {
  const cacheArgs = options.cache
    ? [
        '--cache',
        '--cache-strategy',
        'content',
        '--cache-location',
        `${options.cacheDir}/eslint-${project.name}`,
      ]
    : [];
  // The catch-all project must not re-lint what the package projects own.
  const ignoreArgs =
    project.name === TOOLS_PROJECT_NAME
      ? ['--ignore-pattern', 'packages/']
      : [];

  return {
    args: [
      ...scopes,
      '--max-warnings=0',
      '--no-error-on-unmatched-pattern',
      '--no-warn-ignored',
      ...(options.color ? ['--color'] : []),
      ...cacheArgs,
      ...ignoreArgs,
    ],
    bin: 'eslint',
    kind: 'lint',
    project,
    scopes,
  };
}

/**
 * Turns resolved targets into the processes to run. Types come first for each
 * project because they are the slower half and should start earliest.
 */
export function buildTasks({ entries, options }) {
  return entries.flatMap(({ project, scopes }) => [
    ...(options.types && project.tsconfig
      ? [typesTask({ options, project, scopes })]
      : []),
    ...(options.lint ? [lintTask({ options, project, scopes })] : []),
  ]);
}
