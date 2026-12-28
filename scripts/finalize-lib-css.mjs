import { copyFile, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const rootDir = resolve(import.meta.dirname, '..')
const distLibDir = resolve(rootDir, 'dist-lib')
const tokensPath = resolve(rootDir, 'src/styles/tokens.css')
const basePath = resolve(rootDir, 'src/styles/base.css')
const componentsPath = resolve(distLibDir, 'components.css')

await copyFile(tokensPath, resolve(distLibDir, 'tokens.css'))
await copyFile(basePath, resolve(distLibDir, 'base.css'))

const [tokensCss, baseCss, componentsCss] = await Promise.all([
  readFile(tokensPath, 'utf8'),
  readFile(basePath, 'utf8'),
  readFile(componentsPath, 'utf8'),
])

const bundle = [
  '/* Design Kit Tokens */',
  tokensCss.trimEnd(),
  '',
  '/* Design Kit Base Styles */',
  baseCss.trimEnd(),
  '',
  '/* Design Kit UI Components */',
  componentsCss.trimEnd(),
  '',
].join('\n')

await writeFile(resolve(distLibDir, 'styles.css'), bundle, 'utf8')
console.log('Generated dist-lib/styles.css, dist-lib/tokens.css, and dist-lib/base.css')
