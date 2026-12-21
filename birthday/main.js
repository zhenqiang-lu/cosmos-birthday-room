import { stops } from './layout.js'
import { createScene } from './scene.js'
import { createEffects } from './particles.js'
import { musicBox } from './music.js'

const paths = {
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.35 5.65L8 16l2.35-5.65Z',
  arrow: 'M6 9l6 6 6-6',
  view: 'M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0Z',
  bed: 'M2 19v-8h20v8M2 16h20M4 11V6q0-2 2-2h12q2 0 2 2v5M7 11V8h4v3m2 0V8h4v3',
  window: 'M4 20V10a8 8 0 1 1 16 0v10M2 20h20M12 2v18M4 11h16',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  piano: 'M4 4h16q1 0 1 1v14H3V5q0-1 1-1ZM9 13v6m6-6v6M8 4v9h2V4m4 0v9h2V4',
  music:
    'M9 17.5V5l11-2v12.5M9 9l11-2M9 17.5a3.4 2.6 -20 1 1-6.5 1.7A3.4 2.6 -20 1 1 9 17.5M20 15.5a3.4 2.6 -20 1 1-6.5 1.7a3.4 2.6 -20 1 1 6.5-1.7',
  reset: 'M3 11a9 9 0 1 1 2.5 7M3 5v6h6',
  wind: 'M2 8h10a3 3 0 1 0-3-3M2 12h17a2.6 2.6 0 1 0-2.6-2.6M4 16h10a3 3 0 1 1-3 3',
  fire: 'M13 2c1 7-7 7-4 13 1-1 2-2 2-4 3 1 6 6 2 10 10-2 9-12 0-19ZM6 10c-4 5-3 9 2 11',
  fireworks:
    'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3M12 10l.55 1.45L14 12l-1.45.55L12 14l-.55-1.45L10 12l1.45-.55ZM8 2v.1m14 16v.1M2 16v.1M16 3v.1',
  wish: 'M9 3l2.5 5.6L18 10l-4.7 4.1.6 6.2L9 17l-5.4 3 1.2-6L1 9.4l5.8-.8ZM19 2v5m-2.5-2.5h5M20 15v4m-2-2h4',
  drag: 'M8 6C4.5 6.7 2 8 2 10c0 2.7 4.5 4.5 10 4.5S22 12.7 22 10c0-2-2.5-3.3-6-4M6 3l3 3-3 3M12 18v3',
  close: 'M5 5l14 14M19 5 5 19',
}
function icon(name) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>'
  )
}
const controls = `
  <canvas class="effects" aria-hidden="true"></canvas>
  <details class="guide">
    <summary>${icon('compass')}逛房间${icon('arrow')}</summary>
    <nav aria-label="选择房间位置">
      ${stops.map(({ name, icon: mark }) => '<button>' + icon(mark) + name + '</button>').join('')}
    </nav>
  </details>
  <div class="tools">
    <button class="music" aria-label="播放生日歌" title="播放生日歌" aria-pressed="false">${icon('music')}</button>
    <button class="reset" aria-label="回到蛋糕前" title="回到蛋糕前">${icon('reset')}</button>
  </div>
  <div class="actions">
    <button class="fireworks">${icon('fireworks')}放烟花</button>
    <button class="primary blow">${icon('wind')}吹蜡烛</button>
    <button class="wish">${icon('wish')}许个愿</button>
  </div>
  <p class="hint">${icon('drag')}拖动环顾 <b>·</b> <span class="mouse">WASD 移动</span><span class="touch">摇杆移动</span></p>
  <div class="stick" role="group" aria-label="移动摇杆"><i></i></div>
  <p class="toast" role="status"></p>
  <dialog aria-labelledby="wishTitle">
    <form>
      <button type="button" class="close" aria-label="关闭">${icon('close')}</button>
      <h2 id="wishTitle">许一个生日愿望</h2>
      <input placeholder="新的一岁，我希望…" aria-label="生日愿望" maxlength="60" required autofocus autocomplete="off">
      <button class="primary" type="submit">${icon('wish')}送入星空</button>
    </form>
  </dialog>`

