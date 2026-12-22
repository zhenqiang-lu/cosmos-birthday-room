import { contactPass } from './shadows.js'
import * as T from 'three'
import { candles, makeCake } from './cake.js'
import { makeRoom } from './room.js'
import { start } from './layout.js'
import { walk } from './walk.js'
import { createAtmosphere } from './atmosphere.js'
import { batch, cos, polar, pow, sin, studio, surface, tube } from './geometry.js'

function balloon(material, color) {
  const { add, finish } = batch(material)
  const rubber = surface(64, 42, (a, t) => {
    const v = -cos(Math.PI * t)
    return [...polar(a, sin(t * Math.PI) * (1 + 0.16 * v), 1.27 * v), 1, 0.93 + 0.13 * v, 0.98 + 0.03 * v]
  })
  add(rubber, color, undefined, 1, undefined, 1.05)
  add(new T.ConeGeometry(0.1, 0.15, 24), color, [0, -1.32, 0])
  add(new T.TorusGeometry(0.054, 0.026, 8, 24), '#ffcb64', [0, -1.265, 0], 1, [Math.PI / 2, 0, 0])
  const cord = []
  for (let i = 0; i < 80; i++) {
    const u = i / 79
    cord.push([0.21 * sin(11 * u) + 0.42 * u, -1.34 - u * 3.24 - 0.15 * sin(13 * u), 0.15 * sin(9 * u)])
  }
  add(tube(cord, 0.012, 96), '#ffe2ad')
  return finish()
}

