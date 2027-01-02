import {turnout12} from './engineering.js'
import {checkpoint11,escape11} from './stockCrew.js'
import {passages,gap} from './passages.js'
import {floorPosition,pathsTo,itinerary,nextLeg,changeName,direction,restriction,movement} from './pathfinder.js'
import {PORT} from './eva.js'
import {chamberHint} from './pressureBoundary.js'
import {levels} from './hangars.js'

// A guide can request the same rides, open ordinary doors, or suggest a
// walking vector. All motion is resolved by the existing collision handlers.
// It cannot write a position, force a lock, or command a vessel.
export function faceStop(target){
 const {id,plane}=target
 if(/^H[LR]/.test(plane)){
  const side=plane.startsWith('HL')?1:-1
  return id.endsWith('shop')?[side*(Math.PI/2+.27),plane.endsWith('28.5')?.13:-.29]:[side*Math.PI/2,0]
 }
 if(plane==='hades'||id==='HX-A'||id==='HX-B')return id==='hadService'?[2.21,-.19]:
  id==='shelter'||id==='hadShift'?[Math.PI/2,-.09]:[-Math.PI/2,-.075]
 if(id==='rescueLift')return [-Math.PI/2,.035]
 if(id==='dc1'||id==='dc2')return [id==='dc1'?-Math.PI/2:Math.PI/2,-.08]
 if(id.startsWith('rack'))return [Math.PI/2,-.09]
 if(['cold','freight','cargoRail'].includes(id))return [Math.PI,-.14]
 return ({safety01:[0,0],B1:[.09,-.14],C01:[-.24,-.32],Q01:[.05,-.2],window:[2.32,-.09],
  zeusCore:[Math.PI/2,-.12],athenaCore:[-Math.PI/2,-.12],ax118:[-Math.PI/2,-.15],
  M01:[-Math.PI/2,.055],labWater:[-Math.PI/2,-.21],M02:[-.115,-.09],shopWater:[-Math.PI/2,-.21],
  forgeDuty:[Math.PI/2,-.08],forgeMill:[-Math.PI/2,-.08],forgeWatch:[-Math.PI/2,-.24],
  E02:[-Math.PI/2,-.11],O2:[-Math.PI/2,-.21],O1:[Math.PI/2,.05],
  grid:[Math.PI,-.02],emergency:[0,-.22],cool:[Math.PI/2,-.06],
  bridge:[Math.PI,-.14],bow:[Math.PI,.01],H01:[Math.PI/2,-.18]})[id]
}
export function walkGuide(s){
 const {person,portOps,boat,lock,lift,lookout,tram,climb,pressure,backup}=s
 let revision=-1,post11=false,post12=false
 let assisted=false,map,path,walking=false,last,stall=0,note='',previous='ax100',lastVisit='ax100'
 const visited=new Set()
 function current(){
  if(map?.home!==boat.desk.s.home||map?.fit!==portOps.s.fit){
   s.graph=map=passages(portOps.s.fit,boat.desk.s.home,!!s.escape,!!s.escape,!!pressure?.cores)
   revision=-1
  }
  if(revision!==(pressure?.s.revision??0)){
   revision=pressure?.s.revision??0
   if(path)path=pathsTo(map,path.end.id,pressure)
  }
  return map
 }
 function stop(reason=''){
  if(assisted&&lock.outside()&&lock.s.auto&&Math.hypot(person.z,lock.s.height)>=36)lock.stop()
  assisted=false;walking=false;last=null;stall=0;note=reason
 }
 function select(id){
  post11=post12=false
  stop()
  if(!id){path=null;return}
  const graph=current()
  const target=graph.nodes.get(id)
  if(!target?.name)return
  if(id!==lastVisit)previous=lastVisit
  path=pathsTo(graph,id,pressure)
 }
 function toggle(){
  if(!path)return
  if(walking)stop()
  else{
   s.prepare()
   walking=true;note=''
  }
 }
 function arrive(){
  const {id,tip}=path.end
  if(walking)s.face(faceStop(path.end))
  stop()
  visited.add(id);lastVisit=id
  return {arrived:true,hint:tip,left:0}
 }
 function view(){
  if(!path)return
  const graph=current()
  const id=path.end.id
  const block=restriction(id,s)
  if(block)return {block,hint:block}
  if(s.seated())return {block:true,hint:'按 F 离开舰长席后继续'}
  if(boat.pilot())return {block:true,hint:'停泊并断电后按 F 离席'}
  if(portOps.s.trip?.alarm||portOps.s.trip?.retreat)return {block:true,hint:'10 · 接驳中止，请按 R 核实原车退路'}
  const waiting=movement(s)
  if(waiting)return {hint:waiting,wait:true}
  const p=floorPosition(s)
  if(post12&&id==='grid'&&p.plane==='axis'&&p.x>=522.49&&p.x<=524.14&&p.z>=7.5&&p.z<=11.45){
   const hint='12 · 配电台旁让行线'
   if(gap(p,turnout12)<=.015){stop(hint);return {block:true,hint:hint+'已到位 · 等候双人交接'}}
   const to=Math.abs(p.x-turnout12.x)>.01?{x:turnout12.x,z:p.z}:turnout12
   return {leg:{kind:'walk',to},p,left:gap(to,p),hint,angle:Math.atan2(to.z-p.z,to.x-p.x)}
  }
  if(p.plane==='R02'&&p.z>=97.65&&p.z<=101.4&&p.x>=423.5&&p.x<432){
   const side=(to,hint)=>({leg:{kind:'walk',to},p,left:gap(to,p),hint,angle:Math.atan2(to.z-p.z,to.x-p.x)})
   if(pressure?.s.id==='R02'&&pressure.stock11?.booked()&&p.x<430.97){
    // Clear the deployed jamb on its outer side before approaching the
    // cycling chamber. Keep the sealed load and the original leaves still.
    const to={x:Math.abs(p.z-escape11)>.015?p.x:431,z:escape11}
    return side(to,'11 · 先绕过损管门框')
   }
   if(id==='R02'&&post11){
    const hint='11 · 黄色复点线'
    if(gap(p,checkpoint11)<=.025){stop(hint);return {block:true,hint:hint+'已到位 · Shift + Y 开台'}}
    if(p.x<428.6)return side(checkpoint11,hint)
    if(Math.abs(p.z-escape11)>.012)return side({x:p.x,z:escape11},hint)
    return side({x:checkpoint11.x,z:escape11},hint)
   }
   if(p.x<428.67&&p.z<99.45)return side({x:p.x,z:escape11},'11 · 绕过损管闸侧')
   if(p.x<430.97&&Math.abs(p.z-escape11)<.015)return side({x:431,z:escape11},'11 · 对正通道')
  }
  if(p.plane==='eva'){
   if(id.endsWith('-out')&&lock.s.side===(id==='P01-out'?1:-1))return arrive()
   return {eva:true,hint:lock.s.auto?lock.s.leg||'正在返航':'按 T 选择气闸，R 沿安全航线返舱'}
  }
  if(p.plane==='axis'&&p.x>=337&&p.x<357&&p.z< -21.4&&s.escape?.sealed()&&!s.escape.state.span&&
    !path.costs.has(graph.nodes.get(p.z< -27.5?'O2':'M02')))return {block:true,hint:'原门及跨桥不可用 · 启用独立供氧，原位待援'}
  const next=nextLeg(graph,path,p)
  if(!next)return {block:true,hint:'请返回当前走廊的标线'}
  const {leg,left,anchor}=next
  if(!leg)return arrive()
  if(leg.kind!=='walk')return {leg,hint:changeName(leg),left,anchor}
  const {to}=leg
  const req={leg,p,left,anchor,angle:Math.atan2(to.z-p.z,to.x-p.x),
   hint:direction(p,to)+' · '+Math.ceil(gap(p,to))+' m'}
  if(id==='P3'&&p.plane==='axis'&&pressure?.service12&&p.x>522.85&&Math.abs(p.z-8)<.55){
   const m=pressure.service12,j=m.s.order
   if(!j)return {...req,confirm:true,hint:m.problem(false)||'请在 PM-01 登记巡检'}
   if(m.s.alarm||j.withdraw||j.recover)return {...req,confirm:true,hint:'请回 PM-01 复点，禁止继续入廊'}
   if(m.s.gate!==1)return {...req,wait:true,hint:'等待检修门全开'}
  }
  const u=Math.abs(p.z)
  if(Math.abs(p.x-PORT)<1.2&&u>22.9){
   const outward=to.z*Math.sign(p.z)>u,mode=lock.s.mode
   if(outward&&Math.abs(to.z)>26&&u>=23&&u<25.5&&mode==='ready')return {...req,action:'admit',hint:'E 开启内门'}
   if(mode==='verify')return {...req,confirm:true,hint:'请按 E 复核 101 kPa 后开内门'}
   if(mode==='hold')return {...req,confirm:true,hint:'请按 E 复核供电、门锁和复压条件'}
   if(u>27.1&&u<33.8&&(outward&&mode==='entry'||!outward&&mode==='vacuum')){
    return {...req,confirm:true,hint:outward?'请按 E 确认泄压出舱':'请按 E 关闭外门并复压'}
   }
   if(!['ready','vacuum','entry'].includes(mode))return {...req,wait:true,hint:'气闸联锁中 · 等待开门'}
  }
  if(lift.reserved?.()&&lift.near()&&Math.max(p.z,to.z)>2.7)return {...req,wait:true,hint:'等候舰员离开 L01'}
  if(lift.calling?.()&&lift.near())return {...req,wait:true,hint:'已呼叫 L01 · 等候到站'}
  if(lift.near()&&Math.max(p.z,to.z)>3&&Math.min(p.z,to.z)<1.3&&(lift.away?.()||person.open<1))
   return {...req,action:'door',hint:'E 打开 L01 舱门'}
  if(boat.doorway()&&!boat.passage()&&(u<52&&Math.abs(to.z)>52||u>52&&Math.abs(to.z)<52))
   return {...req,action:'board',hint:'E 打开信使号双门'}
  if(s.xport?.nearCar()?.trip)return {...req,wait:true,hint:'呼叫 '+s.xport.current().id+' · 等候平台到站'}
  if(backup?.near()&&backup.moving())return {...req,wait:true,hint:'呼叫 L01-B · 等候应急梯'}
  const chamber=pressure?.cores?.hint(p)||chamberHint(pressure,p)
  if(chamber)req.hint=chamber
  if(climb.station()?.trip)return {...req,wait:true,hint:'已呼叫机库梯 · 等候到站'}
  if(note)req.hint=note
  return req
 }
 function ride({kind,to}){
  if(kind==='cross')s.escape?.ride()
  if(kind==='hades')s.xport?.ride()
  if(kind==='rescue')backup.ride()
  if(kind==='lift')lift.ride()
  if(kind==='port')portOps.ride(to.id.slice(3),path.end.id)
  if(kind==='hangar')climb.ride(to.plane==='axis'?0:levels.find(y=>to.plane.endsWith(String(y))))
  if(kind==='ring')tram.ride()
  if(kind==='car')boat.car.start(person.x-316,person.z)
  if(kind==='roof')lookout.ride(person)
 }
 function drive(dt){
  if(!walking)return
  const step=view()
  if(!step||step.arrived||step.block){stop();return}
  if(!step.eva)assisted=false
  if(step.eva){
   if(!lock.s.auto){
    const target=path.end.id
    if(target==='P01'&&lock.s.target<0||target==='S01'&&lock.s.target>0)lock.select()
    lock.s.auto=true;assisted=true
   }
   return
  }
  if(step.confirm||step.wait){last=null;stall=0;return}
  if(step.action){
   if(step.action==='door'&&(lift.away?.()||!person.want))lift.door()
   if(step.action==='admit')lock.action()
   if(step.action==='board'&&!boat.s.open&&boat.doorway())boat.action()
   return
  }
  if(step.leg.kind!=='walk'){ride(step.leg);return}
  const {p,leg,angle}=step
  if(!pressure?.cores?.hint(p)&&!chamberHint(pressure,p)&&last&&last.plane===p.plane&&gap(p,last)<1e-5)stall+=dt
  else stall=0
  if(stall>2.5){stop('通道受阻 · 请退回标线后继续');return}
  last=p
  const stride=Math.min(gap(p,leg.to),dt*4.5)
  return {dx:stride*Math.cos(angle),dz:stride*Math.sin(angle),angle}
 }
 function outline(){
  const step=view()
  if(!step?.anchor)return []
  const legs=itinerary(path,step.anchor)
  return legs.filter(e=>e.kind!=='walk').map(changeName)
 }
 return {current,select,post11(){post11=true},post12(){post12=true},toggle,stop,drive,view,outline,visited,
  get previous(){return previous},get target(){return path?.end},get walking(){return walking}}
}
