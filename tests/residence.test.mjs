import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import {
  width,
  depth,
  height,
  eye,
  rooms,
  walkable,
  walk,
  look,
  locationAt,
  glazing,
  walls,
} from '../residence/plan.js'
import { Box3, Euler, Vector3 } from 'three'
import { model } from '../residence/model.js'

test('240 ㎡外轮廓连续，站点保持平视且位于对应房间', () => {
  assert.equal(width * depth, 240)
  assert.equal(height, 3.1)
  assert.equal(eye, 1.53)
  assert.equal(rooms.length, 14)
  assert.equal(new Set(rooms.map((r) => r.name)).size, rooms.length)
  for (const room of rooms) {
    assert.ok(walkable(room.x, room.z), room.name)
    assert.equal(locationAt(room), room.name)
    assert.equal(room.pitch, 0)
  }
  for (const axis of ['x', 'z']) {
    const segments = [...walls.filter((v) => v.exterior), ...glazing].filter((v) => v.axis === axis)
    for (const offset of new Set(segments.map((v) => v.offset))) {
      const line = segments.filter((v) => v.offset === offset).sort((a, b) => a.from - b.from)
      for (let i = 1; i < line.length; i++) assert.equal(line[i - 1].to, line[i].from)
    }
  }
})

test('沿 10 cm 网格从玄关可连续步行至全部房间', () => {
  const entry = rooms.find((r) => r.name === '玄关')
  const cell = ({ x, z }) => Math.round(x * 10) + Math.round(z * 10) * 256
  const queue = new Set([cell(entry)])
  for (const code of queue) {
    for (const step of [1, -1, 256, -256]) {
      const next = code + step
      if (!queue.has(next) && walkable((next % 256) / 10, Math.floor(next / 256) / 10)) queue.add(next)
    }
  }
  for (const r of rooms) assert.ok(queue.has(cell(r)), r.name)
})

test('行走不能穿过媒体墙、封闭门窗、沙发或岛台，斜向不加速', () => {
  for (const [x, z] of [
    [3, 6.02],
    [4, 10],
    [12.96, 9.08],
    [19.9, 3.9],
    [1, 11.93],
  ])
    assert.equal(walkable(x, z), false)
  const p = { x: 3.5, z: 7.3, yaw: 0 }
  for (let i = 0; i < 50; i++) walk(p, 0, 1, 3)
  assert.ok(p.z >= 6.8 && p.z < 7)
  const v = { x: 8, z: 6.3, yaw: 0 }
  walk(v, 1, 1, 0.04)
  assert.ok(Math.abs(Math.hypot(v.x - 8, v.z - 6.3) - 1.72 * 0.04) < 1e-8)
})

test('模型几何数据有效，预计算照明和所有顶点一一对应', async () => {
  const { batches, emitters } = model()
  const bytes = await readFile('github-pages/residence/lighting.bin')
  let count = 0
  for (const { geometry: g, material: name } of batches) {
    const { position, normal, uv } = g.attributes
    for (const attr of [position, normal, uv]) {
      assert.equal(attr.count, position.count, name)
      assert.ok(attr.array.every(Number.isFinite), name)
    }
    assert.ok(
      g.index.array.every((i) => i < position.count),
      name,
    )
    count += position.count
  }
  assert.equal(bytes.length, 3 * count)
  assert.ok(bytes.some((value) => value > 100))
  assert.ok(emitters.length > 0)
})

test('主卧床头的照片保持原图纵横比、完整画幅和正向朝向', () => {
  const frames = model().batches.filter((batch) => batch.material === 'portrait')
  assert.equal(frames.length, 1)
  const { position, uv } = frames[0].geometry.attributes
  const bounds = new Box3().setFromBufferAttribute(position)
  const { min, max } = bounds
  assert.equal(locationAt({ x: min.x, z: min.z }), '主卧')
  assert.ok(min.y > eye && max.y < height)
  assert.ok(Math.abs((max.z - min.z) / (max.y - min.y) - 1080 / 1441) < 1e-6)
  for (let i = 0; i < position.count; i++) {
    assert.ok(Math.abs(uv.getX(i) - (max.z - position.getZ(i)) / (max.z - min.z)) < 1e-6)
    assert.ok(Math.abs(uv.getY(i) - (position.getY(i) - min.y) / (max.y - min.y)) < 1e-6)
  }
})

test('拖动方向与镜头转向一致，俯仰保持在视角范围内', () => {
  for (const [dx, dy] of [
    [-80, 0],
    [80, 0],
    [0, -80],
    [0, 80],
  ]) {
    const view = { yaw: 0, pitch: 0, zoom: 1 }
    look(view, dx, dy, 800)
    const facing = new Vector3(0, 0, -1).applyEuler(new Euler(view.pitch, view.yaw, 0, 'YXZ'))
    assert.ok(dx ? facing.x * dx > 0 : facing.y * dy < 0)
    look(view, -dx, -dy, 800)
    assert.equal(view.yaw, 0)
    assert.equal(view.pitch, 0)
  }
  const view = { yaw: 0, pitch: 0, zoom: 1 }
  look(view, 0, -5000, 800)
  assert.equal(view.pitch, 1.37)
  look(view, 0, 5000, 800)
  assert.equal(view.pitch, -1.37)
})

test('藏酒室和储物间从玄关分别进入，酒架、吧台和隔墙不可穿过', () => {
  for (const name of ['藏酒室', '储物间']) {
    const room = rooms.find((r) => r.name === name)
    const view = { x: room.x, z: 3.83, yaw: 0 }
    assert.equal(locationAt(view), '玄关')
    for (let i = 0; i < 26; i++) walk(view, 0, 1, 0.05)
    assert.equal(locationAt(view), name)
    assert.ok(view.z < 1.7)
  }
  for (const x of [16.62, 18.19, 18.43, 19.62]) assert.equal(walkable(x, 1.7), false)
  assert.equal(walkable(17.39, 0.6), false)
})
