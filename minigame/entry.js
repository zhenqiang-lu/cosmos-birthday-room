/* global wx */
import { run } from '../github-pages/js/run.js'

const canvas = wx.createCanvas()
const sounds = {}
function audio(name) {
  if (!sounds[name]) {
    const player = wx.createInnerAudioContext()
    player.src = 'assets/audio/' + name + '.wav'
    sounds[name] = player
  }
  return sounds[name]
}
let playing
const game = run(wx.createCanvas(), {
  world: canvas,
  composite: true,
  asset: (file) => 'assets/' + file,
  image: () => wx.createImage(),
  ready() {},
  qr() {},
  dispose() {},
  load: (k) => wx.getStorageSync(k),
  save: (k, v) => wx.setStorageSync(k, v),
  frame: (fn) => requestAnimationFrame(fn),
  cancel: (id) => cancelAnimationFrame(id),
  prompt(name, done) {
    wx.showModal({
      title: '我叫什么名字？',
      editable: true,
      placeholderText: name,
      confirmText: '确定',
      success: (r) => done(r.confirm ? r.content || name : null),
      fail: () => done(name),
    })
  },
  tap() {
    const sound = audio('tap')
    sound.volume = 0.35
    sound.stop()
    sound.play()
  },
  loop(key, volume) {
    const next = key ? audio(key) : null
    if (playing !== next) {
      playing?.pause()
      playing = next
      if (next) {
        next.loop = true
        next.play()
      }
    }
    if (next && Math.abs(next.volume - volume) > 0.01) next.volume = volume
  },
})
function fit() {
  const {
    windowWidth: w,
    windowHeight: h,
    pixelRatio,
  } = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
  const capsule = wx.getMenuButtonBoundingClientRect?.()
  game.resize(w, h, pixelRatio, capsule?.left > 0 ? w - capsule.left : 110)
}
fit()
wx.onWindowResize(fit)
wx.onShow(() => game.pause(false))
wx.onHide(() => game.pause(true))
function touch(type) {
  return (e) => {
    for (const point of e.changedTouches) game.input(type, point.clientX, point.clientY, point.identifier)
  }
}
wx.onTouchStart(touch('down'))
wx.onTouchMove(touch('move'))
wx.onTouchEnd(touch('up'))
wx.onTouchCancel(() => game.release())
