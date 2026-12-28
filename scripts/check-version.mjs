#!/usr/bin/env node
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { TOOL_VERSION } from '../skills/nobu-design-kit/scripts/check-design-kit.mjs'

const ROOT = process.cwd()
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][\da-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][\da-zA-Z-]*))*))?(?:\+([\da-zA-Z-]+(?:\.[\da-zA-Z-]+)*))?$/

async function readJson(relPath) {
  const raw = await readFile(resolve(ROOT, relPath), 'utf8')
  return JSON.parse(raw)
}

async function main() {
  const errors = []
  const pkg = await readJson('package.json')
  const version = pkg.version

  if (typeof version !== 'string' || !SEMVER_RE.test(version)) {
    console.error('check-version: FAIL')
    console.error(`  - package.json version "${String(version)}" is not valid SemVer 2.0.0.`)
    process.exitCode = 1
    return
  }

  const lock = await readJson('package-lock.json')
  if (lock.version !== version) {
    errors.push(`package-lock.json version (${String(lock.version)}) !== package.json (${version}).`)
  }
  const rootLockVersion = lock.packages?.['']?.version
  if (rootLockVersion !== version) {
    errors.push(`package-lock.json packages[""].version (${String(rootLockVersion)}) !== package.json (${version}).`)
  }

  if (TOOL_VERSION !== version) {
    errors.push(`check-design-kit.mjs TOOL_VERSION (${TOOL_VERSION}) !== package.json (${version}).`)
  }

  const skillMd = await readFile(resolve(ROOT, 'skills/nobu-design-kit/SKILL.md'), 'utf8')
  const skillMatch = skillMd.match(/\*\*Version\*\*:\s*`([^`]+)`/)
  if (!skillMatch) {
    errors.push('skills/nobu-design-kit/SKILL.md is missing "**Version**: `X.Y.Z`".')
  } else if (skillMatch[1] !== version) {
    errors.push(`SKILL.md version (${skillMatch[1]}) !== package.json (${version}).`)
  }

  const changelog = await readFile(resolve(ROOT, 'CHANGELOG.md'), 'utf8')
  const escapedVersion = version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const changelogPattern = new RegExp(`^## \\[${escapedVersion}\\]`, 'm')
  if (!changelogPattern.test(changelog)) {
    errors.push(`CHANGELOG.md is missing a "## [${version}]" section.`)
  }

  const readme = await readFile(resolve(ROOT, 'README.md'), 'utf8')
  if (!readme.includes(`**v${version}**`)) {
    errors.push(`README.md does not mention "**v${version}**".`)
  }

  if (errors.length > 0) {
    console.error('check-version: FAIL')
    for (const err of errors) {
      console.error(`  - ${err}`)
    }
    process.exitCode = 1
    return
  }

  console.log(`check-version: PASS (all targets synchronized at v${version}).`)
}

await main()
