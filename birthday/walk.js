import { walls, furniture } from './layout.js'

const clearance = 0.175
export function walkable(x, z) {
  return (
    x > walls.left + clearance &&
    x < walls.right - clearance &&
    z > walls.back + clearance &&
    z < walls.front - clearance &&
    x * x + z * z > 1.18 ** 2 &&
    !furniture.some(([cx, cz, w, d]) => Math.abs(x - cx) < w + clearance && Math.abs(z - cz) < d + clearance)
  )
}

export function walk(view, side, forward, dt) {
  if (!side && !forward) return
  const speed = (dt * 1.66) / Math.max(1, Math.hypot(side, forward))
  const c = Math.cos(view.yaw),
    s = Math.sin(view.yaw)
  const dx = (side * c - forward * s) * speed,
    dz = (-side * s - forward * c) * speed
  if (walkable(view.x + dx, view.z)) view.x += dx
  if (walkable(view.x, view.z + dz)) view.z += dz
}
