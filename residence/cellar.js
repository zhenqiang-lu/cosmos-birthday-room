import { PI, sin, cos, surface } from './geometry.js'

// Coordinates are in metres. Local +Z points out from each rack into the aisle.
function bottle(k, position, vintage, horizontal = false) {
  const { local, turned, add } = k
  const style = vintage % 3
  const foil = ['capsule', 'brass', 'metal'][style]
  const finish = ['claret', 'vine', 'bottle'][style]
  const segments = horizontal ? 20 : 24
  local(position, horizontal ? [0, 0, -PI / 2] : 0, () => {
    turned(
      [0, 0, 0],
      [
        [0.001, 0.006],
        [0.026, 0.001],
        [0.035, 0.001],
        [0.039, 0.007],
        [0.039, 0.176],
        [0.037, 0.19],
        [0.031, 0.204],
        [0.018, 0.218],
        [0.014, 0.228],
        [0.013, 0.255],
      ],
      finish,
      segments,
    )
    turned(
      [0, 0, 0],
      [
        [0.014, 0.246],
        [0.014, 0.289],
        [0.016, 0.291],
        [0.016, 0.301],
        [0.014, 0.304],
        [0, 0.304],
      ],
      foil,
      segments,
    )
    turned(
      [0, 0, 0],
      [
        [0.0144, 0.252],
        [0.0144, 0.257],
      ],
      style === 1 ? 'capsule' : 'brass',
      segments,
    )
    // A cylindrical paper label uses one panel of the three-vintage atlas.
    const paper = surface(12, 2, (u, v) => {
      const a = (u - 0.5) * 2.68
      return [0.0396 * sin(a), 0.05 + v * 0.105, 0.0396 * cos(a)]
    })
    const uv = paper.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, (style + uv.getX(i)) / 3)
    add(paper, 'label', [0, 0, 0], null, false)
  })
}

function stemware(k, p, upsideDown = false) {
  k.local(p, upsideDown ? [0, 0, PI] : 0, () => {
    k.turned(
      [0, 0, 0],
      [
        [0.001, 0],
        [0.037, 0.001],
        [0.037, 0.003],
        [0.008, 0.007],
        [0.003, 0.018],
        [0.003, 0.096],
        [0.009, 0.103],
        [0.034, 0.115],
        [0.046, 0.127],
        [0.051, 0.149],
        [0.049, 0.176],
        [0.036, 0.224],
      ],
      'crystal',
      24,
    )
    for (const [y, r] of [
      [0.224, 0.036],
      [0.003, 0.036],
    ])
      k.ring([0, y, 0], r, 0.0009, 'steel')
    if (!upsideDown) {
      k.turned(
        [0, 0, 0],
        [
          [0.001, 0.105],
          [0.031, 0.116],
          [0.044, 0.129],
          [0.049, 0.15],
          [0.001, 0.15],
        ],
        'merlot',
        24,
      )
    }
  })
}

function arch(k) {
  const { box, rod, tube, add, emit } = k
  const edge = (u, r) => [-r * cos(PI * u), 2.034 + r * sin(PI * u)]
  // Project the marble continuously over the flat face, including the arch.
  add(
    surface(54, 14, (u, v) => {
      const [x, y] = edge(u, 0.606)
      return [x, 0.924 + v * (y - 0.924), 0.077]
    }),
    'stone',
  )
  for (const [r, z, gauge, finish] of [
    [0.62, 0.08, 0.019, 'brass'],
    [0.597, 0.084, 0.008, 'light'],
  ]) {
    const curve = Array.from({ length: 45 }, (_, i) => [...edge(i / 44, r), z])
    tube(curve, gauge, finish, 8, 48)
    for (const d of [-1, 1]) rod([d * r, 0.925, z], [d * r, 2.034, z], gauge, finish)
  }
  const amber = [1.47, 0.785, 0.314]
  for (let i = 0; i <= 10; i++) emit([...edge(i / 10, 0.575), 0.123], amber, 0.31)
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) emit([d * 0.56, 1.046 + i * 0.2, 0.119], amber, 0.29)
  // Brass-rimmed display ledge with underslung glass rails.
  box([0, 1.79, 0.214], [1.19, 0.045, 0.298], 'cellarOak', 0.004)
  box([0, 1.79, 0.365], [1.198, 0.04, 0.008], 'brass')
  box([0, 1.762, 0.169], [1.134, 0.012, 0.031], 'light')
  for (const x of [-0.34, 0, 0.34]) emit([x, 1.735, 0.179], [1.06, 0.641, 0.3], 0.62)
  for (const x of [-0.427, -0.293, 0.293, 0.427]) {
    for (const d of [-1, 1]) {
      box([x + d * 0.038, 1.749, 0.24], [0.004, 0.037, 0.202], 'brass')
      box([x + d * 0.024, 1.731, 0.24], [0.03, 0.004, 0.202], 'brass')
    }
    stemware(k, [x, 1.741, 0.247], true)
  }
  for (let i = 0; i < 5; i++) bottle(k, [(i - 2) * 0.176, 1.813, 0.223], i + 2)
  // A circular brass medallion with a vine motif.
  k.ring([0, 2.35, 0.087], 0.123, 0.003, 'brass', [0, 0, 0])
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 3 - j; i++)
      k.cyl(
        [(i - 1 + j / 2) * 0.043, 2.377 - 0.038 * j, 0.088],
        0.018,
        0.018,
        0.009,
        'brass',
        [PI / 2, 0, 0],
        20,
      )
  k.oval([0.02, 2.416, 0.09], [0.037, 0.013, 0.004], 'brass', [0, 0, 0.48], 16)
}

