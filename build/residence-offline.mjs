import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const files = {}
for (const file of ['lake.webp', 'oak.webp', 'stone.webp', 'icon.svg', 'lighting.bin']) {
  const content = await readFile('github-pages/residence/' + file)
  const mime = file.endsWith('.webp')
    ? 'image/webp'
    : file.endsWith('.svg')
      ? 'image/svg+xml'
      : 'application/octet-stream'
  files[file] = 'data:' + mime + ';base64,' + content.toString('base64')
}
const { outputFiles } = await build({
  stdin: {
    contents: `import {mountResidence} from './residence/main.js'
      const assets = ${JSON.stringify(files)}
      mountResidence(document.querySelector('main'),name=>assets[name])`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'iife',
  minify: true,
  charset: 'utf8',
})
const css = await readFile('github-pages/styles.css', 'utf8')
const html = (await readFile('github-pages/index.html', 'utf8'))
  .replace('./residence/icon.svg', files['icon.svg'])
  .replace('<link rel="stylesheet" href="./styles.css">', () => '<style>' + css + '</style>')
  .replace(
    '<script type="module" src="./residence/tour.js"></script>',
    () => '<script>' + outputFiles[0].text + '</script>',
  )
await mkdir('outputs', { recursive: true })
await writeFile('outputs/lakeside.html', html)
