import { build } from 'esbuild'
import { cp, mkdir } from 'node:fs/promises'

const out = 'outputs/wechat-game'
await mkdir(out, { recursive: true })
await build({
  entryPoints: ['minigame/entry.js'],
  bundle: true,
  outfile: out + '/game.js',
  format: 'iife',
  target: 'es2019',
  charset: 'utf8',
})
for (const file of ['game.json', 'project.config.json']) await cp('minigame/' + file, out + '/' + file)
await cp('github-pages/assets', out + '/assets', {
  recursive: true,
  filter: (file) => !file.endsWith('.DS_Store'),
})
