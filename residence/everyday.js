import { PI, sin, cos, surface, tau } from './geometry.js'

// The base of each accessory is at the surface it sits on. All dimensions are in metres.
export function book(k, p, angle, key, w = 0.19, d = 0.25) {
  k.local(p, angle, () => {
    for (const y of [0.002, 0.031]) k.box([0, y, 0], [w, 0.004, d], key, 0.001)
    k.box([-w / 2 + 0.002, 0.016, 0], [0.008, 0.032, d], key, 0.003)
    k.box([0.001, 0.016, 0], [w - 0.007, 0.026, d - 0.007], 'canvas', 0.002)
    k.box([0.031, 0.014, d / 2 + 0.006], [0.011, 0.002, 0.029], 'rust')
    k.box([0, 0.034, -d * 0.124], [w * 0.52, 0.001, d * 0.17], 'sand')
    for (const z of [-0.02, -0.016]) k.box([0, 0.035, z], [w * 0.37, 0.0006, 0.001], 'ink')
  })
}

export function mug(k, p, angle, key) {
  k.local(p, angle, () => {
    k.cyl([0, 0.004, 0], 0.084, 0.076, 0.008, 'walnut')
    k.turned(
      [0, 0.008, 0],
      [
        [0.001, 0],
        [0.036, 0],
        [0.046, 0.014],
        [0.05, 0.093],
        [0.049, 0.096],
        [0.045, 0.096],
        [0.043, 0.077],
      ],
      key,
    )
    k.tube(
      [
        [0.045, 0.087, 0],
        [0.073, 0.086, 0],
        [0.08, 0.063, 0],
        [0.07, 0.043, 0],
        [0.044, 0.038, 0],
      ],
      0.006,
      key,
    )
    k.cyl([0, 0.09, 0], 0.044, 0.044, 0.003, 'coffee')
    k.ring([0, 0.092, 0], 0.042, 0.001, 'chair')
    // Nested heart shapes in the milk foam.
    for (let i = 0; i < 4; i++) {
      const size = 0.024 - i * 0.0045
      k.add(
        surface(32, 1, (u, v) => {
          const a = tau * u
          return [
            size * v * sin(a) ** 3,
            0.092 + i * 0.0003,
            0.009 - i * 0.006 + size * v * (0.78 * cos(a) - 0.3 * cos(2 * a) - 0.1 * cos(3 * a)),
          ]
        }),
        i % 2 ? 'chair' : 'canvas',
      )
    }
  })
}

export function reading(k) {
  k.local([3.405, 0.312, 8.181], 1.36, () => {
    for (const s of [-1, 1]) {
      k.box([s * 0.091, 0.002, 0], [0.182, 0.004, 0.244], 'matcha', 0.002)
      k.box([s * 0.09, 0.012, 0], [0.176, 0.016, 0.238], 'canvas', 0.002)
      // A curved page block and print following the rise at the binding.
      const page = (u, v) => [
        s * 0.179 * u,
        0.02 + 0.019 * Math.sin(Math.PI * u ** 0.64),
        0.119 * (2 * v - 1),
      ]
      k.add(surface(24, 2, page, s > 0), 'canvas')
      for (let j = 0; j < 22; j++) {
        const width = j % 7 === 6 ? 0.48 : 0.735 + 0.023 * sin(j)
        k.add(
          surface(
            15,
            1,
            (u, v) => {
              const [x, y, z] = page(0.136 + width * u, 0.124 + j * 0.035 + 0.006 * v)
              return [x, y + 0.0007, z]
            },
            s > 0,
          ),
          'taupe',
        )
      }
    }
    k.box([0, 0.014, 0.061], [0.009, 0.002, 0.183], 'rust')
    k.rod([0.131, 0.039, 0.084], [0.18, 0.03, -0.049], 0.004, 'metal')
    k.rod([0.18, 0.03, -0.049], [0.184, 0.029, -0.06], 0.004, 'brass', 0.0004)
  })
  mug(k, [3.534, 0.312, 7.889], -1.25, 'ceramic')
  book(k, [4.029, 0.431, 8.68], -0.08, 'walnut', 0.216, 0.294)
  book(k, [4.014, 0.464, 8.702], 0.11, 'sand', 0.197, 0.262)
}

