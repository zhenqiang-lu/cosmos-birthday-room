import { clamp, clear, connected, distance, height, initialItems, names, obstacles, route, shore } from './world.js'

export const seaWarning = '前方海面太远，无法继续前进'
const { sin, cos } = Math
export function cameraFor(player, w, h, bob = 0) {
  const { x, z, yaw, pitch } = player
  const s = sin(yaw), c = cos(yaw), a = sin(pitch), b = cos(pitch)
  // Column-major world-to-camera transform, with positive depth ahead.
  const eye = new Float32Array([x, height(x, z) + 1.54 + bob, z])
  const matrix = new Float32Array([c, -s*a, s*b, 0, b, a, s, c*a, -c*b])
  const sy = Math.max(0.63, 0.54 * h / w), sx = sy * w / h
  function project(p, dy) {
    const dx = p.x - x, dz = p.z - z, y = height(p.x,p.z) + dy - eye[1]
    const f = s*dx - c*dz, depth = b*f + a*y
    if (depth < 0.08) return null
    const u = (dx*c + dz*s) / (sx * depth), v = (b*y - a*f) / (sy * depth)
    if (Math.abs(u) > 1.45 || Math.abs(v) > 1.5) return null
    return { x: (1 + u) * w / 2, y: (1 - v) * h / 2, depth }
  }
  function groundAt(u, v) {
    const rx = (2*u/w - 1)*sx, ry = (1 - 2*v/h)*sy
    const dx = c*rx + s*(b - a*ry), dz = s*rx - c*(b - a*ry), dy = a + ry*b
    for (let t = 0.05; t < 55; t += 0.07) {
      const p = { x: x + dx*t, z: z + dz*t }
      if (eye[1] + dy*t <= Math.max(0, height(p.x,p.z))) return p
    }
    return null
  }
  return { eye, matrix, sy, sx, project, groundAt }
}

// Test the actual line of sight, so a low stone need not hide objects behind it.
function visible(player, item, eyeY, lift) {
  const dx = item.x - player.x, dz = item.z - player.z
  const y = height(item.x,item.z) + lift
  const len2 = dx*dx + dz*dz
  for (const o of obstacles) {
    const t = ((o.x-player.x)*dx + (o.z-player.z)*dz) / len2
    if (t <= 0 || t >= 1) continue
    const d = Math.hypot(player.x + t*dx - o.x, player.z + t*dz - o.z)
    if (d < o.r && eyeY + t*(y-eyeY) < height(o.x,o.z) + o.h) return false
  }
  return true
}

