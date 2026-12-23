import * as T from 'three'

const finishes = {
  // Base colour, roughness, metalness, albedo, relief
  plaster: [0xe9e7e1, 0.81, 0, 'cement', 0.0016],
  ceiling: [0xfaf9f6, 0.92],
  joint: [0x989791, 0.75],
  tile: [0xd6d5d1, 0.44, 0, 'cement', 0.00085],
  reveal: [0x504840, 0.69],
  base: [0xc6c1b8, 0.62],
  oak: [0xf2e9e3, 0.49, 0, 'wood', 0.0014],
  walnut: [0x917661, 0.48, 0, 'wood', 0.0016],
  cellarOak: [0x715346, 0.51, 0, 'wood', 0.0014],
  merlot: [0x690720, 0.24, 0.07],
  claret: [0x32161c, 0.16, 0.1],
  vine: [0x152f1b, 0.19, 0.12],
  bottle: [0x202023, 0.18, 0.13],
  capsule: [0x812636, 0.36, 0.36],
  label: [0xffffff, 0.82, 0, 'labels'],
  stone: [0xfffdf9, 0.34, 0, 'stone', 0.00046],
  clay: [0xe2d9ca, 0.77, 0, 'cement', 0.0016],
  black: [0x121416, 0.48, 0.31],
  metal: [0x2e3031, 0.35, 0.68],
  steel: [0xb8b6af, 0.25, 0.88],
  brass: [0xb89966, 0.32, 0.82],
  screen: [0x111417, 0.19, 0.43],
  mirror: [0xe4e7e8, 0.042, 0.95],
  ink: [0x3c3935, 0.55],
  taupe: [0xb2a592, 0.61],
  ceramic: [0xf6f5ee, 0.22],
  slate: [0x5b5d60, 0.41, 0.28],
  chair: [0x9a806b, 0.56, 0, 'weave', 0.0013],
  sand: [0xd9cdbc, 0.77, 0, 'weave', 0.0013],
  olive: [0x787665, 0.91, 0, 'weave', 0.002],
  charcoal: [0x524d48, 0.88, 0, 'weave', 0.002],
  sofa: [0xefe6d8, 0.84, 0, 'weave', 0.002],
  canvas: [0xfffcf7, 0.9, 0, 'weave', 0.0014],
  linen: [0xfefbf2, 0.84, 0, 'weave', 0.0013],
  wool: [0xd5cab9, 0.96, 0, 'rug', 0.003],
  portrait: [0xffffff, 0.68, 0, 'portrait'],
  rust: [0xb27052, 0.91, 0, 'weave', 0.002],
  matcha: [0x728377, 0.24],
  coffee: [0x663a24, 0.16],
  citrus: [0xf29c39, 0.57, 0, 'cement', 0.0007],
  twig: [0x634f3e, 0.86],
  leaf: [0x506443, 0.63],
  sage: [0x7a855a, 0.73],
}

function grain(weave, scale) {
  const n = 512,
    pixels = new Uint8Array(n * n * 4)
  let seed = 367
  function next() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const values = new Float32Array(n * n)
  for (let size = 4; size <= n; size *= 2) {
    const grid = Float32Array.from({ length: size * size }, next)
    const at = (x, y) => grid[(x % size) + (y % size) * size] - 0.5
    for (let i = 0; i < n * n; i++) {
      const x = ((i % n) * size) / n,
        y = (Math.floor(i / n) * size) / n
      const l = Math.floor(x),
        b = Math.floor(y),
        a = x - l,
        d = y - b
      values[i] +=
        ((1 - a) * (1 - d) * at(l, b) +
          a * (1 - d) * at(l + 1, b) +
          (1 - a) * d * at(l, b + 1) +
          a * d * at(l + 1, b + 1)) *
        (weave ? size ** 0.35 * 2 : 14 / size ** 0.21)
    }
  }
  for (let i = 0; i < n * n; i++) {
    const pattern = weave
      ? 12 * Math.cos((i % n) * Math.PI * 0.5) * Math.sin(Math.floor(i / n) * Math.PI * 0.5)
      : 0
    const s = Math.min(255, Math.round((weave ? 226 : 245) + values[i] + pattern))
    pixels.set([s, s, s, 255], i * 4)
  }
  const map = new T.DataTexture(pixels, n, n)
  map.generateMipmaps = map.needsUpdate = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.repeat.set(scale, scale)
  return map
}

