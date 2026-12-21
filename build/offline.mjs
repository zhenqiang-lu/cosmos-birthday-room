import { build } from 'esbuild'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'

const types = { '.wav': 'audio/wav', '.png': 'image/png', '.jpg': 'image/jpeg' }
const assets = {}
const root = 'github-pages/'
for (const file of await readdir(root + 'assets', { recursive: true })) {
  const type = types[extname(file)]
  if (!type) continue
  const data = await readFile(root + 'assets/' + file)
  assets[file] = 'data:' + type + ';base64,' + data.toString('base64')
}
const { outputFiles } = await build({
  stdin: {
    contents: `
  import {mountGame} from './github-pages/js/main.js'
  const assets=${JSON.stringify(assets)}
  mountGame(document.querySelector('canvas'),file=>assets[file])
`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'iife',
  charset: 'utf8',
  target: 'es2019',
})
const css = await readFile('build/legacy/styles.css', 'utf8')
const html = (await readFile('build/legacy/index.html', 'utf8'))
  .replaceAll('./assets/icon.png', assets['icon.png'])
  .replace('<link rel="stylesheet" href="./styles.css">', () => '<style>' + css + '</style>')
  .replace(
    '<script type="module" src="./js/boot.js"></script>',
    () => '<script>' + outputFiles[0].text + '</script>',
  )
await mkdir('outputs', { recursive: true })
await writeFile('outputs/salary3000.html', html)
