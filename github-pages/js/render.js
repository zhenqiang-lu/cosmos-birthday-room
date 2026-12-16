const shared = `
precision highp float;
uniform mat3 view;
uniform vec3 eye;
uniform vec2 scale;
uniform float light;
varying vec3 color, world;
varying float kind;
varying vec2 uv;
`
const screen = `
attribute vec2 position;
void main(){
  uv=position*vec2(.5,-.5)+.5;
  gl_Position=vec4(position,0.,1.);
}`
const sky = `
void main(){
  vec3 d=normalize(vec3((uv*2.-1.)*vec2(1.,-1.)*scale,1.)*view);
  float y=smoothstep(-.04,.57,d.y);
  vec3 c=mix(vec3(1.,.87,.71),vec3(.39,.78,.89),y);
  if(light==2. || light==3.) c=mix(vec3(.29,.37,.59),vec3(.04,.08,.22),y);
  if(light==4.){
    c=mix(vec3(1.,.72,.38),vec3(.61,.47,.77),y);
    float r=distance(d,normalize(vec3(0.,.29,-1.)));
    c+=vec3(.32,.31,.16)*exp(-5.*r)+vec3(.5,.77,.64)*(1.-smoothstep(.056,.061,r));
  }
  gl_FragColor=vec4(c,1.);
}`
const model = `
attribute vec3 position,rgb;
attribute float material;
uniform vec2 opening;
void main(){
  world=position; color=rgb; kind=material;
  if(material>9.){
    kind=0.;
    float panel=material-opening.x;
    if(abs(panel)<.1)world.x-=opening.y;
    if(abs(panel-1.)<.1)world.x+=opening.y;
  }
  vec3 v=view*(world-eye);
  gl_Position=vec4(v.xy/scale,v.z*1.001-.066,v.z);
}`
const shade = `
float band(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
void main(){
  if(kind<-.5){gl_FragColor=vec4(color,-kind-1.);return;}
  vec3 c=color;
  vec3 p=world;
  if(kind>.5 && kind<1.5){
    float grain=p.z*151.+sin(p.x*3.+p.z*5.)+sin(p.z*132.+p.x*.5);
    c*=1.+.021*sin(grain)+.015*sin(grain*.54);
  }
  if(kind>2.5 && kind<3.5){
    float f=smoothstep(3.,19.,distance(p,eye));
    vec3 haze=light==4.?vec3(1.,.66,.42):light==2.||light==3.?vec3(.13,.20,.37):vec3(1.,.86,.68);
    c=mix(c,haze,.08+f*.52);
  }else if(kind<1.5||kind>3.5){
    float base=clamp(p.y*3.,0.,1.);
    if(light==1.||light==2.){
      float edge=min(3.2-abs(p.x),5.35-p.z);
      float ao=1.-.23*exp(-6.*max(.0,edge))*exp(-6.*p.y);
      ao-=.18*exp(-8.*abs(p.z))*exp(-6.*p.y);
      float scatter=1./(1.+.29*dot(p-vec3(-1.75,1.6,.15),p-vec3(-1.75,1.6,.15)));
      if(light==1.){
        vec2 g=p.xy+vec2(-.72,.59)*p.z;
        float e=.009+max(0.,p.z)*.008;
        float sun=band(g.x,-2.52,-.88,e)*band(g.y,.927,2.74,e);
        sun*=1.-band(g.x,-2.34,-2.265,e)-band(g.x,-1.735,-1.665,e)-band(g.x,-1.15,-1.072,e);
        sun*=1.-band(g.y,1.34,1.42,e)-band(g.y,2.34,2.42,e);
        c*=vec3(.84,.776,.766)+vec3(.38,.36,.28)*scatter;
        c+=vec3(.39,.306,.159)*sun*(c+.18);
        c+=vec3(.075,.047,.009)*scatter;
        if(p.z<-.13)c*=vec3(.79,.81,.85);
      }else{
        float lamp=1./(1.+3.2*dot(p-vec3(.05,1.21,.55),p-vec3(.05,1.21,.55)));
        c=c*vec3(.294,.336,.51)+vec3(.022,.04,.09);
        c+=vec3(1.15,.701,.25)*lamp+vec3(.05,.115,.27)*scatter;
        if(p.z<-.13)c+=vec3(.32,.184,.059);
      }
      c*=ao;
    }else if(light==3.){
      c=c*vec3(.25,.37,.56)+vec3(.04,.07,.11);
    }else if(light==4.){
      c*=vec3(.95,.72,.72);
      c+=vec3(.29,.138,.04)*smoothstep(0.,14.,-p.z);
    }else{
      c*=.888+.082*base;
      c=mix(c,vec3(.761,.829,.887),.14*smoothstep(2.,9.,distance(eye,p)));
    }
  }
  gl_FragColor=vec4(c,1.);
}`
function link(gl, vs, fs) {
  const p = gl.createProgram()
  function add(type, code) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, shared + code)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(p, shader)
    gl.deleteShader(shader)
  }
  add(gl.VERTEX_SHADER, vs)
  add(gl.FRAGMENT_SHADER, fs)
  for (const [i, key] of ['position', 'rgb', 'material'].entries()) gl.bindAttribLocation(p, i, key)
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
  const result = { p }
  for (const key of ['view', 'eye', 'scale', 'light', 'opening']) result[key] = gl.getUniformLocation(p, key)
  return result
}

