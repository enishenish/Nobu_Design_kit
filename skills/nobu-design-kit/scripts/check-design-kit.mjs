#!/usr/bin/env node
import { readdir, readFile, stat } from 'node:fs/promises'
import { basename, extname, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'

const ALLOWED_WEIGHTS = new Set([400, 500, 600, 700])
const ALLOWED_BREAKPOINTS = new Set([1080, 720, 360])
const IGNORE_DIRS = new Set(['node_modules', 'dist', 'dist-lib', '.git', '.work'])
const CSS_EXTENSIONS = new Set(['.css'])
const JSX_EXTENSIONS = new Set(['.tsx', '.jsx'])
const IMPORT_CHECK_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.css'])

function extractSuppressions(commentText, lineNumber, suppressions) {
  for (const match of commentText.matchAll(/design-kit-ignore\s+([a-z0-9-]+)/gi)) {
    const ruleId = match[1]
    for (const targetLine of [lineNumber, lineNumber + 1]) {
      let set = suppressions.get(targetLine)
      if (!set) {
        set = new Set()
        suppressions.set(targetLine, set)
      }
      set.add(ruleId)
    }
  }
}

function stripCommentsPreservingLines(source, allowLineComments) {
  const suppressions = new Map()
  let out = ''
  let line = 1
  let i = 0
  let quote = null

  while (i < source.length) {
    const ch = source[i]
    const next = source[i + 1]

    if (quote) {
      out += ch
      if (ch === '\\' && i + 1 < source.length) {
        out += next
        if (next === '\n') line += 1
        i += 2
        continue
      }
      if (ch === quote) quote = null
      if (ch === '\n') line += 1
      i += 1
      continue
    }

    if (ch === '"' || ch === "'") {
      quote = ch
      out += ch
      i += 1
      continue
    }

    if (ch === '/' && next === '*') {
      const startLine = line
      let comment = ''
      i += 2
      out += '  '
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
        const c = source[i]
        comment += c
        if (c === '\n') {
          line += 1
          out += '\n'
        } else {
          out += ' '
        }
        i += 1
      }
      if (i < source.length) {
        out += '  '
        i += 2
      }
      extractSuppressions(comment, startLine, suppressions)
      continue
    }

    if (allowLineComments && ch === '/' && next === '/') {
      const startLine = line
      let comment = ''
      i += 2
      out += '  '
      while (i < source.length && source[i] !== '\n') {
        comment += source[i]
        out += ' '
        i += 1
      }
      extractSuppressions(comment, startLine, suppressions)
      continue
    }

    out += ch
    if (ch === '\n') line += 1
    i += 1
  }

  return { cleaned: out, suppressions }
}

function lineAt(text, index) {
  let line = 1
  for (let i = 0; i < index; i += 1) {
    if (text[i] === '\n') line += 1
  }
  return line
}

function isSuppressed(suppressions, line, ruleId) {
  const set = suppressions.get(line)
  return Boolean(set && set.has(ruleId))
}

function addViolation(violations, suppressions, file, line, rule, message) {
  if (isSuppressed(suppressions, line, rule)) {
    return
  }
  violations.push({ file, line, rule, message })
}

