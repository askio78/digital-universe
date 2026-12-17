export const DOCK=316,BERTH=46
export const seats=[
 {name:'01 主驾驶',x:1.22,z:2.08,angle:0},
 {name:'02 副驾驶',x:-1.22,z:2.08,angle:0},
 ...[-3.25,-1.75,-.25].flatMap((z,j)=>[1,-1].map(k=>({
  name:'0'+(3+j*2+(k<0?1:0))+' 乘客',x:k*1.59,z,angle:-k*Math.PI/2
 })))
]
const tau=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const ease=t=>t*t*(3-2*t)
export function sortie(p){
 const s={phase:'停泊',x:DOCK,r:BERTH,a:0,steer:0,thrust:0,seat:-1,storage:0,stow:0,open:false,link:0,hatch:0,gate:0,time:0,lap:0,locked:true}
 const near=()=>p.y===0&&Math.abs(p.x-DOCK)<7
 const active=()=>near()&&p.z>1.2
 const passage=()=>s.open&&s.link===1&&s.hatch===1
 const doorway=()=>active()&&p.z>=36.6&&p.z<41.8
 const row=()=>p.z>=47.15?0:p.z>=41.8&&p.z<46.5?2+2*clamp(Math.round((p.z-42.75)/1.5),0,2):-1
 function door(){
  if(!doorway()||pilot()||!s.locked||p.z>39.28&&p.z<40.48)return
  s.open=!s.open
 }
 const pilot=()=>s.phase!=='停泊'
 const flying=()=>s.phase==='自由飞行'||s.phase==='绕舰巡航'
 function set(phase){s.phase=phase;s.time=0}
 function walk(dx,dz){
  if(pilot())return
  const valid=(x,z)=>{
   const a=Math.abs(x-DOCK)
   if(z<=1.2)return z>=-1.2
   if(z<=3)return a<=.65
   if(z<14)return a<=1.48
   if(z<22)return a<=3.35
   if(z<=38.42)return a<=1.42
   if(z>38.42&&z<41.3&&!passage()&&Math.abs(z-39.86)<Math.abs(p.z-39.86))return false
   if(z<41.8)return a<=.73
   if(z<46.23)return a<=.79
   return z<=48.36&&a<=.41
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05))
  for(let i=0;i<n;i++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
  }
 }
 function action(hot=false,side=0){
  if(!pilot()&&doorway())return door()
  if(!pilot()&&active()&&row()>=0&&s.locked){
   s.seat=row()+side
   set(s.seat===0?'就座':'乘坐')
  }
  else if(s.phase==='就座'&&!hot){s.open=false;s.stow=0;set('封舱')}
  else if(flying()){
   s.start={x:s.x,r:s.r,a:s.a%tau}
   if(Math.abs(s.start.a)>Math.PI)s.start.a-=Math.sign(s.start.a)*tau
   s.duration=Math.max(4,Math.abs(s.start.a)*6,Math.abs(s.x-DOCK)/46,Math.abs(s.r-180)/46)
   set('返航')
  }
 }
 function leave(){if(['就座','乘坐'].includes(s.phase)&&s.locked){s.seat=-1;set('停泊')}}
 function orbit(){
  if(s.phase==='自由飞行'){s.start={x:s.x,r:s.r,a:s.a};s.lap=0;set('绕舰巡航')}
  else if(s.phase==='绕舰巡航')set('自由飞行')
 }
 function step(dt,radial=0,tangent=0,axial=0){
  s.time+=dt
  const move=(v,target)=>v+clamp(target-v,-dt*1.6,dt*1.6)
  s.steer=move(s.steer,flying()?tangent:0)
  s.thrust=move(s.thrust,flying()?clamp(radial,-1,1):0)
  s.storage=move(s.storage,s.stow)
  if(s.open){
   s.link=move(s.link,1)
   if(s.link===1)s.hatch=move(s.hatch,1)
  }else{
   s.hatch=move(s.hatch,0)
   if(!s.hatch)s.link=move(s.link,0)
  }
  const u=t=>ease(Math.min(s.time/t,1))
  switch(s.phase){
   case '封舱':
    if(!s.link&&!s.hatch&&!s.storage&&s.time>=1.2)set('开坞')
    break
   case '开坞':
    s.gate=u(2)
    if(s.gate===1){s.locked=false;set('离舰')}
    break
   case '离舰':
    s.r=BERTH+(180-BERTH)*u(6)
    if(s.time>=6)set('自由飞行')
    break
   case '绕舰巡航':{
    if(radial||tangent||axial){set('自由飞行');break}
    const t=u(38),blend=u(6)
    s.lap=t;s.a=s.start.a+t*tau
    s.x=s.start.x+(DOCK-s.start.x)*blend+205*Math.sin(t*tau)
    s.r=s.start.r+(310-s.start.r)*blend
    if(t===1)set('自由飞行')
    break
   }
   case '自由飞行':
    s.r=clamp(s.r+radial*dt*48,145,480)
    s.a+=tangent*dt*55/s.r
    s.x=clamp(s.x+axial*dt*55,-65,745)
    break
   case '返航':{
    const t=u(s.duration)
    s.x=s.start.x+(DOCK-s.start.x)*t;s.a=s.start.a*(1-t)
    s.r=s.start.r+(180-s.start.r)*t
    if(t===1)set('进坞')
    break
   }
   case '进坞':
    s.r=180-(180-BERTH)*u(7)
    if(s.time>=7){s.locked=true;set('锁定复压')}
    break
   case '锁定复压':
    s.gate=1-u(2)
    if(s.time>=3.3)set('就座')
  }
 }
 return {s,passage,doorway,row,near,active,pilot,flying,action,leave,orbit,step,walk}
}