function candleFlames(cake) {
  const gradient = document.createElement('canvas')
  gradient.width = gradient.height = 128
  const pen = gradient.getContext('2d')
  const glow = pen.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [stop, alpha] of [
    [0, 1],
    [0.14, 0.72],
    [0.32, 0.3],
    [0.65, 0.08],
    [1, 0],
  ]) {
    glow.addColorStop(stop, 'rgba(255,142,18,' + alpha + ')')
  }
  pen.fillStyle = glow
  pen.fillRect(0, 0, 128, 128)
  const aura = new T.SpriteMaterial({
    map: new T.CanvasTexture(gradient),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const flame = surface(24, 24, (a, t) => {
    const r = 0.122 * sin(Math.PI * pow(t, 0.64)) * (1 - t * 0.67)
    return polar(a, r, 0.35 * t)
  })
  const fire = new T.ShaderMaterial({
    vertexShader: `
      varying vec3 n;
      varying float height;
      void main(){
        n=normalMatrix*normal;
        height=position.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      varying float height;
      void main(){
        float core = smoothstep(.01,.8,normalize(n).z) * (1.-smoothstep(.14,.34,height));
        gl_FragColor=sRGBTransferEOTF(vec4(1.,.62+.38*core,.07+.79*core,1.));
      }`,
  })
  return candles.map(([x, z, h]) => {
    const pivot = new T.Group()
    pivot.position.set(x, 1.01 + h, z)
    const mesh = new T.Mesh(flame, fire)
    const halo = new T.Sprite(aura)
    halo.position.y = 0.13
    halo.scale.setScalar(1.45)
    pivot.add(mesh, halo)
    cake.add(pivot)
    return pivot
  })
}

// A sparse layer of warm motes around the table, rendered in one draw call.
function sparkles(scene) {
  const points = []
  for (let i = 0; i < 156; i++)
    points.push(2.74 * sin(i * 17.38), 1.94 + 1.062 * sin(i * 125.2), -1.1 + 1.63 * cos(i * 71.64))
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const material = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, size: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float time,size;
      varying float fade;
      void main(){
        float seed=position.x*16.+position.z*6.;
        vec3 p=position+.052*vec3(cos(seed+time*.4),sin(time*.6+seed),0.);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        fade=pow(.5+.5*cos(seed+time*1.73),3.)*smoothstep(.6,1.8,-v.z);
        gl_PointSize=clamp(size*(.9+fade)/max(1.,-v.z),1.,30.);
      }`,
    fragmentShader: `
      varying float fade;
      void main(){
        vec2 d=abs(gl_PointCoord-.5)*2.;
        float a=max(0.,1.-length(d));
        float sparkle=pow(a,4.)+pow(a,1.4)*exp(-min(d.x,d.y)*13.)*.78;
        gl_FragColor=vec4(1.,.69,.28,sparkle*fade);
      }`,
  })
  scene.add(new T.Points(geometry, material))
  return material.uniforms
}

export function createScene(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false })
  const scene = new T.Scene()
  scene.background = new T.Color('#4a4483')
  const camera = new T.PerspectiveCamera(60, 1, 0.035, 32)
  const shadows = contactPass(renderer, camera)
  const room = makeRoom(scene)
  const dust = sparkles(scene)
  const material = studio()
  const cake = makeCake(material)
  const flames = candleFlames(cake)
  cake.position.y = 1.38
  cake.scale.setScalar(0.212)
  scene.add(cake)
  const atmosphere = createAtmosphere(scene, room, flames)
  const floating = [
    [-1.22, 1.97, -0.78, 0.262, -0.15, '#ff8197'],
    [-0.953, 1.947, -0.59, 0.213, 0.18, '#ffbc55'],
    [-1.095, 2.263, -1.1, 0.197, 0.08, '#ffce98'],
    [1.17, 1.982, -0.63, 0.255, 0.15, '#f46b86'],
    [0.932, 1.745, -0.76, 0.197, -0.18, '#cb95f8'],
    [1.061, 2.24, -1.13, 0.216, -0.1, '#ffbf4a'],
  ].map(([x, y, z, r, angle, color], i) => {
    const group = balloon(material, color)
    scene.add(group)
    return { group, x, y, z, r, angle, i, pop: -10 }
  })
  const target = { ...start }
  let pressedKey,
    releaseAt = 0
  let width,
    height,
    elapsed = 0,
    burning = 1,
    bright = 1,
    light = true,
    burningLogs = true,
    intensity = 1,
    bob = 0,
    zoom = 1
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 2, Math.sqrt((width < 800 ? 1400000 : 2600000) / (width * height))),
    )
    renderer.setSize(width, height, false)
    shadows.resize()
    dust.size.value = canvas.height * 0.014
    camera.aspect = width / height
    camera.fov = Math.min(
      86,
      60 + Math.max(0, 1 - camera.aspect) * 34 + Math.max(0, 0.46 - camera.aspect) * 65,
    )
    camera.updateProjectionMatrix()
  }
  function draw(time, dt, lit, still, side, forward) {
    if (!elapsed || Math.floor(time) !== Math.floor(elapsed)) room.updateClock()
    elapsed = time
    walk(target, side, forward, dt)
    bob = T.MathUtils.damp(bob, !still && (side || forward) ? 1 : 0, 12, dt)
    camera.position.set(target.x, 1.63 + bob * 0.016 * sin(10 * time), target.z)
    camera.rotation.set(target.pitch, target.yaw, 0, 'YXZ')
    zoom = T.MathUtils.damp(zoom, target.zoom, 13, dt)
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    burning = T.MathUtils.damp(burning, Number(lit), 9, dt)
    bright = T.MathUtils.damp(bright, Number(light), 6, dt)
    const t = still ? 0 : time
    intensity = T.MathUtils.damp(intensity, Number(burningLogs), 6, dt)
    room.uniforms.hearth.value = intensity * (1 + 0.07 * sin(6 * t) + 0.04 * cos(13 * t))
    room.updateFire(t, intensity)
    room.updatePresents(t, dt, still)
    room.bear.update(dt, still)
    const pixels = canvas.height * camera.projectionMatrix.elements[5] * 0.5
    room.snow.update(dt, still, pixels)
    atmosphere.update(t, dt, still, camera, pixels, lit, intensity)
    dust.time.value = t
    material.uniforms.candlelight.value = burning
    room.uniforms.candles.value = burning * (1 + 0.035 * sin(13 * t))
    room.uniforms.light.value = bright
    room.updateChandelier(bright)
    flames.forEach((pivot, i) => {
      pivot.visible = burning > 0.02
      pivot.scale.set(burning, burning * (1 + 0.07 * sin(10 * t + i * 7) + 0.05 * sin(17 * t + i)), burning)
      pivot.rotation.z = 0.08 * sin(8 * t + i) + 0.06 * sin(11 * t) - 0.9 * (1 - burning)
    })
    for (const { x, y, z, r, angle, group, i, pop } of floating) {
      const scale = r * T.MathUtils.smoothstep(time - pop, 3.6, 4.12)
      group.visible = scale > 0.001
      group.scale.setScalar(Math.max(0.001, scale))
      group.rotation.z = angle + 0.035 * sin(0.67 * t + 3 * i)
      // Balloons float out of the way when walking between table and window.
      const lift = 0.47 * (1 - T.MathUtils.smoothstep(Math.hypot(x - target.x, z - target.z), 0.21, 0.82))
      group.position.set(x + 0.015 * sin(t * 0.83 + i), y + lift + 0.03 * sin(t * 1.08 + 2 * i), z)
    }
    if (pressedKey && time >= releaseAt) {
      pressedKey.material.visible = false
      pressedKey = null
    }
    shadows.render(scene)
  }
  const ray = new T.Raycaster()
  function pick(x, y) {
    ray.setFromCamera({ x: (x / width) * 2 - 1, y: 1 - (y / height) * 2 }, camera)
    const balloons = floating.filter((v) => v.group.visible).map((v) => v.group)
    const hits = ray.intersectObjects([cake, ...balloons, ...room.targets], true)
    const object = hits.find((h) => !h.object.isSprite)?.object
    if (!object) return null
    const balloon = floating.find((v) => v.group === object.parent)
    const name = object.name || (balloon ? 'pop' : 'cake')
    return { name, balloon, object, present: object.userData.present }
  }
  function hit(x, y) {
    const item = pick(x, y)
    if (!item) return null
    if (item.name.startsWith('key-')) {
      if (pressedKey) pressedKey.material.visible = false
      pressedKey = item.object
      releaseAt = elapsed + 0.22
      Object.assign(pressedKey.material, {
        visible: true,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      })
      pressedKey.material.color.set('#ffb942')
    }
    if (item.balloon) item.balloon.pop = elapsed
    if (item.name === 'bear') room.bear.greet()
    return item
  }
  function dispose() {
    const resources = new Set([room.uniforms.grain.value, room.uniforms.occlusion.value])
    scene.traverse((obj) => {
      if (obj.isInstancedMesh) resources.add(obj)
      if (obj.geometry) resources.add(obj.geometry)
      if (obj.material) resources.add(obj.material)
      if (obj.material?.map) resources.add(obj.material.map)
    })
    resources.forEach((item) => item.dispose())
    shadows.dispose()
    renderer.dispose()
  }
  return {
    resize,
    draw,
    target,
    pick,
    hit,
    playNote: atmosphere.playNote,
    celebrate: atmosphere.celebrate,
    snow: room.snow,
    dispose,
    fireplace() {
      burningLogs = !burningLogs
      return burningLogs
    },
    lights() {
      light = !light
      return light
    },
  }
}
