import { mesh } from './mesh.js'
import { passage, shell, sign } from './neighborhood.js'

const charcoal = '273945',
  cream = 'fff4da',
  oak = 'b47747',
  maple = 'e4aa6e',
  mint = '397e78',
  brass = 'efa94e',
  steel = '91a9b3'
function floor(m, w, d, step) {
  for (let x = 0; x <= w; x += step) m.box(x - w / 2, 0.001, 0, 0.012, 0.005, d, 'a7afb0')
  for (let z = 0; z <= d; z += step) m.box(0, 0.001, z - d / 2, w, 0.005, 0.012, 'a7afb0')
}
function pendant(m, x, y, z, r) {
  m.cyl(x, y, z, 0.016, 3.12 - y, charcoal)
  m.cyl(x, y, z, r, r * 0.86, brass, r * 0.38)
  m.cyl(x, y - 0.028, z, r * 0.91, 0.034, 'fff9c7', r * 0.91, 16, 2)
}
export function officeDoors(m, { plant }) {
  for (const [key, x, color] of [
    ['pantry', 3.65, mint],
    ['restroom', 0, '457293'],
    ['lobby', -3.65, 'b06b3c'],
  ]) {
    passage(m, key, x, 5.51, 1.63, color, -1, 'shop')
    m.box(x, 2.61, 5.48, 1.75, 0.2, 0.1, color)
    for (const a of [-1, 1]) m.box(x + a * 0.67, 2.61, 5.42, 0.14, 0.04, 0.04, cream, 2)
  }
  for (const a of [-1, 1]) {
    plant(m, a * 1.86, 0.01, 5, 0.33)
    m.solid(a * 1.86, 5, 0.61, 0.61)
  }
}

