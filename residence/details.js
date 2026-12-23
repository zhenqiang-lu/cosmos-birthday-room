import { PI, sin, cos, tau, surface } from './geometry.js'

export function chair(k, x, z, angle, scale = 1, seat = 0.47) {
  const { local, rod, cushion, tube, add } = k
  local([x, 0, z], angle, () => {
    const s = scale
    for (const d of [-1, 1])
      for (const t of [-1, 1]) {
        rod(
          [d * 0.213 * s, 0.008, t * 0.208 * s],
          [d * 0.169 * s, seat - 0.043, t * 0.151 * s],
          0.012,
          'metal',
          0.02,
        )
      }
    if (seat > 0.56)
      for (const d of [-1, 1]) {
        rod([d * 0.191, 0.237, -0.184], [d * 0.191, 0.237, 0.184], 0.009, 'metal')
        rod([-0.191, 0.237, d * 0.184], [0.191, 0.237, d * 0.184], 0.009, 'metal')
      }
    cushion([0, seat - 0.052, 0], [0.495 * s, 0.104, 0.46 * s], 'sand', undefined, true, 0.05)
    const r = (u, v) => [
      (0.264 + 0.021 * v) * s * sin((u - 0.5) * 3.36),
      seat - 0.055 + v * (0.17 + 0.21 * sin(PI * u)),
      (0.027 - (0.256 + 0.056 * v) * cos((u - 0.5) * 3.36)) * s,
    ]
    const back = surface(32, 14, (u, t) => {
      const a = t * tau,
        v = 0.5 + 0.51 * Math.sign(sin(a)) * Math.abs(sin(a)) ** 0.52
      const p = r(u, v)
      return [
        p[0] - 0.028 * cos(a) * sin((u - 0.5) * 3.36),
        p[1],
        p[2] + 0.035 * cos(a) * cos((u - 0.5) * 3.36),
      ]
    })
    add(back, 'chair')
    for (const u of [0, 1]) rod(r(u, 0), r(u, 1), 0.025, 'chair')
    tube(
      Array.from({ length: 25 }, (_, i) => r(i / 24, 1)),
      0.004,
      'sand',
    )
  })
}

export function vase(k, p, s = 1, key = 'clay', green = true) {
  const { turned, rod, local, add } = k
  local(p, 0, () => {
    turned(
      [0, 0, 0],
      [
        [0.001, 0],
        [0.084, 0],
        [0.115, 0.06],
        [0.117, 0.151],
        [0.098, 0.208],
        [0.051, 0.251],
        [0.041, 0.267],
        [0.041, 0.325],
        [0.034, 0.325],
        [0.034, 0.258],
      ].map((row) => row.map((t) => t * s)),
      key,
    )
    if (!green) return
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4,
        r = (0.13 + 0.032 * i) * s
      const top = [cos(a) * r, s * (0.63 + 0.087 * sin(i * 15)), sin(a) * r]
      rod([0, s * 0.256, 0], top, 0.003 * s, 'twig', 0.0018 * s, 6)
      for (let j = 0; j < 6; j++) {
        const t = 0.31 + j * 0.122
        const d = a + 1.96 * j
        const pos = top.map((x, index) => x * t + (index === 1 ? 0.256 * s * (1 - t) : 0))
        const geo = surface(3, 6, (u, v) => [
          (u - 0.5) * 0.061 * sin(v * PI) * s,
          (v * 0.091 + 0.009 * sin(u * PI)) * s,
          (v * 0.107 - 0.036 * v * v) * s,
        ])
        add(geo, j % 3 ? 'sage' : 'leaf', pos, [0, d, 0.19])
      }
    }
  })
}

