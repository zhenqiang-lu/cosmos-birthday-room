import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const { sin, cos, PI } = Math
export const tau = PI * 2
const v = (p) => new T.Vector3(...p)
const ease = (x, p) => Math.sign(x) * Math.abs(x) ** p

// Weld the edge normals on a subdivided panel while keeping the UV seams.
// Intermediate samples on the flat parts carry the indirect lighting bake.
function panel(d, r, spacing) {
  r = Math.min(r, Math.min(...d) * 0.495)
  const edge = r > 0.04 ? 4 : r > 0.008 ? 2 : r > 0 ? 1 : 0
  const count = d.map((n) => Math.ceil(n / spacing) + edge * 2)
  const geo = new T.BoxGeometry(...d, ...count)
  if (!r) return geo
  const { position, normal } = geo.attributes
  const half = d.map((n) => n / 2 - r)
  const p = new T.Vector3(),
    c = new T.Vector3()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i)
    for (let j = 0; j < 3; j++) {
      const x = p.getComponent(j),
        n = count[j]
      const a = Math.round((0.5 - Math.abs(x) / d[j]) * n * 2) * 0.5
      const value = a < edge ? half[j] + r * (1 - a / edge) : (half[j] * (n - 2 * a)) / (n - 2 * edge)
      p.setComponent(j, Math.sign(x) * value)
      c.setComponent(j, Math.sign(x) * Math.min(half[j], value))
    }
    p.sub(c).normalize()
    normal.setXYZ(i, p.x, p.y, p.z)
    c.addScaledVector(p, r)
    position.setXYZ(i, c.x, c.y, c.z)
  }
  return geo
}

