import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const nvmrc = read('.nvmrc').trim();
const pkg = JSON.parse(read('package.json'));
const workflow = read('.github/workflows/test.yml');
const yarnrc = read('.yarnrc.yml');

const major = (version) => Number(/\d+/.exec(version)?.[0]);
const ciNodeVersion = /node-version:\s*['"]?([^'"\s]+)/.exec(workflow)?.[1];

test('.nvmrc pins Node 26', () => {
  assert.equal(nvmrc, '26');
});

test('engines.node requires Node 26 or newer', () => {
  assert.equal(pkg.engines.node, '>=26.0.0');
});

test('.nvmrc, engines.node and CI agree on the Node major', () => {
  assert.equal(major(pkg.engines.node), major(nvmrc));
  assert.equal(major(ciNodeVersion), major(nvmrc));
});

test('CI installs Corepack itself after Node is set up', () => {
  const setupNode = workflow.indexOf('actions/setup-node');
  const installCorepack = workflow.indexOf('npm install --global corepack');
  const enableCorepack = workflow.indexOf('corepack enable');

  assert.notEqual(setupNode, -1);
  assert.ok(installCorepack > setupNode);
  assert.ok(enableCorepack > installCorepack);
});

test('Yarn is pinned to 4.19.0', () => {
  assert.equal(pkg.packageManager, 'yarn@4.19.0');
});

test('.yarnrc.yml keeps the package age gate and the git allow-list at their defaults', () => {
  assert.doesNotMatch(yarnrc, /^npmMinimalAgeGate:/m);
  assert.doesNotMatch(yarnrc, /^approvedGitRepositories:/m);
});

test('.yarnrc.yml still runs dependency install scripts', () => {
  assert.match(yarnrc, /^enableScripts: true$/m);
});
