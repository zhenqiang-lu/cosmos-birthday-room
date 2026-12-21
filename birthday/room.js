import { lounge } from './lounge.js'
import { study } from './study.js'
import * as T from 'three'
import { cos, sin, tau } from './geometry.js'
import { interior, wood, fabric, metal, brocade } from './interior.js'
import { detailing, walnut, oak, brass, ivory, wine } from './decor.js'
import { architecture, windowWall } from './architecture.js'
import { bedroom } from './bedroom.js'

export function makeRoom(scene) {
  const kit = detailing(scene, interior(scene))
  const updateChandelier = architecture(kit)
  windowWall(kit)
  bedroom(kit)
  study(kit)
  const updateFire = lounge(kit)
  const { box, oval, line, pole, shadow, target, targets, finish } = kit
  // A wall clock, with hands driven by the local time.
  const clock = [-6.31, 2.09, 0.332]
  for (const [r, x, c] of [
    [0.45, 0, walnut],
    [0.423, 0.06, brass],
    [0.399, 0.072, ivory],
  ]) {
    pole([clock[0] + x, clock[1], clock[2]], r, r, 0.042, c, r === 0.423 ? metal : 0, [0, 0, Math.PI / 2], 72)
  }
  for (let i = 0; i < 60; i++) {
    const a = (tau * i) / 60
    box(
      [clock[0] + 0.105, clock[1] + 0.339 * cos(a), clock[2] + 0.339 * sin(a)],
      [0.012, i % 5 ? 0.022 : 0.068, i % 5 ? 0.006 : 0.021],
      walnut,
      0,
      0,
      [a, 0, 0],
    )
  }
  const hands = [0.214, 0.306, 0.361].map((len, i) => {
    const width = i === 2 ? 0.007 : 0.022
    const hand = new T.Mesh(
      new T.BoxGeometry(0.014, len, width).translate(0, len * 0.4, 0),
      new T.MeshBasicMaterial({ color: i === 2 ? '#da6040' : '#713733' }),
    )
    hand.position.set(clock[0] + 0.116 + 0.012 * i, clock[1], clock[2])
    scene.add(hand)
    return hand
  })
  oval([clock[0] + 0.153, clock[1], clock[2]], [0.03, 0.031, 0.031], brass, metal)
  function updateClock() {
    const now = new Date()
    const seconds = now.getSeconds()
    const minutes = now.getMinutes() + seconds / 60
    hands[0].rotation.x = (-(now.getHours() + minutes / 60) * tau) / 12
    hands[1].rotation.x = (-minutes * tau) / 60
    hands[2].rotation.x = (-seconds * tau) / 60
  }
  // Walnut pedestal table, linen runner, birthday parcels and ribbons.
  shadow(0, 0.028, 0, 3.46, 3.46, 0.9)
  for (const [y, rt, rb, h] of [
    [0.08, 0.39, 0.59, 0.09],
    [0.21, 0.14, 0.37, 0.21],
    [0.5, 0.13, 0.16, 0.43],
    [0.73, 0.39, 0.125, 0.17],
    [0.82, 0.973, 0.935, 0.1],
    [0.901, 1.04, 1.035, 0.092],
  ]) {
    pole([0, y, 0], rt, rb, h, oak, wood, undefined, 104)
  }
  pole([0, 0.854, 0], 1.031, 1.031, 0.014, brass, metal, undefined, 104)
  // Follow the circular top over its rounded lip, increasing the folds below it.
  function cloth(u, v) {
    const x = u * 0.424
    const edge = Math.sqrt(1.04 ** 2 - x * x)
    const fall = Math.max(0, Math.abs(v) - edge + 0.042)
    const tilt = Math.min(Math.PI / 2, fall / 0.064)
    const free = Math.max(0, fall - 0.1)
    const fold = 0.045 * sin(13 * u + 0.8 * free) + 0.021 * cos(22 * u + free * 4.7)
    return [
      x + free * 0.029 * sin(12 * u),
      0.958 - 0.064 * (1 - cos(tilt)) - free + 0.014 * free * cos(6 * u),
      Math.sign(v) * (Math.min(Math.abs(v), edge - 0.042) + 0.064 * sin(tilt) + free * (0.045 + fold)),
    ]
  }
  const length = 1.608
  const runner = new T.PlaneGeometry(1, 1, 70, 110)
  const { position, uv } = runner.attributes
  for (let i = 0; i < position.count; i++)
    position.setXYZ(i, ...cloth(uv.getX(i) * 2 - 1, length * (1 - uv.getY(i) * 2)))
  runner.computeVertexNormals()
  kit.shape(runner, '#ffd9b3', [0, 0, 0], brocade)
  for (const d of [-1, 1]) {
    for (const u of [0.86, 0.91, 0.988])
      line(
        Array.from({ length: 111 }, (_, i) => cloth(d * u, length * (i / 55 - 1))),
        u === 0.86 ? 0.007 : 0.004,
        wine,
        fabric,
      )
    for (const v of [1.523, 1.553, 1.59])
      line(
        Array.from({ length: 71 }, (_, i) => cloth(i / 35 - 1, v * d)),
        0.005,
        wine,
        fabric,
      )
    for (let i = 0; i < 35; i++) {
      const [x, y, z] = cloth(i / 17 - 1, d * length)
      oval([x, y - 0.013, z], [0.012, 0.018, 0.012], brass, metal)
      pole([x, y - 0.058, z], 0.006, 0.012, 0.078, ivory, fabric, undefined, 8)
    }
  }
  for (const [y, r] of [
    [0.046, 0.59],
    [0.189, 0.281],
    [0.667, 0.137],
    [0.788, 0.328],
    [0.833, 0.946],
  ])
    kit.ring(0, y, 0, r, 0.009)
  for (let i = 0; i < 40; i++) {
    const a = (i * tau) / 40
    line(
      [
        [0.151 * sin(a), 0.372, 0.151 * cos(a)],
        [0.129 * sin(a), 0.681, 0.129 * cos(a)],
      ],
      0.009,
      walnut,
      wood,
    )
  }
  // Porcelain, ganache-filled macarons and a small gold cake fork.
  kit.section([-0.569, 0.95, 0.507], -0.17, () => {
    kit.turned(
      [0, 0, 0],
      [
        [0, 0],
        [0.116, 0],
        [0.193, 0.021],
        [0.204, 0.036],
        [0.202, 0.04],
        [0.148, 0.014],
        [0.001, 0.014],
      ],
      ivory,
      0,
    )
    kit.ring(0, 0.039, 0, 0.201, 0.004)
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3,
        x = 0.093 * sin(a),
        z = 0.093 * cos(a)
      const c = ['#d65975', '#aaca73', '#ab6b4a'][j]
      for (const d of [-1, 1]) oval([x, 0.059 + d * 0.02, z], [0.068, 0.024, 0.068], c, fabric)
      pole([x, 0.059, z], 0.063, 0.064, 0.019, ivory)
    }
    shadow(0, 0.001, 0, 0.494, 0.49)
  })
  kit.section([0.559, 0.95, 0.5], -0.363, () => {
    oval([0, 0.012, 0.04], [0.016, 0.006, 0.125], brass, metal)
    box([0, 0.012, -0.074], [0.051, 0.012, 0.029], brass, metal, 0.005)
    for (let i = 0; i < 4; i++)
      box([0.014 * (i - 1.5), 0.015, -0.117], [0.005, 0.007, 0.063], brass, metal, 0, [-0.12, 0, 0])
    shadow(0, 0.001, 0.03, 0.096, 0.367, 0.46)
  })
  kit.teacup(0.674, 0.949, -0.519, 0.874)
  shadow(0, 0.961, 0, 1.56, 1.52, 0.92)
  function gift(x, z, s, c, ribbon) {
    const y = 0.948
    shadow(x, y + 0.002, z, s * 2.3, s * 2.2, 0.89)
    box([x, y + s * 0.42, z], [s, s * 0.84, s], c, brocade, 0.012)
    box([x, y + s * 0.8, z], [s * 1.064, s * 0.19, s * 1.064], c, 0, 0.009)
    for (const d of [-1, 1]) {
      box([x, y + s * 0.45, z], [s * 0.169, s * 0.916, s * 1.074], ribbon, metal, 0.004, [
        0,
        d > 0 ? Math.PI / 2 : 0,
        0,
      ])
      const points = []
      for (let i = 0; i <= 24; i++) {
        const a = (tau * i) / 24
        points.push([
          x + d * s * 0.155 * (1 - cos(a)),
          y + s * (0.96 + 0.078 * (1 - cos(a)) + 0.105 * sin(a)),
          z + 0.04 * s * sin(a),
        ])
      }
      line(points, s * 0.031, ribbon, metal)
      line(
        [
          [x, y + s * 0.956, z],
          [x + d * s * 0.252, y + s * 0.92, z + 0.196 * s],
          [x + d * s * 0.457, y + s * 0.925, z + 0.361 * s],
        ],
        s * 0.021,
        ribbon,
        metal,
      )
    }
    oval([x, y + 0.965 * s, z], [0.078 * s, 0.085 * s, 0.118 * s], ribbon, metal)
    target('gift', [x, y + s * 0.51, z], [s * 1.08, s * 1.19, s * 1.08])
  }
  gift(-0.675, -0.115, 0.347, '#ac3751', '#ffbc4d')
  gift(0.66, -0.21, 0.317, '#efaa72', '#b93042')
  gift(0.718, 0.159, 0.21, '#527d75', '#ffd06b')
  for (let i = 0; i < 72; i++) {
    const a = 2.4 * i,
      r = 0.54 + 0.423 * (0.5 + 0.5 * sin(i * 31))
    const x = sin(a) * r,
      z = cos(a) * r
    box(
      [x, Math.abs(x) < 0.42 ? 0.962 : 0.952, z],
      [0.014, 0.003, 0.033],
      ['#ffc326', '#cc3455', '#fa996b', '#f2d0a3'][i % 4],
      metal,
      0,
      [0, i * 5, 0],
    )
  }

  const uniforms = finish()
  return { uniforms, targets, updateClock, updateFire, updateChandelier }
}
