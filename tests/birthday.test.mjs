import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture, TextureLoader, PerspectiveCamera, Raycaster, Object3D } from 'three'
import { createAtmosphere } from '../birthday/atmosphere.js'
import { musicBox } from '../birthday/music.js'
import { fixtures, start, stops, walls } from '../birthday/layout.js'
import { makeRoom } from '../birthday/room.js'
import { walkable, walk } from '../birthday/walk.js'
import { makeCake } from '../birthday/cake.js'
import { studio } from '../birthday/geometry.js'

test('第一人称按视线行走，桌子、家具和墙面阻挡移动', () => {
  const view = { ...start }
  const move = (side, forward) => {
    for (let i = 0; i < 500; i++) walk(view, side, forward, 1 / 60)
  }
  move(0, 1)
  assert.ok(view.z > 1.18 && view.z < 1.22)
  view.yaw = Math.PI / 2
  move(0, 1)
  assert.ok(view.x < walls.left + 0.21 && view.x > walls.left + 0.17)
  move(1, 0)
  assert.ok(view.z > -3.86 && view.z < -3.81)
  move(-1, 0)
  assert.ok(view.z > 1.29 && view.z < 1.34)
})

test('能从桌侧绕到窗前，斜向行走不会加速', () => {
  const view = { ...start }
  walk(view, 1, 1, 0.05)
  assert.ok(Math.abs(Math.hypot(view.x, view.z - start.z) - 0.083) < 1e-6)
  view.x = 1.39
  for (let i = 0; i < 180; i++) walk(view, 0, 1, 1 / 60)
  assert.ok(view.z < -1.2)
  for (let i = 0; i < 48; i++) walk(view, -1, 0, 1 / 60)
  for (let i = 0; i < 120; i++) walk(view, 0, 1, 1 / 60)
  assert.ok(view.z < -3.69 && view.z > -3.73)
})

test('蛋糕几何体的坐标和法线均有效', () => {
  const cake = makeCake(studio())
  for (const child of cake.children) {
    assert.ok(child.count > 0)
    for (const k of ['position', 'normal'])
      assert.ok(child.geometry.attributes[k].array.every(Number.isFinite))
  }
})