export default class Game {
  constructor(sound, save) {
    this.sound = sound
    this.save = save
    this.player = { x: 0, z: 6, yaw: -0.29, pitch: -0.205 }
    this.items = initialItems()
    this.bag = []
    this.selected = 0
    this.path = []
    this.time = this.stride = this.bob = 0
    this.toast = ''
    this.open = false
    this.keys = {}
    this.stop()
  }
  stop() {
    this.stick = { x: 0, y: 0 }
    this.path = []
    this.keys = {}
  }
  message(text) {
    this.toast = text
    this.expires = this.time + 1.65
  }
  turn(dx, dy, h) {
    this.player.yaw += dx * 2.1 / h
    this.player.pitch = clamp(this.player.pitch - dy * 1.9 / h, -1.47, 1.32)
  }
  showHelp() {
    this.stop()
    this.open = this.help = true
    this.toast = ''
  }
  closePanel() {
    this.open = this.help = false
    this.toast = ''
  }
  inventory() {
    this.stop()
    if (this.open) return this.closePanel()
    this.open = true
    this.toast = ''
    if (!this.bag.some(it => it.type === this.selected)) {
      this.selected = this.bag.length ? this.bag[0].type : 0
    }
  }
  take(it) {
    if (!it || !this.near.includes(it) || !this.items.includes(it)) return
    this.items.splice(this.items.indexOf(it), 1)
    this.bag.push({ id: it.id, type: it.type })
    this.selected = it.type
    this.focus = null
    this.path = []
    this.message('已拾取 · ' + names[it.type])
    this.sound.play('pick')
    this.save()
  }
  drop() {
    const index = this.bag.findIndex(it => it.type === this.selected)
    if (index < 0) return
    const p = this.player
    for (const d of [2.05, 1.6, 1.17, 0.78]) {
      for (const a of [0, -0.32, 0.32, -0.65, 0.65, -0.98, 0.98]) {
        const q = { x: p.x + sin(p.yaw+a)*d, z: p.z - cos(p.yaw+a)*d }
        if (!clear(q, 0.44) || this.items.some(it => distance(q,it) < 0.69)) continue
        if (!connected(p, q, 0.08)) continue
        const it = this.bag.splice(index,1)[0]
        this.items.push({ ...it, ...q, angle: p.yaw, landing: this.time + 0.22 })
        this.inventory()
        const angle = Math.atan2(height(q.x,q.z)+0.1-this.camera.eye[1],d)
        p.pitch = clamp(p.pitch, angle-0.26, angle+0.42)
        this.message('已放下 · ' + names[it.type])
        this.sound.play('drop')
        this.save()
        return
      }
    }
    this.message('前方空间不足，换个方向试试')
  }
  tap(x, y, w, h) {
    const item = this.near.filter(it => distance2d(it.screen, { x,y }) < Math.max(32, h * 0.1))
      .sort((a,b) => distance2d(a.screen,{x,y}) - distance2d(b.screen,{x,y}))[0]
    if (item) return this.take(item)
    const dest = this.camera.groundAt(x,y)
    if (!dest) return
    this.path = []
    if (shore(dest.x,dest.z) < 0.45) return this.message(seaWarning)
    if (!clear(dest)) return this.message('这里有障碍物')
    this.path = route(this.player, dest)
    if (!this.path.length) this.message('这里暂时无法到达')
  }
  move(dt) {
    const p = this.player, k = this.keys
    const side = this.stick.x + (k.d ? 1 : 0) - (k.a ? 1 : 0)
    const front = -this.stick.y + (k.w ? 1 : 0) - (k.s ? 1 : 0)
    const len = Math.hypot(side, front)
    let dx = 0, dz = 0
    if (len > 0.085) {
      this.path = []
      const step = 2.95 * dt / Math.max(1, len)
      dx = (cos(p.yaw)*side + sin(p.yaw)*front)*step
      dz = (sin(p.yaw)*side - cos(p.yaw)*front)*step
    } else if (this.path.length) {
      const q = this.path[0], d = distance(p,q)
      const f = Math.min(1, dt * 2.78 / Math.max(0.001,d))
      dx = (q.x-p.x)*f
      dz = (q.z-p.z)*f
      if (f === 1) this.path.shift()
    }
    const next = { x: p.x+dx, z: p.z+dz }
    if (shore(next.x,next.z) < 0.45) this.message(seaWarning)
    if (!clear(next)) {
      this.path = []
      // Slide along a blocked axis instead of freezing the joystick.
      if (clear({ x: next.x, z: p.z })) dz = 0
      else if (clear({ x: p.x, z: next.z })) dx = 0
      else dx = dz = 0
    }
    p.x += dx
    p.z += dz
    const stride = Math.hypot(dx,dz)
    this.stride += stride * 3.4
    this.bob += ((stride ? 0.024*sin(this.stride) : 0) - this.bob) * Math.min(1,dt*14)
  }
  update(dt, w, h) {
    this.time += dt
    if (this.time > this.expires) this.toast = ''
    if (!this.open) this.move(Math.min(dt, 0.066))
    this.camera = cameraFor(this.player, w, h, this.bob)
    this.near = []
    for (const it of this.items) {
      const lift = it.type === 4 ? 0.32 : 0.1
      const s = it.screen = this.camera.project(it, lift)
      if (!s || this.open || s.x < 0 || s.x > w || s.y < 0 || s.y > h ||
        this.time < it.landing || distance(this.player,it) > 3.28) continue
      if (visible(this.player,it,this.camera.eye[1],lift)) this.near.push(it)
    }
    const center = { x: w / 2, y: h / 2 }
    this.near.sort((a,b) => distance2d(a.screen,center) - distance2d(b.screen,center))
    this.focus = this.near[0]
  }
}

function distance2d(a,b) {
  return Math.hypot(a.x-b.x,a.y-b.y)
}
