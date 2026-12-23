import {stocked} from './warehouse.js'
import {outerStop,acceptedAt} from './ringFreight.js'
import {berth,unloaded} from './keel.js'
import {delivered} from './dispatch.js'
import {refining,complete} from './refining.js'
import {slots} from './isolation.js'
import * as T from 'three'
import {ease} from './terrain.js'

// Fictional instrument readings for the LC-01 training station.
export const samples=[
 {name:'水冰',seal:true,ice:94,metal:2},
 {name:'矿石',seal:true,ice:3,metal:76},
 {name:'密封异常',seal:false,ice:42,metal:27}
]
export const review=8.4,sorted=14,held=18
export function classify({seal,ice,metal}){
 if(!seal)return {lane:0,kind:'密封异常',port:'C · 隔离处理'}
 if(ice>=80&&metal<20)return {lane:-1,kind:'水冰',port:'A · 低温待加工'}
 if(metal>=60&&ice<20)return {lane:1,kind:'金属矿石',port:'B · 矿料待加工'}
 return {lane:0,kind:'成分不明',port:'C · 隔离处理'}
}
export function check(t,sample,decision='',count=0){
 if(count>=slots.length&&decision==='hold')decision=''
 const result=classify(sample)
 const trunk=['trunk','unload','sync','store','shelve'].includes(decision)
 const limits={release:sorted,refine:complete,dispatch:delivered,trunk:berth,unload:unloaded,sync:outerStop,store:acceptedAt,shelve:stocked}
 const release=Object.hasOwn(limits,decision)&&result.lane!==0
 const limit=decision==='hold'?held:release?limits[decision]:review
 t=Math.min(limit,Math.max(0,t))
 const ramp=(a,b)=>ease((t-a)/(b-a))
 const entry=ramp(0,.72)-ramp(2.8,3.6)
 const exit=release?ramp(review,9.2)-ramp(11.3,12.1):0
 const mill=refining(t,release?result.lane:0,sample)
 const z=-1.5-1.07*mill.travel-ramp(.8,2.7)-(release?ramp(9.3,11.2)*1.05:0)
 const hold=decision==='hold'
 const rise=hold?ramp(9.8,10.9):0,seal=hold?ramp(10.9,11.5):0
 const side=hold?ramp(11.6,12.5)-ramp(15.4,16.3):0
 const travel=hold?ramp(12.6,15.3):0
 const cPan=hold?ramp(review,13.7):0
 const x=hold?slots[count]*travel:release?result.lane*.67*ramp(12.15,13.85):0
 const beam=t>=3.8&&t<7.8
 const progress=Math.max(0,Math.min(1,(t-3.8)/4))
 const isolation=hold?ramp(review,9.8)-ramp(16.4,held):0
 const phase=[[.8,'开启入舱门'],[2.8,'货箱进舱'],[3.8,'关闭入舱门'],[5.8,'密封检查'],[7.8,'成分扫描'],[review,'核对分类']].find(([end])=>t<end)?.[1]||
  (hold?(t<9.8?'锁闭主闸':t<11.6?'升起封套并合盖':t<12.6?'开启 C 线侧闸':t<15.4?'转入隔离位':t<16.4?'关闭侧闸':t<held?'检疫舱复位':'已隔离 · Q01 就绪'):!release?'等待处置':t<9.3?'开启出舱门':t<11.3?'移出检疫舱':t<12.15?'关闭出舱门':t<sorted?'横移分流':trunk&&t>=delivered?mill.delivery.rail.phase:(trunk||decision==='dispatch')&&t>=complete?mill.delivery.phase:trunk||decision==='refine'||decision==='dispatch'?mill.phase:'分流完成')
 return {mill,rise,seal,side,cPan,arrived:travel===1,entry,exit,z,x,beam,progress,isolation,result,phase,limit,release,pan:release?ramp(review,11.6):0}
}

