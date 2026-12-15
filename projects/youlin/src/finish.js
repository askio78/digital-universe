import * as T from 'three'
import { v, sin, random, min, max, sqrt, floor, abs } from './geometry.js'

export const palettes = [
  {
    name: '朱砂',
    pearl: 0xfff4dd,
    scarlet: 0xd31c09,
    gold: 0xffbf58,
    bronze: 0xac5824,
    copper: 0xff8d49,
    ink: 0x142737,
    ebony: 0x090f15,
    light: 0xffae35,
    ray: 0xff9d62,
    fin: 0xe53610,
    fringe: 0xffba64,
    glass: 0x070f19,
  },
  {
    name: '青瓷',
    pearl: 0xd1f9f1,
    scarlet: 0x03888b,
    gold: 0xffda93,
    bronze: 0xb97c39,
    copper: 0xffab64,
    ink: 0x13434d,
    ebony: 0x07161c,
    light: 0x60ffeb,
    ray: 0x5df2e2,
    fin: 0x22c5bb,
    fringe: 0xcffffc,
    glass: 0x061826,
  },
  {
    name: '曜金',
    pearl: 0x202b40,
    scarlet: 0xb56912,
    gold: 0xffd37a,
    bronze: 0xbf6923,
    copper: 0xf78c44,
    ink: 0x101626,
    ebony: 0x040910,
    light: 0xffc446,
    ray: 0xfba841,
    fin: 0xd0781f,
    fringe: 0xffdf9e,
    glass: 0x0e0616,
  },
]
const recipes = {
  // color, metallic, roughness, radiance, surface treatment
  mask: ['pearl', 0.09, 0.245, 0, 1],
  pearl: ['pearl', 0.105, 0.284, 0, 6],
  scarlet: ['scarlet', 0.135, 0.237, 0, 6],
  gold: ['gold', 0.88, 0.21, 0, 0],
  bronze: ['bronze', 0.76, 0.303, 0, 0],
  copper: ['copper', 0.71, 0.255, 0, 0],
  ebony: ['ebony', 0.5, 0.32, 0, 0],
  ink: ['ink', 0.58, 0.295, 0, 0],
  light: ['light', 0.33, 0.19, 1.56, 4],
  glass: ['glass', 0.25, 0.108, 0, 5],
  gleam: ['fringe', 0.01, 0.2, 3.03, 4],
  silk: ['fin', 0.18, 0.265, 0.05, 2],
  veil: ['fin', 0.17, 0.24, 0.12, 3],
  ray: ['ray', 0.35, 0.26, 0.265, 0],
  pearlTrim: ['gold', 0.35, 0.37, 0, 0],
  glazeTrim: ['gold', 0.46, 0.33, 0, 0],
}
export function texture(seed = 42) {
  const N = 256,
    R = random(seed),
    data = new Uint8Array(N * N * 4)
  const cells = Array.from({ length: 10 * 10 }, () => [R(), R()])
  const noise = Array.from({ length: 64 * 64 }, R)
  const f = (x, y, n) => {
    const u = (x * n) / N,
      v = (y * n) / N,
      X = floor(u),
      Y = floor(v)
    let a = u - X,
      b = v - Y
    a = a * a * (3 - 2 * a)
    b = b * b * (3 - 2 * b)
    function l(p, q) {
      return noise[(p % n) + 64 * (q % n)]
    }
    return (
      (l(X, Y) * (1 - a) + l(X + 1, Y) * a) * (1 - b) + (l(X, Y + 1) * (1 - a) + l(X + 1, Y + 1) * a) * b
    )
  }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const k = (x + N * y) * 4
      let d1 = 99,
        d2 = 99
      const u = (x * 10) / N,
        v = (y * 10) / N,
        A = floor(u),
        B = floor(v)
      for (let j = B - 1; j <= B + 1; j++)
        for (let i = A - 1; i <= A + 1; i++) {
          const [a, b] = cells[((i + 10) % 10) + 10 * ((j + 10) % 10)]
          const d = (u - a - i) ** 2 + (v - b - j) ** 2
          if (d < d1) {
            d2 = d1
            d1 = d
          } else if (d < d2) d2 = d
        }
      const t = sqrt(d2) - sqrt(d1)
      data[k] = 255 * max(0, 1 - t * 6) ** 2
      data[k + 1] =
        255 *
        (0.52 * f(x, y, 4) +
          0.26 * f(x, y, 8) +
          0.13 * f(x, y, 16) +
          0.06 * f(x, y, 32) +
          0.03 * f(x, y, 64))
      data[k + 2] = 255 * R()
      data[k + 3] = 255 * f(x, y, 16)
    }
  const tex = new T.DataTexture(data, N, N, T.RGBAFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}
