import test from 'node:test'
import assert from 'node:assert/strict'
import { walk } from '../birthday/walk.js'
import { makeCake } from '../birthday/cake.js'
import { studio } from '../birthday/geometry.js'

test('第一人称按视线行走，桌子、家具和墙面阻挡移动', () => {
  const view = { x: 0, z: 2.02, yaw: 0 }
  const move = (side, forward) => {
    for (let i = 0; i < 180; i++) walk(view, side, forward, 1 / 60)
  }
  move(0, 1)
  assert.ok(view.z > 1.18 && view.z < 1.22)
  view.yaw = Math.PI / 2
  move(0, 1)
  assert.ok(view.x < -3.5 && view.x > -3.8)
  move(1, 0)
  assert.ok(view.z > 0.81 && view.z < 0.85)
  move(-1, 0)
  assert.ok(view.z > 1.4 && view.z < 1.5)
})

test('能从桌侧绕到窗前，斜向行走不会加速', () => {
  const view = { x: 0, z: 2.02, yaw: 0 }
  walk(view, 1, 1, 0.05)
  assert.ok(Math.abs(Math.hypot(view.x, view.z - 2.02) - 0.083) < 1e-6)
  view.x = 1.39
  for (let i = 0; i < 180; i++) walk(view, 0, 1, 1 / 60)
  assert.ok(view.z < -1.2)
  for (let i = 0; i < 48; i++) walk(view, -1, 0, 1 / 60)
  for (let i = 0; i < 60; i++) walk(view, 0, 1, 1 / 60)
  assert.ok(view.z < -2.4 && view.z > -2.7)
})

test('蛋糕几何体的坐标和法线均有效', () => {
  const cake = makeCake(studio())
  for (const child of cake.children) {
    assert.ok(child.count > 0)
    for (const k of ['position', 'normal'])
      assert.ok(child.geometry.attributes[k].array.every(Number.isFinite))
  }
})