export function checkCssText(source, filePath, options = {}) {
  const { self = false } = options
  const violations = []
  const isTokensFile = basename(filePath) === 'tokens.css'
  const normalizedPath = filePath.replaceAll('\\', '/')
  const isUiPrimitive = self && (normalizedPath.startsWith('src/ui/') || normalizedPath.includes('/src/ui/'))
  const { cleaned, suppressions } = stripCommentsPreservingLines(source, false)

  for (const match of cleaned.matchAll(/border-radius\s*:\s*([^;}\n]+)/gi)) {
    const rawValue = match[1].trim()
    const normalized = rawValue.replace(/\s+/g, ' ').toLowerCase()
    if (!['0', '0px', 'inherit', 'initial'].includes(normalized)) {
      const line = lineAt(cleaned, match.index)
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-border-radius',
        `Avoid rounded border-radius (${rawValue}); use 45-degree chamfered corners (--cut-panel, --cut-control-start/end, --cut-field) or 0.`,
      )
    }
  }

  if (!isTokensFile) {
    for (const match of cleaned.matchAll(/(#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgba?|hsla?)\s*\()/gi)) {
      const line = lineAt(cleaned, match.index)
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-hardcoded-color',
        `Avoid hardcoded color "${match[1]}"; use var(--color-*) or color-mix() with Design Kit tokens.`,
      )
    }
  }

  for (const match of cleaned.matchAll(/(^|[;{\s])font\s*:\s*([^;}\n]+)/gi)) {
    const line = lineAt(cleaned, match.index + match[1].length)
    addViolation(
      violations,
      suppressions,
      filePath,
      line,
      'no-font-shorthand',
      'Avoid "font:" shorthand which resets line-height; set font-family, font-size, font-weight, and line-height explicitly.',
    )
  }

  for (const match of cleaned.matchAll(/font-weight\s*:\s*(\d+)/gi)) {
    const weight = Number(match[1])
    if (!ALLOWED_WEIGHTS.has(weight)) {
      const line = lineAt(cleaned, match.index)
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-nonstandard-weight',
        `Non-standard font-weight ${String(weight)}; use 400, 500, 600, or 700.`,
      )
    }
  }

  for (const match of cleaned.matchAll(/@media[^{]*\((?:max|min)-width\s*:\s*(\d+)px\)/gi)) {
    const width = Number(match[1])
    if (!ALLOWED_BREAKPOINTS.has(width)) {
      const line = lineAt(cleaned, match.index)
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-nonstandard-breakpoint',
        `Non-standard media breakpoint ${String(width)}px; use 1080px, 720px, or narrow exception 360px.`,
      )
    }
  }

  for (const match of cleaned.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = match[1]
    const body = match[2]
    if ((selector.includes(':disabled') || selector.includes('data-disabled')) && /\bdashed\b/i.test(body)) {
      const dashedMatch = body.match(/\bdashed\b/i)
      const offset = match.index + selector.length + 1 + (dashedMatch?.index ?? 0)
      const line = lineAt(cleaned, offset)
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-dashed-disabled',
        'Do not use dashed borders or outlines for disabled states; use solid neutral surfaces and borders.',
      )
    }
  }

  if (!isTokensFile && !isUiPrimitive) {
    for (const match of cleaned.matchAll(/box-shadow\s*:\s*([^;}\n]+)/gi)) {
      const value = match[1].trim()
      const lower = value.toLowerCase()
      const isNone = lower === 'none' || lower === 'initial' || lower === 'inherit'
      const usesControlGlow = lower.includes('var(--control-glow)') || lower.includes('var(--control-complete-glow)')
      const isZeroBlurInset = lower.startsWith('inset') && /\b0(?:px)?\s+var\(/i.test(lower)
      if (!isNone && !usesControlGlow && !isZeroBlurInset) {
        const line = lineAt(cleaned, match.index)
        addViolation(
          violations,
          suppressions,
          filePath,
          line,
          'no-glow-box-shadow',
          `Avoid arbitrary box-shadow ("${value}"); do not add ambient glow or drop shadows to panels or buttons.`,
        )
      }
    }
  }

  return violations
}

export function checkTsxText(source, filePath, options = {}) {
  const { self = false } = options
  const violations = []
  const normalizedPath = filePath.replaceAll('\\', '/')
  const isUiPrimitive = self && (normalizedPath.startsWith('src/ui/') || normalizedPath.includes('/src/ui/'))
  const { cleaned, suppressions } = stripCommentsPreservingLines(source, true)

  if (!isUiPrimitive) {
    for (const match of cleaned.matchAll(/<input\b[^>]*\btype\s*=\s*['"](checkbox|radio|range)['"]/g)) {
      const line = lineAt(cleaned, match.index)
      const inputType = match[1].toLowerCase()
      const replacement =
        inputType === 'checkbox'
          ? 'Checkbox or Switch'
          : inputType === 'radio'
            ? 'Radio'
            : 'Slider'
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-raw-control',
        `Avoid raw <input type="${inputType}">; import ${replacement} from 'design-kit'.`,
      )
    }

    for (const match of cleaned.matchAll(/<progress\b/g)) {
      const line = lineAt(cleaned, match.index)
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-raw-control',
        "Avoid raw <progress>; import Progress from 'design-kit'.",
      )
    }
  }

  for (const match of cleaned.matchAll(/style\s*=\s*\{\{([^}]*)\}\}/g)) {
    const body = match[1]
    if (/(?:#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgba?|hsla?)\s*\(|borderRadius\s*:)/i.test(body)) {
      const line = lineAt(cleaned, match.index)
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-inline-color-style',
        'Avoid inline hardcoded colors or borderRadius in style={{ ... }}; use CSS Modules and Design Kit tokens.',
      )
    }
  }

  for (const match of cleaned.matchAll(/\bdangerouslySetInnerHTML\b/g)) {
    const line = lineAt(cleaned, match.index)
    addViolation(
      violations,
      suppressions,
      filePath,
      line,
      'no-raw-html-injection',
      'Avoid dangerouslySetInnerHTML; render user/fixture content as plain text.',
    )
  }

  return violations
}

