import {ward as w} from './medicalSpec.js'
import {guide04 as r} from './frontLimits.js'
import {carrier,rideTime} from './rotation.js'
// Entries are references to real walk edges. Pausing a stroke retains
// the two attendants, trolley, phase and door, even when the UI is closed.
const pi=Math.PI, mix=(a,b,u)=>a+(b-a)*u
const ease=u=>u*u*(3-2*u)
const as=(s,z,a=0,team=null)=>[s,z,a,...(team||[s+1.42*Math.cos(a),z+1.42*Math.sin(a),s-1.42*Math.cos(a),z-1.42*Math.sin(a)])]
const rx=as(w.triage,w.z),turn=as(w.gate,w.z),gate=as(w.gate,0)
const spare=[56.94,2.47,53.32,3.36]
const dock=as(w.bed,w.dock,pi,spare)
const near=as(r.pivot,w.z,0,spare)
const berth=as(r.pivot,r.axis,0,spare)
const align=as(w.bed,r.axis,pi,spare)
const lay=as(r.pivot,w.z)
const air=as(w.buffer,w.z)
const rxFree=as(w.triage,w.z,0,[46.54,w.z,44.66,w.z])
const two=as(w.buffer,w.z,0,[51.14,w.z,49.26,w.z])
const stages={
 'asGate/asTurn':[
  ['前员脱把',1.8,as(42.6,0,0,[44.02,1.07,41.18,0])],
  ['前员就位',2.4,as(42.6,0,0,[42.6,1.07,41.18,0])],
  ['前员先入',4.4,as(42.6,0,0,[42.6,3.65,41.18,0])],
  ['前员退至接应线',2.4,as(42.6,0,0,[44.02,3.65,41.18,0])],
  ['导向车横移过口',11.5,as(42.6,3.65,0,[44.02,3.65,41.18,0])],
  ['后员跟进',2.4,as(42.6,3.65,0,[44.02,3.65,42.6,0])],
  ['后员入内',4.4,as(42.6,3.65,0,[44.02,3.65,42.6,2.58])],
  ['后员退至握持线',2.4,as(42.6,3.65,0,[44.02,3.65,41.18,2.58])],
  ['两人复握',1.8,turn]],
 'asTurn/asRx':[['接收台 · 复核腕带与床位',9.4,rx,'',true]],
 'asRx/asAir':[['A 门前 · 密闭复核',1.5,rx,'',true],['端握通过 A 门',14.2,air,'A',true],['缓冲段 · A 复闭验锁',2.3,air,'',true]],
 'asAir/asBed':[
  ['端握通过 B 门',15.1,lay,'B',true],['B 门复闭 · 核位',2.3,lay,'',true],
  ['前员退位',1.2,as(r.pivot,w.z,0,[56.94,3.65,53.68,3.65])],
  ['脱把 · 护送员清空扫掠区',2.3,near],
  ['移至回转中线',2.4,berth],
  ['床前原位回转',11,as(r.pivot,r.axis,pi,spare)],
  ['沿床纵向对正',4.2,align],
  ['导向靠床 · 复核柜边',9.1,dock],
  ['锁床点名',1.5,dock]]
}
const entries={'asGate/asTurn':gate,'asTurn/asRx':turn,'asRx/asAir':rx,'asAir/asBed':air}
const attendants={
 'asRx/asAir':[['护送组过 A 门',10,two,'A'],['A 复闭验锁',2.3,two]],
 'asAir/asBed':[['护送组过 B 门',9,as(54.12,w.z,0,[54.87,w.z,53.32,3.36]),'B'],
  ['撤离床侧',2.3,as(54.12,3,0,[54.87,2.47,53.32,3.36])],
  ['护送组床旁点名',3.7,dock]]}
const firstOfficer=as(r.room,0,0,[21.04,.7,18.08,-1.07])
const standby=[21.04,.7,18.48,-3.10]
const cabin=[
 ['门外停车 · 收把',2.4,firstOfficer],
 ['接车员进门',2.6,as(r.room,0,0,[21.04,.7,19.34,-1.07])],
 ['接车员入内',3.6,as(r.room,0,0,[21.04,.7,19.34,-3.1])],
 ['空出接车位',1.6,as(r.room,0,0,standby)],
 ['返舱 · 收把回转',6,as(r.room,0,-pi/2,standby)],
 ['导向左移 160 mm',1.6,as(r.room-w.roomShift,0,-pi/2,standby)],
 ['A01–07 · 低速进舱',10,as(r.room-w.roomShift,-2.56,-pi/2,standby)],
 ['A01–07 · 对正停稳',5.2,as(r.room-w.roomShift,-3.1,-pi/2,standby)],
 ['到舱 · 核实落位',1.5,as(r.room-w.roomShift,-3.1,-pi/2,standby)]]
