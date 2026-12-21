import * as T from 'three'

// Sample the depth buffer in a small spiral around each pixel. A symmetric
// pair cancels the slope of flat surfaces while retaining contact shadows.
export function contactPass(renderer, camera) {
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: 4,
    depthTexture: new T.DepthTexture(1, 1),
    colorSpace: T.SRGBColorSpace,
  })
  const screen = new T.Scene()
  const screenCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const shader = new T.ShaderMaterial({
    uniforms: {
      image: { value: target.texture },
      depth: { value: target.depthTexture },
      clip: { value: new T.Vector2(camera.near, camera.far) },
      pixel: { value: new T.Vector2() },
      focus: { value: 1 },
    },
    vertexShader: `varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      varying vec2 coord;
      uniform vec2 clip,pixel;
      uniform float focus;
      uniform sampler2D image,depth;
      float distanceAt(vec2 p){
        return clip.x*clip.y/(clip.y-texture2D(depth,p).r*(clip.y-clip.x));
      }
      float shadow(vec2 offset,float mid,float r){
        float delta=mid-distanceAt(coord+offset);
        return clamp(delta/r-.16,-1.,1.)*(1.-smoothstep(.055,.39,abs(delta)));
      }
      void main(){
        float mid=distanceAt(coord);
        float angle=6.283*fract(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*.45);
        vec2 dir=vec2(cos(angle),sin(angle));
        float shade=0.;
        for(int i=0;i<10;i++){
          float r=.009+float(i*i)*.00148;
          vec2 d=pixel*dir*focus*r/mid;
          shade+=max(0.,shadow(d,mid,r)+shadow(-d,mid,r));
          dir=mat2(.362,.932,-.932,.362)*dir;
        }
        vec3 rgb=texture2D(image,coord).rgb;
        rgb *= exp(-vec3(.067,.095,.108)*shade);
        vec2 uv=coord-.5;
        rgb *= 1.-.82*dot(uv,uv);
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), shader)
  screen.add(quad)
  return {
    resize() {
      const size = renderer.getDrawingBufferSize(new T.Vector2())
      target.setSize(size.x, size.y)
      shader.uniforms.pixel.value.set(1 / size.x, 1 / size.y)
    },
    render(scene) {
      shader.uniforms.focus.value = camera.projectionMatrix.elements[5] * target.height * 0.5
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(screen, screenCamera)
    },
    dispose() {
      quad.geometry.dispose()
      shader.dispose()
      target.dispose()
    },
  }
}
