import * as T from 'three'
import { cos, sin, tau, surface, charm } from './geometry.js'
import { wood, fabric, metal, quilt, brocade } from './interior.js'
import { dark, oak, ivory, brass, walnut, wine, jade } from './decor.js'
import { fixtures, anchor } from './layout.js'

// Squared, softly stuffed pillows pinched along the welt.
export function cushion(k, pos, w, h, d, c, roll, angle = 0, pattern = fabric) {
  const curve = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.44)
  const corner = (a) => [w * 0.5 * curve(sin(a)), h * 0.5 * curve(cos(a))]
  const skin = surface(72, 32, (a, t) => {
    const [x, y] = corner(a)
    const p = sin(t * Math.PI),
      v = cos(t * Math.PI)
    const r = p ** 0.56 * (1 - 0.041 * Math.exp(-v * v * 145))
    const z = d * 0.5 * curve(v) * (1 + 0.06 * cos(18 * a + 2 * p) * p ** 5 + 0.042 * sin(a * 33) * p ** 9)
    return [x * r, y * r, z, 1 - 0.12 * Math.exp(-v * v * 72)]
  })
  const rotation = [-0.266, angle, roll, 'YXZ']
  k.shape(skin, c, pos, pattern, rotation)
  const seam = Array.from({ length: 85 }, (_, i) => {
    const [x, y] = corner((tau * i) / 84)
    return new T.Vector3(x * 0.985, y * 0.985, 0)
      .applyEuler(new T.Euler(...rotation))
      .add(new T.Vector3(...pos))
      .toArray()
  })
  k.line(seam, 0.008, ivory, fabric)
}

function teddy(k, x, y, z, s) {
  const { oval, line, shape } = k
  const arms = []
  const fur = '#c77d4c'
  const puff = (p, r, c = fur, rot) =>
    oval(
      p.map((v, i) => v * s + [x, y, z][i]),
      r.map((v) => v * s),
      c,
      fabric,
      rot,
    )
  puff([0, 0.275, 0], [0.274, 0.32, 0.23])
  puff([0, 0.235, 0.122], [0.211, 0.231, 0.143], '#ffe0b5')
  puff([0, 0.719, 0], [0.362, 0.323, 0.292])
  puff([0, 0.638, 0.243], [0.204, 0.141, 0.09], '#ffe0b5')
  puff([0, 0.681, 0.337], [0.064, 0.045, 0.034], dark)
  for (const d of [-1, 1]) {
    puff([d * 0.278, 0.935, 0], [0.137, 0.143, 0.091])
    puff([d * 0.278, 0.946, 0.055], [0.084, 0.084, 0.052], '#ffbfaa')
    puff([d * 0.119, 0.775, 0.278], [0.025, 0.031, 0.02], dark)
    puff([d * 0.116, 0.787, 0.296], [0.007, 0.007, 0.007], ivory)
    puff([d * 0.222, 0.107, 0.196], [0.141, 0.15, 0.174])
    puff([d * 0.222, 0.101, 0.34], [0.09, 0.098, 0.039], '#f6caaa')
    arms.push(
      k.joint([x + d * 0.222 * s, y + 0.443 * s, z + 0.119 * s], () => {
        puff([d * 0.275, 0.326, 0.11], [0.11, 0.196, 0.119], fur, [0.21, 0, d * 0.39])
        puff([d * 0.325, 0.244, 0.188], [0.06, 0.064, 0.024], '#ffd0af', [0, 0, d * 0.39])
      }),
    )
    puff([d * 0.085, 0.457, 0.229], [0.092, 0.064, 0.039], wine, [0, 0, 0.24 * d])
  }
  line(
    [
      [x, y + 0.65 * s, z + 0.332 * s],
      [x, y + 0.603 * s, z + 0.33 * s],
    ],
    0.007 * s,
    dark,
  )
  shape(charm(true), wine, [x, y + 0.239 * s, z + 0.291 * s], fabric, undefined, [
    0.119 * s,
    0.119 * s,
    0.09 * s,
  ])
  k.target('bear', [x, y + s * 0.54, z + s * 0.11], [0.89 * s, 1.12 * s, 0.65 * s])
  let elapsed = 2
  return {
    greet() {
      elapsed = 0
    },
    update(dt, still) {
      if (elapsed >= 2) return
      elapsed = Math.min(2, elapsed + dt)
      const wave = still ? 0 : Math.min(1, elapsed * 4, (2 - elapsed) * 4)
      arms.forEach((arm, i) => {
        arm.rotation.z = (i ? 1 : -1) * wave * (1.42 + 0.38 * sin(elapsed * 13 + i))
        arm.rotation.x = -0.45 * wave
      })
    },
  }
}

