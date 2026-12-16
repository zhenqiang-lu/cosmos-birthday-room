import { random, height, obstacles, shore, clamp } from './world.js'

const { sin, cos, PI } = Math
const tau = PI * 2
const rgb = c => [(c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255]
const tint = (c, f) => c.map(v => v * f)
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const plus = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z]
const radial = (p, a, r, y) => plus(p, cos(a) * r, y, sin(a) * r)
const ground = (x, z, dy = 0) => [x, height(x, z) + dy, z]

class Mesh {
  constructor(seed) {
    this.rand = random(seed)
    this.data = []
  }
  vertex(p, c) {
    this.data.push(p[0], p[1], p[2], c[0], c[1], c[2])
  }
  tri(a, b, c, col) {
    this.vertex(a, col)
    this.vertex(b, col)
    this.vertex(c, col)
  }
  quad(a, b, c, d, col) {
    this.tri(a, b, c, col)
    this.tri(a, c, d, col)
  }
  // Tapered, faceted rings with light from the upper left.
  rings(rings, col, jitter = 0) {
    const n = rings[0].length
    for (let i = 1; i < rings.length; i++) {
      const lo = rings[i - 1], hi = rings[i]
      for (let k = 0; k < n; k++) {
        const j = (k + 1) % n
        const light = 0.75 + 0.33 * i / (rings.length - 1) -
          0.135 * cos(tau * (k + 0.5) / n + 0.45) + jitter * (this.rand() - 0.5)
        this.quad(lo[k], lo[j], hi[j], hi[k], tint(col, light))
      }
    }
  }
  oval(p, rx, ry, rz, col, n = 7, rough = 0.12) {
    const ring = (r, h, offset) => Array.from({ length: n }, (_, i) => {
      const a = tau * (i + offset) / n
      const f = r * (1 + rough * (this.rand() - 0.5))
      return plus(p, cos(a) * rx * f, (h + rough * r * (this.rand() - 0.5)) * ry, sin(a) * rz * f)
    })
    this.rings([ring(0, -1, 0), ring(0.88, -0.46, 0), ring(1, 0.18, 0.18),
      ring(0.69, 0.78, 0.34), ring(0, 1, 0)], col, 0.09)
  }
}

function palm(m, o) {
  const { x, z, h, lean, sway } = o
  const base = ground(x, z, -0.13)
  const trunk = t => plus(base, lean * t * t, h * t, sway * t * t)
  const ring = (t, r) => Array.from({ length: 8 }, (_, k) => radial(trunk(t), k * PI / 4, r, 0))
  for (let i = 0; i < 13; i++) {
    const r = 0.245 - i * 0.008 + (i === 0 ? 0.09 : 0)
    m.rings([ring(i / 13, r), ring((i + 1) / 13, r * 0.86)], tint(rgb(0xa96841), 0.84 + i * 0.017), 0.05)
  }
  const top = trunk(1)
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4 + x
    const high = i % 3, len = (2.45 - high * 0.32) * (0.9 + m.rand() * 0.23)
    const color = rgb([0x228359, 0x4eac4d, 0x90c93e][high])
    const spine = t => radial(top, a, t * len, (1.22 + high * 0.29) * sin(t * 2.18) - t * t * (1.91 - 0.54 * high))
    const edge = (t, side, scale) => {
      const w = Math.pow(Math.max(0, sin(t * PI)), 0.7) * 0.44 * scale
      return radial(spine(t), a + side * PI / 2, w, -w * 0.58)
    }
    for (let j = 0; j < 9; j++) {
      const u = j / 9, v = (j + 1) / 9
      for (const s of [-1, 1]) {
        const col = tint(color, (s < 0 ? 0.86 : 1.08) + u * 0.08)
        const notch = (j + i) % 3 === 0 ? 0.29 : 0.91
        m.quad(spine(u), edge(u, s, notch), edge(v, s, 1), spine(v), col)
      }
    }
  }
  for (let i = 0; i < 4; i++) m.oval(radial(top, i * 1.6, 0.24, -0.22), 0.17, 0.21, 0.17, rgb(0x885427), 6)
}

function plant(m, p, size, bright) {
  const color = rgb(bright ? 0x9fcb43 : 0x39a358)
  for (let j = 0; j < 9; j++) {
    const a = j * 2.4, r = size * (0.45 + m.rand() * 0.6)
    const mid = radial(p, a, r * 0.42, size * 0.47)
    const tip = radial(p, a, r, size * (0.21 + m.rand() * 0.93))
    for (const s of [-1, 1]) {
      const e = radial(mid, a + s * PI / 2, size * 0.16, -size * 0.085)
      m.quad(p, e, tip, mid, tint(color, 0.85 + s * 0.13 + 0.24 * m.rand()))
    }
  }
}

