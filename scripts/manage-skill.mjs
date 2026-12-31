#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { constants as fsConstants, realpathSync } from 'node:fs'
import {
  copyFile,
  lstat,
  mkdir,
  mkdtemp,
  open,
  readdir,
  readlink,
  realpath,
  rename,
  rm,
  rmdir,
  symlink,
  unlink,
  writeFile,
} from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, posix, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const SKILL_NAME = 'nobu-design-kit'
const MANIFEST_NAME = '.design-kit-skill.json'
const MAX_MANIFEST_BYTES = 64 * 1024
const MAX_SKILL_FILE_BYTES = 5 * 1024 * 1024
const SHA256_RE = /^[0-9a-f]{64}$/
const ALL_AGENTS = ['agy', 'claude', 'codex']
const VALID_AGENTS = new Set([...ALL_AGENTS, 'all'])
const SAFE_READ_FLAGS =
  fsConstants.O_RDONLY | (fsConstants.O_NOFOLLOW ?? 0) | (fsConstants.O_NONBLOCK ?? 0)
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][\da-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][\da-zA-Z-]*))*))?(?:\+([\da-zA-Z-]+(?:\.[\da-zA-Z-]+)*))?$/
const WINDOWS_RESERVED_NAME_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i
const PACKAGE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE_SKILL_DIR = resolve(PACKAGE_ROOT, 'skills', SKILL_NAME)

function normalizeForCompare(p) {
  const resolved = resolve(p)
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

function isSameOrAncestor(candidate, protectedPath) {
  const c = normalizeForCompare(candidate)
  const p = normalizeForCompare(protectedPath)
  if (c === p) return true
  const prefix = c.endsWith(sep) ? c : `${c}${sep}`
  return p.startsWith(prefix)
}

function isStrictDescendant(rootDir, candidatePath) {
  const rootNorm = normalizeForCompare(rootDir)
  const candNorm = normalizeForCompare(candidatePath)
  const rel = relative(rootNorm, candNorm)
  return rel.length > 0 && !isAbsolute(rel) && !rel.startsWith('..')
}

function arraysEqual(a, b) {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false
  }
  return true
}

function assertNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${label} must be a non-empty value.`)
  }
}

async function getSourceVersion() {
  const raw = await readBoundedTextFile(resolve(PACKAGE_ROOT, 'package.json'), MAX_MANIFEST_BYTES)
  const pkg = JSON.parse(raw)
  return String(pkg.version)
}

async function readBoundedBuffer(filePath, maxBytes) {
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
    return buf.subarray(0, offset)
  } finally {
    await handle.close()
  }
}

async function readBoundedTextFile(filePath, maxBytes) {
  const buf = await readBoundedBuffer(filePath, maxBytes)
  return buf.toString('utf8')
}

async function hashBoundedFile(filePath, maxBytes) {
  const buf = await readBoundedBuffer(filePath, maxBytes)
  return createHash('sha256').update(buf).digest('hex')
}

async function findDeepestExistingAncestor(startPath) {
  let current = resolve(startPath)
  while (true) {
    try {
      const info = await lstat(current)
      if (info.isSymbolicLink()) {
        throw new Error(`Refusing symlinked ancestor directory: ${current}`)
      }
      if (!info.isDirectory()) {
        throw new Error(`Ancestor is not a directory: ${current}`)
      }
      return { existingPath: current, realPath: await realpath(current) }
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        const parent = dirname(current)
        if (parent === current) {
          throw new Error(`No existing ancestor directory found for ${startPath}`, { cause: error })
        }
        current = parent
        continue
      }
      throw error
    }
  }
}

async function checkDirComponent(dirPath) {
  try {
    const info = await lstat(dirPath)
    if (info.isSymbolicLink()) {
      return { exists: true, ok: false, reason: `Refusing symlinked parent directory: ${dirPath}` }
    }
    if (!info.isDirectory()) {
      return { exists: true, ok: false, reason: `Parent path is not a directory: ${dirPath}` }
    }
    return { exists: true, ok: true, reason: null }
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return { exists: false, ok: true, reason: null }
    }
    throw error
  }
}

async function assertNoSymlinkAncestors(anchorRealPath, targetPath) {
  const rel = relative(anchorRealPath, dirname(targetPath))
  if (rel.startsWith('..') || isAbsolute(rel)) {
    throw new Error(`Target parent escapes trusted anchor (${anchorRealPath}): ${targetPath}`)
  }
  let current = anchorRealPath
  if (rel.length === 0) return
  for (const part of rel.split(sep)) {
    if (!part || part === '.') continue
    current = resolve(current, part)
    const check = await checkDirComponent(current)
    if (!check.ok) {
      throw new Error(check.reason)
    }
    if (!check.exists) {
      return
    }
  }
}

async function assertStableAnchor(anchorRealPath, anchorIdentity, targetDir) {
  const info = await lstat(anchorRealPath, { bigint: true })
  if (info.isSymbolicLink() || !info.isDirectory()) {
    throw new Error(`Trusted anchor is no longer a real directory: ${anchorRealPath}`)
  }
  if (info.dev !== anchorIdentity.dev || info.ino !== anchorIdentity.ino) {
    throw new Error(`Trusted anchor changed unexpectedly: ${anchorRealPath}`)
  }
  const currentReal = await realpath(anchorRealPath)
  if (normalizeForCompare(currentReal) !== normalizeForCompare(anchorRealPath)) {
    throw new Error(`Trusted anchor canonical path changed: ${anchorRealPath}`)
  }
  await assertNoSymlinkAncestors(anchorRealPath, targetDir)
}

function getAgentSkillSubpath(agent, scope) {
  if (scope === 'global') {
    if (agent === 'agy') return ['.gemini', 'config', 'skills']
    if (agent === 'claude') return ['.claude', 'skills']
    if (agent === 'codex') return ['.agents', 'skills']
  } else {
    if (agent === 'agy' || agent === 'codex') return ['.agents', 'skills']
    if (agent === 'claude') return ['.claude', 'skills']
  }
  throw new Error(`Unsupported agent "${agent}" for scope "${scope}".`)
}

function getGlobalConfigRootParts(agent) {
  if (agent === 'agy') return ['.gemini', 'config']
  if (agent === 'claude') return ['.claude']
  if (agent === 'codex') return ['.agents']
  throw new Error(`Unsupported agent "${agent}".`)
}

async function validateCommonTarget(targetDir, protectedRoots) {
  if (basename(targetDir) !== SKILL_NAME) {
    throw new Error(`Target directory leaf must be "${SKILL_NAME}": ${targetDir}`)
  }
  if (dirname(targetDir) === targetDir) {
    throw new Error(`Refusing filesystem root target: ${targetDir}`)
  }
  for (const root of protectedRoots) {
    if (isSameOrAncestor(targetDir, root)) {
      throw new Error(`Refusing protected target or ancestor path: ${targetDir}`)
    }
  }
}

export async function resolveValidatedTargets(options = {}) {
  const {
    global: isGlobal = false,
    project,
    target,
    agent,
    homeDir,
    cwd = process.cwd(),
    copy = false,
    link = false,
  } = options

  if (copy && link) {
    throw new Error('Cannot specify both --copy and --link.')
  }
  const scopeCount = [Boolean(isGlobal), project !== undefined, target !== undefined].filter(Boolean).length
  if (scopeCount > 1) {
    throw new Error('Specify at most one of --global, --project, or --target.')
  }

  let selectedAgents = ['agy']
  if (agent !== undefined) {
    assertNonEmptyString(agent, '--agent')
    if (!VALID_AGENTS.has(agent)) {
      throw new Error(`Invalid --agent "${agent}". Expected one of: agy, claude, codex, all.`)
    }
    if (target !== undefined) {
      throw new Error('Cannot combine --agent with --target.')
    }
    selectedAgents = agent === 'all' ? [...ALL_AGENTS] : [agent]
  }

  const protectedBase = [homedir(), cwd, PACKAGE_ROOT, SOURCE_SKILL_DIR]

  if (target !== undefined) {
    assertNonEmptyString(target, '--target')
    const rawTargetDir = resolve(cwd, target)
    await validateCommonTarget(rawTargetDir, protectedBase)
    const { existingPath, realPath: anchorRealPath } = await findDeepestExistingAncestor(dirname(rawTargetDir))
    const targetDir = resolve(anchorRealPath, relative(existingPath, rawTargetDir))
    await validateCommonTarget(targetDir, protectedBase)
    const anchorInfo = await lstat(anchorRealPath, { bigint: true })
    const anchorIdentity = { dev: anchorInfo.dev, ino: anchorInfo.ino }
    await assertStableAnchor(anchorRealPath, anchorIdentity, targetDir)
    const parentCheck = await checkDirComponent(dirname(targetDir))
    return [
      {
        agents: ['custom'],
        targetDir,
        anchorRealPath,
        anchorIdentity,
        parentExists: parentCheck.exists,
        pathValid: true,
        pathIssue: null,
      },
    ]
  }

  if (isGlobal) {
    const rawHome = homeDir !== undefined ? resolve(cwd, homeDir) : homedir()
    const homeInfo = await lstat(rawHome)
    if (homeInfo.isSymbolicLink() || !homeInfo.isDirectory()) {
      throw new Error(`Home directory must be a real directory: ${rawHome}`)
    }
    const homeReal = await realpath(rawHome)
    const protectedRoots = [...protectedBase, rawHome, homeReal]
    const envHome = process.env.DESIGN_KIT_SKILL_HOME

    if (envHome !== undefined && agent !== undefined && agent !== 'agy') {
      throw new Error(`DESIGN_KIT_SKILL_HOME can only be used with --agent agy (not --agent ${agent}).`)
    }

    const specs = []
    for (const ag of selectedAgents) {
      if (envHome !== undefined && ag === 'agy') {
        assertNonEmptyString(envHome, 'DESIGN_KIT_SKILL_HOME')
        if (!isAbsolute(envHome)) {
          throw new Error('DESIGN_KIT_SKILL_HOME must be an absolute path.')
        }
        const skillsParent = resolve(envHome)
        const rawTargetDir = resolve(skillsParent, SKILL_NAME)
        await validateCommonTarget(rawTargetDir, protectedRoots)
        const { existingPath, realPath: anchorRealPath } = await findDeepestExistingAncestor(skillsParent)
        const targetDir = resolve(anchorRealPath, relative(existingPath, rawTargetDir))
        await validateCommonTarget(targetDir, protectedRoots)
        const anchorInfo = await lstat(anchorRealPath, { bigint: true })
        const anchorIdentity = { dev: anchorInfo.dev, ino: anchorInfo.ino }
        await assertStableAnchor(anchorRealPath, anchorIdentity, targetDir)
        const parentCheck = await checkDirComponent(dirname(targetDir))
        specs.push({
          agents: [ag],
          targetDir,
          anchorRealPath,
          anchorIdentity,
          parentExists: parentCheck.exists,
          pathValid: true,
          pathIssue: null,
        })
        continue
      }

      const configParts = getGlobalConfigRootParts(ag)
      const skillParts = getAgentSkillSubpath(ag, 'global')
      const configRoot = resolve(homeReal, ...configParts)
      const skillsParent = resolve(homeReal, ...skillParts)
      const targetDir = resolve(skillsParent, SKILL_NAME)
      await validateCommonTarget(targetDir, protectedRoots)

      const homeAnchorInfo = await lstat(homeReal, { bigint: true })
      const anchorIdentity = { dev: homeAnchorInfo.dev, ino: homeAnchorInfo.ino }

      let pathValid = true
      let pathIssue = null
      let current = homeReal
      for (const part of configParts) {
        current = resolve(current, part)
        const check = await checkDirComponent(current)
        if (!check.ok) {
          pathValid = false
          pathIssue = check.reason
          break
        }
        if (!check.exists) {
          pathValid = false
          pathIssue = `Agent config directory does not exist for "${ag}": ${configRoot}`
          break
        }
      }

      let parentExists = false
      if (pathValid) {
        const parentCheck = await checkDirComponent(skillsParent)
        if (!parentCheck.ok) {
          pathValid = false
          pathIssue = parentCheck.reason
        } else {
          parentExists = parentCheck.exists
        }
      }

      specs.push({
        agents: [ag],
        targetDir,
        anchorRealPath: homeReal,
        anchorIdentity,
        parentExists,
        pathValid,
        pathIssue,
      })
    }
    return specs
  }

  // Project scope
  if (project !== undefined) {
    assertNonEmptyString(project, '--project')
  }
  const resolvedProject = project !== undefined ? resolve(cwd, project) : resolve(cwd)
  const projInfo = await lstat(resolvedProject)
  if (projInfo.isSymbolicLink() || !projInfo.isDirectory()) {
    throw new Error(`Project directory must be a real directory: ${resolvedProject}`)
  }
  const projectReal = await realpath(resolvedProject)
  const projAnchorInfo = await lstat(projectReal, { bigint: true })
  const anchorIdentity = { dev: projAnchorInfo.dev, ino: projAnchorInfo.ino }
  const protectedRoots = [...protectedBase, resolvedProject, projectReal]

  const byTarget = new Map()
  for (const ag of selectedAgents) {
    const skillParts = getAgentSkillSubpath(ag, 'project')
    const skillsParent = resolve(projectReal, ...skillParts)
    const targetDir = resolve(skillsParent, SKILL_NAME)
    await validateCommonTarget(targetDir, protectedRoots)
    const key = normalizeForCompare(targetDir)
    const existing = byTarget.get(key)
    if (existing) {
      existing.agents.push(ag)
      continue
    }

    let pathValid = true
    let pathIssue = null
    try {
      await assertNoSymlinkAncestors(projectReal, targetDir)
    } catch (error) {
      pathValid = false
      pathIssue = error instanceof Error ? error.message : String(error)
    }
    const parentCheck = pathValid ? await checkDirComponent(skillsParent) : { exists: false }

    byTarget.set(key, {
      agents: [ag],
      targetDir,
      anchorRealPath: projectReal,
      anchorIdentity,
      parentExists: parentCheck.exists,
      pathValid,
      pathIssue,
    })
  }

  return [...byTarget.values()]
}

export async function resolveValidatedTarget(options = {}) {
  const specs = await resolveValidatedTargets(options)
  return specs[0]
}

export function resolveTargetDir(options = {}) {
  const { global: isGlobal = false, project, target, agent, homeDir, cwd = process.cwd() } = options
  if (target !== undefined) {
    assertNonEmptyString(target, '--target')
    return resolve(cwd, target)
  }
  const effectiveAgent = agent === 'all' || agent === undefined ? 'agy' : agent
  if (isGlobal) {
    const envHome = process.env.DESIGN_KIT_SKILL_HOME
    if (envHome !== undefined && effectiveAgent === 'agy') {
      assertNonEmptyString(envHome, 'DESIGN_KIT_SKILL_HOME')
      if (!isAbsolute(envHome)) {
        throw new Error('DESIGN_KIT_SKILL_HOME must be an absolute path.')
      }
      return resolve(resolve(envHome), SKILL_NAME)
    }
    const rawHome = homeDir !== undefined ? resolve(cwd, homeDir) : homedir()
    return resolve(rawHome, ...getAgentSkillSubpath(effectiveAgent, 'global'), SKILL_NAME)
  }
  if (project !== undefined) {
    assertNonEmptyString(project, '--project')
  }
  const projectDir = project !== undefined ? resolve(cwd, project) : resolve(cwd)
  return resolve(projectDir, ...getAgentSkillSubpath(effectiveAgent, 'project'), SKILL_NAME)
}

function isSafeRelativePosixPath(relPath) {
  if (typeof relPath !== 'string' || relPath.length === 0) return false
  if (relPath.includes('\\') || relPath.includes(':') || relPath.startsWith('/') || relPath.endsWith('/')) {
    return false
  }
  // eslint-disable-next-line no-control-regex
  if (/[\x00-\x1f\x7f<>|"?*]/.test(relPath)) return false
  const parts = relPath.split('/')
  return parts.every(
    part =>
      part.length > 0 &&
      part !== '.' &&
      part !== '..' &&
      !part.endsWith('.') &&
      !part.endsWith(' ') &&
      !WINDOWS_RESERVED_NAME_RE.test(part),
  )
}

function validateManifest(manifest) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return false
  if (manifest.schemaVersion !== 1) return false
  if (manifest.name !== SKILL_NAME) return false
  if (manifest.mode !== 'copy') return false
  if (typeof manifest.version !== 'string' || !SEMVER_RE.test(manifest.version)) return false
  if (typeof manifest.source !== 'string' || manifest.source.length === 0) return false
  if (!Array.isArray(manifest.files) || manifest.files.length === 0) return false
  if (!manifest.files.every(isSafeRelativePosixPath)) return false
  if (new Set(manifest.files).size !== manifest.files.length) return false
  if (!manifest.files.includes('SKILL.md')) return false
  if (!manifest.fileHashes || typeof manifest.fileHashes !== 'object' || Array.isArray(manifest.fileHashes)) {
    return false
  }
  const sortedFiles = [...manifest.files].sort()
  const hashKeys = Object.keys(manifest.fileHashes).sort()
  if (!arraysEqual(sortedFiles, hashKeys)) return false
  if (!sortedFiles.every(f => typeof manifest.fileHashes[f] === 'string' && SHA256_RE.test(manifest.fileHashes[f]))) {
    return false
  }
  return true
}

function collectAllowedDirs(files) {
  const dirs = new Set()
  for (const rel of files) {
    let dir = posix.dirname(rel)
    while (dir && dir !== '.') {
      dirs.add(dir)
      dir = posix.dirname(dir)
    }
  }
  return dirs
}

async function collectDirectoryInventory(rootDir) {
  const files = []
  const dirs = []
  async function walk(currentDir, relPrefix) {
    const entries = await readdir(currentDir, { withFileTypes: true })
    for (const entry of entries) {
      if (!isSafeRelativePosixPath(entry.name)) {
        throw new Error(`Refusing unsafe entry name inside skill directory: ${entry.name}`)
      }
      const abs = resolve(currentDir, entry.name)
      const info = await lstat(abs)
      if (info.isSymbolicLink()) {
        throw new Error(`Refusing unexpected symlink inside skill directory: ${abs}`)
      }
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name
      if (info.isDirectory()) {
        dirs.push(rel)
        await walk(abs, rel)
      } else if (info.isFile()) {
        files.push(rel)
      } else {
        throw new Error(`Refusing special file inside skill directory: ${abs}`)
      }
    }
  }
  await walk(rootDir, '')
  return { files: files.sort(), dirs: dirs.sort() }
}

async function collectSourceInventory(canonicalSourceDir) {
  const { files } = await collectDirectoryInventory(canonicalSourceDir)
  const fileHashes = {}
  for (const rel of files) {
    const abs = resolve(canonicalSourceDir, ...rel.split('/'))
    fileHashes[rel] = await hashBoundedFile(abs, MAX_SKILL_FILE_BYTES)
  }
  return { files, fileHashes }
}

async function verifyCopyInventory(rootDir, manifest, diskInventory, sourceInventory, sourceVersion) {
  const manifestFiles = [...manifest.files].sort()
  const diskSkillFiles = diskInventory.files.filter(f => f !== MANIFEST_NAME).sort()
  if (!arraysEqual(manifestFiles, diskSkillFiles)) {
    return { valid: false, matchesSource: false, diskSkillFiles }
  }
  if (!arraysEqual(manifestFiles, sourceInventory.files)) {
    return { valid: false, matchesSource: false, diskSkillFiles }
  }
  const allowedDirs = collectAllowedDirs(manifestFiles)
  if (diskInventory.dirs.some(d => !allowedDirs.has(d))) {
    return { valid: false, matchesSource: false, diskSkillFiles }
  }

  let allMatchSourceHashes = true
  for (const rel of diskSkillFiles) {
    const abs = resolve(rootDir, ...rel.split('/'))
    if (!isStrictDescendant(rootDir, abs)) {
      return { valid: false, matchesSource: false, diskSkillFiles }
    }
    const diskHash = await hashBoundedFile(abs, MAX_SKILL_FILE_BYTES)
    if (diskHash !== manifest.fileHashes[rel]) {
      return { valid: false, matchesSource: false, diskSkillFiles }
    }
    if (diskHash !== sourceInventory.fileHashes[rel]) {
      allMatchSourceHashes = false
    }
  }

  if (manifest.version === sourceVersion && !allMatchSourceHashes) {
    return { valid: false, matchesSource: false, diskSkillFiles }
  }

  return {
    valid: true,
    matchesSource: allMatchSourceHashes,
    diskSkillFiles,
  }
}

async function inspectTarget(targetDir, canonicalSourceDir, sourceInventory, sourceVersion) {
  let info
  try {
    info = await lstat(targetDir, { bigint: true })
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return {
        exists: false,
        mode: null,
        manifest: null,
        identity: null,
        linkTarget: null,
        linkValid: false,
        hasUnexpectedFiles: false,
        matchesSourceInventory: false,
      }
    }
    throw error
  }

  const identity = { dev: info.dev, ino: info.ino }

  if (info.isSymbolicLink()) {
    let linkTarget
    try {
      linkTarget = await readlink(targetDir)
    } catch {
      linkTarget = null
    }
    let linkValid
    try {
      const resolved = await realpath(targetDir)
      linkValid = normalizeForCompare(resolved) === normalizeForCompare(canonicalSourceDir)
    } catch {
      linkValid = false
    }
    return {
      exists: true,
      mode: linkValid ? 'link' : 'unmanaged',
      manifest: null,
      identity,
      linkTarget,
      linkValid,
      hasUnexpectedFiles: false,
      matchesSourceInventory: linkValid,
    }
  }

  if (info.isDirectory()) {
    try {
      const raw = await readBoundedTextFile(resolve(targetDir, MANIFEST_NAME), MAX_MANIFEST_BYTES)
      const manifest = JSON.parse(raw)
      if (validateManifest(manifest)) {
        const diskInventory = await collectDirectoryInventory(targetDir)
        const check = await verifyCopyInventory(targetDir, manifest, diskInventory, sourceInventory, sourceVersion)
        if (check.valid) {
          return {
            exists: true,
            mode: 'copy',
            manifest,
            identity,
            linkTarget: null,
            linkValid: false,
            hasUnexpectedFiles: false,
            matchesSourceInventory: check.matchesSource,
          }
        }
      }
    } catch {
      // Invalid manifest, edited/missing files, or unsafe directory entries are treated as unmanaged.
    }
    return {
      exists: true,
      mode: 'unmanaged',
      manifest: null,
      identity,
      linkTarget: null,
      linkValid: false,
      hasUnexpectedFiles: true,
      matchesSourceInventory: false,
    }
  }

  return {
    exists: true,
    mode: 'unmanaged',
    manifest: null,
    identity,
    linkTarget: null,
    linkValid: false,
    hasUnexpectedFiles: true,
    matchesSourceInventory: false,
  }
}

function identitiesMatch(a, b) {
  if (a.exists !== b.exists) return false
  if (!a.exists) return true
  if (a.mode !== b.mode) return false
  if (!a.identity || !b.identity) return false
  return a.identity.dev === b.identity.dev && a.identity.ino === b.identity.ino
}

async function copyStageDir(stageDir, canonicalSourceDir, sourceInventory, sourceVersion) {
  for (const rel of sourceInventory.files) {
    const srcFile = resolve(canonicalSourceDir, ...rel.split('/'))
    const dstFile = resolve(stageDir, ...rel.split('/'))
    await mkdir(dirname(dstFile), { recursive: true })
    await copyFile(srcFile, dstFile)
  }
  const manifest = {
    schemaVersion: 1,
    name: SKILL_NAME,
    version: sourceVersion,
    mode: 'copy',
    source: canonicalSourceDir,
    installedAt: new Date().toISOString(),
    files: sourceInventory.files,
    fileHashes: sourceInventory.fileHashes,
  }
  await writeFile(resolve(stageDir, MANIFEST_NAME), `${JSON.stringify(manifest, null, 2)}\n`, {
    encoding: 'utf8',
    flag: 'wx',
  })
  return manifest
}

async function removeVerifiedLink(targetDir) {
  try {
    await unlink(targetDir)
  } catch (error) {
    if (process.platform === 'win32' && error && (error.code === 'EPERM' || error.code === 'EISDIR')) {
      await rmdir(targetDir)
      return
    }
    throw error
  }
}

async function removeManagedCopyDir(rootDir, sourceInventory, sourceVersion) {
  const raw = await readBoundedTextFile(resolve(rootDir, MANIFEST_NAME), MAX_MANIFEST_BYTES)
  const manifest = JSON.parse(raw)
  if (!validateManifest(manifest)) {
    throw new Error(`Invalid manifest during removal at ${rootDir}.`)
  }
  const diskInventory = await collectDirectoryInventory(rootDir)
  const check = await verifyCopyInventory(rootDir, manifest, diskInventory, sourceInventory, sourceVersion)
  if (!check.valid) {
    throw new Error(`Directory contents changed or contain unexpected entries at ${rootDir}.`)
  }

  for (const rel of check.diskSkillFiles) {
    const abs = resolve(rootDir, ...rel.split('/'))
    if (!isStrictDescendant(rootDir, abs)) {
      throw new Error(`Refusing file removal outside target root: ${abs}`)
    }
    const info = await lstat(abs)
    if (info.isSymbolicLink() || !info.isFile()) {
      throw new Error(`Refusing to remove non-regular file: ${abs}`)
    }
    await unlink(abs)
  }

  const manifestPath = resolve(rootDir, MANIFEST_NAME)
  if (!isStrictDescendant(rootDir, manifestPath)) {
    throw new Error(`Refusing manifest removal outside target root: ${manifestPath}`)
  }
  const manifestInfo = await lstat(manifestPath)
  if (manifestInfo.isSymbolicLink() || !manifestInfo.isFile()) {
    throw new Error(`Refusing to remove non-regular manifest: ${manifestPath}`)
  }
  await unlink(manifestPath)

  const sortedDirs = [...diskInventory.dirs].sort((a, b) => b.split('/').length - a.split('/').length)
  for (const relDir of sortedDirs) {
    const absDir = resolve(rootDir, ...relDir.split('/'))
    if (!isStrictDescendant(rootDir, absDir)) {
      throw new Error(`Refusing directory removal outside target root: ${absDir}`)
    }
    await rmdir(absDir)
  }
  await rmdir(rootDir)
}

async function removeVerifiedTarget(targetDir, state, sourceInventory, sourceVersion) {
  if (state.mode === 'link' && state.linkValid) {
    await removeVerifiedLink(targetDir)
    return
  }
  if (state.mode === 'copy' && state.manifest && !state.hasUnexpectedFiles) {
    await removeManagedCopyDir(targetDir, sourceInventory, sourceVersion)
    return
  }
  throw new Error(`Refusing to remove unmanaged directory at ${targetDir}.`)
}

async function writeTargetWithStaging(
  targetDir,
  anchorRealPath,
  anchorIdentity,
  mode,
  sourceVersion,
  canonicalSourceDir,
  sourceInventory,
  previousState,
  allowOverwrite,
) {
  const parentDir = dirname(targetDir)
  await mkdir(parentDir, { recursive: true })
  await assertStableAnchor(anchorRealPath, anchorIdentity, targetDir)

  const nonce = `${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`
  let stagePath = null
  let backupPath = null
  let backupMoved = false
  let freshState
  let published = false
  let resultManifest

  try {
    if (mode === 'link') {
      const candidateStage = resolve(parentDir, `.${SKILL_NAME}-stage-link-${nonce}`)
      const linkType = process.platform === 'win32' ? 'junction' : 'dir'
      await symlink(canonicalSourceDir, candidateStage, linkType)
      stagePath = candidateStage
      resultManifest = {
        name: SKILL_NAME,
        version: sourceVersion,
        mode: 'link',
        source: canonicalSourceDir,
      }
    } else {
      stagePath = await mkdtemp(resolve(parentDir, `.${SKILL_NAME}-stage-`))
      resultManifest = await copyStageDir(stagePath, canonicalSourceDir, sourceInventory, sourceVersion)
    }

    await assertStableAnchor(anchorRealPath, anchorIdentity, targetDir)
    freshState = await inspectTarget(targetDir, canonicalSourceDir, sourceInventory, sourceVersion)

    if (!allowOverwrite && freshState.exists) {
      throw new Error(`Target appeared concurrently at ${targetDir}. Use "update" or pass --force.`)
    }
    if (freshState.exists && (freshState.mode === 'unmanaged' || freshState.hasUnexpectedFiles)) {
      throw new Error(`Refusing to overwrite unmanaged or modified directory at ${targetDir}.`)
    }
    if (allowOverwrite && !identitiesMatch(previousState, freshState)) {
      throw new Error(`Target changed concurrently at ${targetDir}; aborting.`)
    }

    if (freshState.exists) {
      backupPath = resolve(parentDir, `.${SKILL_NAME}-backup-${nonce}`)
      await rename(targetDir, backupPath)
      backupMoved = true
    }

    await rename(stagePath, targetDir)
    published = true
  } catch (error) {
    let restoreFailedMsg = ''
    if (!published && backupMoved && backupPath) {
      try {
        await rename(backupPath, targetDir)
      } catch (restoreError) {
        const rMsg = restoreError instanceof Error ? restoreError.message : String(restoreError)
        restoreFailedMsg = ` (failed to restore backup from ${backupPath}: ${rMsg})`
      }
    }
    if (stagePath) {
      if (mode === 'link') {
        await removeVerifiedLink(stagePath).catch(() => {})
      } else {
        await rm(stagePath, { recursive: true, force: true }).catch(() => {})
      }
    }
    if (restoreFailedMsg) {
      const msg = error instanceof Error ? error.message : String(error)
      throw new Error(`${msg}${restoreFailedMsg}`, { cause: error })
    }
    throw error
  }

  if (backupMoved && backupPath && freshState) {
    try {
      await assertStableAnchor(anchorRealPath, anchorIdentity, targetDir)
      const backupState = await inspectTarget(backupPath, canonicalSourceDir, sourceInventory, sourceVersion)
      if (!identitiesMatch(freshState, backupState) || backupState.mode === 'unmanaged') {
        throw new Error(`Backup identity changed before cleanup at ${backupPath}.`)
      }
      await removeVerifiedTarget(backupPath, backupState, sourceInventory, sourceVersion)
    } catch (cleanupError) {
      const msg = cleanupError instanceof Error ? cleanupError.message : String(cleanupError)
      throw new Error(
        `Installed ${targetDir}, but failed to clean up backup at ${backupPath}: ${msg}`,
        { cause: cleanupError },
      )
    }
  }

  return resultManifest
}

async function uninstallSingleTarget(spec, state, canonicalSourceDir, sourceInventory, sourceVersion) {
  if (!state.exists) {
    return {
      ok: true,
      command: 'uninstall',
      agents: spec.agents,
      removed: false,
      targetDir: spec.targetDir,
      parentExists: spec.parentExists,
      pathValid: spec.pathValid,
      reason: 'not-installed',
    }
  }

  await assertStableAnchor(spec.anchorRealPath, spec.anchorIdentity, spec.targetDir)
  const freshState = await inspectTarget(spec.targetDir, canonicalSourceDir, sourceInventory, sourceVersion)
  if (!identitiesMatch(state, freshState) || freshState.mode === 'unmanaged' || freshState.hasUnexpectedFiles) {
    throw new Error(`Target changed concurrently at ${spec.targetDir}; aborting uninstall.`)
  }

  const nonce = `${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`
  const quarantinePath = resolve(dirname(spec.targetDir), `.${SKILL_NAME}-uninstall-${nonce}`)
  await rename(spec.targetDir, quarantinePath)
  try {
    await assertStableAnchor(spec.anchorRealPath, spec.anchorIdentity, spec.targetDir)
    const quarantinedState = await inspectTarget(quarantinePath, canonicalSourceDir, sourceInventory, sourceVersion)
    if (
      !identitiesMatch(freshState, quarantinedState) ||
      quarantinedState.hasUnexpectedFiles ||
      quarantinedState.mode === 'unmanaged'
    ) {
      throw new Error(`Quarantined target failed identity or content validation at ${quarantinePath}.`)
    }
    await removeVerifiedTarget(quarantinePath, quarantinedState, sourceInventory, sourceVersion)
  } catch (error) {
    try {
      await rename(quarantinePath, spec.targetDir)
    } catch (restoreError) {
      const msg = error instanceof Error ? error.message : String(error)
      const rMsg = restoreError instanceof Error ? restoreError.message : String(restoreError)
      throw new Error(`${msg} (failed to restore quarantined target from ${quarantinePath}: ${rMsg})`, {
        cause: restoreError,
      })
    }
    throw error
  }

  return {
    ok: true,
    command: 'uninstall',
    agents: spec.agents,
    removed: true,
    targetDir: spec.targetDir,
    parentExists: spec.parentExists,
    pathValid: spec.pathValid,
    previousMode: freshState.mode,
  }
}

export async function manageSkill(command, options = {}) {
  const sourceVersion = await getSourceVersion()
  const canonicalSourceDir = await realpath(SOURCE_SKILL_DIR)
  const sourceInventory = await collectSourceInventory(canonicalSourceDir)
  const specs = await resolveValidatedTargets(options)
  const isMulti = options.agent === 'all'

  if (command === 'status') {
    const results = []
    for (const spec of specs) {
      if (!spec.pathValid) {
        results.push({
          ok: true,
          command,
          agents: spec.agents,
          installed: false,
          targetDir: spec.targetDir,
          parentExists: spec.parentExists,
          pathValid: false,
          pathIssue: spec.pathIssue,
          mode: null,
          installedVersion: null,
          sourceVersion,
          upToDate: false,
          linkTarget: null,
        })
        continue
      }

      const state = await inspectTarget(spec.targetDir, canonicalSourceDir, sourceInventory, sourceVersion)
      const installedVersion =
        state.mode === 'link'
          ? sourceVersion
          : (state.manifest?.version ?? null)
      results.push({
        ok: true,
        command,
        agents: spec.agents,
        installed: state.exists,
        targetDir: spec.targetDir,
        parentExists: spec.parentExists,
        pathValid: true,
        mode: state.mode,
        installedVersion,
        sourceVersion,
        upToDate:
          state.exists &&
          state.mode !== 'unmanaged' &&
          installedVersion === sourceVersion &&
          state.matchesSourceInventory,
        linkTarget: state.linkTarget,
      })
    }
    return isMulti ? { ok: true, command, agent: 'all', targets: results } : results[0]
  }

  if (command !== 'install' && command !== 'update' && command !== 'uninstall') {
    throw new Error(`Unknown command "${command}". Expected one of: install, update, status, uninstall.`)
  }

  // All-or-nothing preflight across every resolved target before mutating disk
  const prepared = []
  for (const spec of specs) {
    if (!spec.pathValid) {
      throw new Error(spec.pathIssue ?? `Invalid destination path: ${spec.targetDir}`)
    }
    await assertStableAnchor(spec.anchorRealPath, spec.anchorIdentity, spec.targetDir)
    const state = await inspectTarget(spec.targetDir, canonicalSourceDir, sourceInventory, sourceVersion)

    if (command === 'install') {
      if (state.exists) {
        if (state.mode === 'unmanaged' || state.hasUnexpectedFiles) {
          throw new Error(`Refusing to overwrite unmanaged or modified directory at ${spec.targetDir}.`)
        }
        if (!options.force) {
          throw new Error(`Target already exists at ${spec.targetDir}. Use "update" or pass --force to overwrite.`)
        }
      }
    } else if (command === 'update') {
      if (!state.exists) {
        throw new Error(`Skill is not installed at ${spec.targetDir}. Use "install" first.`)
      }
      if (state.mode === 'unmanaged' || state.hasUnexpectedFiles) {
        throw new Error(`Refusing to overwrite unmanaged or modified directory at ${spec.targetDir}.`)
      }
    } else if (state.exists && (state.mode === 'unmanaged' || state.hasUnexpectedFiles)) {
      throw new Error(`Refusing to remove unmanaged or modified directory at ${spec.targetDir}.`)
    }

    prepared.push({ spec, state })
  }

  const results = []
  for (const { spec, state } of prepared) {
    if (command === 'uninstall') {
      results.push(await uninstallSingleTarget(spec, state, canonicalSourceDir, sourceInventory, sourceVersion))
      continue
    }

    const mode =
      command === 'install'
        ? (options.link ? 'link' : 'copy')
        : (options.link ? 'link' : options.copy ? 'copy' : (state.mode === 'link' ? 'link' : 'copy'))
    const allowOverwrite = command === 'update' ? true : Boolean(options.force && state.exists)
    const manifest = await writeTargetWithStaging(
      spec.targetDir,
      spec.anchorRealPath,
      spec.anchorIdentity,
      mode,
      sourceVersion,
      canonicalSourceDir,
      sourceInventory,
      state,
      allowOverwrite,
    )

    if (command === 'install') {
      results.push({
        ok: true,
        command,
        agents: spec.agents,
        targetDir: spec.targetDir,
        parentExists: spec.parentExists,
        pathValid: true,
        mode: manifest.mode,
        version: manifest.version,
      })
    } else {
      results.push({
        ok: true,
        command,
        agents: spec.agents,
        targetDir: spec.targetDir,
        parentExists: spec.parentExists,
        pathValid: true,
        mode: manifest.mode,
        previousVersion: state.manifest?.version ?? null,
        version: manifest.version,
      })
    }
  }

  return isMulti ? { ok: true, command, agent: 'all', targets: results } : results[0]
}

function hasDuplicateValueFlag(argv, flagName) {
  let count = 0
  for (const arg of argv) {
    if (arg === '--') break
    if (arg === flagName || arg.startsWith(`${flagName}=`)) {
      count += 1
    }
  }
  return count > 1
}

function printHelp() {
  console.log([
    'Usage: design-kit-skill <install|update|status|uninstall> [options]',
    '',
    'Options:',
    '  --agent <name>    Target agent(s): agy (default), claude, codex, or all',
    '  --global          Target global skill dirs (~/.gemini/config/skills, ~/.claude/skills, ~/.agents/skills)',
    '  --project <dir>   Target project skill dirs (.agents/skills or .claude/skills under <dir>; default: cwd)',
    '  --target <dir>    Explicit target directory ending in nobu-design-kit (mutually exclusive)',
    '  --copy            Install by copying files with a manifest (default)',
    '  --link            Install via directory symlink/junction',
    '  --force           Overwrite an existing managed installation on install',
    '  --json            Output machine-readable JSON',
    '  --version         Show tool version',
    '  --help            Show this help message',
  ].join('\n'))
}

function isSameEntrypoint(argvPath, currentPath) {
  try {
    return realpathSync(argvPath) === realpathSync(currentPath)
  } catch {
    return resolve(argvPath) === resolve(currentPath)
  }
}

function printSingleResult(command, result) {
  const agentTag = Array.isArray(result.agents) && result.agents.length > 0 ? ` [${result.agents.join(',')}]` : ''
  if (command === 'status') {
    if (!result.pathValid) {
      console.log(`design-kit-skill:${agentTag} INVALID PATH at ${result.targetDir} (${result.pathIssue})`)
    } else if (!result.installed) {
      const parentNote = result.parentExists ? 'parent ready' : 'parent will be created'
      console.log(
        `design-kit-skill:${agentTag} NOT INSTALLED at ${result.targetDir} (${parentNote}; source v${result.sourceVersion})`,
      )
    } else {
      const syncLabel = result.upToDate ? 'up-to-date' : 'outdated/unmanaged'
      console.log(
        `design-kit-skill:${agentTag} INSTALLED (${result.mode}) v${result.installedVersion ?? 'unknown'} at ${result.targetDir} [${syncLabel}; source v${result.sourceVersion}]`,
      )
    }
  } else if (command === 'uninstall') {
    if (result.removed) {
      console.log(`design-kit-skill:${agentTag} UNINSTALLED from ${result.targetDir}`)
    } else {
      console.log(`design-kit-skill:${agentTag} nothing to uninstall at ${result.targetDir}`)
    }
  } else {
    console.log(
      `design-kit-skill:${agentTag} ${command.toUpperCase()} (${result.mode}) v${result.version} -> ${result.targetDir}`,
    )
  }
}

async function runCli() {
  const rawArgs = process.argv.slice(2)
  if (
    hasDuplicateValueFlag(rawArgs, '--project') ||
    hasDuplicateValueFlag(rawArgs, '--target') ||
    hasDuplicateValueFlag(rawArgs, '--agent')
  ) {
    console.error('design-kit-skill: Duplicate --project, --target, or --agent option is not allowed.')
    process.exitCode = 2
    return
  }

  let parsed
  try {
    parsed = parseArgs({
      args: rawArgs,
      allowPositionals: true,
      options: {
        global: { type: 'boolean', default: false },
        project: { type: 'string' },
        target: { type: 'string' },
        agent: { type: 'string' },
        copy: { type: 'boolean', default: false },
        link: { type: 'boolean', default: false },
        force: { type: 'boolean', default: false },
        json: { type: 'boolean', default: false },
        version: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`design-kit-skill: ${message}`)
    process.exitCode = 2
    return
  }

  const { values, positionals } = parsed
  if (values.version) {
    const version = await getSourceVersion()
    console.log(`design-kit-skill v${version}`)
    return
  }
  if (values.help || positionals.length === 0) {
    printHelp()
    if (positionals.length === 0 && !values.help) {
      process.exitCode = 2
    }
    return
  }
  if (positionals.length > 1) {
    console.error(`design-kit-skill: Unexpected extra arguments: ${positionals.slice(1).join(' ')}`)
    process.exitCode = 2
    return
  }

  const command = positionals[0]
  try {
    const result = await manageSkill(command, {
      global: values.global,
      project: values.project,
      target: values.target,
      agent: values.agent,
      copy: values.copy,
      link: values.link,
      force: values.force,
    })

    if (values.json) {
      console.log(JSON.stringify(result, null, 2))
      return
    }

    if (Array.isArray(result.targets)) {
      for (const item of result.targets) {
        printSingleResult(command, item)
      }
    } else {
      printSingleResult(command, result)
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (values.json) {
      console.log(JSON.stringify({ ok: false, command, error: message }, null, 2))
    } else {
      console.error(`design-kit-skill: ERROR ${message}`)
    }
    process.exitCode = 1
  }
}

const currentFile = fileURLToPath(import.meta.url)
if (process.argv[1] && isSameEntrypoint(process.argv[1], currentFile)) {
  await runCli()
}
