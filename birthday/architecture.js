import * as T from 'three'
import { charm, cos, sin, tau, surface } from './geometry.js'
import { wood, metal, fabric, wallpaper, luminous, bulb } from './interior.js'
import { brass, oak, walnut, dark, ivory } from './decor.js'
import { walls } from './layout.js'

export function architecture(k) {
  const { box, line, oval, pole, ring, turned, shape, glow, section, flush, place, loader } = k
  const { left, right, front, back, height } = walls
  const W = right - left,
    D = front - back
  box([0, -0.14, 0.8], [W, 0.15, D], dark)
  for (let i = 0; i < 56; i++) {
    const z = back + 0.105 + i * 0.21
    for (let j = 0; j < 6; j++) {
      const x = left + (j + 0.5 - ((i * 3) % 7) / 7) * 2.61
      box(
        [x, -0.042, z],
        [2.606, 0.082, 0.208],
        ['#ae6d46', '#ba7952', '#ae724f', '#ba7b58', '#b47951'][(i + 3 * j) % 5],
        wood,
      )
    }
  }
  box([0, height + 0.09, 0.8], [W, 0.18, D], ivory)
  function panel(width, withWindow = false) {
    if (!withWindow) box([0, 2.2, -0.09], [width, 4.6, 0.18], '#dfaf90', wallpaper)
    else {
      for (const d of [-1, 1]) box([d * 4.305, 2.2, -0.09], [4.19, 4.6, 0.18], '#dfaf90', wallpaper)
      box([0, 0.245, -0.09], [4.42, 0.18, 0.49], walnut, wood)
      box([0, 4.265, -0.09], [4.42, 0.18, 0.39], ivory)
    }
    for (const [w, x] of withWindow
      ? [
          [4.19, 4.305],
          [4.19, -4.305],
        ]
      : [[width, 0]]) {
      box([x, 0.51, 0.028], [w, 1.02, 0.06], walnut, wood)
      const n = Math.round(w / 0.72),
        span = w / n
      for (let i = 0; i < n; i++) {
        const u = x + (i - (n - 1) / 2) * span
        box([u, 0.54, 0.068], [span - 0.056, 0.752, 0.028], oak, wood)
        box([u, 0.54, 0.087], [span - 0.11, 0.698, 0.011], walnut, wood)
      }
      for (const [y, h, t, c] of [
        [0.081, 0.162, 0.115, walnut],
        [0.173, 0.029, 0.103, oak],
        [0.95, 0.042, 0.097, oak],
        [1.01, 0.069, 0.135, walnut],
        [1.052, 0.013, 0.132, brass],
      ]) {
        box([x, y, t / 2], [w, h, t], c, c === brass ? metal : wood)
      }
    }
    for (const [y, h, t, c] of [
      [4.02, 0.031, 0.054, brass],
      [4.09, 0.081, 0.08, ivory],
      [4.17, 0.09, 0.15, ivory],
      [4.235, 0.028, 0.184, brass],
      [4.325, 0.154, 0.25, ivory],
    ]) {
      box([0, y, t / 2], [width, h, t], c, c === brass ? metal : 0)
    }
    for (let i = 0; i < width / 0.162; i++)
      box([-width / 2 + 0.08 + i * 0.162, 4.158, 0.164], [0.091, 0.075, 0.073], ivory)
    for (const offset of [0.45, 0.51, 0.63, 1.35]) {
      box(
        [0, 4.401, offset],
        [width - 2 * offset, 0.091, offset === 0.51 ? 0.024 : 0.062],
        offset === 0.51 ? brass : ivory,
        offset === 0.51 ? metal : 0,
      )
    }
  }
  section([0, 0, back], 0, () => panel(W, true))
  section([0, 0, front], Math.PI, () => panel(W))
  for (const d of [-1, 1]) section([d * right, 0, 0.8], (-d * Math.PI) / 2, () => panel(D))
  flush()

  const chandelier = []
  // Medallion, brass arms, petal bowls and strings of crystal drops.
  section([0, 0, 0.7], 0, () => {
    for (const r of [0.56, 0.67, 0.96, 1.03]) ring(0, 4.428, 0, r, 0.031, r < 0.65 ? brass : ivory, metal)
    turned(
      [0, 3.06, 0],
      [
        [0.003, 0],
        [0.044, 0.059],
        [0.024, 0.125],
        [0.115, 0.189],
        [0.197, 0.226],
        [0.206, 0.281],
        [0.094, 0.31],
        [0.057, 0.39],
        [0.098, 0.52],
        [0.024, 0.66],
        [0.024, 1.24],
        [0.23, 1.31],
        [0.26, 1.39],
      ],
      brass,
      metal,
    )
    for (let i = 0; i < 10; i++)
      section([0, 0, 0], (tau * i) / 10, () => {
        line(
          [
            [0, 3.34, 0.12],
            [0, 3.26, 0.39],
            [0, 3.38, 0.75],
            [0, 3.55, 0.78],
          ],
          0.021,
          brass,
          metal,
        )
        line(
          [
            [0, 3.79, 0.035],
            [0, 3.48, 0.34],
            [0, 3.32, 0.62],
          ],
          0.009,
          brass,
          metal,
        )
        turned(
          [0, 3.494, 0.78],
          [
            [0.033, 0],
            [0.073, 0.04],
            [0.129, 0.072],
            [0.097, 0.097],
            [0.043, 0.108],
          ],
          brass,
          metal,
        )
        pole([0, 3.667, 0.78], 0.033, 0.036, 0.19, ivory)
        oval([0, 3.788, 0.78], [0.052, 0.091, 0.052], '#fff5cb', bulb)
        chandelier.push(glow([0, 3.795, 0.78], 0.67))
        for (let j = 0; j <= 9; j++) {
          const t = j / 10,
            a = (tau * t) / 10
          const p = [0.766 * sin(a), 3.531 - 0.198 * sin(t * Math.PI), 0.766 * cos(a)]
          oval(p, [0.023, 0.023, 0.023], '#ffdfb4', metal)
          if (j === 5)
            shape(
              new T.OctahedronGeometry(1),
              '#ffda85',
              [p[0], p[1] - 0.096, p[2]],
              metal,
              undefined,
              [0.038, 0.09, 0.038],
            )
        }
      })
  })
  const rug = loader.load('./birthday/rug.webp')
  rug.colorSpace = T.SRGBColorSpace
  rug.anisotropy = 8
  function carpet(x, z, r) {
    const disk = new T.CircleGeometry(r, 148)
    const uv = disk.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.018 + 0.964 * uv.getX(i), 0.018 + 0.964 * uv.getY(i))
    disk.rotateX(-Math.PI / 2)
    place(new T.Mesh(disk, new T.MeshBasicMaterial({ map: rug, color: 0xd4ac9b })), [x, 0.015, z])
    ring(x, 0.01, z, r, 0.012, walnut, fabric)
  }
  carpet(0, 0, 2.295)
  carpet(2.87, 4.53, 1.53)
  flush()
  return (light) => {
    for (const sprite of chandelier) sprite.scale.setScalar(0.67 * light)
  }
}