test('卧室可完整建模，钢琴的 88 个音及各处互动都可定位', async (t) => {
  // Only image and font drawing need a browser. Build the real meshes and interaction volumes.
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  const gradient = () => ({ addColorStop() {} })
  const context = {
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    fillRect() {},
    clearRect() {},
    fillText() {},
    beginPath() {},
    save() {},
    restore() {},
    moveTo() {},
    quadraticCurveTo() {},
    clip() {},
    arc() {},
    ellipse() {},
    stroke() {},
    fill() {},
  }
  globalThis.document = {
    createElement: () => ({ getContext: () => context }),
    fonts: { load: () => Promise.resolve() },
  }
  t.after(() => {
    delete globalThis.document
  })
  const scene = new Scene()
  const room = makeRoom(scene)
  room.updateClock()
  room.updateFire(1, 1)
  room.updateChandelier(1)
  const names = new Set(room.targets.map((target) => target.name))
  for (const name of ['gift', 'lamp', 'bed', 'book', 'music', 'hearth', 'photo', 'bear', 'window'])
    assert.ok(names.has(name), name)
  for (let pitch = 21; pitch <= 108; pitch++) assert.ok(names.has('key-' + pitch))
  for (const target of room.targets) {
    const { x, y, z } = target.position
    assert.ok(x > walls.left && x < walls.right && z > walls.back && z < walls.front, target.name)
    assert.ok(y > 0 && y < walls.height, target.name)
  }
  await t.test('相框、床边小熊和窗外在各自导览视角中心可点', () => {
    const camera = new PerspectiveCamera()
    const ray = new Raycaster()
    scene.updateMatrixWorld(true)
    for (const [label, object] of [
      ['生日相框', 'photo'],
      ['床边', 'bear'],
      ['窗边', 'window'],
    ]) {
      const stop = stops.find((point) => point.name === label)
      camera.position.set(stop.x, 1.63, stop.z)
      camera.rotation.set(stop.pitch, stop.yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      ray.setFromCamera({ x: 0, y: 0 }, camera)
      const hit = ray.intersectObjects(room.targets)[0]
      assert.equal(hit?.object.name, object)
    }
  })
  await t.test('两只礼盒可以分别开合，雪景独立切换', () => {
    const gifts = room.targets.filter((item) => item.name === 'gift')
    assert.equal(gifts.length, 2)
    const [first, second] = gifts.map((item) => item.userData.present)
    const heart = first.toggle()
    room.updatePresents(0.5, 0.5, false)
    assert.equal(first.open, true)
    assert.equal(second.open, false)
    assert.notEqual(second.toggle(), heart)
    room.updatePresents(0, 0, true)
    assert.equal(first.toggle(), null)
    assert.equal(second.open, true)
    assert.equal(room.snow.toggle(), true)
    room.snow.update(1 / 60, true, 900)
    assert.equal(room.snow.toggle(), false)
    assert.equal(second.open, true)
    room.bear.greet()
    room.bear.update(0.2, false)
    room.bear.update(2, false)
  })
  await t.test('环境动效随蜡烛、琴键和炉火变化，关闭后不会重播', (t) => {
    globalThis.Path2D = class {}
    t.after(() => {
      delete globalThis.Path2D
    })
    const effects = createAtmosphere(scene, room, [new Object3D()])
    const group = scene.getObjectByName('atmosphere')
    const paper = group.getObjectByName('confetti')
    const embers = group.getObjectByName('embers')
    const smokeAge = group.getObjectByName('vapour').material.uniforms.age
    const camera = new PerspectiveCamera()
    const advance = (time, still, lit, heat) => effects.update(time, 0.05, still, camera, 750, lit, heat)
    advance(0, false, true, 1)
    assert.equal(paper.visible, false)
    assert.ok(embers.visible)
    assert.equal(room.cups.length, 4)
    effects.celebrate()
    effects.playNote(60)
    advance(0.05, false, false, 0)
    assert.ok(paper.visible)
    assert.ok(smokeAge.value < 0.1)
    assert.equal(embers.visible, false)
    const note = group.children.find((o) => o.isSprite && o.visible)
    assert.ok(note)
    const y = note.position.y
    advance(0.1, false, false, 0)
    assert.ok(note.position.y > y)
    advance(0.15, true, false, 0)
    assert.equal(group.visible, false)
    advance(0.2, false, false, 1)
    assert.ok(group.visible)
    assert.ok(!paper.visible && !note.visible && smokeAge.value > 3)
  })
})

test('灯串和音符跟随音频时钟，暂停或切回页面时不会补播过期音符', (t) => {
  const clock = {
    currentTime: 0,
    createOscillator: () => ({ frequency: {}, connect: (node) => node, start() {}, stop() {} }),
    createGain: () => ({ gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }),
    resume() {},
    suspend() {},
    close() {},
  }
  globalThis.AudioContext = function () {
    return clock
  }
  const music = musicBox()
  t.after(() => {
    music.dispose()
    delete globalThis.AudioContext
  })
  assert.equal(music.currentNote(), undefined)
  music.toggle()
  assert.equal(music.currentNote(), 72)
  assert.equal(music.currentNote(), undefined)
  clock.currentTime = 0.37
  assert.equal(music.currentNote(), 72)
  music.toggle()
  clock.currentTime = 0.49
  assert.equal(music.currentNote(), undefined)
  music.toggle()
  assert.equal(music.currentNote(), 74)
  clock.currentTime = 3
  assert.equal(music.currentNote(), undefined)
})

// Flood the walkable floor in 10 cm steps; a shortcut must also be reachable on foot.
test('各导览点与生日桌相通，不能走进家具内部', () => {
  for (const [id, [x, z]] of Object.entries(fixtures)) assert.ok(!walkable(x, z), id)
  assert.ok(walkable(start.x, start.z))
  const queue = [[Math.round(start.x * 10), Math.round(start.z * 10)]]
  const visited = new Set()
  for (const [x, z] of queue) {
    for (const [u, v] of [
      [x + 1, z],
      [x - 1, z],
      [x, z + 1],
      [x, z - 1],
    ]) {
      const key = u + ',' + v
      if (!visited.has(key) && walkable(u / 10, v / 10)) {
        visited.add(key)
        queue.push([u, v])
      }
    }
  }
  for (const { name, x, z } of stops) {
    assert.ok(walkable(x, z), name)
    assert.ok(visited.has(Math.round(x * 10) + ',' + Math.round(z * 10)), name)
  }
})
