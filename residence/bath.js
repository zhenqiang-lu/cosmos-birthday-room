import { vanity } from './everyday.js'
import { PI, sin, cos, tau, surface } from './geometry.js'
import { tap } from './details.js'

export function bathrooms(k) {
  const { box, oval, local, cyl, emit, add, rod } = k
  function toilet(x, z, rotation) {
    local([x, 0.004, z], rotation, () => {
      box([0, 0.373, -0.208], [0.386, 0.733, 0.157], 'ceramic', 0.041)
      box([0, 0.757, -0.214], [0.4, 0.045, 0.171], 'ceramic', 0.016)
      cyl([0, 0.783, -0.208], 0.028, 0.028, 0.007, 'steel')
      oval([0, 0.195, 0.043], [0.151, 0.196, 0.182], 'ceramic')
      oval([0, 0.311, 0.057], [0.198, 0.119, 0.284], 'ceramic')
      oval([0, 0.421, 0.057], [0.202, 0.034, 0.28], 'ceramic')
    })
  }
  function wash(x, z, rotation, w) {
    local([x, 0, z], rotation, () => {
      box([0, 0.548, 0], [w, 0.469, 0.567], 'oak', 0.009)
      for (const d of [-1, 1])
        box([w * 0.25 * d, 0.559, 0.29], [w * 0.5 - 0.009, 0.428, 0.033], 'taupe', 0.003)
      box([0, 0.817, 0.012], [w + 0.04, 0.082, 0.609], 'stone', 0.012)
      const profile = [
        [0.198, 0.117, 0.863],
        [0.277, 0.165, 0.941],
        [0.282, 0.172, 0.97],
        [0.265, 0.158, 0.969],
        [0.212, 0.121, 0.918],
        [0.119, 0.068, 0.888],
        [0.002, 0.001, 0.877],
      ]
      add(
        surface(64, profile.length - 1, (u, v) => {
          const [rx, rz, y] = profile[Math.round(v * (profile.length - 1))]
          return [rx * sin(tau * u), y, 0.051 + rz * cos(tau * u)]
        }),
        'ceramic',
      )
      cyl([0, 0.881, 0.051], 0.021, 0.021, 0.006, 'steel')
      vanity(k, w)
      tap(k, 0, 0.86, -0.189)
      box([0, 1.876, -0.26], [w - 0.011, 1.262, 0.059], 'metal', 0.022)
      box([0, 1.876, -0.227], [w - 0.04, 1.23, 0.012], 'mirror', 0.005)
      for (const d of [-1, 1]) {
        box([(w / 2 - 0.041) * d, 1.876, -0.212], [0.017, 1.193, 0.022], 'light')
        emit([(w / 2 - 0.041) * d, 1.945, -0.16], [0.7, 0.54, 0.39], 0.69)
      }
    })
  }
  wash(4.633, 1.612, PI / 2, 1.11)
  wash(15.988, 2.422, -PI / 2, 1.31)
  toilet(6.694, 1.823, -PI / 2)
  toilet(15.967, 1.311, -PI / 2)
  const profile = [
    [0.615, 0.303, 0.012],
    [0.794, 0.348, 0.51],
    [0.818, 0.376, 0.594],
    [0.81, 0.372, 0.619],
    [0.769, 0.335, 0.613],
    [0.687, 0.292, 0.284],
    [0.576, 0.229, 0.16],
    [0.002, 0.001, 0.155],
  ]
  add(
    surface(88, profile.length - 1, (u, v) => {
      const [rx, rz, y] = profile[Math.round(v * (profile.length - 1))]
      return [5.26 + rx * sin(tau * u), y, 0.612 + rz * cos(tau * u)]
    }),
    'ceramic',
  )
  // A towel folds over a rail next to the freestanding bath.
  local([7.035, 1.433, 0.773], -PI / 2, () => {
    for (const d of [-1, 1]) rod([d * 0.307, 0, 0], [d * 0.307, 0, 0.091], 0.011, 'steel')
    rod([-0.317, 0, 0.091], [0.317, 0, 0.091], 0.011, 'steel')
    for (const [offset, width, key] of [
      [-0.133, 0.287, 'olive'],
      [0.146, 0.211, 'linen'],
    ]) {
      add(
        surface(
          28,
          48,
          (u, v) => {
            const a = PI * Math.max(0, Math.min(1, (v - 0.375) * 8))
            return [
              offset + width * (u - 0.5),
              0.022 * sin(a) - Math.max(0, 0.375 - v, v - 0.5),
              0.091 - (0.022 + 0.009 * sin(7 * u * PI)) * cos(a),
            ]
          },
          true,
        ),
        key,
      )
    }
  })
  box([5.608, 0.011, 1.479], [0.704, 0.022, 0.461], 'wool', 0.01)
  tap(k, 6.179, 0.591, 0.456)
  cyl([6.179, 0.299, 0.456], 0.021, 0.021, 0.6, 'steel')
  box([14.417, 0.029, 0.754], [1.129, 0.058, 1.163], 'tile')
  box([14.996, 1.183, 0.751], [0.012, 2.354, 1.177], 'glass')
  box([14.996, 2.37, 0.751], [0.021, 0.026, 1.186], 'metal')
  for (const z of [0.18, 1.331]) box([14.996, 1.18, z], [0.022, 2.36, 0.026], 'metal')
  box([14.42, 0.063, 0.349], [0.77, 0.007, 0.043], 'steel')
  rod([13.89, 0.99, 0.744], [13.89, 2.261, 0.744], 0.016, 'steel')
  rod([13.89, 2.261, 0.744], [14.392, 2.261, 0.744], 0.016, 'steel')
  cyl([14.392, 2.238, 0.744], 0.153, 0.153, 0.027, 'steel')
  box([13.929, 1.038, 0.744], [0.126, 0.059, 0.32], 'steel', 0.016)
  k.flush()
}
