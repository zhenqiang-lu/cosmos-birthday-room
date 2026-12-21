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
  world = position;
  facing = normal;
  color = pigment;
  surface = finish;
  tex = pattern;
  gl_Position = projectionMatrix * viewMatrix * vec4(position,1.);
}`

// The lamps use warm falloff, with cool fill from the window. The materials
// use object-space grain so that books, turned legs and boards can be rotated.
const fragmentShader = `
uniform sampler2D grain;
uniform float light;
uniform float candles;
varying vec2 tex;
varying vec3 color, world, facing;
varying float surface;
vec3 N;
float point(vec3 center, float falloff) {
  vec3 d = center-world;
  return (.42+.58*max(0.,dot(N,normalize(d))))/(.14+falloff*dot(d,d));
}
void main(){
  N = normalize(facing);
  vec3 view = normalize(cameraPosition-world);
  vec3 c = color;
  float fiber = texture2D(grain,tex*2.).g-.5;
  if(surface<-.5){gl_FragColor=sRGBTransferEOTF(vec4(c,1.));return;}
  if(surface>.5 && surface<1.5){
    vec2 p = tex*vec2(.38,2.);
    float knot = texture2D(grain,p*.31).r;
    p.y += .16*knot + .028*sin(p.x*15.+p.y*4.);
    float layer = texture2D(grain,p).r;
    float ring = sin(layer*47.+p.y*88.);
    c *= .87+.23*layer+.028*ring+.088*fiber;
  }else if(surface>1.5 && surface<2.5){
    c *= 1.+.12*fiber+.11*(texture2D(grain,tex).r-.5);
  }else c *= 1.+.038*fiber;
  float sky = point(vec3(0.,2.,-2.65),.6);
  float desk = point(vec3(2.62,1.37,-1.99),1.24);
  float bedside = point(vec3(-1.57,1.21,-2.07),1.25);
  float floorlamp = point(vec3(2.98,1.73,3.68),1.13);
  float sign = point(vec3(0.,2.78,-2.15),1.32);
  float cake = point(vec3(0.,1.78,0.),2.)*candles;
  float party = smoothstep(1.65,3.4,world.y)*smoothstep(1.35,2.78,-world.z);
  vec3 illumination = vec3(.35,.309,.395)+.108*N.y;
  illumination += vec3(.24,.319,.58)*min(1.,sky);
  illumination += vec3(1.,.62,.28)*min(1.,desk+bedside+floorlamp)*.73;
  illumination += vec3(.90,.46,.29)*min(1.,sign+.5*party)*.31;
  illumination += vec3(1.,.63,.27)*cake*.28;
  illumination += light*vec3(.275,.216,.17)*(.83+.17*N.y);
  float rim = pow(1.-max(0.,dot(N,view)),3.);
  vec3 result = c*illumination;
  result += vec3(.073,.044,.019)*min(1.,desk+bedside+floorlamp+cake);
  if(surface>1.5)result+= c*.16*rim;
  if(surface>2.5){
    float shine = pow(max(0.,dot(reflect(-view,N),normalize(vec3(-.45,.8,.33)))),18.);
    result += vec3(1.,.78,.45)*(.6*shine+.26*rim+.09);
  }
  result = min(result, .85+.15*(1.-exp(-6.66*max(vec3(0.),result-.85))));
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
  luminous = -1

export function interior(scene) {
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { grain: { value: noiseMap() }, light: { value: 1 }, candles: { value: 1 } },
  })
  const objects = []
  const contact = []
  function shape(geometry, color, pos, kind = 0, rotation = [0, 0, 0], scale = [1, 1, 1]) {
    const geo = geometry.index ? geometry.toNonIndexed() : geometry
    const { position, normal } = geo.attributes
    const pattern = [],
      colors = []
    const tint = new T.Color(color).convertLinearToSRGB()
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i) * scale[0],
        y = position.getY(i) * scale[1],
        z = position.getZ(i) * scale[2]
      pattern.push(Math.abs(normal.getX(i)) > 0.7 ? z : x, Math.abs(normal.getY(i)) > 0.7 ? z : y)
      colors.push(tint.r, tint.g, tint.b)
    }
    for (const name of Object.keys(geo.attributes))
      if (!['position', 'normal'].includes(name)) geo.deleteAttribute(name)
    geo.setAttribute('pigment', new T.Float32BufferAttribute(colors, 3))
    geo.setAttribute('finish', new T.Float32BufferAttribute(new Float32Array(position.count).fill(kind), 1))
    geo.setAttribute('pattern', new T.Float32BufferAttribute(pattern, 2))
    geo.scale(...scale)
    geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rotation)))
    geo.translate(...pos)
    objects.push(geo)
  }
  function box(p, d, c, k = 0, round = 0, rot) {
    shape(round ? new RoundedBoxGeometry(...d, 2, round) : new T.BoxGeometry(...d), c, p, k, rot)
  }
  function pole(p, top, bottom, h, c, k = 0, rot, segments = 32) {
    shape(new T.CylinderGeometry(top, bottom, h, segments), c, p, k, rot)
  }
  function oval(p, s, c, k = 0, rot) {
    shape(new T.SphereGeometry(1, 22, 16), c, p, k, rot, s)
  }
  function line(points, r, c, k = 0) {
    shape(tube(points, r, Math.max(12, points.length * 2)), c, [0, 0, 0], k)
  }

  // Soft contact shadows under furniture, decorations and the cake.
  function shadow(x, y, z, w, d, opacity = 0.6, wall = false) {
    const plane = new T.PlaneGeometry(w, d)
    if (!wall) plane.rotateX(-Math.PI / 2)
    plane.translate(x, y, z)
    plane.setAttribute('strength', new T.Float32BufferAttribute(new Float32Array(4).fill(opacity), 1))
    contact.push(plane)
  }
  function finish() {
    const combined = mergeGeometries(objects)
    scene.add(new T.Mesh(combined, material))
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
  return { box, shape, pole, oval, line, shadow, finish }
}
