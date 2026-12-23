import { controls, icon } from './interface.js'
import { rooms, walk, locationAt } from './plan.js'
import { buildScene } from './render.js'

const keys = {
  KeyW: [0, 1],
  KeyS: [0, -1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

export function mountResidence(root, asset = (file) => './residence/' + file) {
  const view = { ...rooms[0] }
  const canvas = root.querySelector('canvas')
  const ui = controls()
  root.append(ui)
  const get = (s) => ui.querySelector(s),
    all = (s) => ui.querySelectorAll(s)
  const map = get('dialog[aria-labelledby]'),
    portrait = get('.portrait'),
    stick = get('.stick'),
    nub = get('.stick span'),
    screen = get('.screen')
  const veil = get('.veil'),
    message = get('.veil span'),
    bar = get('progress'),
    notice = get('.notice')
  const bearings = all('.bearing'),
    place = get('.place span')
  const events = new AbortController()
  const on = (el, type, callback, opts) =>
    el.addEventListener(type, callback, { ...opts, signal: events.signal })
  const held = new Set(),
    pointers = new Map()
  let joystick = null,
    side = 0,
    forward = 0
  let api,
    raf,
    tap,
    previous = 0,
    toast
  const ready = () => api && !map.open && !portrait.open
  function updatePlan() {
    const label = locationAt(view)
    if (place.textContent !== label) place.textContent = label
    for (const item of bearings)
      item.setAttribute('transform', `translate(${view.x} ${view.z}) rotate(${(-view.yaw * 180) / Math.PI})`)
  }
  function render(time) {
    raf = null
    if (!ready()) return
    let x = side,
      z = forward
    for (const code of held) {
      x += keys[code][0]
      z += keys[code][1]
    }
    if (x || z) {
      walk(view, x, z, (time - previous) / 1000)
      invalidate()
    }
    previous = time
    api.draw(view)
    updatePlan()
  }
  function invalidate() {
    if (!raf && ready()) raf = requestAnimationFrame(render)
  }
  function resize() {
    api?.resize()
    invalidate()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  function release() {
    joystick = null
    side = forward = 0
    nub.style.transform = ''
  }
  function stop() {
    release()
    held.clear()
    pointers.clear()
    tap = null
    canvas.style.cursor = ''
  }
  function visit(index) {
    stop()
    map.close()
    Object.assign(view, rooms[index])
    invalidate()
  }
  function showMap() {
    if (!ready()) return
    stop()
    updatePlan()
    for (const button of all('[data-room]')) {
      button.setAttribute('aria-current', String(button.textContent === place.textContent))
    }
    map.showModal()
  }
  on(get('.mini'), 'click', showMap)
  on(get('.place'), 'click', showMap)
  on(get('.plan-head .close'), 'click', () => map.close())
  on(map, 'click', (e) => {
    if (e.target === map) {
      const r = map.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) map.close()
    }
  })
  on(map, 'close', invalidate)
  function showPortrait() {
    stop()
    const img = get('.portrait img')
    if (!img.src) img.src = asset('portrait.jpg')
    portrait.showModal()
  }
  on(portrait, 'click', () => portrait.close())
  on(portrait, 'close', invalidate)
  function overPortrait(e) {
    return ready() && locationAt(view) === '主卧' && api.hitsPortrait(e.clientX, e.clientY)
  }
  for (const button of all('[data-room]')) on(button, 'click', () => visit(+button.dataset.room))
  for (const button of all('[data-step]'))
    on(button, 'click', () => {
      if (!ready()) return
      const i = rooms.findIndex((r) => r.name === locationAt(view))
      const direction = Number(button.dataset.step)
      visit(((i < 0 && direction < 0 ? 0 : i) + direction + rooms.length) % rooms.length)
    })
  function tell(text) {
    notice.textContent = text
    notice.hidden = false
    clearTimeout(toast)
    toast = setTimeout(() => (notice.hidden = true), 3600)
  }
  screen.hidden = !document.fullscreenEnabled
  on(screen, 'click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await root.requestFullscreen()
    } catch {
      tell('浏览器未允许全屏显示')
    }
  })
  on(document, 'fullscreenchange', () => {
    const full = !!document.fullscreenElement
    screen.innerHTML = icon(full ? 'shrink' : 'expand')
    screen.title = full ? '退出全屏' : '全屏'
    screen.setAttribute('aria-label', screen.title)
  })
  on(window, 'blur', stop)
  on(window, 'keydown', (e) => {
    if (!ready() || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Home') {
      e.preventDefault()
      visit(0)
    }
    if (e.code === 'Enter' && e.target === canvas && locationAt(view) === '主卧') showPortrait()
    if (!keys[e.code]) return
    e.preventDefault()
    if (!held.size) previous = performance.now()
    held.add(e.code)
    invalidate()
  })
  on(window, 'keyup', (e) => held.delete(e.code))
  function moveStick(e) {
    if (joystick !== e.pointerId) return
    const { left, top, width } = stick.getBoundingClientRect()
    const dx = e.clientX - left - width / 2,
      dz = e.clientY - top - width / 2
    const radius = width * 0.287,
      length = Math.max(radius, Math.hypot(dx, dz))
    side = dx / length
    forward = -dz / length
    nub.style.transform = `translate(${side * radius}px,${-forward * radius}px)`
    invalidate()
  }
  on(stick, 'pointerdown', (e) => {
    if (!ready() || joystick !== null || e.button !== 0) return
    stick.setPointerCapture(e.pointerId)
    previous = performance.now()
    joystick = e.pointerId
    moveStick(e)
  })
  on(stick, 'pointermove', moveStick)
  on(stick, 'lostpointercapture', (e) => {
    if (e.pointerId === joystick) release()
  })

  function zoom(factor) {
    view.zoom = clamp(view.zoom * factor, 0.68, 2.1)
    invalidate()
  }
  on(
    canvas,
    'wheel',
    (e) => {
      if (!ready()) return
      e.preventDefault()
      zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.035 : 0.0013)))
    },
    { passive: false },
  )
  on(canvas, 'pointerdown', (e) => {
    if (!ready() || e.button !== 0 || pointers.size >= 2) return
    tap = pointers.size === 0 && joystick === null && overPortrait(e) ? e : null
    canvas.style.cursor = ''
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
  })
  on(canvas, 'pointermove', (e) => {
    const last = pointers.get(e.pointerId)
    if (!last) {
      if (e.pointerType === 'mouse') canvas.style.cursor = overPortrait(e) ? 'zoom-in' : ''
      return
    }
    if (tap) {
      if (Math.hypot(tap.clientX - e.clientX, tap.clientY - e.clientY) < 6) return
      tap = null
    }
    pointers.set(e.pointerId, e)
    if (pointers.size === 2) {
      const peer = Array.from(pointers.values()).find((v) => v !== e)
      const distance = (p) => Math.max(12, Math.hypot(peer.clientX - p.clientX, peer.clientY - p.clientY))
      zoom(distance(e) / distance(last))
      return
    }
    const speed = 2.1 / (Math.min(910, canvas.clientHeight) * view.zoom)
    view.yaw += (e.clientX - last.clientX) * speed
    view.pitch = clamp(view.pitch + (e.clientY - last.clientY) * speed, -1.37, 1.37)
    invalidate()
  })
  // Touch browsers synthesize a click after pointerup. Open on that click
  // so the same tap cannot land on the backdrop and immediately dismiss it.
  on(canvas, 'click', (e) => {
    if (tap && overPortrait(e)) showPortrait()
    tap = null
  })
  on(canvas, 'pointercancel', () => { tap = null })
  on(canvas, 'lostpointercapture', (e) => pointers.delete(e.pointerId))

  async function init() {
    if (events.signal.aborted) return
    try {
      const scene = await buildScene(canvas, asset)
      if (events.signal.aborted) {
        scene.dispose()
        return
      }
      api = scene
      api.resize()
      api.draw(view)
      updatePlan()
      veil.hidden = true
    } catch (error) {
      console.error(error)
      message.textContent = '载入失败，请检查网络及浏览器的 WebGL 2 支持'
      bar.hidden = true
    }
  }
  queueMicrotask(init)
  return () => {
    events.abort()
    observer.disconnect()
    cancelAnimationFrame(raf)
    clearTimeout(toast)
    ui.remove()
    api?.dispose()
  }
}