export function throwBlanket(k) {
  // Rest on the chaise's crown, wrap the rounded side, then drop in loose folds.
  const drape = (u, t) => {
    const a = (u - 0.5) * 0.651
    const fold = 0.014 * sin(29 * u + 2 * t) + 0.009 * cos(16 * u - 3 * t) + 0.004 * sin(51 * u + t)
    const edge = Math.max(0, t - 1.03)
    const turn = Math.min(PI / 2, edge / 0.127)
    const drop = Math.max(0, edge - (0.127 * PI) / 2)
    const x = 5.948 - Math.min(t, 1.03) - (0.127 + fold) * sin(turn) - drop * 0.078
    const z = 9.058 + a + 0.056 * sin(t * 3.3) + 0.029 * cos(10 * u)
    const top = 0.527 + 0.041 * Math.max(0, 1 - ((x - 5.47) / 0.65) ** 2) * (1 - ((z - 9.273) / 0.98) ** 2)
    const y = top + fold * cos(turn) - 0.11 * (1 - cos(turn)) - drop * (1 + 0.045 * cos(u * 16))
    return [x, y, z]
  }
  const stops = [0, 0.09, 0.102, 1.262, 1.277, 1.325, 1.356, 1.374, 1.38, 1.449]
  for (let i = 1; i < stops.length; i++) {
    const start = stops[i - 1],
      end = stops[i]
    k.add(
      surface(
        52,
        Math.max(1, Math.ceil((end - start) / 0.018)),
        (u, v) => drape(u, start + v * (end - start)),
        true,
      ),
      i % 2 ? 'rust' : 'sand',
    )
  }
  for (let i = 0; i < 41; i++) {
    const [x, y, z] = drape(i / 40, 1.449)
    k.rod([x, y, z], [x - 0.008, y - 0.056 - 0.009 * sin(i), z + 0.004 * cos(i)], 0.004, 'sand', 0.0028, 5)
  }
}

export function placeSettings(k) {
  for (const s of [-1, 1])
    k.local([s * 0.338, 0.794, -0.782], (s * PI) / 2, () => {
      k.box([0, 0.003, 0], [0.487, 0.006, 0.354], 'olive', 0.003)
      k.turned(
        [0, 0.006, 0],
        [
          [0.001, 0],
          [0.089, 0],
          [0.139, 0.027],
          [0.137, 0.03],
          [0.088, 0.011],
          [0.001, 0.011],
        ],
        'ceramic',
      )
      k.ring([0, 0.035, 0], 0.137, 0.0018, 'brass')
      k.turned(
        [0, 0.017, 0],
        [
          [0.001, 0],
          [0.045, 0],
          [0.083, 0.052],
          [0.08, 0.054],
          [0.04, 0.005],
          [0.001, 0.005],
        ],
        'clay',
      )
      k.box([0.185, 0.011, 0], [0.079, 0.01, 0.208], 'linen', 0.004)
      for (const d of [-1, 1])
        k.rod(
          [0.183 + d * 0.007, 0.019, -0.099],
          [0.183 + d * 0.007, 0.019, 0.108],
          0.0028,
          'walnut',
          0.004,
          8,
        )
      k.box([0.183, 0.022, -0.041], [0.037, 0.016, 0.018], 'brass', 0.004)
      k.cyl([-0.176, 0.004, -0.247], 0.06, 0.06, 0.008, 'oak')
      k.turned(
        [-0.176, 0.008, -0.247],
        [
          [0.001, 0],
          [0.032, 0],
          [0.042, 0.093],
          [0.039, 0.094],
          [0.03, 0.01],
          [0.001, 0.01],
        ],
        'matcha',
        32,
      )
    })
}