async function collectFiles(targets) {
  const files = []
  async function walk(entryPath) {
    const info = await stat(entryPath)
    if (info.isFile()) {
      files.push(entryPath)
      return
    }
    if (!info.isDirectory()) return
    const entries = await readdir(entryPath, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory() && IGNORE_DIRS.has(entry.name)) continue
      await walk(resolve(entryPath, entry.name))
    }
  }
  for (const target of targets) {
    await walk(resolve(target))
  }
  return files.sort()
}

export async function lintDesignKit(options = {}) {
  const {
    targets = ['src'],
    cwd = process.cwd(),
    self = false,
    skipSetup = false,
  } = options

  const resolvedTargets = targets.map(target => resolve(cwd, target))
  const files = await collectFiles(resolvedTargets)
  const violations = []
  let hasDesignKitStylesImport = false
  let checkedCount = 0

  for (const absPath of files) {
    const ext = extname(absPath).toLowerCase()
    if (!CSS_EXTENSIONS.has(ext) && !JSX_EXTENSIONS.has(ext) && !IMPORT_CHECK_EXTENSIONS.has(ext)) {
      continue
    }
    const content = await readFile(absPath, 'utf8')
    const displayPath = relative(cwd, absPath) || absPath

    if (IMPORT_CHECK_EXTENSIONS.has(ext)) {
      if (/['"]design-kit\/(?:styles|tokens)\.css['"]/.test(content)) {
        hasDesignKitStylesImport = true
      }
    }

    if (CSS_EXTENSIONS.has(ext)) {
      checkedCount += 1
      violations.push(...checkCssText(content, displayPath, { self }))
    } else if (JSX_EXTENSIONS.has(ext)) {
      checkedCount += 1
      violations.push(...checkTsxText(content, displayPath, { self }))
    }
  }

  if (!self && !skipSetup && files.length > 0 && !hasDesignKitStylesImport) {
    violations.push({
      file: targets[0] ?? 'src',
      line: 1,
      rule: 'missing-design-kit-styles',
      message: "No import of 'design-kit/styles.css' or 'design-kit/tokens.css' found. Import 'design-kit/styles.css' in your app entry.",
    })
  }

  return {
    ok: violations.length === 0,
    filesChecked: checkedCount,
    violations,
  }
}

async function runCli() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      self: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      'skip-setup': { type: 'boolean', default: false },
    },
  })

  const result = await lintDesignKit({
    targets: positionals.length > 0 ? positionals : ['src'],
    self: values.self,
    skipSetup: values['skip-setup'],
  })

  if (values.json) {
    console.log(JSON.stringify(result, null, 2))
  } else if (result.ok) {
    console.log(`design-kit-check: PASS (${String(result.filesChecked)} files checked, 0 violations).`)
  } else {
    console.error(`design-kit-check: FAIL (${String(result.violations.length)} violation(s) in ${String(result.filesChecked)} files):`)
    for (const v of result.violations) {
      console.error(`  ${v.file}:${String(v.line)} [${v.rule}] ${v.message}`)
    }
  }

  if (!result.ok) {
    process.exitCode = 1
  }
}

const currentFile = fileURLToPath(import.meta.url)
if (process.argv[1] && resolve(process.argv[1]) === resolve(currentFile)) {
  await runCli()
}
