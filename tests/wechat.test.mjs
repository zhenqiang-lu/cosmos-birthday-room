import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import vm from 'node:vm'

// Exercise the platform adapter with touch input in a DOM-free context.
test('微信小游戏包可在模拟接口下通过触摸打开两个彩蛋、起名、领工资并走完通勤路线', async () => {
  const { outputFiles } = await build({
    entryPoints: ['minigame/entry.js'],
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2019',
  })
  const noop = () => {}
  const labels = []
  const files = new Set()
  const context = new Proxy(
    {
      getShaderParameter: () => true,
      getProgramParameter: () => true,
      fillText: (t) => labels.push(t),
      createLinearGradient: () => ({ addColorStop: noop }),
      measureText: (t) => ({ width: t.length * 16 }),
      drawImage: (img) => files.add(img.path),
    },
    { get: (obj, key) => obj[key] ?? noop },
  )
  let start, end, save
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
    onTouchMove: noop,
    onTouchCancel: noop,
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
  click(748, 328)
  assert.equal(save.name, '小路')
  assert.equal(save.phase, 'salary')
  assert.equal(save.cash, 1530)
  // Use the main action to walk up to each door, then let the animation finish.
  const visit = (label, x = 748, y = 328) => {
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
})
