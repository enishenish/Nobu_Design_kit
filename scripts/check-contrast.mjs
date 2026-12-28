import { readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'

const SURFACES = ['bg', 'surface', 'surface-raised']
const LUMA_WEIGHTS = [0.2126, 0.7152, 0.0722]

const BUTTON_SPECS = [
  { name: 'primary', text: 'button-primary-text', border: 'primary-border', tint: 'primary-surface', opacityPrefix: 'button-tint' },
  { name: 'secondary', text: 'button-secondary-text', border: 'secondary-border', tint: 'secondary-surface', opacityPrefix: 'button-tint' },
  { name: 'danger', text: 'danger', border: 'danger', tint: 'danger', opacityPrefix: 'button-danger-tint' },
  { name: 'disabled', text: 'text-muted', tint: 'control-border', opacityPrefix: 'button-tint-disabled' },
]

function readTokenEntries(block, pattern) {
  return Object.fromEntries(
    [...block.matchAll(pattern)].map(match => [match[1], match[2]]),
  )
}

function readColorTokens(block) {
  return readTokenEntries(block, /--(color-[\w-]+):\s*(#[\da-f]{6}|var\(--color-[\w-]+\))/gi)
}

function readChartSeriesTokens(block) {
  return readTokenEntries(block, /--(chart-series-\d+):\s*(#[\da-f]{6})/gi)
}

function extractThemeBlock(css, selector) {
  let index = 0
  while (index < css.length) {
    const pos = css.indexOf(selector, index)
    if (pos === -1) break
    let cursor = pos + selector.length
    while (cursor < css.length && /\s/.test(css[cursor])) cursor += 1
    if (css[cursor] === '{') {
      const start = cursor + 1
      let depth = 1
      cursor += 1
      while (cursor < css.length && depth > 0) {
        if (css[cursor] === '{') depth += 1
        else if (css[cursor] === '}') depth -= 1
        cursor += 1
      }
      if (depth === 0) {
        return css.slice(start, cursor - 1)
      }
    }
    index = pos + selector.length
  }
  throw new Error(`Missing CSS theme block for selector: ${selector}`)
}

function readRgbaToken(block, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = block.match(new RegExp(`--${escaped}:\\s*rgba\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*([\\d.]+)\\s*\\)`, 'i'))
  if (!match) {
    throw new Error(`Missing rgba token: --${name}`)
  }
  const channels = [Number(match[1]), Number(match[2]), Number(match[3])]
  const alpha = Number(match[4])
  if (channels.some(c => !Number.isInteger(c) || c < 0 || c > 255)) {
    throw new Error(`Invalid RGB channel in --${name}`)
  }
  if (!Number.isFinite(alpha) || alpha < 0 || alpha > 1) {
    throw new Error(`Invalid alpha in --${name}: ${match[4]}`)
  }
  return { tintRgb: channels, alpha }
}

function resolveColors(tokens) {
  const resolve = (name, visited = new Set()) => {
    if (visited.has(name)) throw new Error(`Circular color token: ${name}`)
    visited.add(name)
    const value = tokens[name]
    if (!value) throw new Error(`Missing color token: ${name}`)
    const alias = value.match(/^var\(--([\w-]+)\)$/)
    return alias ? resolve(alias[1], visited) : value
  }
  return Object.fromEntries(Object.keys(tokens).map(name => [name, resolve(name)]))
}

function readOpacities(css) {
  return Object.fromEntries(
    [...css.matchAll(/--(button-[\w-]*opacity):\s*([\d.]+)\s*;/g)]
      .map(match => [match[1], Number(match[2])]),
  )
}

function toRgb(hex) {
  return [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16))
}

function toHex(rgb) {
  return `#${rgb.map(value => Math.round(value).toString(16).padStart(2, '0')).join('')}`
}

function mixRgb(tintRgb, baseRgb, alpha) {
  return tintRgb.map((channel, index) => channel * alpha + baseRgb[index] * (1 - alpha))
}

function compositeRgb(tintHex, baseHex, alpha) {
  return mixRgb(toRgb(tintHex), toRgb(baseHex), alpha)
}

function luminance(color) {
  const rgb = (Array.isArray(color) ? color : toRgb(color)).map(value => value / 255)
  const linear = rgb.map(value => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return linear.reduce((sum, value, index) => sum + value * LUMA_WEIGHTS[index], 0)
}

function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => a - b)
  return (values[1] + 0.05) / (values[0] + 0.05)
}

function buildStaticPairs() {
  const pairs = []
  const add = (foreground, backgrounds, threshold, usage) => {
    for (const background of backgrounds) {
      pairs.push({ foreground, background, threshold, usage })
    }
  }

  add('text', SURFACES, 4.5, 'Body')
  add('text-muted', SURFACES, 4.5, 'Supporting text / disabled label')
  for (const foreground of ['primary', 'danger']) {
    add(foreground, SURFACES, 4.5, 'Role label')
  }
  for (const foreground of ['success', 'warning', 'info']) {
    add(foreground, ['bg', 'surface'], 4.5, 'Label / status')
  }
  add('on-primary', ['primary-surface'], 4.5, 'Selected text')
  for (const foreground of ['control-border', 'primary-border', 'secondary-border', 'danger', 'focus']) {
    add(foreground, SURFACES, 3, 'Control boundary / focus against surrounding surface')
  }
  for (const foreground of ['text', 'text-muted']) {
    add(foreground, ['field-disabled-surface'], 4.5, 'Disabled field badge / value')
  }
  add('control-border', ['field-disabled-surface'], 3, 'Disabled field solid boundary (project readability target)')
  add('control-bracket-subtle', SURFACES, 3, 'Bracket switch active edge')
  add('control-thumb-off', SURFACES, 3, 'Switch off-state indicator')
  add('control-mark', SURFACES, 4.5, 'Bracket checkbox mark')

  return pairs
}

function requireColor(colors, key) {
  const hex = colors[`color-${key}`]
  if (!hex) throw new Error(`Missing color token: color-${key}`)
  return hex
}

function getOpacity(opacities, key) {
  const alpha = opacities[key]
  if (!Number.isFinite(alpha) || alpha < 0 || alpha > 1) {
    throw new Error(`Invalid opacity: ${key}`)
  }
  return alpha
}

function evaluateStaticPairs(themes, pairs) {
  return Object.entries(themes).flatMap(([theme, colors]) =>
    pairs.map(pair => {
      const foregroundHex = requireColor(colors, pair.foreground)
      const backgroundHex = requireColor(colors, pair.background)
      const ratio = contrast(foregroundHex, backgroundHex)
      return { theme, ...pair, foregroundHex, backgroundHex, ratio, pass: ratio >= pair.threshold }
    }),
  )
}

function evaluateButtonState(theme, colors, button, state, opacities) {
  const opacityKey = `${button.opacityPrefix}${state === 'normal' ? '' : `-${state}`}-opacity`
  const alpha = getOpacity(opacities, opacityKey)

  const tintHex = requireColor(colors, button.tint)
  const checks = [{ foreground: button.text, threshold: 4.5, purpose: 'label' }]
  if (button.border) {
    checks.push({ foreground: button.border, threshold: 3, purpose: 'inner boundary' })
  }

  const results = []
  for (const background of SURFACES) {
    const composite = compositeRgb(tintHex, requireColor(colors, background), alpha)
    const backgroundHex = toHex(composite)
    for (const check of checks) {
      const foregroundHex = requireColor(colors, check.foreground)
      const ratio = contrast(foregroundHex, composite)
      results.push({
        theme,
        ...check,
        foregroundHex,
        background: `${background} + ${button.tint} × ${alpha}`,
        backgroundHex,
        usage: `${button.name} ${state} ${check.purpose}`,
        ratio,
        pass: ratio >= check.threshold,
      })
    }
  }
  return results
}

function evaluateButtonPairs(themes, opacities) {
  const results = []
  for (const [theme, colors] of Object.entries(themes)) {
    for (const button of BUTTON_SPECS) {
      const states = button.name === 'disabled' ? ['normal'] : ['normal', 'hover', 'pressed']
      for (const state of states) {
        results.push(...evaluateButtonState(theme, colors, button, state, opacities))
      }
    }
  }
  return results
}

function evaluateChannelPairs(themes, opacities) {
  const results = []
  const unreadOpacity = getOpacity(opacities, 'button-tint-hover-opacity')
  for (const [theme, colors] of Object.entries(themes)) {
    const base = toRgb(requireColor(colors, 'surface'))
    for (const state of ['normal', 'hover', 'pressed']) {
      const stateOpacity = getOpacity(opacities, `button-tint${state === 'normal' ? '' : `-${state}`}-opacity`)
      const quietSurface = state === 'normal'
        ? base
        : mixRgb(toRgb(requireColor(colors, 'secondary-surface')), base, stateOpacity)
      const badgeSurface = mixRgb(toRgb(requireColor(colors, 'unread-surface')), quietSurface, unreadOpacity)
      const selectedSurface = mixRgb(toRgb(requireColor(colors, 'primary-surface')), base, stateOpacity)
      for (const [foreground, composite, usage, background] of [
        ['unread-text', badgeSurface, `Unread badge on ${state} channel`, `surface + secondary ${state} + unread tint`],
        ['text-muted', selectedSurface, `Selected channel supporting text ${state}`, `surface + primary ${state}`],
      ]) {
        const foregroundHex = requireColor(colors, foreground)
        const ratio = contrast(foregroundHex, composite)
        results.push({
          theme,
          foreground,
          foregroundHex,
          background,
          backgroundHex: toHex(composite),
          usage,
          ratio,
          threshold: 4.5,
          pass: ratio >= 4.5,
        })
      }
    }
  }
  return results
}

function evaluateChartSeriesPairs(themes, chartThemes) {
  const results = []
  for (const [theme, chartColors] of Object.entries(chartThemes)) {
    const colors = themes[theme]
    for (const [tokenName, foregroundHex] of Object.entries(chartColors)) {
      for (const background of SURFACES) {
        const backgroundHex = requireColor(colors, background)
        const ratio = contrast(foregroundHex, backgroundHex)
        results.push({
          theme,
          foreground: tokenName,
          tokenPrefix: '--',
          foregroundHex,
          background,
          backgroundHex,
          usage: 'Chart series line / marker / label',
          ratio,
          threshold: 4.5,
          pass: ratio >= 4.5,
        })
      }
    }
  }
  return results
}

function evaluateControlWashPairs(themes, washTokens) {
  const results = []
  for (const [theme, colors] of Object.entries(themes)) {
    const { tintRgb, alpha } = washTokens[theme]
    const foregroundHex = requireColor(colors, 'control-mark')
    for (const background of ['surface', 'surface-raised']) {
      const composite = mixRgb(tintRgb, toRgb(requireColor(colors, background)), alpha)
      const ratio = contrast(foregroundHex, composite)
      results.push({
        theme,
        foreground: 'control-mark',
        foregroundHex,
        background: `${background} + wash × ${alpha}`,
        backgroundHex: toHex(composite),
        usage: 'Bracket checkbox mark on wash',
        ratio,
        threshold: 4.5,
        pass: ratio >= 4.5,
      })
    }
  }
  return results
}

function formatContrastReport(results) {
  const rows = results.map(
    r => `| ${r.theme} | ${r.tokenPrefix ?? '--color-'}${r.foreground} ${r.foregroundHex} | --color-${r.background} ${r.backgroundHex} | ${r.usage} | ${r.ratio.toFixed(4)} | ${r.threshold}:1 | ${r.pass ? 'PASS' : 'FAIL'} |`,
  )
  return [
    '# UI color contrast results',
    '',
    'Source: `src/styles/tokens.css`. Reproduce: `npm run check:contrast`. To save a new report, use `npm run check:contrast -- --report <new-file.md>`; existing files are not overwritten.',
    '',
    'sRGB alpha compositing: tint × opacity + underlying surface × (1 − opacity). Contrast uses unrounded composite channels; displayed composite HEX is rounded. Thresholds are applied before rounding. Hover and keyboard focus use the same tint. This covers the listed UI color pairs, not full WCAG conformance. Unread badges include the underlying quiet channel hover/pressed tint. Disabled button boundaries, decorative chevrons and dividers are excluded; disabled field checks are project readability targets. Forced colors and focus geometry require browser inspection.',
    '',
    '[Calculation reference](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)',
    '',
    '| Theme | Foreground | Background | Usage | Ratio | Minimum | Result |',
    '|---|---|---|---|---|---|---|',
    ...rows,
    '',
  ].join('\n')
}

const { values: options } = parseArgs({ options: { report: { type: 'string' } } })
const css = await readFile(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
const darkBlock = extractThemeBlock(css, ':root')
const lightBlock = extractThemeBlock(css, ":root[data-theme='light']")
const darkTokens = readColorTokens(darkBlock)
const lightTokens = readColorTokens(lightBlock)
const themes = {
  dark: resolveColors(darkTokens),
  light: resolveColors({ ...darkTokens, ...lightTokens }),
}
const chartThemes = {
  dark: readChartSeriesTokens(darkBlock),
  light: readChartSeriesTokens(lightBlock),
}
const washTokens = {
  dark: readRgbaToken(darkBlock, 'control-wash'),
  light: readRgbaToken(lightBlock, 'control-wash'),
}
const opacities = readOpacities(css)

const results = [
  ...evaluateStaticPairs(themes, buildStaticPairs()),
  ...evaluateButtonPairs(themes, opacities),
  ...evaluateChannelPairs(themes, opacities),
  ...evaluateChartSeriesPairs(themes, chartThemes),
  ...evaluateControlWashPairs(themes, washTokens),
]

const failed = results.filter(result => !result.pass)
console.log(`Contrast: ${results.length - failed.length}/${results.length} pairs pass. Source: src/styles/tokens.css`)
if (failed.length) console.table(failed)
if (options.report) {
  await writeFile(options.report, formatContrastReport(results), { flag: 'wx' })
}
if (failed.length) process.exitCode = 1
