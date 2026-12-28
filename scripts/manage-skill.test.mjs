import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, stat, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { promisify } from 'node:util'
import { manageSkill } from './manage-skill.mjs'

const execFileAsync = promisify(execFile)
const CLI_PATH = resolve(process.cwd(), 'scripts/manage-skill.mjs')

async function withTempDir(fn) {
  const dir = await mkdtemp(resolve(tmpdir(), 'design-kit-skill-test-'))
  try {
    return await fn(dir)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

test('install -> status -> update -> uninstall lifecycle in project copy mode', async () => {
  await withTempDir(async (dir) => {
    const installed = await manageSkill('install', { project: dir })
    assert.equal(installed.ok, true)
    assert.equal(installed.mode, 'copy')
    assert.equal(installed.targetDir, resolve(dir, '.agents/skills/nobu-design-kit'))

    const manifestRaw = await readFile(resolve(installed.targetDir, '.design-kit-skill.json'), 'utf8')
    const manifest = JSON.parse(manifestRaw)
    assert.equal(manifest.schemaVersion, 1)
    assert.equal(manifest.name, 'nobu-design-kit')
    assert.equal(manifest.version, installed.version)
    assert.ok(Array.isArray(manifest.files) && manifest.files.includes('SKILL.md'))

    const skillStat = await stat(resolve(installed.targetDir, 'SKILL.md'))
    assert.equal(skillStat.isFile(), true)

    const st = await manageSkill('status', { project: dir })
    assert.equal(st.installed, true)
    assert.equal(st.upToDate, true)
    assert.equal(st.mode, 'copy')

    // Simulate outdated manifest version and verify status + update
    manifest.version = '0.1.0'
    await writeFile(resolve(installed.targetDir, '.design-kit-skill.json'), JSON.stringify(manifest), 'utf8')
    const outdated = await manageSkill('status', { project: dir })
    assert.equal(outdated.upToDate, false)
    assert.equal(outdated.installedVersion, '0.1.0')

    const updated = await manageSkill('update', { project: dir })
    assert.equal(updated.previousVersion, '0.1.0')
    assert.equal(updated.version, installed.version)

    const removed = await manageSkill('uninstall', { project: dir })
    assert.equal(removed.removed, true)

    const after = await manageSkill('status', { project: dir })
    assert.equal(after.installed, false)
  })
})

test('refuses unmanaged directories, forged manifests, and unexpected user files even with --force', async () => {
  await withTempDir(async (dir) => {
    const targetDir = resolve(dir, '.agents/skills/nobu-design-kit')
    await mkdir(targetDir, { recursive: true })
    await writeFile(resolve(targetDir, 'custom.txt'), 'keep me', 'utf8')

    // Unmanaged directory without manifest
    await assert.rejects(() => manageSkill('install', { project: dir, force: true }), /unmanaged/i)
    await assert.rejects(() => manageSkill('update', { project: dir, force: true }), /unmanaged/i)
    await assert.rejects(() => manageSkill('uninstall', { project: dir, force: true }), /unmanaged/i)

    // Forged name-only manifest without schemaVersion/files
    await writeFile(resolve(targetDir, '.design-kit-skill.json'), JSON.stringify({ name: 'nobu-design-kit' }), 'utf8')
    const forgedStatus = await manageSkill('status', { project: dir })
    assert.equal(forgedStatus.mode, 'unmanaged')
    await assert.rejects(() => manageSkill('uninstall', { project: dir, force: true }), /unmanaged/i)
    assert.equal(await readFile(resolve(targetDir, 'custom.txt'), 'utf8'), 'keep me')
  })
})

test('protects extra user files inside a managed copy directory', async () => {
  await withTempDir(async (dir) => {
    const installed = await manageSkill('install', { project: dir })
    await writeFile(resolve(installed.targetDir, 'user-notes.md'), 'do not delete', 'utf8')

    const status = await manageSkill('status', { project: dir })
    assert.equal(status.mode, 'unmanaged')
    assert.equal(status.upToDate, false)

    await assert.rejects(() => manageSkill('update', { project: dir }), /unmanaged|modified/i)
    await assert.rejects(() => manageSkill('uninstall', { project: dir }), /unmanaged|modified/i)
    assert.equal(await readFile(resolve(installed.targetDir, 'user-notes.md'), 'utf8'), 'do not delete')
  })
})

test('rejects forbidden targets, non-leaf --target, and conflicting flags', async () => {
  await withTempDir(async (dir) => {
    await assert.rejects(() => manageSkill('install', { target: dir, force: true }), /leaf must be "nobu-design-kit"/i)
    await assert.rejects(() => manageSkill('install', { target: resolve(dir, 'other-name'), force: true }), /leaf must be "nobu-design-kit"/i)
    await assert.rejects(() => manageSkill('install', { global: true, project: dir }), /at most one/i)
    await assert.rejects(() => manageSkill('install', { project: dir, copy: true, link: true }), /both --copy and --link/i)
    await assert.rejects(() => manageSkill('install', { project: '   ' }), /non-empty/i)

    await assert.rejects(
      execFileAsync(process.execPath, [CLI_PATH, 'status', '--project', dir, '--project', dir]),
      /Duplicate --project/i,
    )
    await assert.rejects(
      execFileAsync(process.execPath, [CLI_PATH, 'status', '--project', dir, 'extra-arg']),
      /Unexpected extra arguments/i,
    )
    await assert.rejects(
      execFileAsync(process.execPath, [CLI_PATH, 'status', '--global'], {
        env: { ...process.env, DESIGN_KIT_SKILL_HOME: 'relative/path' },
      }),
      /absolute path/i,
    )
  })
})

test('rejects symlinked ancestors and unrelated symlinks when symlinks are permitted', async (t) => {
  await withTempDir(async (dir) => {
    const realShared = resolve(dir, 'shared-skills')
    const otherTarget = resolve(dir, 'unrelated-dir')
    await mkdir(realShared, { recursive: true })
    await mkdir(otherTarget, { recursive: true })
    await mkdir(resolve(dir, '.agents'), { recursive: true })

    const linkType = process.platform === 'win32' ? 'junction' : 'dir'
    try {
      await symlink(realShared, resolve(dir, '.agents/skills'), linkType)
    } catch (error) {
      if (error && (error.code === 'EPERM' || error.code === 'EACCES')) {
        t.skip('Symlink/junction creation not permitted in this environment')
        return
      }
      throw error
    }

    await assert.rejects(() => manageSkill('status', { project: dir }), /symlinked parent/i)

    // Also verify unrelated symlink at target leaf is treated as unmanaged
    const proj2 = resolve(dir, 'proj2')
    await mkdir(resolve(proj2, '.agents/skills'), { recursive: true })
    await symlink(otherTarget, resolve(proj2, '.agents/skills/nobu-design-kit'), linkType)
    const st = await manageSkill('status', { project: proj2 })
    assert.equal(st.mode, 'unmanaged')
    assert.equal(st.upToDate, false)
    await assert.rejects(() => manageSkill('uninstall', { project: proj2 }), /unmanaged/i)
  })
})

test('uninstall on missing target is a clean no-op', async () => {
  await withTempDir(async (dir) => {
    const result = await manageSkill('uninstall', { project: dir })
    assert.equal(result.ok, true)
    assert.equal(result.removed, false)
    assert.equal(result.reason, 'not-installed')
  })
})

test('rejects Windows drive-qualified/colon manifest paths, missing SKILL.md, personal manifest entries, and unexpected empty dirs', async () => {
  await withTempDir(async (dir) => {
    const installed = await manageSkill('install', { project: dir })
    const manifestPath = resolve(installed.targetDir, '.design-kit-skill.json')
    const baseManifest = JSON.parse(await readFile(manifestPath, 'utf8'))

    // 1. Drive-qualified / colon path in manifest must be rejected as unmanaged
    const driveManifest = { ...baseManifest, files: [...baseManifest.files, 'C:/evil.txt', 'D:foo.txt'] }
    await writeFile(manifestPath, JSON.stringify(driveManifest), 'utf8')
    assert.equal((await manageSkill('status', { project: dir })).mode, 'unmanaged')
    await assert.rejects(() => manageSkill('uninstall', { project: dir }), /unmanaged/i)

    // 2. Missing SKILL.md on disk (even if omitted from manifest) must be rejected
    await rm(resolve(installed.targetDir, 'SKILL.md'))
    const noSkillManifest = { ...baseManifest, files: baseManifest.files.filter(f => f !== 'SKILL.md') }
    await writeFile(manifestPath, JSON.stringify(noSkillManifest), 'utf8')
    assert.equal((await manageSkill('status', { project: dir })).mode, 'unmanaged')

    // 3. Re-install cleanly, then test personal file declared in schema-valid manifest
    await rm(installed.targetDir, { recursive: true, force: true })
    await manageSkill('install', { project: dir })
    await writeFile(resolve(installed.targetDir, 'personal.txt'), 'keep me', 'utf8')
    const personalManifest = { ...baseManifest, files: [...baseManifest.files, 'personal.txt'].sort() }
    await writeFile(manifestPath, JSON.stringify(personalManifest), 'utf8')
    const stPersonal = await manageSkill('status', { project: dir })
    assert.equal(stPersonal.mode, 'unmanaged')
    assert.equal(stPersonal.upToDate, false)
    await assert.rejects(() => manageSkill('uninstall', { project: dir }), /unmanaged/i)
    assert.equal(await readFile(resolve(installed.targetDir, 'personal.txt'), 'utf8'), 'keep me')

    // 4. Re-install cleanly, then test unexpected empty directory
    await rm(installed.targetDir, { recursive: true, force: true })
    await manageSkill('install', { project: dir })
    await mkdir(resolve(installed.targetDir, 'extra-empty-dir'))
    const stEmptyDir = await manageSkill('status', { project: dir })
    assert.equal(stEmptyDir.mode, 'unmanaged')
    await assert.rejects(() => manageSkill('uninstall', { project: dir }), /unmanaged/i)
  })
})

test('rejects incomplete subset copies and user-edited SKILL.md contents', async () => {
  await withTempDir(async (dir) => {
    // 1. Incomplete subset copy (e.g. missing references/tokens-cheatsheet.md in both disk and manifest)
    const installed = await manageSkill('install', { project: dir })
    const manifestPath = resolve(installed.targetDir, '.design-kit-skill.json')
    const baseManifest = JSON.parse(await readFile(manifestPath, 'utf8'))
    const droppedFile = 'references/tokens-cheatsheet.md'
    await rm(resolve(installed.targetDir, droppedFile))
    const subsetHashes = { ...baseManifest.fileHashes }
    delete subsetHashes[droppedFile]
    const subsetManifest = {
      ...baseManifest,
      files: baseManifest.files.filter(f => f !== droppedFile),
      fileHashes: subsetHashes,
    }
    await writeFile(manifestPath, JSON.stringify(subsetManifest), 'utf8')
    const subsetStatus = await manageSkill('status', { project: dir })
    assert.equal(subsetStatus.mode, 'unmanaged')
    assert.equal(subsetStatus.upToDate, false)
    await assert.rejects(() => manageSkill('update', { project: dir }), /unmanaged|modified/i)
    await assert.rejects(() => manageSkill('uninstall', { project: dir }), /unmanaged|modified/i)

    // 2. User-edited SKILL.md content (without manifest update, and with forged manifest hash)
    await rm(installed.targetDir, { recursive: true, force: true })
    await manageSkill('install', { project: dir })
    const skillMdPath = resolve(installed.targetDir, 'SKILL.md')
    await writeFile(skillMdPath, '# Customized by user\n', 'utf8')
    const editedStatus = await manageSkill('status', { project: dir })
    assert.equal(editedStatus.mode, 'unmanaged')
    assert.equal(editedStatus.upToDate, false)
    await assert.rejects(() => manageSkill('install', { project: dir, force: true }), /unmanaged|modified/i)
    await assert.rejects(() => manageSkill('update', { project: dir }), /unmanaged|modified/i)
    await assert.rejects(() => manageSkill('uninstall', { project: dir }), /unmanaged|modified/i)
    assert.equal(await readFile(skillMdPath, 'utf8'), '# Customized by user\n')
  })
})

test('CLI subprocess supports --version, --global with DESIGN_KIT_SKILL_HOME, and --json status', async () => {
  await withTempDir(async (homeDir) => {
    const verRes = await execFileAsync(process.execPath, [CLI_PATH, '--version'])
    assert.match(verRes.stdout.trim(), /^design-kit-skill v\d+\.\d+\.\d+$/)

    const env = { ...process.env, DESIGN_KIT_SKILL_HOME: homeDir }
    await execFileAsync(process.execPath, [CLI_PATH, 'install', '--global', '--json'], { env })
    const statusRes = await execFileAsync(process.execPath, [CLI_PATH, 'status', '--global', '--json'], { env })
    const parsed = JSON.parse(statusRes.stdout)
    assert.equal(parsed.installed, true)
    assert.equal(parsed.upToDate, true)
    assert.equal(parsed.targetDir, resolve(homeDir, 'nobu-design-kit'))

    await execFileAsync(process.execPath, [CLI_PATH, 'uninstall', '--global', '--json'], { env })
    const afterRes = await execFileAsync(process.execPath, [CLI_PATH, 'status', '--global', '--json'], { env })
    assert.equal(JSON.parse(afterRes.stdout).installed, false)
  })
})