const vertexShader = `
#include <common>
#include <skinning_pars_vertex>
attribute vec3 color;
varying vec3 norm, eye, tint, pos;
varying vec2 tex;
void main(){
  vec3 objectNormal = normal;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  norm=normalMatrix*objectNormal;
  vec4 view=modelViewMatrix*vec4(transformed,1.);
  eye=-view.xyz;
  tint=color;
  pos=position;
  tex=uv;
  gl_Position=projectionMatrix*view;
}`
const fragmentShader = `
uniform vec3 pigment, vermilion, fringe, gilding;
uniform float metal,rough,emission,time,kind,shade;
uniform sampler2D grain;
varying vec3 norm, eye, tint, pos;
varying vec2 tex;
float band(float a,float b,float x){ return smoothstep(a-.008,a+.008,x)*(1.-smoothstep(b-.008,b+.008,x)); }
float lobe(vec3 n,vec3 dir,float e){return pow(max(.001,dot(n,normalize(dir))),e);}
float pulse(float x){x=fract(x);return 4.*x*(1.-x);}
vec3 studio(vec3 R,float w){
  float hi=pow(max(0.,R.y),1.15);
  vec3 result=mix(vec3(.061,.066,.083),vec3(.7,.88,1.22),hi);
  result+=vec3(.127,.105,.073)*lobe(R,vec3(.18,-1.,-.16),3.);
  result+=vec3(1.26,.919,.61)*lobe(R,vec3(-.9,.1,-.45),22.);
  result+=vec3(.293,1.18,1.816)*lobe(R,vec3(.46,.52,-.75),9.);
  result+=vec3(1.,.95,.83)*lobe(R,vec3(-.51,.8,.32),16.)*3.3;
  result+=vec3(.76,.91,1.)*lobe(R,vec3(.66,.41,.6),21.)*1.45;
  float k=.035+1.12*w*w;
  // Rectangular soft boxes and a warm bounced strip.
  float a=dot(R,normalize(vec3(-.53,.74,.47)));
  float b=abs(dot(R,normalize(vec3(.025,-.532,.864))));
  result+=vec3(1.08,.994,.89)*(smoothstep(.885-k,.885+k,a)*(1.-smoothstep(.124-k,.124+k,b)))*5.6;
  result+=vec3(.79,.86,1.)*smoothstep(.79-k,.79+k,R.x)*(1.-smoothstep(.069-k,.069+k,abs(R.z-.116)))*3.4;
  result+=vec3(1.16,.83,.52)*smoothstep(.17,.72,-R.z)*(1.-smoothstep(.081-k,.081+k,abs(R.y+.33)))*.64;
  result+=vec3(.43,.91,1.)*smoothstep(.67,.96,R.y)*(1.-smoothstep(.072-k,.072+k,abs(R.x+.425*R.z)))*1.52;
  return result;
}
void main(){
  vec3 N=normalize(norm);
  vec3 V=normalize(eye);
  if(dot(N,V)<0.)N=-N;
  vec3 R=reflect(-V,N);
  float nv=max(0.,dot(N,V)),f=pow(1.-nv,4.);
  vec3 c=pigment;
  float w=rough,m=metal,e=emission;
  vec2 xy=vec2(pos.x+.51*pos.z,pos.y-.61*pos.z);
  vec4 fleck=texture2D(grain,xy*.47);
  vec2 causticUV=xy*.154+.013*time+vec2(fleck.g*.035,0.);
  vec4 water=texture2D(grain,causticUV);
  float pattern=texture2D(grain,causticUV*1.21-.027*time+.092*water.ag).r*water.r;
  float alpha=1.;
  if(kind==1.){
    vec3 d=(pos-vec3(-2.574,.922,0.))/vec3(.462,.59,.612);
    float blot=dot(d.xz,d.xz)+.145*d.y-fleck.a*.199-fleck.g*.14;
    float rim=1.-smoothstep(1.075,1.09,blot);
    c=mix(c,gilding,rim*smoothstep(.39,.46,pos.y));
    m=mix(m,.755,rim*smoothstep(.39,.46,pos.y));
    float color=1.-smoothstep(1.028,1.047,blot);
    c=mix(c,vermilion,color*smoothstep(.4,.46,pos.y));
    m=mix(m,metal,color);
  }
  if(kind==2.||kind==3.){
    float u=tex.x,t=tex.y;
    float strand=sin(39.*t+.730*sin(8.*u+4.*t));
    float ribs=1.-smoothstep(.0,.24,min(fract(t),1.-fract(t)));
    float split=sin(t*2.87+u*8.3)*.055+.065*strand;
    float grad=smoothstep(.515,1.092,u+.067*sin(1.29*t)+split);
    c=mix(pigment*.847,fringe,grad);
    c=mix(c,fringe,.154*ribs+.025*strand+.021);
    c*=.62+.63*smoothstep(.025,.86,u)+.024*strand;
    float shine=pow(fleck.b,16.)*smoothstep(.22,.72,u);
    c+=gilding*(shine*1.5+.51*smoothstep(.987,1.,u));
    e+=.181+grad*.336;
    alpha=mix(.938,.137,smoothstep(.245,1.041,u))+.178*ribs+.068*strand;
    if(kind==3.){c=mix(c,fringe,.48);alpha*=.78;}
  }
  vec3 light=normalize(vec3(-.54,.86,.48));
  float key=max(.0,dot(N,light));
  float fill=max(.0,dot(N,normalize(vec3(.84,.37,.04))));
  float kick=lobe(N,vec3(.35,.63,-.74),3.);
  float down=max(0.,-N.y);
  vec3 diffuse=vec3(.108,.166,.222)+vec3(.092,.08,.092)*down*down;
  diffuse+=vec3(1.36,1.198,1.004)*key+vec3(.139,.321,.466)*fill;
  diffuse+=vec3(.171,1.103,1.55)*kick;
  diffuse+=vec3(.816,1.444,2.116)*pattern*smoothstep(-.35,.59,N.y);
  vec3 F0=mix(vec3(.045),c,m);
  vec3 F=mix(F0,vec3(1.),f*.83);
  float sheen=kind==5.?.79:(kind==2.||kind==3.?.59:1.);
  vec3 spec=studio(R,w)*F*sheen;
  float gloss=lobe(R,light,186.)*1.61;
  vec3 col=(c*diffuse*(1.-m)+spec+gloss*(.158+.79*m)*vec3(.98,.862,.656))*tint;
  col+=vec3(.39,.776,.892)*pow(1.-nv,3.5)*max(.0,N.y+.21)*.49;
  col+=c*e*tint;
  if(kind==1.||kind==6.){
    float pearlHue=sin(dot(pos,vec3(1.9,5.8,3.3))+2.4*fleck.g+nv*4.);
    col*=1.+vec3(.052,-.008,-.036)*pearlHue;
  }
  if(kind==5.)col+=vec3(.05,.096,.086)*down*down;
  col*=shade*(.96+.071*fleck.b);
  gl_FragColor=vec4(col,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

// Low-power path retains the same palette and silk masks. Replace the studio's
// area lights by broad specular lobes and reduce texture sampling.
function lowPower(src) {
  const a = src.indexOf('  float hi='),
    b = src.indexOf('  return result;', a)
  src =
    src.slice(0, a) +
    `
  float a=max(.0,R.y);
  float s=max(0.,dot(R,vec3(-.512,.797,.319)));
  float b=max(.0,dot(R,vec3(.434,.492,-.754)));
  float f=max(.0,dot(R,vec3(-.943,.239,-.231)));
  float l=max(.0,dot(R,vec3(.821,.525,.22)));
  float strip=1.-smoothstep(.06,.202,abs(R.z-.12));
  vec3 result=vec3(.098,.082,.089)+vec3(.83,.94,1.17)*a*a
     +vec3(3.84,3.75,3.53)*pow(s,16.)+vec3(.42,1.32,1.78)*pow(b,8.)
     +vec3(1.34,.925,.63)*pow(f,18.)+vec3(1.58,1.845,1.92)*pow(l,16.)
     +vec3(1.77,1.92,2.03)*max(.0,R.x)*strip;
