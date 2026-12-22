import * as T from 'three'
import { cos, sin, tau } from './geometry.js'

// Draw the upper and lower lobes separately, including veins and a spotted border.
// Both wings use this texture, mirrored on either side of the thorax.
function wingMap(tint, edge) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 320
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(12, 160, 0, 12, 160, 252)
  gradient.addColorStop(0, '#fffcde')
  gradient.addColorStop(0.39, '#fff4c2')
  gradient.addColorStop(0.75, tint)
  gradient.addColorStop(1, edge)
  for (const outline of [
    'M3 160 C47 128 165 131 182 211 C197 246 167 279 144 279 Q130 304 102 295 Q70 318 53 283 C15 254 6 179 3 160Z',
    'M3 160 C33 85 153 12 218 9 C265 6 243 91 232 108 Q232 145 202 153 Q171 219 3 160Z',
  ]) {
    const lobe = new Path2D(outline)
    ctx.fillStyle = gradient
    ctx.fill(lobe)
    ctx.save()
    ctx.clip(lobe)
    ctx.strokeStyle = edge
    ctx.lineWidth = 25
    ctx.stroke(lobe)
    for (let i = 0; i < 12; i++) {
      const a = -0.78 + 0.206 * i
      ctx.beginPath()
      ctx.moveTo(5, 160)
      ctx.quadraticCurveTo(100 * cos(a), 132 + 95 * sin(a), 280 * cos(a), 160 + 280 * sin(a))
      ctx.lineWidth = 2
      ctx.strokeStyle = '#fffbda91'
      ctx.stroke()
    }
    ctx.restore()
    ctx.strokeStyle = '#fffad7'
    ctx.lineWidth = 5
    ctx.stroke(lobe)
  }
  ctx.fillStyle = '#ffffef'
  for (const [x, y, r] of [
    [211, 38, 11],
    [217, 69, 6],
    [211, 91, 5],
    [197, 120, 7],
    [172, 139, 4],
    [152, 227, 8],
    [134, 251, 5],
    [108, 267, 5],
    [80, 267, 4],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
    ctx.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

// Flight paths stay clear of the picture, candles and reading desk. Each flight
// is periodic so the tail can sample the same curve at earlier times.
const flights = [
  // area, x, y, z, lateral span, depth, period, phase, size, palette
  ['cake', 0, 2.016, -0.96, 0.853, -0.65, 10.6, -0.18, 0.105, 0],
  ['frame', -1.97, 1.73, -0.98, 0.98, 1.45, 15.6, -0.16, 0.126, 1],
  ['desk', 2.14, 1.78, -1.08, 1.17, 1.41, 16.7, 0.42, 0.121, 2],
  ['sofa', 3.23, 1.94, 4.2, 1.31, 0.83, 17.2, -0.45, 0.11, 0],
  ['bed', -3.96, 1.86, -2.84, 1.04, 0.58, 17.6, 0.21, 0.088, 2],
].map(([area, x, y, z, span, depth, period, phase, size, palette]) => ({
  area,
  x,
  y,
  z,
  span,
  depth,
  period,
  phase,
  size,
  palette,
}))

function fly(path, time, out) {
  const { x, y, z, span, depth, period, phase } = path
  const a = (tau * time) / period + phase
  // The middle flight dips beside the balloons and crosses behind the candle tips.
  const height = path.area === 'cake' ? y - 0.272 * sin(a) ** 2 : y + 0.31 * sin(2 * a + phase)
  const u = x + span * sin(a)
  const aboveFrame = path.area === 'frame' ? 0.38 * T.MathUtils.smoothstep(u, -1.97, -1.31) : 0
  return out.set(
    u,
    height + aboveFrame + 0.047 * sin(7 * a) + 0.013 * cos(17 * a),
    z + depth * cos(2 * a + phase),
  )
}

function trails(group) {
  const count = 52
  const geometry = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(flights.length * count * 3), 3)
  positions.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', positions)
  const colors = [0xffbd45, 0xff6f9d, 0x77d9ff].map((c) => new T.Color(c))
  const specs = []
  for (const path of flights) {
    const color = colors[path.palette]
    for (let i = 0; i < count; i++) specs.push(color.r, color.g, color.b, i / count)
  }
  geometry.setAttribute('detail', new T.Float32BufferAttribute(specs, 4))
  const material = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, pixels: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec4 detail;
      uniform float time,pixels;
      varying vec3 tint;
      varying float fade, halo;
      void main() {
        float age = detail.w;
        halo = 1. - step(.001,age);
        float flicker = .5+.5*sin(392.*age+time*6.3);
        vec4 p = modelViewMatrix * vec4(position,1.);
        tint = mix(detail.rgb,vec3(1.,.97,.86),.28*flicker);
        fade = (1.-age) * mix(.36+.95*flicker,.64,halo) * smoothstep(.48,1.45,-p.z);
        float r = mix(.019 + .065*pow(flicker,4.),.53,halo);
        gl_PointSize = clamp(pixels*r/max(1.,-p.z),1.,pixels*.36);
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec3 tint;
      varying float fade, halo;
      void main() {
        vec2 p = abs(gl_PointCoord*2.-1.);
        float r = length(p);
        float flare = max(0.,1.-r);
        float star = exp(-18.*dot(p,p)) + flare*flare*exp(-min(p.x,p.y)*18.);
        gl_FragColor = vec4(tint, mix(star,flare*flare*flare,halo)*fade);
      }`,
  })
  const cloud = new T.Points(geometry, material)
  cloud.frustumCulled = false
  group.add(cloud)
  const p = new T.Vector3()
  return (time, pixels) => {
    material.uniforms.time.value = time
    material.uniforms.pixels.value = pixels
    for (let j = 0; j < flights.length; j++) {
      for (let i = 0; i < count; i++) {
        const age = i / count
        fly(flights[j], time - age * 1.63, p)
        const d = age * 0.096
        positions.setXYZ(
          j * count + i,
          p.x + d * sin(i * 57),
          p.y + d * cos(i * 73) - age * age * 0.18,
          p.z + d * sin(i * 43),
        )
      }
    }
    positions.needsUpdate = true
  }
}

export function butterflies(group) {
  const maps = [wingMap('#ffbf49', '#f47624'), wingMap('#ff8cbe', '#de5183'), wingMap('#89faff', '#5974f3')]
  const wing = new T.PlaneGeometry(1, 1.25, 10, 10).translate(0.51, 0, 0)
  const pos = wing.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.16 * pos.getX(i) ** 2 - 0.12 * pos.getY(i) ** 2)
  const body = new T.SphereGeometry(1, 10, 8)
  const swarm = flights.map((path) => {
    const pivot = new T.Group()
    group.add(pivot)
    const material = new T.MeshBasicMaterial({
      map: maps[path.palette],
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.04,
    })
    material.forceSinglePass = true
    const left = new T.Mesh(wing, material)
    const right = new T.Mesh(wing, material)
    left.scale.x = -1
    const thorax = new T.Mesh(
      body,
      new T.MeshBasicMaterial({ color: '#fff4b7', transparent: true, depthWrite: false }),
    )
    thorax.scale.set(0.042, 0.28, 0.042)
    pivot.add(left, right, thorax)
    pivot.scale.setScalar(path.size)
    return { pivot, left, right, thorax }
  })
  const updateTrails = trails(group)
  return (time, pixels, camera) => {
    swarm.forEach(({ pivot, left, right, thorax }, i) => {
      const path = flights[i]
      fly(path, time, pivot.position)
      const a = (tau * time) / path.period + path.phase
      const beat = time * (22.8 + i * 1.19) + 2 * sin(5 * a)
      const angle = 0.55 + 0.72 * sin(beat) * (0.74 + 0.26 * cos(4 * a))
      left.rotation.y = -angle
      right.rotation.y = angle
      pivot.rotation.set(-0.58 + 0.26 * sin(3 * a), 0.45 * sin(a), -0.72 * cos(a) + 0.19 * sin(7 * a), 'YXZ')
      const opacity = T.MathUtils.smoothstep(camera.position.distanceTo(pivot.position), 0.52, 1.31)
      left.material.opacity = thorax.material.opacity = opacity
    })
    updateTrails(time, pixels)
  }
}
