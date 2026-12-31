#!/usr/bin/env node
import { lstat, open, readdir } from 'node:fs/promises'
import { constants as fsConstants, realpathSync } from 'node:fs'
import { basename, extname, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'

const ALLOWED_WEIGHTS = new Set([400, 500, 600, 700])
export const TOOL_VERSION = '0.3.0'
const ALLOWED_BREAKPOINTS = new Set([1080, 720, 360])
const IGNORE_DIRS = new Set(['node_modules', 'dist', 'dist-lib', '.git', '.work'])
const CSS_EXTENSIONS = new Set(['.css'])
const JSX_EXTENSIONS = new Set(['.tsx', '.jsx'])
const IMPORT_CHECK_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.css'])
const MAX_FILE_BYTES = 5 * 1024 * 1024
const MAX_PKG_META_BYTES = 64 * 1024
const MAX_VIOLATIONS = 1000
const SAFE_READ_FLAGS =
  fsConstants.O_RDONLY | (fsConstants.O_NOFOLLOW ?? 0) | (fsConstants.O_NONBLOCK ?? 0)
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][\da-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][\da-zA-Z-]*))*))?(?:\+([\da-zA-Z-]+(?:\.[\da-zA-Z-]+)*))?$/
const COLOR_VALUE_PATTERN = /(#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgba?|hsla?|oklch|oklab|color)\s*\()/gi
const STYLE_COLOR_PATTERN = /(#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgba?|hsla?|oklch|oklab)\s*\()/i

function buildLineStarts(text) {
  const starts = [0]
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') {
      starts.push(i + 1)
    }
  }
  return starts
}

function lineAt(lineStarts, index) {
  let lo = 0
  let hi = lineStarts.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (lineStarts[mid] <= index) {
      lo = mid + 1
    } else {
      hi = mid - 1
    }
  }
  return hi + 1
}

function extractSuppressions(commentText, endLine, suppressions) {
  for (const match of commentText.matchAll(/design-kit-ignore\s+([a-z0-9-]+)/gi)) {
    const ruleId = match[1].toLowerCase()
    for (const targetLine of [endLine, endLine + 1]) {
      let set = suppressions.get(targetLine)
      if (!set) {
        set = new Set()
        suppressions.set(targetLine, set)
      }
      set.add(ruleId)
    }
  }
}

function stripCommentsAndStrings(source, allowLineComments) {
  const suppressions = new Map()
  let cleaned = ''
  let codeOnly = ''
  let line = 1
  let i = 0
  let quote = null
  const braceStack = []
  let inTemplate = false

  const pushChar = (cleanCh, codeCh) => {
    cleaned += cleanCh
    codeOnly += codeCh
    if (cleanCh === '\n') line += 1
  }

  while (i < source.length) {
    const ch = source[i]
    const next = source[i + 1]

    if (quote) {
      if (ch === '\\' && i + 1 < source.length) {
        const escClean = ch + next
        const escCode = next === '\n' ? ' \n' : '  '
        cleaned += escClean
        codeOnly += escCode
        if (next === '\n') line += 1
        i += 2
        continue
      }
      if (allowLineComments && ch === '\n') {
        quote = null
        pushChar('\n', '\n')
        i += 1
        continue
      }
      if (ch === quote) {
        quote = null
        pushChar(ch, ch)
        i += 1
        continue
      }
      pushChar(ch, ch === '\n' ? '\n' : ' ')
      i += 1
      continue
    }

    if (inTemplate) {
      if (ch === '\\' && i + 1 < source.length) {
        cleaned += ch + next
        codeOnly += next === '\n' ? ' \n' : '  '
        if (next === '\n') line += 1
        i += 2
        continue
      }
      if (ch === '$' && next === '{') {
        inTemplate = false
        braceStack.push({ isTemplateExpr: true })
        cleaned += '${'
        codeOnly += '${'
        i += 2
        continue
      }
      if (ch === '`') {
        inTemplate = false
        pushChar('`', '`')
        i += 1
        continue
      }
      pushChar(ch, ch === '\n' ? '\n' : ' ')
      i += 1
      continue
    }

    if (ch === '/' && next === '*') {
      let comment = ''
      i += 2
      cleaned += '  '
      codeOnly += '  '
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
        const c = source[i]
        comment += c
        pushChar(c === '\n' ? '\n' : ' ', c === '\n' ? '\n' : ' ')
        i += 1
      }
      if (i < source.length) {
        cleaned += '  '
        codeOnly += '  '
        i += 2
      }
      extractSuppressions(comment, line, suppressions)
      continue
    }

    if (allowLineComments && ch === '/' && next === '/') {
      let comment = ''
      i += 2
      cleaned += '  '
      codeOnly += '  '
      while (i < source.length && source[i] !== '\n') {
        comment += source[i]
        cleaned += ' '
        codeOnly += ' '
        i += 1
      }
      extractSuppressions(comment, line, suppressions)
      continue
    }

    if (ch === '"' || ch === "'") {
      // Ignore contraction apostrophes in JSX text (e.g. "Don't")
      if (allowLineComments && ch === "'" && i > 0 && /[A-Za-z]/.test(source[i - 1])) {
        pushChar(ch, ch)
        i += 1
        continue
      }
      quote = ch
      pushChar(ch, ch)
      i += 1
      continue
    }

    if (allowLineComments && ch === '`') {
      inTemplate = true
      pushChar('`', '`')
      i += 1
      continue
    }

    if (allowLineComments && braceStack.length > 0) {
      if (ch === '{') {
        braceStack.push({ isTemplateExpr: false })
      } else if (ch === '}') {
        const top = braceStack.pop()
        if (top?.isTemplateExpr) {
          inTemplate = true
        }
      }
    }

    pushChar(ch, ch)
    i += 1
  }

  return { cleaned, codeOnly, suppressions }
}