function linen(k) {
  const { shape, line } = k
  // The same folds guide the top sheet, turn-down and the woven throw.
  function drape(x, z, lift) {
    const edge = Math.max(0, Math.abs(x) - 1.02)
    const foot = Math.max(0, z - 1.236)
    const ripple = 0.012 * sin(10 * x + 3 * z) + 0.009 * cos(17 * x - 4 * z) + 0.006 * sin(8 * z + 29 * x)
    const sag = 0.1 * (1 - Math.cos(edge * 3.4)) + 0.55 * edge
    const height = 0.794 + ripple + 0.022 * sin(z * 7 + x * 2) - sag - 0.91 * foot + lift
    return [
      Math.sign(x) * (Math.min(1.02, Math.abs(x)) + 0.21 * Math.tanh(edge * 5.9) + ripple * edge),
      height,
      Math.min(z, 1.236) + 0.284 * Math.tanh(foot * 4.8) + ripple * foot,
    ]
  }
  function blanket(start, end, width, lift, color, kind) {
    const mesh = new T.PlaneGeometry(1, 1, 94, 64)
    const { position, uv } = mesh.attributes
    for (let i = 0; i < position.count; i++) {
      const x = (uv.getX(i) * 2 - 1) * width
      const z = start + (1 - uv.getY(i)) * (end - start)
      position.setXYZ(i, ...drape(x, z, lift))
    }
    mesh.computeVertexNormals()
    shape(mesh, color, [0, 0, 0], kind)
    for (const z of [start, end])
      line(
        Array.from({ length: 81 }, (_, i) => drape(width * (i / 40 - 1), z, lift + 0.005)),
        0.012,
        ivory,
        fabric,
      )
  }
  blanket(-0.965, 1.667, 1.487, 0, '#f6bdb2', quilt)
  blanket(-0.977, -0.672, 1.432, 0.019, ivory, fabric)
  blanket(0.321, 1.016, 1.533, 0.017, '#91304b', brocade)
  for (const z of [0.354, 0.389, 0.944, 0.98])
    line(
      Array.from({ length: 81 }, (_, i) => drape(1.536 * (i / 40 - 1), z, 0.022)),
      0.006,
      '#fcba74',
      fabric,
    )
  for (const d of [-1, 1])
    for (let i = 0; i < 32; i++) {
      const p = drape(d * 1.533, 0.332 + i * 0.0215, 0.016)
      line(
        [p, [p[0] + 0.012 * d, p[1] - 0.097 - 0.022 * sin(i), p[2] + 0.009 * cos(i)]],
        0.006,
        '#f4bb8a',
        fabric,
      )
    }
}