export function surface(cols, rows, point, flip = false) {
  const points = [],
    index = [],
    uv = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      points.push(...point(i / cols, j / rows))
      uv.push(i / cols, j / rows)
      if (i === cols || j === rows) continue
      const a = j * (cols + 1) + i,
        b = a + cols + 1
      if (flip) index.push(a, b, a + 1, b, b + 1, a + 1)
      else index.push(a, a + 1, b, b, a + 1, b + 1)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

export function workshop() {
  const batches = [],
    emitters = []
  const groups = new Map(),
    transform = new T.Matrix4()
  const rotation = (rot) => new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot))
  function local(p, angle, build) {
    const saved = transform.clone()
    const m = typeof angle === 'number' ? new T.Matrix4().makeRotationY(angle) : rotation(angle)
    transform.multiply(m.setPosition(...p))
    build()
    transform.copy(saved)
  }
  function point(p) {
    return v(p).applyMatrix4(transform).toArray()
  }
  function emit(p, color, radius) {
    emitters.push([...point(p), ...color, radius])
  }
  function add(geo, key, p = [0, 0, 0], rot, project = true) {
    if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i))
    const { position, normal, uv } = geo.attributes
    if (project) {
      const u0 = p[0] * 0.92 + p[2] * 1.16,
        v0 = p[1] + p[0] * 0.33
      for (let i = 0; i < position.count; i++) {
        const u = Math.abs(normal.getX(i)) > 0.65 ? -position.getZ(i) : position.getX(i)
        const v = Math.abs(normal.getY(i)) > 0.65 ? position.getZ(i) : position.getY(i)
        uv.setXY(i, u + u0, v + v0)
      }
    }
    if (rot) geo.applyMatrix4(rotation(rot))
    geo.translate(...p)
    geo.applyMatrix4(transform)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(geo)
  }
  function box(p, d, key, r = 0, rot, spacing = 0.13) {
    add(panel(d, r, spacing), key, p, rot)
  }
  function oval(p, size, key, rot, segments = 24) {
    add(new T.SphereGeometry(1, segments, Math.ceil(segments * 0.65)).scale(...size), key, p, rot)
  }
  function tube(path, r, key, segments = 8, steps) {
    const curve = new T.CatmullRomCurve3(path.map(v))
    add(
      new T.TubeGeometry(
        curve,
        steps ?? (path.length === 2 ? 2 : Math.max(12, path.length * 2)),
        r,
        segments,
      ),
      key,
    )
  }
  function cyl(p, top, bot, h, key, rot, segments = 32) {
    add(new T.CylinderGeometry(top, bot, h, segments, Math.ceil(h / 0.22)), key, p, rot)
  }
  function turned(p, profile, key, segments = 48) {
    add(
      new T.LatheGeometry(
        profile.map(([r, y]) => new T.Vector2(r, y)),
        segments,
      ),
      key,
      p,
    )
  }
  function rod(a, b, r, key, rb = r, segments = 12) {
    const dir = v(b).sub(v(a))
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize())
    const mesh = new T.CylinderGeometry(rb, r, dir.length(), segments, Math.ceil(dir.length() / 0.3))
    mesh.applyQuaternion(q)
    add(mesh, key, v(a).lerp(v(b), 0.5).toArray())
  }
  function ring(p, r, t, key, rot = [PI / 2, 0, 0]) {
    add(new T.TorusGeometry(r, t, 8, Math.max(32, Math.ceil(110 * r))), key, p, rot)
  }
  // Upholstered blocks with a soft crown, pinched seams and a sewn welt.
  function cushion(p, d, key, rot = [0, 0, 0], welt = true, soft = 0.09) {
    local(p, rot, () => {
      const geo = panel(d, soft, 0.056)
      const { position } = geo.attributes
      for (let i = 0; i < position.count; i++) {
        const x = (position.getX(i) * 2) / d[0],
          y = (position.getY(i) * 2) / d[1],
          z = (position.getZ(i) * 2) / d[2]
        const ripple = 0.004 * sin(33 * x + 4 * y) * cos(25 * z - 3 * y)
        const lift = soft * 0.48 * (1 - x * x) * (1 - z * z) + ripple
        position.setY(i, position.getY(i) + y * lift)
        position.setX(i, position.getX(i) + 0.011 * x * (1 - y * y) * (1 - z * z))
        position.setZ(i, position.getZ(i) + 0.015 * z * (1 - y * y) * (1 - x * x))
      }
      geo.computeVertexNormals()
      add(geo, key)
      if (welt) {
        const path = []
        const r = Math.min(soft, d[1] * 0.495, d[0] * 0.495, d[2] * 0.495)
        for (let i = 0; i < 4; i++)
          for (let j = 0; j <= 6; j++) {
            const a = ((i + j / 6) * PI) / 2,
              b = ((i + 0.5) * PI) / 2
            path.push([
              Math.sign(cos(b)) * (d[0] / 2 - r) + r * 0.86 * cos(a),
              d[1] / 2 - r * 0.47,
              Math.sign(sin(b)) * (d[2] / 2 - r) + r * 0.86 * sin(a),
            ])
          }
        path.push(path[0])
        tube(path, 0.0035, key, 6, 100)
      }
    })
  }
  function pillow(p, w, h, key, angle = 0, tip = -0.27) {
    local(p, [tip, 0, angle], () => {
      const outline = (a) => [(ease(sin(a), 0.46) * w) / 2, (ease(cos(a), 0.46) * h) / 2]
      const geo = surface(56, 24, (u, t) => {
        const [x, y] = outline(u * tau),
          z = cos(PI * t),
          q = sin(PI * t) ** 0.55
        const r = q * (1 + 0.04 * sin(t * PI * 3) ** 2)
        const pinch = 0.018 * cos(x * 84 + y * 34 + t * 4) * q ** 9
        return [x * r, y * r, ease(z, 0.62) * (0.135 + pinch)]
      })
      // The UV seam meets at one physical point on either face.
      const normals = geo.attributes.normal
      for (let i = 0; i <= 56; i++) {
        normals.setXYZ(i, 0, 0, 1)
        normals.setXYZ(24 * 57 + i, 0, 0, -1)
      }
      add(geo, key)
      tube(
        Array.from({ length: 81 }, (_, i) => [...outline((i * tau) / 80).map((b) => b * 1.04), 0]),
        0.004,
        key,
        6,
      )
    })
  }
  function flush() {
    for (const [material, pieces] of groups) {
      const geometry = mergeGeometries(pieces)
      batches.push({ material, geometry })
    }
    groups.clear()
  }
  return {
    box,
    oval,
    tube,
    ring,
    cyl,
    turned,
    local,
    rod,
    flush,
    batches,
    add,
    emit,
    emitters,
    cushion,
    pillow,
    point,
  }
}
