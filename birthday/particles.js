const colors = ['#ffc965', '#ff6299', '#bb9bff', '#6af1ff', '#ffead0']
const random = Math.random
export function createEffects(canvas) {
  const ctx = canvas.getContext('2d')
  let w,
    h,
    time = 0,
    events = [],
    sparks = [],
    wish = null
  function resize() {
    const d = Math.min(devicePixelRatio, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * d
    canvas.height = h * d
    ctx.scale(d, d)
  }
  function burst(x, y, multi = false) {
    const color = colors[Math.floor(random() * colors.length)]
    const size = Math.min(w, h) * 0.24
    for (let i = 0; i < 100; i++) {
      const a = i * 2.4,
        r = size * (0.1 + random() ** 0.5)
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * r,
        vy: Math.sin(a) * r,
        life: 0.7 + random() * 0.75,
        color: multi ? colors[i % colors.length] : color,
      })
    }
    if (sparks.length > 1400) sparks.splice(0, sparks.length - 1400)
  }
  function celebrate() {
    events = [0.22, 0.8, 0.39, 0.69, 0.48, 0.18, 0.86].map((x, i) => ({
      at: time + i * 0.37,
      x: x * w,
      y: (0.13 + random() * 0.28) * h,
    }))
  }
  let dirty = false
  function draw(now, dt, still) {
    time = now
    if (!dirty && !sparks.length && !events.length && !wish) return
    ctx.clearRect(0, 0, w, h)
    dirty = !!(sparks.length || events.length || wish)
    ctx.globalCompositeOperation = 'lighter'
    while (events[0]?.at <= time) {
      const { x, y } = events.shift()
      burst(x, y)
    }
    ctx.lineCap = 'round'
    for (const p of sparks) {
      p.life -= dt
      ctx.strokeStyle = p.color
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      p.x += p.vx * dt * 1.9
      p.y += p.vy * dt * 1.9
      p.vx *= Math.exp(-dt * 2)
      p.vy = p.vy * Math.exp(-dt * 2) + dt * 80
      ctx.lineTo(p.x + p.vx * 0.055, p.y + p.vy * 0.055)
      for (const line of [7, 1.8]) {
        ctx.lineWidth = line
        ctx.globalAlpha = Math.min(1, Math.max(0, p.life * 1.4)) * (line > 2 ? 0.14 : 0.95)
        ctx.stroke()
      }
    }
    sparks = sparks.filter((p) => p.life > 0)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    if (wish) {
      const elapsed = time - wish.at
      const y = h * (0.55 - (still ? 0 : 0.042 * elapsed * elapsed))
      ctx.save()
      ctx.translate(w / 2, y)
      ctx.textAlign = 'center'
      ctx.font = '600 ' + Math.min(25, w * 0.048) + 'px system-ui'
      ctx.shadowColor = '#70294a'
      ctx.shadowBlur = 7
      ctx.fillStyle = '#fff6d7'
      ctx.globalAlpha = Math.min(1, elapsed * 3, Math.max(0, (3.2 - elapsed) * 2))
      const chars = Array.from(wish.text)
      const lines = Math.ceil(chars.length / 16)
      for (let i = 0; i < lines; i++)
        ctx.fillText(chars.slice(i * 16, i * 16 + 16).join(''), 0, (i - lines / 2) * 30, w * 0.9)
      ctx.restore()
      if (elapsed > 3.2) {
        wish = null
        burst(w / 2, y, true)
      }
    }
  }
  return {
    resize,
    burst,
    celebrate,
    draw,
    wish(text) {
      wish = { text, at: time }
    },
  }
}
