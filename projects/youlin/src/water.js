import * as T from 'three'
import { v, random, mix, sin, cos, clamp, exp, min, max } from './geometry.js'

// Atmospheric pass, in screen space. The parallax terms use orientation only,
// so the surface stays at infinity as the camera approaches the sculpture.
const backdropVertex = `
varying vec2 screen;
void main() {
  screen=uv;
  gl_Position=vec4(position.xy,1.,1.);
}`
const backdropFragment = `
uniform float time,aspect,swim;
uniform vec2 drift;
uniform sampler2D grain;
varying vec2 screen;
float sq(float a){return a*a;}
void main() {
  vec2 p=screen-.5;
  vec2 q=vec2(p.x*aspect,p.y);
  float t=time*.093;
  float y=screen.y;
  float x=q.x+.065*drift.x;
  vec2 coord=vec2(x+.15*drift.x,y-.105*drift.y);
  vec4 mist=texture2D(grain,coord*.348+.057*t);
  vec4 motes=texture2D(grain,coord*.61-.079*t+mist.g*.186);
  float dist2=sq(.88*q.x)+sq(1.18*(p.y-.117));
  float vign=exp(-dist2*1.916);
  float field= .33+.47*mist.g+.19*motes.g;
  vec3 col=vec3(.007,.031,.061)+vec3(.027,.071,.083)*y;
  col+=vec3(.024,.13,.156)*vign*field;
  col+=vec3(.004,.027,.044)*smoothstep(.27,1.,y)*field;
  // Refracted shafts share a vanishing point above the water.
  float freq=(x-.599*(1.-swim*.8))/(1.431-y);
  vec2 ray=vec2(freq*.316,.048*t);
  float beam=texture2D(grain,ray).g;
  float fine=texture2D(grain,ray*1.155+.04*t+.24).a;
  float dust=texture2D(grain,ray*3.715-.061*t).a;
  float scatter=pow(max(y,.0),2.22);
  float spread=exp(-sq(x-.265)*(1.85+2.05*y));
  float weight=pow(.34*beam+.45*fine+.21*dust,2.)*(.63+mist.g);
  col+=vec3(.11,.32,.382)*weight*scatter*spread;
  col+=vec3(.025,.066,.076)*exp(-sq(q.x-.49)*3.)*pow(y,4.1);
  // A distant boundary layer, seen at a grazing angle. Two warped noise fields
  // also separate the pool floor from the surface in the overhead swimming view.
  vec2 uv=vec2(.281*x,.021/(1.03-y))+.069*drift;
  vec4 w=texture2D(grain,uv+vec2(.033*t,-.044*t));
  vec4 g=texture2D(grain,uv*1.42+vec2(-.052*t,.067*t)+w.ag*.123);
  col+=vec3(.092,.234,.216)*pow(y,12.0)*spread*(g.r*w.r+g.g*w.a*.691);
  vec2 pool=vec2(x,y)*.44+.163*mist.ag+.053*t;
  float web=texture2D(grain,pool).r*texture2D(grain,pool*1.24-.069*t).r;
  col+=vec3(.024,.095,.101)*web*field*(.42+1.69*swim);
  col+=vec3(.01,.075,.064)*vign*swim;
  col*=.744+.256*vign;
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor=vec4(col+(noise-.5)*.0118,1.);
}`
const dustVertex = `
uniform float time,aspect,scale,swim;
uniform vec2 drift;
attribute vec4 prop;
varying float intensity,category,salt;
void main(){
  float k=prop.x, speed=prop.y;
  category=prop.z;
  salt=prop.w;
  vec2 p=position.xy;
  p.y+=time*speed+.062*k*drift.y;
  p.x+=.008*sin(time*(.413+salt)+100.*k)+.013*cos(14.*p.y+salt*3.);
  p.x-=drift.x*k*.087/aspect;
  vec2 uv=fract(p);
  float fade=smoothstep(.0,.067,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
  gl_Position=vec4(uv*2.-1.,k>.934?.25:.99986,1.);
  intensity=fade*(.47+.265*sin(k*194.+time*(.432+salt))+.237*salt);
  gl_PointSize=clamp(position.z*scale*(.946+.054*sin(salt*100.+time)),1.,174.);
}`
const dustFragment = `
varying float intensity,category,salt;
void main(){
  vec2 d=gl_PointCoord*2.-1.;
  float l=length(d);
  if(l>1.)discard;
  vec3 col=mix(vec3(.588,.917,1.),vec3(1.,.665,.267),step(.72,salt));
  float v;
  if(category<.5) {
    v=.73*pow(1.-l,2.)+.11*exp(-l*l*8.);
  } else if(category<1.5){
    // Unfocused plankton, nearer the lens.
    v=.088*pow(1.-l*l,3.);
  } else {
    // Highlights and total internal reflection near the rim of an air bubble.
    float rim=exp(-76.*pow(l-.739,2.));
    float spec=exp(-33.*dot(d+vec2(.393,.42),d+vec2(.393,.42)));
    float bounce=exp(-29.*dot(d-vec2(.243,.501),d-vec2(.243,.501)));
    v=rim*(.086+.146*abs(d.y))+.93*spec+.36*bounce;
    col=mix(col,vec3(.413,.811,1.),.755);
  }
  gl_FragColor=vec4(col,v*intensity);
}`
export function ocean(scene, grain, clock, lowRenderer) {
  const uniforms = {
    grain: { value: grain },
    time: clock,
    aspect: { value: 1 },
    scale: { value: 1 },
    drift: { value: new T.Vector2() },
    swim: { value: 0 },
  }
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      vertexShader: backdropVertex,
      fragmentShader: backdropFragment,
      uniforms,
      depthWrite: false,
      depthTest: false,
    })
  )
  sky.frustumCulled = false
  sky.renderOrder = -99
  const environment = new T.Scene()
  let target,
    prev = -10,
    lastYaw = -10,
    lastEl = -10,
    lastSwim = -10,
    asp = -1
  if (lowRenderer) {
    target = new T.WebGLRenderTarget(384, 240, { depthBuffer: false })
    environment.add(sky)
    const layer = new T.Mesh(
      sky.geometry,
      new T.ShaderMaterial({
        uniforms: { bg: { value: target.texture } },
        vertexShader: backdropVertex,
        fragmentShader: `uniform sampler2D bg; varying vec2 screen;void main(){gl_FragColor=texture2D(bg,screen);}`,
        depthWrite: false,
        depthTest: false,
      })
    )
    layer.frustumCulled = false
    layer.renderOrder = -99
    scene.add(layer)
  } else scene.add(sky)
  const pos = [],
    prop = [],
    rng = random(4721)
  for (let k = 0; k < 1396; k++) {
    const depth = rng(),
      type = k < 1262 ? 0 : k < 1348 ? 1 : 2
    const size =
      type === 0 ? 0.81 + 5.15 * depth * depth : type === 1 ? 7.4 + 93 * depth ** 2 : 4.2 + 22 * depth ** 3
    pos.push(rng(), rng(), size)
    const speed = (0.0035 + 0.011 * depth) * (type === 2 ? 1.986 : 1) * (1 + rng() * 0.29)
    prop.push(depth, speed, type, rng())
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geom.setAttribute('prop', new T.Float32BufferAttribute(prop, 4))
  const dust = new T.Points(
    geom,
    new T.ShaderMaterial({
      vertexShader: dustVertex,
      fragmentShader: dustFragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  dust.frustumCulled = false
  dust.renderOrder = -1
  scene.add(dust)
  return (width, height, pixel, yaw, el, swim) => {
    uniforms.aspect.value = width / height
    uniforms.scale.value = clamp(height / 882, 0.741, 2.2) * pixel
    uniforms.drift.value.set(0.74 * sin(yaw) + 0.21 * cos(yaw), el)
    uniforms.swim.value = swim
    if (
      target &&
      (Math.abs(prev - clock.value) > 0.4 ||
        Math.abs(yaw - lastYaw) > 0.11 ||
        Math.abs(el - lastEl) > 0.11 ||
        Math.abs(swim - lastSwim) > 0.13 ||
        asp !== width / height)
    ) {
      prev = clock.value
      lastYaw = yaw
      lastEl = el
      lastSwim = swim
      asp = width / height
      const old = lowRenderer.getRenderTarget()
      lowRenderer.setRenderTarget(target)
      lowRenderer.render(environment, new T.Camera())
      lowRenderer.setRenderTarget(old)
    }
  }
}

const lightVertex = `
attribute float radius;
attribute vec4 tint;
varying vec4 c;
uniform float screenH;
void main(){
  c=tint;
  vec4 p=modelViewMatrix*vec4(position,1.);
  gl_PointSize=min(440.,radius*screenH*projectionMatrix[1][1]*.5/max(.01,-p.z));
  gl_Position=projectionMatrix*p;
}`
const lightFragment = `
varying vec4 c;
void main(){
  vec2 v=gl_PointCoord*2.-1.;
  float d=dot(v,v);
  if(d>1.) discard;
  float g=pow(1.-sqrt(d),3.);
  gl_FragColor=vec4(c.rgb,(g*.916+.216*exp(-d*94.))*c.a);
}`
export function flares(scene, maxCount = 150) {
  const geom = new T.BufferGeometry(),
    pts = new Float32Array(maxCount * 3),
    colors = new Float32Array(maxCount * 4),
    widths = new Float32Array(maxCount)
  geom.setAttribute('position', new T.BufferAttribute(pts, 3).setUsage(T.DynamicDrawUsage))
  geom.setAttribute('tint', new T.BufferAttribute(colors, 4).setUsage(T.DynamicDrawUsage))
  geom.setAttribute('radius', new T.BufferAttribute(widths, 1).setUsage(T.DynamicDrawUsage))
  const screenH = { value: 900 }
  const o = new T.Points(
    geom,
    new T.ShaderMaterial({
      uniforms: { screenH },
      vertexShader: lightVertex,
      fragmentShader: lightFragment,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      depthTest: true,
    })
  )
  o.renderOrder = 2
  o.frustumCulled = false
  scene.add(o)
  let count = 0
  return {
    add(p, size, color, power) {
      if (count >= maxCount || power <= 0) return
      pts.set([p.x, p.y, p.z], 3 * count)
      colors.set([color[0], color[1], color[2], power], 4 * count)
      widths[count] = size
      count++
    },
    commit(h) {
      screenH.value = h
      geom.setDrawRange(0, count)
      Object.values(geom.attributes).forEach((a) => (a.needsUpdate = true))
      count = 0
    },
  }
}