function isSuppressed(suppressions, line, ruleId, allowUnsafeIgnore) {
  if (ruleId === 'no-raw-html-injection' && !allowUnsafeIgnore) {
    return false
  }
  const set = suppressions.get(line)
  return Boolean(set && set.has(ruleId))
}

function createBudget(max = MAX_VIOLATIONS) {
  return { max, count: 0, truncated: false }
}

function addViolation(violations, suppressions, file, line, rule, message, allowUnsafeIgnore = false, budget = null) {
  if (isSuppressed(suppressions, line, rule, allowUnsafeIgnore)) {
    return
  }
  if (budget) {
    if (budget.count >= budget.max) {
      budget.truncated = true
      return
    }
    budget.count += 1
  } else if (violations.length >= MAX_VIOLATIONS) {
    return
  }
  violations.push({ file, line, rule, message })
}

function isUiPrimitivePath(filePath, self) {
  if (!self) return false
  const normalized = resolve(filePath).replaceAll('\\', '/')
  return normalized.includes('/src/ui/')
}

function stripCssStringsAndUrls(value) {
  let out = ''
  let i = 0
  while (i < value.length) {
    const ch = value[i]
    if (ch === '"' || ch === "'") {
      const q = ch
      i += 1
      while (i < value.length) {
        if (value[i] === '\\' && i + 1 < value.length) {
          i += 2
          continue
        }
        if (value[i] === q) {
          i += 1
          break
        }
        i += 1
      }
      out += '""'
      continue
    }
    if (value.slice(i, i + 4).toLowerCase() === 'url(') {
      let depth = 1
      i += 4
      while (i < value.length && depth > 0) {
        if (value[i] === '"' || value[i] === "'") {
          const q = value[i]
          i += 1
          while (i < value.length) {
            if (value[i] === '\\' && i + 1 < value.length) {
              i += 2
              continue
            }
            if (value[i] === q) {
              i += 1
              break
            }
            i += 1
          }
          continue
        }
        if (value[i] === '(') depth += 1
        else if (value[i] === ')') depth -= 1
        i += 1
      }
      out += 'url()'
      continue
    }
    out += ch
    i += 1
  }
  return out
}

function splitTopLevelCommas(value) {
  const parts = []
  let depth = 0
  let start = 0
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i]
    if (ch === '(') depth += 1
    else if (ch === ')' && depth > 0) depth -= 1
    else if (ch === ',' && depth === 0) {
      parts.push(value.slice(start, i))
      start = i + 1
    }
  }
  parts.push(value.slice(start))
  return parts
}

