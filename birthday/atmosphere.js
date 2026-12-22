import * as T from 'three'
import { butterflies } from './butterflies.js'
import { fixtures } from './layout.js'
import { sin } from './geometry.js'

// One draw for both fountains. Air drag slows the paper into a fluttering
// descent. Sections across each strip bend independently as it tumbles.
function confetti(group) {
  const count = 212
  const strips = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1, 1, 8))
  strips.instanceCount = count
  const palette = [0xffc32d, 0xff5c85, 0xffe8a3, 0x70e3d1, 0xf697d6, 0xc698ff]
  const colors = [],
    seeds = []
  for (let i = 0; i < count; i++) {
    colors.push(...new T.Color(palette[i % palette.length]).toArray())
    seeds.push(Math.random(), Math.random(), Math.random(), Math.random())
  }
  strips.setAttribute('foil', new T.InstancedBufferAttribute(new Float32Array(colors), 3))
  strips.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 4))
  const age = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { age },
    side: T.DoubleSide,
    vertexShader: `
      uniform float age;
      attribute vec4 seed;
      attribute vec3 foil;
      varying vec3 tint;
      mat2 turn(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main() {
        float t = max(0.,age-.36*seed.w);
        float side = seed.x < .5 ? -1. : 1.;
        float speed = 3.23 + 1.34*seed.y;
        float spread = 1.-exp(-1.7*t);
        float roll = t*(4.+seed.z*4.) + seed.y*26.;
        vec3 p;
        p.x = side*(1.25 + spread*(fract(seed.x*2.)*3.05-2.2)) + .13*sin(roll*.85)*spread;
        p.z = -.27 + spread*(seed.z*3.4-1.72) + .13*cos(roll)*spread;
        p.y = .62 + speed*(1.-exp(-3.8*t)) - 1.18*t;
        float floorY = t>.8 && dot(p.xz,p.xz)<1.08 ? .96 : .04;
        float range = distance(cameraPosition,p);
        float scale = smoothstep(.0,.4,p.y-floorY)*smoothstep(.4,1.35,range)*smoothstep(.0,.1,t);
        float ribbon = step(.88,seed.w);
        float tilt = roll + position.y*(1.+ribbon*6.);
        vec3 q = position * vec3(.018+.014*seed.z,.046+.03*seed.x+.112*ribbon,1.);
        q.xz = turn(tilt)*q.xz;
        q.z += sin(position.y*6.)*(.003+.02*ribbon);
        q.yz = turn(roll*.73)*q.yz;
        q.xy = turn(seed.x*26.+t*2.8)*q.xy;
        tint = foil*(.54+.52*abs(sin(tilt)))+.57*pow(abs(cos(tilt+roll*.17)),10.);
        gl_Position = projectionMatrix*viewMatrix*vec4(p+q*scale,1.);
      }`,
    fragmentShader: `varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}`,
  })
  const paper = new T.Mesh(strips, material)
  paper.name = 'confetti'
  paper.frustumCulled = false
  paper.visible = false
  group.add(paper)
  return {
    launch() {
      age.value = 0
      paper.visible = true
    },
    update(dt) {
      if (!paper.visible) return
      age.value += dt
      paper.visible = age.value < 4.82
    },
  }
}

// The same translucent, view-facing ribbons give off a steady wisp from each
// cup and a short plume from each wick when the candles go out.
function vapour(group, cups, flames) {
  const geometry = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1, 1, 36))
  const sources = []
  for (const cup of cups) sources.push(cup.x, cup.y, cup.z, 0)
  for (const flame of flames) sources.push(...flame.getWorldPosition(new T.Vector3()).toArray(), 1)
  geometry.instanceCount = sources.length / 4
  geometry.setAttribute('source', new T.InstancedBufferAttribute(new Float32Array(sources), 4))
  const time = { value: 0 },
    age = { value: 4 }
  const material = new T.ShaderMaterial({
    uniforms: { time, age },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec4 source;
      uniform float time,age;
      varying vec2 coord;
      varying float strength;
      void main(){
        float h = uv.y;
        float seed = source.x*27.+source.z*16.;
        float phase = 12.*h-2.75*time+seed;
        float smoke = source.w;
        vec3 p = source.xyz;
        p.x += h*(.058*sin(phase)+.034*cos(1.5*phase+seed)+smoke*.14);
        p.z += h*.048*cos(phase);
        p.y += h*(.35+.16*smoke);
        vec4 v = viewMatrix * vec4(p,1.);
        v.x += position.x*(.046+.146*h);
        coord = uv;
        float pulse = smoothstep(h, h+.26, age)*(1.-smoothstep(.45+h,.91+1.94*h,age));
        strength = mix(.23,.56*pulse,smoke)*smoothstep(.24,.65,-v.z);
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `
      varying vec2 coord;
      varying float strength;
      void main(){
        float q = (coord.x-.5)*2.;
        float density = exp(-5.*q*q)*smoothstep(0.,.09,coord.y)*pow(1.-coord.y,1.42);
        gl_FragColor = vec4(.9,.87,.84,density*strength);
      }`,
  })
  const wisps = new T.Mesh(geometry, material)
  wisps.name = 'vapour'
  wisps.frustumCulled = false
  group.add(wisps)
  let burning = true
  return (t, dt, lit) => {
    if (!lit && burning) age.value = 0
    burning = lit
    time.value = t
    age.value = lit ? 4 : Math.min(4, age.value + dt)
  }
}

