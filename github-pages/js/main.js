import Game from './game.js'
import UI from './ui.js'
import { renderer } from './render.js'
import { clear, names } from './world.js'

const slot = 'moonbay-v1'
const surface = () => document.createElement('canvas')

// Unlock the audio graph in a user gesture. One context mixes the two loops
// and one-shot sounds, including on mobile browsers with media restrictions.
function createSound(audioURL, signal) {
  let context
  const tracks = { music: 0.27, shore: 0.52, pick: 0.47, drop: 0.46 }
  const buffers = {}
  const queued = new Set()
  const sound = {
    muted: false,
    start() {
      if (sound.muted) return
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (!AudioContext) return
      if (!context) {
        context = new AudioContext()
        for (const key of Object.keys(tracks)) {
          fetch(audioURL(key), {signal})
            .then(r => r.arrayBuffer())
            .then(data => context.decodeAudioData(data))
            .then(buffer => {
              if (signal.aborted) return
              buffers[key] = buffer
              if (key === 'music' || key === 'shore') sound.play(key, true)
              else if (queued.delete(key)) sound.play(key)
            })
            .catch(e => { if (!signal.aborted) console.warn('声音加载失败',key,e) })
        }
      }
      if (context.state !== 'running') context.resume().catch(() => {})
    },
    pause() {
      queued.clear()
      if (context) context.suspend().catch(() => {})
    },
    play(key,loop = false) {
      if (!loop && sound.muted) return
      if (!buffers[key]) { queued.add(key); return }
      const source = context.createBufferSource()
      const gain = context.createGain()
      source.buffer = buffers[key]
      source.loop = loop
      gain.gain.value = tracks[key]
      source.connect(gain).connect(context.destination)
      source.start()
    },
    toggle() {
      sound.muted = !sound.muted
      if (sound.muted) sound.pause()
      else sound.start()
    },
    dispose() {
      if (context) context.close().catch(() => {})
    }
  }
  return sound
}

function restore(game) {
  try {
    const data = JSON.parse(localStorage.getItem(slot) || 'null')
    if (!data || !Array.isArray(data.bag) || !Array.isArray(data.items)) return
    const all = data.items.concat(data.bag)
    if (all.length !== game.items.length || new Set(all.map(it => it.id)).size !== all.length ||
        !all.every(it => game.items[it.id]?.type === it.type && names[it.type]) ||
        !data.items.every(it => clear(it) && Number.isFinite(it.angle))) return
    const p = data.player
    if (![p.x,p.z,p.yaw,p.pitch].every(Number.isFinite) || !clear(p)) return
    game.player = p
    game.items = data.items
    game.bag = data.bag
    game.sound.muted = Boolean(data.muted)
  } catch (e) { console.warn('无法读取本地存档',e) }
}

