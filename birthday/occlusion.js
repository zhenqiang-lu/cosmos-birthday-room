import * as T from 'three'
import { walls } from './layout.js'

// Low-frequency occlusion for soft corners and shadows underneath furniture.
// Spread the solid volumes once at load time, independently of screen resolution.
export function occlusionVolume() {
  const density = 12
  const low = new T.Vector3(walls.left - 1, -1, walls.back - 1)
  const size = new T.Vector3(walls.right + 1, walls.height + 1, walls.front + 1)
    .sub(low)
    .multiplyScalar(density)
    .ceil()
  const [w, h, d] = size.toArray()
  const data = new Uint8Array(w * h * d)
  function solid(min, max) {
    const a = min.clone().sub(low).multiplyScalar(density).floor().max(new T.Vector3())
    const b = max.clone().sub(low).multiplyScalar(density).ceil().min(size)
    if (a.x >= b.x) return
    for (let z = a.z; z < b.z; z++)
      for (let y = a.y; y < b.y; y++) {
        const i = w * (z * h + y)
        data.fill(255, i + a.x, i + b.x)
      }
  }
  function finish() {
    const scratch = new Uint8Array(Math.max(w, h, d))
    function blur(base, step, n) {
      const radius = 3
      let sum = 0
      for (let i = 0; i < radius; i++) sum += data[base + i * step]
      for (let i = 0; i < n; i++) {
        if (i + radius < n) sum += data[base + (i + radius) * step]
        if (i > radius) sum -= data[base + (i - radius - 1) * step]
        scratch[i] = Math.round(sum / (2 * radius + 1))
      }
      for (let i = 0; i < n; i++) data[base + i * step] = scratch[i]
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let z = 0; z < d; z++) {
        for (let y = 0; y < h; y++) blur(w * (z * h + y), 1, w)
        for (let x = 0; x < w; x++) blur(w * h * z + x, w, h)
      }
      for (let i = 0; i < w * h; i++) blur(i, w * h, d)
    }
    const map = new T.Data3DTexture(data, w, h, d)
    map.format = T.RedFormat
    map.magFilter = map.minFilter = T.LinearFilter
    map.needsUpdate = true
    return {
      occlusion: { value: map },
      low: { value: low },
      dimensions: { value: size.divideScalar(density) },
    }
  }
  return { solid, finish }
}
