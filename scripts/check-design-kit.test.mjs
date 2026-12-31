import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  checkCssText,
  checkTsxText,
  lintDesignKit,
} from '../skills/nobu-design-kit/scripts/check-design-kit.mjs'

const repoRoot = resolve(import.meta.dirname, '..')
const cliScript = resolve(repoRoot, 'skills/nobu-design-kit/scripts/check-design-kit.mjs')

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
    .trailingInset {
      box-shadow: 0 -1px 0 var(--color-divider) inset;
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
  assert.equal(violations.filter(v => v.rule === 'no-inline-color-style').length, 2)
  assert.equal(violations.filter(v => v.rule === 'no-raw-html-injection').length, 1)
})

test('design-kit-ignore handles multiline comments, case insensitivity, and protects no-raw-html-injection', () => {
  const css = `
    .special {
      /*
       * design-kit-ignore NO-BORDER-RADIUS
       */
      border-radius: 4px;
      color: #123456;
    }
  `
  const cssViolations = checkCssText(css, 'src/Special.module.css')
  assert.deepEqual(cssViolations.map(v => v.rule), ['no-hardcoded-color'])

  const tsx = `
    export function Raw() {
      // design-kit-ignore no-raw-control
      const x = <input type="checkbox" />
      // design-kit-ignore no-raw-html-injection
      return <div dangerouslySetInnerHTML={{ __html: 'x' }}>{x}</div>
    }
  `
  const tsxViolations = checkTsxText(tsx, 'src/Raw.tsx')
  assert.deepEqual(tsxViolations.map(v => v.rule), ['no-raw-html-injection'])
  assert.deepEqual(checkTsxText(tsx, 'src/Raw.tsx', { allowUnsafeIgnore: true }), [])
})

test('parser resists JSX apostrophes, template literals, and string false positives', () => {
  const tsx = `
    export function Safe({ pct, url }: { pct: number; url: string }) {
      const link = \`https://example.com/\${url}\`;
      const doc = "Avoid <progress> and dangerouslySetInnerHTML in docs";
      return (
        <div>
          <p>Don't click here</p>
          {/* design-kit-ignore no-raw-control */}
          <input type="checkbox" />
          <div style={{ width: \`\${pct}%\`, borderRadius: 0 }}>{link}{doc}</div>
        </div>
      );
    }
  `
  assert.deepEqual(checkTsxText(tsx, 'src/Safe.tsx'), [])

  const bypassAttempt = `
    const pattern = \`/*\`;
    export function Evil({ html }: { html: string }) {
      return (
        <div>
          <input onChange={e => console.log(e)} type={'checkbox'} />
          <div style={{ ...{ a: 1 }, color: '#ff0000' }} dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      );
    }
  `
  const rules = checkTsxText(bypassAttempt, 'src/Evil.tsx').map(v => v.rule).sort()
  assert.deepEqual(rules, ['no-inline-color-style', 'no-raw-control', 'no-raw-html-injection'])
})

test('CSS edge cases: IDs/urls vs oklch, inset blur shadows, nested :disabled, and compound @media', () => {
  const validCss = `
    #feed {
      clip-path: url(#fade);
      filter: url(#cafe);
      background-image: url('data:image/svg+xml,<svg fill="#fff"/>');
    }
    #feed::after {
      content: "#123";
    }
  `
  assert.deepEqual(checkCssText(validCss, 'src/Ids.module.css'), [])

  const trickyBadCss = `
    .card {
      color: oklch(0.7 0.2 30);
      box-shadow: inset 0 0 24px 0 var(--color-primary);
    }
    .panel[data-disabled='true'] {
      & .inner {
        border: 1px dashed var(--color-divider);
      }
    }
    @media (min-width: 500px) and (max-width: 720px) {
      .card { padding: var(--space-4); }
    }
    @media (width <= 900px) {
      .card { padding: var(--space-2); }
    }
  `
  const rules = checkCssText(trickyBadCss, 'src/Bad.module.css').map(v => v.rule).sort()
  assert.deepEqual(rules, [
    'no-dashed-disabled',
    'no-glow-box-shadow',
    'no-hardcoded-color',
    'no-nonstandard-breakpoint',
    'no-nonstandard-breakpoint',
  ])
})

