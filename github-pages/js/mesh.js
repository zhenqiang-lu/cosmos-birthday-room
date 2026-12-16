// Assemble a single static triangle buffer per location, including face lighting.
export function mesh(start, bounds) {
  const vertices = [],
    solids = [],
    points = {}
  const solid = (x, z, w, d, h = 1) => solids.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h])
  const spot = (key, x, y, z) => {
    points[key] = [x, y, z]
  }
  const colors = new Map()
  function color(hex) {
    if (!colors.has(hex)) {
      const k = parseInt(hex, 16)
      colors.set(hex, [(k >> 16) / 255, ((k >> 8) & 255) / 255, (k & 255) / 255])
    }
    return colors.get(hex)
  }
  function quad(a, b, c, d, col, light = 1, mode = 0) {
    const rgb = color(col)
    const r = rgb[0] * light,
      g = rgb[1] * light,
      bv = rgb[2] * light
    for (const v of [a, b, c, a, c, d]) vertices.push(v[0], v[1], v[2], r, g, bv, mode)
  }
  function box(x, y, z, w, h, d, col, mode = 0, yaw = 0) {
    const u = Math.cos(yaw),
      v = Math.sin(yaw)
    const pt = (i, j, k) => [
      x + (i * w * u - k * d * v) * 0.5,
      y + j * h * 0.5,
      z + (i * w * v + k * d * u) * 0.5,
    ]
    const a = pt(-1, -1, -1),
      b = pt(1, -1, -1),
      c = pt(1, 1, -1),
      e = pt(-1, 1, -1)
    const f = pt(-1, -1, 1),
      g = pt(1, -1, 1),
      k = pt(1, 1, 1),
      l = pt(-1, 1, 1)
    quad(f, g, k, l, col, 0.94, mode)
    quad(b, a, e, c, col, 0.86, mode)
    quad(a, f, l, e, col, 0.99, mode)
    quad(g, b, c, k, col, 0.77, mode)
    quad(l, k, c, e, col, 1.1, mode)
    quad(a, b, g, f, col, 0.62, mode)
  }
  // A tapered polygonal tube between two points, used for pottery, railings and limbs.
  function rod(a, b, r, col, end = r, n = 10, mode = 0) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2],
      len = Math.hypot(dx, dy, dz)
    const scale = Math.hypot(dx, dz)
    const u = scale ? [dz / scale, 0, -dx / scale] : [1, 0, 0]
    const v = [(dy * u[2]) / len, (dz * u[0] - dx * u[2]) / len, (-dy * u[0]) / len]
    const ring = (p, s, i) =>
      p.map((t, k) => t + s * (u[k] * Math.cos((i * 6.2831853) / n) + v[k] * Math.sin((i * 6.2831853) / n)))
    let p = ring(a, r, 0),
      q = ring(b, end, 0)
    for (let i = 1; i <= n; i++) {
      const m = ring(a, r, i),
        f = ring(b, end, i)
      quad(p, q, f, m, col, 0.88 - 0.18 * Math.cos((i * 6.28) / n), mode)
      if (end) quad(b, b, q, f, col, 1.07, mode)
      if (r) quad(a, a, m, p, col, 0.8, mode)
      p = m
      q = f
    }
  }
  const cyl = (x, y, z, r, h, col, end = r, n = 12, mode = 0) =>
    rod([x, y, z], [x, y + h, z], r, col, end, n, mode)
  // Layered contact shadows, drawn as triangles just above the receiving plane.
  const shade = (x, z, w, d, y = 0) => {
    for (let i = 0; i < 12; i++) {
      const edge = (j) => [
        x + (Math.cos((j * Math.PI) / 6) * w) / 2,
        y + 0.005,
        z + (Math.sin((j * Math.PI) / 6) * d) / 2,
      ]
      const a = [x, y + 0.005, z]
      for (const [p, f] of [
        [a, 0.42],
        [edge(i), 0],
        [edge(i + 1), 0],
      ])
        vertices.push(...p, 0.18, 0.105, 0.093, -1 - f)
    }
  }
  let seed = 321
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  return {
    doors: {},
    signs: [],
    vertices,
    solids,
    points,
    solid,
    spot,
    box,
    quad,
    rod,
    cyl,
    shade,
    random,
    start,
    bounds,
  }
}