export function mountGame(canvas, audioURL) {
  const controller = new AbortController()
  const { signal } = controller
  const status = canvas.nextElementSibling
  const listen = (target,type,fn) => target.addEventListener(type,fn,{ signal })
  const ui = new UI(surface())
  const sound = createSound(audioURL, signal)
  const game = new Game(sound, save)
  restore(game)
  function save() {
    const { player, items, bag } = game
    try {
      localStorage.setItem(slot,JSON.stringify({
        player, bag, muted: sound.muted,
        items: items.map(({id,type,x,z,angle}) => ({id,type,x,z,angle}))
      }))
    } catch (e) { console.warn('本地存档写入失败',e) }
  }
  const fingers = new Map()
  let w, h, scale, draw, animation, last, paused = false
  function release() {
    fingers.clear()
    game.stop()
  }
  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight
    if (!width || !height) return
    const style = getComputedStyle(canvas)
    const inset = prop => parseFloat(style.getPropertyValue('--'+prop)) || 0
    scale = Math.min(1.4, height/360, width/355)
    w = width/scale
    h = height/scale
    const ratio = Math.min(window.devicePixelRatio || 1, 1800/Math.max(width,height), 2)
    canvas.width = Math.round(width*ratio)
    canvas.height = Math.round(height*ratio)
    ui.resize(w,h,Math.min(2,ratio*scale),Math.max(inset('left'),inset('right'))/scale,
      inset('top')/scale,inset('bottom')/scale)
    release()
    game.update(0,w,h)
  }
  function pointer(e) {
    if (paused || !draw || e.button > 0) return
    const id = e.pointerId, x = e.clientX/scale, y = e.clientY/scale
    const j = ui.joy
    function joystick() {
      const dx = x-j.x, dy = y-j.y, r = Math.max(38,Math.hypot(dx,dy))
      game.stick = { x:dx/r, y:dy/r }
    }
    if (e.type === 'pointerdown') {
      canvas.setPointerCapture(id)
      sound.start()
      const action = ui.hit(x,y)?.action
      const stick = !action && !game.open && Math.hypot(x-j.x,y-j.y) < 68
      if (stick) { game.path = []; joystick() }
      fingers.set(id,{ x,y,ox:x,oy:y,action,stick,open:game.open,drag:false })
      return
    }
    const f = fingers.get(id)
    if (!f) return
    const moving = e.type === 'pointermove'
    if (!moving) fingers.delete(id)
    if (f.open !== game.open) return
    if (f.stick) {
      if (moving) joystick()
      else game.stick = { x:0,y:0 }
      return
    }
    if (Math.hypot(x-f.ox,y-f.oy) > 6) f.drag = true
    if (moving && f.drag && !f.action && !game.open) {
      game.turn(x-f.x,y-f.y,Math.min(w,h))
    }
    if (e.type === 'pointerup') {
      sound.start()
      if (!f.drag) {
        if (f.action) f.action()
        else if (!game.open) game.tap(x,y,w,h)
      }
    }
    f.x = x
    f.y = y
  }
  function key(e) {
    if (!draw || paused || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (e.type === 'keyup') { game.keys[k] = false; return }
    sound.start()
    if (k === 'escape' && game.open) game.closePanel()
    else if (k === 'b' && !game.help) game.inventory()
    else if (k === 'e' && !game.open) game.take(game.focus)
    else if (!game.open) game.keys[k] = true
  }
  function frame(now) {
    if (paused || !draw) return
    game.update(Math.max(0, Math.min(0.1,(now-last)/1000)),w,h)
    last = now
    draw(game,ui.draw(game))
    animation = requestAnimationFrame(frame)
  }
  function hide() {
    paused = true
    cancelAnimationFrame(animation)
    release()
    sound.pause()
    save()
  }
  function show() {
    if (!paused || document.hidden || !draw) return
    paused = false
    last = performance.now()
    animation = requestAnimationFrame(frame)
    if (navigator.userActivation?.hasBeenActive) sound.start()
  }
  function init() {
    try {
      resize()
      draw = renderer(canvas,surface,ui.canvas)
      last = performance.now()
      frame(last)
      status.hidden = true
    } catch (e) {
      console.error(e)
      status.hidden = false
      status.textContent = '无法启动月牙湾，请开启浏览器的硬件加速，或换用支持 WebGL 的浏览器。'
    }
  }
  game.fullscreen = document.fullscreenEnabled ? async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { game.message('当前浏览器不支持全屏') }
  } : null
  for (const k of ['down','move','up','cancel']) listen(canvas,'pointer'+k,pointer)
  listen(canvas,'lostpointercapture',pointer)
  listen(canvas,'contextmenu',e => e.preventDefault())
  listen(window,'keydown',key)
  listen(window,'keyup',key)
  listen(window,'blur',release)
  listen(window,'pagehide',hide)
  listen(window,'pageshow',show)
  listen(document,'visibilitychange',() => document.hidden ? hide() : show())
  listen(document,'fullscreenchange',() => { ui.key = '' })
  listen(canvas,'webglcontextlost',e => {
    e.preventDefault()
    hide()
    status.hidden = false
    status.textContent = '画面恢复中…'
  })
  listen(canvas,'webglcontextrestored',() => {
    paused = document.hidden
    init()
  })
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  animation = requestAnimationFrame(init)
  return () => {
    controller.abort()
    observer.disconnect()
    cancelAnimationFrame(animation)
    sound.dispose()
  }
}
