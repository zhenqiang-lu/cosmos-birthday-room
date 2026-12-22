import * as T from 'three'
import { charm, cos, sin, tau } from './geometry.js'
import { wood, fabric, metal, brocade } from './interior.js'
import { walnut, ivory, brass, wine } from './decor.js'
import { portrait } from './layout.js'

// The photograph sits just ahead of the mount, inside the raised brass lip.
export function photoFrame(k) {
  const { box, oval, section, shadow, line, picture, loader, shape, target } = k
  const w = 0.426
  const h = (w * 1441) / 1080
  const x = -0.737,
    y = 1.292,
    z = 0.059
  const yaw = 0.16
  shadow(x, 0.951, z, 0.89, 0.57, 0.83)
  section(
    [x, y, z],
    yaw,
    () => {
      box([0, 0, 0], [w + 0.102, h + 0.102, 0.038], walnut, wood, 0.012)
      box([0, 0, 0.02], [w + 0.072, h + 0.072, 0.006], ivory, fabric)
      for (const d of [-1, 1]) {
        for (const [inset, thickness, depth] of [
          [0.042, 0.019, 0.029],
          [0.03, 0.005, 0.025],
          [0.003, 0.005, 0.022],
        ]) {
          const edge = 2 * inset + thickness
          box(
            [d * (w / 2 + inset), 0, depth],
            [thickness, h + edge, thickness],
            brass,
            metal,
            thickness * 0.37,
          )
          box(
            [0, d * (h / 2 + inset), depth],
            [w + edge, thickness, thickness],
            brass,
            metal,
            thickness * 0.37,
          )
        }
        for (const e of [-1, 1]) {
          const u = (w / 2 + 0.041) * d
          const v = (h / 2 + 0.041) * e
          oval([u, v, 0.039], [0.016, 0.016, 0.008], brass, metal)
          oval([u, v, 0.046], [0.008, 0.008, 0.005], '#fff8de')
          for (let i = 1; i < 5; i++) {
            const r = 0.006 - i * 0.0007
            oval([u - d * i * 0.016, v, 0.039], [r, r, r], ivory)
            oval([u, v - e * i * 0.016, 0.039], [r, r, r], ivory)
          }
        }
      }
      shape(charm(true), wine, [0, h / 2 + 0.042, 0.046], metal, undefined, [0.033, 0.033, 0.02])
      picture(loader.load(portrait), [0, 0, 0.024], w, h)
      target('photo', [0, 0, 0.01], [w + 0.104, h + 0.104, 0.064])
    },
    -0.134,
  )
  // Hinged easel and velvet strap on the reverse.
  section([x, 0.95, z], yaw, () => {
    box([0, 0.204, -0.144], [0.111, 0.444, 0.023], walnut, wood, 0.009, [0.445, 0, 0])
    box([0, 0.397, -0.042], [0.125, 0.032, 0.029], brass, metal, 0.007)
    box([0, 0.068, -0.09], [0.044, 0.005, 0.217], wine, fabric)
    for (const d of [-1, 1]) {
      line(
        [
          [d * 0.18, 0.01, 0.024],
          [d * 0.18, 0.01, 0.066],
        ],
        0.011,
        brass,
        metal,
      )
    }
  })
}

// Each box has a hollow shell, a hinged ribboned lid and its own floating charm.
export function present(k, x, z, s, color, ribbon, heart) {
  const { box, oval, line, joint, shape, shadow, target, section } = k
  const y = 0.949
  let lid, jewel, area
  section([x, y, z], 0, () => {
    shadow(0, 0.002, 0, s * 2.3, s * 2.2, 0.89)
    box([0, s * 0.04, 0], [s, s * 0.08, s], color, brocade, 0.005)
    box([0, s * 0.22, 0], [s * 0.91, s * 0.34, s * 0.91], '#ffc991', fabric)
    for (const d of [-1, 1]) {
      box([0, s * 0.4, d * s * 0.474], [s, s * 0.788, s * 0.052], color, brocade, 0.005)
      box([d * s * 0.474, s * 0.4, 0], [s * 0.052, s * 0.788, s * 0.9], color, brocade, 0.005)
      box([0, s * 0.4, d * s * 0.499], [s * 0.169, s * 0.8, s * 0.017], ribbon, metal)
      box([d * s * 0.499, s * 0.4, 0], [s * 0.017, s * 0.8, s * 0.169], ribbon, metal)
    }
    lid = joint([0, s * 0.79, -s * 0.511], () => {
      box([0, s * 0.82, 0], [s * 1.064, s * 0.19, s * 1.064], color, 0, 0.009)
      for (const d of [-1, 1]) {
        box([0, s * 0.82, 0], [s * 0.169, s * 0.209, s * 1.08], ribbon, metal, 0.003, [
          0,
          d > 0 ? Math.PI / 2 : 0,
          0,
        ])
        const points = []
        for (let i = 0; i <= 32; i++) {
          const a = (tau * i) / 32
          points.push([
            d * s * 0.163 * (1 - cos(a)),
            s * (0.98 + 0.078 * (1 - cos(a)) + 0.105 * sin(a)),
            0.04 * s * sin(a),
          ])
        }
        line(points, s * 0.032, ribbon, metal)
        line(
          [
            [0, s * 0.965, 0],
            [d * s * 0.252, s * 0.936, 0.196 * s],
            [d * s * 0.457, s * 0.946, 0.361 * s],
          ],
          s * 0.021,
          ribbon,
          metal,
        )
      }
      oval([0, 0.978 * s, 0], [0.078 * s, 0.085 * s, 0.118 * s], ribbon, metal)
    })
    jewel = joint([0, 0, 0], () => {
      shape(charm(heart), heart ? '#ff4981' : '#ffd34b', [0, 0, 0], metal, undefined, [
        s * 0.366,
        s * 0.366,
        s * 0.366,
      ])
    })
    jewel.visible = false
    area = target('gift', [0, s * 0.6, 0], [s * 1.08, s * 1.2, s * 1.08])
  })
  let open = false
  let progress = 0
  area.userData.present = {
    get open() {
      return open
    },
    toggle() {
      open = !open
      area.scale.y = open ? 1.59 : 1
      area.position.y = y + s * 0.6 * area.scale.y
      return open ? (heart ? '愿你常被惦记，也常被拥抱' : '送你一颗星星，陪你去想去的地方') : null
    },
  }
  return (time, dt, still) => {
    const end = Number(open)
    if (progress === 0 && !open) return
    progress = still ? end : T.MathUtils.clamp(progress + (open ? 1 : -1) * dt * 1.18, 0, 1)
    lid.rotation.x = -1.95 * T.MathUtils.smoothstep(progress, 0, 0.68)
    const lift = T.MathUtils.smoothstep(progress, 0.3, 1)
    jewel.visible = lift > 0
    jewel.scale.setScalar(lift)
    jewel.position.y = y + s * (0.54 + lift * (0.83 + 0.064 * sin(time * 3)))
    jewel.rotation.y = -0.244 + sin(time * 1.6) * 0.52
    jewel.rotation.z = 0.104 * cos(time * 2.1)
  }
}
