// Developer-only. The browser and static host use the committed lighting data.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { model } from '../residence/model.js'

const dir = mkdtempSync(join(tmpdir(), 'residence-'))
try {
  const { batches, emitters } = model()
  const positions = [],
    indices = [],
    normals = []
  let vertices = 0
  for (const { geometry: g, material: m } of batches) {
    const { position, normal } = g.attributes
    for (const buffer of [position, normal])
      if (!buffer.array.every(Number.isFinite)) throw Error('Invalid ' + m)
    positions.push(Buffer.from(position.array.buffer))
    normals.push(Buffer.from(normal.array.buffer))
    if (!['glass', 'crystal', 'frost', 'light', 'opal'].includes(m)) {
      const index = Uint32Array.from(g.index.array, (v) => vertices + v)
      indices.push(Buffer.from(index.buffer))
    }
    vertices += position.count
  }
  const triCount = indices.reduce((n, a) => n + a.length, 0) / 12
  console.log({ vertices, triCount, lights: emitters.length })
  const data = Buffer.concat([
    Buffer.from(new Uint32Array([vertices, triCount, emitters.length]).buffer),
    ...positions,
    ...normals,
    ...indices,
    Buffer.from(new Float32Array(emitters.flat()).buffer),
  ])
  writeFileSync(join(dir, 'model'), data)
  const exe = join(dir, 'bake')
  execFileSync(process.env.CXX || 'c++', ['-std=c++17', '-O3', '-pthread', 'build/bake.cpp', '-o', exe])
  execFileSync(exe, [process.argv[2] || '512'], { cwd: dir, stdio: 'inherit' })
  const bake = readFileSync(join(dir, 'lighting'))
  if (bake.length !== vertices * 3) throw Error('Incomplete lighting bake')
  writeFileSync('github-pages/residence/lighting.bin', bake)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