export function fruitBowl(k, p) {
  k.local(p, 0, () => {
    k.turned(
      [0, 0, 0],
      [
        [0.001, 0],
        [0.094, 0],
        [0.192, 0.07],
        [0.19, 0.079],
        [0.105, 0.03],
        [0.001, 0.018],
      ],
      'ceramic',
      64,
    )
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 7,
        r = i < 7 ? 0.109 : 0.057
      const x = r * cos(a),
        z = r * sin(a),
        y = i < 7 ? 0.083 : 0.151
      k.oval([x, y, z], [0.047, 0.044, 0.048], i === 1 || i === 4 || i === 8 ? 'sage' : 'citrus', null, 16)
      k.rod([x, y + 0.041, z], [x + 0.006, y + 0.053, z], 0.0024, 'twig')
      if (i % 3 === 0) k.oval([x + 0.02, y + 0.054, z], [0.027, 0.003, 0.009], 'leaf', [0.3, a, 0.24], 12)
    }
  })
}

export function cooktop(k) {
  const { local, turned, cyl, box, tube, ring } = k
  local([17.608, 1.012, 4.978], 0.22, () => {
    turned(
      [0, 0, 0],
      [
        [0.001, 0],
        [0.102, 0],
        [0.121, 0.008],
        [0.131, 0.118],
        [0.134, 0.125],
        [0.001, 0.125],
      ],
      'matcha',
    )
    ring([0, 0.124, 0], 0.131, 0.004, 'metal')
    turned(
      [0, 0.127, 0],
      [
        [0.133, 0],
        [0.132, 0.009],
        [0.112, 0.018],
        [0.048, 0.029],
        [0.001, 0.03],
      ],
      'matcha',
    )
    cyl([0, 0.165, 0], 0.015, 0.009, 0.019, 'metal')
    cyl([0, 0.179, 0], 0.025, 0.024, 0.012, 'brass')
    for (const d of [-1, 1])
      tube(
        [
          [d * 0.125, 0.108, -0.045],
          [d * 0.166, 0.11, -0.041],
          [d * 0.166, 0.11, 0.041],
          [d * 0.125, 0.108, 0.045],
        ],
        0.008,
        'matcha',
      )
  })
  // Cutting boards and a pair of mills against the backsplash.
  for (const [x, w, h, z, material] of [
    [18.77, 0.282, 0.407, 4.71, 'walnut'],
    [18.926, 0.25, 0.314, 4.78, 'oak'],
  ]) {
    local([x, 0.925, z], [Math.PI * -0.042, 0, 0], () => {
      box([0, h / 2, 0], [w, h, 0.028], material, 0.013)
      box([0, h + 0.05, 0], [0.067, 0.137, 0.028], material, 0.013)
      cyl([0, h + 0.088, 0.015], 0.01, 0.01, 0.003, 'reveal', [PI / 2, 0, 0])
    })
  }
  for (const [x, m] of [
    [18.481, 'walnut'],
    [18.59, 'oak'],
  ]) {
    turned(
      [x, 0.925, 4.826],
      [
        [0.043, 0],
        [0.048, 0.021],
        [0.034, 0.052],
        [0.029, 0.117],
        [0.043, 0.152],
        [0.038, 0.173],
        [0.001, 0.174],
      ],
      m,
      24,
    )
    k.oval([x, 1.131, 4.826], [0.046, 0.042, 0.046], m)
    cyl([x, 1.177, 4.826], 0.008, 0.008, 0.009, 'steel')
  }
}

