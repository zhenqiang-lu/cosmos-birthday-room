import * as T from 'three'

export const tau = 2 * Math.PI
export const { cos, sin, pow, sqrt } = Math
export const polar = (a, r, y) => [sin(a) * r, y, cos(a) * r]

// Closed rings share vertices across the seam, also on the twisted cream and icing.
export function surface(sides, rows, point, open = false) {
  const positions = [],
    indices = [],
    colors = []
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < sides; i++) {
      const [x, y, z, r = 1, g = r, b = r] = point((tau * i) / sides, j / rows, j)
      positions.push(x, y, z)
      colors.push(r, g, b)
      if (j === rows || (open && i === sides - 1)) continue
      const k = j * sides + i,
        next = j * sides + ((i + 1) % sides)
      indices.push(k, next, k + sides, next, next + sides, k + sides)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('tint', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function lathe(profile, sides = 128) {
  return surface(sides, profile.length - 1, (a, t, i) => {
    const [r, y, ...tint] = profile[i]
    return [...polar(a, r, y), ...tint]
  })
}

export function tube(path, radius, steps = 32) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p))), steps, radius, 8)
}

// Puffy moulded sugar shapes. The outline recedes into a soft bevel on both faces.
export function charm(heart = false) {
  return surface(100, 20, (a, t) => {
    const r = sin(t * Math.PI),
      z = cos(t * Math.PI)
    if (heart) {
      const y = (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a) + 2) / 16
      return [r * pow(sin(a), 3), r * y, z * 0.5]
    }
    const star = r * (0.78 + 0.19 * cos(5 * a) + 0.03 * cos(10 * a))
    return [sin(a) * star, cos(a) * star, z * 0.39]
  })
}

// Hand-painted studio lighting in display space. The gloss channel controls
// the reflections from two softboxes, strongest on foil and sugar pearls.
export function studio() {
  const material = new T.ShaderMaterial({
    uniforms: { candlelight: { value: 1 } },
    vertexShader: `
      attribute vec3 tint;
      attribute float gloss;
      varying vec3 n, paint, local;
      varying float shine;
      void main() {
        n = normalMatrix * mat3(instanceMatrix) * (normal / vec3(
          dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz),
          dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz),
          dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));
        paint = instanceColor * tint;
        shine = gloss;
        local = (instanceMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(local, 1.);
      }`,
    fragmentShader: `
      varying vec3 n, paint, local;
      varying float shine;
      uniform float candlelight;
      void main() {
        vec3 N = normalize(n);
        float light = dot(N, normalize(vec3(-.48,.82,.6)));
        float edge = pow(1.-max(0.,N.z), 3.);
        float up = smoothstep(-.65, .94, light);
        vec3 col = paint * mix(vec3(.68,.51,.75), vec3(1.,.965,.91), up);
        col += vec3(.16,.07,.095) * max(0.,-N.y);
        col += vec3(.17,.105,.23) * max(0.,N.x) * (1.-up);
        col += mix(vec3(.46,.26,.36),vec3(1.,.87,.53),smoothstep(-.5,.82,N.y)) * edge * .47;
        vec3 L = vec3(0.,1.95,0.)-local;
        col += candlelight * vec3(.23,.088,.01)*max(0.,dot(N,normalize(L)))/(1.+dot(L,L)*2.);
        float key = max(0.,dot(N, normalize(vec3(-.44,.56,.76))));
        float fill = max(0.,dot(N, normalize(vec3(.8,.38,.46))));
        col += shine*(vec3(1.,.92,.83)*(pow(key,85.)+.29*pow(key,8.))
                          +vec3(.52,.51,.69)*pow(fill,46.));
        if (shine > .85) {
          col += vec3(.99,.84,.71) * smoothstep(.84,.88,-N.x) * smoothstep(-.55,.04,N.y)*.52;
          col += vec3(1.,.65,.67) * pow(max(0.,dot(N, normalize(vec3(.22,-.88,.47)))), 16.)*.3;
          col += vec3(.62,.51,.65)*pow(max(0.,dot(N, normalize(vec3(.87,-.16,.47)))), 68.);
        }
        gl_FragColor=sRGBTransferEOTF(vec4(col,1.));
      }`,
  })
  material.defaultAttributeValues.tint = [1, 1, 1]
  return material
}

// Repeated decorations share one draw call per shape, regardless of colour.
export function batch(material) {
  const sets = new Map()
  const ball = new T.SphereGeometry(1, 12, 8)
  function add(shape, color, position = [0, 0, 0], scale = 1, rotation = [0, 0, 0], gloss = 0.22) {
    if (!sets.has(shape)) sets.set(shape, [])
    const object = new T.Object3D()
    object.position.set(...position)
    object.scale.set(...(typeof scale === 'number' ? [scale, scale, scale] : scale))
    object.rotation.set(...rotation)
    object.updateMatrix()
    sets.get(shape).push({ matrix: object.matrix, color, gloss })
  }
  function finish() {
    const group = new T.Group()
    for (const [shape, copies] of sets) {
      const mesh = new T.InstancedMesh(shape, material, copies.length)
      const highlights = []
      copies.forEach(({ matrix, color, gloss }, index) => {
        mesh.setMatrixAt(index, matrix)
        mesh.setColorAt(index, new T.Color(color).convertLinearToSRGB())
        highlights.push(gloss)
      })
      shape.setAttribute('gloss', new T.InstancedBufferAttribute(new Float32Array(highlights), 1))
      group.add(mesh)
    }
    return group
  }
  return { add, ball, finish }
}
