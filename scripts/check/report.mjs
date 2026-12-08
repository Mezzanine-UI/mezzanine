import path from 'node:path';
import { stripVTControlCharacters } from 'node:util';
import { parseDiagnostics, partitionDiagnostics } from './diagnostics.mjs';

/** tsc exits 0 when clean and 1 or 2 when it reported diagnostics. */
const DIAGNOSTIC_EXIT_CODES = new Set([1, 2]);
const ESLINT_PROBLEM_LINE = /^\s+\d+:\d+\s+(?:error|warning)\s/;

function evaluateTypes({ repoRoot, result }) {
  const diagnostics = parseDiagnostics({
    cwd: path.join(repoRoot, result.task.diagnosticsCwd ?? '.'),
    output: result.output,
    repoRoot,
  });
  const { inScope, outOfScope } = partitionDiagnostics(
    diagnostics,
    result.task.scopes,
  );
  // Anything other than "clean" or "reported diagnostics" is a crash, and a
  // failure with nothing parseable means the output format was not understood.
  // Either way the raw output is shown rather than a false pass.
  const crashed =
    result.code !== 0 &&
    (!DIAGNOSTIC_EXIT_CODES.has(result.code) || diagnostics.length === 0);

  if (crashed) {
    return {
      body: result.output.trim(),
      ok: false,
      outOfScope: outOfScope.length,
      problems: Math.max(inScope.length, 1),
    };
  }

  return {
    body: inScope.map((diagnostic) => diagnostic.text).join('\n'),
    ok: inScope.length === 0,
    outOfScope: outOfScope.length,
    problems: inScope.length,
  };
}

function evaluateLint({ result }) {
  const ok = result.code === 0;
  const problems = stripVTControlCharacters(result.output)
    .split('\n')
    .filter((line) => ESLINT_PROBLEM_LINE.test(line)).length;

  return {
    body: ok ? '' : result.output.trim(),
    ok,
    outOfScope: 0,
    problems: ok ? 0 : Math.max(problems, 1),
  };
}

export function evaluateResult({ repoRoot, result }) {
  const evaluation =
    result.task.kind === 'types'
      ? evaluateTypes({ repoRoot, result })
      : evaluateLint({ result });

  return {
    ...evaluation,
    cached: Boolean(result.cached),
    durationMs: result.durationMs,
    task: result.task,
  };
}

function seconds(durationMs) {
  return `${(durationMs / 1000).toFixed(1)}s`;
}

function paint(enabled, code, text) {
  return enabled ? `\u001b[${code}m${text}\u001b[0m` : text;
}

function summaryLine({ color, evaluation }) {
  const { cached, durationMs, ok, outOfScope, problems, task } = evaluation;
  const label = `${task.project.name.padEnd(7)} ${task.kind === 'types' ? `types (${task.bin})` : 'lint'}`;
  const status = ok
    ? paint(color, 32, '✅ pass')
    : paint(color, 31, `❌ ${problems} problem${problems === 1 ? '' : 's'}`);
  const note =
    outOfScope > 0
      ? paint(color, 33, `  (${outOfScope} more outside the requested scope)`)
      : '';
  const time = cached ? 'cached' : seconds(durationMs);

  return `  ${label.padEnd(26)} ${status.padEnd(color ? 30 : 21)} ${time.padStart(6)}${note}`;
}

/** The full text printed after every task has finished. */
export function formatReport({ color, evaluations, wallMs }) {
  const failures = evaluations.filter((evaluation) => !evaluation.ok);
  const details = failures.map(
    ({ body, task }) =>
      `${paint(color, 31, `── ${task.project.name} · ${task.kind} ──`)}\n${body}\n`,
  );
  const verdict =
    failures.length === 0
      ? paint(color, 32, `✅ All checks passed in ${seconds(wallMs)}`)
      : paint(
          color,
          31,
          `❌ ${failures.length} of ${evaluations.length} checks failed in ${seconds(wallMs)}`,
        );

  return [
    ...details,
    ...evaluations.map((evaluation) => summaryLine({ color, evaluation })),
    '',
    verdict,
  ].join('\n');
}
