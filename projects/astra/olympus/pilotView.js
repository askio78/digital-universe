// Only the camera and projected labels change here. Site commands are
// issued against the same controller from the M02 and LC-01 walking planes.
import * as T from 'three'
import {volumes as box,stroke,join} from './pilotSpec.js'
const $=id=>document.getElementById(id)
const vec=a=>new T.Vector3(...a)
const shots={
 feed:{title:'波塞冬 · 发送泵组',at:[341.63,-6.8,-23.6],dir:[-.51,.41,1],size:[5.2,3.52],
  legend:'M02　/　可拆泵组　·　闭式取样　·　下抽 1.70 m',
  pins:[['取样与冲洗',[340.08,-6.51,-23.60],53,'feed'],['P–01 泵组',[341.5,-6.38,-23.6],78,'feed'],['V1 入口阀',[343,-6.51,-23.6],54,'feed']]},
 line:{title:'固定试验管 · 全线',at:[330.6,-6.18,-10.84],dir:[.49,1,.44],size:[47,35],
  legend:'M02　→　LC-01　 /　 67.19 m　·　独立计量　·　支根断开',
  pins:[['M02 · 发送',box.feed,52,'feed'],['X02 盲板',join,47],['L03 旁通',[322.5,-8.9,-5.2],47],['LC-01 · 接收',box.receiver,55,'receiver']]},
 end:{title:'LC-01 · 独立接收盒',at:[318.18,-8.82,3.98],dir:[-.78,.52,1],size:[4.65,3.5],
  legend:'向舰尾偏置 1.24 m　·　末阀下抽 1.40 m　·　接收盒下抽 1.80 m',
  pins:[['V2 末阀',[317.4,-8.56,2.8],55,'drain'],['接收盒',[318.42,-8.56,4.8],82,'receiver'],['液位',[319.16,-8.76,5.14],47,'receiver']]},
 cap:{title:'支根 · 机械盲板',at:[322.5,-7.76,-23.60],dir:[.22,.065,1],size:[3.5,2.55],
  legend:'可见断口　/　至 X02 的 21.80 m 仅预留　·　HAD-01 不接液',
  pins:[['主线 T 点',join,62],['机械锁',[322.89,-7.27,-23.51],47],['断口',[322.5,-7.67,-23.6],33]]},
 parallel:{title:'管输与 B1 箱运',at:[326,-6.45,-10.85],dir:[-.41,1,.46],size:[54,42],
  legend:'P-01　67.19 m　/　B1　72.892 m　·　同一批次仅走一条线',
  pins:[['M02 泵组',box.feed,42,'feed'],['独立接收',box.receiver,49,'receiver'],['B1 轨道',[312,-9,-12],45],['B1 原座',[310,-9.18,9.65],48]]},
 fit:{title:'波塞冬 · 全舰定位',at:[321,-8,-7],dir:[.75,-.66,-1],size:[264,206],
  legend:'上置双舷机库 B　·　中空母港 C　·　双侧短颈与 B1 保留',
  pins:[['M02',[344.18,-1.8,-26.51],45],['P-01',join,68],['X02 · 哈迪斯',[316,-16,-68],42],['母港 C',[316,-43,0],40]]}
}
const options=[...document.querySelectorAll('[data-pl-view]')]
export function pilotView(camera,orbit,wake){
 let active=false,mode='feed',pins=[],scale=0,key='',shift=0
 function area(){
  const w=innerWidth,h=innerHeight,off=document.body.classList.contains('folded')
  const margin=w>910&&!$('plDock').hidden&&!off?w-$('plDock').getBoundingClientRect().left+9:0
  const top=off?12:h<550?51:w<666?147:111,bottom=off?12:h<550?88:w<666?195:142
  return {w,h,margin,top,bottom,size:[w,h,off,margin].join('/')}
 }
 function fit(reset=false){
  if(!active)return
  const {w,h,top,bottom,margin,size}=area(),s=shots[mode]
  const close=['feed','end','cap'].includes(mode)
  const width=Math.max(185,w-margin-36),height=Math.max(102,h-top-bottom)
  camera.aspect=w/h
  camera.fov=close?35:28;camera.near=close?.015:.16
  camera.setViewOffset(w,h,margin/2,(bottom-top)/2,w,h)
  camera.layers.set(mode==='fit'?0:31)
  if(mode==='parallel')camera.layers.enable(13)
  orbit.minDistance=close?.3:mode==='fit'?38:2
  orbit.maxDistance=mode==='fit'?4500:close?50:450
  const d=Math.max(s.size[0]*h/width,s.size[1]*h/height)/(2*Math.tan(camera.fov*Math.PI/360))
  const ratio=reset||!scale?1:camera.position.distanceTo(orbit.target)/scale
  const dir=reset?vec(s.dir):camera.position.clone().sub(orbit.target)
  if(reset){orbit.target.copy(vec(s.at));shift=0}
  camera.position.copy(orbit.target).addScaledVector(dir.normalize(),d*ratio)
  camera.updateProjectionMatrix();scale=d;key=size
  orbit.update();wake()
 }
 function select(id){
  if(!Object.hasOwn(shots,id))return
  mode=id
  const s=shots[id]
  $('plTitle').textContent=s.title
  $('plCaption').textContent=s.legend
  for(const el of options)el.setAttribute('aria-pressed',String(el.dataset.plView===id))
  pins=s.pins.map(([text,p,len,kit])=>{
   const el=document.createElement('div')
   el.textContent=text
   return {el,at:vec(p),len,kit}
  })
  $('plPins').replaceChildren(...pins.map(p=>p.el))
  fit(true)
 }
 function toggle(on){
  active=on
  if(!on){
   camera.layers.set(0);camera.clearViewOffset();camera.fov=28;camera.near=1
   camera.updateProjectionMatrix()
   orbit.minDistance=38;orbit.maxDistance=4500
  }else select(({'#poseidonLine':'line','#poseidonEnd':'end','#poseidonBranch':'cap','#poseidonFit':'fit','#poseidonB1':'parallel'})[location.hash]||'feed')
 }
 function draw(q){
  if(!active)return
  const {w,h,margin,top,bottom,size}=area()
  if(key!==size)fit()
  const follow=(mode==='feed'?stroke.feed:mode==='end'?stroke.receiver:0)*q.g.stroke*.84
  orbit.target.y+=shift-follow;camera.position.y+=shift-follow
  shift=follow
  camera.updateMatrixWorld()
  const used=[]
  for(const {el,at,len,kit} of pins){
   const a=at.clone()
   if(kit)a.y-=stroke[kit]*q.g.stroke
   a.project(camera)
   const x=(1+a.x)*w/2,tip=(1-a.y)*h/2
   let y=tip-len-27
   const blocked=()=>used.some(([u,v])=>Math.abs(u-x)<114&&Math.abs(v-y)<31)
   if(blocked())y-=36
   el.hidden=blocked()||a.z< -1||a.z>1||x<72||x>w-margin-72||y<top+6||tip>h-bottom+14
   if(!el.hidden){
    used.push([x,y])
    el.style.left=x+'px';el.style.top=y+'px'
    el.style.setProperty('--len',tip-y-27+'px')
   }
  }
 }
 options.forEach(el=>el.onclick=()=>select(el.dataset.plView))
 const reset=()=>select(mode)
 $('plReset').onclick=reset
 return {fit,toggle,draw,select,reset}
}
