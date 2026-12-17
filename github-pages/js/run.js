import { act, advance, clamp, newGame } from './game.js'
import { scene, story } from './story.js'
import { painter } from './paint.js'
import { buildPlace } from './places.js'
import { clear, approach, walk, spawn, view, project, sight } from './explore.js'
import { renderer } from './render.js'

export const saveKey = 'salary3000-v1'
export function run(canvas, host) {
  const ctx = canvas.getContext('2d')
  const paint = painter(ctx)
  const ui = {
    hits: [],
    images: {},
    state: newGame(),
    page: 0,
    stick: { dx: 0, dy: 0 },
    gaze: { dx: 0, dy: 0 },
  }
  const pointers = new Map(),
    keys = new Set()
  const makeRenderer = () => renderer(host.world, host.composite ? canvas : null)
  let graphics = makeRenderer()
  let active = false,
    paused = false,
    frame,
    last = 0,
    scale = 1,
    music = 0
  let transition,
    world,
    cam,
    route,
    location,
    dirty = true,
    look
  function release() {
    pointers.clear()
    keys.clear()
    route = null
    look = undefined
    for (const stick of [ui.stick, ui.gaze]) {
      stick.dx = stick.dy = 0
      stick.pid = undefined
    }
    ui.pressed = null
    dirty = true
  }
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
      dirty = true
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
    const density = Math.min(dpr, host.composite ? 1.6 : 2, 2200 / Math.max(width, height))
    const factor = Math.min(density, 1440 / Math.max(width, height))
    host.world.width = Math.floor(width * factor)
    host.world.height = Math.floor(height * factor)
    release()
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
        : ['room', 'flat', 'lounge'].includes(n)
          ? 'room'
          : ['metro', 'taxi', 'station', 'platform'].includes(n)
            ? 'train'
            : ['office', 'lobby', 'pantry'].includes(n) && s.phase !== 'overtime'
              ? 'office'
              : null
    host.loop(
      active && !paused && !s.muted ? kind : null,
      kind === 'room'
        ? s.flat || s.event === 5 || s.used.includes('quiet')
          ? 0.04
          : n === 'lounge'
            ? clamp((s.cold ? 0.68 : 0.48) - 0.059 * Math.hypot(cam.x + 1.28, cam.z + 1.56), 0.07, 0.48)
            : clamp(0.21 + ((cam.x - 1) * 0.16 + (2 - cam.z) * 0.062) * 0.75, 0.07, 0.5)
        : 0.22,
    )
  }
  function draw() {
    if (!ui.w || paused) return
    dirty = false
    const { w, h } = ui
    const camera = view(cam, w, h)
    const info = story(ui.state)
    ui.signs = []
    for (const sign of world.signs) {
      const pos = project(camera, sign.point, w, h)
      if (pos && pos.distance > 1 && sign.point[2] < cam.z && sight(world, cam, sign.point)) {
        const size = clamp((h * 0.158) / camera.sy / pos.depth, 9, 42)
        ui.signs.push({
          ...pos,
          size,
          label: sign.label,
          width: (sign.width * w * 0.42) / camera.sx / pos.depth,
        })
      }
    }
    ui.markers = []
    ui.closest = null
    let best = Infinity
    for (const [key, label, id, sym, hidden] of transition ? [] : info.spots) {
      const point = world.points[key]
      const pos = project(camera, point, w, h)
      if (!pos || pos.x < 7 || pos.x > w - 7 || pos.y < 0 || pos.y > h || !sight(world, cam, point)) continue
      const close = pos.distance < 1.85
      if (hidden && !close) continue
      const marker = { ...pos, label, id, sym, close, key }
      ui.markers.push(marker)
      const d = Math.hypot(pos.x - w / 2, pos.y - h / 2)
      if (close && d < best) {
        best = d
        ui.closest = marker
      }
    }
    ui.moving = !!route
    ctx.clearRect(0, 0, w + 1, h + 1)
    paint(ui, Date.now())
    graphics.draw(world, camera)
    host.qr(ui.qr, scale)
    host.ready()
    sound()
  }
  function follow(key) {
    const item = story(ui.state).spots.find((row) => row[0] === key)
    const id = key === 'ready' ? 'ready' : item?.[2]
    if (!id) return
    travel(key === 'ready' ? 'hall' : key, id)
  }
  function travel(key, id) {
    const point = world.points[key]
    if (Math.hypot(cam.x - point[0], cam.z - point[2]) < 1.85 && sight(world, cam, point)) {
      interact(key, id)
      return
    }
    const path = approach(world, cam, point)
    if (!path) notify('这里过不去，换个位置试试。')
    else route = { key, id, point, path }
    dirty = true
  }
  function interact(key, id) {
    const s = ui.state
    const door = world.doors[key]
    if (!door || id.startsWith('@') || (id === 'wake' && s.day === 1 && s.month === 1)) {
      perform(id)
      return
    }
    release()
    if (!s.muted) host.tap()
    const point = world.points[key]
    transition = { door, action: id, t: 0, yaw: Math.atan2(point[0] - cam.x, cam.z - point[2]) }
    dirty = true
  }
  function update(dt) {
    if (transition) {
      const a = transition
      a.t = Math.min(1, a.t + dt / 0.55)
      const f = a.t * a.t * (3 - 2 * a.t)
      world.opening = { id: a.door.id, gap: a.door.width * f }
      if (!ui.state.slow) {
        const delta = a.yaw - cam.yaw
        cam.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 10)
      }
      ui.fade = Math.max(0, (a.t - 0.65) / 0.35)
      dirty = true
      if (a.t === 1) {
        transition = null
        world.opening = null
        ui.fade = 0
        perform(a.action)
      }
      return
    }
    const side = Number(keys.has('d')) - Number(keys.has('a')) + ui.stick.dx
    const forward = Number(keys.has('w')) - Number(keys.has('s')) - ui.stick.dy
    const turn = Number(keys.has('arrowright')) - Number(keys.has('arrowleft')) + ui.gaze.dx
    const tilt = Number(keys.has('arrowup')) - Number(keys.has('arrowdown')) - ui.gaze.dy * 0.76
    if (side || forward || turn || tilt) {
      route = null
      cam.yaw += turn * dt * 2.2
      cam.pitch = clamp(cam.pitch + tilt * dt * 1.8, -1.18, 1.13)
      dirty = true
    }
    if (route) {
      const { point, path, id, key } = route
      const target = Math.atan2(point[0] - cam.x, cam.z - point[2])
      const angle = target - cam.yaw
      cam.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * Math.min(1, dt * 8)
      const dist = Math.hypot(point[0] - cam.x, point[2] - cam.z)
      cam.pitch +=
        (Math.atan2(point[1] - cam.height - (key === 'jie' ? 0.43 : 0), dist) - cam.pitch) *
        Math.min(1, dt * 7)
      dirty = true
      if (!path.length) {
        route = null
        if (dist < 1.85) interact(key, id)
        return
      }
      let remaining = dt * 2.35
      while (remaining > 0 && path.length) {
        const dx = path[0].x - cam.x,
          dz = path[0].z - cam.z
        const len = Math.hypot(dx, dz)
        const step = Math.min(len, remaining)
        const t = len ? step / len : 1
        cam.x += dx * t
        cam.z += dz * t
        if (t === 1) path.shift()
        cam.step += step * 6.5
        remaining -= step
      }
      cam.bob = ui.state.slow ? 0 : Math.sin(cam.step) * 0.024
    } else if (side || forward || cam.bob) {
      walk(world, cam, side, forward, dt, ui.state.slow)
      if (Math.abs(cam.bob) < 0.0003) cam.bob = 0
      dirty = true
    }
  }
  function tick() {
    const now = Date.now()
    if (!paused && now > last) {
      if (!ui.panel) update(Math.min(0.075, (now - last) / 1000))
      last = now
      if (ui.notice && now >= ui.until) {
        ui.notice = null
        dirty = true
      }
      if (music && now >= music) {
        music = 0
        sound()
      }
      if (dirty) draw()
    }
    frame = host.frame(tick)
  }
  const panels = { salary: 'salary', summary: 'summary', boss: 'boss' }
  function focus() {
    const s = ui.state
    const key = s.flat && scene(s) === 'flat' && s.clock >= 1080 ? 'flatNight' : scene(s)
    if (location !== key) {
      const keep = location === 'office' && key === 'late'
      world = buildPlace(key, s)
      // On leaving a storefront, stay on its side of the crossing.
      if (key === 'street' && (location === 'shop' || location === 'station')) {
        const [x, , z] = world.points[location]
        world.start = [x, z + 1.78, location === 'shop' ? 1.36 : -1.36, -0.08]
      }
      if (!keep) cam = spawn(world)
      location = key
    }
    release()
    if (panels[s.phase]) ui.panel = panels[s.phase]
  }
  function perform(id) {
    const s = ui.state
    if (id === 'ignore' || !id || transition) return
    if (id === 'ready' && ui.panel === 'salary') {
      ui.panel = null
      follow('ready')
      return
    }

    if (id === 'stopPath') {
      route = null
      dirty = true
      return
    }
    route = null
    if (id === 'rush' && ui.panel === 'rush') {
      ui.panel = null
      travel('outside', 'rush')
      return
    }
    if (id.startsWith('spot:')) {
      ui.panel = null
      follow(id.slice(5))
      return
    }
    ui.notice = ''
    const before = s.phase,
      area = s.area
    if (!s.muted && id !== 'mute') host.tap()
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
        location = null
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
        if ((id === 'latte' || id === 'brew') && s.area === 'pantry') world = buildPlace('pantry', s)
        if (id === 'wipe' || id === 'fight' || id === 'argue') {
          const next = buildPlace('lounge', s)
          if (clear(next, cam.x, cam.z)) world = next
        }
        if (msg) notify(msg)
        if (['move', 'promote'].includes(id)) ui.panel = 'summary'
      }
      if (area !== s.area || before !== ui.state.phase || id.startsWith('auto') || id === 'move') focus()
      if (['done', 'wrong'].includes(id) && s.phase === before && s.tasks > 0) ui.panel = 'work'
    }
    if (ui.panel) release()
    save()
    draw()
  }
  function hit(x, y) {
    for (let i = ui.hits.length - 1; i >= 0; i--) {
      const b = ui.hits[i]
      if (x >= b.x && y >= b.y && x <= b.x + b.width && y <= b.y + b.height) return b.id
    }
  }
  function input(type, px, py, pid = 0) {
    if (transition) return
    const x = px / scale,
      y = py / scale,
      id = hit(x, y)
    if (id !== ui.hover) {
      ui.hover = id
      dirty = true
    }
    if (type === 'down') {
      active = true
      sound()
      const finger = { x, y, id, moved: false }
      pointers.set(pid, finger)
      const stick = id === 'stick' ? ui.stick : id === 'gaze' ? ui.gaze : null
      if (stick) {
        if (stick.pid !== undefined) return id
        stick.pid = pid
        finger.stick = stick
        route = null
      } else if (!ui.panel && look === undefined) look = pid
      ui.pressed = id
      dirty = true
    }
    const pointer = pointers.get(pid)
    if (!pointer) return id
    if (type === 'down' || type === 'move') {
      if (pointer.stick) {
        const stick = pointer.stick
        const dx = x - stick.x,
          dy = y - stick.y,
          distance = Math.hypot(dx, dy)
        // Keep a small resting zone and allow fine aiming near the centre.
        const amount = clamp((distance / stick.r - 0.09) / 0.91, 0, 1)
        const speed = stick === ui.gaze ? amount * (0.42 + 0.58 * amount) : amount
        stick.dx = distance ? (dx * speed) / distance : 0
        stick.dy = distance ? (dy * speed) / distance : 0
        dirty = true
      } else if (type === 'move') {
        const dx = x - pointer.x,
          dy = y - pointer.y
        if (Math.hypot(dx, dy) > 5) {
          pointer.moved = true
          if (ui.pressed === pointer.id) ui.pressed = null
        }
        if (pointer.moved && pid === look && !ui.panel) {
          route = null
          cam.yaw += (dx * 3.18) / Math.min(750, ui.w)
          cam.pitch = clamp(cam.pitch - (dy * 2.22) / ui.h, -1.18, 1.13)
          pointer.x = x
          pointer.y = y
          dirty = true
        }
      }
    } else {
      pointers.delete(pid)
      ui.pressed = null
      dirty = true
      if (pid === look) look = undefined
      if (pointer.stick) {
        pointer.stick.pid = undefined
        pointer.stick.dx = pointer.stick.dy = 0
      } else if (
        type === 'up' &&
        !pointer.moved &&
        id &&
        id === pointer.id &&
        id !== 'stick' &&
        id !== 'gaze'
      )
        perform(id)
    }
    return id
  }
  load('icon')
  focus()
  tick()
  return {
    input,
    resize,
    release,
    key(k, down = true) {
      if (transition) return
      k = k.toLowerCase()
      if (!down) {
        keys.delete(k)
        return
      }
      if (k === 'escape') {
        if (ui.panel) perform('close')
        else {
          release()
          cam = spawn(world)
        }
      } else if (!ui.panel) {
        active = true
        if (k === 'enter') perform(story(ui.state).action)
        else if (k === 'e' && ui.closest) interact(ui.closest.key, ui.closest.id)
        else keys.add(k)
      }
    },
    restore() {
      graphics = makeRenderer()
      paused = false
      dirty = true
    },
    pause(v) {
      paused = v
      release()
      sound()
    },
    dispose() {
      host.cancel(frame)
      host.dispose()
      graphics.dispose()
    },
  }
}
