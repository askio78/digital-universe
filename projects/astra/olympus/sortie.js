import {inspection} from './processWing.js'
import {cargoDeck} from './cargoDeck.js'
import {trim} from './pulse.js'
import {position,thrust} from './thrust.js'
import {traffic,railPose,here,atBay,toLocal} from './hangars.js'
export const DOCK=316 // LC-01 cargo datum
export const seats=[
 {name:'01 主驾驶',x:1.22,z:2.08,angle:0},
 {name:'02 副驾驶',x:-1.22,z:2.08,angle:0},
 ...[-1.75,-.25].flatMap((z,j)=>[1,-1].map(k=>({
  name:'0'+(3+j*2+(k<0?1:0))+' 乘客',x:k*1.59,z,angle:-k*Math.PI/2
 })))
]
const tau=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const ease=t=>t*t*(3-2*t)
export const gallery=p=>p.y===0&&p.x>DOCK+1.95&&p.x<DOCK+10&&p.z>=30&&p.z<=50
export function sortie(p,portRadius=()=>0,desk=traffic()){
 const pulse=trim(),car=cargoDeck(),wing=inspection()
 const inWing=()=>p.y===0&&!car.lower&&wing.inside(p.x-DOCK,p.z)
 const s={phase:'停泊',berth:desk.s.home,...railPose(desk.s.home,0),limit:.6,output:[0,0],reverse:0,side:0,lift:0,steer:0,thrust:0,power:'断电',timer:0,light:'待机',retract:0,release:0,returned:false,seat:-1,storage:0,stow:0,open:false,link:0,hatch:0,gate:0,time:0,lap:0,locked:true}
 const near=()=>here(p)||p.y===0&&(car.lower||inWing()||gallery(p)||car.canWalk(p.x-DOCK,p.z)||car.moving||Math.abs(p.x-DOCK)<7)
 const active=()=>here(p)||near()&&p.z>1.2
 const local=()=>toLocal(p,s.berth)
 const present=()=>atBay(p,s.berth)&&s.locked&&desk.s.parked
 const passage=()=>s.open&&s.link===1&&s.hatch===1
 const doorway=()=>present()&&local().z>=-9.4&&local().z< -4.2
 function row(){
  if(!present())return -1
  const {z}=local()
  return z>=1.15?0:z>=-2.5&&z<.5?2+2*clamp(Math.round((z+1.75)/1.5),0,1):-1
 }
 function door(){
  const {z}=local()
  if(!s.open&&desk.s.pressureBlock?.(s.berth))return
  if(!doorway()||pilot()||z> -6.72&&z< -5.52)return
  s.open=!s.open
 }
 // Once the personnel spine ends, movement follows the selected craft's local frame.
 function gangway(x,z,reserved){
  const a=Math.abs(x-s.berth.x),u=z*s.berth.d-58
  if(!desk.s.parked||!s.locked||s.berth.y!==p.y||reserved||u< -12)return false
  if(u<=-7.58)return a<=1.42
  if(u< -4.7&&!passage()&&Math.abs(u+6.14)<Math.abs(local().z+6.14))return false
  if(u< -4.2)return a<=.73
  if(u< .23)return a<=.79
  return u<=2.36&&a<=.41
 }
 function syncPort(){
  if(pilot())return
  s.berth=desk.s.home
  Object.assign(s,railPose(s.berth,0))
 }
 const pilot=()=>s.phase!=='停泊'
 const flying=()=>s.phase==='自由飞行'||s.phase==='绕舰巡航'
 function set(phase){s.phase=phase;s.time=0}
 function walk(dx,dz,reserved=false){
  if(pilot()||car.moving)return
  const valid=(x,z)=>{
   if(here(p))return Math.abs(z)>=41.5&&Math.abs(z)<=46&&Math.abs(x-s.berth.x)<1.5||gangway(x,z,reserved)
   // The axial corridor spans the approach to the lower processing wing.
   if(!wing.down&&!car.lower&&Math.abs(z)<=1.2)return true
   if(car.lower||x>DOCK+9.55)return car.canWalk(x-DOCK,z)
   if(x<DOCK-3.35||wing.down)return wing.walkable(x-DOCK,z)
   const a=Math.abs(x-DOCK)
   if(z<=1.2)return z>=-1.2
   if(z<=3)return a<=.65
   if(z<14)return a<=1.48
   if(z<22)return a<=3.35
   if(z>=30.42&&z<=34.25&&x>=DOCK&&x<=DOCK+9.55)return true
   if(z>=33&&z<=49.48&&x>=DOCK+7.78&&x<=DOCK+9.55)return true
   return z<=35.55&&a<=1.42
  }
  const allow=(x,z)=>{
   if(!valid(x,z))return false
   if(!wing.traffic||here(p)||car.lower)return true
   const plane=wing.down?'process':'axis'
   return wing.traffic.captain({...p,plane},{x,z,plane})
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05))
  for(let i=0;i<n;i++){
   if(allow(p.x+dx/n,p.z))p.x+=dx/n
   if(allow(p.x,p.z+dz/n))p.z+=dz/n
   if(!here(p))wing.sync(p.x-DOCK,p.z)
  }
 }
 const seated=()=>s.phase==='就座'
 function power(mode){s.power=mode;s.timer=0}
 function control(id,hot=false){
  if(s.seat!==0)return
  if(id==='limit'&&flying()){
   s.limit=s.limit===.6?1:s.limit===1?.25:.6
   return
  }
  if(id==='lamp'){
   s.light=({正常:'待机',待机:'应急',应急:'正常'})[s.light]
   return
  }
  if(!seated())return
  if(id==='supply'){
   if(s.power==='断电'){power('通电');s.light='正常'}
   else if(['待命','通电'].includes(s.power)){power('断电');s.light='待机'}
  }
  if(id==='drive'){
   if(s.power==='待命'&&!hot){
    s.open=false;s.stow=0;s.returned=false;power('自检')
   }else if(['自检','预热','就绪'].includes(s.power)){
    s.coolFrom=s.power==='就绪'?1:s.power==='预热'?s.timer/3:0
    power('停机')
   }
  }
  if(id==='launch'&&s.power==='就绪'&&!hot&&!s.link&&!s.hatch&&!s.storage&&desk.depart())set('收廊')
 }
 function action(hot=false,side=0){
  if(!pilot()&&doorway())return door()
  if(!pilot()&&active()&&row()>=0&&s.locked){
   s.seat=row()+side
   set(s.seat===0?'就座':'乘坐')
  }
  else if(seated())control('launch',hot)
  else if(flying()){
   const destination=desk.s.target
   if(!desk.clear(destination))return
   const finalAngle=destination.d>0?0:Math.PI
   const delta=Math.atan2(Math.sin(s.a-finalAngle),Math.cos(s.a-finalAngle))
   s.start={offset:Math.atan2(Math.sin(s.bank-s.a),Math.cos(s.bank-s.a)),x:s.x,r:s.r,a:finalAngle+delta,finalAngle}
   s.duration=Math.max(4,Math.abs(delta)*6,Math.abs(s.x-destination.x)/46,Math.abs(s.r-180)/46)
   s.berth=destination
   set('返航')
  }
 }
 function leave(){if(['就座','乘坐'].includes(s.phase)&&s.locked&&s.power==='断电'){s.seat=-1;set('停泊')}}
 function waveOff(){
  if(s.phase!=='返航')return false
  set('自由飞行')
  return true
 }
 function orbit(){
  if(s.phase==='自由飞行'){s.start={offset:Math.atan2(Math.sin(s.bank-s.a),Math.cos(s.bank-s.a)),x:s.x,r:s.r,a:s.a};s.lap=0;set('绕舰巡航')}
  else if(s.phase==='绕舰巡航')set('自由飞行')
 }
 function step(dt,forward=0,strafe=0,lift=0){
  s.time+=dt
  const move=(v,target)=>v+clamp(target-v,-dt*1.6,dt*1.6)
  s.steer=move(s.steer,flying()?strafe:0)
  s.thrust=move(s.thrust,flying()?clamp(forward,-1,1):0)
  const prev=position(s),manual=s.phase==='自由飞行'
  s.pulse=manual?pulse(dt,Math.max(0,-forward),strafe,lift):pulse(dt,0,0,0)
  s.storage=move(s.storage,s.stow)
  if(s.open){
   s.link=move(s.link,1)
   if(s.link===1)s.hatch=move(s.hatch,1)
  }else{
   s.hatch=move(s.hatch,0)
   if(!s.hatch)s.link=move(s.link,0)
  }
  const u=t=>ease(Math.min(s.time/t,1))
  if(flying())s.gate=Math.max(0,s.gate-dt*.5)
  if(s.phase==='返航'){
   const approach=Math.max(0,Math.min(1,1-(s.duration-s.time)/2))
   s.gate=Math.max(approach,s.gate-dt*.5)
  }
  switch(s.phase){
   case '就座':
    s.timer+=dt
    if(s.power==='通电'&&s.timer>=1.6)power('待命')
    if(s.power==='自检'&&!s.link&&!s.hatch&&!s.storage&&s.timer>=2)power('预热')
    if(s.power==='预热'&&s.timer>=3)power('就绪')
    if(s.power==='停机'&&s.timer>=1.8)power('待命')
    break
   case '收廊':
    s.retract=u(2)
    if(s.retract===1)set('解锁')
    break
   case '解锁':
    s.release=u(1.4)
    if(s.release===1){s.locked=false;set('开坞')}
    break
   case '开坞':
    s.gate=u(2)
    if(s.gate===1)set('离舰')
    break
   case '离舰':
    Object.assign(s,railPose(s.berth,u(6)))
    if(s.time>=4)s.gate=1-ease(Math.min(1,(s.time-4)/2))
    if(s.time>=6)set('自由飞行')
    break
   case '绕舰巡航':{
    if(forward||strafe||lift){set('自由飞行');break}
    const t=u(38),blend=u(6)
    s.lap=t;s.a=s.start.a+t*tau
    s.bank=s.a+s.start.offset*(1-blend)
    s.x=s.start.x+(DOCK-s.start.x)*blend+205*Math.sin(t*tau)
    s.r=s.start.r+(310-s.start.r)*blend
    if(t===1)set('自由飞行')
    break
   }
   case '自由飞行':{
    // Keep the local horizon fixed during manual flight, even when climbing.
    const d=dt*80*s.limit/Math.max(1,Math.hypot(forward,strafe,lift))
    const speed=s.pulse?.speed??1
    lift*=speed;strafe*=speed
    if(forward<0)forward*=speed
    const angle=s.a-s.bank
    const height=s.r*Math.sin(angle)+lift*d
    const depth=s.r*Math.cos(angle)-forward*d
    s.a=s.bank+Math.atan2(height,depth)
    s.r=clamp(Math.hypot(height,depth),Math.max(145,portRadius()+12),480)
    s.x=clamp(s.x+strafe*d,-65,745)
    break
   }
   case '返航':{
    const t=u(s.duration)
    s.x=s.start.x+(s.berth.x-s.start.x)*t;s.a=s.start.a+(s.start.finalAngle-s.start.a)*t
    s.bank=s.a+s.start.offset*(1-t)
    s.r=s.start.r+(180-s.start.r)*t
    if(t===1)set('进坞')
    break
   }
   case '进坞':
    Object.assign(s,railPose(s.berth,1-u(7)))
    if(s.time>=7)set('锁定')
    break
   case '锁定':
    s.release=1-u(1.4)
    if(!s.release){s.locked=true;set('接廊')}
    break
   case '接廊':
    s.retract=1-u(2)
    if(!s.retract)set('锁定复压')
    break
   case '锁定复压':
    s.gate=1-u(2)
    if(s.time>=3.3){
     s.returned=true;desk.receive();set('就座')
     // A seated crew member travels in the craft. Remote dispatch has no passenger.
     if(here(p))Object.assign(p,{x:s.berth.x,y:s.berth.y,target:s.berth.y,z:s.berth.d*60.1})
    }
  }
  thrust(s,prev,dt,manual?[forward,strafe,lift]:null)
 }
 return {desk,local,present,gangway,syncPort,wing,inWing,car,s,control,passage,doorway,row,near,active,pilot,flying,action,leave,orbit,waveOff,step,walk}
}
