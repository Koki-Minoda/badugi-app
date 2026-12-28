import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import test from 'node:test'

const require = createRequire(import.meta.url)

test('HTML parsing tolerates consecutive low surrogates in documents and fragments', async () => {
  const { parse, parseFragment, serialize } = await import('parse5')
  const html = '<p>before\uDC00\uDC00after</p>'
  for (const parseHtml of [parse, parseFragment]) {
    const serialized = serialize(parseHtml(html))
    assert.ok(serialized.includes('before'))
    assert.ok(serialized.includes('after'))
  }
})

test('the supported Node runtime keeps jsdom CommonJS parsing compatible with parse5', () => {
  const { JSDOM } = require('jsdom')
  const dom = new JSDOM('<main><p>before\uDC00\uDC00after</p><template><b>nested</b></template></main>')
  try {
    assert.ok(dom.window.document.querySelector('p').textContent.startsWith('before'))
    assert.ok(dom.window.document.querySelector('p').textContent.endsWith('after'))
    const template = dom.window.document.querySelector('template')
    assert.equal(template.content.querySelector('b').textContent, 'nested')
    template.innerHTML = '<i>fragment</i>'
    assert.equal(template.content.querySelector('i').textContent, 'fragment')
    assert.match(dom.serialize(), /<main>/)
  } finally {
    dom.window.close()
  }
})

test('selector parsing completes all four upstream quadratic regression cases within a bounded process', () => {
  // GHSA-67xj-gfww-g738 exercises four independent paths; the existing flat
  // selector regression covers an older advisory. Bound synchronous work in
  // a child so an upstream regression cannot block the whole test runner.
  execFileSync(process.execPath, ['--input-type=commonjs', '-e', `
    const parser = require(${JSON.stringify(require.resolve('postcss-selector-parser'))});
    for (const selector of [
      '1'.repeat(40000) + '.a'.repeat(40000),
      '/**/ '.repeat(40000),
      '.a' + '( )'.repeat(16000),
      '\\\\'.repeat(16000) + '|a',
    ]) parser().astSync(selector);
  `], { timeout: 10000, stdio: 'pipe' })
})
