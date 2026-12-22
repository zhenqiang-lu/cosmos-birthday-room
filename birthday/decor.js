import * as T from 'three'
import { lathe, sin, cos, tau, surface } from './geometry.js'
import { wood, fabric, metal, luminous } from './interior.js'

export const oak = '#b87449',
  walnut = '#703c2c',
  dark = '#49252a',
  ivory = '#fff1d3',
  brass = '#edaf55',
  jade = '#447572',
  wine = '#a13e52'
export const spines = ['#783139', '#2b4657', '#cd683b', '#cda45c', '#316660', '#943d54', '#402f40']

export function detailing(scene, kit) {
  const { box, pole, oval, line, shadow, shape, section, matrix } = kit
  const loader = new T.TextureLoader()
  const targets = []
  const bulbs = []
  const cups = []
  function place(thing, pos) {
    thing.position.set(...pos)
    thing.applyMatrix4(matrix)
    scene.add(thing)
    return thing
  }
  function target(name, p, size) {
    const area = place(new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ visible: false })), p)
    area.name = name
    targets.push(area)
    return area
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
    gradient.addColorStop(stop, 'rgba(255,154,55,' + a + ')')
  pen.fillStyle = gradient
  pen.fillRect(0, 0, 128, 128)
  const glowMaterial = new T.SpriteMaterial({
    map: new T.CanvasTexture(halo),
    opacity: 1.38,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  function glow(p, size) {
    const sprite = place(new T.Sprite(glowMaterial), p)
    sprite.scale.set(size, size, 1)
    return sprite
  }
  function fairyLight(p, size) {
    const sprite = glow(p, size)
    const { x, z } = sprite.position
    bulbs.push({ sprite, size, phase: 2.6 * x + 0.8 * z })
  }
  function updateLights(time, beat, still) {
    for (const { sprite, size, phase } of bulbs) {
      const sweep = (0.5 + 0.5 * cos(phase - time * 1.85)) ** 3
      const strength = still ? 1 : 0.66 + 0.93 * sweep + beat * (0.44 + 0.25 * sin(phase))
      sprite.scale.setScalar(size * strength)
    }
  }
  function picture(map, p, w, h, brightness = 1) {
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return place(
      new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({
          map,
          transparent: true,
          alphaTest: 0.06,
          color: new T.Color().setScalar(brightness),
        }),
      ),
      p,
    )
  }
  const atlas = loader.load('./birthday/gallery.webp')
  function art(p, w, h, index, angle = 0) {
    section(p, angle, () => {
      box([0, 0, 0], [w, h, 0.061], walnut, wood, 0.012)
      const rail = 0.034
      for (const d of [-1, 1]) {
        box([d * (w - rail) * 0.5, 0, 0.044], [rail, h, 0.049], brass, metal, 0.01)
        box([0, d * (h - rail) * 0.5, 0.044], [w, rail, 0.049], brass, metal, 0.01)
        box([d * (w * 0.5 - 0.06), 0, 0.037], [0.011, h - 0.09, 0.022], brass, metal)
        box([0, d * (h * 0.5 - 0.06), 0.037], [w - 0.09, 0.011, 0.022], brass, metal)
      }
      const canvas = picture(atlas, [0, 0, 0.033], w - 0.136, h - 0.136, 0.77)
      const uv = canvas.geometry.attributes.uv
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          0.008 + 0.5 * (index % 2) + 0.484 * uv.getX(i),
          0.008 + (index < 2 ? 0.5 : 0) + 0.484 * uv.getY(i),
        )
      shadow(0, 0, -0.035, w * 1.75, h * 1.72, 0.8, true)
    })
  }

  function ring(x, y, z, r, t, color = brass, kind = metal) {
    shape(new T.TorusGeometry(r, t, 6, Math.max(28, Math.ceil(r * 110))), color, [x, y, z], kind, [
      Math.PI / 2,
      0,
      0,
    ])
  }
  function turned(p, profile, color, kind = wood, s = 1) {
    shape(lathe(profile, 32), color, p, kind, undefined, [s, s, s])
  }
  function lamp(x, y, z, s = 1) {
    turned(
      [x, y, z],
      [
        [0.18, 0],
        [0.18, 0.026],
        [0.16, 0.044],
        [0.09, 0.059],
        [0.049, 0.085],
        [0.105, 0.127],
        [0.108, 0.198],
        [0.09, 0.225],
        [0.035, 0.276],
        [0.021, 0.292],
        [0.02, 0.54],
      ],
      jade,
      metal,
      s,
    )
    for (const [h, r] of [
      [0.038, 0.17],
      [0.084, 0.057],
      [0.282, 0.044],
    ])
      ring(x, y + h * s, z, r * s, 0.009 * s)
    const shade = surface(112, 8, (a, t) => {
      const fold = cos(56 * a)
      const r = 0.297 - 0.125 * t + 0.008 * fold
      return [
        sin(a) * r,
        0.36 + 0.365 * t,
        cos(a) * r,
        1,
        0.96 + 0.07 * fold + 0.05 * sin(t * 3.14),
        0.9 + 0.09 * fold,
      ]
    })
    shape(shade, '#ffdc92', [x, y, z], luminous, undefined, [s, s, s])
    ring(x, y + 0.361 * s, z, 0.3 * s, 0.009 * s)
    ring(x, y + 0.726 * s, z, 0.176 * s, 0.009 * s)
    oval([x, y + 0.437 * s, z], [0.117 * s, 0.15 * s, 0.117 * s], '#fff3ab', luminous)
    glow([x, y + 0.45 * s, z + 0.28 * s], 1.37 * s)
    shadow(x, y + 0.002, z, 0.73 * s, 0.63 * s, 0.78)
    target('lamp', [x, y + 0.4 * s, z], [0.52 * s, 0.76 * s, 0.52 * s])
  }
  function plant(x, y, z, s) {
    turned(
      [x, y, z],
      [
        [0.12, 0],
        [0.125, 0.026],
        [0.169, 0.24],
        [0.18, 0.246],
        [0.179, 0.281],
        [0.142, 0.286],
      ],
      '#d58b67',
      wood,
      s,
    )
    pole([x, y + 0.277 * s, z], 0.16 * s, 0.16 * s, 0.011, walnut)
    ring(x, y + 0.265 * s, z, 0.18 * s, 0.007 * s)
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4
      const h = 0.28 + 0.19 * sin(i * 11.32),
        r = 0.105 + 0.153 * (0.5 + 0.5 * cos(i * 8.9))
      const b = [x + s * r * sin(a), y + s * (0.3 + h), z + s * r * cos(a)]
      line(
        [
          [x, y + 0.256 * s, z],
          [x + s * r * sin(a) * 0.35, y + s * (0.28 + h * 0.77), z + s * r * cos(a) * 0.35],
          b,
        ],
        0.004 * s,
        '#55724b',
      )
      const leaf = surface(10, 10, (f, t) => {
        const width = sin(Math.PI * t) ** 0.82
        return [
          0.079 * sin(f) * width,
          0.006 * cos(f) * width + 0.106 * sin(3.4 * t) + 0.022 * Math.abs(sin(f)) * width,
          0.293 * t,
          0.68 + t * 0.46,
        ]
      })
      shape(
        leaf,
        ['#486945', '#689557', '#567639', '#365c45'][i % 4],
        b,
        fabric,
        [-0.64 * sin(i * 8), a, 0.4 * cos(i * 21), 'YXZ'],
        [s, s, s],
      )
    }
    shadow(x, y + 0.002, z, 0.66 * s, 0.56 * s)
  }
  function bouquet(x, y, z, s) {
    turned(
      [x, y, z],
      [
        [0.093, 0],
        [0.113, 0.035],
        [0.146, 0.15],
        [0.143, 0.21],
        [0.066, 0.288],
        [0.06, 0.335],
        [0.075, 0.36],
      ],
      '#95c2b7',
      metal,
      s,
    )
    ring(x, y + 0.358 * s, z, 0.072 * s, 0.007 * s)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        r = 0.24 * Math.sqrt(i / 11),
        h = 0.72 - (0.15 * i) / 10 + 0.023 * sin(i * 3)
      const q = [x + r * sin(a) * s, y + h * s, z + r * cos(a) * s]
      line(
        [[x, y + 0.305 * s, z], [x + r * 0.18 * s * sin(a), y + 0.408 * s, z + r * 0.18 * s * cos(a)], q],
        0.008 * s,
        '#467034',
      )
      oval([q[0], q[1] - 0.084 * s, q[2]], [0.064 * s, 0.134 * s, 0.018 * s], '#588557', 0, [
        1.14,
        a,
        0,
        'YXZ',
      ])
      const c = ['#f69394', '#ffceb3', '#fff2ce', '#df5269'][i % 4]
      for (let j = 0; j < 8; j++) {
        const t = (j * tau) / 8
        oval(
          [q[0] + 0.055 * s * sin(t), q[1], q[2] + 0.055 * s * cos(t)],
          [s * 0.043, s * 0.015, s * 0.054],
          c,
          fabric,
          [-0.39 + 0.12 * sin(i + j), t, 0, 'YXZ'],
        )
      }
      oval(q, [s * 0.043, s * 0.038, s * 0.043], '#ffc24b')
    }
    shadow(x, y + 0.002, z, 0.65 * s, 0.54 * s)
  }
  function books(x, y, z, n, offset = 0) {
    for (let i = 0; i < n; i++) {
      const j = i + offset,
        h = 0.27 + 0.066 * sin(j * 4) + 0.031 * cos(j * 2),
        w = 0.048 + 0.013 * cos(2 * j)
      const c = spines[j % 7]
      box([x, y + h * 0.5, z], [w, h, 0.205], c, fabric, 0.005)
      for (const t of [0.143, 0.832, 0.874])
        box([x, y + t * h, z + 0.103], [w - 0.002, 0.005, 0.003], brass, metal)
      box([x, y + 0.647 * h, z + 0.104], [0.65 * w, 0.048, 0.002], j % 2 ? walnut : brass)
      x += w + 0.004
    }
  }
  function teacup(x, y, z, s = 1) {
    cups.push(new T.Vector3(x, y + 0.12 * s, z).applyMatrix4(matrix))
    turned(
      [x, y, z],
      [
        [0, 0.009],
        [0.094, 0.009],
        [0.122, 0.012],
        [0.129, 0.022],
        [0.127, 0.026],
        [0.08, 0.016],
        [0, 0.016],
      ],
      ivory,
      0,
      s,
    )
    turned(
      [x, y, z],
      [
        [0.042, 0.017],
        [0.038, 0.028],
        [0.058, 0.05],
        [0.073, 0.089],
        [0.078, 0.137],
        [0.072, 0.137],
        [0.066, 0.085],
      ],
      ivory,
      0,
      s,
    )
    ring(x, y + 0.135 * s, z, 0.076 * s, 0.004 * s)
    ring(x, y + 0.025 * s, z, 0.125 * s, 0.002 * s)
    pole([x, y + 0.116 * s, z], 0.073 * s, 0.073 * s, 0.005, '#562517')
    shape(new T.TorusGeometry(0.036 * s, 0.008 * s, 8, 24), ivory, [x + 0.083 * s, y + 0.082 * s, z])
    shadow(x, y + 0.001, z, 0.39 * s, 0.31 * s)
  }
  return {
    ...kit,
    loader,
    targets,
    place,
    target,
    glow,
    fairyLight,
    updateLights,
    cups,
    picture,
    art,
    ring,
    turned,
    lamp,
    plant,
    bouquet,
    books,
    teacup,
  }
}
