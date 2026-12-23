import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { model } from './model.js'
import { textures, palette, horizon } from './materials.js'
import { reflections } from './reflections.js'
import { eye } from './plan.js'

// Depth-aware grounding at the junction of walls, textiles and furniture.
// Keep the sampling radius in world space and anchor the sampling pattern to
// the full image so it also lines up across the 8K export tiles.
function finishPass(renderer, camera) {
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: 4,
    depthTexture: new T.DepthTexture(1, 1),
  })
  const post = new T.Scene()
  const lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const shade = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, format: T.RedFormat })
  const uniforms = {
    occlusion: { value: shade.texture },
    picture: { value: target.texture },
    zbuffer: { value: target.depthTexture },
    range: { value: new T.Vector2(camera.near, camera.far) },
    resolution: { value: new T.Vector2() },
    offset: { value: new T.Vector2() },
    full: { value: new T.Vector2() },
    focus: { value: 1 },
    white: { value: 0 },
  }
  const vertexShader = `varying vec2 tex;
      void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`
  const header = `
      varying vec2 tex;
      uniform sampler2D picture,zbuffer;
      uniform vec2 range,resolution,offset,full;
      uniform float focus,white;
      float distanceAt(vec2 q){
        float z=texture2D(zbuffer,q).x;
        return range.x*range.y/(range.y-z*(range.y-range.x));
      }`
  const ao = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader:
      header +
      `
      float delta(vec2 q,float mid,float scale){
        float d=mid-distanceAt(q);
        return clamp(d/scale-.065,-1.,1.)*(1.-smoothstep(.09,.59,abs(d)));
      }
      void main(){
        vec2 pixel=gl_FragCoord.xy+offset;
        float mid=distanceAt(tex);
        float angle=6.28318*fract(52.982*fract(dot(pixel,vec2(.06711056,.00583715))));
        vec2 dir=vec2(cos(angle),sin(angle));
        float sum=0.;
        for(int i=0;i<12;i++){
          float stepLength=.012+.147*pow(float(i)/11.,2.);
          float r=clamp(stepLength*focus/mid,1.,45.);
          vec2 d=dir*r/resolution;
          sum+=max(0.,delta(tex+d,mid,stepLength)+delta(tex-d,mid,stepLength));
          dir=mat2(.362,.932,-.932,.362)*dir;
        }
        gl_FragColor=vec4(sum*.083333,0.,0.,1.);
      }`,
  })
  // Filter only the occlusion, rejecting samples across depth discontinuities.
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader:
      header +
      `
      uniform sampler2D occlusion;
      void main(){
        vec2 pixel=gl_FragCoord.xy+offset;
        float mid=distanceAt(tex), weight=0., sum=0.;
        for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
          vec2 uv=tex+vec2(float(i),float(j))/resolution;
          float d=abs(mid-distanceAt(uv));
          float w=(1.-smoothstep(.001,.015+mid*.02,d))/(1.+.35*float(i*i+j*j));
          sum+=texture2D(occlusion,uv).r*w;
          weight+=w;
        }
        sum*=12./max(weight,.001);
        vec3 c=texture2D(picture,tex).rgb;
        c*=exp(-sum*vec3(.112,.123,.134));
        vec2 q=pixel/full-.5;
        c*=1.-.36*dot(q,q);
        // Compress highlights while retaining a linear toe for dark joinery.
        c=max(vec3(0.),c-.008);
        c=min(c,.64+.36*(1.-exp(-max(c-.64,vec3(0.))/.36)));
        c=mix(c,vec3(dot(c,vec3(.299,.587,.114))),white);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  post.add(quad)
  return {
    draw(scene, w, h, white, fw = w, fh = h, left = 0, top = 0) {
      if (target.width !== w || target.height !== h) {
        target.setSize(w, h)
        shade.setSize(w, h)
      }
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      const u = uniforms
      u.resolution.value.set(w, h)
      u.full.value.set(fw, fh)
      u.offset.value.set(left, fh - top - h)
      u.white.value = Number(white)
      u.focus.value = camera.projectionMatrix.elements[5] * h * 0.5
      quad.material = ao
      renderer.setRenderTarget(shade)
      renderer.render(post, lens)
      quad.material = material
      renderer.setRenderTarget(null)
      renderer.render(post, lens)
    },
    dispose() {
      quad.geometry.dispose()
      target.dispose()
      material.dispose()
      shade.dispose()
      ao.dispose()
    },
  }
}

export async function buildScene(canvas, asset) {
  const [assets, bytes] = await Promise.all([
    textures(asset),
    fetch(asset('lighting.bin')).then((r) => {
      if (!r.ok) throw Error('Could not load lighting data')
      return r.arrayBuffer()
    }),
  ])
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(61, 1, 0.032, 70)
  const compact = matchMedia('(pointer: coarse)').matches
  const mirrors = reflections(renderer, scene, compact)
  const pass = finishPass(renderer, camera)
  const modes = palette(assets.maps)
  const { batches } = model()
  const meshList = []
  const lightData = new Uint8Array(bytes)
  let offset = 0
  for (const { geometry: g, material: key } of batches) {
    const size = g.attributes.position.count * 3
    g.setAttribute('baked', new T.Uint8BufferAttribute(lightData.subarray(offset, offset + size), 3, true))
    offset += size
    const mesh = new T.Mesh(g, modes[0][key])
    if (!modes[0][key]) throw Error('Missing finish ' + key)
    mesh.name = key
    mesh.castShadow = !['glass', 'crystal', 'frost', 'light'].includes(key)
    mesh.receiveShadow = true
    meshList.push(mesh)
    scene.add(mesh)
  }
  if (offset !== lightData.length) throw Error('Lighting data out of date. Run npm run bake.')
  const portrait = scene.getObjectByName('portrait')
  const ray = new T.Raycaster()
  function hitsPortrait(clientX, clientY) {
    const { left, top, width, height } = canvas.getBoundingClientRect()
    ray.setFromCamera(
      { x: (2 * (clientX - left)) / width - 1, y: 1 - (2 * (clientY - top)) / height },
      camera,
    )
    return ray.intersectObject(portrait, false).length > 0
  }
  const sky = horizon(assets.sky)
  scene.add(sky)
  const studio = new RoomEnvironment()
  const gen = new T.PMREMGenerator(renderer)
  const env = gen.fromScene(studio, 0.03)
  gen.dispose()
  studio.dispose()
  scene.environment = env.texture
  scene.environmentIntensity = 0.42
  scene.background = new T.Color(0xf3f5f7)
  const sun = new T.DirectionalLight(0xfff2da, 2.38)
  sun.target.position.set(10, 0, 6)
  sun.position.set(3.1, 9.3, 18.51)
  const s = sun.shadow
  Object.assign(s.camera, { left: -12, right: 12, top: 9, bottom: -9, near: 0.3, far: 37 })
  s.camera.updateProjectionMatrix()
  s.mapSize.set(compact ? 2048 : 4096, compact ? 1536 : 3072)
  s.bias = -0.00008
  s.normalBias = 0.009
  s.radius = 3.9
  sun.castShadow = true
  scene.add(sun, sun.target)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  let white = false,
    w,
    h,
    busy = false
  function setWhite(value) {
    white = value
    for (const mesh of meshList) mesh.material = modes[+white][mesh.name]
    sky.visible = !white
  }
  function resize() {
    if (busy) return
    const dpr = Math.min(
      Math.max(1.3, devicePixelRatio),
      2,
      Math.sqrt((compact ? 1330000 : 2600000) / (canvas.clientWidth * canvas.clientHeight)),
    )
    w = Math.round(canvas.clientWidth * dpr)
    h = Math.round(canvas.clientHeight * dpr)
    renderer.setSize(w, h, false)
  }
  function frame(view, aspect) {
    camera.position.set(view.x, eye, view.z)
    camera.rotation.set(view.pitch, view.yaw, 0, 'YXZ')
    camera.fov = Math.min(86, 61 + Math.max(0, 1.35 - aspect) * 27)
    camera.aspect = aspect
    camera.zoom = view.zoom
    camera.updateProjectionMatrix()
  }
  function draw(view) {
    if (busy || !w || !h) return
    frame(view, w / h)
    camera.setViewOffset(w, h, 0, h * view.shift, w, h)
    mirrors.update(camera, white, false)
    pass.draw(scene, w, h, white)
  }
  async function export8K(view, progress) {
    if (busy) return
    busy = true
    const picture = document.createElement('canvas')
    const portrait = h > w
    const W = portrait ? 4320 : 7680,
      H = portrait ? 7680 : 4320
    picture.width = W
    picture.height = H
    const ctx = picture.getContext('2d', { alpha: false })
    const pad = 48,
      across = compact ? 8 : 5,
      down = compact ? 5 : 3,
      cols = portrait ? down : across,
      rows = portrait ? across : down
    const tw = W / cols,
      th = H / rows
    const vw = tw + pad * 2,
      vh = th + pad * 2
    const saved = { ...view }
    try {
      renderer.setSize(vw, vh, false)
      frame(saved, W / H)
      camera.setViewOffset(W, H, 0, H * saved.shift, W, H)
      mirrors.update(camera, white, true)
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const left = i * tw - pad,
            top = j * th - pad
          camera.setViewOffset(W, H, left, top + H * saved.shift, vw, vh)
          pass.draw(scene, vw, vh, white, W, H, left, top)
          ctx.drawImage(canvas, pad, pad, tw, th, i * tw, j * th, tw, th)
          progress((i + j * cols + 1) / (rows * cols))
          await new Promise((resolve) => setTimeout(resolve, 0))
        }
      const blob = await new Promise((resolve) => picture.toBlob(resolve, 'image/png'))
      if (!blob) throw Error('Image encoding failed')
      return blob
    } finally {
      camera.clearViewOffset()
      picture.width = picture.height = 1
      busy = false
      resize()
      draw(view)
    }
  }
  return {
    resize,
    draw,
    hitsPortrait,
    setWhite,
    export8K,
    dispose() {
      const items = new Set([
        ...Object.values(assets.maps),
        assets.sky,
        env,
        sky.geometry,
        sky.material,
        ...meshList.map((m) => m.geometry),
        ...modes.flatMap((m) => Object.values(m)),
      ])
      items.forEach((asset) => asset.dispose())
      sun.shadow.dispose()
      mirrors.dispose()
      pass.dispose()
      renderer.dispose()
    },
  }
}
