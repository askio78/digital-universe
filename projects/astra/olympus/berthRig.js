import * as T from 'three'
import {batch} from './hadesModel.js'
import {group} from './fleetModel.js'

const ink=0x11202f,steel=0x51677c,white=0xd2d6ce,silver=0x96a7b4,amber=0xdd5b21,ice=0x7ee5ff
const both=[-1,1]
const cylinder=(r,len)=>new T.CylinderGeometry(r,r,len,16)
const named=(parent,name)=>{const g=group(parent);g.name=name;return g}
const indicators={ready:0x7ef5dc,moving:0xffba4f,alarm:0xff5249,off:0x3c5264}
function pilot(parent,len,x,y,z){
 const m=new T.MeshBasicMaterial({toneMapped:false})
 for(const sign of both){
  const light=new T.Mesh(new T.BoxGeometry(len,.153,.065),m)
  light.position.set(x,y,z*sign);parent.add(light)
 }
 return state=>m.color.setHex(indicators[state])
}
// The feet and their matching receiving plates have a common contact plane
// 7.85 m above the vessel. The rods slide into their sleeves without scaling.
function clamp(rig,pads,x,label){
 const base=named(rig,label+'锁筒'),foot=named(rig,label+'锁脚'),a=batch(base),b=batch(foot)
 const lamp=pilot(foot,3.4,0,8.68,4.13)
 base.position.x=foot.position.x=x
 pads.slab(steel,x,7.37,0,7.8,.96,9,1.15)
 pads.slab(ink,x,7.68,0,7.35,.34,8.61,1.04)
 a.slab(ink,0,15.64,0,7.64,1,8.98,1.06)
 a.slab(amber,0,15.77,0,7.68,.38,9,.93)
 a.slab(steel,0,16.46,0,7.3,1.02,8.6,.96)
 b.slab(ink,0,8.08,0,6.4,.46,8.04,.82)
 b.slab(amber,0,8.61,0,6.65,.69,8.2,.92)
 b.slab(silver,0,9.22,0,6,.68,7.6,.84)
 for(const s of both){
  a.box(white,0,16.47,s*4.31,4.16,.63,.12)
  for(const j of both){
   const u=s*1.73,z=j*2.16
   a.put(steel,cylinder(.98,4.75),u,17.49,z)
   b.put(silver,cylinder(.63,6.34),u,12.62,z)
   b.put(ink,cylinder(.93,.38),u,9.74,z)
   b.put(amber,cylinder(.95,.15),u,10.02,z)
   b.put(ink,cylinder(.74,.12),u,10.19,z)
   b.put(ink,cylinder(.74,.1),u,11.28,z)
   b.box(white,s*2.49,8.58,j*4.09,.38,.67,.1)
   pads.put(silver,cylinder(.19,.15),x+3.36*s,7.68,3.44*j)
  }
  b.box(steel,0,12.43,1.14*s,1.31,6.24,.31)
  for(let n=0;n<5;n++)b.box(ink,0,10.19+n*1.04,1.27*s,1.33,.36,.14)
 }
 a.finish();b.finish()
 return (lock,alarm)=>{
  foot.position.y=(1-lock)*7.2
  lamp(alarm?'alarm':lock===1?'ready':lock===0?'off':'moving')
 }
}
function shutter(parent,y,name){
 const halves=both.map(s=>{
  const leaf=named(parent,name+(s<0?'前':'后')),b=batch(leaf)
  b.box(steel,0,0,0,1.72,.14,3.44)
  b.box(amber,-.71*s,0,0,.18,.158,3.44)
  for(let j=-3;j<=3;j++)b.box(ink,0,0,j*.43,.94,.16,.064)
  b.finish()
  leaf.position.y=y
  return open=>{leaf.position.x=s*(.86+1.8*open)}
 })
 return open=>halves.forEach(move=>move(open))
}
// Square annuli keep the centre open. Five nested rigid tubes overlap
// throughout the stroke, with room for the car and both sliding doors.
function bezel(b,color,y,w,h,wall){
 for(const s of both){
  b.box(color,0,y,s*(w-wall)/2,w,h,wall)
  b.box(color,s*(w-wall)/2,y,0,wall,h,w-2*wall)
 }
}
export function berthRig(parent,shell,d){
 const rig=named(parent,'01 可拆安全组件'),plates=named(shell,'01 舰背接口')
 const pads=batch(plates),base=batch(rig)
 const fore=clamp(rig,pads,-d,'01 前'),aft=clamp(rig,pads,d,'01 后')
 const upper=shutter(rig,15.39,'母港隔离闸'),lower=shutter(plates,7.67,'探索舰隔离闸')
 bezel(base,steel,15.57,6.22,1.07,1.38)
 bezel(base,amber,15.07,6.27,.14,1.41)
 bezel(pads,ink,7.68,5.73,.36,1.14)
 bezel(pads,silver,7.8,5.83,.12,1.19)
 for(const s of both){
  base.box(ink,0,15.61,s*3.14,3.7,.44,.11)
  pads.box(ice,0,7.67,s*2.92,1.8,.08,.04)
 }
 // Access hatches on the exposed ends of the removable lower rail.
 for(const side of both)for(const face of both){
  const x=side*24.87
  base.box(ink,x,19,face*7.91,4.85,4.63,.26)
  base.box(silver,x,19.16,face*8.08,4.44,3.88,.21)
  base.box(amber,side*26.28,19.16,face*8.22,.69,3.81,.11)
  base.box(steel,side*24.23,19.6,face*8.23,2.43,2.06,.12)
  for(let i=0;i<4;i++)base.box(ink,side*24.23,18.96+.44*i,face*8.33,2.04,.23,.11)
  base.box(ink,side*24.2,17.95,face*8.24,2.54,.56,.16)
  base.box(ice,side*24.2,17.95,face*8.34,1.96,.15,.075)
 }
 base.finish();pads.finish()
 const lamp=pilot(rig,3,0,15.59,3.22)
 const collar=named(rig,'01 密封伸缩廊')
 const tubes=Array.from({length:5},(_,n)=>{
  const part=named(collar,'廊节 '+(n+1)),b=batch(part),w=5.49-.34*n
  bezel(b,n%2?steel:ink,.99,w,1.98,.136)
  bezel(b,n===4?amber:silver,.23,w+.22,.36,.25)
  bezel(b,ink,.034,w+.18,.068,.22)
  for(const s of both)for(const j of both)b.box(n===4?ice:white,j*(w/2-.39),.23,s*(w/2+.12),.47,.21,.04)
  b.finish()
  return reach=>{part.position.y=15.06-7.2*reach*(n+1)/5}
 })
 return (unit,old)=>{
  const {fore:f,aft:a,sleeve,hatch,alarm,held,sealed}=unit||{fore:old.lock,aft:old.lock,sleeve:old.sleeve,hatch:old.sleeve===1?1:0,sealed:old.sleeve===1}
  fore(f,alarm);aft(a,alarm)
  upper(hatch);lower(hatch);tubes.forEach(move=>move(sleeve))
  lamp(alarm?'alarm':held?'moving':sealed&&hatch===1?'ready':sleeve===0?'off':'moving')
 }
}