export function mountBirthday(root) {
  const find = (selector) => root.querySelector(selector)
  const canvas = find('canvas')
  if (!canvas.getContext('webgl2', { antialias: false })) {
    const error = document.createElement('p')
    error.className = 'unavailable'
    error.setAttribute('role', 'alert')
    error.textContent = '生日快乐！请开启浏览器的硬件加速，或使用支持 WebGL 2 的浏览器进入生日卧室。'
    root.append(error)
    return () => error.remove()
  }
  const overlay = document.createElement('div')
  overlay.innerHTML = controls
  root.append(overlay)
  const model = createScene(canvas)
  const fx = createEffects(find('.effects'))
  const music = musicBox()
  const signal = new AbortController()
  const on = (obj, type, fn) => obj.addEventListener(type, fn, { signal: signal.signal })
  const click = (name, fn) => on(find('.' + name), 'click', fn)
  const view = model.target
  const initial = { ...view }
  const toast = find('.toast')
  let lit = true,
    timeout,
    frame,
    time = 0
  function message(text) {
    clearTimeout(timeout)
    toast.textContent = text
    toast.classList.add('show')
    timeout = setTimeout(() => toast.classList.remove('show'), 2600)
  }
  function toggle() {
    lit = !lit
    find('.blow').innerHTML = lit ? icon('wind') + '吹蜡烛' : icon('fire') + '点蜡烛'
    if (!lit) {
      fx.celebrate()
      message('生日快乐，愿你岁岁欢喜！')
    }
  }
  click('blow', toggle)
  const guide = find('.guide')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  function visit({ x, z, yaw, pitch, hint }) {
    guide.open = false
    Object.assign(view, { x, z, yaw, pitch, zoom: 1 })
    if (!motion.matches)
      canvas.animate([{ opacity: 0.38 }, { opacity: 1 }], { duration: 340, easing: 'ease-out' })
    if (hint) message(hint)
    else toast.classList.remove('show')
  }
  guide.querySelectorAll('button').forEach((button, i) => on(button, 'click', () => visit(stops[i])))
  on(document, 'pointerdown', (e) => {
    if (!guide.contains(e.target)) guide.open = false
  })
  on(guide, 'focusout', (e) => {
    if (e.relatedTarget && !guide.contains(e.relatedTarget)) guide.open = false
  })
  click('reset', () => visit(initial))
  click('fireworks', () => fx.celebrate())
  click('music', () => {
    const active = music.toggle()
    const el = find('.music')
    el.setAttribute('aria-pressed', String(active))
    el.title = active ? '暂停生日歌' : '播放生日歌'
    el.setAttribute('aria-label', el.title)
  })
  const dialog = find('dialog')
  click('wish', () => dialog.showModal())
  click('close', () => dialog.close())
  on(find('form'), 'submit', (e) => {
    e.preventDefault()
    const input = find('input')
    if (!input.value.trim()) {
      input.value = ''
      input.reportValidity()
      return
    }
    fx.wish(input.value.trim())
    input.value = ''
    dialog.close()
    message('愿你所愿，皆能如愿')
  })

  const pressed = new Set()
  const stick = find('.stick')
  const knob = find('.stick i')
  let stickId,
    side = 0,
    forward = 0,
    look = null,
    tap = null
  const clearStick = () => {
    stickId = null
    side = forward = 0
    knob.style.transform = ''
  }
  function moveStick(e) {
    if (e.pointerId !== stickId) return
    const rect = stick.getBoundingClientRect(),
      r = rect.width / 2
    const x = e.clientX - rect.left - r,
      y = e.clientY - rect.top - r
    const mag = Math.max(r * 0.65, Math.hypot(x, y))
    side = x / mag
    forward = -y / mag
    knob.style.transform = 'translate(' + side * r * 0.62 + 'px,' + -forward * r * 0.62 + 'px)'
  }
  on(stick, 'pointerdown', (e) => {
    if (stickId != null) return
    stickId = e.pointerId
    stick.setPointerCapture(stickId)
    moveStick(e)
  })
  on(stick, 'pointermove', moveStick)
  on(stick, 'lostpointercapture', clearStick)
  const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
  on(canvas, 'pointerdown', (e) => {
    if (e.button !== 0 || look) return
    canvas.setPointerCapture(e.pointerId)
    look = tap = e
  })
  on(canvas, 'pointermove', (e) => {
    if (e.pointerId !== look?.pointerId) return
    if (tap && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) > 5) tap = null
    const sensitivity = 2.7 / Math.min(canvas.clientWidth, canvas.clientHeight) / view.zoom
    view.yaw += (e.clientX - look.clientX) * sensitivity
    view.pitch = clamp(view.pitch + (e.clientY - look.clientY) * sensitivity, -1.45, 1.45)
    look = e
  })
  on(canvas, 'lostpointercapture', () => (look = null))
  const blessings = ['愿你常有惊喜，也常被惦记', '新的一岁，去看喜欢的风景', '愿你的每一天，都有小小的快乐']
  let present = 0
  on(canvas, 'pointerup', (e) => {
    if (!tap || e.pointerId !== look?.pointerId) return
    tap = null
    const x = e.clientX,
      y = e.clientY
    const item = model.hit(x, y)
    if (item?.startsWith('key-')) {
      music.playKey(Number(item.slice(4)))
      return
    }
    switch (item) {
      case 'music':
        find('.music').click()
        break
      case 'hearth':
        message(model.fireplace() ? '壁炉点燃了' : '壁炉已熄灭')
        break
      case 'cake':
        toggle()
        break
      case 'lamp':
        message(model.lights() ? '已打开房间主灯' : '只留下温暖的小灯')
        break
      case 'book':
        dialog.showModal()
        break
      case 'pop':
        fx.burst(x, y, true)
        break
      case 'gift':
        fx.burst(x, y, true)
        message(blessings[present++ % blessings.length])
        break
      case 'bed':
        message('愿你今晚有个甜甜的梦')
        break
    }
  })
  on(canvas, 'wheel', (e) => {
    e.preventDefault()
    view.zoom = clamp(view.zoom * Math.exp(-e.deltaY * (e.deltaMode ? 0.038 : 0.0015)), 0.82, 2.1)
  })
  on(window, 'keydown', (e) => {
    if (dialog.open || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Escape' && guide.open) {
      guide.open = false
      guide.querySelector('summary').focus()
    }
    if (e.code === 'Home') visit(initial)
    if (
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)
    ) {
      e.preventDefault()
      pressed.add(e.code)
    }
  })
  const key = (a, b) => Number(pressed.has(a) || pressed.has(b))
  on(window, 'keyup', (e) => pressed.delete(e.code))
  on(window, 'blur', () => {
    pressed.clear()
    clearStick()
    look = null
  })
  const resize = () => {
    model.resize()
    fx.resize()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(root)
  resize()
  let previous = performance.now()
  function draw(now) {
    const dt = Math.min(0.08, (now - previous) / 1000)
    previous = now
    time += dt
    if (dialog.open && (stickId || pressed.size)) {
      pressed.clear()
      clearStick()
    }
    model.draw(
      time,
      dt,
      lit,
      motion.matches,
      side + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'),
      forward + key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown'),
    )
    fx.draw(time, dt, motion.matches)
    frame = requestAnimationFrame(draw)
  }
  draw(previous)
  return () => {
    signal.abort()
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
    observer.disconnect()
    model.dispose()
    music.dispose()
    overlay.remove()
  }
}
