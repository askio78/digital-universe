import * as T from 'three'
import {deckLayer,wellLayer,trackLayer,outerLayer} from './hadesInterior.js'
import {pointFor} from './hadesSpec.js'
import {slot} from './crossLine.js'

const $=id=>document.getElementById(id)
const vector=a=>new T.Vector3(...a)
const shots={
 fit:{name:'右舷 X02 · 全舰定位',target:[316,-6,-15],dir:[.86,-.49,-1],span:[262,186],layers:[0],
  note:'上置双舷机库 B　·　中空母港 C　·　B1 回运线保留',
  pins:[['HR 右舷机库',[316,47,-58],37],['X02 哈迪斯',[316,-10,-76],39],['母港 C',[316,-58,0],28]]},
 skin:{name:'右舷 X02 · 承力与接口',target:[316,-14,-46],dir:[.7,.74,.63],span:[81,64],layers:[outerLayer],
  note:'40 × 36 × 22 m　·　前后两组承力桁架　·　人员与箱轨分离',
  pins:[['HX-A',[304.5,1.69,-22],32],['HX-B',[317.12,1.69,-22],54],['HAD-01',[316,-5,-60],50],['后支座',[331.75,-12.71,-15],32]]},
 deck:{name:'哈迪斯 · 密封接收层',target:[316,-9.28,-59.56],dir:[.29,1.13,.85],span:[51.7,41.7],layers:[deckLayer],
  note:'蓝色清洁廊　·　橙色工业浓液　·　紫色异常隔离　·　绿色有机预留',
  pins:[['有机预留',[304,-7.4,-69.55],38],['工业浓液',[316,-7.4,-69.55],38],['异常隔离',[328,-7.4,-69.55],38],
   ['接收双闸',[308.82,-9,-59],26],['清洁侧',[317.12,-9.35,-49.15],23],['四人避难',[329.85,-8.1,-45.76],45]]},
 wells:{name:'HX-A / HX-B · 人员接驳',target:[311,-6.1,-30.75],dir:[.95,.81,.66],span:[34.6,27.4],layers:[wellLayer],
  note:'自 G01 下降 9 m　·　两路双闸　·　G01 全段隔离时两井均停用',
  pins:[['HX-A 主井',[304.5,1.74,-22],29],['HX-B 备用井',[317.12,1.74,-22],29],['接收层',[317.12,-8,-41.78],38]]},
 dock:{name:'LC-01 · 原座侧取',target:[309.85,-9.17,9.54],dir:[.21,1,.315],span:[6.8,6.8],layers:[13,14],
  note:'检视剖切　·　四个原座　·　B1 第 40 秒签收　·　第 64 秒归位　·　侧壁可拆输出盒',pins:[]},
 trace:{name:'密封箱轨 · 跟箱',target:[308.82,-10.1,-32],dir:[1,.55,.46],span:[3.8,2.62],layers:[trackLayer,13,14],
  note:'随箱剖切　·　箱号随货移动　·　两道隔离门互锁　·　故障后人工复通',pins:[]}
}
export function hadesView(camera,orbit,controller,wake){
 const buttons=[...document.querySelectorAll('[data-hx-view]')]
 let mode='deck',active=false,margin=0,folded=false,hooks=[],sizeKey='',scale=0,focus,followKey=''
 let selection=0
 const compact=()=>innerWidth<=860||innerHeight<=525
 function aperture(){
  const w=innerWidth,h=innerHeight
  folded=document.body.classList.contains('folded')
  const sheet=innerWidth>860&&!$('hxDock').hidden&&!folded
  margin=sheet?w-$('hxDock').getBoundingClientRect().left+12:0
  const top=folded?19:h<=525?44:108,bottom=folded?19:h<=525?76:w<=560?155:133
  return {w,h,top,bottom,width:Math.max(184,w-margin-38),height:Math.max(118,h-top-bottom)}
 }
 function fit(reset=false){
  if(!active)return
  const {w,h,top,bottom,width,height}=aperture()
  const shot=shots[mode],a=shot.span
  camera.fov=mode==='trace'||mode==='dock'?51:28
  camera.near=['trace','dock'].includes(mode)?.018:.11
  camera.setViewOffset(w,h,margin/2,(bottom-top)/2,w,h)
  camera.layers.disableAll()
  for(const i of shot.layers)camera.layers.enable(i)
  orbit.minDistance=mode==='trace'||mode==='dock'?.43:mode==='fit'?38:3
  orbit.maxDistance=mode==='fit'?3900:mode==='trace'||mode==='dock'?95:500
  const d=Math.max(a[0]*h/width,a[1]*h/height)/(2*Math.tan(camera.fov*Math.PI/360))
  const ratio=reset||!scale?1:camera.position.distanceTo(orbit.target)/scale
  const dir=reset?vector(shot.dir):camera.position.clone().sub(orbit.target)
  if(reset){orbit.target.copy(vector(shot.target));focus=null;followKey=''}
  camera.position.copy(orbit.target).addScaledVector(dir.normalize(),d*ratio)
  camera.updateProjectionMatrix()
  scale=d
  sizeKey=[w,h,margin,folded].join('/')
  orbit.update()
  wake()
 }
 function select(id){
  if(!Object.hasOwn(shots,id))return
  mode=id
  const s=shots[id]
  $('hxName').textContent=s.name;$('hxLegend').textContent=s.note
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(id===b.dataset.hxView)))
  hooks=s.pins.map(([label,point,len])=>{
   const el=document.createElement('div')
   el.textContent=label
   return {el,at:vector(point),len}
  })
  $('hxPins').replaceChildren(...hooks.map(p=>p.el))
  fit(true)
 }
 function toggle(on){
  const old=active;active=on
  if(!active){
   camera.fov=28;camera.near=1;camera.layers.set(0);camera.clearViewOffset()
   orbit.minDistance=38;orbit.maxDistance=4500
  }else if(!old){
   select(({'#hadesFit':'fit','#hadesWells':'wells','#hadesLine':'dock','#hadesHull':'skin','#hadesTrace':'trace'})[location.hash]||'deck')
  }else fit(true)
 }
 function draw(q){
  if(!active)return
  aperture()
  if(sizeKey!==[innerWidth,innerHeight,margin,folded].join('/'))fit()
  if(mode==='trace'||mode==='dock'){
   const tool=mode==='trace'&&q.tool
   const t=q.job?.t??0
   // Inspect seats from inside the original wall, never through the
   // roof. Keep a stable follow offset as the parcel changes level.
   const next=tool?vector([309.28,-8.74,7.055]):mode==='dock'?vector([309.63,-9.18,9.65]):
    vector(q.pose?.box||(q.store.length?pointFor(q.store.at(-1)):slot(selection)))
   const key=tool?'service':mode==='dock'?'dock':q.job?t<6.4?'pick':t<14?'output':t<29.5?'route':t<40.5?'under':'hall':q.store.length?'hall':'pick'
   if(key!==followKey){
    if(mode==='trace'){
     $('hxName').textContent=key==='service'?'LC-01 · 密封件抽换':shots.trace.name
     $('hxLegend').textContent=key==='service'?'双端封堵　·　向上抽出 0.84 m　·　不占 B1 吊具行程':shots.trace.note
    }
    const dirs={service:[1.5,.32,.78],dock:[-.77,1.17,.045],pick:[.65,1.05,.42],output:[-.87,.16,.31],route:[.95,.24,.48],under:[1.2,.29,.42],hall:[-.68,.87,.91]}
    orbit.target.copy(next)
    const dist=key==='dock'?Math.max(5.1,5.1*innerHeight/(innerWidth-margin-28)):key==='service'?2.57:key==='pick'?2.12:key==='hall'?3.45:2.54
    camera.position.copy(next).addScaledVector(vector(dirs[key]).normalize(),dist*(key!=='dock'&&innerWidth<550?1.45:1))
    camera.layers.set(key==='hall'?deckLayer:trackLayer)
    if(['pick','dock','service'].includes(key)){camera.layers.enable(13);camera.layers.enable(14)}
    camera.fov=51
    camera.updateProjectionMatrix()
    followKey=key
   }else if(focus){
    camera.position.add(next).sub(focus)
    orbit.target.add(next).sub(focus)
   }
   focus=next;orbit.update()
  }
  if(folded||compact())return
  camera.updateMatrixWorld()
  const placed=[]
  for(const {el,at,len} of hooks){
   const a=at.clone().project(camera)
   const x=(a.x+1)*innerWidth/2,tip=(1-a.y)*innerHeight/2
   let y=tip-len-18
   const blocked=()=>placed.some(([u,v])=>Math.abs(x-u)<105&&Math.abs(y-v)<38)
   if(blocked())y-=42
   el.hidden=blocked()||a.z< -1||a.z>1||y<119||x<64||x>innerWidth-margin-60||tip>innerHeight-116
   if(!el.hidden){
    placed.push([x,y]);el.style.left=x+'px';el.style.top=y+'px';el.style.setProperty('--ht',tip-y-17+'px')
   }
  }
 }
 for(const b of buttons)b.onclick=()=>select(b.dataset.hxView)
 $('hxReset').onclick=()=>select(mode)
 const cut=new T.Plane(),ceiling=new T.Plane(new T.Vector3(0,-1,0),-8.914)
 function render(renderer,scene){
  const old=renderer.clippingPlanes
  if(mode==='dock'||mode==='trace'&&followKey==='pick')renderer.clippingPlanes=[ceiling]
  else if(mode==='trace'&&focus){
   const dir=camera.position.clone().sub(focus).normalize()
   cut.setFromNormalAndCoplanarPoint(dir.clone().negate(),focus.clone().addScaledVector(dir,.356))
   renderer.clippingPlanes=[cut]
  }
  try{renderer.render(scene,camera)}finally{renderer.clippingPlanes=old}
 }
 return {draw,render,select,toggle,fit,mode:()=>mode,selectSeat:i=>{selection=i}}
}
