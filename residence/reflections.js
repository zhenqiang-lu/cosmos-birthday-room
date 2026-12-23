import * as T from 'three'

// Project the reflected eye through the four actual corners of each mirror.
// The frustum starts just beyond the glass, so walls behind it cannot occlude
// the reflection. The result also stays valid across all tiles of a still.
export function reflections(renderer, scene, compact) {
  const panels = []
  function panel(position, yaw, w, h, brightness) {
    const center = new T.Vector3(...position)
    const normal = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    const right = new T.Vector3(-normal.z, 0, normal.x)
    const size = compact ? 512 : 1024
    const target = new T.WebGLRenderTarget(size, Math.round((size * h) / w), { type: T.HalfFloatType })
    target.texture.repeat.x = -1
    target.texture.offset.x = 1
    const mirror = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: target.texture, color: new T.Color().setScalar(brightness) }),
    )
    mirror.position.copy(center)
    mirror.rotation.y = yaw
    scene.add(mirror)
    panels.push({ mirror, center, normal, right, target, w, h, last: new T.Vector3(Infinity, 0, 0) })
  }
  panel([4.37, 1.453, 6.342], 0, 2.211, 1.237, 0.047)
  panel([4.414, 1.876, 1.612], Math.PI / 2, 1.062, 1.221, 0.82)
  panel([16.207, 1.876, 2.422], -Math.PI / 2, 1.262, 1.221, 0.82)

  const virtual = new T.PerspectiveCamera()
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4()
  function update(camera, white, force) {
    for (const { mirror } of panels) mirror.visible = false
    if (white) return
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    const visible = []
    for (const { mirror, center, normal, right, target, w, h, last } of panels) {
      const delta = camera.position.clone().sub(center)
      const distance = delta.dot(normal)
      if (distance <= 0.03 || delta.length() > (w > 2 ? 12 : 3.3)) continue
      mirror.updateMatrixWorld()
      if (!frustum.intersectsObject(mirror)) continue
      visible.push(mirror)
      if (!force && last.distanceTo(camera.position) < 0.025) continue
      virtual.position.copy(camera.position).addScaledVector(normal, -2 * distance)
      virtual.lookAt(virtual.position.clone().add(normal))
      const x = -delta.dot(right),
        y = -delta.y
      const near = distance + 0.006,
        s = near / distance
      virtual.projectionMatrix.makePerspective(
        (x - w / 2) * s,
        (x + w / 2) * s,
        (y + h / 2) * s,
        (y - h / 2) * s,
        near,
        80,
      )
      virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert()
      renderer.setRenderTarget(target)
      renderer.render(scene, virtual)
      renderer.setRenderTarget(null)
      last.copy(camera.position)
    }
    for (const mirror of visible) mirror.visible = true
  }
  return {
    update,
    dispose() {
      for (const { mirror, target } of panels) {
        mirror.geometry.dispose()
        mirror.material.dispose()
        target.dispose()
      }
    },
  }
}
