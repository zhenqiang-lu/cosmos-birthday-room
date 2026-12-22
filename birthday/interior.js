import { occlusionVolume } from './occlusion.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { tube } from './geometry.js'

const vertexShader = `
attribute vec3 pigment;
attribute float finish;
attribute vec2 pattern;
varying vec2 tex;
varying vec3 color, world, facing;
varying float surface;
void main() {
  world = (modelMatrix * vec4(position,1.)).xyz;
  facing = mat3(modelMatrix) * normal;
  color = pigment;
  surface = finish;
  tex = pattern;
  gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
}`

// Keep local texture coordinates through modelling transforms, so the grain
// follows the joinery. The volume adds shadows from objects off screen too.
const fragmentShader = `
uniform sampler2D grain;
uniform highp sampler3D occlusion;
uniform vec3 dimensions,low;
uniform float light,candles,hearth;
varying vec2 tex;
varying vec3 color, world, facing;
varying float surface;
vec3 N,V;
float point(vec3 center,float spread) {
  vec3 d = center-world;
  return (.28+.72*max(0.,dot(N,normalize(d))))/(.22+spread*dot(d,d));
}
float highlight(vec3 center,float power){
  vec3 d=center-world;
  return pow(max(0.,dot(normalize(normalize(d)+V),N)),power)/(1.+.3*dot(d,d));
}
float weave(vec2 p){
  return (sin(p.x*955.)*sin(p.y*1050.)) * (1.-smoothstep(.001,.005,length(fwidth(p))));
}
float damask(vec2 p) {
  vec2 q=fract(p)-.5;
  q.x=abs(q.x);
  float stem=abs(q.x-.185*(1.-cos(6.283*q.y)));
  float vine=1.-smoothstep(.005,.017,stem);
  vec2 a=vec2(q.x,q.y+.08);
  float bud=1.-smoothstep(.062,.078,length(a)-.025*cos(6.*atan(a.y,a.x)));
  vec2 b=vec2(q.x-.155,abs(q.y)-.106);
  float leaf=1.-smoothstep(.037,.05,length(vec2(b.x*.6,b.y+.37*b.x)));
  return max(bud,max(leaf,vine));
}
void main(){
  N=normalize(facing);
  V=normalize(cameraPosition-world);
  vec3 c=color;
  vec2 noise=texture2D(grain,tex*1.6).rg-.5;
  float fiber=noise.y;
  float sheen=0.;
  float rim=pow(1.-max(0.,dot(N,V)),3.);
  if(surface < -1.5)c*=.26+.74*light;
  if(surface<-.5){gl_FragColor=sRGBTransferEOTF(vec4(c,1.));return;}
  if(abs(surface-1.)<.5){
    vec2 p=tex*vec2(.38,2.);
    float knot=texture2D(grain,p*.31).r;
    p.y+=.17*knot+.033*sin(p.x*15.+p.y*4.);
    float layer=texture2D(grain,p).r;
    float ring=sin(layer*47.+p.y*88.);
    c*=.81+.29*layer+.031*ring+.105*fiber;
    sheen=.25;
  }else if(abs(surface-3.)<.5){
    vec3 R=reflect(-V,N);
    float band=pow(abs(sin(R.y*5.+.65*sin(R.x*5.))),5.);
    c*=.63+.55*band+.28*R.y;
    sheen=1.;
  }else if(surface>1.5){
    c*=1.+.22*fiber+.14*noise.x+.074*weave(tex);
    if(abs(surface-4.)<.5) c*=1.-.17*damask(tex*vec2(2.8,2.35));
    if(abs(surface-5.)<.5){
      vec2 tile=fract(mat2(.8,.6,-.6,.8)*tex*4.);
      vec2 d=min(tile,1.-tile);
      c*=.86+.14*smoothstep(.002,.055,min(d.x,d.y));
      c+=.046*sin(3.14159*tile.x)*sin(3.14159*tile.y);
    }
    if(abs(surface-6.)<.5) c=mix(c,vec3(.97,.69,.38),.46*damask(tex*4.));
  }else c*=1.+.046*fiber;
  float sky=point(vec3(0.,2.6,-4.88),.23);
  float lamp=point(vec3(-2.68,1.35,-4.4),1.)+point(vec3(-5.9,1.35,-4.4),1.)
      +point(vec3(4.73,1.43,-4.18),.92)+point(vec3(5.77,1.8,5.91),1.);
  float sconces=point(vec3(-6.,2.25,2.77),1.32)+point(vec3(6.,2.29,2.12),.83)
      +point(vec3(1.05,2.93,6.15),1.1)+point(vec3(-3.7,2.88,6.22),1.);
  float cake=point(vec3(0.,1.78,0.),1.52)*candles;
  float fire=point(vec3(1.05,.63,5.54),.58)*hearth;
  float pendant=point(vec3(0.,3.5,.62),.20)*light;
  float garland=exp(-2.6*abs(world.y-3.28-.26*cos(world.x*1.39)) -1.6*abs(world.z+4.31));
  float library=exp(-6.*max(0.,5.99-world.x))*(1.-smoothstep(1.28,1.82,abs(world.z+.92)));
  float warm=min(1.68,lamp+sconces+cake*.48+garland+.58*library+.28*pendant);
  float ao=texture(occlusion,(world+.19*N-low)/dimensions).r;
  float overhead=texture(occlusion,(world+.1*N+vec3(0,.38,0)-low)/dimensions).r;
  float soft=1.-.63*smoothstep(.06,.88,ao)-.21*overhead;
  vec3 illum=vec3(.34,.31,.42)+.104*N.y+light*vec3(.23,.183,.145)*(.88+.12*N.y);
  illum+=vec3(.31,.41,.68)*min(1.12,sky);
  illum+=vec3(1.,.62,.284)*warm*.76+vec3(1.,.38,.094)*min(fire,1.75);
  vec3 result=c*illum*soft;
  result+=vec3(.095,.04,.017)*min(1.,warm+fire)*soft;
  result+=c*rim*(surface>1.5?.22:.084);
  if(sheen>0.){
    float p=surface>2.?62.:14.;
    float spec=highlight(vec3(-2.7,1.4,-4.4),p)+highlight(vec3(4.73,1.4,-4.2),p)
        +highlight(vec3(0.,3.5,.62),p)*light+highlight(vec3(1.,1.,5.8),p)*hearth;
    result+=sheen*(vec3(1.,.74,.41)*(.13+spec*1.8+rim*.48)+
      vec3(.42,.53,.85)*highlight(vec3(0.,2.7,-4.85),p*.34))*soft;
  }
  result=min(result,.82+.18*(1.-exp(-5.55*max(vec3(0.),result-.82))));
  gl_FragColor=sRGBTransferEOTF(vec4(result,1.));
}`