function tokenizeCssLayer(layer) {
  const tokens = []
  let i = 0
  while (i < layer.length) {
    while (i < layer.length && /\s/.test(layer[i])) i += 1
    if (i >= layer.length) break
    const start = i
    let depth = 0
    while (i < layer.length && (depth > 0 || !/\s/.test(layer[i]))) {
      if (layer[i] === '(') depth += 1
      else if (layer[i] === ')' && depth > 0) depth -= 1
      i += 1
    }
    tokens.push(layer.slice(start, i))
  }
  return tokens
}

function isZeroLengthToken(token) {
  return /^(?:0|0(?:px|rem|em|%))$/i.test(token)
}

function isLengthLikeToken(token) {
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:px|rem|em|%)?$|^calc\(/i.test(token)
}

function isAllowedBoxShadow(value) {
  const trimmed = value.trim()
  const lower = trimmed.toLowerCase()
  if (lower === 'none' || lower === 'initial' || lower === 'inherit') {
    return true
  }
  const layers = splitTopLevelCommas(trimmed)
  for (const layer of layers) {
    const layerLower = layer.trim().toLowerCase()
    if (!layerLower) return false
    if (layerLower.includes('var(--control-glow)') || layerLower.includes('var(--control-complete-glow)')) {
      continue
    }
    const tokens = tokenizeCssLayer(layer)
    const hasInset = tokens.some(t => t.toLowerCase() === 'inset')
    if (!hasInset) return false
    const lengths = tokens.filter(t => t.toLowerCase() !== 'inset' && isLengthLikeToken(t))
    if (lengths.length < 2) return false
    const blur = lengths[2]
    const spread = lengths[3]
    if (blur !== undefined && !isZeroLengthToken(blur)) return false
    if (spread !== undefined && !isZeroLengthToken(spread)) return false
  }
  return true
}

function checkMediaPrelude(prelude, preludeOffset, lineStarts, violations, suppressions, filePath, budget) {
  for (const match of prelude.matchAll(/\((?:min|max)-width\s*:\s*(\d+)px\)/gi)) {
    if (budget.truncated) return
    const width = Number(match[1])
    if (!ALLOWED_BREAKPOINTS.has(width)) {
      const line = lineAt(lineStarts, preludeOffset + match.index)
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-nonstandard-breakpoint',
        `Non-standard media breakpoint ${String(width)}px; use 1080px, 720px, or narrow exception 360px.`,
        false,
        budget,
      )
    }
  }
  for (const match of prelude.matchAll(/\(\s*(?:width\s*(?:<=|>=|<|>)\s*(\d+)px|(\d+)px\s*(?:<=|>=|<|>)\s*width)\s*\)/gi)) {
    if (budget.truncated) return
    const width = Number(match[1] ?? match[2])
    if (!ALLOWED_BREAKPOINTS.has(width)) {
      const line = lineAt(lineStarts, preludeOffset + match.index)
      addViolation(
        violations,
        suppressions,
        filePath,
        line,
        'no-nonstandard-breakpoint',
        `Non-standard media breakpoint ${String(width)}px; use 1080px, 720px, or narrow exception 360px.`,
        false,
        budget,
      )
    }
  }
}

