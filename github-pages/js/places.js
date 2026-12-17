import { officeDoors, pantry, restroom, lobby } from './workplace.js'
import { bedroomDoor, lounge, bathroom, shop, neighborhood, subway } from './neighborhood.js'
import { mesh } from './mesh.js'
const oak = 'b16c42',
  honey = 'e5a762',
  edge = '78422e',
  iron = '35414a',
  white = 'fff2d9',
  blue = '437e89'
const covers = ['dc7045', '315664', 'e9bd6d', '628e89', '875247', white]
function plant(m, x, y, z, r, col = 'cb643f') {
  const { cyl, rod, shade, random } = m
  shade(x, z, 3 * r, 2.6 * r, y)
  cyl(x, y, z, r * 0.72, r * 1.18, col, r)
  cyl(x, y + r, z, r * 1.05, r * 0.28, col)
  cyl(x, y + 1.28 * r, z, r * 0.9, 0.01, '53392b')
  for (let i = 0; i < 11; i++) {
    const dir = i * 2.4,
      reach = (0.4 + random()) * r
    const a = [x, y + 1.22 * r, z],
      b = [x + reach * Math.cos(dir), y + r * (1.95 + random() * 1.7), z + reach * Math.sin(dir)]
    const mid = a.map((d, k) => d * 0.35 + b[k] * 0.65 + (k === 1 ? r * 0.3 : 0))
    const c = ['78a344', '376941', '539249', '98b844'][i % 4]
    rod(a, mid, 0.014, c, r * 0.36, 5)
    rod(mid, b, r * 0.36, c, 0, 5)
  }
}
function city(m, night = false, far = -6) {
  const { box, random } = m
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 2.45,
      z = far - random() * 6,
      h = 0.6 + random() * 4.16
    const col = night ? ['253654', '182944', '2b4563'] : ['d39f85', '9daabb', 'cfc6bd', 'a4b1bd']
    box(x, h / 2 - 3, z, 2.24, h + 6, 2, col[i % col.length], 3)
    box(x, h + 0.035, z, 2.32, 0.12, 2.08, '797e88', 3)
    box(x + 0.35, h + 0.26, z, 0.84, 0.42, 0.8, '999b9c', 3)
    for (let a = -1; a <= 1; a++)
      for (let j = 0; j < 9; j++) {
        const lit = random() > 0.62
        const c = night ? (lit ? 'ffd183' : '334461') : lit ? 'ffe0b5' : '667987'
        box(x + a * 0.64, h - 0.46 - j * 0.78, z + 1, 0.42, 0.42, 0.035, c, 3)
      }
  }
}
function poster(m, x, y, z, w) {
  const { box, quad, rod } = m
  box(x, y, z, w, w * 1.18, 0.04, edge)
  box(x, y, z + 0.022, w * 0.92, w * 1.1, 0.012, white)
  box(x, y, z + 0.031, w * 0.79, w * 0.95, 0.01, '84c6cc')
  rod([x + 0.17 * w, y + 0.19 * w, z + 0.04], [x + 0.17 * w, y + 0.19 * w, z + 0.042], w * 0.145, 'ffcb70')
  for (let i = 0; i < 2; i++) {
    const t = z + 0.045 + i * 0.003
    quad(
      [x - w * 0.396, y - w * 0.46, t],
      [x + w * 0.39, y - w * 0.46, t],
      [x + w * 0.39, y - w * 0.19, t],
      [x + w * (i * 0.43 - 0.19), y + w * (0.11 - i * 0.17), t],
      i ? '22636c' : '50978e',
    )
  }
}
function table(m, x, z, w, d) {
  const { box, shade, solid } = m
  solid(x, z, w, d, 0.81)
  shade(x, z, w * 1.5, d * 1.65)
  box(x, 0.78, z, w, 0.09, d, oak, 1)
  box(x, 0.82, z, w + 0.025, 0.045, d + 0.02, honey, 1)
  for (const dx of [-1, 1])
    for (const dz of [-1, 1])
      box(x + dx * (w / 2 - 0.08), 0.39, z + dz * (d / 2 - 0.07), 0.076, 0.78, 0.076, edge)
  box(x, 0.7, z + d * 0.43, w - 0.07, 0.1, 0.06, oak)
}
function mug(m, x, y, z, c) {
  m.shade(x, z, 0.29, 0.25, y)
  m.cyl(x, y, z, 0.075, 0.17, c, 0.09)
  m.cyl(x, y + 0.171, z, 0.075, 0.005, '704327')
  m.box(x + 0.112, y + 0.09, z, 0.079, 0.087, 0.026, c)
}
function alarm(m, x, y, z) {
  const { rod, shade } = m
  shade(x, z, 0.47, 0.26, y)
  for (const i of [-1, 1]) {
    rod([x + i * 0.082, y, z], [x + i * 0.054, y + 0.1, z], 0.017, iron)
    rod([x + i * 0.072, y + 0.27, z], [x + i * 0.112, y + 0.329, z], 0.09, 'e4472b', 0.048)
  }
  rod([x, y + 0.17, z - 0.08], [x, y + 0.17, z + 0.05], 0.15, 'cf3a22', 0.15, 20)
  rod([x, y + 0.17, z + 0.05], [x, y + 0.17, z + 0.059], 0.123, white, 0.123, 20)
  rod([x, y + 0.17, z + 0.07], [x - 0.065, y + 0.21, z + 0.07], 0.01, iron)
  rod([x, y + 0.17, z + 0.07], [x, y + 0.074, z + 0.07], 0.009, iron)
}
function bedroom(night, flat) {
  const m = mesh([0, 4.15, 0, -0.142], [-3.2, 3.2, -2.45, 5.35])
  const { box, solid, spot, rod, cyl, shade } = m
  m.light = night ? 2 : 1
  const plaster = flat ? 'ffe6bc' : 'f4c996',
    trim = '985b37'
  // Continuous plank flooring through the hall.
  box(0, -0.06, 1.45, 6.6, 0.1, 8.05, '774730')
  for (let j = 0; j < 29; j++) {
    for (let a = 0; a < 4; a++)
      box(
        -3.68 + a * 2.1 + (j % 3) * 0.61,
        -0.025,
        -2.42 + j * 0.282,
        2.095,
        0.05,
        0.278,
        ['cd8651', 'd9965c', 'd18e57', 'e2a167', 'df9960'][(j + a) % 5],
        1,
      )
  }
  box(0, 3.3, 1.45, 6.6, 0.13, 8.1, 'ffe7c5')
  for (const side of [-1, 1]) {
    box(3.25 * side, 1.6, side > 0 ? 1.45 : 2.695, 0.1, 3.3, side > 0 ? 8 : 5.45, plaster, 4)
    box(3.17 * side, 0.09, 2.67, 0.06, 0.18, 5.35, trim)
    box(3.15 * side, 3.17, 2.67, 0.1, 0.12, 5.35, white)
  }
  box(0, 1.6, 5.42, 6.6, 3.3, 0.14, plaster, 4)
  box(0, 0.09, 5.32, 6.4, 0.18, 0.06, trim)
  // Back wall, with a real window and walkable doorway.
  for (const [x, w, y, h] of [
    [-3.04, 0.32, 1.62, 3.24],
    [0.605, 2.27, 1.62, 3.24],
    [3.08, 0.24, 1.62, 3.24],
    [-1.705, 2.35, 0.43, 0.86],
    [-1.705, 2.35, 3, 0.48],
    [2.35, 1.22, 2.86, 0.76],
  ])
    box(x, y, -0.07, w, h, 0.14, plaster, 4)
  box(-0.73, 0.08, 0.024, 4.93, 0.16, 0.05, trim)
  box(-0.73, 3.16, 0.036, 4.93, 0.14, 0.075, white)
  solid(-0.73, 0, 4.94, 0.16, 3)
  solid(3.08, 0, 0.24, 0.16, 3)

  box(1.65, 1.62, -1.2, 0.16, 3.24, 2.4, 'b6a087')
  solid(-0.74, -1.22, 4.96, 2.46, 3)
  box(2.45, 1.61, -2.51, 1.6, 3.25, 0.12, 'f4c89a')
  for (const x of [1.74, 2.96]) box(x, 1.26, 0, 0.105, 2.52, 0.23, edge)
  box(2.35, 2.5, 0, 1.34, 0.13, 0.23, edge)
  box(2.45, 1.12, -2.42, 1.11, 2.24, 0.1, '604739')
  box(2.45, 1.09, -2.35, 1, 2.18, 0.08, '538184')
  box(2.45, 1.49, -2.29, 0.82, 0.91, 0.035, 'ffe2a2', 2)
  for (let i = 0; i < 6; i++) box(2.1 + i * 0.14, 1.49, -2.267, 0.014, 0.91, 0.02, 'e0bb87')
  box(2.07, 0.96, -2.24, 0.16, 0.06, 0.08, 'eead4f')
  bedroomDoor(m)
  // Deep sill, glazing bars, drawn curtains and city buildings.
  city(m, night)
  for (const x of [-2.87, -2.3, -1.7, -1.11, -0.54]) box(x, 1.81, 0, 0.051, 1.94, 0.09, white)
  for (const y of [0.88, 1.38, 2.38, 2.76]) box(-1.705, y, 0.01, 2.42, 0.054, 0.09, white)
  box(-1.705, 0.855, 0.046, 2.58, 0.1, 0.32, honey, 1)
  rod([-3.1, 2.87, 0.18], [-0.34, 2.87, 0.18], 0.027, edge)
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const x = -1.7 + side * (1.245 - i * 0.068)
      const col = ['477e7d', '649d95', '38696d'][i % 3]
      const z = 0.13 + (i % 2) * 0.074
      const corner = (y, s) => [x + side * s, y, z]
      m.quad(
        corner(2.86, -0.072),
        corner(2.86, 0.02),
        corner(1.37, i * 0.048),
        corner(1.37, i * 0.048 - 0.08),
        col,
      )
      m.quad(
        corner(0.44 - i * 0.016, -0.01),
        corner(0.44 - i * 0.016, 0.094),
        corner(1.38, i * 0.048),
        corner(1.38, i * 0.048 - 0.08),
        col,
      )
      box(-1.7 + side * 1.15, 1.38, 0.22, 0.26, 0.089, 0.09, 'eeb55f')
    }
  plant(m, -2.4, 0.906, 0.12, 0.142)
  plant(m, -0.98, 0.906, 0.1, 0.108, white)
  spot('window', -1.7, 1.63, 0.22)
  // Bed, quilt, seams and stacked pillows.
  const bx = -2.27
  solid(bx, 1.82, 1.63, 2.65, 0.72)
  shade(bx, 1.82, 2.45, 3.9)
  box(bx, 0.27, 1.82, 1.63, 0.37, 2.65, edge, 1)
  box(bx, 0.55, 1.82, 1.6, 0.25, 2.55, white)
  box(bx, 0.67, 0.52, 1.64, 1.05, 0.13, oak, 1)
  for (let j = 0; j < 7; j++) box(bx - 0.7 + j * 0.233, 0.88, 0.596, 0.19, 0.51, 0.026, trim)
  for (const i of [-1, 1]) {
    box(bx + i * 0.366, 0.752, 0.977, 0.694, 0.201, 0.55, 'ffedd1', 0, i * 0.12)
    box(bx + i * 0.366, 0.857, 0.977, 0.63, 0.046, 0.49, 'fff2e4', 0, i * 0.12)
  }
  const quilt = flat ? '79ad8c' : '508cab'
  box(bx, 0.64, 2.24, 1.67, 0.226, 1.86, quilt)
  box(bx, 0.778, 1.48, 1.67, 0.105, 0.31, 'a2ced2')
  for (const z of [1.71, 1.81, 2.62, 2.78, 2.84]) {
    box(bx, 0.755, z, 1.68, 0.012, 0.046, 'badad7')
    box(bx + 0.838, 0.642, z, 0.01, 0.23, 0.046, 'badad7')
  }
  spot('bed', bx, 0.9, 1.97)
  for (const x of [-1.2, -0.92]) {
    box(x, 0.04, 2.35, 0.19, 0.06, 0.41, '33596b', 0, 0.25)
    box(x + 0.02, 0.086, 2.29, 0.21, 0.088, 0.17, 'deb16d', 0, 0.25)
  }
  // Desk clutter, lamp and memo board.
  table(m, 0.47, 0.5, 1.93, 0.81)
  box(1.093, 0.42, 0.52, 0.51, 0.76, 0.65, trim)
  for (let j = 0; j < 3; j++) {
    box(1.093, 0.2 + j * 0.232, 0.854, 0.462, 0.197, 0.041, oak, 1)
    box(1.093, 0.24 + j * 0.232, 0.894, 0.138, 0.038, 0.052, edge)
  }
  box(0.45, 1.64, 0.03, 1.47, 0.82, 0.075, edge)
  box(0.45, 1.64, 0.074, 1.39, 0.744, 0.02, 'ba8047')
  for (const [x, y, col, ang] of [
    [-0.04, 1.78, 'fff1ac', 0],
    [0.36, 1.71, 'ffe184', 0.05],
    [0.91, 1.82, 'ffb29a', 0],
    [0.08, 1.47, 'ffe186', 0.04],
    [0.69, 1.43, white, -0.06],
  ]) {
    box(x, y, 0.099, 0.276, 0.248, 0.013, col, 0, ang)
    box(x, y + 0.107, 0.13, 0.035, 0.035, 0.034, 'b84224')
    for (let j = 0; j < 3; j++)
      box(x - 0.02, y + 0.026 - j * 0.04, 0.118, 0.18 - 0.023 * j, 0.009, 0.006, 'aa8268')
  }
  spot('note', 0.43, 1.63, 0.14)
  box(0.462, 0.854, 0.642, 0.48, 0.023, 0.315, white, 0, 0.1)
  box(0.462, 0.869, 0.642, 0.01, 0.008, 0.286, edge, 0, 0.1)
  for (let i = 0; i < 6; i++) box(0.35, 0.868, 0.53 + i * 0.035, 0.145, 0.007, 0.006, 'a58e70')
  spot('ledger', 0.45, 0.9, 0.7)
  mug(m, 0.798, 0.843, 0.6, 'f9b92c')
  alarm(m, 1.21, 0.847, 0.56)
  cyl(-0.245, 0.845, 0.421, 0.144, 0.045, '284e50')
  rod([-0.245, 0.88, 0.42], [-0.354, 1.23, 0.41], 0.028, iron)
  rod([-0.354, 1.23, 0.41], [-0.041, 1.405, 0.435], 0.027, iron)
  rod([-0.05, 1.42, 0.43], [0.03, 1.26, 0.47], 0.073, '296a67', 0.166)
  rod([0.03, 1.26, 0.47], [0.04, 1.242, 0.48], 0.157, 'ffdd87', 0.146, 12, 2)
  box(0.51, 2.264, 0.136, 1.978, 0.084, 0.318, oak, 1)
  for (let j = 0; j < 9; j++) {
    const h = 0.22 + 0.053 * (j % 4)
    box(-0.31 + j * 0.096, 2.3 + h / 2, 0.147, 0.09, h, 0.217, covers[j % 6])
    box(-0.31 + j * 0.096, 2.364, 0.26, 0.088, 0.013, 0.008, white)
  }
  plant(m, 1.18, 2.31, 0.15, 0.17, white)
  // Chair and woven rug.
  box(0.1, 0.012, 2.35, 1.83, 0.02, 1.32, 'bc6543')
  for (const z of [1.79, 1.86, 2.84, 2.91]) box(0.1, 0.026, z, 1.83, 0.01, 0.027, 'fbe1aa')
  for (let i = 0; i < 22; i++) box(-0.78 + i * 0.084, 0.014, 3.04, 0.032, 0.016, 0.086, 'f1bb84')
  solid(0.066, 1.21, 0.49, 0.5)
  shade(0.07, 1.22, 0.92, 0.82, 0.02)
  box(0.07, 0.49, 1.21, 0.524, 0.085, 0.502, '955230')
  for (const x of [-0.13, 0.27]) {
    box(x, 0.25, 1.04, 0.049, 0.48, 0.05, edge)
    box(x, 0.55, 1.405, 0.052, 1.04, 0.05, edge)
  }
  box(0.07, 0.959, 1.41, 0.5, 0.185, 0.06, oak, 1)
  // Standing fan.
  const fx = 1.548
  solid(fx, 1.08, 0.43, 0.43, 1.19)
  shade(fx, 1.08, 0.91, 0.68)
  cyl(fx, 0, 1.08, 0.248, 0.077, '457577')
  cyl(fx, 0.064, 1.08, 0.045, 0.973, iron)
  rod([fx, 1.092, 0.917], [fx, 1.092, 1.092], 0.117, blue)
  for (let j = 0; j < 24; j++) {
    const point = (i, r, z) => [
      fx + Math.sin((i * Math.PI) / 12) * r,
      1.096 + Math.cos((i * Math.PI) / 12) * r,
      z,
    ]
    rod(point(j, 0.314, 1.1), point(j + 1, 0.314, 1.1), 0.019, iron, 0.019, 5)
    if (j % 6 === 0) rod(point(j, 0.06, 1.11), point(j + 1, 0.248, 1.11), 0.044, '75b7b1', 0.089, 7)
    if (j % 2 === 0) rod([fx, 1.096, 1.209], point(j, 0.314, 1.1), 0.007, iron, 0.007, 4)
  }
  rod([fx, 1.096, 1.13], [fx, 1.096, 1.222], 0.072, white)
  spot('fan', fx, 1.1, 1.23)
  // Clothes stand and rear wall storage.
  solid(2.876, 2.04, 0.568, 1.92, 1.85)
  for (const z of [1.13, 2.95]) cyl(2.883, 0, z, 0.03, 2.08, iron)
  rod([2.883, 2.07, 1.13], [2.883, 2.07, 2.95], 0.035, iron)
  box(2.883, 0.18, 2.04, 0.561, 0.064, 1.879, oak)
  for (let i = 0; i < 8; i++) {
    const z = 1.29 + i * 0.176,
      col = [white, 'b85032', '465d7b', '476164', 'd89a57'][i % 5]
    rod([2.88, 2.094, z], [2.88, 1.86, z], 0.017, iron)
    box(2.88, 1.392, z, 0.412, 0.927 - (i % 3) * 0.095, 0.111, col)
    box(2.88, 1.644, z, 0.593, 0.309, 0.12, col)
    box(2.571, 1.547, z, 0.031, 0.06, 0.119, 'ddd2b5')
  }
  solid(-1.71, 5, 2.41, 0.65, 2.5)
  box(-1.71, 1.25, 5, 2.41, 2.5, 0.65, oak)
  for (let i = 0; i < 3; i++) {
    box(-2.509 + i * 0.798, 1.25, 4.656, 0.749, 2.36, 0.045, honey, 1)
    box(-2.234 + i * 0.798, 1.25, 4.594, 0.053, 0.23, 0.061, iron)
  }
  // Wall calendar and a pair of stacked delivery boxes.
  box(1.409, 1.826, 0.018, 0.354, 0.466, 0.036, white)
  box(1.409, 2.023, 0.043, 0.36, 0.085, 0.024, 'be4b2e')
  for (let a = -2; a <= 2; a++)
    for (let j = 0; j < 4; j++)
      box(1.409 + a * 0.056, 1.887 - j * 0.065, 0.042, 0.033, 0.032, 0.012, a === 2 ? 'cf6042' : '9a7251')
  for (const a of [0, 1]) {
    box(2.936, 0.163 + a * 0.292, -0.76, 0.426, 0.302, 0.446, a ? oak : honey)
    box(2.936, 0.164 + a * 0.292, -0.533, 0.095, 0.302, 0.016, 'eac585')
    box(2.936, 0.32 + a * 0.292, -0.76, 0.095, 0.011, 0.446, 'eac585')
  }
  solid(2.936, -0.76, 0.426, 0.446)
  // Travel postcard on the left wall and air conditioner.
  box(-3.168, 1.612, 3.67, 0.05, 0.93, 0.69, edge)
  box(-3.132, 1.612, 3.67, 0.041, 0.847, 0.612, white)
  box(-3.107, 1.697, 3.67, 0.023, 0.56, 0.552, '6aafbc')
  box(-3.089, 1.488, 3.67, 0.022, 0.14, 0.552, blue)
  rod([-3.09, 1.76, 3.614], [-3.08, 1.76, 3.614], 0.103, 'ffce70')
  spot('travel', -3.068, 1.61, 3.67)
  box(-3.035, 2.675, 1.7, 0.31, 0.424, 1.51, 'fff0cd')
  box(-2.872, 2.544, 1.7, 0.028, 0.082, 1.319, iron)
  // A table and spare cartons behind the player.
  table(m, 1.875, 4.965, 1.75, 0.646)
  plant(m, 2.461, 0.848, 4.91, 0.221)
  for (let j = 0; j < (flat ? 1 : 4); j++) {
    box(1.327, 0.91 + j * 0.135, 4.88, 0.362, 0.118, 0.36, 'eed0a3', 0, j * 0.165)
    box(1.327, 0.963 + j * 0.135, 4.88, 0.387, 0.024, 0.387, white, 0, j * 0.165)
  }
  rod([-0.58, 3.25, 1.94], [-0.58, 2.89, 1.94], 0.014, iron)
  cyl(-0.58, 2.706, 1.94, 0.265, 0.211, 'd67f2c', 0.079)
  cyl(-0.58, 2.692, 1.94, 0.246, 0.016, 'ffedbd', 0.238, 16, 2)
  return m
}
function person(m, x, z, shirt, index, facingAway = false) {
  const dir = facingAway ? -1 : 1
  const { box, shade, solid, rod } = m
  const y = 1.51 + (index % 3) * 0.062,
    skin = index % 2 ? 'e2a87e' : 'f6c299'
  solid(x, z, 0.47, 0.36, y + 0.12)
  shade(x, z, 0.8, 0.61)
  for (const a of [-1, 1]) {
    box(x + a * 0.107, 0.42, z, 0.153, 0.77, 0.182, '343955')
    box(x + a * 0.107, 0.069, z + dir * 0.039, 0.172, 0.138, 0.281, iron)
  }
  box(x, 1.102, z, 0.422, y - 0.878, 0.279, shirt)
  box(x, y - 0.115, z, 0.148, 0.238, 0.149, skin)
  box(x, y + 0.076, z, 0.269, 0.316, 0.268, skin)
  box(x, y + 0.213, z - dir * 0.017, 0.292, 0.127, 0.3, '332933')
  box(x, y + 0.13, z - dir * 0.123, 0.292, 0.227, 0.108, '352935')
  if (index % 2) box(x - 0.125, y + 0.105, z, 0.064, 0.263, 0.28, '352935')
  for (const a of [-1, 1]) box(x + a * 0.067, y + 0.061, z + dir * 0.136, 0.022, 0.032, 0.02, iron)
  box(x, y - 0.02, z + dir * 0.14, 0.055, 0.009, 0.011, '874940')
  if (facingAway) {
    const bag = ['384455', '854e38', '43646a'][index % 3]
    box(x, 1.102, z + 0.195, 0.357, 0.473, 0.19, bag)
    box(x, 1.026, z + 0.298, 0.309, 0.212, 0.053, bag)
    box(x, 1.097, z + 0.328, 0.283, 0.015, 0.012, 'c9beb2')
    for (const a of [-1, 1]) box(x + a * 0.121, 1.339, z + 0.131, 0.043, 0.225, 0.072, bag)
  }
  for (const a of [-1, 1]) {
    const elbow = [x + a * 0.282, 1.009, z + dir * 0.078]
    rod([x + a * 0.22, y - 0.178, z], elbow, 0.084, shirt, 0.074, 6)
    rod(elbow, [x + a * 0.113, 1.13, z + dir * 0.311], 0.066, skin, 0.051, 6)
  }
  box(x, 1.164, z + dir * 0.321, 0.176, 0.222, 0.022, '27374a')
  box(x, 1.22, z + dir * 0.34, 0.034, 0.034, 0.016, '8393aa')
}
function office(night) {
  const m = mesh([0, 3, 0, -0.145], [-5.8, 5.8, -5.6, 5.6])
  const { box, spot } = m
  m.light = night ? 3 : 0
  city(m, night, -13)
  box(0, -0.05, 0, 12, 0.1, 11.5, '98a4a4')
  box(0, 3.24, 0, 12, 0.1, 11.5, 'f9f2e3')
  for (let i = -5; i <= 5; i++) {
    box(i, 0, 0, 0.012, 0.004, 11.5, '818d92')
    box(0, 0, i, 12, 0.004, 0.012, '818d92')
    box(i, 1.55, -5.6, 0.064, 3.2, 0.13, iron)
    if (i % 2 === 0)
      for (let z = -4; z <= 4; z += 3)
        box(i, 3.165, z, 1.35, 0.053, 0.26, night && i !== 0 ? '788493' : 'fffce1', 2)
  }
  box(0, 0.41, -5.6, 12, 0.82, 0.12, '708489')
  box(0, 1.4, -5.59, 11.6, 0.072, 0.12, iron)
  box(0, 1.62, 5.72, 12, 3.3, 0.23, 'a3babc')
  for (const a of [-1, 1]) box(a * 5.89, 1.62, 0, 0.18, 3.3, 11.5, 'b6c9cd')
  for (const z of [-3.27, 0])
    for (const x of [-3.66, 0, 3.66]) {
      table(m, x, z, 2.86, 1.089)
      box(x, 1.009, z - 0.54, 2.861, 0.827, 0.091, blue)
      box(x, 1.45, z - 0.54, 2.861, 0.056, 0.119, iron)
      box(x, 1.11, z, 0.077, 0.524, 0.08, iron)
      box(x, 1.287, z, 1.19, 0.718, 0.072, '233040')
      box(x, 1.287, z + 0.042, 1.099, 0.631, 0.023, 'ceeaf6', 2)
      box(x, 1.549, z + 0.061, 1.099, 0.107, 0.017, '2c9777', 2)
      for (let j = 0; j < 6; j++) {
        box(x - 0.065, 1.433 - j * 0.076, z + 0.062, 0.865, 0.016, 0.016, '679697', 2)
        box(x - 0.34 + j * 0.143, 1.238, z + 0.062, 0.009, 0.479, 0.016, '699495', 2)
      }
      box(x, 0.86, z + 0.36, 0.685, 0.039, 0.23, iron)
      for (let j = 0; j < 5; j++)
        box(
          x - 0.981,
          0.87 + j * 0.042,
          z + 0.22,
          0.473,
          0.041,
          0.373,
          j % 3 ? white : 'd8b588',
          0,
          j * 0.043,
        )
      mug(m, x + 0.784, 0.85, z + 0.26, 'ebb346')
      plant(m, x + 1.132, 0.846, z - 0.217, 0.138, white)
      box(x + 0.514, 1.044, z + 0.08, 0.178, 0.158, 0.015, 'ffd258')
      if (!night && x !== 0) person(m, x - 0.715, z + 1.1, white, x > 0 ? 1 : 2)
    }
  if (!night) person(m, 2.07, 0.06, '92abba', 2)
  poster(m, -3.84, 1.79, -0.467, 0.719)
  spot('window', -1.91, 1.95, -5.44)
  officeDoors(m, { plant })
  spot('pc', 0, 1.348, 0.11)
  spot('water', 0.79, 1.02, 0.319)
  spot('file', -0.98, 1.106, 0.22)
  spot('memo', 0.526, 1.072, 0.098)
  return m
}
function metro(s) {
  const waited = s.used?.includes('queue')
  const m = mesh([0, 3.2, 0, -0.065], [-1.72, 1.72, -6, 6])
  const { box, rod, cyl, solid, spot } = m
  box(0, -0.06, 0, 3.6, 0.12, 12.3, '778a98')
  box(0, 2.57, 0, 3.6, 0.12, 12.3, 'eff5ed')
  for (const side of [-1, 1]) {
    box(0, 1.25, side * 6.064, 3.6, 2.6, 0.13, 'd1dadd')
    box(0, 1.07, side * 5.99, 1.31, 2.14, 0.08, '839699')
    box(0, 1.498, side * 5.94, 0.858, 0.787, 0.04, '364f60')
    box(side * 1.78, 1.26, 0, 0.12, 2.53, 12, 'e1e5de')
    box(side * 0.82, 2.482, 0, 0.32, 0.052, 12, 'fffbe4', 2)
    cyl(side * 0.63, 0, -0.8, 0.03, 2.56, '879aa5')
    rod([side * 0.634, 2.301, -6], [side * 0.634, 2.301, 6], 0.038, '94a9ac')
    for (let j = -11; j <= 11; j++) {
      const z = j * 0.49,
        x = side * 0.637
      box(x, 2.149, z, 0.071, 0.296, 0.036, iron)
      for (const a of [-1, 1]) rod([x, 2.05, z], [x + a * 0.096, 1.882, z], 0.022, 'ffb83b')
      rod([x - 0.097, 1.882, z], [x + 0.097, 1.882, z], 0.022, 'ffb83b')
    }
    for (let j = -2; j <= 2; j++) {
      const z = j * 2.429
      box(side * 1.7, 1.43, z, 0.074, 0.843, 1.754, '254253')
      box(side * 1.659, 1.54, z, 0.021, 0.083, 1.667, '507688')
      box(side * 1.69, 2.17, z, 0.071, 0.158, 2.43, '399b98')
      if (j % 2 === 0) {
        box(side * 1.43, 0.429, z, 0.578, 0.14, 2.323, '51a8b9')
        box(side * 1.63, 0.713, z, 0.167, 0.473, 2.323, blue)
        solid(side * 1.43, z, 0.58, 2.329)
      } else for (const d of [-1, 1]) box(side * 1.67, 1.008, z + d * 0.493, 0.117, 2.016, 0.041, iron)
    }
    for (let i = 0; i < 8; i++) {
      if (waited && (i + (side > 0 ? 1 : 0)) % 3 === 0) continue
      const z = -4.75 + 1.27 * i + side * 0.39
      person(
        m,
        side * ((waited ? 0.83 : 0.615) + 0.24 * (i % 2)),
        z,
        [white, '3c5668', 'cc794f', '89abac', 'd7b487'][i % 5],
        i + (side > 0 ? 1 : 0),
        (i + side * 2) % 3 === 0,
      )
    }
  }
  box(0, 2.206, -5.89, 1.652, 0.186, 0.08, '083941')
  for (let j = 0; j < 8; j++)
    box(-0.65 + j * 0.186, 2.2, -5.84, 0.071, 0.072, 0.02, j === 5 ? 'ff7a45' : '79dc94', 2)
  spot('stop', 0, 2.22, -5.79)
  spot('scroll', -0.379, 1.233, 2.094)
  return m
}
function street(taxi) {
  const m = mesh(
    taxi ? [0, 1.13, 0, -0.08] : [0, 3.63, 0, 0.025],
    taxi ? [-0.89, 0.89, 0.36, 1.38] : [-3.44, 3.44, -5.42, 6.2],
  )
  m.light = taxi ? 0 : 4
  if (taxi) m.height = 1.273
  const { box, rod, solid, spot } = m
  city(m, false, -15)
  box(0, -0.07, 0, 62, 0.14, 64, '887d81')
  for (let j = -5; j <= 6; j++) box(-1.78, 0.005, j * 3, 0.11, 0.01, 1.644, white)
  for (const a of [-1, 1]) {
    box(a * 7, 0.086, 0, 7, 0.166, 40, 'd5b196')
    for (let j = -4; j <= 4; j++) {
      const z = j * 3.789
      box(a * 9, 4, z, 6, 8, 3.77, ['a1837d', 'c68763', '7b7180'][Math.abs(j) % 3])
      box(a * 5.95, 1.46, z, 0.177, 2.54, 3.126, '4a5761')
      box(a * 5.79, 2.7, z, 0.56, 0.33, 3.648, j % 2 ? 'eaba6b' : '49786f')
      for (let k = 0; k < 3; k++) box(a * 5.968, 3.733 + k * 1.4, z, 0.17, 0.913, 2.874, 'f3bb77')
      rod([a * 3.96, 0.08, z], [a * 3.96, 3.63, z], 0.126, edge)
      m.cyl(a * 3.96, 2.5, z, 1.535, 2.529, j % 2 ? '54765a' : '85843f', 0.32, 7)
    }
  }
  box(0, 2, 18, 40, 4, 3, 'aa7770')
  if (taxi) {
    box(0, 0.15, 0.17, 2, 0.33, 3.4, iron)
    box(0, 1.677, 0.097, 2.04, 0.096, 2.92, 'd8c8ad')
    box(0, 0.588, 1.403, 1.91, 1.137, 0.27, '4d4750')
    box(0, 0.638, -1.075, 1.967, 0.428, 0.66, iron)
    box(0, 0.868, -0.76, 0.34, 0.196, 0.092, '213943')
    box(0, 1.478, -1.12, 0.49, 0.13, 0.068, iron)
    box(0, 1.48, -1.08, 0.43, 0.103, 0.032, '92b1b6')
    box(0, 1.58, -1.13, 0.042, 0.125, 0.04, iron)
    box(0.176, 1.354, -1.093, 0.01, 0.18, 0.013, edge)
    m.cyl(0.177, 1.22, -1.09, 0.034, 0.085, 'e94432')
    for (let i = -1; i <= 1; i++) box(i * 0.087, 0.887, -0.698, 0.041, 0.064, 0.015, 'ffdf58', 2)
    box(0.08, 0.458, -7, 1.73, 0.888, 3.65, 'dd6c46')
    box(0.08, 1.126, -7, 1.588, 0.488, 2.76, '536270')
    for (let dx of [-1, 1]) box(0.08 + dx * 0.634, 0.56, -5.15, 0.328, 0.19, 0.07, 'ffcca7', 2)
    box(0, 0.89, -0.712, 0.25, 0.116, 0.015, '302627')
    for (const a of [-1, 1]) {
      box(a * 0.577, 0.525, 0.022, 0.719, 0.898, 0.235, '515263')
      box(a * 0.577, 1.113, 0.022, 0.42, 0.295, 0.17, '474759')
      box(a * 0.577, 0.925, 0.15, 0.638, 0.023, 0.018, '868491')
      box(a * 0.577, 0.681, 0.15, 0.528, 0.237, 0.025, '3a374d')
      box(a * 0.577, 0.758, 0.172, 0.528, 0.019, 0.026, '82717b')
      box(a * 0.981, 0.419, 0, 0.137, 0.819, 3, '555766')
      for (const z of [-1.2, 0.071, 1.434]) box(a * 0.949, 1.2, z, 0.105, 0.94, 0.122, iron)
    }
  } else {
    spot('sunset', 0, 3.17, -5.23)
    solid(3, -2, 1.67, 3.5, 1.5)
    box(3, 0.465, -2, 1.667, 0.835, 3.51, 'd48137')
    box(3, 1.162, -2, 1.545, 0.639, 2.14, '44475c')
    for (const a of [-1, 1]) box(3 + a * 0.59, 0.518, -0.236, 0.342, 0.243, 0.055, 'ffed9e', 2)
  }
  return m
}
export function buildPlace(key, s = {}) {
  const props = { plant, poster, city, person, mug, table }
  if (key === 'pantry') return pantry(s, props)
  if (key === 'restroom') return restroom(s, props)
  if (key === 'lobby') return lobby(s, props)
  if (key === 'lounge') return lounge(s, props)
  if (key === 'bathroom') return bathroom()
  if (key === 'street') return neighborhood(s, props)
  if (key === 'shop') return shop(s, props)
  if (key === 'station' || key === 'platform') return subway(key === 'platform', props)
  switch (key) {
    case 'office':
    case 'late':
      return office(key === 'late')
    case 'metro':
      return metro(s)
    case 'taxi':
    case 'sunset':
      return street(key === 'taxi')
    default:
      return bedroom(key === 'night' || key === 'flatNight', key.startsWith('flat'))
  }
}