export function plant(k, x, z, s = 1) {
  const { turned, local, cyl, tube, add } = k
  local([x, 0, z], 0, () => {
    turned(
      [0, 0, 0],
      [
        [0.001, 0],
        [0.211, 0],
        [0.221, 0.025],
        [0.263, 0.425],
        [0.258, 0.449],
        [0.235, 0.449],
        [0.229, 0.36],
      ].map((row) => row.map((v) => v * s)),
      'clay',
    )
    cyl([0, 0.398 * s, 0], 0.237 * s, 0.237 * s, 0.019, 'twig')
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        r = 0.21 + 0.33 * sin(i * 2.71) ** 2,
        h = 2.24 - i * 0.101
      const p = [r * cos(a) * s, h * s, r * sin(a) * s]
      tube(
        [[0, 0.381 * s, 0], [0.102 * cos(a) * s, (0.28 + 0.43 * h) * s, 0.105 * sin(a) * s], p],
        0.009 * s,
        'sage',
        6,
      )
      local(p, PI / 2 - a, () => {
        const strip = surface(12, 19, (u, v) => {
          const t = u * 2 - 1,
            l = (0.42 + 0.15 * sin(i) ** 2) * s
          return [
            0.125 * s * t * Math.pow(sin(v * PI), 0.64),
            l * (v * 0.93 - v * v * 1.36) + 0.045 * s * t * t + 0.014 * s * cos(v * 24) * Math.abs(t),
            l * v,
          ]
        })
        add(strip, i % 3 ? 'leaf' : 'sage')
        tube(
          Array.from({ length: 9 }, (_, j) => {
            const v = j / 8,
              l = (0.42 + 0.15 * sin(i) ** 2) * s
            return [0, l * (v * 0.93 - v * v * 1.36), l * v]
          }),
          0.003 * s,
          'sage',
          5,
        )
      })
    }
  })
}

export function art(k, p, w, h, angle = 0) {
  const { local, box, cyl } = k
  local(p, angle, () => {
    box([0, 0, 0], [w, h, 0.047], 'walnut', 0.005)
    box([0, 0, 0.026], [w - 0.036, h - 0.036, 0.012], 'canvas')
    box([-0.094 * w, 0.1 * h, 0.036], [0.51 * w, 0.532 * h, 0.008], 'clay', 0.004)
    cyl([0.082 * w, 0.06 * h, 0.044], 0.24 * w, 0.24 * w, 0.008, 'taupe', [PI / 2, 0, 0], 72)
    box([-0.125 * w, -0.174 * h, 0.049], [0.31 * w, 0.36 * h, 0.006], 'ink')
    box([0.256 * w, -0.08 * h, 0.052], [0.006, 0.55 * h, 0.006], 'brass')
  })
}

export function tap(k, x, y, z) {
  k.tube(
    [
      [x, y, z],
      [x, y + 0.256, z],
      [x, y + 0.326, z + 0.049],
      [x, y + 0.321, z + 0.15],
      [x, y + 0.258, z + 0.173],
    ],
    0.013,
    'steel',
    12,
    32,
  )
  k.cyl([x, y + 0.058, z], 0.022, 0.022, 0.115, 'steel')
  k.rod([x + 0.018, y + 0.054, z], [x + 0.043, y + 0.054, z], 0.017, 'steel')
  k.rod([x + 0.04, y + 0.061, z], [x + 0.04, y + 0.125, z], 0.005, 'steel')
}

export function lamp(k, x, y, z, s = 1) {
  k.cyl([x, y + 0.015, z], 0.135 * s, 0.139 * s, 0.031, 'walnut')
  k.cyl([x, y + 0.139 * s, z], 0.044 * s, 0.094 * s, 0.266 * s, 'clay')
  k.oval([x, y + 0.306 * s, z], [0.199 * s, 0.151 * s, 0.199 * s], 'opal')
  k.emit([x, y + 0.37 * s, z], [1.26, 0.803, 0.47], 0.54 * s)
}

export function cabinetry(k, p, angle, w, h, count, key = 'oak', depth = 0.58) {
  k.local(p, angle, () => {
    k.box([0, h / 2, 0], [w, h, depth - 0.08], 'reveal')
    const panel = w / count
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * panel - w / 2
      k.box([x, h / 2 + 0.041, depth / 2 - 0.018], [panel - 0.006, h - 0.1, 0.04], key, 0.003)
      if (h > 1.1)
        k.box(
          [x + (i % 2 ? -1 : 1) * (panel / 2 - 0.037), h > 2 ? 1.09 : 0.243, depth / 2 + 0.021],
          [0.009, h > 2 ? 0.53 : 0.248, 0.038],
          'metal',
          0.003,
        )
    }
  })
}
