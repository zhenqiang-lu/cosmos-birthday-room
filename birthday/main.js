import { stops, portrait } from './layout.js'
import { createScene } from './scene.js'
import { createEffects } from './particles.js'
import { musicBox } from './music.js'

const paths = {
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.35 5.65L8 16l2.35-5.65Z',
  arrow: 'M6 9l6 6 6-6',
  sparkles: 'M10 4Q11 12 18 12Q11 13 10 21Q9 13 2 12Q9 12 10 4ZM18 2v6M15 5h6M19 16v5M16.5 18.5h5',
  photo: 'M4 3h16v18H4ZM4 17l5-6 4 4 3-3 4 5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  flip: 'M5 7V3L1 7l4 4V7h10a6 6 0 1 1 0 12H9M5 15v4',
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
    <button class="ambience" aria-label="环境动效" aria-pressed="true">${icon('sparkles')}</button>
    <button class="music" aria-label="播放生日歌" title="播放生日歌" aria-pressed="false">${icon('music')}</button>
    <button class="reset" aria-label="回到蛋糕前" title="回到蛋糕前">${icon('reset')}</button>
  </div>
  <div class="actions">
    <button class="fireworks">${icon('fireworks')}放烟花</button>
    <button class="primary blow">${icon('wind')}吹蜡烛</button>
    <button class="wish">${icon('wish')}许个愿</button>
  </div>
  <p class="hint">${icon('drag')}拖动环顾 <b>·</b> <span class="mouse">WASD 移动</span><span class="touch">摇杆移动</span><b>·</b> 点击物品互动</p>
  <div class="stick" role="group" aria-label="移动摇杆"><i></i></div>
  <p class="toast" role="status"></p>
  <span class="hover-label" aria-hidden="true" hidden></span>
  <dialog aria-labelledby="wishTitle">
    <form>
      <button type="button" class="close" aria-label="关闭">${icon('close')}</button>
      <h2 id="wishTitle">许一个生日愿望</h2>
      <input placeholder="新的一岁，我希望…" aria-label="生日愿望" maxlength="60" required autofocus autocomplete="off">
      <button class="primary" type="submit">${icon('wish')}送入星空</button>
    </form>
  </dialog>
  <dialog class="keepsake" aria-label="生日照片和寄语">
    <button type="button" class="close" aria-label="收起贺卡">${icon('close')}</button>
    <div class="postcard">
      <div class="card-front">
        <img src="${portrait}" width="1080" height="1441" alt="阳光映在墨镜上的生日照片" draggable="false">
        <span lang="en">Happy Birthday</span>
      </div>
      <div class="card-back" aria-hidden="true">
        <div class="postmark" aria-hidden="true">
          <svg viewBox="0 0 110 70" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="74" cy="35" r="32"/><circle cx="74" cy="35" r="28" stroke-dasharray="2 3"/>
            <path d="M58 49h32M60 48V34q0-5 5-5h18q5 0 5 5v14M60 35q4 8 9 0 5 8 10 0 5 8 9 0M74 29v-7m0 0q-5-2 0-8 5 6 0 8M0 40q12-6 24 0t24 0M0 47q12-6 24 0t24 0M0 54q12-6 24 0t24 0"/>
          </svg>
        </div>
        <h2>写给你</h2>
        <p>那天的阳光真好，<br>有一点，留在了你的墨镜上。</p>
        <p>愿新的一岁里，<br>你也有很多这样明亮的日子。<br>想去的地方，慢慢去。<br>喜欢的事情，尽兴做。</p>
        <p>生日快乐！</p>
        <span lang="en">With love</span>
      </div>
    </div>
    <button type="button" class="flip">${icon('flip')}<span>翻面读寄语</span></button>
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
  function celebrate() {
    model.celebrate()
    fx.celebrate()
  }
  function toggle() {
    lit = !lit
    find('.blow').innerHTML = lit ? icon('wind') + '吹蜡烛' : icon('fire') + '点蜡烛'
    if (!lit) {
      celebrate()
      message('生日快乐，愿你岁岁欢喜！')
    }
  }
  click('blow', toggle)
  const guide = find('.guide')
  const hover = find('.hover-label')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const ambience = find('.ambience')
  let animated
  function setAmbience(active) {
    animated = active
    ambience.setAttribute('aria-pressed', String(active))
    ambience.title = active ? '关闭环境动效' : '开启环境动效'
  }
  setAmbience(!motion.matches)
  on(motion, 'change', () => setAmbience(!motion.matches))
  click('ambience', () => {
    setAmbience(!animated)
    message(animated ? '已开启环境动效' : '已关闭环境动效')
  })
  function visit({ x, z, yaw, pitch, hint }) {
    clearHover()
    guide.open = false
    Object.assign(view, { x, z, yaw, pitch, zoom: 1 })
    if (!motion.matches)
      canvas.animate([{ opacity: 0.38 }, { opacity: 1 }], { duration: 340, easing: 'ease-out' })
    if (hint) message(hint)
    else toast.classList.remove('show')
  }
  guide.querySelectorAll('button').forEach((button, i) =>
    on(button, 'click', () => {
      visit(stops[i])
      canvas.focus({ preventScroll: true })
    }),
  )
  on(document, 'pointerdown', (e) => {
    if (!guide.contains(e.target)) guide.open = false
  })
  on(guide, 'focusout', (e) => {
    if (e.relatedTarget && !guide.contains(e.relatedTarget)) guide.open = false
  })
  click('reset', () => visit(initial))
  click('fireworks', celebrate)
  click('music', () => {
    const active = music.toggle()
    const el = find('.music')
    el.setAttribute('aria-pressed', String(active))
    el.title = active ? '暂停生日歌' : '播放生日歌'
    el.setAttribute('aria-label', el.title)
  })
  const dialog = find('dialog[aria-labelledby="wishTitle"]')
  const keepsake = find('.keepsake')
  const postcard = find('.postcard')
  const reading = () => dialog.open || keepsake.open
  function turnCard(back) {
    postcard.classList.toggle('flipped', back)
    find('.card-front').setAttribute('aria-hidden', String(back))
    find('.card-back').setAttribute('aria-hidden', String(!back))
    find('.flip span').textContent = back ? '翻回看照片' : '翻面读寄语'
  }
  const flip = () => turnCard(!postcard.classList.contains('flipped'))
  click('flip', flip)
  click('postcard', flip)
  click('keepsake .close', () => keepsake.close())
  on(keepsake, 'click', (e) => {
    if (e.target === keepsake) keepsake.close()
  })
  on(keepsake, 'keydown', (e) => {
    if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') turnCard(e.code === 'ArrowRight')
  })
  click('wish', () => dialog.showModal())
  on(dialog.querySelector('.close'), 'click', () => dialog.close())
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
  const labels = {
    photo: '看照片和寄语',
    bear: '摸摸小熊',
    book: '写下愿望',
    music: '播放或暂停生日歌',
    lamp: '切换灯光',
    hearth: '切换炉火',
    bed: '收下晚安祝福',
    pop: '戳破气球',
  }
  let pointer
  function clearHover() {
    pointer = null
    hover.hidden = true
    canvas.style.cursor = ''
  }
  function showHover(x, y) {
    const item = model.pick(x, y)
    if (!item) return clearHover()
    let label = labels[item.name]
    if (item.name.startsWith('key-')) label = '弹奏琴键'
    if (item.name === 'window') label = model.snow.active ? '停雪' : '让窗外下雪'
    if (item.name === 'cake') label = lit ? '吹蜡烛' : '点蜡烛'
    if (item.present) label = item.present.open ? '合上礼盒' : '拆开礼盒'
    if (!label) return clearHover()
    canvas.style.cursor = 'pointer'
    hover.hidden = false
    if (hover.textContent !== label) hover.textContent = label
    hover.style.left = clamp(x, 76, canvas.clientWidth - 76) + 'px'
    hover.style.top = (y < 56 ? y + 62 : y - 14) + 'px'
  }
  on(canvas, 'pointerleave', clearHover)
  on(canvas, 'pointerdown', (e) => {
    if (e.button !== 0 || look) return
    clearHover()
    canvas.setPointerCapture(e.pointerId)
    look = tap = e
  })
  on(canvas, 'pointermove', (e) => {
    if (!look && e.pointerType === 'mouse') {
      pointer = e
      return
    }
    if (e.pointerId !== look?.pointerId) return
    if (tap && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) > 5) tap = null
    const sensitivity = 2.7 / Math.min(canvas.clientWidth, canvas.clientHeight) / view.zoom
    view.yaw += (e.clientX - look.clientX) * sensitivity
    view.pitch = clamp(view.pitch + (e.clientY - look.clientY) * sensitivity, -1.45, 1.45)
    look = e
  })
  on(canvas, 'lostpointercapture', () => (look = null))
  // A touch generates a click after pointerup. Open the card on that click so
  // the same tap cannot also turn over the newly visible photograph.
  on(canvas, 'pointercancel', () => (tap = null))
  on(canvas, 'click', (e) => {
    if (!tap) return
    tap = null
    interact(e.clientX, e.clientY)
  })
  function interact(x, y) {
    const item = model.hit(x, y)
    if (!item) return
    if (item.name.startsWith('key-')) {
      const pitch = Number(item.name.slice(4))
      music.playKey(pitch)
      model.playNote(pitch)
      return
    }
    switch (item.name) {
      case 'photo':
        turnCard(false)
        keepsake.showModal()
        find('.flip').focus({ preventScroll: true })
        break
      case 'window':
        message(model.snow.toggle() ? '下雪了，再点窗外可以停雪' : '雪停了')
        break
      case 'bear':
        fx.hearts(x, y)
        message('小熊送你一个大大的拥抱')
        break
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
      case 'gift': {
        const blessing = item.present.toggle()
        if (blessing) fx.burst(x, y, true)
        message(blessing ?? '礼盒已合上')
        break
      }
      case 'bed':
        message('愿你今晚有个甜甜的梦')
        break
    }
  }
  on(canvas, 'wheel', (e) => {
    e.preventDefault()
    clearHover()
    view.zoom = clamp(view.zoom * Math.exp(-e.deltaY * (e.deltaMode ? 0.038 : 0.0015)), 0.82, 2.1)
  })
  on(window, 'keydown', (e) => {
    if (reading() || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Enter' && e.target === canvas && !e.repeat) {
      e.preventDefault()
      interact(canvas.clientWidth / 2, canvas.clientHeight / 2)
    }
    if (e.code === 'Escape' && guide.open) {
      guide.open = false
      guide.querySelector('summary').focus()
    }
    if (e.code === 'Home') visit(initial)
    if (
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)
    ) {
      e.preventDefault()
      clearHover()
      pressed.add(e.code)
    }
  })
  const key = (a, b) => Number(pressed.has(a) || pressed.has(b))
  on(window, 'keyup', (e) => pressed.delete(e.code))
  on(window, 'blur', () => {
    clearHover()
    pressed.clear()
    clearStick()
    look = tap = null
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
    if (reading() && (stickId != null || pressed.size)) {
      pressed.clear()
      clearStick()
    }
    const note = music.currentNote()
    if (note) model.playNote(note)
    model.draw(
      time,
      dt,
      lit,
      !animated,
      side + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'),
      forward + key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown'),
    )
    if (pointer) {
      showHover(pointer.clientX, pointer.clientY)
      pointer = null
    }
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