function embers(group) {
  const [x, z] = fixtures.fireplace
  const seeds = []
  for (let i = 0; i < 54; i++) seeds.push(Math.random(), Math.random(), Math.random())
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const time = { value: 0 },
    heat = { value: 1 },
    pixels = { value: 1 }
  const material = new T.ShaderMaterial({
    uniforms: { time, heat, pixels },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float time, heat, pixels;
      varying float spark;
      void main(){
        float t=fract(time*(.56+.65*position.x)+position.z);
        vec3 p=vec3((position.x-.5)*1.23,.0,-.3*position.y);
        p.y = t*(.45+.34*position.y);
        p.x += t*.082*sin(t*6.+position.z*19.);
        vec4 v=modelViewMatrix*vec4(p,1.);
        spark=heat*(1.-t*t)*smoothstep(.0,.24,t);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(pixels*.034/max(.5,-v.z),2.,26.);
      }`,
    fragmentShader: `
      varying float spark;
      void main(){
        vec2 p=(gl_PointCoord-.5)*vec2(2.,1.);
        gl_FragColor=vec4(1.,.38,.07,1.65*spark*exp(-18.*dot(p,p)));
      }`,
  })
  const sparks = new T.Points(geometry, material)
  sparks.name = 'embers'
  sparks.position.set(x, 0.454, z - 0.15)
  sparks.frustumCulled = false
  group.add(sparks)
  return (t, amount, scale) => {
    sparks.visible = amount > 0.02
    time.value = t
    heat.value = amount
    pixels.value = scale
  }
}

function notes(group, targets) {
  const keys = new Map()
  for (const target of targets)
    if (target.name.startsWith('key-')) keys.set(Number(target.name.slice(4)), target.position)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  c.fillStyle = '#fff7c5'
  c.shadowColor = '#ff8d39'
  c.shadowBlur = 10
  c.fill(
    new Path2D('M64 14 C72 35 112 39 91 80 Q94 56 70 52 V93 C70 116 18 124 21 100 C23 88 44 80 59 85 V14Z'),
  )
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const pool = Array.from({ length: 10 }, () => {
    const sprite = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false }))
    sprite.visible = false
    group.add(sprite)
    return { sprite, base: new T.Vector3(), age: 2 }
  })
  let next = 0
  return {
    play(pitch) {
      const key = keys.get(pitch)
      if (!key) return
      const note = pool[next]
      next = (next + 1) % pool.length
      note.base.copy(key)
      note.age = 0
    },
    update(dt) {
      for (const note of pool) {
        const { sprite, base } = note
        const t = (note.age += dt)
        sprite.visible = t < 1.52
        if (!sprite.visible) continue
        sprite.position.set(
          base.x - 0.09,
          base.y + 0.058 + 0.45 * t,
          base.z + 0.108 * t * sin(base.z * 9 + t * 4),
        )
        sprite.scale.setScalar(0.128 + 0.044 * sin(t * 2))
        sprite.material.opacity = Math.min(1, 5 * t, (1.52 - t) * 1.3)
        sprite.material.rotation = 0.28 * sin(t * 5 + base.z)
      }
    },
  }
}

export function createAtmosphere(scene, room, flames) {
  const group = new T.Group()
  group.name = 'atmosphere'
  scene.add(group)
  const flutter = butterflies(group)
  const paper = confetti(group)
  const steam = vapour(group, room.cups, flames)
  const fire = embers(group)
  const piano = notes(group, room.targets)
  let beat = 0
  return {
    playNote(pitch) {
      beat = 1
      piano.play(pitch)
    },
    celebrate: paper.launch,
    update(time, dt, still, camera, pixels, lit, heat) {
      group.visible = !still
      beat = still ? 0 : beat * Math.exp(-dt * 5)
      room.updateLights(time, beat, still)
      // Finish transient effects immediately when motion is disabled.
      const step = still ? 5 : dt
      paper.update(step)
      steam(time, step, lit)
      piano.update(step)
      if (still) return
      flutter(time, pixels, camera)
      fire(time, heat, pixels)
    },
  }
}