function checkCssDeclaration(
  prop,
  rawValue,
  propOffset,
  valueOffset,
  lineStarts,
  ctx,
) {
  const { violations, suppressions, filePath, isTokensFile, isUiPrimitive, inDisabledScope, budget } = ctx
  const propLower = prop.trim().toLowerCase()
  const value = rawValue.trim()

  if (propLower === 'border-radius') {
    const normalized = value.replace(/\s+/g, ' ').toLowerCase()
    if (!['0', '0px', 'inherit', 'initial'].includes(normalized)) {
      addViolation(
        violations,
        suppressions,
        filePath,
        lineAt(lineStarts, propOffset),
        'no-border-radius',
        `Avoid rounded border-radius (${value}); use 45-degree chamfered corners (--cut-panel, --cut-control-start/end, --cut-field) or 0.`,
        false,
        budget,
      )
    }
  }

  if (!isTokensFile) {
    const scrubbed = stripCssStringsAndUrls(value)
    COLOR_VALUE_PATTERN.lastIndex = 0
    for (const match of scrubbed.matchAll(COLOR_VALUE_PATTERN)) {
      if (budget.truncated) return
      addViolation(
        violations,
        suppressions,
        filePath,
        lineAt(lineStarts, valueOffset),
        'no-hardcoded-color',
        `Avoid hardcoded color "${match[1]}"; use var(--color-*) or color-mix() with Design Kit tokens.`,
        false,
        budget,
      )
    }
  }

  if (propLower === 'font') {
    addViolation(
      violations,
      suppressions,
      filePath,
      lineAt(lineStarts, propOffset),
      'no-font-shorthand',
      'Avoid "font:" shorthand which resets line-height; set font-family, font-size, font-weight, and line-height explicitly.',
      false,
      budget,
    )
  }

  if (propLower === 'font-weight') {
    const weightMatch = value.match(/^(\d+)\b/)
    if (weightMatch) {
      const weight = Number(weightMatch[1])
      if (!ALLOWED_WEIGHTS.has(weight)) {
        addViolation(
          violations,
          suppressions,
          filePath,
          lineAt(lineStarts, propOffset),
          'no-nonstandard-weight',
          `Non-standard font-weight ${String(weight)}; use 400, 500, 600, or 700.`,
          false,
          budget,
        )
      }
    }
  }

  if (inDisabledScope && (propLower.startsWith('border') || propLower.startsWith('outline'))) {
    if (/\bdashed\b/i.test(value)) {
      addViolation(
        violations,
        suppressions,
        filePath,
        lineAt(lineStarts, valueOffset),
        'no-dashed-disabled',
        'Do not use dashed borders or outlines for disabled states; use solid neutral surfaces and borders.',
        false,
        budget,
      )
    }
  }

  if (!isTokensFile && !isUiPrimitive && propLower === 'box-shadow') {
    if (!isAllowedBoxShadow(value)) {
      addViolation(
        violations,
        suppressions,
        filePath,
        lineAt(lineStarts, propOffset),
        'no-glow-box-shadow',
        `Avoid arbitrary box-shadow ("${value}"); do not add ambient glow or drop shadows to panels or buttons.`,
        false,
        budget,
      )
    }
  }
}

export function checkCssText(source, filePath, options = {}) {
  const { self = false, budget = createBudget() } = options
  const violations = []
  const isTokensFile = basename(filePath) === 'tokens.css'
  const isUiPrimitive = isUiPrimitivePath(filePath, self)
  const { cleaned, suppressions } = stripCommentsAndStrings(source, false)
  const lineStarts = buildLineStarts(cleaned)

  const ctx = {
    violations,
    suppressions,
    filePath,
    isTokensFile,
    isUiPrimitive,
    inDisabledScope: false,
    budget,
  }

  const scopeStack = [{ isDisabled: false }]
  let stmtStart = 0
  let parenDepth = 0
  let i = 0

  const flushDeclaration = (start, end) => {
    const segment = cleaned.slice(start, end)
    const leadingWs = segment.length - segment.trimStart().length
    const trimmedSegment = segment.slice(leadingWs)
    const colonIdx = trimmedSegment.indexOf(':')
    if (colonIdx <= 0) return
    const prop = trimmedSegment.slice(0, colonIdx)
    if (!/^[a-zA-Z-]+$/.test(prop.trim())) return
    const rawValue = trimmedSegment.slice(colonIdx + 1)
    const valueLeadingWs = rawValue.length - rawValue.trimStart().length
    const propOffset = start + leadingWs
    const valueOffset = propOffset + colonIdx + 1 + valueLeadingWs
    ctx.inDisabledScope = scopeStack[scopeStack.length - 1]?.isDisabled ?? false
    checkCssDeclaration(prop, rawValue, propOffset, valueOffset, lineStarts, ctx)
  }

  while (i < cleaned.length) {
    const ch = cleaned[i]
    if (ch === '"' || ch === "'") {
      const q = ch
      i += 1
      while (i < cleaned.length) {
        if (cleaned[i] === '\\' && i + 1 < cleaned.length) {
          i += 2
          continue
        }
        if (cleaned[i] === q) {
          i += 1
          break
        }
        i += 1
      }
      continue
    }

    if (ch === '(') {
      parenDepth += 1
      i += 1
      continue
    }
    if (ch === ')' && parenDepth > 0) {
      parenDepth -= 1
      i += 1
      continue
    }

    if (parenDepth === 0) {
      if (ch === '{') {
        const prelude = cleaned.slice(stmtStart, i)
        if (/^\s*@media\b/i.test(prelude)) {
          checkMediaPrelude(prelude, stmtStart, lineStarts, violations, suppressions, filePath, budget)
        }
        const parentDisabled = scopeStack[scopeStack.length - 1]?.isDisabled ?? false
        const isDisabled = parentDisabled || prelude.includes(':disabled') || prelude.includes('data-disabled')
        scopeStack.push({ isDisabled })
        stmtStart = i + 1
      } else if (ch === ';') {
        const segment = cleaned.slice(stmtStart, i)
        if (/^\s*@media\b/i.test(segment)) {
          checkMediaPrelude(segment, stmtStart, lineStarts, violations, suppressions, filePath, budget)
        } else {
          flushDeclaration(stmtStart, i)
        }
        stmtStart = i + 1
      } else if (ch === '}') {
        flushDeclaration(stmtStart, i)
        if (scopeStack.length > 1) {
          scopeStack.pop()
        }
        stmtStart = i + 1
      }
      if (budget.truncated) break
    }
    i += 1
  }

  return violations
}

