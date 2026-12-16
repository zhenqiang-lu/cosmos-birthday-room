import { act, advance, clamp, newGame } from './game.js'
import { scene, story } from './story.js'
import { painter } from './paint.js'

export const saveKey = 'salary3000-v1'
export function run(canvas, host) {
  const ctx = canvas.getContext('2d')
  const paint = painter(ctx)
  const home = () => ({ x: 0.5, y: 0.5, zoom: 1.035 })
  const ui = { hits: [], images: {}, state: newGame(), cam: home(), page: 0 }
  let pointer,
    paused = false,
    scale = 1,
    last = 0,
    frame,
    walking = 0,
    active = false,
    music = 0
  let target = home()
  try {
    const saved = JSON.parse(host.load(saveKey) || 'null')
    if (saved?.version === 1 && story(saved)) ui.state = saved
  } catch {
    /* A broken or inaccessible save should not block startup. */
  }
  const notify = (msg) => {
    ui.notice = msg
    ui.until = Date.now() + 2350
  }
  function save() {
    try {
      host.save(saveKey, JSON.stringify(ui.state))
    } catch {
      notify('本机存档不可用，本次进度仅在当前页面保留。')
    }
  }
  function load(name) {
    if (name in ui.images) return
    ui.images[name] = null
    const img = host.image()
    img.onload = () => {
      ui.images[name] = img
      if (name === scene(ui.state)) host.ready()
    }
    img.onerror = () => {
      delete ui.images[name]
      notify('图片未加载，请检查资源目录。')
      host.ready()
    }
    img.src = host.asset(name + (name === 'icon' ? '.png' : '.jpg'))
  }
  function resize(width, height, dpr, extra = 0) {
    scale =
      width < 600 && height > width
        ? clamp(width / 390, 0.72, 1.1)
        : clamp(Math.min(width / 1250, height / 745), Math.min(0.74, width / 846, height / 475), 1.55)
    ui.w = width / scale
    ui.h = height / scale
    ui.extra = extra / scale
    const density = Math.min(dpr, 2.5, 3000 / Math.max(width, height))
    canvas.width = Math.floor(width * density)
    canvas.height = Math.floor(height * density)
    ctx.setTransform(scale * density, 0, 0, scale * density, 0, 0)
    draw()
  }
  function sound() {
    const s = ui.state,
      n = scene(s)
    const kind =
      Date.now() < music
        ? 'music'
        : ['room', 'flat'].includes(n)
          ? 'room'
          : ['metro', 'taxi'].includes(n)
            ? 'train'
            : n === 'office'
              ? 'office'
              : null
    host.loop(
      active && !paused && !s.muted ? kind : null,
      kind === 'room'
        ? s.flat || s.event === 5
          ? 0.04
          : clamp(0.21 + (ui.cam.x - 0.5) * 0.75, 0.07, 0.5)
        : 0.22,
    )
  }
  function draw() {
    if (!ui.w) return
    const now = Date.now()
    const s = ui.state
    ui.hits.length = 0
    for (const k of ['zoom', 'x', 'y']) ui.cam[k] += (target[k] - ui.cam[k]) * (s.slow ? 1 : 0.26)
    const y = ui.cam.y,
      x = ui.cam.x
    if (!s.slow && !ui.panel) {
      if (scene(s) === 'metro') ui.cam.x += 0.004 * Math.sin(now / 500)
      if (now < walking) ui.cam.y += 0.009 * Math.sin((walking - now) * 0.022)
    }
    paint(ui, now)
    ui.cam.x = x
    ui.cam.y = y
    host.qr(ui.qr, scale)
    sound()
  }
  function tick() {
    const now = Date.now()
    if (!paused && now - last > 32) {
      last = now
      draw()
    }
    frame = host.frame(tick)
  }
  const panels = { salary: 'salary', summary: 'summary', boss: 'boss' }
  function focus() {
    ui.cam = home()
    target = home()
    load(scene(ui.state))
    if (panels[ui.state.phase]) ui.panel = panels[ui.state.phase]
  }
  function perform(id) {
    const s = ui.state
    if (id === 'ignore' || !id) return
    ui.notice = ''
    const before = s.phase
    if (!s.muted && id !== 'mute') host.tap()
    if (id.startsWith('near:')) {
      const spot = story(s).spots.find((p) => p[3] === id.slice(5))
      if (spot) {
        target = { x: spot[0], y: spot[1], zoom: 1.48 }
        walking = Date.now() + 560
        ui.looked = true
      }
      return
    }
    if (id === 'panLeft' || id === 'panRight') {
      ui.looked = true
      const span = ui.w / ui.frame.bw
      target.x = clamp(
        target.x + (id === 'panLeft' ? -1 : 1) * Math.min(0.31, span * 0.84),
        span / 2,
        1 - span / 2,
      )
      return
    }
    if (id === 'close') {
      ui.panel = ['friend', 'support'].includes(ui.panel) ? ui.parent : null
    } else if (id.startsWith('@')) {
      ui.parent = ui.panel
      ui.panel = id.slice(1)
      ui.page = 0
      if (['friend', 'support'].includes(ui.panel)) load(ui.panel)
    } else if (id === 'page') ui.page = (ui.page + 1) % Math.ceil(s.ledger.length / 6)
    else if (id === 'mute') s.muted = !s.muted
    else if (id === 'slow') s.slow = !s.slow
    else if (id === 'rename' || (id === 'wake' && s.month === 1 && s.day === 1 && !s.named)) {
      host.prompt(s.name, (name) => {
        if (name === null) return
        s.name = Array.from(name.trim() || s.name)
          .slice(0, 8)
          .join('')
        s.named = true
        if (id === 'wake') perform('wake')
        else {
          save()
          draw()
        }
      })
      return
    } else {
      ui.panel = null
      if (id === 'reset') {
        ui.state = newGame()
        ui.state.muted = s.muted
        music = 0
      } else if (id === 'autoStay' || id === 'autoLeave') {
        const day = s.day
        advance(s, id === 'autoStay')
        notify('已度过 ' + (s.day - day + Number(s.phase === 'summary')) + ' 天，账本已更新。')
      } else {
        if (id === 'music') music = Date.now() + 8000
        if (id === 'sleep') music = 0
        const msg = act(s, id)
        if (msg) notify(msg)
        if (['move', 'promote'].includes(id)) ui.panel = 'summary'
      }
      if (before !== ui.state.phase || id.startsWith('auto') || id === 'move') focus()
      if (['done', 'wrong'].includes(id) && s.phase === before && s.tasks > 0) ui.panel = 'work'
    }
    save()
    draw()
  }
  function hit(x, y) {
    for (let i = ui.hits.length - 1; i >= 0; i--) {
      const b = ui.hits[i]
      if (x >= b.x && y >= b.y && x <= b.x + b.width && y <= b.y + b.height) return b.id
    }
  }
  function input(type, px, py) {
    const x = px / scale,
      y = py / scale
    const id = hit(x, y)
    ui.hover = id
    if (type === 'down') {
      active = true
      ui.pressed = id
      pointer = { x, y, id, start: { ...ui.cam } }
      sound()
    } else if (type === 'move' && pointer) {
      const dx = pointer.x - x,
        dy = pointer.y - y
      if (Math.hypot(dx, dy) > 7) pointer.moved = true
      if (pointer.moved && !ui.panel) {
        ui.looked = true
        const z = Math.max(1.14, pointer.start.zoom)
        const ww = Math.max(ui.w, ui.h * 1.777) * z,
          hh = ww / 1.777
        const rx = ui.w / ww / 2,
          ry = ui.h / hh / 2
        target = {
          zoom: z,
          x: clamp(pointer.start.x + dx / ww, rx, 1 - rx),
          y: clamp(pointer.start.y + dy / hh, ry, 1 - ry),
        }
        ui.cam = { ...target }
      }
    } else if (type === 'up' && pointer) {
      const click = pointer
      pointer = null
      ui.pressed = null
      ui.hover = null
      if (!click.moved && id === click.id) {
        if (id) perform(id)
        else if (!ui.panel) {
          const { bw, bh, left, top } = ui.frame
          const far = target.zoom > 1.28
          target = far ? home() : { x: (x - left) / bw, y: (y - top) / bh, zoom: 1.48 }
          walking = Date.now() + 560
        }
      }
    } else if (type === 'cancel') {
      pointer = null
      ui.pressed = null
    }
    return id
  }
  load('icon')
  focus()
  tick()
  return {
    resize,
    input,
    key(k) {
      if (k === 'Escape') {
        if (ui.panel) perform('close')
        else target = home()
      }
      if (!ui.panel && k === 'Enter') {
        active = true
        perform(story(ui.state).action)
      }
    },
    pause(v) {
      paused = v
      sound()
    },
    dispose() {
      host.cancel(frame)
      host.dispose()
    },
  }
}
