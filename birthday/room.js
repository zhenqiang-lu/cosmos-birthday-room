import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import { interior, wood, fabric, metal, luminous } from './interior.js'
import { charm, cos, sin, tau, surface } from './geometry.js'

export const walls = { left: -3.8, right: 3.8, back: -2.7, front: 4.6 }
export const furniture = [
  // centre x, centre z, half width, half depth
  [-2.68, -0.92, 1.08, 1.56],
  [-1.46, -2.09, 0.36, 0.43],
  [2.54, -2.13, 1.16, 0.55],
  [2.39, -1.16, 0.43, 0.48],
  [3.43, 0.92, 0.37, 1.2],
  [-3.39, 3.02, 0.41, 1.37],
  [2.23, 3.78, 1.36, 0.76],
  [-0.86, 3.97, 0.42, 0.46],
  [-1.97, 4.44, 0.72, 0.204],
]

const oak = '#ba7146',
  walnut = '#84472f',
  trim = '#ffdbad',
  ivory = '#fff1d3',
  brass = '#eaa757'
const textiles = ['#d36961', '#ffbe91', '#699491', '#f2c39d', '#986178']
const spines = ['#884745', '#485879', '#de8660', '#f3ca88', '#5e8982', '#99485a']

export function makeRoom(scene) {
  const { box, shape, pole, oval, line, shadow, finish } = interior(scene)
  const loader = new T.TextureLoader()
  const targets = []
  function target(name, p, size) {
    const area = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ visible: false }))
    area.position.set(...p)
    area.name = name
    targets.push(area)
    scene.add(area)
  }
  function picture(map, p, w, h, angle = 0) {
    map.colorSpace = T.SRGBColorSpace
    const plane = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.06 }),
    )
    plane.position.set(...p)
    plane.rotation.y = angle
    scene.add(plane)
    return plane
  }
  const halo = document.createElement('canvas')
  halo.width = halo.height = 128
  const pen = halo.getContext('2d')
  const gradient = pen.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [stop, a] of [
    [0, 1],
    [0.09, 0.75],
    [0.25, 0.31],
    [0.5, 0.115],
    [1, 0],
  ])
    gradient.addColorStop(stop, 'rgba(255,157,59,' + a + ')')
  pen.fillStyle = gradient
  pen.fillRect(0, 0, 128, 128)
  const glowMaterial = new T.SpriteMaterial({
    map: new T.CanvasTexture(halo),
    opacity: 1.38,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  function glow(p, size) {
    const sprite = new T.Sprite(glowMaterial)
    sprite.position.set(...p)
    sprite.scale.set(size, size, 1)
    scene.add(sprite)
  }
  function lamp(x, y, z, s = 1) {
    pole([x, y + 0.035, z], 0.14 * s, 0.17 * s, 0.07, walnut, wood)
    pole([x, y + 0.29 * s, z], 0.023, 0.028, 0.52 * s, brass, metal)
    pole([x, y + 0.53 * s, z], 0.16 * s, 0.26 * s, 0.35 * s, '#ffda99', luminous)
    for (let i = 0; i < 36; i++) {
      const a = (tau * i) / 36
      line(
        [
          [x + 0.16 * s * sin(a), y + 0.7 * s, z + 0.16 * s * cos(a)],
          [x + 0.26 * s * sin(a), y + 0.36 * s, z + 0.26 * s * cos(a)],
        ],
        0.004,
        '#efac68',
        luminous,
      )
    }
    oval([x, y + 0.37 * s, z], [0.095, 0.09, 0.095], '#fff9c9', luminous)
    glow([x, y + 0.47 * s, z + 0.26 * s], 1.54 * s)
    shadow(x, y + 0.003, z, 0.75, 0.63)
    target('lamp', [x, y + 0.4 * s, z], [0.48 * s, 0.7 * s, 0.48 * s])
  }
  function plant(x, y, z, s) {
    pole([x, y + 0.15 * s, z], 0.18 * s, 0.13 * s, 0.3 * s, ivory)
    pole([x, y + 0.27 * s, z], 0.19 * s, 0.19 * s, 0.055 * s, oak, wood)
    pole([x, y + 0.305 * s, z], 0.17 * s, 0.17 * s, 0.013, walnut)
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        r = s * (0.12 + 0.07 * sin(i * 3)),
        h = s * (0.22 + cos(i) * 0.09)
      oval(
        [x + r * sin(a), y + 0.3 * s + h, z + r * cos(a)],
        [0.06 * s, 0.24 * s, 0.029 * s],
        ['#457854', '#82ad66', '#688844'][i % 3],
        0,
        [0.92 + 0.33 * sin(i), a, 0, 'YXZ'],
      )
    }
    shadow(x, y + 0.002, z, 0.68 * s, 0.56 * s)
  }
  function books(x, y, z, n, orientation = 0) {
    for (let i = 0; i < n; i++) {
      const h = 0.28 + 0.07 * sin(i * 4) + 0.02 * cos(i * 2)
      const dx = x + 0.065 * i * cos(orientation),
        dz = z - 0.065 * i * sin(orientation)
      box([dx, y + h / 2, dz], [0.061, h, 0.21], spines[i % 6], fabric, 0.005, [0, orientation, 0])
      for (const t of [0.16, 0.81, 0.87])
        box([dx, y + t * h, dz], [0.063, 0.009, 0.214], brass, metal, 0, [0, orientation, 0])
    }
  }

  // Floorboards, wainscoting and ceiling mouldings.
  for (let i = 0; i < 28; i++) {
    const z = -2.57 + i * 0.261
    for (let j = 0; j < 4; j++) {
      const x = -3.8 + (j + 0.5 - (i % 3) / 3) * 2.56
      box(
        [x, -0.041, z],
        [2.556, 0.08, 0.259],
        ['#b66f46', '#bf7951', '#cb8358', '#c58154'][(i * 7 + j) % 4],
        wood,
      )
    }
  }
  box([0, 3.61, 0.95], [7.8, 0.2, 7.4], ivory)
  const wall = '#f0be9a'
  for (const dir of [-1, 1]) {
    box([dir * 3.87, 1.75, 0.95], [0.14, 3.6, 7.4], wall)
    box([dir * 2.585, 1.75, -2.77], [2.43, 3.6, 0.14], wall)
    box([dir * 3.78, 0.46, 0.95], [0.08, 0.92, 7.32], oak, wood)
    for (let i = 0; i < 21; i++) box([dir * 3.73, 0.46, -2.61 + i * 0.35], [0.055, 0.92, 0.034], walnut, wood)
  }
  box([0, 1.75, 4.68], [7.6, 3.6, 0.16], wall)
  box([0, 0.45, -2.77], [2.76, 0.9, 0.14], wall)
  box([0, 3.4, -2.77], [2.76, 0.2, 0.14], wall)
  for (const z of [-2.65, 4.55]) {
    box([0, 0.46, z], [7.6, 0.92, 0.1], oak, wood)
    for (let i = 0; i < 23; i++)
      box([-3.78 + 0.35 * i, 0.46, z - Math.sign(z) * 0.057], [0.026, 0.9, 0.04], walnut, wood)
    for (const [y, h] of [
      [0.08, 0.16],
      [0.9, 0.062],
      [3.45, 0.12],
    ]) {
      box([0, y, z], [7.62, h, 0.2], y > 2 ? trim : walnut, wood, 0.018)
      box([Math.sign(z) * 3.73, y, 0.95], [0.15, h, 7.32], y > 2 ? trim : walnut, wood, 0.018)
    }
  }
  // Deep window with a dusk skyline, clouds, gathered curtains and a lit sign.
  picture(loader.load('./birthday/sky.webp'), [0, 2.4, -7.6], 18, 10)
  // Distant window stars and the lights of the apartments below.
  for (let i = 0; i < 134; i++) {
    const x = 6 * sin(i * 74.29),
      y = 1.78 + 4.9 * (0.5 + 0.5 * sin(i * 139.47))
    const r = 0.007 + 0.009 * (1 + cos(i * 21))
    const p = [x, y, -7.16]
    shape(new T.SphereGeometry(r, 6, 4), i % 3 ? '#ffe4ab' : '#fff5fa', p, luminous)
    if (i % 8 === 0) glow(p, 0.33)
  }
  for (let i = 0; i < 34; i++) {
    const x = (i - 16) * 0.32,
      h = 1.25 + 0.51 * sin(i * 5) + 0.27 * sin(i * 13)
    box([x, h / 2, -6.1], [0.35, h, 0.33], i % 2 ? '#373368' : '#473c78', luminous)
    for (let j = 0; j < 5; j++)
      if (sin(i * 22 + j) > -0.32)
        box(
          [x + (j % 2) * 0.12 - 0.06, h - 0.1 - j * 0.134, -5.92],
          [0.044, 0.063, 0.02],
          '#ffc085',
          luminous,
        )
  }
  for (const y of [0.91, 3.35]) box([0, y, -2.62], [2.91, 0.12, 0.29], trim, wood, 0.02)
  for (const x of [-1.36, 1.36, -1.115, 1.115]) box([x, 2.09, -2.64], [0.071, 2.39, 0.17], trim, wood, 0.012)
  box([0, 1.69, -2.65], [2.76, 0.051, 0.13], trim, wood)
  box([0, 3.34, -2.38], [3.54, 0.045, 0.05], brass, metal)
  for (const d of [-1, 1]) {
    const curtain = surface(88, 26, (a, t) => {
      const w = 0.2 + 0.16 * t + 0.1 * cos(t * 6)
      return [
        sin(a) * w + d * (1.38 - 0.1 * cos(t * 6)),
        3.34 * t + 0.045 + 0.035 * sin(5 * a) * (1 - t),
        0.14 * cos(a) + 0.062 * sin(21 * sin(a) + t * 1.2),
      ]
    })
    shape(curtain, '#a54848', [0, 0, -2.36], fabric)
    oval([d * 1.48, 1.26, -2.36], [0.26, 0.045, 0.235], brass, metal)
  }
  picture(loader.load('./birthday/title.svg'), [0, 2.824, -2.19], 2.275, 0.599)
  const subtitle = document.createElement('canvas')
  subtitle.width = 1024
  subtitle.height = 176
  const script = new T.CanvasTexture(subtitle)
  picture(script, [0, 2.438, -2.18], 1.6, 0.275)
  function lettering() {
    const ctx = subtitle.getContext('2d')
    ctx.clearRect(0, 0, 1024, 176)
    ctx.font = '700 138px Birthday, cursive'
    ctx.textAlign = 'center'
    ctx.shadowColor = '#ff863c'
    ctx.shadowBlur = 18
    ctx.fillStyle = '#ffecb9'
    ctx.fillText('Happy Birthday', 512, 126)
    script.needsUpdate = true
  }
  lettering()
  document.fonts.load('700 138px Birthday').then(lettering)
  for (const x of [-0.89, 0.89])
    line(
      [
        [x, 3.34, -2.38],
        [x, 3.08, -2.2],
      ],
      0.006,
      brass,
      metal,
    )

  // Garlands drape between ceiling hooks and over both sides of the room.
  for (const side of [-1, 1]) {
    const arc = []
    for (let i = 0; i <= 26; i++) {
      const t = i / 26,
        x = side * (1.05 + 2.7 * t),
        y = 3.42 - 0.56 * sin(t * Math.PI)
      arc.push([x, y, -2.03])
      if (i % 2) {
        pole([x, y - 0.036, -2.03], 0.014, 0.014, 0.07, walnut)
        oval([x, y - 0.09, -2.03], [0.04, 0.052, 0.04], '#fff4b0', luminous)
        glow([x, y - 0.09, -1.983], 0.435)
      }
      if (i % 4 === 2) {
        const flag = new T.ConeGeometry(0.133, 0.265, 3)
        shape(
          flag,
          textiles[(i / 2) % 5],
          [x, y - 0.18, -2.06],
          fabric,
          [Math.PI, 0, side * 0.42 * cos(t * Math.PI)],
          [1, 1, 0.1],
        )
      }
    }
    line(arc, 0.009, walnut)
  }

  // A second string crosses overhead. Brass ornaments hang at varied heights.
  const overhead = []
  for (let i = 0; i <= 36; i++) {
    const x = (i - 18) * 0.19,
      y = 3.303 - 0.16 * cos(x * 1.32)
    overhead.push([x, y, -1.055])
    if (i % 2) {
      line(
        [
          [x, y, -1.055],
          [x, y - 0.079, -1.055],
        ],
        0.007,
        walnut,
      )
      oval([x, y - 0.081, -1.055], [0.032, 0.038, 0.032], '#fff6ba', luminous)
      glow([x, y - 0.081, -1.013], 0.437)
    }
  }
  line(overhead, 0.008, brass)
  for (const dir of [-1, 1])
    for (const [x, y, z, s] of [
      [2.36, 2.57, -1.78, 0.109],
      [2.84, 2.39, -1.89, 0.079],
      [0.52, 2.831, -1.055, 0.074],
    ]) {
      line(
        [
          [dir * x, 3.45, z],
          [dir * x, y, z],
        ],
        0.004,
        brass,
      )
      shape(charm(), '#ffcc5d', [dir * x, y, z], metal, [0, 0.23 * dir, -0.13 * dir], [s, s, s])
      glow([dir * x, y, z + 0.04], 0.36)
    }

  // Upholstered bed, curved duvet and piped throw pillows.
  const bedX = -2.69
  shadow(bedX, 0.003, -0.86, 3.7, 5, 0.92)
  box([bedX, 0.32, -0.91], [1.97, 0.35, 2.91], walnut, wood, 0.065)
  box([bedX, 0.92, -2.37], [2.06, 1.55, 0.15], oak, wood, 0.074)
  for (let i = 0; i < 6; i++)
    box([bedX - 0.8 + i * 0.32, 1.11, -2.26], [0.308, 0.93, 0.14], '#e49e78', fabric, 0.068)
  box([bedX, 0.57, -0.91], [1.95, 0.36, 2.82], ivory, fabric, 0.16)
  function cushion(x, y, z, s, c, rot) {
    const geo = new RoundedBoxGeometry(...s, 7, Math.min(...s) * 0.49)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / s[0],
        v = p.getY(i) / s[1]
      p.setZ(i, p.getZ(i) * (1 + 0.34 * cos(u * 3) * cos(v * 3) + 0.042 * sin(u * 41 + v * 8)))
    }
    geo.computeVertexNormals()
    shape(geo, c, [x, y, z], fabric, rot)
  }
  for (const d of [-1, 1]) {
    cushion(bedX + d * 0.46, 1.03, -1.92, [0.91, 0.64, 0.284], ivory, [-0.36, 0.09 * d, 0.04 * d])
    cushion(bedX + d * 0.41, 0.922, -1.62, [0.67, 0.53, 0.24], d > 0 ? '#cb6874' : '#edac78', [
      -0.24,
      -0.14 * d,
      0.15 * d,
    ])
  }
  const duvet = new T.PlaneGeometry(2.44, 2.46, 84, 90)
  const p = duvet.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getY(i)
    const fold = Math.max(0, Math.abs(x) - 0.85),
      drop = Math.max(0, -z - 0.91)
    const y =
      0.837 + 0.034 * sin(9 * x + z * 2) + 0.019 * sin(z * 9 + x * 17) - fold * fold * 3.5 - drop * drop * 4
    p.setXYZ(i, x - Math.sign(x) * fold * fold * 1.45, y, -z + drop * drop * 1.5)
  }
  duvet.computeVertexNormals()
  shape(duvet, '#efac90', [bedX, 0, -0.52], fabric)
  box([bedX, 0.85, -1.21], [2.02, 0.145, 0.41], ivory, fabric, 0.071, [-0.07, 0, 0.01])
  for (let i = 0; i < 12; i++) {
    const z = -0.24 + i * 0.049
    const points = []
    for (let j = 0; j <= 40; j++) {
      const x = (j - 20) * 0.061,
        f = Math.max(0, Math.abs(x) - 0.85)
      points.push([
        bedX + x - Math.sign(x) * f * f * 1.36,
        0.887 + 0.032 * sin(9 * x - z * 2) - f * f * 3.28,
        z,
      ])
    }
    line(points, 0.043, i % 4 === 0 ? '#efcfaa' : '#9a4654', fabric)
  }
  box([-1.46, 0.38, -2.07], [0.65, 0.76, 0.7], oak, wood, 0.028)
  for (let i = 0; i < 2; i++) {
    box([-1.46, 0.23 + 0.32 * i, -1.71], [0.59, 0.29, 0.045], trim, wood, 0.018)
    oval([-1.46, 0.23 + 0.32 * i, -1.67], [0.035, 0.035, 0.035], brass, metal)
  }
  lamp(-1.49, 0.76, -2.07, 0.93)
  target('bed', [bedX, 0.76, -0.94], [1.96, 1.25, 2.97])

  // Writing desk with rounded chair, stationery and two floating shelves.
  shadow(2.51, 0.006, -1.99, 3.65, 2.25, 0.83)
  box([2.55, 0.825, -2.055], [2.26, 0.096, 1], oak, wood, 0.029)
  for (const z of [-2.43, -1.68])
    for (const x of [1.55, 3.53]) box([x, 0.4, z], [0.106, 0.8, 0.11], walnut, wood, 0.016)
  box([3.22, 0.43, -2.04], [0.71, 0.78, 0.89], oak, wood)
  for (let i = 0; i < 3; i++) {
    box([3.22, 0.18 + 0.235 * i, -1.57], [0.66, 0.211, 0.06], trim, wood, 0.014)
    box([3.22, 0.18 + 0.235 * i, -1.519], [0.23, 0.024, 0.07], brass, metal, 0.01)
  }
  lamp(2.72, 0.875, -2.06)
  plant(3.32, 0.875, -2.15, 1.12)
  books(1.67, 0.875, -2.27, 6)
  for (let i = 0; i < 2; i++) {
    const y = 1.84 + i * 0.59
    box([2.73, y, -2.45], [1.68, 0.06, 0.41], oak, wood, 0.014)
    books(2.12 + 0.72 * i, y + 0.035, -2.4, 7, 0.012)
    plant(3.17 - 0.84 * i, y + 0.033, -2.42, 0.87)
  }
  box([2.13, 0.89, -1.86], [0.52, 0.03, 0.36], '#638495', fabric, 0.012, [0, -0.22, 0])
  box([2.13, 0.916, -1.86], [0.498, 0.025, 0.34], ivory, 0, 0.01, [0, -0.22, 0])
  line(
    [
      [2.16, 0.94, -1.92],
      [2.3, 0.94, -1.74],
    ],
    0.013,
    walnut,
    wood,
  )
  target('book', [2.13, 0.947, -1.86], [0.6, 0.12, 0.42])
  shadow(2.35, 0.002, -1.12, 1.44, 1.47)
  box([2.34, 0.51, -1.13], [0.73, 0.12, 0.69], oak, wood, 0.051)
  box([2.34, 0.604, -1.13], [0.68, 0.12, 0.65], '#a85140', fabric, 0.059)
  for (const x of [2.06, 2.62])
    for (const z of [-1.4, -0.87]) {
      const h = z > -1 ? 1.24 : 0.51
      pole([x, h / 2, z], 0.036, 0.047, h, walnut, wood)
    }
  box([2.34, 1.077, -0.87], [0.72, 0.298, 0.09], oak, wood, 0.044)

  // Framed sunset over the bed.
  function print(x, y, z, w, h) {
    box([x, y, z], [w, h, 0.07], walnut, wood, 0.026)
    box([x, y, z + 0.04], [w - 0.06, h - 0.06, 0.02], ivory)
    box([x, y, z + 0.055], [w - 0.16, h - 0.16, 0.015], '#dfa386')
    oval([x + 0.12 * w, y + 0.09 * h, z + 0.07], [h * 0.15, h * 0.15, 0.01], '#ffe3a5')
    for (const dir of [-1, 1])
      oval(
        [x + dir * w * 0.14, y - h * 0.21, z + 0.08 + 0.012 * dir],
        [0.265 * w, 0.109 * h, 0.013],
        dir > 0 ? '#546a68' : '#837567',
        0,
        [0, 0, dir * 0.24],
      )
  }
  print(-2.68, 2.23, -2.656, 1.12, 0.894)
  // A wall clock, with hands driven by the local time.
  const clock = [-3.674, 1.967, 0.584]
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
  // Cork board, pinned postcards and a strand of lights above the reading nook.
  box([1.18, 2.24, 4.526], [2.67, 1.104, 0.087], walnut, wood, 0.032)
  box([1.18, 2.24, 4.47], [2.55, 0.984, 0.063], '#be8456', fabric)
  for (let i = 0; i < 6; i++) {
    const x = 0.17 + 0.405 * i,
      y = 2.2 + 0.123 * sin(i * 4)
    box([x, y, 4.412], [0.356, 0.452, 0.012], ivory, 0, 0.005, [0, 0, 0.106 * cos(i)])
    box([x, y + 0.026, 4.397], [0.302, 0.321, 0.01], textiles[i % 5], 0, 0, [0, 0, 0.106 * cos(i)])
    shape(
      charm(i % 2 === 0),
      i % 2 ? brass : '#b7484b',
      [x, y + 0.026, 4.38],
      metal,
      [0, Math.PI, 0],
      [0.109, 0.109, 0.033],
    )
    oval([x, y + 0.202, 4.361], [0.026, 0.026, 0.026], '#a72d23')
  }
  const lights = []
  for (let i = 0; i <= 28; i++) {
    const x = -1.3 + i * 0.171,
      y = 3.08 + 0.19 * cos(i * 0.425)
    lights.push([x, y, 4.275])
    if (i % 2) {
      oval([x, y - 0.026, 4.275], [0.032, 0.044, 0.032], '#fff4b7', luminous)
      glow([x, y - 0.026, 4.236], 0.45)
    }
  }
  line(lights, 0.007, walnut)
  // The other half of the bedroom is visible after turning around.
  for (const z of [0.37, 1.48]) {
    box([3.49, 1.18, z], [0.57, 2.36, 1.09], walnut, wood, 0.018)
    for (let i = 0; i < 6; i++) {
      const y = 0.13 + i * 0.426
      box([3.39, y, z], [0.57, 0.054, 1.08], oak, wood)
      if (i % 2) books(3.29, y + 0.029, z - 0.42, 12, -Math.PI / 2)
      else {
        box([3.33, y + 0.16, z + 0.16], [0.4, 0.27, 0.48], textiles[i], fabric, 0.026)
        box([3.116, y + 0.16, z + 0.16], [0.014, 0.086, 0.12], brass, metal)
        plant(3.19, y + 0.028, z - 0.31, 0.52)
      }
    }
  }
  box([-3.42, 1.39, 2.99], [0.76, 2.78, 2.56], walnut, wood, 0.045)
  for (let i = 0; i < 4; i++) {
    const z = 2.05 + 0.625 * i
    box([-3.02, 1.4, z], [0.058, 2.59, 0.609], oak, wood, 0.027)
    box([-2.976, 1.4, z], [0.034, 2.28, 0.46], walnut, wood, 0.015)
    pole([-2.92, 1.21, z + (i % 2 ? -0.22 : 0.22)], 0.027, 0.027, 0.34, brass, metal)
  }
  box([-1.97, 1.29, 4.47], [1.42, 2.58, 0.16], walnut, wood)
  box([-1.97, 1.25, 4.36], [1.23, 2.5, 0.09], oak, wood)
  for (const y of [0.67, 1.79]) box([-1.97, y, 4.3], [1, 0.86, 0.034], walnut, wood, 0.016)
  oval([-1.49, 1.12, 4.245], [0.076, 0.076, 0.081], brass, metal)
  plant(-0.76, 0.01, 4.03, 2.36)
  box([1.96, 0.34, 3.93], [1.83, 0.55, 1.08], oak, wood, 0.085)
  box([1.96, 0.93, 4.34], [1.92, 1.25, 0.35], '#598780', fabric, 0.15)
  box([1.96, 0.58, 3.79], [1.76, 0.35, 1.03], '#6c9990', fabric, 0.16)
  for (const d of [-1, 1]) {
    box([1.96 + 0.89 * d, 0.76, 3.86], [0.23, 0.56, 1.24], '#558381', fabric, 0.115)
    cushion(1.96 + 0.51 * d, 1.009, 3.99, [0.54, 0.56, 0.22], d > 0 ? '#ffcc82' : '#eb9276', [
      0.16,
      0.18 * d,
      0.29 * d,
    ])
  }
  pole([3.2, 0.69, 3.69], 0.029, 0.05, 1.38, walnut, wood)
  lamp(3.2, 1.34, 3.69, 1.25)
  pole([0.12, 0.008, 0.24], 2.17, 2.17, 0.014, '#a44c47', fabric, undefined, 108)
  for (const r of [1.74, 1.83, 2, 2.05])
    shape(new T.TorusGeometry(r, 0.009, 6, 120), trim, [0.12, 0.015, 0.24], fabric, [Math.PI / 2, 0, 0])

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
  box([0, 0.953, 0], [0.84, 0.009, 1.86], '#ffe5c7', fabric, 0.004)
  for (const x of [-0.385, -0.365, 0.365, 0.385]) box([x, 0.958, 0], [0.009, 0.002, 1.85], '#cf6461', fabric)
  for (const d of [-1, 1]) {
    box([0, 0.726, d * 0.99], [0.84, 0.474, 0.012], '#ffe5c7', fabric, 0.005, [-d * 0.18, 0, 0])
    for (let i = 0; i < 34; i++)
      line(
        [
          [-0.41 + i * 0.025, 0.55, d * 1.038],
          [-0.41 + i * 0.025, 0.422, d * 1.024],
        ],
        0.005,
        trim,
        fabric,
      )
  }
  shadow(0, 0.961, 0, 1.56, 1.52, 0.92)
  function gift(x, z, s, c, ribbon) {
    const y = 0.948
    shadow(x, y + 0.002, z, s * 2.3, s * 2.2, 0.89)
    box([x, y + s * 0.42, z], [s, s * 0.84, s], c, fabric, 0.012)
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
      line(points, s * 0.039, ribbon, metal)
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
  return { uniforms, targets, updateClock }
}
