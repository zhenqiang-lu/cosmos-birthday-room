import * as T from 'three'
import { batch, charm, cos, lathe, polar, pow, sin, sqrt, surface, tau, tube } from './geometry.js'

const cream = '#fff6e7',
  gold = '#ffbf45',
  rose = '#ff4772'
const berryRows = [11, 12, 11, 10, 8, 6, 4]
function berryRadius(t) {
  return 0.21 * sqrt(Math.max(0, 1 - (t * 1.47 - 0.47) ** 2)) * (1.1 - 0.32 * t)
}

// The dimples in the berry follow the same staggered rows as the seeds.
function strawberry() {
  return surface(72, 50, (a, t) => {
    let dent = 0
    berryRows.forEach((n, row) => {
      const dy = t - (0.09 + 0.14 * row)
      if (Math.abs(dy) > 0.1) return
      const angle = (((a / tau) * n + 0.5 * row + 0.5) % 1) - 0.5
      dent += Math.exp(-62 * angle * angle - 690 * dy * dy)
    })
    const r = berryRadius(t) - 0.012 * dent
    return [
      ...polar(a, r, 0.51 * t),
      1 - dent * 0.22,
      0.75 + 0.6 * t - dent * 0.3,
      0.8 + 0.4 * t - dent * 0.2,
    ]
  })
}

function whippedCream() {
  return surface(60, 32, (a, t) => {
    const fold = cos(a * 7 - 8 * t)
    const r = 0.245 * pow(1 - t, 0.72) * (1 + 0.16 * fold) * (0.8 + 0.29 * Math.min(1, t * 6))
    return [r * sin(a) + 0.086 * pow(t, 4), 0.46 * t, r * cos(a), 0.96 + 0.045 * fold + 0.05 * t]
  })
}

function icing(radius, drops) {
  // A separate rounded lip rolls under each drip and back into the sponge.
  return surface(drops * 20, 12, (a, t, i) => {
    const depth =
      0.15 +
      pow(0.5 + 0.5 * cos(drops * a), 1.28) * (0.21 + 0.072 * cos((drops * a) / 2) + 0.025 * cos(3 * a))
    const [r, y, ao = 1] = [
      [-0.06, -depth + 0.04, 0.57],
      [0.006, -depth, 0.77],
      [0.039, -depth + 0.008, 0.89],
      [0.057, -depth + 0.032],
      [0.059, -depth + 0.07],
      [0.058, -0.074],
      [0.051, -0.038],
      [0.03, -0.011],
      [-0.012, 0.004],
      [-0.07, 0.01],
      [-0.19, 0.01, 0.89],
      [-0.32, 0.01, 0.91],
      [-radius, 0.01, 0.94],
    ][i]
    return [...polar(a, radius + r, y), ao, ao * ao, ao]
  })
}

export const candles = [
  [-0.68, 0.04, 0.83, '#ff6795'],
  [-0.34, -0.4, 0.98, '#61ddeb'],
  [0, 0.32, 1.18, '#ff87b6'],
  [0.36, -0.4, 0.94, '#b891ff'],
  [0.68, 0.07, 0.81, '#ffb846'],
]

