import * as T from 'three'
import {ease} from './terrain.js'

export const slots=[-2.16,-1.56,-.96],duration=5
export function processState(t,mode){
 const ramp=(a,b)=>mode?ease((t-a)/(b-a)):0
 const travel=ramp(0,1.6),press=ramp(2,3)-ramp(3.4,4.3)
 return {travel,press,output:ramp(3.4,4.9),consumed:t>=3&&!!mode,
  phase:t<1.6?'送入处理机':t<3.4?mode==='reuse'?'分选再加工':'压封废弃物':'输出封装料块'}
}
// Training yield uses simulated readings, never the ship inventory.
export function yieldKg(item,mode){
 const recovered=mode==='reuse'?Math.floor(16*(item.ice+item.metal)/100):0
 return [recovered,16-recovered]
}
export function isolation({root,box,node,label,metal,grey,ink,white,orange,cyan,carrier,crate}){
 const rig=node(root,'C / 隔离处理线')
 const glass=new T.MeshStandardMaterial({color:0xffb44d,transparent:true,opacity:.24,depthWrite:false})
 const amber=0xffaf23
 function capsule(base){
  const shell=node(base,'伸缩封套',new T.Vector3(0,.41,0))
  const lids=[]
  for(const k of [-1,1]){
   box(shell,ink,k*.208,.18,0,.009,.36,.416).material=glass
   box(shell,ink,0,.18,k*.208,.416,.36,.009).material=glass
   for(const j of [-1,1])box(shell,amber,k*.204,.18,j*.204,.018,.36,.018)
   for(const y of [.013,.35]){
    box(shell,orange,0,y,k*.209,.43,.019,.014)
    box(shell,orange,k*.209,y,0,.014,.019,.42)
   }
   const lid=node(shell,'卷盖',new T.Vector3(.212*k,.363,0))
   box(lid,grey,-.106*k,0,0,.212,.012,.418)
   box(lid,amber,-.195*k,.008,0,.021,.006,.39)
   lids.push(lid)
  }
  return (rise,seal)=>{
   shell.visible=rise>0;shell.scale.y=Math.max(.001,rise)
   for(const lid of lids)lid.scale.x=Math.max(.001,seal)
  }
 }
 const wrap=capsule(carrier)
 box(rig,ink,-2.24,-.087,-2.5,2.12,.164,.96)
 for(const k of [-1,1]){
  box(rig,metal,-1.5,.001,-2.5+k*.15,3,.002,.045)
  box(rig,grey,-1.65,.45,-2.5+k*.305,1.86,.9,.016).material=glass
  box(rig,grey,-1.65,.86,-2.5+k*.31,1.86,.09,.046)
  box(rig,amber,-1.65,.078,-2.5+k*.31,1.86,.023,.04)
 }
 box(rig,ink,-1.65,.91,-2.5,1.86,.016,.62).material=glass
 const parked=slots.map((x,i)=>{
  const rack=node(rig,'隔离位 '+(i+1),new T.Vector3(x,0,-2.5))
  box(rack,grey,.28,.45,.32,.04,.90,.042)
  label(rack,'C-0'+(i+1),0,.86,.336,.32,.069)
  const led=box(rack,amber,0,.79,.322,.35,.023,.02)
  const unit=node(rig,'封装托盘 '+(i+1))
  unit.add(carrier.clone(),crate.clone());unit.children[0].position.set(0,0,0);unit.children[1].position.set(0,.57,0)
  const shell=unit.getObjectByName('伸缩封套');shell.visible=true
  return {unit,led}
 })
 const mill=node(rig,'C / 分选与压封',new T.Vector3(-2.88,0,-2.5))
 box(mill,grey,0,.57,-.32,.68,1.14,.06)
 box(mill,grey,-.32,.57,0,.06,1.14,.64)
 box(mill,ink,0,.51,.32,.62,1.02,.015).material=glass
 for(const k of [-1,1])box(mill,orange,k*.31,.55,.33,.055,1.1,.07)
 box(mill,white,0,1.061,0,.708,.194,.75,.025)
 label(mill,'C  /  SORT',0,1.06,.377,.54,.114)
 const press=box(mill,metal,0,.912,0,.56,.098,.55)
 const outputs=[cyan,orange].map((color,i)=>{
  const x=i?.16:-.16
  box(mill,ink,x,.125,.39,.302,.25,.11)
  label(mill,i?'WASTE':'REUSE',x,.192,.447,.24,.054)
  box(mill,metal,x,.018,.577,.296,.036,.36)
  return box(mill,color,x,.083,.32,.23,.092,.16)
 })
 return (q,queue,mode,t,last)=>{
  wrap(q.rise,q.seal)
  const p=processState(t,mode)
  press.position.y=.912-.755*p.press
  parked.forEach(({unit,led},i)=>{
   unit.visible=i<queue.length&&(i!==0||!p.consumed)
   unit.position.set(slots[i]-(i?.6:.72)*p.travel,0,-2.5)
   if(!i)unit.scale.y=1-.85*p.press
   led.visible=i<queue.length||i===queue.length&&q.arrived
  })
  outputs.forEach((m,i)=>{
   m.visible=(mode?p.output>0:!!last)&&(i===1||(mode||last)==='reuse')
   m.position.z=.34+.29*(mode?p.output:1)
  })
 }
}