export function pantry(s, { plant, mug, table }) {
  const m = mesh([0, 2.05, 0, -0.115], [-3.8, 3.8, -3, 3])
  const { box, cyl, rod, solid, spot } = m
  m.light = s.phase === 'overtime' ? 3 : 0
  shell(m, 7.6, 6, 'f3dfbb', 'd7c6af')
  floor(m, 7.6, 6, 0.76)
  passage(m, 'back', 0, 2.89, 1.65, mint, -1, 'shop')
  // Glazed backsplash, drawers and open oak shelves.
  box(0, 1.59, -2.968, 7.6, 1.67, 0.045, '9ec4b6')
  for (let i = -3; i <= 3; i++) box(0, 1.61 + i * 0.237, -2.94, 7.6, 0.012, 0.013, 'eaf1dc')
  for (let i = -9; i <= 9; i++) box(i * 0.411, 1.59, -2.94, 0.012, 1.67, 0.013, 'eaf1dc')
  box(0, 0.434, -2.42, 4.58, 0.86, 1, mint)
  solid(0, -2.42, 4.61, 1.07, 0.92)
  box(0, 0.91, -2.42, 4.68, 0.105, 1.1, maple, 1)
  for (let i = -2; i <= 2; i++) {
    box(i * 0.906, 0.43, -1.905, 0.877, 0.747, 0.05, '548c7e')
    box(i * 0.906, 0.726, -1.865, 0.323, 0.044, 0.052, brass)
  }
  sign(m, 0, 2.525, -2.879, 2.33, 'COFFEE   BREAK', '36564e')
  for (const a of [-1, 1]) {
    box(a * 1.79, 2.057, -2.697, 1.63, 0.08, 0.56, oak, 1)
    for (let i = 0; i < 3; i++) mug(m, a * (1.18 + i * 0.338), 2.102, -2.63, [cream, brass, 'e77954'][i])
    plant(m, a * 2.278, 2.102, -2.672, 0.15, cream)
    pendant(m, a * 2.64, 2.482, -0.594, 0.237)
  }
  // Espresso machine, hopper, pressure dial and drip tray.
  box(0, 1.356, -2.47, 1.116, 0.78, 0.64, charcoal)
  box(0, 1.682, -2.382, 1.15, 0.345, 0.76, 'bf5438')
  box(0, 1.014, -2.321, 1.11, 0.1, 0.895, steel)
  for (let i = -6; i <= 6; i++) box(i * 0.078, 1.07, -2.091, 0.03, 0.013, 0.36, charcoal)
  cyl(0, 1.854, -2.473, 0.226, 0.218, '684331', 0.288)
  cyl(0, 2.06, -2.473, 0.302, 0.046, charcoal)
  rod([0, 1.687, -2.005], [0, 1.687, -1.967], 0.128, steel, 0.128, 16)
  rod([0, 1.687, -1.966], [0, 1.687, -1.958], 0.103, cream, 0.103, 16)
  rod([0, 1.687, -1.943], [0.046, 1.754, -1.943], 0.011, charcoal)
  for (const a of [-1, 1]) {
    cyl(a * 0.257, 1.406, -2.106, 0.094, 0.104, steel)
    cyl(a * 0.257, 1.372, -2.106, 0.034, 0.046, charcoal)
    box(a * 0.334, 1.701, -1.991, 0.184, 0.068, 0.034, 'f7e3b4', 2)
  }
  mug(m, -0.258, 1.08, -2.094, cream)
  if (s.used?.includes('latte') || s.used?.includes('brew')) {
    mug(m, 0.808, 0.964, -2.165, brass)
    if (s.used?.includes('latte')) cyl(0.808, 1.14, -2.165, 0.066, 0.007, cream)
  }
  spot('machine', 0, 1.492, -1.903)
  box(-1.501, 1.267, -2.517, 1.019, 0.595, 0.661, cream)
  box(-1.598, 1.27, -2.177, 0.738, 0.44, 0.048, charcoal)
  box(-1.6, 1.27, -2.147, 0.583, 0.32, 0.03, '405463')
  for (let i = 0; i < 2; i++)
    rod([-1.105, 1.184 + 0.184 * i, -2.211], [-1.105, 1.184 + 0.184 * i, -2.126], 0.062, steel)
  for (let i = 0; i < 4; i++) {
    box(1.206 + i * 0.216, 1.178, -2.579, 0.183, 0.425, 0.344, [cream, 'ec9c4c', '638e87', '944c3d'][i])
    box(1.206 + i * 0.216, 1.176, -2.4, 0.143, 0.156, 0.02, cream)
  }
  // Water dispenser and the communal fridge.
  box(-2.94, 0.689, -2.39, 0.744, 1.362, 0.781, cream)
  box(-2.94, 0.962, -1.998, 0.565, 0.486, 0.047, '54767b')
  for (const a of [-1, 1])
    box(-2.94 + a * 0.129, 1.133, -1.946, 0.112, 0.121, 0.171, a < 0 ? 'd76b52' : '4d96bc')
  cyl(-2.94, 1.38, -2.39, 0.186, 0.121, '65a7b8')
  cyl(-2.94, 1.484, -2.39, 0.337, 0.573, '93c8d1')
  for (const y of [1.529, 1.998]) cyl(-2.94, y, -2.39, 0.347, 0.04, '6eadbf')
  solid(-2.94, -2.39, 0.762, 0.783, 2.05)
  spot('water', -2.94, 1.184, -1.827)
  box(2.994, 1.127, -2.37, 1.067, 2.247, 1.103, 'dfe9df')
  box(2.994, 1.427, -1.801, 1.083, 0.048, 0.07, charcoal)
  for (const y of [1.095, 1.789]) box(2.62, y, -1.763, 0.065, 0.511, 0.091, steel)
  for (let i = 0; i < 3; i++)
    box(2.958 + 0.19 * i, 1.83 - (i % 2) * 0.194, -1.799, 0.179, 0.185, 0.055, [brass, 'e1704b', mint][i])
  solid(2.994, -2.37, 1.089, 1.119, 2.26)
  spot('cooler', 2.991, 1.346, -1.639)
  table(m, -3.044, 0.57, 1.35, 2.36)
  plant(m, -3.241, 0.85, 0.18, 0.21, cream)
  for (const z of [0.063, 1.062]) {
    cyl(-2.134, 0.014, z, 0.078, 0.513, charcoal)
    cyl(-2.134, 0.498, z, 0.305, 0.105, oak)
    solid(-2.134, z, 0.614, 0.614, 0.6)
  }
  return m
}

