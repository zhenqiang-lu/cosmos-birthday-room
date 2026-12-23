// Metric plan. North is -Z, east is +X. External dimensions include the shell.
export const width = 20,
  depth = 12,
  height = 3.1,
  shell = 0.16
export const eye = 1.53
export const walls = []
export const openings = []
export const glazing = []

// Solid segments, door jambs and collision extents all derive from the same runs.
function run(axis, offset, start, end, holes = [], thickness = 0.12, exterior = false) {
  let cursor = start
  for (const [from, to] of [...holes, [end, end]]) {
    if (from > cursor) walls.push({ axis, offset, from: cursor, to: from, thickness, exterior })
    if (to > from) (exterior ? glazing : openings).push({ axis, offset, from, to, thickness })
    cursor = to
  }
}
run(
  'x',
  0.08,
  0,
  20,
  [
    [0.5, 3.9],
    [5, 6.33],
    [7.45, 10.06],
    [10.78, 13.4],
    [14.36, 15.66],
  ],
  shell,
  true,
)
run(
  'x',
  11.92,
  0,
  20,
  [
    [0.48, 7.13],
    [7.38, 15.36],
    [16.08, 19.53],
  ],
  shell,
  true,
)
run('z', 0.08, 0.16, 11.84, [[6.45, 11.52]], shell, true)
run(
  'z',
  19.92,
  0.16,
  11.84,
  [
    [5.17, 7.52],
    [8.6, 11.54],
  ],
  shell,
  true,
)
// Bedroom wing and wet rooms
run('x', 4.55, 0.16, 13.76, [
  [2.94, 4.01],
  [7.34, 8.34],
  [10.67, 11.67],
])
run('z', 4.28, 0.16, 4.49, [[3.12, 4.16]])
run('x', 2.47, 4.34, 7.04, [[5.21, 6.17]])
for (const x of [7.1, 10.43, 13.76]) run('z', x, 0.16, 4.49)
run('x', 3.3, 13.82, 19.84, [
  [14.05, 15.02],
  [16.74, 18.04],
  [18.56, 19.6],
])
run('z', 16.35, 0.16, 3.24)
// The windowless north-east bay has two independent doors off the foyer.
run('z', 18.43, 0.16, 3.24, [], 0.1)
// Freestanding media wall. No cross-wall between dining and lounge.
run('x', 6.02, 1.56, 6.98)
run('x', 4.55, 15.66, 19.84)
run('z', 15.72, 4.61, 11.84, [
  [6.28, 7.66],
  [10.37, 11.67],
])
run('x', 8, 15.78, 19.84)

// Vertical lens shift frames the low furniture without tilting vertical edges.
const framing = [
  [0.094, 1],
  [0.072, 1],
  [0.094, 0.94],
  [0.133, 0.9],
  [0.105, 0.96],
  [0.082, 0.99],
  [0.09, 0.83],
  [0.213, 0.79],
  [0.12, 0.92],
  [0.12, 0.92],
  [0.19, 0.82],
  [0.108, 0.91],
  [0.057, 0.93],
  [0.061, 0.92],
]
export const rooms = [
  // label, floor-plan bounds, standing position, target on the horizontal plane
  ['客厅', [0, 6.02, 7.12, 12], [0.81, 7.62], [9, 9.06]],
  ['餐厅', [7.12, 6.02, 11.28, 12], [10.98, 6.52], [8.2, 9.2]],
  ['西厨岛台', [11.28, 6.02, 15.72, 12], [11.34, 11.12], [13.84, 8.94]],
  ['中厨', [15.72, 4.55, 20, 8], [15.86, 6.98], [18.9, 5.93]],
  ['茶室', [15.72, 8, 20, 12], [16.13, 11.04], [18.42, 9.67]],
  ['主卧', [0, 0, 4.28, 4.55], [3.67, 3.92], [1.16, 2.07]],
  ['衣帽间', [4.28, 2.47, 7.1, 4.55], [4.36, 3.41], [6.5, 3.86]],
  ['主卫', [4.28, 0, 7.1, 2.47], [5.73, 2.38], [5.46, 0.36]],
  ['次卧一', [7.1, 0, 10.43, 4.55], [7.74, 4.09], [9.05, 1.79]],
  ['次卧二', [10.43, 0, 13.76, 4.55], [11.1, 4.09], [12.38, 1.79]],
  ['公卫', [13.76, 0, 16.35, 3.3], [14.55, 3.04], [15.25, 0.54]],
  ['储物间', [18.43, 0, 20, 3.3], [18.91, 3.04], [19.37, 0.7]],
  ['玄关', [13.76, 3.3, 20, 4.55], [19.42, 3.67], [15.74, 4.35]],
  ['藏酒室', [16.35, 0, 18.43, 3.3], [17.39, 3.09], [17.39, 0.34]],
].map(([name, bounds, [x, z], [u, v]], i) => ({
  name,
  bounds,
  x,
  z,
  yaw: Math.atan2(x - u, z - v),
  pitch: 0,
  shift: framing[i][0],
  zoom: framing[i][1],
}))