function counter(k) {
  const { box, local, turned, rod, emit } = k
  box([0, 0.474, 0.287], [1.41, 0.86, 0.535], 'ink')
  box([0, 0.919, 0.337], [1.444, 0.053, 0.555], 'stone', 0.008)
  for (const sign of [-1, 1]) {
    box([sign * 0.505, 0.484, 0.558], [0.39, 0.796, 0.04], 'cellarOak', 0.003)
    for (let j = 0; j < 13; j++)
      box([sign * (0.329 + j * 0.029), 0.484, 0.586], [0.018, 0.79, 0.022], 'walnut', 0.004)
    box([sign * 0.493, 0.83, 0.608], [0.159, 0.012, 0.024], 'brass', 0.003)
  }
  // Under-counter wine fridge, with the bottle necks visible behind glass.
  box([0, 0.49, 0.392], [0.606, 0.812, 0.351], 'metal')
  box([0, 0.469, 0.569], [0.548, 0.686, 0.008], 'screen')
  for (let i = 0; i < 5; i++) {
    const y = 0.184 + i * 0.121
    box([0, y, 0.579], [0.527, 0.016, 0.015], 'walnut')
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.1
      k.cyl([x, y + 0.052, 0.58], 0.034, 0.039, 0.018, 'bottle', [PI / 2, 0, 0], 16)
      k.cyl([x, y + 0.052, 0.593], 0.015, 0.015, 0.012, j % 3 ? 'capsule' : 'brass', [PI / 2, 0, 0], 12)
    }
  }
  box([0, 0.47, 0.604], [0.554, 0.696, 0.006], 'glass')
  box([0, 0.814, 0.614], [0.541, 0.026, 0.039], 'steel', 0.005)
  for (let i = 0; i < 4; i++) box([0, 0.057 + 0.012 * i, 0.566], [0.564, 0.006, 0.009], 'black')
  box([0, 0.887, 0.552], [1.394, 0.009, 0.018], 'light')
  for (const x of [-0.49, 0, 0.49]) emit([x, 0.848, 0.637], [0.69, 0.385, 0.182], 0.45)
  // Decanter, two filled glasses and a bottle on the work surface.
  local([-0.154, 0.946, 0.383], 0.074, () => {
    k.cyl([0, 0.009, 0], 0.2, 0.191, 0.017, 'walnut', null, 64)
    k.ring([0, 0.018, 0], 0.197, 0.003, 'brass')
    bottle(k, [-0.104, 0.018, -0.034], 0)
    const pedestal = [0.058, 0.018, 0.008]
    turned(
      pedestal,
      [
        [0.001, 0],
        [0.101, 0],
        [0.117, 0.018],
        [0.121, 0.039],
        [0.115, 0.063],
        [0.071, 0.096],
        [0.034, 0.136],
        [0.021, 0.194],
        [0.023, 0.247],
        [0.037, 0.282],
      ],
      'crystal',
    )
    turned(
      pedestal,
      [
        [0.001, 0.006],
        [0.098, 0.006],
        [0.113, 0.021],
        [0.117, 0.039],
        [0.109, 0.064],
        [0.001, 0.064],
      ],
      'merlot',
    )
    k.ring([0.058, 0.3, 0.008], 0.037, 0.0017, 'steel')
  })
  stemware(k, [0.199, 0.946, 0.401])
  stemware(k, [0.333, 0.946, 0.323])
  rod([-0.521, 0.955, 0.432], [-0.479, 0.955, 0.445], 0.01, 'oak')
}