export function bedroom(k) {
  const { box, oval, turned, shape, line, ring, shadow, section, art, plant, lamp, target, flush } = k
  const [x, z] = fixtures.bed
  let bear
  section([x, 0, z], 0, () => {
    shadow(0, 0.006, 0, 4, 5.6, 0.99)
    box([0, 0.35, 0], [2.41, 0.327, 2.89], walnut, wood, 0.067)
    box([0, 0.548, -0.084], [2.21, 0.27, 2.68], ivory, fabric, 0.15)
    for (const d of [-1, 1]) {
      for (const e of [-1, 1])
        turned(
          [d * 1.06, 0.002, e * 1.416],
          [
            [0.081, 0],
            [0.076, 0.054],
            [0.042, 0.093],
            [0.096, 0.195],
            [0.096, 0.33],
          ],
          walnut,
        )
      turned(
        [d * 1.174, 0.01, -1.578],
        [
          [0.108, 0],
          [0.108, 0.65],
          [0.077, 0.69],
          [0.077, 1.61],
          [0.107, 1.67],
          [0.077, 1.77],
        ],
        walnut,
      )
      oval([d * 1.174, 1.833, -1.578], [0.089, 0.111, 0.089], brass, metal)
    }
    box([0, 1.01, -1.586], [2.323, 1.381, 0.201], walnut, wood, 0.079)
    const profile = (u) => 1.65 + 0.318 * cos(1.44 * u) ** 2
    const inset = new T.PlaneGeometry(2.21, 1, 152, 86)
    const pos = inset.attributes.position
    const buttons = []
    for (let j = 0; j < 4; j++)
      for (let i = -4; i <= 4; i++) {
        const u = 0.278 * (i - 0.5 * (j % 2)),
          v = 0.921 + j * 0.245
        if (Math.abs(u) < 1.061 && v < profile(u) - 0.086) buttons.push([u, v])
      }
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i),
        v = 0.669 + (profile(u) - 0.669) * (pos.getY(i) + 0.5)
      const a = (u / 0.278 + (v - 0.921) / 0.49) * Math.PI,
        b = (u / 0.278 - (v - 0.921) / 0.49) * Math.PI
      const tuft = Math.abs(sin(a) * sin(b)) ** 0.47
      pos.setXYZ(i, u, v, -1.445 + 0.082 * tuft)
    }
    inset.computeVertexNormals()
    shape(inset, '#cc8577', [0, 0, 0], fabric)
    for (const [u, v] of buttons) oval([u, v, -1.403], [0.023, 0.023, 0.014], brass, metal)
    for (const [dy, dz, r, c] of [
      [0.036, -1.501, 0.078, walnut],
      [0.004, -1.426, 0.019, brass],
    ]) {
      line(
        Array.from({ length: 55 }, (_, i) => {
          const u = (i / 27 - 1) * 1.164
          return [u, profile(u) + dy, dz]
        }),
        r,
        c,
        c === brass ? metal : wood,
      )
    }
    linen(k)
    for (const d of [-1, 1]) {
      cushion(k, [d * 0.546, 1.076, -1.076], 1.066, 0.741, 0.286, ivory, d * 0.06)
      cushion(
        k,
        [d * 0.621, 0.974, -0.779],
        0.735,
        0.605,
        0.238,
        d === 1 ? wine : jade,
        0.144 * d,
        0.095 * d,
        brocade,
      )
    }
    bear = teddy(k, 0, 0.812, -0.525, 0.618)
    target('bed', [0, 0.645, 0], [2.41, 0.51, 3.02])
    art([0, 2.58, -1.848], 1.45, 1.058, 1)
    for (const d of [-1, 1]) art([d * 1.052, 2.57, -1.84], 0.483, 0.74, d === -1 ? 2 : 0)
  })
  flush()
  for (const key of ['leftStand', 'rightStand']) {
    const [x, z] = fixtures[key]
    section([x, 0, z], 0, () => {
      shadow(0, 0.004, 0, 1.4, 1.4)
      box([0, 0.417, 0], [0.667, 0.627, 0.646], walnut, wood, 0.036)
      box([0, 0.762, 0], [0.712, 0.081, 0.71], oak, wood, 0.021)
      for (const d of [-1, 1])
        for (const e of [-1, 1]) oval([d * 0.248, 0.082, e * 0.237], [0.052, 0.089, 0.052], walnut, wood)
      for (let i = 0; i < 3; i++) {
        const y = 0.226 + i * 0.189
        box([0, y, 0.339], [0.584, 0.171, 0.059], oak, wood, 0.014)
        box([0, y, 0.371], [0.52, 0.116, 0.013], walnut, wood)
        oval([0, y, 0.411], [0.041, 0.028, 0.037], brass, metal)
      }
      lamp(0, 0.806, -0.04, 1.05)
    })
  }
  section(anchor('ottoman'), 0, () => {
    box([0, 0.409, 0], [1.906, 0.154, 0.658], walnut, wood, 0.042)
    box([0, 0.554, 0], [1.903, 0.224, 0.668], '#588b81', quilt, 0.097)
    for (const d of [-1, 1])
      for (const e of [-1, 1]) {
        turned(
          [d * 0.841, 0.003, e * 0.244],
          [
            [0.049, 0],
            [0.058, 0.04],
            [0.038, 0.11],
            [0.056, 0.295],
            [0.088, 0.356],
          ],
          walnut,
        )
        ring(d * 0.841, 0.077, e * 0.244, 0.05, 0.009)
      }
    for (let i = 0; i < 25; i++) oval([i * 0.073 - 0.88, 0.425, 0.331], [0.012, 0.012, 0.008], brass, metal)
    shadow(0, 0.004, 0, 2.75, 1.21, 0.85)
  })
  section(anchor('bench'), 0, () => {
    box([0, 0.27, 0], [3.931, 0.521, 1.018], walnut, wood, 0.038)
    for (let j = -1; j <= 1; j++) {
      box([j * 1.257, 0.275, 0.514], [1.204, 0.352, 0.036], oak, wood, 0.016)
      box([j * 1.257, 0.275, 0.539], [1.123, 0.28, 0.021], walnut, wood)
      oval([j * 1.257, 0.275, 0.595], [0.058, 0.033, 0.046], brass, metal)
    }
    box([0, 0.597, 0], [3.898, 0.203, 1.02], '#9c6062', quilt, 0.093)
    for (const d of [-1, 1]) {
      cushion(k, [d * 1.362, 0.922, -0.107], 0.653, 0.59, 0.22, ivory, d * 0.19, -d * 0.28)
      cushion(k, [d * 0.99, 0.864, 0.041], 0.464, 0.503, 0.196, jade, -d * 0.11, -d * 0.18, brocade)
    }
    shadow(0, 0.004, 0, 5.91, 1.82, 0.72)
  })
  plant(-2.65, 0, -3.13, 1.19)
  flush()
  return bear
}