export function restroom(s, { plant }) {
  const m = mesh([0, 2.21, 0, -0.11], [-4.1, 4.1, -3, 3])
  const { box, cyl, rod, solid, spot } = m
  m.light = s.phase === 'overtime' ? 3 : 0
  shell(m, 8.2, 6, 'd5e3df', 'b7cbcc')
  floor(m, 8.2, 6, 0.6)
  passage(m, 'back', 0, 2.91, 1.6, '47768a', -1, 'shop')
  for (const a of [-1, 1]) {
    box(a * 4.069, 0.618, 0, 0.054, 1.22, 6, '5d8798')
    box(a * 4.035, 1.237, 0, 0.104, 0.083, 6, steel)
  }
  box(0, 0.62, -2.951, 8.18, 1.22, 0.058, '61889b')
  // Mirrors, vanity, soap pump and towel dispenser.
  box(-2.252, 0.467, -2.481, 3.451, 0.849, 0.96, '5c8293')
  box(-2.25, 0.899, -2.465, 3.55, 0.124, 1.009, cream)
  solid(-2.25, -2.465, 3.55, 1.014, 1.11)
  for (const x of [-3.041, -1.584]) {
    box(x, 1.813, -2.951, 1.241, 1.401, 0.09, steel)
    box(x, 1.813, -2.896, 1.158, 1.326, 0.033, '91bfcd')
    for (const u of [-0.24, -0.062]) {
      m.quad(
        [x + u - 0.29, 1.162, -2.872],
        [x + u - 0.183, 1.162, -2.872],
        [x + u + 0.349, 2.467, -2.872],
        [x + u + 0.239, 2.467, -2.872],
        'b5d8db',
      )
    }
    box(x, 2.561, -2.868, 1.27, 0.085, 0.121, 'ffffe4', 2)
    cyl(x, 0.952, -2.358, 0.324, 0.137, 'f7f8f4', 0.378, 16)
    cyl(x, 1.087, -2.358, 0.314, 0.008, 'b9c8c8', 0.314, 16)
    cyl(x, 0.945, -2.767, 0.041, 0.331, steel)
    rod([x, 1.27, -2.767], [x, 1.27, -2.505], 0.041, steel)
  }
  cyl(-2.343, 0.951, -2.4, 0.09, 0.181, 'df9657')
  cyl(-2.343, 1.115, -2.4, 0.041, 0.092, cream)
  box(-2.301, 1.21, -2.4, 0.19, 0.039, 0.043, cream)
  plant(m, -0.838, 0.966, -2.354, 0.169, cream)
  spot('basin', -1.579, 1.096, -1.93)
  box(-3.945, 1.69, -1.276, 0.257, 0.622, 0.523, cream)
  box(-3.859, 1.34, -1.276, 0.026, 0.211, 0.313, 'ffffff')
  // Privacy partitions with occupied / free indicators.
  for (const i of [0, 1, 2]) {
    const x = 0.337 + i * 1.416
    box(x, 1.213, -2.097, 1.398, 2.139, 0.084, '416b79')
    box(x, 1.224, -2.027, 1.185, 2.079, 0.057, i === 0 ? '4a928a' : '628499')
    box(x, 2.304, -2.119, 1.431, 0.083, 0.185, steel)
    box(x + 0.417, 1.178, -1.961, 0.154, 0.251, 0.092, charcoal)
    box(x + 0.417, 1.246, -1.905, 0.1, 0.067, 0.034, i === 0 ? '7cffb5' : 'ff6857', 2)
    box(x + 0.344, 1.112, -1.883, 0.212, 0.046, 0.06, cream)
    for (const a of [-1, 1]) {
      box(x + a * 0.659, 1.169, -2.139, 0.057, 2.332, 0.162, steel)
      box(x - 0.512, 1.158 + a * 0.66, -1.967, 0.084, 0.177, 0.052, steel)
    }
  }
  solid(1.79, -2.466, 4.45, 1.155, 2.34)
  spot('stall', 0.333, 1.357, -1.801)
  spot('busy', 1.79, 1.384, -1.801)
  box(2.541, 2.712, -2.925, 1.461, 0.469, 0.115, cream)
  for (let j = 0; j < 5; j++) box(2.541, 2.567 + j * 0.071, -2.855, 1.311, 0.037, 0.04, '567582')
  return m
}