// Keep every flake beyond the glass so frames, curtains and furniture occlude the snow.
function snowfall(k) {
  const geometry = new T.BufferGeometry()
  const flakes = []
  for (let i = 0; i < 2600; i++)
    flakes.push(16 * Math.random() - 8, 14 * Math.random() - 6, -5.22 - 7.8 * Math.random())
  geometry.setAttribute('position', new T.Float32BufferAttribute(flakes, 3))
  const uniforms = { time: { value: 0 }, pixels: { value: 1 }, amount: { value: 0 } }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time, pixels;
      varying float intensity;
      void main() {
        vec3 p = position;
        float seed = fract(p.z * 27.3);
        p.y = mod(p.y + 6. - time * (.35 + seed * .51), 14.) - 6.;
        p.x += .37 * sin(time * .84 + position.y) + .15 * sin(time * 1.5 + p.z);
        vec4 v = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix * v;
        gl_PointSize = clamp(pixels * (.009 + .025 * seed) / max(1., -v.z), 1.3, pixels * .023);
        intensity = (.43 + .44 * seed) * (.86 + .14 * cos(3. * time + p.z * 18.));
      }`,
    fragmentShader: `
      uniform float amount;
      varying float intensity;
      void main() {
        float r = length(gl_PointCoord - .5);
        gl_FragColor = vec4(.84,.92,1.,amount * intensity * (1.-smoothstep(.12,.5,r)));
      }`,
  })
  const snow = k.place(new T.Points(geometry, material), [0, 0, 0])
  snow.visible = false
  k.target('window', [0, 2.24, -4.95], [4.22, 3.38, 0.03])
  let active = false
  return {
    toggle() {
      active = !active
      return active
    },
    get active() {
      return active
    },
    update(dt, still, pixels) {
      const { amount, time } = uniforms
      amount.value = still ? Number(active) : T.MathUtils.damp(amount.value, Number(active), 3, dt)
      snow.visible = amount.value > 0.003
      if (snow.visible && !still) time.value += dt
      uniforms.pixels.value = pixels
    },
  }
}

export function windowWall(k) {
  const { box, oval, line, shape, turned, picture, fairyLight, loader, section } = k
  // Wrap the city around the room. Compress sky and rooftops towards the poles so
  // the edges stay out of sight even when looking down from the window seat.
  const sky = loader.load('./birthday/paris.webp')
  sky.colorSpace = T.SRGBColorSpace
  const panorama = new T.SphereGeometry(16, 144, 64)
  const uv = panorama.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i)
    const elevation = (uv.getY(i) - 0.5) * Math.PI
    const v = elevation > 0 ? 0.59 * Math.tanh(elevation * 1.18) : 0.399 * Math.tanh(elevation * 1.55)
    uv.setXY(i, 0.628 + (0.75 - u) * 1.74, 0.405 + v)
  }
  sky.wrapS = T.MirroredRepeatWrapping
  k.place(new T.Mesh(panorama, new T.MeshBasicMaterial({ side: T.BackSide, map: sky })), [0, 1.63, -4.8])
  for (const y of [0.49, 4.02]) box([0, y, -4.894], [4.64, 0.133, 0.338], walnut, wood, 0.025)
  for (const x of [-2.184, 2.184, -1.47, 1.47]) {
    box([x, 2.25, -4.955], [0.092, 3.55, 0.157], walnut, wood)
    box([x, 2.25, -4.87], [0.019, 3.56, 0.029], brass, metal)
  }
  for (const d of [-1, 1]) {
    for (const y of [1.48, 2.45, 3.41]) box([d * 1.844, y, -4.96], [0.68, 0.04, 0.064], brass, metal)
    box([d * 1.826, 2.26, -4.966], [0.031, 3.42, 0.049], brass, metal)
    const arch = []
    for (let i = 0; i <= 40; i++) {
      const a = (Math.PI * i) / 80
      arch.push([d * 1.47 * sin(a), 3.52 + 0.413 * cos(a), -4.945])
    }
    line(arch, 0.023, brass, metal)
  }
  line(
    [
      [-2.83, 4.074, -4.53],
      [2.83, 4.074, -4.53],
    ],
    0.034,
    brass,
    metal,
  )
  for (const d of [-1, 1]) {
    oval([d * 2.862, 4.074, -4.53], [0.107, 0.07, 0.07], brass, metal)
    for (let j = 0; j < 11; j++)
      shape(new T.TorusGeometry(0.058, 0.009, 6, 18), brass, [d * (1.57 + j * 0.105), 4.062, -4.53], metal, [
        0,
        Math.PI / 2,
        0,
      ])
    const curtain = surface(140, 52, (a, t) => {
      const gather = 0.5 + 0.5 * cos(t * 6.25 + 0.77)
      const w = 0.194 + 0.433 * gather
      const x = sin(a) * w + d * (2.268 - 0.212 * gather)
      const fold = sin(27 * sin(a) + t * 2.15)
      return [
        x,
        0.045 + 3.983 * t + 0.028 * sin(5 * a) * (1 - t),
        0.119 * cos(a) + 0.083 * fold,
        0.87 + 0.104 * fold + 0.069 * cos(a),
      ]
    })
    shape(curtain, '#9f3348', [0, 0, -4.524], fabric)
    for (let j = 0; j < 3; j++)
      oval([d * 2.26, 1.474 + j * 0.034, -4.524], [0.253, 0.031, 0.214], brass, metal)
    line(
      [
        [d * 2.05, 1.5, -4.423],
        [d * 2.042, 1.365, -4.325],
        [d * 2.065, 1.22, -4.277],
      ],
      0.015,
      brass,
      metal,
    )
    turned(
      [d * 2.065, 0.947, -4.277],
      [
        [0.076, 0],
        [0.025, 0.171],
        [0.045, 0.197],
        [0.042, 0.245],
        [0.012, 0.273],
      ],
      brass,
      metal,
    )
  }
  picture(loader.load('./birthday/title.svg'), [0, 3.24, -4.12], 3.22, 0.848)
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 176
  const script = new T.CanvasTexture(canvas)
  picture(script, [0, 2.692, -4.112], 2.34, 0.402)
  function lettering() {
    const ctx = canvas.getContext('2d')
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
  for (const x of [-1.21, 1.21])
    line(
      [
        [x, 4.064, -4.53],
        [x, 3.626, -4.126],
      ],
      0.006,
      brass,
      metal,
    )

  for (const d of [-1, 1]) {
    const arc = []
    for (let i = 0; i <= 48; i++) {
      const t = i / 48,
        x = d * (1.46 + 4.91 * t),
        y = 4.02 - 0.69 * sin(2 * Math.PI * t) ** 2 - 0.195 * sin(Math.PI * t)
      arc.push([x, y, -4.154])
      if (i % 2) {
        line(
          [
            [x, y, -4.154],
            [x, y - 0.059, -4.154],
          ],
          0.013,
          dark,
        )
        oval([x, y - 0.085, -4.154], [0.037, 0.05, 0.037], '#fff9cd', luminous)
        fairyLight([x, y - 0.09, -4.107], 0.529)
      }
      if (i % 6 === 2) {
        const h = 0.218 + 0.115 * sin(i * 2)
        line(
          [
            [x, y, -4.154],
            [x, y - h, -4.154],
          ],
          0.006,
          brass,
          metal,
        )
        shape(
          charm(),
          '#ffc254',
          [x, y - h - 0.085, -4.15],
          metal,
          [0, d * 0.35, 0.14 * cos(i)],
          [0.124, 0.124, 0.124],
        )
      }
    }
    line(arc, 0.009, walnut)
  }
  // Floating fabric pennants between the window and the party table.
  for (const d of [-1, 1])
    section([0, 0, 0], 0, () => {
      const arc = []
      for (let j = 0; j <= 36; j++) {
        const t = j / 36,
          x = d * (1.46 + 4.92 * t),
          y = 4.16 - 1.075 * sin(Math.PI * t) - 0.397 * t,
          z = -3.897 + t * 3.83
        arc.push([x, y, z])
        if (j % 4 === 2) {
          const flag = new T.ConeGeometry(0.202, 0.36, 3)
          shape(
            flag,
            ['#e07872', '#ffc97a', '#618889', '#fbbea0', '#cb5164'][(j >> 2) % 5],
            [x, y - 0.174, z],
            fabric,
            [Math.PI, d * 0.666, d * 0.42 * cos(t * Math.PI)],
            [1, 1, 0.08],
          )
        }
        if (j % 2 === 1) {
          oval([x, y - 0.026, z], [0.027, 0.038, 0.027], '#fff1a7', luminous)
          fairyLight([x, y - 0.04, z + 0.03], 0.44)
        }
      }
      line(arc, 0.009, brass)
    })
  k.flush()
  return snowfall(k)
}
