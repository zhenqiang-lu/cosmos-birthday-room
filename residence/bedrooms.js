import { book, bedsideClock, slippers, planter } from './everyday.js'
import { PI, sin, cos, surface } from './geometry.js'
import { lamp, cabinetry } from './details.js'

// The print uses the full photograph, with its own UVs inside a recessed mat.
function portrait(k) {
  const h = 1.084,
    w = (h * 1080) / 1441
  const frameW = w + 0.164,
    frameH = h + 0.168
  k.local([0, 2.337, 0.056], 0, () => {
    k.box([0, 0, 0.019], [frameW, frameH, 0.038], 'walnut', 0.004)
    k.box([0, 0, 0.04], [frameW - 0.038, frameH - 0.038, 0.009], 'canvas')
    for (const d of [-1, 1]) {
      k.box([0, (d * (frameH - 0.019)) / 2, 0.047], [frameW, 0.019, 0.036], 'walnut', 0.002)
      k.box([(d * (frameW - 0.019)) / 2, 0, 0.047], [0.019, frameH - 0.038, 0.036], 'walnut', 0.002)
    }
    k.box([0, 0, 0.045], [w + 0.008, h + 0.008, 0.002], 'brass')
    const print = surface(12, 16, (u, v) => [(u - 0.5) * w, (v - 0.5) * h, 0.048])
    k.add(print, 'portrait', [0, 0, 0], null, false)
  })
}

// Bedding is continuous across the rounded mattress corners.
function bed(k, x, z, angle, master, key) {
  const { box, local, cushion, pillow, add, emit, tube } = k
  const w = master ? 2 : 1.53
  local([x, 0, z], angle, () => {
    box([0, 0.126, 1.116], [w - 0.142, 0.236, 1.887], 'reveal', 0.027)
    cushion([0, 0.272, 1.163], [w + 0.135, 0.217, 2.135], 'taupe', undefined, false)
    cushion([0, 0.434, 1.167], [w, 0.208, 2.061], 'canvas')
    for (const s of [-1, 1]) {
      cushion([w * 0.25 * s, 0.862, 0.219], [w * 0.5 - 0.005, 1.005, 0.214], 'sand', [-0.057, 0, 0])
      cushion([w * 0.243 * s, 0.768, 0.574], [w * 0.47, 0.224, 0.652], 'canvas', [0.485, 0, 0], true, 0.11)
      pillow([s * 0.239 * w, 0.749, 0.775], w * 0.448, 0.376, key, 0.053 * s, -0.47)
      const u = (w / 2 + (master ? 0.492 : 0.48)) * s
      box([u, 0.354, 0.423], [0.542, 0.317, 0.454], 'oak', 0.028)
      box([u, 0.365, 0.657], [0.518, 0.214, 0.019], 'walnut', 0.004)
      box([u, 0.436, 0.68], [0.18, 0.011, 0.027], 'brass', 0.003)
      if (master) {
        lamp(k, u + 0.065 * s, 0.513, 0.37, 0.84)
        if (s < 0) {
          book(k, [u + 0.127, 0.513, 0.517], 0.06, 'olive', 0.186, 0.203)
          bedsideClock(k, [u + 0.134, 0.546, 0.53])
        } else planter(k, [u - 0.153, 0.513, 0.526])
      } else if (s < 0) lamp(k, u, 0.516, 0.414, 0.84)
    }
    const drape = (u, t, dy) => {
      const a = w / 2 - 0.085,
        e = Math.max(0, Math.abs(u) - a)
      const b = Math.max(0, t - 2.1)
      const ripple = sin(t * 17 + u * 6) * 0.013 + cos(t * 9 - u * 21) * 0.008 + 0.006 * sin(t * 22 + u * 15)
      return [
        Math.sign(u) *
          (Math.min(Math.abs(u), a) + (0.198 + dy * 0.92) * Math.tanh(e * 7.3) + ripple * e * 2.1),
        0.649 + ripple - 0.81 * (b + e - 0.91 * Math.min(b, e)) + 0.027 * cos(u * 3 + t * 4) + dy,
        Math.min(2.1, t) + (0.187 + dy * 0.93) * Math.tanh(b * 6.7) + ripple * b,
      ]
    }
    for (const [start, end, dy, finish] of [
      [0.662, 2.58, 0, 'canvas'],
      [0.86, 2.578, 0.036, 'linen'],
      [0.836, 1.03, 0.065, 'canvas'],
      [1.594, 2.066, 0.063, key],
    ]) {
      const position = (u, v) =>
        drape((u * 2 - 1) * (w / 2 + 0.381 + dy * 0.4), start + (end - start) * v, dy)
      add(surface(74, 48, position, true), finish)
      for (const i of [0, 1])
        tube(
          Array.from({ length: 63 }, (_, j) => position(j / 62, i)),
          0.008,
          finish,
          6,
        )
    }
    const wallWidth = master ? 4.276 : 4.31
    const offset = master ? -0.119 : 0.399
    for (let i = -2; i <= 2; i++)
      box([offset + (i * wallWidth) / 5, 1.522, 0.029], [wallWidth / 5 - 0.006, 3.043, 0.053], 'oak', 0.001)
    box([offset, 0.81, 0.078], [wallWidth, 1.604, 0.04], 'taupe')
    box([offset, 1.62, 0.092], [wallWidth, 0.018, 0.035], 'light')
    for (let i = -2; i <= 2; i++) emit([offset + i * 0.829, 1.67, 0.12], [0.915, 0.546, 0.268], 0.547)
    if (master) portrait(k)
    else if (key === 'chair') {
      for (const d of [-1, 1]) {
        box([d * 0.334, 2.32, 0.081], [0.564, 0.881, 0.044], 'walnut', 0.004)
        box([d * 0.334, 2.32, 0.107], [0.539, 0.856, 0.014], 'canvas')
        k.cyl(
          [d * 0.334, 2.32 + d * 0.135, 0.118],
          0.183,
          0.183,
          0.005,
          d === 1 ? 'taupe' : 'olive',
          [PI / 2, 0, 0],
          68,
        )
        box([d * 0.334, 2.32 - d * 0.165, 0.118], [0.35, 0.01, 0.006], 'brass')
      }
    }
    box([0, 0.012, 1.89], [w + 0.836, 0.024, 1.68], 'wool', 0.01)
  })
  k.flush()
}