export function makeCake(material) {
  const { add, ball, finish } = batch(material)
  const star = charm(),
    heart = charm(true),
    berry = strawberry(),
    swirl = whippedCream()
  const seed = new T.SphereGeometry(1, 6, 4)
  const bead = (a, r, y, size, color = cream) => add(ball, color, polar(a, r, y), size, undefined, 0.76)

  // Lavender porcelain platter with a raised gilded edge and a stepped foot.
  add(
    lathe([
      [0.001, -1.97],
      [1.66, -1.97],
      [1.73, -1.94],
      [1.75, -1.88],
      [2.17, -1.82],
      [2.26, -1.76],
      [2.29, -1.68],
      [2.26, -1.62],
      [2.2, -1.59],
      [2.11, -1.62],
      [1.97, -1.64, 0.78],
      [0.001, -1.64, 0.7],
    ]),
    '#c8a1ff',
    undefined,
    1,
    undefined,
    0.48,
  )
  for (const [r, y, s] of [
    [2.277, -1.68, 0.027],
    [1.72, -1.93, 0.021],
    [2.19, -1.595, 0.016],
  ]) {
    add(new T.TorusGeometry(r, s, 10, 160), gold, [0, y, 0], 1, [Math.PI / 2, 0, 0], 1)
  }

  function tier(r, base, top, count, color, upper) {
    const h = top - base
    add(
      lathe([
        [0, 0],
        [r - 0.04, 0, 0.66],
        [r, 0.06, 0.75],
        [r, 0.21, 0.97, 0.81, 0.89],
        [r, h * 0.53, 1, 0.97, 1],
        [r, h - 0.36, 1, 1.15, 1.07],
        [r, h - 0.21, 0.95, 0.89, 0.93],
        [r, h - 0.04, 0.7],
      ]),
      color,
      [0, base, 0],
    )
    add(icing(r, count * 2), cream, [0, top, 0])
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count
      const isStar = (i % 2 === 1) !== upper
      const y = base + 0.52
      add(
        isStar ? star : heart,
        isStar ? gold : rose,
        polar(a, r + 0.035, y),
        upper ? 0.155 : 0.181,
        [0, a, isStar ? 0.12 : 0],
        0.68,
      )
      for (let j = 1; j < 10; j++) {
        const t = j / 10
        bead(
          a + (tau * t) / count,
          r + 0.005,
          y + 0.02 + 0.19 * sin(Math.PI * t),
          0.029 + 0.019 * sin(Math.PI * t),
        )
      }
      for (let j = 0; j < 6; j++) {
        const angle = a + (tau * j) / (6 * count)
        bead(angle, r - 0.01, base + 0.103, 0.111, upper ? '#ff9cb8' : cream)
        if (j % 2 === 1) bead(angle, r + 0.066, base + 0.186, 0.037, gold)
      }
      bead(a + Math.PI / count, r + 0.02, base + 0.37, 0.054, gold)
    }
  }
  tier(1.91, -1.635, -0.26, 10, '#ff91b4', false)
  tier(1.265, -0.25, 0.95, 8, '#cfa1fc', true)

  const leaf = surface(14, 9, (a, t) => {
    const w = pow(sin(Math.PI * t), 0.74)
    return [0.068 * w * sin(a), 0.012 * w * cos(a) + 0.05 * t * t, -0.26 * t]
  })
  function fruit(a, r, y, s) {
    const origin = new T.Vector3(...polar(a, r, y))
    const fruitRot = new T.Euler(0, a, 0, 'YXZ')
    fruitRot.x = 0.21
    function local(x, height, z) {
      return new T.Vector3(x, height, z).applyEuler(fruitRot).multiplyScalar(s).add(origin).toArray()
    }
    add(berry, '#ff244b', origin.toArray(), s, [0.21, a, 0, 'YXZ'], 0.53)
    berryRows.forEach((n, row) => {
      const t = 0.09 + row * 0.14
      for (let i = 0; i < n; i++) {
        const b = ((i + 0.5 * row) * tau) / n
        const p = polar(b, berryRadius(t) - 0.007, t * 0.51)
        add(seed, '#ffbe76', local(...p), [0.009 * s, 0.016 * s, 0.009 * s], [0, b + a, 0], 0.25)
      }
    })
    for (let j = 0; j < 5; j++) add(leaf, '#7ac345', origin.toArray(), s, [0, a + (j * tau) / 5, 0])
  }
  function toppings(count, r, y, s) {
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count
      fruit(a, r, y, s)
      add(swirl, cream, polar(a + Math.PI / count, r, y), s, [0, a * 3, 0])
      bead(a + (0.21 * tau) / count, r + 0.095, y + 0.07, 0.07 * s, gold)
      bead(a - (0.24 * tau) / count, r + 0.105, y + 0.082, 0.094 * s, '#6554b1')
    }
  }
  toppings(10, 1.61, -0.26, 1.04)
  toppings(7, 1.005, 0.95, 0.95)
  for (let i = 0; i < 48; i++) {
    const a = (tau * i) / 48
    bead(a, 0.76, 0.99, 0.047, i % 3 ? cream : gold)
  }

  // The spiral ribbon follows the wax, with a small pool around each wick.
  const wax = lathe(
    [
      [0.076, 0],
      [0.076, 0.98],
      [0.073, 1],
      [0.042, 1.008],
      [0, 0.992],
    ],
    40,
  )
  const stripe = surface(180, 1, (a, t) => polar(a * 4, 0.077, (a / tau) * 0.91 + t * 0.09), true)
  const wick = tube(
    [
      [0, 0, 0],
      [0.002, 0.05, 0],
      [-0.012, 0.086, 0],
    ],
    0.012,
    6,
  )
  for (const [x, z, h, color] of candles) {
    add(wax, cream, [x, 0.95, z], [1, h, 1])
    add(stripe, color, [x, 0.95, z], [1, h, 1])
    add(wick, '#713746', [x, 0.95 + h, z])
    add(ball, '#ffdf9c', [x, 0.95 + h, z], [0.034, 0.01, 0.034])
  }
  return finish()
}