function sideRack(k, left) {
  const { box, emit, rod } = k
  const depth = left ? 0.249 : 0.307
  box([0, 1.548, 0.029], [2.407, 3.085, 0.049], 'cellarOak')
  box([0, 0.142, depth / 2], [2.4, 0.246, depth], 'cellarOak', 0.004)
  box([0, 2.848, depth / 2], [2.397, 0.477, depth], 'cellarOak')
  for (const x of [-1.185, 0, 1.185]) {
    box([x, 1.435, depth / 2], [0.034, 2.362, depth], 'walnut', 0.003)
    box([x, 1.435, depth], [0.016, 2.347, 0.007], 'brass')
  }
  for (const d of [-1, 1]) {
    const center = d * 0.59
    box([center, 1.43, 0.056], [1.147, 2.359, 0.01], 'reveal')
    for (const x of [center - 0.553, center + 0.553]) {
      box([x, 1.433, 0.072], [0.012, 2.279, 0.014], 'light')
      for (let i = 0; i < 6; i++) emit([x, 0.465 + 0.36 * i, 0.111], [0.95, 0.515, 0.238], 0.342)
    }
    if (left) {
      // Label-forward horizontal storage on paired, wall-mounted brass pins.
      for (let col = 0; col < 3; col++) {
        const x = center + (col - 1) * 0.358
        for (const t of [-0.104, 0.003]) box([x + t, 1.43, 0.076], [0.013, 2.24, 0.018], 'metal')
        for (let i = 0; i < 12; i++) {
          const y = 0.379 + 0.19 * i
          for (const t of [-0.104, 0.003]) {
            rod([x + t, y - 0.044, 0.079], [x + t, y - 0.044, 0.213], 0.007, 'brass', 0.007, 8)
            rod([x + t, y - 0.044, 0.212], [x + t, y - 0.018, 0.212], 0.007, 'brass', 0.007, 8)
          }
          if ((i * 3 + col + (d + 1) * 4) % 17 !== 2)
            bottle(k, [x - 0.152, y, 0.164], i + col + (d + 1), true)
        }
      }
    } else {
      // Group the standing bottles by vintage, leaving breathing room on each ledge.
      for (let row = 0; row < 5; row++) {
        const y = 0.504 + 0.451 * row
        box([center, y, 0.183], [1.152, 0.029, 0.247], 'walnut', 0.004)
        box([center, y, 0.308], [1.152, 0.012, 0.005], 'brass')
        box([center, y - 0.016, 0.114], [1.101, 0.008, 0.022], 'light')
        emit([center, y - 0.048, 0.129], [0.98, 0.571, 0.292], 0.545)
        const count = row % 2 ? 5 : 6
        for (let i = 0; i < count; i++) {
          const x = center + (i - (count - 1) / 2) * 0.151
          bottle(k, [x, y + 0.015, 0.186], row + (d + 1) + (i >= 3 ? 1 : 0))
        }
      }
    }
    for (const y of [0.258, 2.6]) box([center, y, 0.163], [1.152, 0.017, 0.192], 'walnut')
    box([center, 2.583, 0.184], [1.119, 0.009, 0.023], 'light')
    for (const x of [center - 0.25, center + 0.25]) emit([x, 2.541, 0.195], [1.386, 0.814, 0.427], 0.676)
  }
}

export function cellar(k) {
  const { local, box, cyl, emit } = k
  local([17.39, 0, 0.16], 0, () => {
    box([0, 1.54, 0.034], [1.956, 3.068, 0.067], 'cellarOak')
    for (const d of [-1, 1])
      for (let i = 0; i < 9; i++)
        box([d * (0.66 + i * 0.035), 1.55, 0.079], [0.024, 3.05, 0.03], 'walnut', 0.003)
    arch(k)
    counter(k)
    k.flush()
    for (const d of [-1, 1]) {
      local([d * 0.978, 0, 1.828], (-d * PI) / 2, () => sideRack(k, d < 0))
      k.flush()
    }
    // Smoked glass entrance with both door leaves slid open.
    for (const d of [-1, 1]) {
      box([d * 0.753, 1.231, 3.094], [0.371, 2.414, 0.013], 'glass')
      for (const x of [0.563, 0.947]) box([d * x, 1.234, 3.094], [0.022, 2.442, 0.037], 'metal')
      for (const y of [0.025, 2.436]) box([d * 0.752, y, 3.094], [0.396, 0.033, 0.038], 'metal')
      box([d * 0.612, 1.116, 3.094], [0.011, 0.467, 0.119], 'brass', 0.004)
    }
    box([0, 2.472, 3.094], [1.916, 0.038, 0.045], 'metal')
    for (const z of [1.026, 2.296]) {
      cyl([0, 3.077, z], 0.067, 0.067, 0.044, 'metal')
      cyl([0, 3.051, z], 0.046, 0.046, 0.011, 'light')
      emit([0, 2.83, z], [1.533, 1.039, 0.625], 1.98)
    }
    box([0, 0.009, 1.791], [0.853, 0.018, 1.857], 'wool', 0.008)
    for (const d of [-1, 1]) {
      box([d * 0.393, 0.018, 1.791], [0.005, 0.002, 1.79], 'taupe')
      box([0, 0.018, 1.791 + d * 0.895], [0.79, 0.002, 0.005], 'taupe')
    }
  })
}
