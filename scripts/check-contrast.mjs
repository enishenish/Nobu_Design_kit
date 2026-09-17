import { readFile, writeFile } from 'node:fs/promises'

const css = await readFile(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
const readColors = block => Object.fromEntries([...block.matchAll(/--(color-[\w-]+):\s*(#[\da-f]{6})/gi)].map(match => [match[1], match[2]]))
const dark = readColors(css.match(/:root\s*\{([^}]+)\}/)[1])
const light = { ...dark, ...readColors(css.match(/:root\[data-theme='light'\]\s*\{([^}]+)\}/)[1]) }
const luminance = hex => {
  const rgb = [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16) / 255)
  const linear = rgb.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  return linear.reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0)
}
const pairs = []
const add = (foreground, backgrounds, threshold, usage) => backgrounds.forEach(background => pairs.push({ foreground, background, threshold, usage }))
add('text', ['bg', 'surface', 'surface-raised', 'hover-neutral', 'pressed-neutral'], 4.5, 'Body / secondary button')
add('text-muted', ['bg', 'surface', 'surface-raised'], 4.5, 'Supporting text / disabled label')
for (const foreground of ['primary', 'success', 'warning', 'danger', 'info']) add(foreground, ['bg', 'surface'], 4.5, 'Label / status')
add('on-primary', ['primary-surface', 'primary-surface-hover', 'primary-surface-pressed'], 4.5, 'Primary button label')
add('danger', ['danger-surface-hover', 'danger-surface-pressed'], 4.5, 'Danger button label')
for (const foreground of ['control-border', 'primary', 'danger', 'focus']) add(foreground, ['bg', 'surface', 'surface-raised'], 3, 'Control boundary / focus against surrounding surface')
const results = Object.entries({ dark, light }).flatMap(([theme, colors]) => pairs.map(pair => {
  const foregroundHex = colors[`color-${pair.foreground}`]
  const backgroundHex = colors[`color-${pair.background}`]
  if (!foregroundHex || !backgroundHex) throw new Error(`Missing token: ${pair.foreground} / ${pair.background}`)
  const values = [luminance(foregroundHex), luminance(backgroundHex)].sort((a, b) => a - b)
  const ratio = (values[1] + 0.05) / (values[0] + 0.05)
  return { theme, ...pair, foregroundHex, backgroundHex, ratio, pass: ratio >= pair.threshold }
}))
const failed = results.filter(result => !result.pass)
console.log(`Contrast: ${results.length - failed.length}/${results.length} pairs pass. Source: src/styles/tokens.css`)
if (failed.length) console.table(failed)
if (process.argv.includes('--report')) {
  const rows = results.map(r => `| ${r.theme} | --color-${r.foreground} ${r.foregroundHex} | --color-${r.background} ${r.backgroundHex} | ${r.usage} | ${r.ratio.toFixed(4)} | ${r.threshold}:1 | ${r.pass ? 'PASS' : 'FAIL'} |`)
  const report = [
    '# P1 contrast results', '',
    'Source: `src/styles/tokens.css`. Reproduce: `npm run check:contrast -- --report`.', '',
    'Opaque sRGB, WCAG relative luminance, thresholds applied before rounding. This covers the listed P1 color pairs, not full WCAG conformance. Disabled boundaries and decorative dividers are excluded. Forced colors and focus geometry require browser inspection.', '',
    '[Calculation reference](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)', '',
    '| Theme | Foreground | Background | Usage | Ratio | Minimum | Result |',
    '|---|---|---|---|---|---|---|', ...rows, '',
  ].join('\n')
  await writeFile(new URL('../handoff/contrast-p1-2026-09-17.md', import.meta.url), report)
}
if (failed.length) process.exitCode = 1
