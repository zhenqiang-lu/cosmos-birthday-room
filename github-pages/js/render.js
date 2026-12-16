import { terrain, scenery, skyline, shadows, itemMesh } from './scenery.js'
import { height, names } from './world.js'

const common = `
precision highp float;
uniform mat3 view;
uniform vec3 eye;
uniform vec2 scale;
uniform float time;
uniform sampler2D tex;
varying vec2 uv;
varying vec3 world, color;
`
const screen = `
attribute vec2 pos;
void main(){
  uv = pos * vec2(.5,-.5)+.5;
  gl_Position=vec4(pos,0.,1.);
}`
const model = `
attribute vec3 pos, rgb;
uniform vec3 offset;
uniform float turn;
uniform vec2 slope;
void main(){
  float c=cos(turn), s=sin(turn);
  world=offset+vec3(pos.x*c-pos.z*s,pos.y,pos.z*c+pos.x*s);
  world.y+=dot(slope,pos.xz);
  color=rgb;
  vec3 v=view*(world-eye);
  gl_Position=vec4(v.xy/scale,v.z*1.0008-.16,v.z);
}`
const sky = `
void main(){
  vec3 dir=normalize(vec3((uv*2.-1.)*vec2(1.,-1.)*scale,1.)*view);
  float h=pow(max(0.,dir.y),.57);
  vec3 c=mix(vec3(1.,.947,.795),vec3(.35,.827,.962),smoothstep(0.,.49,h));
  c=mix(c,vec3(.06,.51,.886),smoothstep(.29,.94,h));
  float sun=max(0.,dot(dir,normalize(vec3(-.92,.35,-.25))));
  c+=vec3(.44,.23,.075)*pow(sun,12.)+vec3(.8,.7,.44)*pow(sun,460.);
  gl_FragColor=vec4(c,1.);
}`
const noise = `
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float coast(vec2 p){
  return 23.-length(p-vec2(19.,-4.))+.85*sin(p.y*.46)+.7*sin(p.x*.61);
}
float tide(vec2 p){
  return .17+.24*sin(time*1.48+p.y*.82+p.x*.58)+.13*sin(time*2.1+p.x*2.-p.y*1.72);
}
`
const sea = noise + `
vec3 seaColor(){
  vec2 p=world.xz;
  float dist=length(eye-world), d=-coast(p);
  float grain=noise(p*1.8+time*.24);
  vec3 c=mix(vec3(.42,.94,.847),vec3(.037,.787,.803),smoothstep(-.5,5.,d+grain));
  c=mix(c,vec3(.048,.558,.819),smoothstep(4.,20.,d));
  c=mix(c,vec3(.48,.838,.907),smoothstep(23.,95.,dist));
  float wave=d+.25+tide(p)+grain*.22;
  c+=.04*sin(wave*3.)*(1.-smoothstep(4.,16.,d));
  float foam=1.-smoothstep(.03,.19,abs(wave-1.18)+grain*.16);
  vec2 local=(p-eye.xz);
  vec2 q=vec2(dot(local,vec2(view[0].x,view[2].x)),dot(local,vec2(view[0].z,view[2].z)));
  float fleck=noise(q*vec2(1.7,10.)+vec2(time*.52,time*.39));
  c+=smoothstep(.72,.9,fleck)*(.32+max(0.,-normalize(local).x)*.4)*(1.-smoothstep(9.,50.,dist));
  return mix(c,vec3(.98,1.,.978),max(foam,1.-smoothstep(.045,.17,abs(wave))));
}`
const water = sea + 'void main(){ gl_FragColor=vec4(seaColor(),1.); }'
const land = sea + `
void main(){
  vec2 p=world.xz;
  float d=coast(p), dist=length(eye-world);
  float n=noise(p*2.4);
  vec3 c=color+(.035*n+.018*noise(p*32.)-.026);
  c*=mix(vec3(.91,.814,.745),vec3(1.),smoothstep(.2,1.25,d+n*.12));
  if(d<1.1){
    float a=d-.25-tide(p)-noise(p*1.8+time*.24)*.22;
    c=mix(c,seaColor(),1.-smoothstep(-.23,0.,a));
    c=mix(c,vec3(1.,1.,.968),1.-smoothstep(.045,.17,abs(a)));
  }
  float shade=texture2D(tex,(p+vec2(13.,36.))/64.).a*smoothstep(.0,.78,d);
  c*=mix(vec3(1.),vec3(.72,.757,.839),shade);
  gl_FragColor=vec4(mix(c,vec3(.96,.96,.82),smoothstep(6.,65.,dist)*.58),1.);
}`
const props = `
uniform float glow;
void main(){
  float dist=length(eye-world);
  vec3 c=color+glow*vec3(.19,.15,.095);
  gl_FragColor=vec4(mix(c,vec3(.82,.92,.892),smoothstep(4.,63.,dist)*.72),1.);
}`
const far = `
void main(){
  float dist=length(eye-world);
  vec3 c=mix(color,vec3(.77,.902,.938),smoothstep(25.,134.,dist)*.75);
  if(color.r>.69)c=mix(vec3(.82,.935,.985),vec3(1.,.99,.939),smoothstep(.73,1.05,color.r));
  gl_FragColor=vec4(c,1.);
}`
const decal = `
uniform vec3 offset;
uniform float glow;
void main(){
  float r=length(world.xz-offset.xz);
  float a=(1.-smoothstep(.03,.44,r))*.46;
  vec3 c=vec3(.41,.222,.115);
  if(glow>0.){
    c=vec3(1.,.98,.77);
    a=(1.-smoothstep(.24,.64,r))*.33+(.62+.16*sin(time*4.))*(1.-smoothstep(.0,.024,abs(r-.44)));
  }
  gl_FragColor=vec4(c,a);
}`
const hud = 'void main(){gl_FragColor=texture2D(tex,uv);}'