export const furniture = []
function block(x, z, w, d) {
  furniture.push([x, z, w, d])
}
block(17.77, 4.35, 3.38, 0.29)
block(0.44, 5.29, 0.56, 1.36)
block(4.26, 6.37, 5.36, 0.63)
block(4.19, 10.01, 4.25, 1.08)
block(5.47, 9.17, 1.29, 1.69)
block(4.04, 8.41, 1.8, 1.04)
block(2.26, 8.74, 0.96, 1.01)
block(1.06, 10.95, 0.64, 0.64)
block(6.72, 10.24, 0.62, 0.62)
block(9.1, 9.1, 2.21, 3.18)
block(9.43, 4.89, 1.79, 0.6)
block(12.96, 9.08, 1.09, 2.99)
block(12.1, 9.14, 0.56, 2.34)
block(15.34, 9.02, 0.64, 2.68)
block(17.85, 4.97, 3.99, 0.72)
block(19.52, 6.26, 0.64, 3.36)
block(18.53, 7.595, 1.26, 0.64)
block(17.98, 9.97, 2.14, 2.07)
block(18.11, 8.32, 2.53, 0.47)
block(19.31, 10.99, 0.59, 0.59)
block(1.37, 2.2, 2.33, 2.13)
for (const z of [0.71, 3.7]) block(0.65, z, 0.74, 0.62)
block(3.76, 0.64, 0.78, 0.74)
block(4.65, 2.82, 0.62, 0.5)
block(6.73, 3.5, 0.62, 1.92)
block(5.65, 4.29, 2.62, 0.37)
block(4.66, 1.54, 0.64, 1.23)
block(6.5, 1.85, 0.63, 0.74)
block(5.17, 0.61, 1.5, 0.77)
block(6.64, 0.6, 0.71, 0.82)
for (const x of [7.1, 10.43]) {
  block(x + 2.17, 1.94, 2.14, 1.66)
  for (const z of [0.69, 3.22]) block(x + 2.94, z, 0.5, 0.47)
  block(x + 2.13, 4.16, 2.04, 0.62)
  block(x + 0.347, 0.95, 0.53, 1.51)
}
block(15.96, 2.44, 0.63, 1.32)
block(15.87, 1.32, 0.78, 0.46)
block(14.36, 0.65, 1, 0.92)
// Tasting counter, side racks and the retracted glass door leaves.
block(17.39, 0.47, 1.96, 0.62)
block(16.55, 1.99, 0.28, 2.43)
block(18.21, 1.99, 0.34, 2.43)
block(16.63, 3.25, 0.43, 0.09)
block(18.16, 3.25, 0.43, 0.09)
block(19.16, 0.4, 1.32, 0.48)
block(19.625, 1.94, 0.43, 2.57)
export const obstacles = [...furniture]
for (const { axis, offset, from, to, thickness } of walls) {
  const c = (from + to) / 2,
    length = to - from
  obstacles.push(axis === 'x' ? [c, offset, length, thickness] : [offset, c, thickness, length])
}
export function walkable(x, z) {
  const radius = 0.18,
    edge = shell + radius + 0.105
  return (
    x > edge &&
    x < width - edge &&
    z > edge &&
    z < depth - edge &&
    !obstacles.some(
      ([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + radius && Math.abs(z - cz) < d / 2 + radius,
    )
  )
}
// In YXZ, positive yaw looks left and positive pitch looks up. Pointer
// coordinates increase to the right and down, so both deltas are negated.
export function look(view, dx, dy, viewportHeight) {
  const speed = 2.1 / (Math.min(910, Math.max(1, viewportHeight)) * view.zoom)
  view.yaw -= dx * speed
  view.pitch = Math.max(-1.37, Math.min(1.37, view.pitch - dy * speed))
}
export function walk(view, side, forward, dt) {
  if (!side && !forward) return
  const step = (1.72 * Math.max(0, Math.min(0.065, dt))) / Math.max(1, Math.hypot(side, forward))
  const c = Math.cos(view.yaw),
    s = Math.sin(view.yaw)
  const x = view.x + step * (side * c - forward * s),
    z = view.z - step * (side * s + forward * c)
  if (walkable(x, view.z)) view.x = x
  if (walkable(view.x, z)) view.z = z
}
export function locationAt({ x, z }) {
  return rooms.find(({ bounds: [x1, z1, x2, z2] }) => x >= x1 && x < x2 && z >= z1 && z < z2)?.name ?? '走廊'
}