export function terrain() {
  const m = new Mesh(253)
  const sand = rgb(0xffdfaa), grass = rgb(0xa4d45e)
  const point = (x, z) => {
    const d = shore(x, z)
    const w = clamp((d - 5.55 + 0.47 * sin(z * 2) + 0.22 * cos(2.2 * x)) * 1.8, 0, 1)
    const shade = 0.975 + 0.05 * m.rand() + w * sin(z * 0.8 + x * 0.8) * 0.06
    return [ground(x, z), tint(mix(sand, grass, w), shade)]
  }
  let last
  for (let z = -32; z <= 24; z += 0.5) {
    const row = []
    for (let x = -9; x <= 47; x += 0.5) {
      const i = row.length, p = point(x, z)
      if (last && i && shore(x, z) > -1.5) {
        for (const v of [last[i - 1], row[i - 1], p, p, last[i], last[i - 1]]) m.vertex(v[0], v[1])
      }
      row.push(p)
    }
    last = row
  }
  return m.data
}

export function scenery() {
  const m = new Mesh(735)
  const rng = m.rand
  for (const o of obstacles) {
    if (o.type === 'palm') palm(m, o)
    else m.oval(ground(o.x, o.z, 0.12 * o.h), o.r, o.h, o.r * 0.95, rgb(0x919298), 8, 0.26)
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4, r = o.r + 0.35 * rng()
      const x = o.x + r * cos(a), z = o.z + r * sin(a)
      if (shore(x, z) > 2.7) plant(m, ground(x, z, -0.04), 0.28 + rng() * 0.49, i % 2)
    }
  }
  for (let i = 0; i < 2200; i++) {
    const x = rng() * 48 - 5, z = rng() * 48 - 28
    const d = shore(x, z)
    if (d < 0.5) continue
    const p = ground(x, z, -0.015)
    if (d > 5.15) {
      if (rng() < 0.063) plant(m, p, 0.23 + rng() * 0.21, i % 3)
      const size = rng() * 0.18 + 0.085
      for (let k = 0; k < 5; k++) {
        const b = radial(p, k * 2, 0.15 * rng(), 0)
        m.tri(plus(b, -0.038, 0, 0), radial(b, k, size * 0.55, size * rng() + 0.07),
          plus(b, 0.038, 0, 0.035), rgb(k % 2 ? 0x70af3d : 0xc7e94e))
      }
      if (i % 5 === 0) {
        m.tri(plus(p,-0.018,0,0),plus(p,0.018,0,0),plus(p,0,size,0),rgb(0x609832))
        m.oval(plus(p, 0, size, 0), 0.053, 0.06, 0.053, rgb(i % 3 ? 0xfff4c5 : 0xff9665), 4)
      }
    } else {
      const r = 0.022 + rng() * 0.064
      m.oval(p, r, r * 0.53, r * 0.74, rgb(i % 3 ? 0xe9b983 : 0xfff2cc), 4)
    }
  }
  return m.data
}

// Bake the cast shadows once, in an orthographic projection on the island.
export function shadows(canvas, data) {
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')
  c.scale(16, 16)
  c.translate(13, 36)
  c.fillStyle = '#000'
  for (let i = 0; i < data.length; i += 18) {
    const dy = data[i + 1] - height(data[i], data[i + 2])
    if (dy < 0.1 && data[i + 7] - data[i + 1] < 0.14) continue
    c.beginPath()
    for (let j = i; j < i + 18; j += 6) {
      const y = data[j + 1] - height(data[j], data[j + 2])
      const u = data[j] - 0.87 * y, v = data[j + 2] + 0.44 * y
      if (j === i) c.moveTo(u, v)
      else c.lineTo(u, v)
    }
    c.fill()
  }
  for (const o of obstacles) {
    for (let i = 1; i <= 6; i++) {
      c.fillStyle = 'rgba(0,0,0,0.24)'
      c.beginPath()
      c.arc(o.x, o.z, o.r * (0.94 + 0.11 * i), 0, tau)
      c.fill()
    }
  }
  return canvas
}