function scanTagEnd(codeOnly, startIndex) {
  let i = startIndex
  let braceDepth = 0
  while (i < codeOnly.length) {
    const ch = codeOnly[i]
    if (ch === '{') {
      braceDepth += 1
    } else if (ch === '}' && braceDepth > 0) {
      braceDepth -= 1
    } else if (ch === '<' && braceDepth === 0) {
      return { end: -1, nextPos: i }
    } else if (ch === '>' && braceDepth === 0) {
      return { end: i, nextPos: i + 1 }
    }
    i += 1
  }
  return { end: -1, nextPos: codeOnly.length }
}

function buildBraceMap(text) {
  const map = new Int32Array(text.length)
  map.fill(-1)
  const stack = []
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (ch === '{') {
      stack.push(i)
    } else if (ch === '}' && stack.length > 0) {
      const openIdx = stack.pop()
      map[openIdx] = i
    }
  }
  return map
}

function appendViolations(target, items) {
  for (const item of items) {
    if (target.length >= MAX_VIOLATIONS) break
    target.push(item)
  }
}

function collectRawHtmlViolations(cleaned, codeOnly, suppressions, lineStarts, filePath, allowUnsafeIgnore, budget) {
  const violations = []
  const seenOffsets = new Set()
  for (const match of codeOnly.matchAll(/\bdangerouslySetInnerHTML\b/g)) {
    if (budget.truncated) return violations
    seenOffsets.add(match.index)
    addViolation(
      violations,
      suppressions,
      filePath,
      lineAt(lineStarts, match.index),
      'no-raw-html-injection',
      'Avoid dangerouslySetInnerHTML; render user/fixture content as plain text.',
      allowUnsafeIgnore,
      budget,
    )
  }
  for (const match of cleaned.matchAll(/(['"])dangerouslySetInnerHTML\1\s*:/g)) {
    if (budget.truncated) return violations
    if (seenOffsets.has(match.index)) continue
    addViolation(
      violations,
      suppressions,
      filePath,
      lineAt(lineStarts, match.index),
      'no-raw-html-injection',
      'Avoid dangerouslySetInnerHTML; render user/fixture content as plain text.',
      allowUnsafeIgnore,
      budget,
    )
  }
  return violations
}

export function checkScriptText(source, filePath, options = {}) {
  const { allowUnsafeIgnore = false, budget = createBudget() } = options
  const { cleaned, codeOnly, suppressions } = stripCommentsAndStrings(source, true)
  const lineStarts = buildLineStarts(cleaned)
  return collectRawHtmlViolations(cleaned, codeOnly, suppressions, lineStarts, filePath, allowUnsafeIgnore, budget)
}

export function checkTsxText(source, filePath, options = {}) {
  const { self = false, allowUnsafeIgnore = false, budget = createBudget() } = options
  const violations = []
  const isUiPrimitive = isUiPrimitivePath(filePath, self)
  const { cleaned, codeOnly, suppressions } = stripCommentsAndStrings(source, true)
  const lineStarts = buildLineStarts(cleaned)
  const braceMap = buildBraceMap(codeOnly)

  if (!isUiPrimitive) {
    let scanCursor = 0
    for (const match of codeOnly.matchAll(/<input(?=\s|\/|>)/g)) {
      if (budget.truncated) break
      if (match.index < scanCursor) continue
      const { end: tagEnd, nextPos } = scanTagEnd(codeOnly, match.index + 6)
      scanCursor = nextPos
      if (tagEnd === -1) continue
      const rawTag = cleaned.slice(match.index, tagEnd + 1)
      const typeMatch = rawTag.match(/\btype\s*=\s*(?:['"](checkbox|radio|range)['"]|\{\s*['"](checkbox|radio|range)['"]\s*\})/i)
      if (typeMatch) {
        const inputType = (typeMatch[1] ?? typeMatch[2]).toLowerCase()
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
          lineAt(lineStarts, match.index),
          'no-raw-control',
          `Avoid raw <input type="${inputType}">; import ${replacement} from 'design-kit'.`,
          allowUnsafeIgnore,
          budget,
        )
      }
    }

    for (const match of codeOnly.matchAll(/<progress\b/g)) {
      if (budget.truncated) break
      addViolation(
        violations,
        suppressions,
        filePath,
        lineAt(lineStarts, match.index),
        'no-raw-control',
        "Avoid raw <progress>; import Progress from 'design-kit'.",
        allowUnsafeIgnore,
        budget,
      )
    }
  }

  let lastStyleEnd = -1
  for (const match of codeOnly.matchAll(/\bstyle\s*=\s*\{/g)) {
    if (budget.truncated) break
    if (match.index <= lastStyleEnd) continue
    const outerOpen = match.index + match[0].length - 1
    const outerClose = braceMap[outerOpen]
    if (outerClose === -1) continue
    const innerTrim = codeOnly.slice(outerOpen + 1, outerClose).trimStart()
    if (!innerTrim.startsWith('{')) continue
    const innerOpen = codeOnly.indexOf('{', outerOpen + 1)
    const innerClose = braceMap[innerOpen]
    if (innerClose === -1) continue
    lastStyleEnd = outerClose

    const styleBody = cleaned.slice(innerOpen + 1, innerClose)
    const baseOffset = innerOpen + 1
    for (const colorMatch of styleBody.matchAll(new RegExp(STYLE_COLOR_PATTERN.source, 'gi'))) {
      if (budget.truncated) break
      addViolation(
        violations,
        suppressions,
        filePath,
        lineAt(lineStarts, baseOffset + colorMatch.index),
        'no-inline-color-style',
        'Avoid inline hardcoded colors in style={{ ... }}; use CSS Modules and Design Kit tokens.',
        allowUnsafeIgnore,
        budget,
      )
    }
    for (const radiusMatch of styleBody.matchAll(/\bborderRadius\s*:\s*([^,}\n]+)/gi)) {
      if (budget.truncated) break
      const val = radiusMatch[1].trim().replace(/^['"]|['"]$/g, '').toLowerCase()
      if (val !== '0' && val !== '0px') {
        addViolation(
          violations,
          suppressions,
          filePath,
          lineAt(lineStarts, baseOffset + radiusMatch.index),
          'no-inline-color-style',
          'Avoid non-zero borderRadius in style={{ ... }}; use CSS Modules and Design Kit chamfer tokens.',
          allowUnsafeIgnore,
          budget,
        )
      }
    }
  }

  if (!budget.truncated) {
    appendViolations(
      violations,
      collectRawHtmlViolations(cleaned, codeOnly, suppressions, lineStarts, filePath, allowUnsafeIgnore, budget),
    )
  }

  return violations
}

async function readBoundedRegularFile(filePath, maxBytes) {
  const info = await lstat(filePath, { bigint: true })
  if (info.isSymbolicLink() || !info.isFile()) {
    throw new Error(`Expected regular non-symlink file: ${filePath}`)
  }
  if (info.size > BigInt(maxBytes)) {
    throw new Error(`File exceeds ${String(maxBytes)} bytes limit: ${filePath}`)
  }
  const handle = await open(filePath, SAFE_READ_FLAGS)
  try {
    const fdInfo = await handle.stat({ bigint: true })
    if (!fdInfo.isFile()) {
      throw new Error(`Expected regular file: ${filePath}`)
    }
    if (fdInfo.dev !== info.dev || fdInfo.ino !== info.ino) {
      throw new Error(`File changed during read: ${filePath}`)
    }
    if (fdInfo.size > BigInt(maxBytes)) {
      throw new Error(`File exceeds ${String(maxBytes)} bytes limit: ${filePath}`)
    }
    const byteSize = Number(fdInfo.size)
    const buf = Buffer.alloc(byteSize + 1)
    let offset = 0
    while (offset < buf.length) {
      const { bytesRead } = await handle.read(buf, offset, buf.length - offset, offset)
      if (bytesRead === 0) break
      offset += bytesRead
    }
    if (offset > maxBytes) {
      throw new Error(`File exceeds ${String(maxBytes)} bytes limit: ${filePath}`)
    }
    return buf.subarray(0, offset).toString('utf8')
  } finally {
    await handle.close()
  }
}

async function collectFiles(targets) {
  const seen = new Set()
  async function walk(entryPath, isExplicitRoot = false) {
    const info = await lstat(entryPath)
    if (info.isSymbolicLink()) {
      if (isExplicitRoot) {
        throw new Error(`Refusing to scan symlinked target: ${entryPath}`)
      }
      return
    }
    if (info.isFile()) {
      const ext = extname(entryPath).toLowerCase()
      if (!IMPORT_CHECK_EXTENSIONS.has(ext)) {
        return
      }
      if (info.size > MAX_FILE_BYTES) {
        throw new Error(`File exceeds ${String(MAX_FILE_BYTES)} bytes limit: ${entryPath}`)
      }
      seen.add(entryPath)
      return
    }
    if (!info.isDirectory()) return
    const entries = await readdir(entryPath, { withFileTypes: true })
    for (const entry of entries) {
      if (IGNORE_DIRS.has(entry.name)) continue
      if (entry.isSymbolicLink()) continue
      await walk(resolve(entryPath, entry.name), false)
    }
  }
  for (const target of targets) {
    await walk(resolve(target), true)
  }
  return [...seen].sort()
}

export async function lintDesignKit(options = {}) {
  const {
    targets = ['src'],
    cwd = process.cwd(),
    self = false,
    skipSetup = false,
    allowUnsafeIgnore = false,
  } = options

  const resolvedTargets = targets.map(target => resolve(cwd, target))
  const files = await collectFiles(resolvedTargets)
  const violations = []
  const warnings = []
  const budget = createBudget()
  let hasDesignKitStylesImport = false
  let hasUiFiles = false
  let checkedCount = 0

  for (const absPath of files) {
    if (budget.truncated) break
    const ext = extname(absPath).toLowerCase()
    if (!IMPORT_CHECK_EXTENSIONS.has(ext)) {
      continue
    }
    const content = await readBoundedRegularFile(absPath, MAX_FILE_BYTES)
    const displayPath = relative(cwd, absPath) || absPath

    const { cleaned } = stripCommentsAndStrings(content, !CSS_EXTENSIONS.has(ext))
    if (/['"]design-kit\/(?:styles|tokens)\.css['"]/.test(cleaned)) {
      hasDesignKitStylesImport = true
    }

    if (CSS_EXTENSIONS.has(ext)) {
      hasUiFiles = true
      checkedCount += 1
      appendViolations(
        violations,
        checkCssText(content, absPath, { self, budget }).map(v => ({ ...v, file: displayPath })),
      )
    } else if (JSX_EXTENSIONS.has(ext)) {
      hasUiFiles = true
      checkedCount += 1
      appendViolations(
        violations,
        checkTsxText(content, absPath, { self, allowUnsafeIgnore, budget }).map(v => ({ ...v, file: displayPath })),
      )
    } else {
      checkedCount += 1
      appendViolations(
        violations,
        checkScriptText(content, absPath, { allowUnsafeIgnore, budget }).map(v => ({ ...v, file: displayPath })),
      )
    }
  }

  if (!self && !skipSetup && hasUiFiles && !hasDesignKitStylesImport) {
    addViolation(
      violations,
      new Map(),
      targets[0] ?? 'src',
      1,
      'missing-design-kit-styles',
      "No import of 'design-kit/styles.css' or 'design-kit/tokens.css' found. Import 'design-kit/styles.css' in your app entry.",
      false,
      budget,
    )
  }

  if (!self) {
    const pkgWarning = await checkInstalledPackageVersion(cwd)
    if (pkgWarning) {
      warnings.push(pkgWarning)
    }
  }

  return {
    ok: violations.length === 0,
    filesChecked: checkedCount,
    truncated: budget.truncated,
    violations,
    warnings,
  }
}

async function checkInstalledPackageVersion(cwd) {
  const pkgPath = resolve(cwd, 'node_modules/design-kit/package.json')
  try {
    const raw = await readBoundedRegularFile(pkgPath, MAX_PKG_META_BYTES)
    const pkg = JSON.parse(raw)
    if (pkg.name !== 'design-kit') return null
    if (typeof pkg.version !== 'string' || !SEMVER_RE.test(pkg.version)) return null
    const [toolMajor, toolMinor] = TOOL_VERSION.split('.').map(Number)
    const [pkgMajor, pkgMinor] = pkg.version.split('.').map(Number)
    if (Number.isNaN(toolMajor) || Number.isNaN(pkgMajor)) return null
    const incompatible =
      toolMajor !== pkgMajor || (toolMajor === 0 && toolMinor !== pkgMinor)
    if (incompatible) {
      return `Skill/checker version (${TOOL_VERSION}) differs from installed design-kit (${pkg.version}) in node_modules. Run "npx --no-install design-kit-skill update" or align package versions.`
    }
  } catch {
    return null
  }
  return null
}

function printHelp() {
  console.log([
    'Usage: design-kit-check [targets...] [options]',
    '',
    'Options:',
    '  --self                 Run in self-check mode for the Design_Kit repository',
    '  --json                 Output machine-readable JSON',
    '  --skip-setup           Skip checking for design-kit/styles.css import',
    '  --allow-unsafe-ignore  Allow design-kit-ignore on no-raw-html-injection',
    '  --version              Show tool version',
    '  --help                 Show this help message',
  ].join('\n'))
}

function isSameEntrypoint(argvPath, currentPath) {
  try {
    return realpathSync(argvPath) === realpathSync(currentPath)
  } catch {
    return resolve(argvPath) === resolve(currentPath)
  }
}

async function runCli() {
  let parsed
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        self: { type: 'boolean', default: false },
        json: { type: 'boolean', default: false },
        'skip-setup': { type: 'boolean', default: false },
        'allow-unsafe-ignore': { type: 'boolean', default: false },
        version: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`design-kit-check: ${message}`)
    process.exitCode = 2
    return
  }

  const { values, positionals } = parsed
  if (values.version) {
    console.log(`design-kit-check v${TOOL_VERSION}`)
    return
  }
  if (values.help) {
    printHelp()
    return
  }

  let result
  try {
    result = await lintDesignKit({
      targets: positionals.length > 0 ? positionals : ['src'],
      self: values.self,
      skipSetup: values['skip-setup'],
      allowUnsafeIgnore: values['allow-unsafe-ignore'],
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (values.json) {
      console.log(JSON.stringify({ ok: false, error: message }, null, 2))
    } else {
      console.error(`design-kit-check: ERROR ${message}`)
    }
    process.exitCode = 2
    return
  }

  if (values.json) {
    console.log(JSON.stringify(result, null, 2))
  } else {
    for (const w of result.warnings ?? []) {
      console.error(`design-kit-check: WARNING ${w}`)
    }
    if (result.ok) {
      console.log(`design-kit-check: PASS (${String(result.filesChecked)} files checked, 0 violations).`)
    } else {
      const truncNote = result.truncated ? ` (truncated at ${String(MAX_VIOLATIONS)} violations)` : ''
      console.error(`design-kit-check: FAIL (${String(result.violations.length)} violation(s) in ${String(result.filesChecked)} files)${truncNote}:`)
      for (const v of result.violations) {
        console.error(`  ${v.file}:${String(v.line)} [${v.rule}] ${v.message}`)
      }
    }
  }

  if (!result.ok) {
    process.exitCode = 1
  }
}

const currentFile = fileURLToPath(import.meta.url)
if (process.argv[1] && isSameEntrypoint(process.argv[1], currentFile)) {
  await runCli()
}