function sequence(e,add,src,parts,rev,foot){
 let prev=src
 const list=parts.map(([name,time,dst,door,grip])=>{
  const from=prev;prev=dst
  return {name,time,from,dst,door,grip}
 })
 for(const {name,time,from,dst,door,grip} of rev?list.reverse():list){
  const label=rev?(door?'反向通过 '+door+' 门':name.includes('复闭')?'密闭与压力复核':name==='锁床点名'?'核准解除床锁':'反向 · '+name):name
  add('front','04 · '+label,time,e,{front:true,junction:e.a.plane==='axis',from04:rev?dst:from,to04:rev?from:dst,door,grip:!!grip,foot,reverse:rev})
 }
}
const unroll=p=>as(201-p.x,100-p.z)
export function append04(plan,e,add){
 const {a,b}=e
 const foot=plan.src==='asRx'&&plan.dest==='asBed'||plan.src==='asBed'&&plan.dest==='asRx'
 const forward=a.id+'/'+b.id,back=b.id+'/'+a.id
 if(a.id==='ax201'&&b.id==='R01-base'||b.id==='ax201'&&a.id==='R01-base'){
  // Same axial junction in both directions. Turn on the turntable before
  // approaching the car. During the turn the attendants stay at the ends.
  sequence(e,add,as(0,100),[['轴线留让辐条门柱',2.1,as(0,100.23),'',true],
   ['轴线交会 · 径向对正',7.4,as(0,100.23,-pi/2),'',true],
   ['R01 · 低速接入',15.2,as(0,95.5,-pi/2),'',true]],b.id==='ax201',false)
  return true
 }
 if(a.plane!=='R01'||b.plane!=='R01')return false
 const table=foot?attendants:stages,key=table[forward]?forward:back
 if(table[key]){
  const first=foot?key==='asRx/asAir'?rxFree:two:entries[key]
  sequence(e,add,first,table[key],key===back,foot)
 }else if(b.id==='room7'||a.id==='room7'){
  sequence(e,add,as(r.room,0),cabin,a.id==='room7',false)
 }else if(a.id==='R01-car'||b.id==='R01-car'){
  const first=as(0,5.5,-pi/2)
  sequence(e,add,first,[['径向平层出车',17.2,as(0,0,-pi/2),'',true],['环厅回转',6.8,as(0,0),'',true]],b.id==='R01-car',false)
 }else{
  const dir=a.x>b.x?'前往医务段':'沿环返舱'
  add('front','04 · '+dir,Math.abs(a.x-b.x)/r.speed+1,e,{front:true,from04:unroll(a),to04:unroll(b),grip:true,straight:true,reverse:a.x<b.x})
 }
 return true
}
export function pose04(e,t){
 const u=e.straight?cruise(t,e.time):ease(t)
 const [s,z,a,f,g,h,j]=e.from04.map((n,i)=>mix(n,e.to04[i],u))
 const grip=e.grip,angle=pi+a
 // During a turn grips follow a rigid bar, never a chord through the bed.
 const row=grip?as(s,z,a).slice(3):[f,g,h,j]
 const team=[[201-row[0],100-row[1]],[201-row[2],100-row[3]]]
 return {x:201-s,z:100-z,y:0,plane:e.junction?'axis':'R01',angle,side:0,team,grip,foot:e.foot,
  front:true,door:e.door,turn:a,s04:s,z04:z,reverse:e.reverse}
}
function cruise(t,seconds){
 const k=Math.min(.45,1/seconds)
 return (t<k?t*t/(2*k):t>1-k?1-k-(1-t)**2/(2*k):t-k/2)/(1-k)
}
export function parked04(){
 return pose04({from04:dock,to04:dock,grip:false},1)
}
export function radial04(e,t,s){
 const returning=e.b.plane==='axis'
 const car={spoke:s.spoke04,home:s.home04,returning,elapsed:t*rideTime}
 const z=4.5+90*carrier(car,s.phase04??0)
 return {x:201,y:0,z,plane:t===1?e.b.plane:e.a.plane,angle:pi/2,side:0,ring04:true,
  phase:car.angle,spoke:car.spoke,syncing:car.syncing,grip:true,team:[[201,z+1.42],[201,z-1.42]]}
}
