import * as T from 'three'
import { wood, metal, fabric, luminous, brocade } from './interior.js'
import { oak, walnut, dark, brass, ivory, jade, wine } from './decor.js'
import { fixtures, anchor } from './layout.js'
import { sin, cos, surface } from './geometry.js'
import { cushion } from './bedroom.js'

function fireplace(k) {
  const { section, turned, pole, box, line, oval, shadow, art, place, target, glow } = k
  const flames = []
  const [x, z] = fixtures.fireplace
  section([x, 0, z], Math.PI, () => {
    shadow(0, 0.004, 0.205, 4.39, 2.26, 0.91)
    const stone = '#d4ae8a'
    box([0, 0.109, 0.01], [3.18, 0.186, 1.091], stone, 0, 0.026)
    box([0, 0.722, -0.326], [2.26, 1.07, 0.185], dark, wood)
    for (let j = 0; j < 8; j++)
      for (let i = -3; i <= 3; i++)
        box(
          [0.337 * i + (j % 2) * 0.168, 0.275 + 0.135 * j, -0.211],
          [0.329, 0.129, 0.081],
          i % 2 ? '#5d302a' : '#482424',
          0,
          0.007,
        )
    for (const d of [-1, 1]) {
      box([d * 1.112, 0.829, -0.036], [0.617, 1.286, 0.738], stone, 0, 0.027)
      for (let i = -2; i <= 2; i++)
        box([d * 1.112 + i * 0.077, 0.82, 0.332], [0.042, 0.911, 0.061], ivory, 0, 0.017)
      box([d * 1.112, 0.266, 0.005], [0.688, 0.202, 0.879], ivory, 0, 0.017)
      box([d * 1.112, 1.351, 0.005], [0.688, 0.177, 0.879], ivory, 0, 0.019)
      oval([d * 1.112, 1.349, 0.443], [0.074, 0.074, 0.023], brass, metal)
    }
    box([0, 1.37, -0.03], [2.21, 0.252, 0.66], stone, 0, 0.011)
    for (const [y, h, w, c] of [
      [1.458, 0.062, 2.94, ivory],
      [1.516, 0.071, 3.01, walnut],
      [1.552, 0.015, 3.084, brass],
      [1.615, 0.115, 3.18, oak],
    ])
      box([0, y, -0.016], [w, h, 0.86 + (w - 2.91) * 0.5], c, c === brass ? metal : wood, 0.012)
    art([0, 2.621, -0.508], 1.582, 1.431, 2)
    k.bouquet(1.089, 1.675, 0.057, 1.1)
    for (let j = 0; j < 3; j++) {
      const h = 0.191 + 0.091 * j,
        x = -1.31 + 0.188 * j
      turned(
        [x, 1.674, 0.096],
        [
          [0.082, 0],
          [0.089, 0.031],
          [0.017, 0.066],
          [0.017, h - 0.04],
          [0.057, h - 0.024],
          [0.055, h],
        ],
        brass,
        metal,
      )
      pole([x, 1.778 + h, 0.096], 0.032, 0.033, 0.22, ivory)
      oval([x, 1.935 + h, 0.096], [0.024, 0.064, 0.024], '#ffdc66', luminous)
      glow([x, 1.902 + h, 0.096], 0.46)
    }
    for (let i = 0; i < 4; i++)
      pole(
        [0, 0.29 + 0.048 * i, 0.045 + 0.073 * sin(i * 2)],
        0.093,
        0.103,
        1.337,
        i % 2 ? '#562d28' : '#311718',
        wood,
        [0, 0.293 * cos(i * 4), Math.PI / 2 + 0.095 * sin(i)],
      )
    for (let i = -5; i <= 5; i++)
      line(
        [
          [i * 0.13, 0.236, 0.36],
          [i * 0.13, 0.439, 0.407],
        ],
        0.011,
        '#261621',
        metal,
      )
    for (const h of [0.252, 0.425])
      line(
        [
          [-0.741, h, 0.39],
          [0.741, h, 0.39],
        ],
        0.023,
        '#31191a',
        metal,
      )
    const tongues = surface(14, 16, (a, t) => {
      const r = 0.217 * (1 - t) ** 1.44 * sin(Math.PI * t ** 0.462)
      return [r * sin(a) + 0.066 * sin(7 * t) * t, t, 0.7 * r * cos(a)]
    })
    const ember = new T.ShaderMaterial({
      vertexShader: `varying float t;
        void main(){t=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying float t;
        void main(){gl_FragColor=vec4(1.,.65*pow(1.-t,3.),.023, .78*(1.-t));}`,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
    for (let j = 0; j < 25; j++) {
      const p = [0.58 * sin(j * 11.64), 0.395, 0.15 + 0.125 * cos(j * 13.36)]
      flames.push(place(new T.Mesh(tongues, ember), p))
    }
    target('hearth', [0, 0.723, 0.226], [1.661, 1.016, 0.568])
  })
  const halo = glow([x, 0.62, z - 0.35], 1.92)
  k.flush()
  return (t, amount) => {
    halo.visible = amount > 0.04
    halo.scale.setScalar(1.85 * amount)
    flames.forEach((flame, i) => {
      flame.visible = amount > 0.04
      flame.rotation.set(0, Math.PI, 0.17 * sin(6 * t + i), 'YXZ')
      flame.scale.y = Math.max(0.001, (0.592 + 0.18 * sin(9 * t + i) + 0.14 * cos(15 * t + 2 * i)) * amount)
    })
  }
}

function readingNook(k) {
  const { box, oval, section, shadow, turned, lamp, ring, teacup, plant, target, art, line } = k
  section(anchor('sofa'), -Math.PI / 2, () => {
    shadow(0, 0.024, 0, 3.39, 2.53, 0.85)
    for (const d of [-1, 1])
      for (const e of [-1, 1])
        turned(
          [d * 0.843, 0.004, e * 0.571],
          [
            [0.048, 0],
            [0.067, 0.074],
            [0.059, 0.165],
            [0.08, 0.249],
          ],
          walnut,
        )
    box([0, 0.338, 0], [2.02, 0.303, 1.38], jade, fabric, 0.113)
    box([0, 0.889, -0.493], [2.05, 1.424, 0.413], jade, fabric, 0.187, [-0.115, 0, 0])
    for (const d of [-1, 1]) {
      box([d * 0.416, 0.566, 0.111], [0.828, 0.251, 1.131], '#64948a', fabric, 0.107)
      box([d * 0.901, 0.763, 0.031], [0.294, 0.747, 1.309], jade, fabric, 0.134)
      box([d * 0.886, 1.079, 0.031], [0.329, 0.232, 1.331], '#6b9486', fabric, 0.115)
      for (let j = 0; j < 10; j++)
        oval([d * 0.898, 0.391 + 0.074 * j, 0.687], [0.017, 0.017, 0.013], brass, metal)
      cushion(
        k,
        [d * 0.483, 0.935, 0.009],
        0.64,
        0.62,
        0.236,
        d === 1 ? '#fea485' : wine,
        0.262 * d,
        -d * 0.25,
        brocade,
      )
    }
    for (let i = -3; i <= 3; i++)
      for (let j = 0; j < 2; j++)
        oval([i * 0.236, 0.964 + j * 0.338, -0.254 - j * 0.039], [0.031, 0.031, 0.026], '#33534e', fabric)
  })
  const [x, z] = fixtures.tea
  section([x, 0, z], 0, () => {
    shadow(0, 0.027, 0, 1.698, 1.477, 0.83)
    turned(
      [0, 0.01, 0],
      [
        [0.338, 0],
        [0.344, 0.052],
        [0.179, 0.096],
        [0.066, 0.173],
        [0.088, 0.299],
        [0.064, 0.363],
        [0.111, 0.421],
        [0.389, 0.463],
        [0.499, 0.476],
        [0.514, 0.521],
        [0.483, 0.538],
        [0.001, 0.538],
      ],
      walnut,
    )
    ring(0, 0.499, 0, 0.51, 0.008)
    teacup(0.225, 0.55, 0.124)
    for (let i = 0; i < 3; i++) {
      box([-0.162, 0.584 + i * 0.057, 0.028], [0.277, 0.056, 0.377], [jade, wine, dark][i], fabric, 0.005, [
        0,
        0.114 * i,
        0,
      ])
      box([-0.162, 0.584 + i * 0.057, 0.028], [0.279, 0.038, 0.371], ivory, 0, 0, [0, 0.114 * i, 0])
    }
    target('book', [-0.162, 0.649, 0.028], [0.312, 0.198, 0.391])
    plant(0.092, 0.551, -0.261, 0.54)
  })
  turned(
    [5.746, 0, 5.913],
    [
      [0.287, 0],
      [0.297, 0.061],
      [0.064, 0.149],
      [0.026, 0.233],
      [0.027, 1.181],
      [0.136, 1.307],
    ],
    brass,
    metal,
  )
  lamp(5.746, 1.304, 5.913, 1.492)
  for (let j = 0; j < 3; j++)
    art([3.453 + j * 0.857, 2.493 + 0.202 * sin(j * 1.571), 6.551], 0.655, 0.956, [1, 3, 0][j], Math.PI)
  const arch = []
  for (let i = 0; i <= 56; i++) {
    const x = -6.24 + i * 0.221,
      y = 3.959 - 0.495 * Math.abs(sin((Math.PI * i) / 28))
    arch.push([x, y, 6.246])
    if (i % 2) {
      oval([x, y - 0.04, 6.246], [0.034, 0.043, 0.034], '#ffeca5', luminous)
      k.fairyLight([x, y - 0.046, 6.206], 0.426)
    }
  }
  line(arch, 0.007, brass, metal)
  k.flush()
}

function entry(k) {
  const { box, section, shadow, oval, line, plant, art } = k
  section(anchor('wardrobe'), Math.PI / 2, () => {
    shadow(0, 0.003, 0.255, 5.7, 1.45, 0.83)
    box([0, 1.568, 0], [4.105, 3.083, 0.824], walnut, wood, 0.042)
    for (const [y, h, c] of [
      [0.132, 0.165, dark],
      [3.01, 0.115, oak],
      [3.083, 0.018, brass],
      [3.166, 0.133, walnut],
    ])
      box([0, y, 0], [4.211, h, 0.953], c, c === brass ? metal : wood, 0.013)
    for (let i = 0; i < 6; i++) {
      const u = 0.675 * (i - 2.5)
      box([u, 1.58, 0.438], [0.654, 2.681, 0.075], oak, wood, 0.02)
      for (const [h, y] of [
        [0.516, 0.59],
        [1.897, 1.894],
      ]) {
        box([u, y, 0.481], [0.534, h, 0.024], walnut, wood, 0.008)
        box([u, y, 0.493], [0.474, h - 0.082, 0.029], oak, wood, 0.014)
      }
      const hx = u + (i % 2 ? -0.25 : 0.25)
      line(
        [
          [hx, 1.128, 0.491],
          [hx, 1.167, 0.563],
          [hx, 1.427, 0.563],
          [hx, 1.463, 0.491],
        ],
        0.015,
        brass,
        metal,
      )
    }
  })
  section(anchor('doorway'), Math.PI, () => {
    box([0, 1.374, 0.011], [1.582, 2.748, 0.226], walnut, wood)
    box([0, 1.31, 0.14], [1.327, 2.619, 0.081], oak, wood)
    for (const d of [-1, 1])
      for (const y of [0.673, 1.928]) {
        box([d * 0.306, y, 0.2], [0.516, 1.132, 0.052], walnut, wood, 0.022)
        box([d * 0.306, y, 0.229], [0.425, 1.017, 0.028], oak, wood, 0.012)
      }
    oval([0.547, 1.131, 0.289], [0.084, 0.084, 0.078], brass, metal)
    box([0, 2.792, 0.031], [1.703, 0.089, 0.286], oak, wood, 0.014)
  })
  plant(-2.4, 0.005, 5.896, 1.992)
  art([-6.359, 2.202, -2.114], 1.39, 1.581, 0, Math.PI / 2)
  k.flush()
}

export function lounge(k) {
  entry(k)
  readingNook(k)
  return fireplace(k)
}
