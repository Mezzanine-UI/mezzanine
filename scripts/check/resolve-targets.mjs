import path from 'node:path';
import { UsageError } from './args.mjs';
import { isInScope } from './diagnostics.mjs';
import { TOOLS_PROJECT_NAME, findProjectByName } from './projects.mjs';

function toRepoRelative({ cwd, exists, repoRoot, target }) {
  const absolute = path.resolve(cwd, target);
  const relative = path.relative(repoRoot, absolute);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new UsageError(`Path is outside the repository: ${target}`);
  }

  if (!exists(absolute)) {
    throw new UsageError(`Path does not exist: ${target}`);
  }

  return relative === '' ? '.' : relative.split(path.sep).join('/');
}

/** One target becomes one or more `{ project, scope }` pairs. */
function expandTarget({ projects, relative }) {
  const packages = projects.filter(
    (project) => project.name !== TOOLS_PROJECT_NAME,
  );
  const tools = projects.find((project) => project.name === TOOLS_PROJECT_NAME);
  const owner = packages.find((project) => isInScope(relative, project.root));

  if (owner) {
    return [{ project: owner, scope: relative }];
  }

  const below = packages
    .filter((project) => isInScope(project.root, relative))
    .map((project) => ({ project, scope: project.root }));

  if (relative === '.') {
    return [...below, { project: tools, scope: '.' }];
  }

  return below.length > 0 ? below : [{ project: tools, scope: relative }];
}

/** Drops duplicates and scopes already covered by a wider scope. */
function mergeScopes(scopes) {
  const unique = [...new Set(scopes)];

  return unique.filter(
    (scope) =>
      !unique.some((other) => other !== scope && isInScope(scope, other)),
  );
}

/**
 * Maps CLI targets (project names or paths) to the projects that own them.
 * Returns one `{ project, scopes }` entry per affected project, in the order
 * the projects are declared.
 */
export function resolveTargets({ cwd, exists, projects, repoRoot, targets }) {
  const pairs =
    targets.length === 0
      ? projects.map((project) => ({ project, scope: project.root }))
      : targets.flatMap((target) => {
          const named = findProjectByName(projects, target);

          return named
            ? [{ project: named, scope: named.root }]
            : expandTarget({
                projects,
                relative: toRepoRelative({ cwd, exists, repoRoot, target }),
              });
        });

  return projects
    .map((project) => ({
      project,
      scopes: mergeScopes(
        pairs
          .filter((pair) => pair.project === project)
          .map((pair) => pair.scope),
      ),
    }))
    .filter((entry) => entry.scopes.length > 0);
}