export function skyline() {
  const m = new Mesh(43)
  for (let i = 0; i < 26; i++) {
    const a = i * tau / 26
    const p = radial([19, 0, -4], a, 108, 12 + m.rand() * 32)
    for (let j = -3; j <= 3; j++) {
      const b = radial(p, a + PI / 2, j * 4.1, 0)
      const r = (4 - Math.abs(j)) * (1 + m.rand())
      m.oval(plus(b,0,r*0.56,0), 4 + r * 0.55, r, 5.4, rgb(0xfffaf3), 8, 0.15)
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = 0.11 + i * 2.4
    const p = radial([19, 0, -4], a, 73 + m.rand() * 30, -1)
    for (let j = -2; j <= 2; j++) {
      const b = radial(p, a + PI / 2, j * 5, 0)
      const r = (3.7 - Math.abs(j)) * (1 + m.rand() * 2.3)
      m.oval(b, 7.8, r, 6, rgb(0x548f98), 7, 0.36)
      m.oval(plus(b, 0, r * 0.71, 0), 5.9, r * 0.39, 4.9, rgb(0x68aa89), 7, 0.34)
    }
  }
  return m.data
}

export function itemMesh(type) {
  const m = new Mesh(54)
  const p = [0, 0, 0]
  if (type === 0) {
    const base = [0, 0.04, 0.2]
    for (let j = 0; j < 11; j++) {
      const tip = (i, r, y) => radial(base, -PI / 2 + (i - 5.5) * 0.214, r, y)
      const r = 0.52 - 0.004 * (j - 5) ** 2
      const ridge = tip(j + 0.5, r * 0.59, 0.19)
      const end = tip(j + 0.5, r, 0.056)
      for (const s of [0, 1]) {
        const mid = tip(j + s, r * 0.59, 0.152), edge = tip(j + s, r * 0.96, 0.04)
        m.tri(base, mid, ridge, rgb(s ? 0xe76459 : 0xff9979))
        m.quad(mid, ridge, end, edge, rgb(s ? 0xf38569 : 0xffc9a1))
        m.tri(base, edge, [0, 0, 0], rgb(0xdf7157))
        m.tri(edge, end, [0, 0, 0], rgb(0xec8369))
      }
    }
  } else if (type === 1) {
    const ring = (x, r, z) => Array.from({ length: 7 }, (_, i) => [x, 0.12 + r * cos(i * tau / 7), z + r * sin(i * tau / 7)])
    m.rings([ring(-0.62, 0, 0.12), ring(-0.55, 0.083, 0.11), ring(0.1, 0.135, -0.06),
      ring(0.55, 0.11, 0), ring(0.56, 0, 0)], rgb(0xa16133), 0.24)
    m.oval([0.14, 0.12, 0.09], 0.068, 0.08, 0.19, rgb(0xb47146))
  } else if (type === 2) {
    m.oval([0, 0.09, 0], 0.265, 0.18, 0.221, rgb(0x76859b))
  } else if (type === 3) {
    for (let j = 0; j < 6; j++) {
      const a = j * 1.16
      let last = p, side = p
      for (let i = 1; i <= 7; i++) {
        const mid = radial(p, a + sin(i * 1.4) * 0.12, 0.06 * i, 0.085 + sin(i * 1.2 + j) * 0.048)
        const next = radial(mid, a + PI / 2, i === 7 ? 0 : 0.09, 0)
        m.quad(last, side, next, mid, rgb(i % 2 ? 0x39955c : 0x188963))
        last = mid
        side = next
      }
    }
  } else if (type === 4) {
    const ring = (y, r) => Array.from({ length: 9 }, (_, i) => radial(p, i * tau / 9, r, y))
    m.rings([ring(0, 0.14), ring(0.38, 0.14), ring(0.48, 0.064), ring(0.59, 0.064),
      ring(0.61, 0.085), ring(0.65, 0.085)], rgb(0x25b9ad), 0.18)
    m.rings([ring(0.65, 0.058), ring(0.72, 0.062), ring(0.72, 0)], rgb(0xc07d42))
    m.rings([ring(0.1, 0.142), ring(0.288, 0.142)], rgb(0xffecbb))
    m.oval([0.036, 0.358, 0.132], 0.02, 0.071, 0.012, rgb(0xd6fffc))
  } else {
    for (let j = 0; j < 12; j++) {
      const z = 0.33 - j * 0.052, w = sin((j + 1) * PI / 13) * 0.122
      const y = 0.074 + z * z * 0.54
      for (const s of [-1, 1]) m.quad([0, y, z], [s * w, y - 0.04, z - 0.1],
        [s * w, y - 0.04, z - 0.145], [0, y, z - 0.056], rgb(s > 0 ? 0xfff7de : 0xbddaf0))
    }
    m.oval([0, 0.092, 0.09], 0.014, 0.02, 0.39, rgb(0xc89557))
  }
  return m.data
}
