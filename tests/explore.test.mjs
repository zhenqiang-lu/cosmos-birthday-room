import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPlace } from '../github-pages/js/places.js'
import { spawn, walk, clear, approach, view, project, sight } from '../github-pages/js/explore.js'

test('所有场景的出生点可行走，交互物可抵达且不穿越家具', () => {
  for (const name of [
    'lounge',
    'bathroom',
    'shop',
    'street',
    'station',
    'platform',
    'room',
    'night',
    'flat',
    'flatNight',
    'office',
    'pantry',
    'restroom',
    'lobby',
    'late',
    'metro',
    'sunset',
    'taxi',
  ]) {
    const world = buildPlace(name),
      cam = spawn(world)
    assert.ok(clear(world, cam.x, cam.z), name)
    assert.ok(world.vertices.length > 0 && world.vertices.length % 21 === 0)
    assert.ok(world.vertices.every(Number.isFinite))
    for (const [id, point] of Object.entries(world.points)) {
      const path = approach(world, cam, point)
      assert.ok(path, name + ' ' + id)
      const end = path.at(-1) || cam
      assert.ok(sight(world, end, point))
      assert.ok(Math.hypot(end.x - point[0], end.z - point[2]) < 1.85)
      for (const p of path) assert.ok(clear(world, p.x, p.z))
    }
  }
})
test('摇杆移动相对视线，斜向不加速，碰撞后可沿墙移动', () => {
  const world = buildPlace('room'),
    cam = spawn(world)
  walk(world, cam, 1, 1, 0.2)
  assert.ok(Math.abs(Math.hypot(cam.x, cam.z - 4.15) - 0.45) < 0.0001)
  cam.yaw = Math.PI / 2
  const z = cam.z
  walk(world, cam, 0, 1, 2)
  assert.ok(Math.abs(cam.z - z) < 0.001)
  assert.ok(cam.x > 2.9 && cam.x < 3)
  walk(world, cam, 1, 1, 0.1)
  assert.ok(cam.z > z)
  assert.ok(clear(world, cam.x, cam.z))
  const second = spawn(world)
  walk(world, second, 0, 1, 5)
  assert.ok(second.z > 1.65 && second.z < 1.75)
})
test('转身后物件投影消失，转回后与中心位置一致', () => {
  const world = buildPlace('room'),
    cam = spawn(world)
  cam.pitch = 0
  const point = [cam.x, cam.height, cam.z - 2]
  const projectPoint = () => project(view(cam, 844, 390), point, 844, 390)
  assert.deepEqual(projectPoint(), { x: 422, y: 195, distance: 2, depth: 2 })
  cam.yaw = Math.PI
  assert.equal(projectPoint(), null)
})
