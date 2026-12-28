import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  checkCssText,
  checkTsxText,
  lintDesignKit,
} from '../skills/nobu-design-kit/scripts/check-design-kit.mjs'

test('checkCssText detects design guardrail violations and ignores valid tokenized CSS', () => {
  const badCss = `
    .card {
      border-radius: 8px;
      color: #ff8800;
      font: 600 14px sans-serif;
      font-weight: 800;
      box-shadow: 0 4px 12px var(--color-divider);
    }
    .btn:disabled {
      border: 1px dashed var(--color-divider);
    }
    @media (max-width: 900px) {
      .card { padding: var(--space-4); }
    }
  `
  const rules = checkCssText(badCss, 'src/Card.module.css').map(v => v.rule)
  assert.deepEqual(rules.sort(), [
    'no-border-radius',
    'no-dashed-disabled',
    'no-font-shorthand',
    'no-glow-box-shadow',
    'no-hardcoded-color',
    'no-nonstandard-breakpoint',
    'no-nonstandard-weight',
  ].sort())

  const goodCss = `
    .card {
      border-radius: 0;
      color: var(--color-text);
      background: color-mix(in srgb, var(--color-primary-surface) 14%, var(--color-surface));
      font-size: var(--text-small);
      font-weight: 600;
      line-height: var(--line-small);
    }
    .stickyHeader {
      box-shadow: inset 0 calc(-1 * var(--border-width)) 0 var(--color-divider);
    }
    @media (max-width: 720px) {
      .card { padding: var(--space-3); }
    }
    @container controls (max-width: 660px) {
      .card { gap: var(--space-2); }
    }
  `
  assert.deepEqual(checkCssText(goodCss, 'src/Card.module.css'), [])
})

test('checkTsxText detects raw controls, inline colors/radius, and dangerouslySetInnerHTML', () => {
  const badTsx = `
    export function Form() {
      return (
        <div style={{ color: '#ff0000', borderRadius: 6 }} dangerouslySetInnerHTML={{ __html: 'x' }}>
          <input type="checkbox" />
          <input type="radio" />
          <input type="range" />
          <progress value={50} max={100} />
        </div>
      )
    }
  `
  const violations = checkTsxText(badTsx, 'src/Form.tsx')
  assert.equal(violations.filter(v => v.rule === 'no-raw-control').length, 4)
  assert.equal(violations.filter(v => v.rule === 'no-inline-color-style').length, 1)
  assert.equal(violations.filter(v => v.rule === 'no-raw-html-injection').length, 1)
})

test('design-kit-ignore suppresses only the named rule on the same or next line', () => {
  const css = `
    .special {
      /* design-kit-ignore no-border-radius */
      border-radius: 4px;
      color: #123456;
    }
  `
  const violations = checkCssText(css, 'src/Special.module.css')
  assert.equal(violations.length, 1)
  assert.equal(violations[0].rule, 'no-hardcoded-color')

  const tsx = `
    export function Raw() {
      // design-kit-ignore no-raw-control
      return <input type="checkbox" />
    }
  `
  assert.deepEqual(checkTsxText(tsx, 'src/Raw.tsx'), [])
})

test('lintDesignKit checks consumer styles import and passes when present', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dk-check-'))
  try {
    const srcDir = join(dir, 'src')
    await mkdir(srcDir, { recursive: true })
    await writeFile(join(srcDir, 'App.tsx'), 'export function App() { return <main>ok</main> }\n')

    const missing = await lintDesignKit({ targets: ['src'], cwd: dir })
    assert.equal(missing.ok, false)
    assert.deepEqual(missing.violations.map(v => v.rule), ['missing-design-kit-styles'])

    await writeFile(
      join(srcDir, 'main.tsx'),
      "import 'design-kit/styles.css'\nexport {}\n",
    )
    const present = await lintDesignKit({ targets: ['src'], cwd: dir })
    assert.equal(present.ok, true)
    assert.equal(present.violations.length, 0)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('Design_Kit own src/ passes lintDesignKit in --self mode with zero violations', async () => {
  const repoRoot = resolve(import.meta.dirname, '..')
  const result = await lintDesignKit({ targets: ['src'], cwd: repoRoot, self: true })
  assert.equal(result.ok, true, JSON.stringify(result.violations, null, 2))
})
