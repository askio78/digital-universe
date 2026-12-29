import * as T from 'three'
import {bridge,sky} from '../../olympus/bridge.js'
import {flagWindows} from '../../olympus/flagWindows.js'
import {table} from '../../olympus/flagFloor.js'
import {hoists,levels,centres,lounge} from '../../olympus/hangars.js'

const $=id=>document.getElementById(id),canvas=$('world'),v=(...a)=>new T.Vector3(...a)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.13;renderer.autoClear=false
const room=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.025,5200)
cam.layers.set(27);cam.layers.enable(26)
renderer.setClearColor(0x020611)
sky(room)
const br=bridge(room)
const dc={s:{id:''},state:()=>({p:101})}
br.update({y:30,open:0},flagWindows(dc),dc,{powered:()=>true})
const screen=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
const tint=new T.MeshBasicMaterial({color:0x010819,transparent:true,opacity:.55,depthWrite:false,depthTest:false,toneMapped:false})
const plane=new T.Mesh(new T.PlaneGeometry(2,2),tint);plane.position.z=-1;plane.layers.set(0);screen.add(plane)
const overlay=new T.Scene(),mount=new T.Group(),pivot=new T.Group(),hull=new T.Group()
const deck=28.3-.85+.856
const center=v(79+table.v,deck+.30,0)
mount.position.copy(center);overlay.add(mount);mount.add(pivot);pivot.add(hull)
pivot.scale.setScalar(1/800);hull.position.x=-340
const entries=[],fx=new T.Group(),detail=new T.Group()
hull.add(fx,detail)
function positions(b64){
 const buf=Uint8Array.from(atob(b64),s=>s.charCodeAt(0))
 return Float32Array.from(new Int16Array(buf.buffer),n=>n/40)
}
function geo(src){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(positions(src),3))
 return g
}
const clock={value:0}
for(const [k,[tri,edge]] of Object.entries(meshData)){
 const geometry=geo(tri);geometry.computeVertexNormals()
 const uni={tick:clock,col:{value:new T.Color()},strength:{value:1}}
 const material=new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true,
 vertexShader:`varying vec3 N;varying vec3 P;varying vec3 local;
 void main(){vec4 pos=modelViewMatrix*vec4(position,1.);P=-pos.xyz;N=normalMatrix*normal;local=position;gl_Position=projectionMatrix*pos;}`,
 fragmentShader:`uniform float tick,strength; uniform vec3 col;
 varying vec3 N;varying vec3 P;varying vec3 local;
 void main(){
 vec3 n=normalize(N);
 float edge=pow(1.-abs(dot(n,normalize(P))),2.);
 float lit=.23+.54*abs(dot(n,normalize(vec3(.30,.86,.41))))+.32*edge;
 float bands=smoothstep(.78,1.,cos(local.y*1.18))*.10;
 float scan=1.-smoothstep(0.,22.,abs(local.x-mod(tick*79.,820.)+64.));
 vec3 c=col*(lit+bands+.28*scan)+vec3(.16,.34,.36)*edge+.08*scan;
 gl_FragColor=vec4(c,strength*(.76+.20*edge+.1*scan));
 #include <colorspace_fragment>
 }`})
 const mesh=new T.Mesh(geometry,material);mesh.renderOrder=2;hull.add(mesh)
 const lines=new T.LineSegments(geo(edge),new T.LineBasicMaterial({color:0x80e6ff,transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
 lines.renderOrder=6;hull.add(lines)
 entries.push({k,mesh,lines,uni})
}
const palettes={
 ring:[0x2eacfa,0x99eeff],truss:[0x258be2,0x6de4ff],drive:[0x239beb,0x96f3ff],
 bay:[0x50d6fc,0x96ffff],port:[0x338dce,0x70d3ff],skin:[0x52cbff,0x9efaff],inside:[0x38e8ba,0xafffdf]
}
function wire(parent,pts,color,opacity,order=7,closed=false){
 const geo=new T.BufferGeometry().setFromPoints(pts)
 const obj=new (closed?T.LineLoop:T.Line)(geo,new T.LineBasicMaterial({color,transparent:true,depthWrite:false,opacity,toneMapped:false,blending:T.AdditiveBlending}))
 obj.renderOrder=order;parent.add(obj);return obj
}
function circle(parent,r,y,color,opacity){
 return wire(parent,Array.from({length:144},(_,i)=>v(Math.cos(i*Math.PI/72)*r,y,Math.sin(i*Math.PI/72)*r)),color,opacity,7,true)
}
const rings=[]
for(const r of [.118,.18,.25,.273,.37,.396])rings.push(circle(mount,r,-.295,0x4cdaff,r===.273?.82:.44))
const circleTicks=[]
for(let i=0;i<120;i++){
 const c=Math.cos(i*Math.PI/60),s=Math.sin(i*Math.PI/60)
 for(const r of [.365,i%10?.356:.328])circleTicks.push(v(c*r,-.294,s*r))
}
const ticks=new T.LineSegments(new T.BufferGeometry().setFromPoints(circleTicks),new T.LineBasicMaterial({color:0x99f8ff,transparent:true,opacity:.73,toneMapped:false}))
mount.add(ticks)
const glow=new T.Mesh(new T.PlaneGeometry(.89,.89),new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,
 vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 u; void main(){float r=length(u-.5)*2.;gl_FragColor=vec4(.025,.65,1.,.46*pow(max(0.,1.-r),1.7)+.12*exp(-abs(r-.62)*55.));}'}))
glow.rotation.x=-Math.PI/2;glow.position.y=-.295;mount.add(glow)
const rays=new T.Mesh(new T.CylinderGeometry(.32,.17,.305,72,1,true),new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
 vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 u;void main(){float f=pow(1.-u.y,1.75)*(.12+.06*pow(abs(sin(u.x*176.)),8.));gl_FragColor=vec4(.05,.75,1.,f);}'}))
rays.position.y=-.145;mount.add(rays)
function block(parent,p,size,color,alpha=.9){
 const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,depthTest:false,depthWrite:false,toneMapped:false})
 const b=new T.Mesh(new T.BoxGeometry(...size),mat);b.position.set(...p);b.renderOrder=10;parent.add(b);return b
}
const y=levels[1],mid=(centres[0]+centres.at(-1))/2
const incident=v(mid,y,lounge)
const area=block(fx,[mid,y,lounge],[68,9,7],0xff4027)
for(const x of hoists){
 block(fx,[x,y,(lounge+14)/2],[5,6,lounge-14],0xff794f)
 block(fx,[x,y,14],[10,15,4],0xd690ff)
}
const beacon=new T.Group();fx.add(beacon);beacon.position.copy(incident)
for(const s of [19,26]){
 const t=new T.Mesh(new T.RingGeometry(s-1.4,s,60),new T.MeshBasicMaterial({color:0xff693c,depthTest:false,depthWrite:false,side:T.DoubleSide,transparent:true,toneMapped:false}))
 t.renderOrder=14;beacon.add(t)
}
const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=128
const hc=haloCanvas.getContext('2d'),rad=hc.createRadialGradient(64,64,0,64,64,64)
rad.addColorStop(0,'#ffffffff');rad.addColorStop(.34,'#ffae77ad');rad.addColorStop(1,'#ff5c2200')
hc.fillStyle=rad;hc.fillRect(0,0,128,128)
const flare=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(haloCanvas),color:0xff371b,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}))
flare.scale.set(145,145,1);flare.position.copy(incident);flare.renderOrder=11;fx.add(flare)
const route=(p,s,c)=>block(detail,p,s,c,.92)
route([291,0,0],[389,4,4],0xffb75e)
route([100,15,4.5],[4,30,4],0xffb75e)
route([89,28,0],[21,5,17],0x7fffe2)
for(const d of [1,-1]){
 for(const level of levels){
  route([mid,level,d*lounge],[68,3.7,3.7],0x67ffd8)
  for(const x of hoists)route([x,level,d*lounge/2],[3,3,lounge],0x67ffd8)
 }
 for(const x of hoists)route([x,y/2,0],[3,y,3],0xffb75e)
}
overlay.traverse(o=>o.layers.set(26))
const url=location.hash.slice(1).split('/')
let mode=['fault','xray'].includes(url[1])?url[1]:'normal'
let view=['capt','hall'].includes(url[0])?url[0]:'table'
let high=url.includes("high"),broad=url.includes("side"),folded=false,spin=false,clean=false,pan=0,pitch=0,zoom=1,turn=0,dirty=true,previous=0
const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
const cpu=debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
const reduced=cpu||matchMedia('(prefers-reduced-motion: reduce)').matches
const active=(el,on)=>el.setAttribute('aria-pressed',String(on))
const readouts={
 normal:['全舰正常','双环与主轴 · 无活动告警','#77f5d6'],
 fault:['HL2　失压演示','左舷上层人员廊　·　模拟隔离<br>舱压 42.6 kPa ↓　·　人员待清点','#ff926d'],
 xray:['结构透视','金色主轴与升降井　·　青绿人员廊','#8cf4ef']
}
function refresh(){
 const height=high?.60:.30
 pivot.position.y=height-.30
 rays.scale.y=height/.30;rays.position.y=height/2-.295
 $('raise').textContent=high?'降至 0.30 m':'升至 0.60 m'
 $('side').textContent=broad?'舰首朝前':'横向展示'
 $('comparison').hidden=folded
 const x=mode==='xray',f=mode==='fault'
 for(const {k,mesh,lines,uni} of entries){
  const ghost=x&&['skin','ring','port','drive','bay'].includes(k)
  const [col,edge]=palettes[k]
  mesh.visible=lines.visible=k!=='inside'||x
  mesh.material.depthWrite=!ghost
  mesh.renderOrder=ghost?4:2
  uni.col.value.set(x&&k==='truss'?0xfaa34c:f&&k==='bay'?0x1d82bf:col)
  uni.strength.value=ghost?(k==='ring'?.095:.028):.99
  lines.material.color.set(x&&k==='truss'?0xffd291:edge)
  lines.material.opacity=ghost?(k==='ring'?.11:.038):k==='drive'?.25:.50
 }
 fx.visible=f;detail.visible=x;mount.visible=!folded
 for(const [type,val] of [['view',view],['mode',mode]])for(const b of document.querySelectorAll('[data-'+type+']'))active(b,b.dataset[type]===val&&!(type==='mode'&&folded))
 const [title,status,accent]=readouts[mode]
 document.body.style.setProperty('--accent',accent)
 $('readout').innerHTML='<b>'+title+'</b><div>'+status+'</div>'
 active($('fold'),folded);active($('spin'),spin)
 $('fold').querySelector('span').textContent=folded?'展开投影':'收起投影'
 $('hint').textContent=(view==='table'?'拖动环视圆台':'拖动转头')+'　·　滚轮或双指缩放　·　双击复位'
 $('badge').textContent=folded?'投影已收起':view==='capt'?'舰长席　/　眼高 1.18 m　·　'+((pan||pitch||zoom!==1)?'自由观察':'原始视角'):view==='hall'?'D++　/　16 岗 · 三级甲板':'1 ∶ 800　 /　 0.85 m'
 document.body.classList.toggle('clean',clean)
 $('ui').querySelector('use').setAttribute('href',clean?'#expand':'#collapse')
 $('ui').title=(clean?'显示界面':'隐藏界面')+' (F2)';$('ui').setAttribute('aria-label',clean?'显示界面':'隐藏界面')
 const h='#'+view+'/'+mode+(high?'/high':'')+(broad?'/side':'')
 if(location.hash!==h)try{history.replaceState(null,'',h)}catch{}
 dirty=true
}
function camera(){
 const a=innerWidth/innerHeight;cam.aspect=a
 if(view==='table'){
  const phi=.49+pan,e=.328+pitch
  const r=(high?1.58:1.31)*zoom*Math.max(1,(high?1.16:1.36)/a)
  cam.position.copy(center);if(high)cam.position.y+=.24;cam.position.addScaledVector(v(Math.sin(phi)*Math.cos(e),Math.sin(e),Math.cos(phi)*Math.cos(e)),r)
  cam.lookAt(center.x,center.y+(high?.142:-.059),0);cam.fov=35
 }else{
  const [x,y,z,rx,ry,f]=POSE[view]
  cam.position.set(79+z,28.3+y,-x);cam.rotation.set(rx+pitch,Math.PI/2+ry+pan,0,'YXZ')
  cam.fov=Math.min(109,Math.max(f,2*Math.atan(1.04/a)*180/Math.PI)*zoom)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
const labelSets={
 normal:[],
 fault:[[incident,'HL2　失压','左舷 · 上层人员廊',1]],
 xray:[[v(100,30,4.5),'L01','舰桥升降井',-1],[v(348,41.5,43.5),'HL2','上层人员廊',1],[v(421,0,0),'中央龙骨','轴向结构',2]]
}
function annotate(){
 const labels=view==='table'&&!clean&&!folded?labelSets[mode]:[]
 const W=innerWidth,H=innerHeight
 let paths='',html=''
 for(const [p,name,desc,n] of labels){
  const loc=p.clone().applyMatrix4(hull.matrixWorld).project(cam)
  const x=(loc.x+1)*W/2,y=(1-loc.y)*H/2
  if(x<0||x>W||y<0||y>H||loc.z>1)continue
  const slim=W<680,low=H<520
  if((slim||low)&&n!==1)continue
  const off=n===2?1:-1
  const dx=T.MathUtils.clamp(x+(n===-1?-1:1)*Math.min(W*.105,144),110,W-126)
  let dy=T.MathUtils.clamp(y+off*Math.min(H*.21,160),slim&&!low?203:(low?78:128),H-(slim&&!low?180:low?70:134))
  if(!low&&!slim&&dx<340&&dy<203)dy=203
  const anchor=dx<x?'translate(-100%,-50%)':'translate(0,-50%)'
  paths+='<path d="M'+x+' '+y+' L'+(x+(dx-x)*.55)+' '+dy+' L'+dx+' '+dy+'"/><circle cx="'+x+'" cy="'+y+'" r="3"/>'
  html+='<div class="pin" style="left:'+dx+'px;top:'+dy+'px;transform:'+anchor+'">'+name+'<em>'+desc+'</em></div>'
 }
 $('leader').innerHTML=paths;$('pins').innerHTML=html
}
function resize(){
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2500000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false);dirty=true
}
function home(){pan=pitch=turn=0;zoom=1;spin=false;broad=false;refresh()}
function select(v){view=v;pan=pitch=0;zoom=1;spin=false;refresh()}
addEventListener('hashchange',()=>{
 const [v,m,...opts]=location.hash.slice(1).split('/')
 if(!['table','capt','hall'].includes(v)||!['normal','fault','xray'].includes(m))return
 high=opts.includes('high');broad=opts.includes('side');turn=0;folded=false;mode=m;select(v)
})
function effect(m){mode=m;folded=false;refresh()}
function toggle(){folded=!folded;spin=false;refresh()}
function rotate(){spin=!spin;folded=false;refresh()}
$('raise').onclick=()=>{high=!high;refresh()}
$('side').onclick=()=>{broad=!broad;turn=0;spin=false;refresh()}
function hide(){clean=!clean;refresh()}
function scale(s){zoom=T.MathUtils.clamp(zoom*s,view==='table'?.49:.32,view==='table'?1.49:1.5);refresh()}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>select(b.dataset.view)
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>effect(b.dataset.mode)
$('spin').onclick=rotate;$('fold').onclick=toggle;$('ui').onclick=hide;$('reset').onclick=home
$('plusBtn').onclick=()=>scale(.82);$('minusBtn').onclick=()=>scale(1/.82)
const fingers=new Map()
const span=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)}
canvas.onpointermove=e=>{
 const p=fingers.get(e.pointerId);if(!p)return
 const d=fingers.size===2?span():0
 fingers.set(e.pointerId,e)
 if(d>0){scale(d/Math.max(2,span()));return}
 const near=view==='table'
 const k=(near?4:1.8)*Math.min(1,zoom)/Math.min(innerWidth,innerHeight)
 if(e.shiftKey){turn+=(e.x-p.x)*k;spin=false}
 else{
 pan+=(p.x-e.x)*k
 pitch=T.MathUtils.clamp(pitch+(e.y-p.y)*k*(near?1:-1),near?-.38:-1.15,near?1.12:1.4)
 }
 refresh()
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(T.MathUtils.clamp(e.deltaY*.0012,-.25,.25)))}
canvas.ondblclick=home
addEventListener('resize',resize)
addEventListener('keydown',e=>{
 if(e.code==='Space'&&e.target.tagName==='BUTTON')return
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
  e.preventDefault();turn+=e.code==='ArrowLeft'?-.16:.16;spin=false;refresh();return
 }
 const fn={Digit1:()=>effect('normal'),Digit2:()=>effect('fault'),Digit3:()=>effect('xray'),KeyC:()=>select('capt'),KeyT:()=>select('table'),KeyG:()=>select('hall'),KeyR:home,KeyH:toggle,Space:rotate,F2:hide,Escape:()=>{clean=false;refresh()}}[e.code]
 if(fn){e.preventDefault();fn()}
})
function render(time){
 requestAnimationFrame(render)
 const dt=time-previous
 if(!dirty&&(!spin&&(reduced||folded)||dt<(spin?28:mode==='fault'?50:85)))return
 if(spin)turn+=Math.min(.12,dt*.001)*.35
 clock.value=time*.001
 pivot.rotation.y=turn+(broad?Math.PI/2:0)
 const pulse=reduced?0:Math.sin(time*.0045)
 beacon.scale.setScalar(1+pulse*.13)
 flare.material.opacity=.76+pulse*.22;area.material.opacity=.88+.10*pulse
 if(dirty)camera()
 beacon.quaternion.copy(pivot.quaternion).invert().multiply(cam.quaternion)
 renderer.clear()
 renderer.render(room,cam)
 if(view==='table'){tint.opacity=.57;renderer.render(screen,screenCam)}
 if(!folded)renderer.render(overlay,cam)
 if(dirty||spin)annotate()
 previous=time;dirty=false
 if($('loading'))$('loading').remove()
}
resize();refresh();render(0)