function program(gl, vert, frag) {
  const p = gl.createProgram()
  function shader(kind, code) {
    const s = gl.createShader(kind)
    gl.shaderSource(s, common + code)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(p, s)
  }
  shader(gl.VERTEX_SHADER, vert)
  shader(gl.FRAGMENT_SHADER, frag)
  gl.bindAttribLocation(p, 0, 'pos')
  gl.bindAttribLocation(p, 1, 'rgb')
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
  const loc = { p }
  for (const k of ['view','eye','scale','time','offset','turn','glow','slope']) loc[k] = gl.getUniformLocation(p, k)
  return loc
}

export function renderer(canvas, surface, overlay) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: true })
  if (!gl) throw Error('设备需要支持 WebGL')
  function buffer(data) {
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    return { b, count: data.length / 6 }
  }
  function plane(size) {
    const data = []
    for (const [x,z] of [[-1,-1],[1,-1],[1,1],[1,1],[-1,1],[-1,-1]]) data.push(size*x,0,size*z,0,0,0)
    return buffer(data)
  }
  function texture(source) {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    return t
  }
  const programs = [sky, far, water, land, props, decal, hud].map((s,i) => program(gl, i === 0 || i === 6 ? screen : model, s))
  const ui = texture()
  const full = buffer([-1,-1,3,-1,-1,3])
  const ocean = plane(175), island = buffer(terrain()), distant = buffer(skyline())
  const meshes = names.map((_, i) => buffer(itemMesh(i)))
  const disc = plane(0.68)
  // Keep static scenery in spatial batches. Skip whole batches outside the view.
  function bake() {
    const data = scenery(), buckets = new Map()
    for (let i = 0; i < data.length; i += 18) {
      const x = Math.floor(data[i]/10)*10+5, z = Math.floor(data[i+2]/10)*10+5
      const key = x + 100*z
      if (!buckets.has(key)) buckets.set(key, { x,z,data:[] })
      const group = buckets.get(key)
      for (let j = i; j < i+18; j++) group.data.push(data[j])
    }
    return {
      shadow: texture(shadows(surface(), data)),
      plants: Array.from(buckets.values(), b => ({ x:b.x, z:b.z, mesh:buffer(b.data) }))
    }
  }
  const { shadow, plants } = bake()
  gl.enableVertexAttribArray(0)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  function draw(obj) {
    gl.bindBuffer(gl.ARRAY_BUFFER, obj.b)
    if (obj === full) {
      gl.disableVertexAttribArray(1)
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    } else {
      gl.enableVertexAttribArray(1)
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0)
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12)
      gl.drawArrays(gl.TRIANGLES, 0, obj.count)
    }
  }
  return (game, dirty) => {
    const { camera, time, focus, path } = game
    function use(index) {
      const u = programs[index]
      gl.useProgram(u.p)
      if (u.view != null) gl.uniformMatrix3fv(u.view, false, camera.matrix)
      if (u.eye != null) gl.uniform3fv(u.eye, camera.eye)
      if (u.scale != null) gl.uniform2f(u.scale, camera.sx, camera.sy)
      if (u.time != null) gl.uniform1f(u.time, time)
      if (u.offset != null) gl.uniform3f(u.offset, 0, 0, 0)
      if (u.turn != null) gl.uniform1f(u.turn, 0)
      if (u.glow != null) gl.uniform1f(u.glow, 0)
      return u
    }
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    use(0)
    draw(full)
    gl.enable(gl.DEPTH_TEST)
    use(1)
    draw(distant)
    use(2)
    draw(ocean)
    gl.bindTexture(gl.TEXTURE_2D, shadow)
    use(3)
    draw(island)
    const props = use(4)
    const m = camera.matrix, sideRadius = 11*Math.hypot(1,camera.sx)
    for (const group of plants) {
      const x = group.x-camera.eye[0], y = 3-camera.eye[1], z = group.z-camera.eye[2]
      const depth = m[2]*x + m[5]*y + m[8]*z
      if (depth > -11 && Math.abs(m[0]*x + m[6]*z) < depth*camera.sx+sideRadius) draw(group.mesh)
    }
    const visible = game.items.filter(it => it.screen && it.screen.depth < 32)
    for (const it of visible) {
      const lift = Math.max(0, (it.landing || 0) - time)
      gl.uniform3f(props.offset, it.x, height(it.x,it.z) + lift * 1.8, it.z)
      gl.uniform1f(props.turn, it.angle)
      gl.uniform1f(props.glow, it === focus ? 0.9 + 0.25 * Math.sin(time*4) : game.near.includes(it) ? 0.55 : 0)
      draw(meshes[it.type])
    }
    gl.enable(gl.BLEND)
    gl.depthMask(false)
    const mark = use(5)
    function circle(p, lit) {
      gl.uniform3f(mark.offset, p.x, height(p.x,p.z) + 0.034, p.z)
      gl.uniform2f(mark.slope,(height(p.x+0.2,p.z)-height(p.x-0.2,p.z))*2.5,(height(p.x,p.z+0.2)-height(p.x,p.z-0.2))*2.5)
      gl.uniform1f(mark.glow, lit ? 1 : 0)
      draw(disc)
    }
    for (const it of visible) if (it.screen.depth < 12) circle(it, it === focus)
    if (path.length) circle(path[path.length - 1], true)
    gl.depthMask(true)
    gl.disable(gl.DEPTH_TEST)
    use(6)
    gl.bindTexture(gl.TEXTURE_2D, ui)
    if (dirty) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, overlay)
    draw(full)
    gl.disable(gl.BLEND)
  }
}
