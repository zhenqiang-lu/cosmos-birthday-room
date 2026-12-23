import { vase } from './details.js'
import { height, walls, openings, glazing, width, depth } from './plan.js'
import { PI, sin, cos, tau, surface } from './geometry.js'

export function shell(k) {
  const { box, local, add, cyl, emit, flush } = k
  // A single grid across the whole footprint with two millimetre joints.
  box([10, -0.037, 6], [width, 0.07, depth], 'joint', 0, null, 0.22)
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 10; j++)
      box([0.625 + 1.25 * i, -0.012, 0.6 + j * 1.2], [1.248, 0.024, 1.198], 'tile', 0, null, 0.098)
  flush()
  box([10, height + 0.07, 6], [width, 0.14, depth], 'ceiling', 0, null, 0.135)
  flush()
  function span({ axis, offset, from, to }, fn, inside = false) {
    const mid = (from + to) / 2
    const a = axis === 'x' ? 0 : -PI / 2
    const flip = inside && (axis === 'x' ? offset > 6 : offset < 10)
    local(axis === 'x' ? [mid, 0, offset] : [offset, 0, mid], a + (flip ? PI : 0), () => fn(to - from))
  }
  for (const wall of walls)
    span(wall, (w) => {
      const d = wall.thickness
      box([0, height / 2, 0], [w, height, d], 'plaster', 0, null, 0.108)
      for (const s of [-1, 1]) {
        box([0, 0.045, s * (d / 2 + 0.004)], [w, 0.09, 0.008], 'base')
        box([0, 0.092, s * (d / 2 + 0.002)], [w, 0.004, 0.004], 'reveal')
      }
    })
  flush()
  for (const hole of openings)
    span(hole, (w) => {
      const t = hole.thickness
      box([0, 2.8, 0], [w, 0.6, t], 'plaster')
      const finish = w > 1.2 ? 'metal' : 'oak'
      for (const s of [-1, 1]) {
        box([(s * (w - 0.026)) / 2, 1.25, 0], [0.027, 2.5, t + 0.014], finish, 0.002)
        box([(s * (w - 0.06)) / 2, 1.24, 0], [0.04, 2.48, 0.031], 'reveal', 0.002)
      }
      box([0, 2.49, 0], [w, 0.027, t + 0.014], finish)
      box([0, 2.464, 0], [w - 0.05, 0.014, 0.035], 'metal')
      // Open pocket leaf, flush recessed pull and top channel.
      if (w < 1.2) {
        const side = hole.from === 2.94 || hole.from === 5.21 ? -1 : 1
        box([side * (w / 2 - 0.073), 1.225, 0], [0.094, 2.44, 0.039], 'oak', 0.002)
        for (const d of [-1, 1])
          box([side * (w / 2 - 0.087), 1.04, d * 0.021], [0.021, 0.153, 0.004], 'metal', 0.002)
      }
    })
  // A slim track and stacked glass panel separate the cooking zone.
  box([15.812, 2.447, 6.29], [0.058, 0.05, 2.787], 'metal')
  box([15.814, 1.23, 5.668], [0.013, 2.383, 1.349], 'glass')
  for (const z of [4.996, 6.343]) box([15.814, 1.23, z], [0.026, 2.408, 0.028], 'metal')
  for (const y of [0.038, 2.419]) box([15.814, y, 5.67], [0.026, 0.024, 1.35], 'metal')
  box([15.86, 1.08, 6.324], [0.082, 0.373, 0.028], 'metal', 0.005)
  // Low-profile entry joinery keeps the clear passage over 0.9 m.
  for (let i = 0; i < 6; i++)
    box([16.095 + i * 0.658, 1.541, 4.464], [0.653, 3.076, 0.04], i < 2 ? 'oak' : 'stone')
  box([17.769, 0.783, 4.345], [3.36, 0.211, 0.262], 'walnut', 0.012)
  box([17.769, 0.904, 4.34], [3.371, 0.034, 0.277], 'stone', 0.005)
  box([17.769, 0.669, 4.238], [3.267, 0.013, 0.011], 'light')
  for (let i = 0; i < 5; i++) emit([16.52 + 0.614 * i, 0.621, 4.245], [0.66, 0.42, 0.228], 0.481)
  box([17.075, 1.55, 4.428], [0.014, 3.062, 0.016], 'light')
  for (let i = 0; i < 5; i++) emit([17.075, 0.35 + i * 0.578, 4.387], [0.585, 0.381, 0.226], 0.419)
  vase(k, [17.278, 0.922, 4.326], 0.87, 'matcha')
  // A shallow catchall for keys at the door.
  local([18.293, 0.922, 4.323], PI, () => {
    k.turned(
      [0, 0, 0],
      [
        [0.001, 0],
        [0.073, 0],
        [0.108, 0.031],
        [0.102, 0.035],
        [0.071, 0.009],
        [0.001, 0.009],
      ],
      'taupe',
    )
    k.ring([-0.038, 0.014, 0.018], 0.021, 0.002, 'steel')
    for (const offset of [0, 0.64]) {
      local([-0.019, 0.012, 0.014], offset, () => {
        k.ring([0.004, 0.002, 0], 0.01, 0.003, 'brass')
        box([0.032, 0.003, 0], [0.046, 0.004, 0.009], 'brass')
        box([0.05, 0.003, 0.006], [0.007, 0.004, 0.009], 'brass')
      })
    }
  })
  // Recessed entry door in the east facade.
  local([19.835, 0, 3.94], -PI / 2, () => {
    box([0, 1.23, 0.012], [1.158, 2.46, 0.03], 'metal')
    box([0, 1.22, 0.039], [1.114, 2.42, 0.029], 'oak')
    box([0.41, 1.12, 0.085], [0.026, 0.66, 0.055], 'metal', 0.004)
    box([-0.38, 1.23, 0.055], [0.012, 2.4, 0.005], 'reveal')
  })
  flush()
  for (const win of glazing)
    span(
      win,
      (w) => {
        const bath = win.axis === 'x' && win.offset < 1 && [5, 14.36].includes(win.from)
        const sill = bath ? 1.02 : win.axis === 'z' && win.from === 5.17 ? 0.96 : 0.023
        const h = 2.94 - sill
        const panes = Math.max(1, Math.round(w / 1.53))
        if (sill > 0.1) box([0, sill / 2, 0], [w, sill, 0.16], 'plaster')
        box([0, 3.02, 0], [w, 0.16, 0.16], 'plaster')
        box([0, sill + h / 2, -0.015], [w, h, 0.009], bath ? 'frost' : 'glass')
        for (const y of [sill, 2.918]) box([0, y, 0.01], [w, 0.052, 0.122], 'metal')
        for (let i = 0; i <= panes; i++) {
          const x = w * (i / panes - 0.5)
          box([x, sill + h / 2, 0.01], [0.041, h, 0.113], 'metal', 0.003)
          box([x, sill + h / 2, 0.071], [0.025, h, 0.009], 'black')
        }
        if (sill > 0.1) return
        const curtainWidth = Math.min(w * 0.2, 0.89)
        box([0, 2.978, 0.17], [w, 0.036, 0.078], 'reveal')
        for (const s of [-1, 1]) {
          const folds = Math.round(curtainWidth * 8) + 2
          const veil = surface(
            folds * 16,
            24,
            (u, v) => {
              const a = tau * folds * u + 0.1 * sin(v * 6) + v * 0.2
              return [
                s * (w * 0.5 + 0.08 - u * curtainWidth * (1.16 - v * 0.21)),
                0.015 + v * 2.96 + 0.019 * (1 - v) * sin(a),
                0.208 + 0.062 * cos(a) + 0.025 * sin(2 * a) + 0.03 * sin(3 * v + u),
              ]
            },
            s === 1,
          )
          add(veil, 'linen')
        }
      },
      true,
    )
  flush()

  function track(x, z, length, angle = 0) {
    local([x, 3.08, z], angle, () => {
      box([0, 0, 0], [length, 0.041, 0.044], 'black')
      const modules = Math.ceil(length / 2.1)
      for (let i = 0; i < modules; i++) {
        const u = length * ((i + 0.5) / modules - 0.5)
        box([u - 0.18, -0.021, 0], [0.29, 0.009, 0.024], 'light')
        for (let j = 0; j < 2; j++) {
          const t = u + 0.17 + j * 0.113
          cyl([t, -0.066, 0], 0.033, 0.033, 0.114, 'metal', null, 16)
          cyl([t, -0.124, 0], 0.024, 0.024, 0.006, 'light', null, 16)
        }
        emit([u, 2.925, 0], [0.28, 0.21, 0.15], 1.24)
      }
    })
  }
  track(7.62, 6.94, 12.97)
  track(7.62, 10.82, 12.97)
  track(17.97, 6.36, 2.67)
  track(18.14, 9.01, 2.7)
  track(10.42, 5.22, 8.3)
  for (const x of [3.14, 7.93, 11.26]) track(x, 2.09, 2.84, PI / 2)
  for (const [x, z, len] of [
    [4.29, 6.45, 5.4],
    [8.03, 11.39, 15.32],
    [17.8, 11.39, 3.93],
    [9.42, 4.72, 6.96],
    [1.82, 0.59, 3.24],
    [8.73, 0.56, 2.99],
    [12.1, 0.56, 2.99],
  ]) {
    const sign = z > 6.8 || z < 1 ? -1 : 1
    box([x, 3.044, z], [len, 0.112, 0.243], 'ceiling')
    box([x, 2.98, z - 0.103 * sign], [len, 0.017, 0.026], 'light')
    const n = Math.ceil(len / 0.75)
    for (let i = 0; i < n; i++)
      emit([x + len * ((i + 0.5) / n - 0.5), 2.95, z - 0.148 * sign], [0.73, 0.482, 0.248], 0.36)
  }
  for (const [x, z] of [
    [5.7, 1.5],
    [5.67, 3.53],
    [15.09, 1.62],
    [18.967, 1.72],
    [18.6, 3.9],
    [12.6, 5.5],
    [3.51, 5.28],
    [1.29, 5.26],
  ]) {
    cyl([x, 3.092, z], 0.064, 0.064, 0.019, 'metal')
    cyl([x, 3.079, z], 0.045, 0.045, 0.012, 'light')
    emit([x, 2.76, z], [1.32, 1.12, 0.89], 1.74)
  }
  flush()
}