// Three original paper labels share a texture and one draw call per rack.
function wineLabels() {
  const paper = document.createElement('canvas')
  paper.width = 768
  paper.height = 256
  const ctx = paper.getContext('2d')
  ctx.textAlign = 'center'
  const labels = [
    ['RIVE', '2018', '#f1e6cf', '#672739'],
    ['COTEAU', '2021', '#ede0bf', '#394434'],
    ['LAC', '2016', '#302626', '#e5c385'],
  ]
  for (const [name, year, base, ink] of labels) {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = ctx.fillStyle = ink
    ctx.lineWidth = 2
    ctx.strokeRect(11, 11, 234, 234)
    ctx.beginPath()
    ctx.arc(128, 67, 30, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(65, 85)
    ctx.lineTo(115, 61)
    ctx.lineTo(149, 83)
    ctx.lineTo(174, 73)
    ctx.lineTo(193, 85)
    ctx.stroke()
    ctx.font = 'bold 39px Georgia,serif'
    ctx.fillText(name, 128, 148)
    ctx.font = '15px Georgia,serif'
    ctx.fillText('R É S E R V E', 128, 178)
    ctx.font = '22px Georgia,serif'
    ctx.fillText(year, 128, 219)
    ctx.translate(256, 0)
  }
  return new T.CanvasTexture(paper)
}

export async function textures(asset) {
  const loader = new T.TextureLoader()
  const [wood, stone, sky, portrait] = await Promise.all(
    ['oak.webp', 'stone.webp', 'lake.webp', 'portrait.jpg'].map((name) => loader.loadAsync(asset(name))),
  )
  wood.repeat.set(0.71, 0.47)
  stone.repeat.set(0.34, 0.51)
  const maps = {
    wood,
    stone,
    portrait,
    labels: wineLabels(),
    cement: grain(false, 0.54),
    weave: grain(true, 2.75),
    rug: grain(true, 1.1),
  }
  for (const tex of [...Object.values(maps), sky]) {
    tex.colorSpace = T.SRGBColorSpace
    if (tex !== portrait && tex !== maps.labels) tex.wrapS = tex.wrapT = T.MirroredRepeatWrapping
    tex.anisotropy = 6
  }
  return { maps, sky }
}

function indirect(material, white) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec3 baked; varying vec3 bounce;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n bounce=baked*baked*4.515625;',
      )
    shader.fragmentShader =
      'varying vec3 bounce;\n' +
      shader.fragmentShader.replace(
        '#include <lights_fragment_maps>',
        `#include <lights_fragment_maps>
       vec3 value=${white ? 'vec3(dot(bounce,vec3(.3,.6,.1)))' : 'bounce'};
       irradiance+=PI*value;
       iblIrradiance=vec3(0.);
       radiance*=min(1.,value.g*1.4);`,
      )
  }
  material.customProgramCacheKey = () => (white ? 'white' : 'surface')
  return material
}

export function palette(maps) {
  const normal = {},
    clay = {}
  for (const [key, [color, roughness, metalness = 0, map, bumpScale]] of Object.entries(finishes)) {
    const side = ['chair', 'linen', 'leaf', 'sage', 'canvas', 'taupe', 'rust', 'sand', 'olive'].includes(key)
      ? T.DoubleSide
      : T.FrontSide
    const mat = new T.MeshStandardMaterial({ color, roughness, metalness, side })
    if (map) {
      mat.map = maps[map]
    }
    if (bumpScale) {
      mat.bumpMap = maps[map]
      mat.bumpScale = bumpScale
    }
    normal[key] = indirect(mat, false)
    clay[key] = indirect(new T.MeshStandardMaterial({ color: 0xe5e5e5, roughness: 0.87, side }), true)
  }
  for (const mode of [normal, clay]) {
    const white = mode === clay
    mode.light = new T.MeshBasicMaterial({ color: white ? 0xffffff : 0xffe2ac })
    mode.light.color.multiplyScalar(2.7)
    mode.opal = new T.MeshBasicMaterial({ color: white ? 0xffffff : 0xfff2d6 })
    mode.opal.color.multiplyScalar(1.65)
    mode.glass = new T.MeshStandardMaterial({
      color: 0xc8e5f4,
      transparent: true,
      opacity: 0.045,
      depthWrite: false,
      roughness: 0.11,
      metalness: 0.48,
    })
    mode.crystal = new T.MeshStandardMaterial({
      color: 0xd2e4eb,
      roughness: 0.085,
      metalness: 0.35,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
    })
    mode.frost = new T.MeshStandardMaterial({
      color: 0xf7f8f5,
      transparent: true,
      opacity: 0.73,
      depthWrite: false,
      roughness: 0.76,
    })
  }
  return [normal, clay]
}

export function horizon(map) {
  const geo = new T.SphereGeometry(39, 192, 80)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      h = (uv.getY(i) - 0.5) * Math.PI
    uv.setXY(i, 0.99 + (u - 0.5) * 4, 0.529 + 0.468 * Math.tanh(h * 1.74))
  }
  const scene = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ map, side: T.BackSide, color: new T.Color().setScalar(1.49) }),
  )
  scene.position.set(10, 1.72, 6)
  return scene
}