export function bedsideClock(k, p) {
  k.local(p, -0.19, () => {
    const clock = (z, r, depth, m) => k.cyl([0, 0.089, z], r, r, depth, m, [PI / 2, 0, 0], 48)
    for (const d of [-1, 1]) k.rod([d * 0.05, 0, 0], [d * 0.032, 0.038, 0], 0.007, 'brass')
    clock(0, 0.074, 0.049, 'matcha')
    clock(0.025, 0.067, 0.004, 'brass')
    clock(0.028, 0.062, 0.004, 'ceramic')
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      k.box([0.054 * sin(a), 0.089 + 0.054 * cos(a), 0.031], [0.003, 0.009, 0.001], 'walnut', 0, [0, 0, -a])
    }
    k.rod([0, 0.089, 0.032], [-0.024, 0.073, 0.032], 0.0024, 'black')
    k.rod([0, 0.089, 0.033], [0.043, 0.104, 0.033], 0.0018, 'black')
    clock(0.035, 0.005, 0.004, 'brass')
    k.cyl([0, 0.166, 0], 0.014, 0.014, 0.008, 'brass')
  })
}

export function slippers(k) {
  for (const d of [-1, 1]) {
    k.local([1.821 + d * 0.08, 0.024, 3.451 + d * 0.018], d * -0.134, () => {
      k.box([0, 0.014, 0], [0.111, 0.028, 0.263], 'taupe', 0.014)
      k.box([0, 0.028, 0], [0.108, 0.012, 0.25], 'linen', 0.006)
      const top = (u, v) => [
        0.055 * cos(PI * u),
        0.027 + 0.061 * sin(PI * u),
        -0.118 + 0.119 * v + 0.009 * cos(PI * u),
      ]
      k.add(surface(18, 7, top), 'sand')
      for (const v of [0, 0.84, 1])
        k.tube(
          Array.from({ length: 13 }, (_, i) => top(i / 12, v)),
          0.003,
          'rust',
          6,
        )
    })
  }
}

export function planter(k, p) {
  k.local(p, 0, () => {
    k.cyl([0, 0.056, 0], 0.076, 0.059, 0.112, 'clay')
    k.ring([0, 0.112, 0], 0.073, 0.006, 'clay')
    k.cyl([0, 0.113, 0], 0.068, 0.068, 0.003, 'twig')
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4,
        b = 0.28 + 0.071 * i
      k.local([0, 0.114, 0], a, () => {
        k.oval(
          [0, 0.07 * sin(b), 0.07 * cos(b)],
          [0.027, 0.009, 0.079],
          i % 3 ? 'leaf' : 'sage',
          [-b, 0, 0],
          12,
        )
      })
    }
  })
}

export function vanity(k, w) {
  const { box, cyl, turned } = k
  k.local([w / 2 - 0.128, 0.858, -0.068], -0.13, () => {
    box([0, 0.012, 0], [0.214, 0.024, 0.161], 'walnut', 0.01)
    turned(
      [-0.042, 0.024, 0],
      [
        [0.001, 0],
        [0.038, 0],
        [0.041, 0.113],
        [0.021, 0.13],
        [0.02, 0.147],
      ],
      'coffee',
      32,
    )
    cyl([-0.042, 0.1, 0], 0.042, 0.042, 0.063, 'canvas')
    cyl([-0.042, 0.18, 0], 0.017, 0.017, 0.024, 'metal')
    cyl([-0.042, 0.199, 0], 0.008, 0.008, 0.019, 'steel')
    box([-0.042, 0.212, 0.019], [0.016, 0.007, 0.058], 'black', 0.003)
    cyl([0.048, 0.055, 0.018], 0.043, 0.043, 0.061, 'ceramic')
    cyl([0.048, 0.095, 0.018], 0.044, 0.044, 0.019, 'oak')
  })
  for (let i = 0; i < 2; i++) {
    const y = 0.887 + 0.056 * i
    box([0.125 - w / 2, y, 0.042], [0.219, 0.056, 0.318], i ? 'linen' : 'olive', 0.021)
    box([0.125 - w / 2, y, 0.202], [0.188, 0.006, 0.004], 'sand', 0.002)
  }
}