test('lintDesignKit checks consumer styles import, skips commented imports, and deduplicates targets', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dk-check-'))
  try {
    const srcDir = join(dir, 'src')
    await mkdir(srcDir, { recursive: true })
    await writeFile(join(dir, 'README.md'), '# Docs only\n')
    await writeFile(join(srcDir, 'App.tsx'), "// import 'design-kit/styles.css'\nexport function App() { return <main>ok</main> }\n")

    const readmeOnly = await lintDesignKit({ targets: ['README.md'], cwd: dir })
    assert.equal(readmeOnly.ok, true)

    const missing = await lintDesignKit({ targets: ['src', 'src/App.tsx'], cwd: dir })
    assert.equal(missing.ok, false)
    assert.deepEqual(missing.violations.map(v => v.rule), ['missing-design-kit-styles'])
    assert.equal(missing.filesChecked, 1)

    await writeFile(join(srcDir, 'main.tsx'), "import 'design-kit/styles.css'\nexport {}\n")
    const present = await lintDesignKit({ targets: ['src'], cwd: dir })
    assert.equal(present.ok, true)
    assert.equal(present.violations.length, 0)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('CLI subprocess E2E: compliant vs non-compliant consumer projects and symlinked bin invocation', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dk-e2e-'))
  try {
    const okDir = join(dir, 'ok-app')
    await mkdir(join(okDir, 'src'), { recursive: true })
    await writeFile(join(okDir, 'src/main.tsx'), "import 'design-kit/styles.css'\nimport { Button } from 'design-kit'\nexport const x = Button\n")
    await writeFile(join(okDir, 'src/App.module.css'), '.box {\n  color: var(--color-text);\n}\n')

    const okRun = spawnSync(process.execPath, [cliScript, 'src', '--json'], { cwd: okDir, encoding: 'utf8' })
    assert.equal(okRun.status, 0, okRun.stderr)
    const okJson = JSON.parse(okRun.stdout)
    assert.equal(okJson.ok, true)
    assert.equal(okJson.filesChecked, 2)

    const badDir = join(dir, 'bad-app')
    await mkdir(join(badDir, 'src'), { recursive: true })
    await mkdir(join(badDir, 'node_modules'), { recursive: true })
    await writeFile(join(badDir, 'src/App.tsx'), "export function App() { return <input type='checkbox' /> }\n")
    await writeFile(join(badDir, 'src/App.module.css'), '.bad {\n  border-radius: 6px;\n}\n')

    let invokedCli = cliScript
    try {
      await symlink(repoRoot, join(badDir, 'node_modules/design-kit'), 'junction')
      invokedCli = join(badDir, 'node_modules/design-kit/skills/nobu-design-kit/scripts/check-design-kit.mjs')
    } catch (error) {
      if (!(error && typeof error === 'object' && 'code' in error && error.code === 'EPERM')) {
        throw error
      }
    }

    const badRun = spawnSync(process.execPath, [invokedCli, 'src', '--json'], { cwd: badDir, encoding: 'utf8' })
    assert.equal(badRun.status, 1)
    const badJson = JSON.parse(badRun.stdout)
    assert.equal(badJson.ok, false)
    assert.deepEqual(
      badJson.violations.map(v => v.rule).sort(),
      ['missing-design-kit-styles', 'no-border-radius', 'no-raw-control'],
    )

    const helpRun = spawnSync(process.execPath, [cliScript, '--help'], { cwd: okDir, encoding: 'utf8' })
    assert.equal(helpRun.status, 0)
    assert.match(helpRun.stdout, /Usage: design-kit-check/)

    const missingTargetRun = spawnSync(process.execPath, [cliScript, 'nonexistent-dir', '--json'], { cwd: okDir, encoding: 'utf8' })
    assert.equal(missingTargetRun.status, 2)
    assert.equal(JSON.parse(missingTargetRun.stdout).ok, false)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('dist-lib bundle smoke test: exports 12 components, SSR markup classes match styles.css cascade', async () => {
  const distLibDir = resolve(repoRoot, 'dist-lib')
  assert.ok(existsSync(resolve(distLibDir, 'index.js')), 'Run npm run build:lib before test:guardrails')
  const lib = await import(pathToFileURL(resolve(distLibDir, 'index.js')).href)
  const expectedExports = [
    'Bracket', 'Button', 'Checkbox', 'ControlFrame', 'Field',
    'Panel', 'Progress', 'Radio', 'Select', 'Slider', 'Status', 'Switch',
  ]
  assert.deepEqual(Object.keys(lib).sort(), expectedExports.sort())
  for (const name of expectedExports) {
    assert.equal(typeof lib[name], 'function')
  }

  const stylesCss = await readFile(resolve(distLibDir, 'styles.css'), 'utf8')
  const tokensPos = stylesCss.indexOf('/* Design Kit Tokens */')
  const basePos = stylesCss.indexOf('/* Design Kit Base Styles */')
  const compPos = stylesCss.indexOf('/* Design Kit UI Components */')
  assert.ok(tokensPos >= 0 && basePos > tokensPos && compPos > basePos)

  const html = renderToStaticMarkup(
    createElement(
      lib.Panel,
      { header: 'Title' },
      createElement(lib.Button, { variant: 'primary' }, 'Save'),
      createElement(lib.Checkbox, { label: 'Enable', checked: true, onChange: () => {} }),
      createElement(lib.Select, {
        options: [{ value: 'a', label: 'Alpha' }],
        value: 'a',
        onChange: () => {},
      }),
    ),
  )
  const classes = [...html.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/))
  assert.ok(classes.length > 0)
  for (const cls of classes) {
    assert.ok(stylesCss.includes(`.${cls}`), `Missing class .${cls} in dist-lib/styles.css`)
  }
})

test('linear-time ReDoS guard: adversarial 16k CSS/TSX inputs complete in < 500ms', () => {
  const start = performance.now()
  checkCssText('@media '.repeat(16000), 'src/ReDoS.module.css')
  checkCssText('a'.repeat(40000), 'src/ReDoS2.module.css')
  checkCssText(`.x { box-shadow: inset 0 0 ${'1'.repeat(16000)}; }`, 'src/ReDoS3.module.css')
  checkTsxText('<input '.repeat(16000), 'src/ReDoS.tsx')
  checkTsxText('<input a=b '.repeat(16000), 'src/ReDoSUnclosed.tsx')
  checkTsxText('style={{'.repeat(16000), 'src/ReDoS2.tsx')
  const elapsed = performance.now() - start
  assert.ok(elapsed < 500, `Expected < 500ms, took ${String(Math.round(elapsed))}ms`)
})

test('counts JS/TS files in filesChecked without missing-design-kit-styles and caps violations at 1000', async () => {
  const dir = await mkdtemp(resolve(tmpdir(), 'design-kit-cap-'))
  try {
    await mkdir(resolve(dir, 'src'), { recursive: true })
    await writeFile(
      resolve(dir, 'src/only.ts'),
      "export const x = { dangerouslySetInnerHTML: { __html: 'a' } }\n",
      'utf8',
    )
    const jsOnlyResult = await lintDesignKit({ targets: ['src'], cwd: dir })
    assert.equal(jsOnlyResult.filesChecked, 1)
    assert.equal(jsOnlyResult.violations.some(v => v.rule === 'no-raw-html-injection'), true)
    assert.equal(jsOnlyResult.violations.some(v => v.rule === 'missing-design-kit-styles'), false)

    // > 1000 violations should cap early and set truncated: true
    const manyCss = Array.from({ length: 1010 }, (_, idx) => `.c${String(idx)} { border-radius: 4px; }`).join('\n')
    await writeFile(resolve(dir, 'src/many.module.css'), manyCss, 'utf8')
    const capped = await lintDesignKit({ targets: ['src'], cwd: dir, skipSetup: true })
    assert.equal(capped.ok, false)
    assert.equal(capped.violations.length, 1000)
    assert.equal(capped.truncated, true)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('detects quoted dangerouslySetInnerHTML in TSX and TS/JS factories, and ignores large non-code assets', async () => {
  const quotedTsx = checkTsxText(
    "export const Bad = () => <div {...{ 'dangerouslySetInnerHTML': { __html: 'x' } }} />",
    'src/Quoted.tsx',
  )
  assert.equal(quotedTsx.some(v => v.rule === 'no-raw-html-injection'), true)

  const dir = await mkdtemp(resolve(tmpdir(), 'design-kit-sec-'))
  try {
    await mkdir(resolve(dir, 'src'), { recursive: true })
    await mkdir(resolve(dir, 'node_modules/design-kit'), { recursive: true })
    await writeFile(resolve(dir, 'src/main.tsx'), "import 'design-kit/styles.css'\n", 'utf8')
    await writeFile(
      resolve(dir, 'src/factory.ts'),
      "import { createElement } from 'react'\nexport const el = createElement('div', { dangerouslySetInnerHTML: { __html: 'x' } })\n",
      'utf8',
    )
    // Large non-code asset (> 5 MiB) should be skipped without aborting lint
    await writeFile(resolve(dir, 'src/banner.png'), Buffer.alloc(6 * 1024 * 1024))
    await writeFile(
      resolve(dir, 'node_modules/design-kit/package.json'),
      JSON.stringify({ name: 'design-kit', version: '0.1.0' }),
      'utf8',
    )

    const result = await lintDesignKit({ targets: ['src'], cwd: dir })
    assert.equal(result.ok, false)
    assert.equal(result.violations.some(v => v.rule === 'no-raw-html-injection' && v.file.endsWith('factory.ts')), true)
    assert.equal(result.warnings.length, 1)
    assert.match(result.warnings[0], /npx --no-install design-kit-skill update/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('Design_Kit own src/ passes lintDesignKit in --self mode with zero violations', async () => {
  const result = await lintDesignKit({ targets: ['src'], cwd: repoRoot, self: true })
  assert.equal(result.ok, true, JSON.stringify(result.violations, null, 2))
})