export function lobby(s, { plant, city, person }) {
  const night = s.phase === 'overtime'
  const m = mesh([0, 4.28, 0, -0.065], [-7, 7, -5, 5])
  const { box, cyl, solid, spot, rod } = m
  m.light = night ? 3 : 0
  city(m, night, -12)
  box(0, -0.077, 0, 14.06, 0.152, 10.12, 'e2d8c8')
  floor(m, 14, 10, 1.25)
  box(0, 4.26, 0, 14.1, 0.16, 10.12, cream)
  box(0, 2.111, 5.067, 14.1, 4.25, 0.132, 'dcc4a7')
  passage(m, 'back', 0, 4.9, 2.071, steel, -1, 'train')
  for (const a of [-1, 1]) {
    box(a * 7.063, 2.111, 0, 0.129, 4.25, 10.08, 'efdbc0')
    for (let j = 0; j < 8; j++) box(a * 6.972, 2.102, -4.38 + j * 1.25, 0.072, 4.205, 0.042, brass)
    for (let j = 0; j < 3; j++) box(a * (1.24 + j * 2.16), 4.136, 0, 0.115, 0.078, 10, 'fff6c4', 2)
    box(a * 4.119, 2.07, 0.05, 0.597, 4.147, 0.597, 'e9d6bf')
    box(a * 4.119, 0.189, 0.05, 0.659, 0.369, 0.659, oak)
    solid(a * 4.119, 0.05, 0.679, 0.679, 4.13)
  }
  // Double-height windows and an outdoor line of trees.
  for (let i = 0; i <= 6; i++) box(-0.573 + i * 1.245, 2.084, -4.953, 0.089, 4.18, 0.131, charcoal)
  for (const y of [0.19, 1.147, 3.18]) box(3.212, y, -4.954, 7.62, 0.075, 0.135, charcoal)
  box(3.203, 0.12, -4.923, 7.59, 0.258, 0.189, oak)
  box(2, -0.132, -8, 22, 0.24, 6, '738b83')
  for (let j = 0; j < 6; j++) {
    const x = -2.49 + j * 1.93
    cyl(x, 0, -8, 0.093, 0.942, oak)
    cyl(x, 0.664, -8, 0.781, 0.824, j % 2 ? '528468' : '80a05a', 0.432, 7)
    cyl(x, 1.341, -8, 0.496, 0.448, j % 2 ? '7c995e' : '659466', 0.15, 7)
  }
  spot('view', 1.536, 1.601, -4.722)
  // Reception desk with a slatted oak wall and brushed-metal logo.
  box(-3.823, 2.079, -4.941, 6.421, 4.182, 0.131, '875138')
  for (let i = 0; i < 43; i++) box(-6.899 + 0.146 * i, 2.091, -4.819, 0.098, 4.185, 0.094, oak)
  sign(m, -3.83, 2.343, -4.677, 4.275, '云帆科技   /   YUNFAN', '29494b')
  for (let i = 0; i < 3; i++) box(-4.208 + 0.341 * i, 3.025, -4.654, 0.29, 0.448 + i * 0.175, 0.144, brass)
  box(-3.539, 0.542, -3.143, 4.354, 1.082, 1.129, mint)
  box(-3.539, 1.098, -3.143, 4.471, 0.126, 1.236, cream)
  box(-3.539, 0.178, -2.569, 4.329, 0.102, 0.043, brass)
  box(-3.848, 1.351, -3.182, 0.786, 0.426, 0.081, charcoal)
  solid(-3.539, -3.143, 4.48, 1.239, 1.173)
  if (!night) person(m, -4.356, -4.159, '608487', 1)
  plant(m, -1.96, 1.164, -3.042, 0.177, cream)
  spot('reception', -3.037, 1.318, -2.453)
  for (const x of [-5.764, -1.683]) pendant(m, x, 2.88, -3.072, 0.328)
  // A raised circular planter with a mature indoor tree.
  const x = 2.485,
    z = 0.448
  cyl(x, 0, z, 1.148, 0.423, oak, 1.179, 20)
  cyl(x, 0.394, z, 1.252, 0.127, maple, 1.252, 20)
  cyl(x, 0.515, z, 0.922, 0.057, '634a36', 0.922, 20)
  solid(x, z, 2.415, 2.415, 0.59)
  for (let i = 0; i < 7; i++)
    plant(m, x + 0.653 * Math.cos(i * 0.9), 0.552, z + 0.653 * Math.sin(i * 0.9), 0.164, mint)
  cyl(x, 0.556, z, 0.141, 1.758, '855435', 0.092)
  for (let i = 0; i < 7; i++) {
    const u = x + Math.sin(i * 2.4) * 0.649,
      v = z + Math.cos(i * 2.4) * 0.649,
      h = 2.142 + i * 0.15
    rod([x, 1.3, z], [u, h, v], 0.067, oak, 0.038)
    cyl(u, h - 0.219, v, 0.695, 0.762, ['57936e', '6f9e59', '568651'][i % 3], 0.429, 8)
  }
  solid(x, z, 0.31, 0.31, 3.919)
  spot('garden', x - 0.96, 1.231, z + 0.961)
  // Visitor lounge and brass coffee table.
  box(-3.871, 0.017, 2.478, 4.929, 0.028, 2.781, '73918d')
  box(-3.984, 0.343, 2.969, 3.162, 0.524, 1.037, 'a65b33')
  box(-3.984, 0.758, 3.382, 3.162, 0.716, 0.226, 'c97749')
  for (let i = -1; i <= 1; i++) box(-3.984 + 0.866 * i, 0.609, 2.865, 0.836, 0.21, 0.818, 'ea995d')
  for (const a of [-1, 1]) box(-3.984 + 1.447 * a, 0.59, 2.967, 0.293, 0.476, 1.045, 'd4844c')
  solid(-3.984, 2.969, 3.172, 1.061, 1.124)
  cyl(-3.861, 0.036, 1.671, 0.241, 0.38, brass)
  cyl(-3.861, 0.408, 1.671, 0.57, 0.084, cream)
  solid(-3.861, 1.671, 1.126, 1.126, 0.484)
  plant(m, -5.97, 0.01, 3.053, 0.336, cream)
  spot('sofa', -2.942, 0.792, 2.684)
  return m
}
