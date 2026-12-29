import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';

// Parse the real workflows; js-yaml is already installed by the locked ESLint tree.
const read = (name) => load(readFileSync(new URL(`../../.github/workflows/${name}`, import.meta.url), 'utf8'));
const deploy = read('deploy-mgx-prod-01.yml');
const nightly = read('production-live-nightly.yml');
const lock = { group: 'mgx-production-live', 'cancel-in-progress': false };
const lockIdentity = (policy = {}) => ({
  group: policy.group, 'cancel-in-progress': policy['cancel-in-progress'],
});
const predicate = "success() && github.ref == 'refs/heads/main' && (github.event_name == 'push' || github.event_name == 'workflow_dispatch')";

test('actual deploy job and whole live nightly share the non-canceling production lock', () => {
  assert.deepEqual(lockIdentity(deploy.jobs.deploy.concurrency), lock);
  assert.deepEqual(lockIdentity(nightly.concurrency), lock);
});

test('successful main push and dispatch can deploy; PR, other refs and failed QA cannot', () => {
  assert.equal(deploy.jobs.deploy.if, predicate);
  // Evaluate only the restricted actual predicate after verifying its exact grammar.
  const permits = (event, ref, success) => Function('github', 'success', `return (${deploy.jobs.deploy.if})`)(
    { ref, event_name: event }, () => success,
  );
  for (const event of ['push', 'workflow_dispatch']) {
    assert.equal(permits(event, 'refs/heads/main', true), true);
    assert.equal(permits(event, 'refs/heads/feature', true), false);
    assert.equal(permits(event, 'refs/heads/main', false), false);
  }
  for (const event of ['pull_request', 'pull_request_target', 'schedule']) {
    assert.equal(permits(event, 'refs/heads/main', true), false);
  }
});

test('outer PR/ref QA lock is separate; QA does not acquire production lock', () => {
  assert.deepEqual(deploy.concurrency, {
    group: 'mgx-prod-01-${{ github.event.pull_request.number || github.ref }}',
    'cancel-in-progress': false,
  });
  for (const [name, job] of Object.entries(deploy.jobs)) {
    if (name === 'deploy') continue;
    assert.equal(job.concurrency, undefined, `${name} must retain existing QA parallelism`);
    assert.ok(![job.needs].flat().includes('deploy'), `${name} cannot wait on production deployment`);
  }
});

test('all existing 18 QA runner scopes and required dependencies remain', () => {
  const required = [
    'quality', 'learning-qa', 'dependency-security', 'backend', 'tournament-qa',
    'p2p-qa', 'history-qa', 'core5-qa', 'cash-playability-qa', 'mobile-webkit-qa',
    'release-candidate-browser-qa', 'stud-razz-qa', 'nlh-qa', 'dramaha-qa', 'omaha-qa', 'chinese-qa',
  ];
  assert.deepEqual(deploy.jobs.deploy.needs, required);
  assert.deepEqual(Object.keys(deploy.jobs).filter((name) => name !== 'deploy').sort(), [...required, 'core5-device-qa'].sort());
  assert.deepEqual(deploy.jobs['core5-device-qa'].strategy.matrix.device, ['desktop', 'android']);
  assert.equal(deploy.jobs['core5-device-qa'].strategy['fail-fast'], false);
  assert.equal(deploy.jobs['core5-qa'].needs, 'core5-device-qa');
  assert.equal(deploy.jobs['core5-qa'].if, 'always()');
});

test('push, PR, dispatch and nightly schedule entry paths remain intact', () => {
  assert.deepEqual(deploy.on, {
    pull_request: { branches: ['main'] }, push: { branches: ['main'] }, workflow_dispatch: null,
  });
  assert.deepEqual(nightly.on, { schedule: [{ cron: '40 19 * * *' }], workflow_dispatch: null });
  assert.deepEqual(deploy.permissions, { contents: 'read' });
  assert.deepEqual(nightly.permissions, { actions: 'read', contents: 'read', issues: 'write' });
});

test('production preflight, backup, deployment and health remain inside locked job', () => {
  assert.deepEqual(lockIdentity(deploy.jobs.deploy.concurrency), lock);
  const names = deploy.jobs.deploy.steps.map((step) => step.name).filter(Boolean);
  for (const name of [
    'Production preflight', 'Back up and verify the current production release',
    'Deploy selected production branch', 'Verify production health',
  ]) assert.ok(names.includes(name), name);
  assert.equal(deploy.jobs.deploy.env.DEPLOY_BRANCH, 'main');
  assert.equal(deploy.jobs.deploy.env.DEPLOY_COMMIT, '${{ github.sha }}');
});

// The default single pending slot allows a newly queued nightly to replace a
// waiting deploy. Preserve pending work on both sides of the shared group.
test('shared production lock explicitly retains up to 100 pending jobs or workflows', () => {
  for (const policy of [deploy.jobs.deploy.concurrency, nightly.concurrency]) {
    assert.deepEqual(policy, { ...lock, queue: 'max' });
  }
});
