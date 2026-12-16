import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {ship,stages,rings,ports,library,mounts} from './hull.js'
import '../workbench/space.js'
import {corridor,stops} from './interior.js'
const $=id=>document.getElementById(id),v=(...a)=>new T.Vector3(...a)
const scene=new T.Scene
function sun(x,y,z,color,intensity){
 const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
}
scene.add(ship,new T.HemisphereLight(0xe0eaff,0x8696b8,1.12))
sun(-3,5,1.5,0xffdfb7,3.1);sun(1,2,-4,0xb5d8ff,4.1);sun(3,-2,2,0x9cb9ea,.85)
let tick=0,timer
function say(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',3000)}
const canvas=$('view')
if(!canvas.getContext('webgl2',{alpha:true,antialias:true})){
 $('toast').textContent='需要 WebGL 2，请开启浏览器硬件加速';throw Error('WebGL 2')
}
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.13
const camera=new T.PerspectiveCamera(28,1,1,6000),ortho=new T.OrthographicCamera(-1,1,1,-1,1,5000)
const orbit=new OrbitControls(camera,canvas)
orbit.enableDamping=true;orbit.minDistance=38;orbit.maxDistance=4500
let stage=4,mode='all',turn=false,awake=0
function wake(){awake=performance.now()+2000}
orbit.addEventListener('change',wake)
orbit.addEventListener('start',()=>{orbit.autoRotate=false;$('auto').classList.remove('on')})
const shots={
 all:[309,-.69,.34,1,744,395],bow:[92,-.65,.32,1,242,148],mid:[316,-.26,.33,1,315,193],aft:[574,1.32,.43,1,323,265],side:[340,0,0,1,750,380]
}
function frame(id){
 mode=id
 const [x,a,b,c,width,height]=shots[id],aspect=innerWidth/innerHeight
 const portrait=aspect<.86
 const span=Math.max(width/aspect,height)*(innerHeight<510?1.18:1)
 orbit.enabled=id!=='side'
 orbit.autoRotate=false;$('auto').classList.remove('on')
 for(let key of Object.keys(shots))$(key).classList.toggle('on',id===key)
 camera.aspect=aspect
 camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*(portrait?.045:.018),innerWidth,innerHeight)
 orbit.target.set(x,0,0)
 camera.position.copy(orbit.target).addScaledVector(v(a,b,c).normalize(),span/(2*Math.tan(14*Math.PI/180)))
 orbit.update()
 ortho.left=-span*aspect/2;ortho.right=-ortho.left;ortho.top=span/2;ortho.bottom=-span/2
 ortho.position.set(340,0,1400);ortho.lookAt(340,0,0);ortho.updateProjectionMatrix()
 wake()
}
for(let id of Object.keys(shots))$(id).onclick=()=>{
 if(id==='bow'&&stage<1)build(1)
 if(id==='aft'&&stage<3)build(3)
 frame(id)
}
function size(){
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3200000/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight,false);if(!inside)frame(mode);else wake()
}
const names=['龙骨','舰首','双环','动力','舾装']
const notes=['中央通道与桁架 · 四个 K1 安装位','前向观测台 · 双侧对接口','固定轴承座 · 四向转接通道','三联推进器 · 散热总管与推力架','']
const catalog=new Map(library.map(m=>[m.id,m]))
function load(slots){
 for(const [i,id] of slots.entries()){
  const mount=mounts[i];mount.clear()
  if(id)mount.add(catalog.get(id).model.clone())
 }
 notes[4]='全长 680 m　·　环径 210 m　·　K1 已装 '+slots.filter(Boolean).length+'/4'
}
load(['TK-01','FR-02','DK-04',null])
for(const n of names){
 const btn=document.createElement('button');btn.textContent=n
 btn.onclick=()=>{build(names.indexOf(n));frame(mode==='side'?'side':stage===0?'mid':'all')}
 $('steps').append(btn)
}
function build(n){
 stage=n
 for(let i=0;i<stages.length;i++){
  for(const g of stages[i])g.visible=i<=n
  $('steps').children[i].classList.toggle('on',n===i)
 }
 $('stage').innerHTML='<b>0'+(n+1)+'</b> / 05　'+['承力骨架','指挥舰首','重力环就位','动力段接合','全舰总装'][n]
 $('details').textContent=notes[n]
 $('spin').disabled=n<2;wake()
}
$('spin').onclick=()=>{turn=!turn;$('spin').textContent=turn?'双环暂停':'双环启动';$('spin').classList.toggle('on',turn);wake()}
$('auto').onclick=()=>{if(mode==='side')frame('all');orbit.autoRotate=!orbit.autoRotate;$('auto').classList.toggle('on',orbit.autoRotate);wake()}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
  if(f.size>8192)throw Error()
  const {schema,slots}=JSON.parse(await f.text())
  if(schema!=='astra-680/k1'||!Array.isArray(slots)||slots.length!==ports.length||!slots.every((id,i)=>id===null||catalog.get(id)?.type===ports[i].type))throw Error()
  load(slots);build(4);frame('mid');say('已载入星渊号 K1 方案，本次预览有效')
 }catch{say('请使用星渊号 V2.0 导出的 K1 配置文件')}
 e.target.value=''
}
$('save').onclick=async()=>{
 const button=$('save');button.disabled=true
 try{
  const n=stage,copy=ship.clone()
  copy.name='OLYMPUS-01'
  const buffer=await new GLTFExporter().parseAsync(copy,{binary:true,onlyVisible:true})
  const url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}))
  const a=document.createElement('a');a.download='Olympus-01-stage-'+(n+1)+'.glb';a.href=url;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000);say('已导出当前总装阶段')
 }catch{say('导出失败，请重新打开页面再试')}finally{button.disabled=false}
}
let inside=false,deck,x,z,yaw,pitch,drag,held=0
const keys=new Set(),clamp=T.MathUtils.clamp
function jump(i){
 x=stops[i][0]-2.7;z=0;yaw=.34;pitch=.025;wake()
}
stops.forEach(([,name],i)=>{
 const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>jump(i)
 $('stations').append(btn)
})
$('enter').onclick=()=>{
 $('toast').textContent=''
 deck??=corridor()
 inside=true;orbit.enabled=false;document.body.classList.add('inside')
 jump(mode==='aft'?5:mode==='mid'?2:0)
}
function release(){keys.clear();held=0;drag=null}
$('exit').onclick=()=>{
 inside=false;release();document.body.classList.remove('inside')
 orbit.enabled=mode!=='side'
 if(camera.view.fullWidth!==innerWidth||camera.view.fullHeight!==innerHeight)frame(mode)
 wake()
}
$('reverse').onclick=()=>{yaw+=Math.PI;pitch=0;wake()}
for(const [id,d] of [['back',-1],['forward',1]]){
 $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);held=d;wake()}
 $(id).onlostpointercapture=()=>held=0
}
window.addEventListener('blur',release)
window.addEventListener('keydown',e=>{
 if(!inside)return
 if(e.key==='Escape')$('exit').click()
 else {keys.add(e.code);wake()}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
canvas.onpointerdown=e=>{
 if(inside){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
 if(!drag)return
 yaw-=(e.clientX-drag[0])*.005
 pitch=clamp(pitch+(e.clientY-drag[1])*.005,-1.35,1.35)
 drag=[e.clientX,e.clientY];wake()
}
function walk(dt){
 const {cam,scene}=deck
 const f=held+Number(keys.has('KeyW'))-Number(keys.has('KeyS')),r=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
 const dist=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?12:2.6)/Math.max(1,Math.hypot(f,r))
 x=clamp(x+dist*(f*Math.cos(yaw)-r*Math.sin(yaw)),96.6,527.4)
 z=clamp(z+dist*(f*Math.sin(yaw)+r*Math.cos(yaw)),-1.2,1.2)
 cam.position.set(x,0,z);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 cam.lookAt(x+Math.cos(yaw),Math.tan(pitch),z+Math.sin(yaw))
 const i=stops.findIndex(([p])=>Math.abs(x-p)<5)
 $('readout').textContent=(i<0?'中央通道':stops[i][1])+'　·　'+x.toFixed(1)+' m'
 $('info').textContent=i<0?'沿龙骨通行 · 距离从舰首起算':stops[i][3]
 Array.from($('stations').children).forEach((btn,k)=>btn.classList.toggle('on',k===i))
 renderer.render(scene,cam)
}
window.addEventListener('resize',size)
build(4);size()
function animate(now){
 requestAnimationFrame(animate)
 const dt=Math.min(.1,(now-tick)/1000);tick=now
 if(inside){if(!document.hidden&&(held||keys.size||now<=awake))walk(dt);return}
 if(document.hidden||(!turn&&!orbit.autoRotate&&now>awake))return
 if(turn&&stage>=2){rings[0].rotation.x+=dt*.16;rings[1].rotation.x-=dt*.16}
 if(orbit.enabled)orbit.update(dt)
 renderer.render(scene,orbit.enabled?camera:ortho)
}
requestAnimationFrame(animate)
