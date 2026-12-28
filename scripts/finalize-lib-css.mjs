import { lstat, mkdir, readFile, realpath, writeFile } from 'node:fs/promises'
import { isAbsolute, relative, resolve } from 'node:path'

const rootDir = resolve(import.meta.dirname, '..')
const distLibDir = resolve(rootDir, 'dist-lib')

async function assertSafeOutputDir() {
  const canonicalRoot = await realpath(rootDir)
  const rel = relative(canonicalRoot, distLibDir)
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) {
    throw new Error(`dist-lib must remain inside repository root: ${distLibDir}`)
  }
  try {
    const info = await lstat(distLibDir)
    if (info.isSymbolicLink() || !info.isDirectory()) {
      throw new Error(`Refusing symlinked or non-directory output path: ${distLibDir}`)
    }
  } catch (error) {
    if (!error || error.code !== 'ENOENT') {
      throw error
    }
  }
}

async function assertNotSymlinkIfExists(filePath) {
  try {
    const info = await lstat(filePath)
    if (info.isSymbolicLink() || !info.isFile()) {
      throw new Error(`Refusing symlinked or non-regular output file: ${filePath}`)
    }
  } catch (error) {
    if (!error || error.code !== 'ENOENT') {
      throw error
    }
  }
}

async function main() {
  await assertSafeOutputDir()
  if (process.argv.includes('--preflight')) {
    return
  }

  const tokensPath = resolve(rootDir, 'src/styles/tokens.css')
  const basePath = resolve(rootDir, 'src/styles/base.css')
  const componentsPath = resolve(distLibDir, 'components.css')

  const compInfo = await lstat(componentsPath)
  if (compInfo.isSymbolicLink() || !compInfo.isFile()) {
    throw new Error(`Expected regular non-symlink components.css: ${componentsPath}`)
  }

  const [tokensCss, baseCss, rawComponentsCss] = await Promise.all([
    readFile(tokensPath, 'utf8'),
    readFile(basePath, 'utf8'),
    readFile(componentsPath, 'utf8'),
  ])

  const componentsCss = rawComponentsCss.replace(/\/\*\$vite\$:\d+\*\//g, '').trimEnd()

  const bundle = [
    '/* Design Kit Tokens */',
    tokensCss.trimEnd(),
    '',
    '/* Design Kit Base Styles */',
    baseCss.trimEnd(),
    '',
    '/* Design Kit UI Components */',
    componentsCss,
    '',
  ].join('\n')

  await mkdir(distLibDir, { recursive: true })
  const outputs = [
    [resolve(distLibDir, 'tokens.css'), tokensCss],
    [resolve(distLibDir, 'base.css'), baseCss],
    [resolve(distLibDir, 'components.css'), `${componentsCss}\n`],
    [resolve(distLibDir, 'styles.css'), bundle],
  ]
  for (const [outPath] of outputs) {
    await assertNotSymlinkIfExists(outPath)
  }
  await Promise.all(outputs.map(([outPath, content]) => writeFile(outPath, content, 'utf8')))
  console.log('Generated dist-lib/styles.css, dist-lib/tokens.css, and dist-lib/base.css')
}

await main()