` +
    src.slice(b)
  src = src.replace(/  vec2 causticUV[^]*?  float alpha=1\.;/, '  float pattern=0.; float alpha=1.;')
  return src
}
export function finishes(grain, clock, lite = false) {
  const materials = {}
  const tint = new T.Color()
  for (const [name, [color, metal, rough, glow, kind]] of Object.entries(recipes)) {
    const uniforms = {
      pigment: { value: new T.Color(palettes[0][color]) },
      vermilion: { value: new T.Color(palettes[0].scarlet) },
      fringe: { value: new T.Color(palettes[0].fringe) },
      gilding: { value: new T.Color(palettes[0].gold) },
      metal: { value: metal },
      rough: { value: rough },
      emission: { value: glow },
      kind: { value: kind },
      grain: { value: grain },
      time: clock,
      shade: { value: 1 },
    }
    const film = kind === 2 || kind === 3
    materials[name] = new T.ShaderMaterial({
      name,
      vertexShader,
      fragmentShader: lite ? lowPower(fragmentShader) : fragmentShader,
      uniforms,
      side: T.DoubleSide,
      transparent: film,
      depthWrite: !film,
      forceSinglePass: true,
    })
  }
  function apply(n, lerp = 1) {
    const p = palettes[n]
    for (const [key, mat] of Object.entries(materials)) {
      const u = mat.uniforms
      for (const [label, hex] of [
        ['pigment', p[recipes[key][0]]],
        ['vermilion', p.scarlet],
        ['fringe', p.fringe],
        ['gilding', p.gold],
      ]) {
        u[label].value.lerp(tint.setHex(hex), lerp)
      }
      const m = recipes[key][1]
      u.metal.value +=
        ((n === 2 && ['pearl', 'mask', 'scarlet'].includes(key) ? 0.49 : m) - u.metal.value) * lerp
    }
  }
  return { materials, apply }
}