export function bedrooms(k) {
  const { box, local, emit, flush } = k
  bed(k, 0.165, 2.2, PI / 2, true, 'olive')
  slippers(k)
  k.oval([3.702, 0.361, 0.657], [0.379, 0.355, 0.381], 'chair')
  cabinetry(k, [6.724, 0, 3.503], -PI / 2, 1.924, 3.06, 4, 'oak', 0.622)
  local([5.379, 0, 4.289], PI, () => {
    cabinetry(k, [0, 0, 0], 0, 2.046, 0.694, 4, 'taupe', 0.378)
    box([0, 1.87, -0.168], [2.033, 2.374, 0.054], 'walnut')
    for (let i = 0; i < 4; i++) {
      const h = i * 0.476 + 1.16
      box([0, h, 0], [2.036, 0.037, 0.391], 'oak')
      box([0, h - 0.025, 0.133], [2, 0.013, 0.033], 'light')
      emit([0, h - 0.12, 0.099], [0.793, 0.51, 0.26], 0.523)
      if (i % 2 === 0)
        for (let d = 0; d < 2; d++)
          box([0.44 - d * 0.653, h + 0.151, 0], [0.531, 0.266, 0.337], 'sand', 0.009)
    }
  })
  box([4.699, 0.878, 2.717], [0.69, 1.75, 0.325], 'oak', 0.014)
  flush()
  for (const [x, key] of [
    [7.1, 'taupe'],
    [10.43, 'chair'],
  ]) {
    bed(k, x + 3.262, 1.94, -PI / 2, false, key)
    cabinetry(k, [x + 2.131, 0, 4.154], PI, 2.054, 3.051, 4, 'sand', 0.619)
    box([x + 0.352, 0.752, 1.005], [0.486, 0.06, 1.626], 'oak', 0.011)
    for (const d of [-1, 1]) box([x + 0.352, 0.362, 1.005 + d * 0.701], [0.469, 0.72, 0.04], 'oak', 0.005)
    book(k, [x + 0.348, 0.782, 1.056], 0.08, key)
    book(k, [x + 0.358, 0.815, 1.047], -0.08, 'canvas')
    if (key === 'taupe') planter(k, [x + 0.368, 0.782, 0.719])
    else bedsideClock(k, [x + 0.36, 0.782, 0.705])
    lamp(k, x + 0.368, 0.786, 1.439, 0.61)
    flush()
  }
  // Open shelving in the storage room, a closed bank of flush coat cabinets.
  for (const x of [16.754, 19.504]) {
    for (const z of [0.245, 1.543, 3.164])
      for (const d of [-1, 1]) box([x + d * 0.219, 1.371, z], [0.034, 2.747, 0.034], 'metal')
    for (let i = 0; i < 6; i++) {
      const y = 0.191 + i * 0.478
      box([x, y, 1.726], [0.509, 0.04, 2.954], 'oak', 0.004)
      if (i % 2)
        for (let j = 0; j < 3; j++) {
          const z = 0.576 + j * 0.69
          box([x, y + 0.177, z], [0.424, 0.31, 0.568], 'canvas', 0.015)
          box([x, y + 0.343, z], [0.438, 0.046, 0.593], 'taupe', 0.008)
          box([x + (x < 18 ? 0.218 : -0.218), y + 0.198, z], [0.009, 0.039, 0.121], 'walnut', 0.003)
        }
    }
  }
  cabinetry(k, [18.129, 0, 0.428], 0, 2.081, 2.921, 4, 'oak', 0.49)
  cabinetry(k, [0.446, 0, 5.311], PI / 2, 1.246, 3.049, 2, 'oak', 0.532)
  flush()
}
