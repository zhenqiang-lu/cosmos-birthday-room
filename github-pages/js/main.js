import { run } from './run.js'

export function mountGame(canvas, base) {
  const asset = typeof base === 'function' ? base : (file) => base + file
  const sounds = {}
  let playing = null,
    dialog,
    qr
  function audio(name) {
    if (!sounds[name]) sounds[name] = new Audio(asset('audio/' + name + '.wav'))
    return sounds[name]
  }
  function prompt(name, done) {
    dialog = document.createElement('dialog')
    dialog.innerHTML =
      '<form method="dialog"><label>我叫什么名字？<input maxlength="8" autocomplete="off" /></label><div><button value="cancel">返回</button><button value="ok" type="submit">就叫这个</button></div></form>'
    const input = dialog.querySelector('input')
    input.value = name
    dialog.querySelector('form').onsubmit = (e) => {
      e.preventDefault()
      dialog.close(e.submitter?.value || 'ok')
    }
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault()
        dialog.close('ok')
      }
    }
    dialog.onclose = () => {
      const confirmed = dialog.returnValue === 'ok'
      dialog.remove()
      dialog = null
      done(confirmed ? input.value : null)
    }
    document.body.append(dialog)
    dialog.showModal()
    input.select()
  }
  const status = canvas.parentElement.querySelector('[role="status"]')
  let left = 0,
    top = 0
  const world = document.createElement('canvas')
  world.className = 'world'
  world.setAttribute('aria-hidden', 'true')
  canvas.before(world)
  const game = run(canvas, {
    world,
    asset,
    prompt,
    load: (k) => localStorage.getItem(k),
    save: (k, v) => localStorage.setItem(k, v),
    frame: (fn) => requestAnimationFrame(fn),
    cancel: (id) => cancelAnimationFrame(id),
    image: () => new Image(),
    ready() {
      if (status) status.hidden = true
    },
    tap() {
      const a = audio('tap')
      a.volume = 0.35
      a.currentTime = 0
      a.play().catch(() => {})
    },
    loop(key, volume) {
      const next = key ? audio(key) : null
      if (next) next.volume = volume
      if (next === playing) return
      playing?.pause()
      playing = next
      if (next) {
        next.loop = true
        next.play().catch(() => {})
      }
    },
    qr(data, scale) {
      if (!data) {
        qr?.remove()
        qr = null
        return
      }
      if (!qr) {
        qr = new Image()
        qr.alt = data.panel === 'support' ? '微信自愿打赏码' : '开发者微信二维码'
        qr.src = asset(data.panel + '.jpg')
        canvas.parentElement.append(qr)
      }
      const { ix, iy, iw, ih } = data
      qr.style.cssText =
        'position:absolute;left:' +
        (left + ix * scale) +
        'px;top:' +
        (top + iy * scale) +
        'px;width:' +
        iw * scale +
        'px;height:' +
        ih * scale +
        'px'
    },
    dispose() {
      for (const a of Object.values(sounds)) a.pause()
      world.remove()
      dialog?.remove()
      qr?.remove()
    },
  })
  function size() {
    const style = getComputedStyle(canvas)
    left = parseFloat(style.paddingLeft)
    top = parseFloat(style.paddingTop)
    game.resize(
      canvas.clientWidth - left - parseFloat(style.paddingRight),
      canvas.clientHeight - top - parseFloat(style.paddingBottom),
      devicePixelRatio,
    )
  }
  size()
  const ctrl = new AbortController()
  const on = (el, k, fn) => el.addEventListener(k, fn, { signal: ctrl.signal })
  on(window, 'resize', size)
  on(document, 'visibilitychange', () => game.pause(document.hidden))
  on(window, 'keydown', (e) => {
    if (!dialog && !e.repeat) game.key(e.key)
  })
  on(window, 'keyup', (e) => game.key(e.key, false))
  on(window, 'blur', () => game.release())
  on(canvas, 'lostpointercapture', (e) => game.input('cancel', 0, 0, e.pointerId))
  on(world, 'webglcontextlost', (e) => {
    e.preventDefault()
    game.pause(true)
  })
  on(world, 'webglcontextrestored', () => game.restore())
  for (const type of ['down', 'move', 'up', 'cancel']) {
    on(canvas, 'pointer' + type, (e) => {
      if (e.button > 0) return
      if (type === 'down') canvas.setPointerCapture(e.pointerId)
      const hit = game.input(type, e.clientX - left, e.clientY - top, e.pointerId)
      canvas.style.cursor = hit ? 'pointer' : e.buttons ? 'grabbing' : 'grab'
    })
  }
  return () => {
    ctrl.abort()
    game.dispose()
  }
}
