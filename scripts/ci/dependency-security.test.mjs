import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import test from 'node:test'

const require = createRequire(import.meta.url)
const protobuf = require('protobufjs')
const { minimatch } = require('minimatch')

// GHSA-85hq-9rm8-3w8q: a nested scalar must not consume its parent's bytes.
test('protobuf decoding rejects a scalar crossing its nested message boundary', () => {
  const type = protobuf.parse(`
    syntax = "proto3";
    message Inner { int32 value = 1; }
    message Outer { Inner inner = 1; int32 after = 2; }
  `).root.lookupType('Outer')
  assert.equal(type.decode([0x0a, 0x02, 0x08, 0x07, 0x10, 0x64]).after, 100)
  assert.throws(() => type.decode([0x0a, 0x02, 0x08, 0x80, 0x10, 0x18, 0x07]), RangeError)
})

// GHSA-vr58-973w-rrxh: reject recursive Any conversion before stack exhaustion.
test('protobuf Any conversion enforces the configured recursion limit', () => {
  const any = protobuf.Root.fromJSON(protobuf.common['google/protobuf/any.proto'])
    .lookupType('google.protobuf.Any')
  const previousLimit = protobuf.util.recursionLimit
  protobuf.util.recursionLimit = 3
  try {
    assert.equal(any.fromObject({ type_url: 'example.test/Value', value: [] }).type_url,
      'example.test/Value')
    assert.throws(() => any.fromObject({ '@type': 'type.googleapis.com/google.protobuf.Any' }),
      /max depth exceeded/)
  } finally {
    protobuf.util.recursionLimit = previousLimit
  }
})

// GHSA-3924-r96c-gp9w: untrusted options must not affect later default matches.
test('minimatch keeps prototype options out of the shared default matcher cache', () => {
  const pattern = 'mgx-dependency-cache-*.onnx'
  const file = 'MGX-DEPENDENCY-CACHE-MODEL.ONNX'
  const options = JSON.parse('{"__proto__":{"nocase":true}}')
  minimatch(file, pattern, options)
  assert.equal(minimatch(file, pattern), false)
  assert.equal(minimatch(file, pattern, { nocase: true }), true)
})

// GHSA-rfgr-cjwv-66j6: bound synchronous work without a fragile timing ratio.
test('semver handles long range prefixes without blocking and preserves range meaning', () => {
  execFileSync(process.execPath, ['--input-type=commonjs', '-e', `
    const assert = require('node:assert/strict');
    const semver = require(${JSON.stringify(require.resolve('semver'))});
    const prefix = 'v'.repeat(256000);
    assert.equal(new semver.Range('>= ' + prefix + '1').range, '>=1.0.0');
    assert.throws(() => new semver.Range(prefix), TypeError);
    assert.equal(semver.satisfies('1.5.0', '>= 1.2.3 < 2.0.0'), true);
    assert.equal(semver.satisfies('2.0.0', '>= 1.2.3 < 2.0.0'), false);
  `], { timeout: 5000, stdio: 'pipe' })
})

// Preserve the ordinary brace/glob behavior used by the repository's ESLint files filter.
test('minimatch preserves ordinary JavaScript and JSX file glob compatibility', () => {
  const pattern = '**/*.{js,jsx}'
  assert.equal(minimatch('src/games/testing/scenario/runProgressScenario.js', pattern), true)
  assert.equal(minimatch('src/ui/App.jsx', pattern), true)
  assert.equal(minimatch('src/rl/training/badugi_mtt_policy_contract.py', pattern), false)
  assert.equal(minimatch('src/ui/.hidden.jsx', pattern), false)
})