function noiseMap() {
  const size = 512
  const pixels = new Uint8Array(size * size * 4)
  for (let scale = 4; scale <= size; scale *= 2) {
    const grid = Float32Array.from({ length: scale * scale }, Math.random)
    const value = (x, y) => grid[(x % scale) + (y % scale) * scale]
    for (let i = 0; i < size * size; i++) {
      const x = ((i % size) * scale) / size,
        y = (Math.floor(i / size) * scale) / size
      const u = Math.floor(x),
        v = Math.floor(y),
        dx = x - u,
        dy = y - v
      const n =
        (1 - dy) * ((1 - dx) * value(u, v) + dx * value(u + 1, v)) +
        dy * ((1 - dx) * value(u, v + 1) + dx * value(u + 1, v + 1))
      pixels[i * 4] += n * 105 * Math.pow(0.58, Math.log2(scale / 4))
      if (scale === size) pixels[i * 4 + 1] = n * 255
    }
  }
  const map = new T.DataTexture(pixels, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = map.needsUpdate = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  return map
}

export const wood = 1,
  fabric = 2,
  metal = 3,
  luminous = -1,
  bulb = -2,
  wallpaper = 4,
  quilt = 5,
  brocade = 6

export function interior(scene) {
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      grain: { value: noiseMap() },
      light: { value: 1 },
      candles: { value: 1 },
      hearth: { value: 1 },
    },
  })
  const volume = occlusionVolume()
  const objects = []
  const matrix = new T.Matrix4()
  // Bake local placement into each section and keep its own culling bounds.
  function section(pos, angle, build, tilt = 0) {
    const parent = matrix.clone()
    matrix.multiply(new T.Matrix4().makeRotationY(angle).setPosition(...pos))
    if (tilt) matrix.multiply(new T.Matrix4().makeRotationX(tilt))
    build()
    matrix.copy(parent)
  }
  // Movable pieces share the room's materials but rotate about their own joints.
  function joint(pivot, build) {
    const first = objects.length
    build()
    const geometry = mergeGeometries(objects.splice(first))
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(...pivot).applyMatrix4(matrix)
    geometry.translate(-mesh.position.x, -mesh.position.y, -mesh.position.z)
    scene.add(mesh)
    return mesh
  }
  function flush() {
    if (!objects.length) return
    const chunk = mergeGeometries(objects)
    scene.add(new T.Mesh(chunk, material))
    objects.length = 0
  }
  const contact = []
  function shape(geometry, color, pos, kind = 0, rotation = [0, 0, 0], scale = [1, 1, 1]) {
    const geo = geometry
    if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i))
    const { position, normal } = geo.attributes
    const pattern = [],
      colors = []
    const tint = new T.Color(color).convertLinearToSRGB()
    const grainOffset = kind === wood ? pos[0] * 1.31 + pos[1] * 0.97 + pos[2] * 0.71 : 0
    const shading = geo.attributes.tint
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i) * scale[0],
        y = position.getY(i) * scale[1],
        z = position.getZ(i) * scale[2]
      pattern.push(
        grainOffset + (Math.abs(normal.getX(i)) > 0.7 ? z : x),
        grainOffset + (Math.abs(normal.getY(i)) > 0.7 ? z : y),
      )
      if (shading) colors.push(tint.r * shading.getX(i), tint.g * shading.getY(i), tint.b * shading.getZ(i))
      else colors.push(tint.r, tint.g, tint.b)
    }
    for (const name of Object.keys(geo.attributes))
      if (!['position', 'normal'].includes(name)) geo.deleteAttribute(name)
    geo.setAttribute('pigment', new T.Float32BufferAttribute(colors, 3))
    geo.setAttribute('finish', new T.Float32BufferAttribute(new Float32Array(position.count).fill(kind), 1))
    geo.setAttribute('pattern', new T.Float32BufferAttribute(pattern, 2))
    geo.scale(...scale)
    geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rotation)))
    geo.translate(...pos)
    geo.applyMatrix4(matrix)
    objects.push(geo)
    return geo
  }
  function box(p, d, c, k = 0, round = 0, rot) {
    const geo = shape(
      round ? new RoundedBoxGeometry(...d, Math.max(...d) > 0.6 ? 2 : 1, round) : new T.BoxGeometry(...d),
      c,
      p,
      k,
      rot,
    )
    if (d[0] * d[1] * d[2] > 0.024 && Math.min(...d) > 0.04) {
      geo.computeBoundingBox()
      volume.solid(geo.boundingBox.min, geo.boundingBox.max)
    }
  }
  function pole(p, top, bottom, h, c, k = 0, rot, segments = 32) {
    shape(new T.CylinderGeometry(top, bottom, h, segments), c, p, k, rot)
  }
  function oval(p, s, c, k = 0, rot) {
    shape(
      new T.SphereGeometry(1, Math.max(...s) > 0.095 ? 22 : 12, Math.max(...s) > 0.095 ? 16 : 8),
      c,
      p,
      k,
      rot,
      s,
    )
  }
  function line(points, r, c, k = 0) {
    shape(tube(points, r, points.length === 2 ? 1 : Math.max(10, points.length * 2)), c, [0, 0, 0], k)
  }

  // Soft contact shadows under furniture, decorations and the cake.
  function shadow(x, y, z, w, d, opacity = 0.6, wall = false) {
    const plane = new T.PlaneGeometry(w, d)
    if (!wall) plane.rotateX(-Math.PI / 2)
    plane.translate(x, y, z)
    plane.setAttribute('strength', new T.Float32BufferAttribute(new Float32Array(4).fill(opacity), 1))
    plane.applyMatrix4(matrix)
    contact.push(plane)
  }
  function finish() {
    flush()
    Object.assign(material.uniforms, volume.finish())
    const shadows = new T.ShaderMaterial({
      vertexShader: `attribute float strength;varying vec2 p;varying float a;
        void main(){p=uv*2.-1.;a=strength;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p;varying float a;
        void main(){gl_FragColor=sRGBTransferEOTF(vec4(.096,.025,.063,a*pow(max(0.,1.-dot(p,p)),2.)));}`,
      transparent: true,
      depthWrite: false,
    })
    const shade = new T.Mesh(mergeGeometries(contact), shadows)
    shade.renderOrder = -1
    scene.add(shade)
    objects.length = contact.length = 0
    return material.uniforms
  }
  return { box, shape, pole, oval, line, shadow, finish, flush, section, joint, matrix }
}
