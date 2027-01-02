// Exclusive authority over one of the existing personnel cars. Empty calls,
// loaded travel and the reserve drive all write the same pair (y, gate).
import {bound06 as unit,energy06,seconds06,motion06,clearance06,rating06 as c} from './liftLimits.js'
import {crewAccess} from './hangarCrew.js'

export function conflict06(m,p){
 if(!m||!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false
 const x=Math.abs(p.x-m.x),z=p.z*m.d
 if((p.plane==='axis'||!p.plane&&!p.y)&&x<2.38&&z>=-1.36&&z<=6.6)return true
 return (p.plane===m.plane||!p.plane&&p.y===m.y)&&x<1.92&&z>1.2&&z<42.1
}
export function liftControl({dc,crew,grid,fleet,position,climb,drill=false}){
 const cars=climb?.cars||crewAccess({x:0,z:0,y:0},{},dc).cars
 const s={site:null,hold:'',phase:'',wh:c.capacity,heatWh:0,elapsed:0,used:0,blackout:false,
  clearance:false,armed:false,manual:0,ready:false,alignment:{},calls:0,robot:0,unit:'',seconds:0}
 let car,call,unit06
 const canPower=()=>grid.powered('crew')&&!s.blackout
 const blocked=p=>conflict06(s.site,p)
 const clear=()=>!blocked(position?.())&&crew.list.every(a=>a.transport||!blocked(crew.location(a)))
 const authorized=(p,q)=>!s.site||blocked(p)||!blocked(q)
 function walk(p,to,dt,e){
  if(!s.site||blocked(p))return dt
  const u=Math.min(1,dt/Math.max(1e-8,e.total-e.t))
  const n=Math.max(1,Math.ceil(Math.hypot(to.x-p.x,to.z-p.z)*u/.12))
  for(let i=1;i<=n;i++)if(blocked({...p,x:p.x+(to.x-p.x)*u*i/n,z:p.z+(to.z-p.z)*u*i/n}))return dt*(i-1)/n
  return dt
 }
 function watts(){
  const charge=!s.phase&&s.wh<c.capacity?c.charge:0
  return charge+(call||car&&s.armed&&!s.phase?40000:0)
 }
 function maintain(dt){
  if(!s.phase&&s.wh<c.capacity&&canPower()){
   const input=Math.min(c.charge*dt/3600,(c.capacity-s.wh)/.9)
   s.wh=Math.min(c.capacity,s.wh+input*.9);s.heatWh+=input*.1
  }
 }
 function spend(watts,dt){
  const need=watts*dt/3600
  if(!Number.isFinite(s.wh)||s.wh<need){s.phase='external';s.hold='06 · 电量不足，保持抱闸呼援';return false}
  s.wh-=need;s.used+=need;s.heatWh+=need*(watts===c.aux?1:1-c.efficiency)
  return true
 }
 function adequate(m){
  const cost=energy06(m.y)
  return cost.ok&&s.wh>=cost.wh+c.protected&&s.wh<=c.capacity&&clearance06(m,s.alignment).ok
 }
 function claim(spec){
  const {m,rev}=spec
  const a=cars.find(v=>v.d===m.d&&v.x===m.x)
  if(!a||a.trip||a.medical06||[...crew.cars.values()].some(k=>k.leg?.kind==='hangar'))return false
  const robot=fleet.s.units.find(u=>u.type==='B01'&&u.j===2&&u.active)
  if(!robot||robot.job||robot.wh<.12||fleet.s.shutdown||!fleet.s.parked||!adequate(m))return false
  s.site=m
  if(blocked(position?.())){s.site=null;return false}
  car=a;car.medical06=true
  unit06=robot;robot.yield06=true
  Object.assign(s,{unit:robot.core,armed:false,clearance:false,ready:false,used:0,seconds:0,manual:0,elapsed:0,phase:'',hold:''})
  const dest=rev?0:m.y
  if(car.y!==dest){
   call={from:car.y,dest,t:0,T:seconds06(Math.abs(dest-car.y))}
   s.calls++
  }
  return true
 }
 function release(){
  if(car){car.medical06=false;car.dest=car.y}
  if(unit06)delete unit06.yield06
  call=unit06=car=null
  Object.assign(s,{site:null,armed:false,clearance:false,ready:false,phase:'',hold:'',unit:'',robot:0,blackout:false})
 }
 function ready(run,dt,ok){
  const e=run.step(),spec=e.spec06
  if(!spec){if(s.site)release();return true}
  const {m}=spec
  if(!car&&!claim(spec)){s.hold='06 · 梯位、载荷、候位人员或储能待复核';return false}
  if(car.trip||!car.medical06||!unit06?.yield06||unit06.job||!unit06.active)return false
  if(!ok||!canPower()||run.s.stopped||dc.failed(m.key)){
   s.hold='06 · 保持原位，复核梯位、供电与通信';return false
  }
  if(s.robot>0){
   const t=Math.min(dt,s.robot)
   if(unit06.wh<t*60/3600)return false
   unit06.wh-=t*60/3600;s.robot-=t
  }
  s.clearance=clear()&&s.robot<=0&&fleet.s.parked&&!fleet.s.shutdown
  if(!s.clearance){
   s.hold='06 · 等待人员和工蚁退出保护区'
   if(s.ready)run.stop(s.hold)
   return false
  }
  s.seconds+=dt
  if(call){
   const q=call;q.t+=dt
   car.gate=Math.max(1-unit(q.t),unit(q.t-q.T-1))
   car.y=motion06(q.from,q.dest,q.t-1,q.T).y
   car.dest=q.dest;s.hold='06 · 呼梯，等空厢平层'
   if(q.t>=q.T+2){car.y=q.dest;car.gate=1;call=null}
   return false
  }
  if(!s.ready&&(!adequate(m)||car.gate!==1||car.y!==(spec.rev?0:m.y)))return false
  s.ready=true;s.hold=''
  return true
 }
 function sync(run){
  if(!car||!s.ready)return
  if(run.s.done||!run.step().spec06){
   run.s.crossed06=true;car.y=run.transfer.rev?s.site.y:0;car.gate=1;release();return
  }
  const p=run.pose()
  car.y=p.y;car.gate=p.gate
  s.armed=p.action==='drive'
 }
 // The spring brake is independent of either electrical feed. The outage is
 // integrated from the last measured velocity, never snapped to a landing.
 function protect(run,dt,safe,powered=true){
  const e=run?.step()
  if(!car||!s.armed||e?.action!=='drive')return false
  if(!s.phase&&powered&&canPower()&&safe()&&clear()&&clearance06(s.site,s.alignment).ok&&!dc.failed(s.site.key))return false
  if(!s.phase){
   const {y,speed}=run.pose()
   run.s.emergency06={y,speed,from:y,initial:speed,target:e.spec06.rev?s.site.y:0,t:0}
   s.phase='braking';s.hold='06 · 制动中，层门与车锁保持'
   run.stop(s.hold)
  }
  const q=run.s.emergency06
  s.elapsed+=dt;run.s.seconds+=dt;run.s.air=Math.max(0,run.s.air-dt)
  if(s.phase==='braking'){
   q.t+=dt
   const v=Math.abs(q.initial),t=Math.min(Math.max(q.t-c.delay,0),v/c.decel)
   const distance=v*(Math.min(c.delay,q.t)+t)-c.decel*t*t/2
   q.y=q.from+Math.sign(q.initial)*Math.min(distance,Math.abs(q.target-q.from))
   q.speed=Math.sign(q.initial)*(v-c.decel*t)
   if(Math.abs(q.speed)<1e-8||q.y===q.target){
    q.speed=0;s.phase='stopped';s.hold='06 · 困人制停，核制动、通信与独立电源'
   }
  }
  if(!run.s.air&&s.phase!=='braking'){q.speed=0;s.phase='external';s.hold='06 · 应急供氧已尽，需外援接管'}
  if(s.phase==='rescuing'){
   if(!safe()||!clear()||!clearance06(s.site,s.alignment).ok){
    q.speed=0;s.manual=0;s.phase='stopped';s.hold='06 · 续行联锁丢失，再次制停'
   }else if(spend(energy06(s.site.y).watts,Math.min(dt,q.duration-q.t))){
    q.t+=dt
    Object.assign(q,motion06(q.start,q.target,q.t,q.duration))
    if(q.t>=q.duration){s.phase='level';s.hold='06 · 已平层，待人工复核开门'}
   }
  }else if(s.phase!=='external'){
   // Auxiliary reserve loss cannot prevent the passive brake from applying.
   const applying=s.phase==='braking'
   if(!spend(c.aux,dt)&&applying)s.phase='braking'
  }
  run.s.hold=s.hold;sync(run)
  return true
 }
 function confirm(run,step,ok){
  const q=run?.s.emergency06
  if(!q||!ok||!clear()||!run.s.air||!car?.medical06||car.gate||q.speed||
     !clearance06(s.site,s.alignment).ok||!unit06?.yield06||!fleet.s.parked||fleet.s.shutdown)return false
  if(step==='rescue06'&&s.phase==='stopped'){
   const need=energy06(q.target-q.y)
   if(!need.ok||!Number.isFinite(s.wh)||s.wh>c.capacity||s.wh<need.watts*need.time/3600+c.protected||run.s.air<=need.time+5)return false
   q.start=q.y;q.t=0;q.duration=need.time;s.phase='rescuing'
   s.manual++;run.s.hold=s.hold='06 · 救援供电，双锁低速续行';return true
  }
  if(step!=='level06'||s.phase!=='level'||!canPower()||dc.failed(s.site.key)||
     Math.abs(q.target-q.y)>c.level||Math.abs(car.y-q.target)>c.level)return false
  if(!run.resume())return false
  run.s.t=run.step().time;run.s.emergency06=null;s.phase='';s.armed=false;s.manual++;s.hold=''
  return true
 }
 return {s,cars,clear,ready,release,sync,protect,confirm,maintain,watts,adequate,walk,authorized,canPower,
  get car(){return car},get calling(){return !!call},drill}
}
