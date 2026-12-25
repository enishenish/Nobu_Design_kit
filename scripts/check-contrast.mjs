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

function readColorTokens(block) {
  return Object.fromEntries(
    [...block.matchAll(/--(color-[\w-]+):\s*(#[\da-f]{6}|var\(--color-[\w-]+\))/gi)]
      .map(match => [match[1], match[2]]),
  )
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

  return pairs
}

function evaluateStaticPairs(themes, pairs) {
  return Object.entries(themes).flatMap(([theme, colors]) =>
    pairs.map(pair => {
      const foregroundHex = colors[`color-${pair.foreground}`]
      const backgroundHex = colors[`color-${pair.background}`]
      if (!foregroundHex || !backgroundHex) {
        throw new Error(`Missing token: ${pair.foreground} / ${pair.background}`)
      }
      const ratio = contrast(foregroundHex, backgroundHex)
      return { theme, ...pair, foregroundHex, backgroundHex, ratio, pass: ratio >= pair.threshold }
    }),
  )
}

function evaluateButtonState(theme, colors, button, state, opacities) {
  const opacityKey = `${button.opacityPrefix}${state === 'normal' ? '' : `-${state}`}-opacity`
  const alpha = opacities[opacityKey]
  if (!Number.isFinite(alpha) || alpha < 0 || alpha > 1) {
    throw new Error(`Invalid opacity: ${opacityKey}`)
  }

  const tintHex = colors[`color-${button.tint}`]
  const checks = [{ foreground: button.text, threshold: 4.5, purpose: 'label' }]
  if (button.border) {
    checks.push({ foreground: button.border, threshold: 3, purpose: 'inner boundary' })
  }

  const results = []
  for (const background of SURFACES) {
    const composite = compositeRgb(tintHex, colors[`color-${background}`], alpha)
    const backgroundHex = toHex(composite)
    for (const check of checks) {
      const foregroundHex = colors[`color-${check.foreground}`]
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
  for (const [theme, colors] of Object.entries(themes)) {
    const base = toRgb(colors['color-surface'])
    for (const state of ['normal', 'hover', 'pressed']) {
      const stateOpacity = opacities[`button-tint${state === 'normal' ? '' : `-${state}`}-opacity`]
      const quietSurface = mixRgb(toRgb(colors['color-secondary-surface']), base, state === 'normal' ? 0 : stateOpacity)
      const badgeSurface = mixRgb(toRgb(colors['color-unread-surface']), quietSurface, opacities['button-tint-hover-opacity'])
      const selectedSurface = mixRgb(toRgb(colors['color-primary-surface']), base, stateOpacity)
      for (const [foreground, composite, usage, background] of [
        ['unread-text', badgeSurface, `Unread badge on ${state} channel`, `surface + secondary ${state} + unread tint`],
        ['text-muted', selectedSurface, `Selected channel supporting text ${state}`, `surface + primary ${state}`],
      ]) {
        const foregroundHex = colors[`color-${foreground}`]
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

function formatContrastReport(results) {
  const rows = results.map(
    r => `| ${r.theme} | --color-${r.foreground} ${r.foregroundHex} | --color-${r.background} ${r.backgroundHex} | ${r.usage} | ${r.ratio.toFixed(4)} | ${r.threshold}:1 | ${r.pass ? 'PASS' : 'FAIL'} |`,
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
const darkTokens = readColorTokens(css.match(/:root\s*\{([^}]+)\}/)[1])
const lightTokens = readColorTokens(css.match(/:root\[data-theme='light'\]\s*\{([^}]+)\}/)[1])
const themes = {
  dark: resolveColors(darkTokens),
  light: resolveColors({ ...darkTokens, ...lightTokens }),
}
const opacities = readOpacities(css)

const results = [
  ...evaluateStaticPairs(themes, buildStaticPairs()),
  ...evaluateButtonPairs(themes, opacities),
  ...evaluateChannelPairs(themes, opacities),
]

const failed = results.filter(result => !result.pass)
console.log(`Contrast: ${results.length - failed.length}/${results.length} pairs pass. Source: src/styles/tokens.css`)
if (failed.length) console.table(failed)
if (options.report) {
  await writeFile(options.report, formatContrastReport(results), { flag: 'wx' })
}
if (failed.length) process.exitCode = 1