// The browser composites the HUD separately. In the mini game we upload it from a second canvas.
export function renderer(canvas, overlay) {
  const gl = canvas.getContext('webgl', { alpha: false, depth: true, antialias: true })
  if (!gl) throw new Error('需要 WebGL 图形支持')
  const backdrop = link(gl, screen, sky),
    geo = link(gl, model, shade)
  const hud = overlay
    ? link(gl, screen, 'uniform sampler2D ui;void main(){gl_FragColor=texture2D(ui,uv);}')
    : null
  const texture = overlay ? gl.createTexture() : null
  if (texture) {
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  const screenBuffer = gl.createBuffer(),
    buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, screenBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  let active, opaque, total
  function draw(world, camera) {
    const bindProgram = (program) => {
      gl.useProgram(program.p)
      gl.uniformMatrix3fv(program.view, false, camera.matrix)
      gl.uniform3fv(program.eye, camera.eye)
      gl.uniform2f(program.scale, camera.sx, camera.sy)
      gl.uniform1f(program.light, world.light || 0)
    }
    function full() {
      gl.bindBuffer(gl.ARRAY_BUFFER, screenBuffer)
      gl.disableVertexAttribArray(1)
      gl.disableVertexAttribArray(2)
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    bindProgram(backdrop)
    full()
    gl.enable(gl.DEPTH_TEST)
    bindProgram(geo)
    gl.uniform2f(geo.opening, world.opening?.id || 0, world.opening?.gap || 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    if (active !== world) {
      active = world
      const data = world.vertices
      const out = new Float32Array(data.length)
      let left = 0,
        right = data.length
      for (let i = 0; i < data.length; i += 21) {
        const shadow = data[i + 6] < 0
        if (shadow) right -= 21
        for (let j = 0; j < 21; j++) out[(shadow ? right : left) + j] = data[i + j]
        if (!shadow) left += 21
      }
      opaque = left / 7
      total = data.length / 7
      gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW)
    }
    gl.enableVertexAttribArray(1)
    gl.enableVertexAttribArray(2)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0)
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12)
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24)
    gl.drawArrays(gl.TRIANGLES, 0, opaque)
    gl.enable(gl.BLEND)
    gl.depthMask(false)
    gl.drawArrays(gl.TRIANGLES, opaque, total - opaque)
    gl.depthMask(true)
    if (hud) {
      gl.disable(gl.DEPTH_TEST)
      gl.useProgram(hud.p)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, overlay)
      full()
    }
    gl.disable(gl.BLEND)
  }
  return {
    draw,
    dispose() {
      for (const prg of [geo, backdrop, hud]) if (prg) gl.deleteProgram(prg.p)
      gl.deleteBuffer(buffer)
      gl.deleteBuffer(screenBuffer)
      if (texture) gl.deleteTexture(texture)
    },
  }
}
