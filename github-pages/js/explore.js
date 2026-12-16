import { clamp } from './game.js'

// Coordinates are metres. The camera faces -Z at yaw zero.
export function spawn(world) {
  const [x, z, yaw = 0, pitch = -0.15] = world.start
  return { x, z, yaw, pitch, height: world.height || 1.55, step: 0, bob: 0 }
}
const radius = 0.205
export function clear(world, x, z) {
  const [l, r, b, f] = world.bounds
  if (x < l + radius || x > r - radius || z < b + radius || z > f - radius) return false
  for (const [x0, x1, z0, z1] of world.solids) {
    const dx = x - clamp(x, x0, x1),
      dz = z - clamp(z, z0, z1)
    if (dx * dx + dz * dz < radius * radius) return false
  }
  return true
}
export function walk(world, cam, side, forward, dt, steady = false) {
  const sin = Math.sin(cam.yaw),
    cos = Math.cos(cam.yaw)
  const speed = (2.25 * dt) / Math.max(1, Math.hypot(side, forward))
  const dx = (side * cos + forward * sin) * speed,
    dz = (side * sin - forward * cos) * speed
  const n = Math.max(1, Math.ceil(speed / 0.07))
  let beforeX = cam.x,
    beforeZ = cam.z
  for (let i = 0; i < n; i++) {
    if (clear(world, cam.x + dx / n, cam.z)) cam.x += dx / n
    if (clear(world, cam.x, cam.z + dz / n)) cam.z += dz / n
  }
  const distance = Math.hypot(cam.x - beforeX, cam.z - beforeZ)
  cam.step += distance * 6.5
  cam.bob = steady ? 0 : distance > 0.0001 ? Math.sin(cam.step) * 0.026 : cam.bob * Math.max(0, 1 - dt * 14)
  return distance
}
export function view(cam, w, h) {
  const a = Math.sin(cam.yaw),
    b = Math.cos(cam.yaw),
    p = Math.sin(cam.pitch),
    q = Math.cos(cam.pitch)
  const sy = clamp((0.93 * h) / w, 0.47, 0.86)
  return {
    matrix: [b, -a * p, a * q, 0, q, p, a, b * p, -b * q],
    eye: [cam.x, cam.height + cam.bob, cam.z],
    sx: (sy * w) / h,
    sy,
  }
}
export function project(camera, point, w, h) {
  const { eye, matrix: m, sx, sy } = camera
  const x = point[0] - eye[0],
    y = point[1] - eye[1],
    z = point[2] - eye[2]
  const depth = x * m[2] + y * m[5] + z * m[8]
  if (depth < 0.08) return null
  return {
    x: w * (0.5 + (0.5 * (x * m[0] + z * m[6])) / depth / sx),
    y: h * (0.5 - (0.5 * (x * m[1] + y * m[4] + z * m[7])) / depth / sy),
    distance: Math.hypot(x, z),
    depth,
  }
}
export function sight(world, cam, target) {
  const dx = target[0] - cam.x,
    dz = target[2] - cam.z
  for (const [l, r, b, f, height] of world.solids) {
    if (height < 1.25) continue
    const x0 = (l - cam.x) / (dx || 1e-8),
      x1 = (r - cam.x) / (dx || 1e-8)
    const z0 = (b - cam.z) / (dz || 1e-8),
      z1 = (f - cam.z) / (dz || 1e-8)
    if (Math.max(0, Math.min(x0, x1), Math.min(z0, z1)) < Math.min(0.98, Math.max(x0, x1), Math.max(z0, z1)))
      return false
  }
  return true
}

// Only generated on a tap. Find a reachable approach point even with a chair between us and the desk.
export function approach(world, cam, point) {
  const step = 0.18,
    open = [{ x: cam.x, z: cam.z, i: 0, j: 0 }],
    seen = new Set(['0,0'])
  for (let k = 0; k < open.length; k++) {
    const t = open[k]
    if (Math.hypot(t.x - point[0], t.z - point[2]) < 1.48 && sight(world, t, point)) {
      const path = []
      for (let p = t; p.prev; p = p.prev) path.push(p)
      return path.reverse()
    }
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, -1],
      [-1, 1],
      [1, -1],
    ]) {
      const i = t.i + di,
        j = t.j + dj,
        key = i + ',' + j
      if (seen.has(key)) continue
      const x = cam.x + i * step,
        z = cam.z + j * step
      if (!clear(world, x, z) || !clear(world, (t.x + x) / 2, (t.z + z) / 2)) continue
      seen.add(key)
      open.push({ x, z, i, j, prev: t })
    }
  }
  return null
}
