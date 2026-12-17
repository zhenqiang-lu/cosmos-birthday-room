import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import vm from 'node:vm'

// Exercise the platform adapter with touch input in a DOM-free context.
test('微信模拟触控可完成彩蛋、起名、通勤、冲咖啡，两个摇杆可独立操作', async () => {
  const { outputFiles } = await build({
    entryPoints: ['minigame/entry.js'],
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2019',
  })
  const noop = () => {}
  const labels = []
  let eye, view
  const files = new Set()
  const context = new Proxy(
    {
      uniformMatrix3fv: (_, __, m) => {
        view = Array.from(m)
      },
      uniform3fv: (_, v) => {
        eye = Array.from(v)
      },
      getShaderParameter: () => true,
      getProgramParameter: () => true,
      fillText: (t) => labels.push(t),
      createLinearGradient: () => ({ addColorStop: noop }),
      measureText: (t) => ({ width: t.length * 16 }),
      drawImage: (img) => files.add(img.path),
    },
    { get: (obj, key) => obj[key] ?? noop },
  )
  let start, end, save, move, cancel
  const wx = {
    createCanvas: () => ({ getContext: () => context }),
    getWindowInfo: () => ({ windowWidth: 844, windowHeight: 390, pixelRatio: 2 }),
    getMenuButtonBoundingClientRect: () => ({ left: 728 }),
    createImage: () => ({
      set src(path) {
        this.path = path
        readFileSync('github-pages/' + path)
        this.onload()
      },
    }),
    createInnerAudioContext: () => ({ play: noop, pause: noop, stop: noop, volume: 1 }),
    setStorageSync: (k, v) => {
      save = JSON.parse(v)
    },
    getStorageSync: noop,
    showModal: (options) => options.success({ confirm: true, content: '小路' }),
    onTouchStart: (fn) => {
      start = fn
    },
    onTouchEnd: (fn) => {
      end = fn
    },
    onTouchMove: (fn) => {
      move = fn
    },
    onTouchCancel: (fn) => {
      cancel = fn
    },
    onWindowResize: noop,
    onShow: noop,
    onHide: noop,
  }
  let frame,
    now = 0
  vm.runInNewContext(outputFiles[0].text, {
    wx,
    requestAnimationFrame: (fn) => {
      frame = fn
    },
    Date: { now: () => now },
  })
  const advance = () => {
    now += 16
    frame()
  }
  const click = (clientX, clientY) => {
    labels.length = 0
    const e = { changedTouches: [{ clientX, clientY }] }
    start(e)
    end(e)
  }
  click(477, 94)
  for (let n = 0; n < 125; n++) advance()
  assert.ok(labels.includes('打赏开发者'))
  click(422, 315)
  assert.ok(files.has('assets/support.jpg'))
  click(20, 20)
  click(422, 275)
  assert.ok(files.has('assets/friend.jpg'))
  click(20, 20)
  click(20, 20)
  click(635, 319)
  assert.equal(save.name, '小路')
  assert.equal(save.phase, 'salary')
  assert.equal(save.cash, 1530)
  // Use the main action to walk up to each door, then let the animation finish.
  const visit = (label, x = 635, y = 319) => {
    click(x, y)
    for (let n = 0; n < 370 && !labels.includes(label); n++) advance()
    assert.ok(labels.includes(label), label)
  }
  visit('公共客厅', 422, 275)
  visit('委婉提醒')
  visit('卫生间', 422, 257)
  visit('公用卫生间')
  visit('回客厅')
  assert.equal(save.phase, 'leave')
  visit('公共客厅')
  visit('春和路')
  visit('春和路站 · 站厅')
  visit('2 号线 · 站台')
  visit('早高峰地铁')
  visit('公司工位')
  assert.equal(save.phase, 'desk')
  assert.equal(save.cash, 1530)

  visit('公司茶水间', 109, 67)
  visit('冲黑咖啡')
  click(422, 174)
  assert.ok(save.used.includes('brew'))
  visit('公司工位')
  // A second pointer controls the camera independently of the movement pad.
  const left = { identifier: 4, clientX: 72, clientY: 319 }
  const right = { identifier: 9, clientX: 772, clientY: 319 }
  const initial = eye,
    original = view
  start({ changedTouches: [left, right] })
  move({
    changedTouches: [
      { ...left, clientY: 275 },
      { ...right, clientX: 810, clientY: 294 },
    ],
  })
  for (let i = 0; i < 9; i++) advance()
  assert.ok(eye[2] < initial[2])
  assert.ok(view[2] > original[2] && view[5] > original[5])
  end({ changedTouches: [right] })
  const stopped = view,
    position = eye
  for (let i = 0; i < 5; i++) advance()
  assert.deepEqual(view, stopped)
  assert.ok(eye[2] < position[2])
  start({ changedTouches: [right] })
  move({ changedTouches: [{ ...right, clientX: 722 }] })
  advance()
  assert.ok(view[2] < stopped[2])
  cancel()
  const released = view,
    rest = eye
  for (let i = 0; i < 5; i++) advance()
  assert.deepEqual(view, released)
  assert.equal(eye[2], rest[2])
})
