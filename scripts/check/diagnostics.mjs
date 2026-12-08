import path from 'node:path';
import { stripVTControlCharacters } from 'node:util';

const FILE_DIAGNOSTIC =
  /^(.+?)\((\d+),(\d+)\): (?:error|warning) ((?:TS|NG)-?\d+): /;
/** `--pretty` output. ngc prints it whatever `--pretty false` says. */
const PRETTY_DIAGNOSTIC =
  /^(.+?):(\d+):(\d+) - (error|warning) ((?:TS|NG)-?\d+): (.*)$/;
const GLOBAL_DIAGNOSTIC = /^(?:error|warning) ((?:TS|NG)-?\d+): /;
const CONTINUATION = /^\s+\S/;
/** The `~~~~` underline of a pretty code frame. */
const CODE_FRAME_UNDERLINE = /^\s+~+\s*$/;

function toPosix(file) {
  return file.split(path.sep).join('/');
}

function parseLine({ cwd, line, repoRoot }) {
  const withFile = FILE_DIAGNOSTIC.exec(line);

  if (withFile) {
    const [, file, lineNumber, column, code] = withFile;

    return {
      code,
      column: Number(column),
      file: toPosix(path.relative(repoRoot, path.resolve(cwd, file))),
      line: Number(lineNumber),
      text: line,
    };
  }

  const pretty = PRETTY_DIAGNOSTIC.exec(line);

  if (pretty) {
    const [, file, lineNumber, column, severity, code, message] = pretty;
    const relative = toPosix(path.relative(repoRoot, path.resolve(cwd, file)));

    return {
      code,
      column: Number(column),
      file: relative,
      line: Number(lineNumber),
      text: `${relative}(${lineNumber},${column}): ${severity} ${code}: ${message}`,
    };
  }

  const global = GLOBAL_DIAGNOSTIC.exec(line);

  return global
    ? { code: global[1], column: null, file: null, line: null, text: line }
    : null;
}

/**
 * Turns `tsc` / `vue-tsc` / `ngc` output into diagnostics whose `file` is
 * relative to the repository root, whatever directory the checker ran in.
 * Indented lines are message continuations and stay with their diagnostic.
 */
export function parseDiagnostics({ cwd, output, repoRoot }) {
  return stripVTControlCharacters(output)
    .split(/\r?\n/)
    .reduce((diagnostics, line) => {
      const parsed = parseLine({ cwd, line, repoRoot });

      if (parsed) {
        return [...diagnostics, parsed];
      }

      if (
        diagnostics.length > 0 &&
        CONTINUATION.test(line) &&
        !CODE_FRAME_UNDERLINE.test(line)
      ) {
        const last = diagnostics[diagnostics.length - 1];

        return [
          ...diagnostics.slice(0, -1),
          { ...last, text: `${last.text}\n${line}` },
        ];
      }

      return diagnostics;
    }, []);
}

/** `scope` covers `file` when it is the file itself or one of its ancestors. */
export function isInScope(file, scope) {
  return scope === '.' || file === scope || file.startsWith(`${scope}/`);
}

function isDependency(file) {
  return file.split('/').includes('node_modules');
}

/**
 * Splits diagnostics by whether they sit inside the requested scopes.
 * Diagnostics in `node_modules` are a dependency's own types and are dropped;
 * diagnostics without a file are project-level and always count.
 */
export function partitionDiagnostics(diagnostics, scopes) {
  const relevant = diagnostics.filter(
    (diagnostic) => diagnostic.file === null || !isDependency(diagnostic.file),
  );
  const matches = (diagnostic) =>
    diagnostic.file === null ||
    scopes.some((scope) => isInScope(diagnostic.file, scope));

  return {
    inScope: relevant.filter(matches),
    outOfScope: relevant.filter((diagnostic) => !matches(diagnostic)),
  };
}