export function quarantine({root,box,node,label,metal,grey,ink,white,orange,cyan}){
 const rig=node(root,'Q01 / 封闭扫描舱')
 rig.userData.physics={type:'fixed',center:[0,.51,-2.5],collider:{shape:'compound',boxes:[
  ...[1].map(k=>({center:[k*.41,.5,-2.5],halfExtents:[.025,.5,.4]})),
  {center:[0,.97,-2.5],halfExtents:[.435,.05,.42]}]}}
 const glass=new T.MeshStandardMaterial({color:0x78bed3,transparent:true,opacity:.13,depthWrite:false,roughness:.16})
 const lamp=new T.MeshBasicMaterial({color:cyan})
 const laser=new T.MeshBasicMaterial({color:cyan,transparent:true,opacity:.58,depthWrite:false,blending:T.AdditiveBlending})
 const light=(p,x,y,z,w,h,d)=>{const m=box(p,cyan,x,y,z,w,h,d);m.material=lamp}
 box(rig,ink,0,-.089,-2.99,2.35,.159,2.30)
 for(let i=0;i<6;i++)box(rig,i%2?0x354659:0x2e4153,0,-.012,-2.035-.38*i,2.32,.024,.376)
 const curtain=node(rig,'C 线卷闸',new T.Vector3(-.41,0,-2.5))
 box(curtain,grey,0,.45,0,.021,.9,.72).material=glass
 box(curtain,white,0,.11,0,.046,.22,.72)
 box(curtain,orange,0,.23,0,.047,.022,.72)
 const doors=[],bolts=[]
 for(const k of [-1,1]){
  box(rig,metal,k*.15,-.004,-2.525,.044,.008,2.56)
  box(rig,metal,0,-.004,-3.55+k*.15,1.87,.008,.044)
  const end=node(rig,k<0?'A / 低温':'B / 矿料',new T.Vector3(k*.67,0,-3.55))
  for(const j of [-1,1])box(end,k<0?cyan:orange,.29*j,.002,0,.021,.004,.58)
  if(k>0){
  box(rig,white,k*.41,.117,-2.5,.053,.234,.79)
  box(rig,ink,k*.41,.502,-2.5,.022,.54,.70).material=glass
  box(rig,grey,k*.41,.856,-2.5,.048,.168,.79)
  light(rig,k*.436,.841,-2.5,.006,.014,.52)
  }
  for(const side of [-1,1]){
   const z=-2.5+.475*side
   box(rig,grey,k*.407,.49,z-.075*side,.073,.98,.077)
   box(rig,orange,k*.407,.72,z-.035*side,.072,.264,.018)
   const door=node(rig,side===1?'入口闸板':'出口闸板',new T.Vector3(k*.18,0,z))
   door.userData.physics={massKg:8,center:[0,.46,0],collider:{shape:'box',halfExtents:[.18,.455,.018]},
    joint:{type:'prismatic',axis:[k,0,0],pivot:door.position.toArray(),limits:[0,.37]}}
   box(door,ink,0,.459,0,.36,.91,.02).material=glass
   for(const y of [.056,.865])box(door,metal,0,y,0,.36,.104,.036)
   box(door,grey,-k*.009,.162,0,.34,.112,.034)
   box(door,ink,k*.17,.46,0,.02,.88,.035)
   light(door,-k*.173,.51,0,.012,.599,.023)
   doors.push({door,k,side})
   box(rig,grey,k*.38,.47,z+.055*side,.04,.93,.063)
   box(rig,metal,k*.38,.163,z+.082*side,.081,.104,.076)
   box(door,ink,k*.08,.163,side*.048,.166,.078,.06)
   const bolt=box(door,orange,k*.022,.163,side*.086,.244,.056,.028)
   bolts.push({bolt,k})
  }
 }
 for(const s of [-1,1]){
  light(rig,0,.975,-2.5+s*.503,1.39,.02,.006)
  box(rig,grey,0,.959,-2.5+s*.48,1.47,.09,.045)
 }
 box(rig,white,0,.974,-2.5,1.49,.106,1.002,.019)
 box(rig,ink,0,1.034,-2.5,.711,.045,.648)
 for(let i=-4;i<=4;i++)box(rig,metal,i*.064,1.06,-2.5,.033,.012,.378)
 box(rig,ink,0,.976,-1.991,.45,.084,.024)
 label(rig,'Q-01  SCAN',0,.976,-1.977,.344,.074)
 const scanner=node(rig,'扫描环',new T.Vector3(0,.85,-2.5))
 scanner.userData.physics={massKg:3,center:[0,0,0],collider:{shape:'compound',boxes:[]},
  joint:{type:'prismatic',pivot:scanner.position.toArray(),axis:[0,-1,0],limits:[0,.51]}}
 for(const k of [-1,1]){
  box(rig,metal,k*.36,.6,-2.815,.026,.606,.027)
  light(scanner,k*.37,0,0,.023,.021,.68)
  for(const [x,z,w,d] of [[k*.334,0,.047,.692],[0,k*.322,.632,.043]]){
   box(scanner,ink,x,0,z,w,.046,d)
   light(scanner,x,-.001,z,w+.003,.012,d+.003)
   scanner.userData.physics.collider.boxes.push({center:[x,0,z],halfExtents:[w/2,.023,d/2]})
  }
 }
 const beam=box(scanner,cyan,0,0,0,.634,.004,.632);beam.material=laser
 const glow=new T.PointLight(cyan,0,1.1,1.5);glow.position.set(0,.03,.265);scanner.add(glow)
 return q=>{
  for(const {door,k,side} of doors)door.position.x=k*(.18+.37*(side===1?q.entry:q.exit))
  for(const {bolt,k} of bolts)bolt.position.x=k*(.026-.084*q.isolation)
  curtain.scale.y=1-.99*q.side;curtain.position.y=.891*q.side
  scanner.position.y=.85-.51*Math.sin(Math.PI*q.progress)**2
  glow.intensity=q.beam ? .26:0;beam.visible=q.beam
  lamp.color.setHex(q.isolation||(!q.arrived&&!q.result.lane&&q.progress===1)?0xff4835:q.progress===1?0x62ffac:cyan)
 }
}
