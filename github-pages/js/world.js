// Coordinates are in metres. North is -Z, and Y is elevation.
export const names = ['贝壳', '浮木', '石子', '海草', '玻璃瓶', '羽毛']
export const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function random(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
}

export function shore(x, z) {
  return 23 - Math.hypot(x - 19, z + 4) + 0.85 * Math.sin(z * 0.46) + 0.7 * Math.sin(x * 0.61)
}
export function height(x, z) {
  const d = shore(x, z)
  return Math.min(0.53, d * 0.125) + clamp((d - 4) / 8, 0, 1) *
    (1.1 + 0.5 * Math.sin(x * 0.4) + 0.53 * Math.cos(z * 0.32))
}

const rand = random(884)
export const obstacles = []
function palm(x, z, h, lean, sway) {
  obstacles.push({ type: 'palm', x, z, h, lean, sway, r: 0.27 + Math.hypot(lean, sway) * 0.12 })
}
function rock(x, z, r, h) {
  obstacles.push({ type: 'rock', x, z, r, h })
}
palm(3.35, 0.6, 4.35, -1.4, -0.45)
palm(4.8, -1.3, 3.55, 0.6, -0.9)
palm(0.4, -8.2, 4.1, -1.55, 0)
palm(2, -9.6, 5.35, -0.35, 0.7)
palm(4.9, -13, 3.35, 1.25, -0.6)
palm(2.8, 9.4, 4.6, -1.2, 0)
rock(2.98, 1.65, 0.86, 1.1)
rock(2.22, 1.88, 0.49, 0.45)
rock(4.68, -3.5, 1.55, 2.1)
rock(-0.5, -6.7, 0.79, 0.92)
rock(-1.4, -7.5, 0.44, 0.54)
rock(-4.6, -3.4, 0.8, 0.71)
rock(-5.7, -3.9, 0.45, 0.39)
for (let i = 0; i < 82; i++) {
  const x = rand() * 43 - 2, z = rand() * 44 - 26
  if (shore(x, z) < 1.8 || x < 5.8 && z > -15 && z < 11) continue
  if (obstacles.some(o => distance(o, { x, z }) < o.r + 1.6)) continue
  if (i % 2) palm(x, z, 3.4 + rand() * 2.8, rand() * 2.6 - 1.3, rand() * 2 - 1)
  else {
    const r = 0.64 + rand() * 1.42
    rock(x, z, r, r * (0.8 + rand() * 0.9))
  }
}

export function clear(p, margin = 0.29) {
  return shore(p.x, p.z) >= 0.45 &&
    !obstacles.some(o => (o.x - p.x) ** 2 + (o.z - p.z) ** 2 < (o.r + margin) ** 2)
}
export function initialItems() {
  const items = []
  const rng = random(140)
  function add(type, x, z) {
    items.push({ type, x, z, angle: rng() * 6.28, id: items.length })
  }
  add(0, -0.65, 3.84)
  items[0].angle = -0.35
  add(1, 0.86, 1.42)
  add(4, -1.12, 0.1)
  add(2, 1.54, -2.56)
  add(3, -1.65, -2.15)
  add(5, 0.2, -4.4)
  for (let i = 0; i < 420 && items.length < 60; i++) {
    const p = { x: rng() * 46 - 4, z: rng() * 46 - 27 }
    if (clear(p, 0.65) && (p.x > 4 || p.z < -7 || p.z > 8) &&
        items.every(it => distance(p, it) > 2.5)) add(items.length % 6, p.x, p.z)
  }
  return items
}

// Sample short segments for collision, including the irregular coastline.
export function connected(a, b, margin = 0.29) {
  const n = Math.ceil(distance(a, b) / 0.12)
  for (let i = 1; i <= n; i++) {
    if (!clear({ x: a.x + (b.x - a.x) * i / n, z: a.z + (b.z - a.z) * i / n }, margin)) return false
  }
  return true
}

// Only build a route on a ground tap. Open beaches need just a line test.
export function route(from, goal) {
  if (!clear(goal)) return []
  if (connected(from, goal)) return [goal]
  const start = { x: from.x, z: from.z, cost: 0, score: 0, key: 0 }
  const open = [start], best = new Map([[0, 0]])
  while (open.length) {
    let k = 0
    for (let i = 1; i < open.length; i++) if (open[i].score < open[k].score) k = i
    const p = open.splice(k, 1)[0]
    if (best.get(p.key) < p.cost) continue
    if (distance(p, goal) < 0.85 && connected(p, goal)) {
      const path = [goal]
      for (let q = p; q.parent; q = q.parent) {
        if (!connected(q.parent, path[0])) path.unshift(q)
      }
      return path
    }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      if (!i && !j) continue
      const key = p.key + i + j * 256
      const cost = p.cost + (i && j ? Math.SQRT1_2 : 0.5)
      if (best.has(key) && best.get(key) <= cost) continue
      const q = { x: p.x + i * 0.5, z: p.z + j * 0.5, key, cost, parent: p }
      if (!connected(p, q)) continue
      q.score = cost + distance(q, goal)
      best.set(key, cost)
      open.push(q)
    }
  }
  return []
}
