import {ratings} from './powerSpec.js'
import {watts} from './gaiaSpec.js'
import {inTunnel} from './engineering.js'

// PM-01 and the P3 stand share a single clearance. The B01 ball drive
// stays captured in its guide, to the side of the full-height escape path.
export const rail12=Object.freeze({post:524,gate:526.66,home:525.56,end:608.80,reach:.88,z:9.015,
 slide:2.2,shutter:1.60,laneMin:7.72,laneMax:8.055,stop:612.80,limit:524.14,cruise:1.45,accel:.72,core:'MYR-13',reserve:60,exhaust:.005})
const {home,end,reach,gate,core,slide,shutter,cruise,accel,reserve}=rail12
const axis=p=>p?.plane==='axis'&&(p.y==null||p.y===0)
export const hall12=p=>axis(p)&&inTunnel({...p,y:0})
export const near12=p=>axis(p)&&p.x>=523.04&&p.x<=rail12.limit&&Math.abs(p.z-8)<=.48
const bay=p=>axis(p)&&p.x>=611&&p.x<=612.84&&Math.abs(p.z-8)<.71
const clear=p=>!axis(p)||p.x<=gate-.79||Math.abs(p.z-8)>2.45
const approach=(a,b,step)=>Math.abs(a-b)<=step+1e-10?b:a+Math.sign(b-a)*step
const equipment=['person','robot','tool']

export function service12(d){
 const {motor,grid,pressure:dc,position,ants,bypass}=d
 const s={serial:0,time:0,order:null,gate:0,alarm:'',issue:'',records:[],signal:true,secured:true}
 let unit=null
 const local=()=>d.panel()==='舰内'
 const operator=()=>near12(position())&&local()
 const active=()=>!!s.order
 const busy=()=>active()||s.gate!==0||hall12(position())
 const inhibit=()=>busy()||!s.signal||!s.secured||dc.s.id==='PM'||!grid.main()||!grid.powered('drive')||!!bypass?.active()
 const feeder=()=>grid.main()&&grid.pumps()&&['life','crew','pump','drive'].every(k=>grid.powered(k))
 const ant=()=>ants.s.units.find(a=>a.core===core&&a.type==='B01'&&a.active)
 function problem(equipped=s.order?.equipped){
  const u=motor.s,h=grid.s
  if(u.phase!=='待机'||u.output!==0||u.heat!==0)return '主机热态或尚未完全停机'
  if(!feeder())return '主电、值守支路或冷却未就绪'
  if(h.protect||!(h.temperature>=ratings.floorK&&h.temperature<=ratings.resetK)||
     !(h.exhaust>=0&&h.exhaust<rail12.exhaust))return '等待总管降温和 P3 余热排尽'
  if(dc.s.id)return '损管隔离 · 先撤人'
  if(bypass?.active())return '05 仍在转运 · 抵达后另行授权'
  if(!s.signal||!s.secured)return '检修门位或隔离回执失证'
  if(equipped){
   if(!grid.powered('shop')||ants.s.shutdown)return '机务支路失电或消防隔离'
   const a=ant()
   if(!a)return ants.s.units.some(x=>x.core===core&&x.active)?'MYR-13 未装 B01 机体':'请先完成第三批入驻'
   if(dc.stock11?.booked()||a.yield04||a.yield06||a.yield07||a.job&&a!==unit||unit&&(a!==unit||a.job!==-12))return 'MYR-13 正在其他区域值勤'
   if(!Number.isFinite(a.wh)||a.wh<=(unit?reserve:reserve+8))return '工具车电量不足'
  }
  return ''
 }
 function fail(message){s.issue=message;return false}
 function stop(message){
  if(!active())return false
  if(!s.alarm)s.alarm=message
  s.order.speed=0
  return true
 }
 function admit(equipped){
  if(busy()||!operator())return fail('须本人到 PM-01 入口授权')
  const issue=problem(equipped)
  if(issue)return fail(issue)
  if(equipped){
   unit=ant();unit.job=-12;unit.charge=false
  }
  s.order={id:++s.serial,at:s.time,equipped,operator:'舰长',core:unit?.core||'',kit:unit?'PM-T01':'',
   initialWh:unit?.wh||0,entered:false,atEnd:false,back:false,withdraw:false,car:home,speed:0,transfer:0,extend:false,
   dropped:false,recover:false,trips:0,count:{person:false,robot:!unit,tool:!unit},checks:[]}
  s.alarm=''
  return true
 }
 const docked=q=>q.car===home&&!q.speed
 const safe=q=>q&&clear(position())&&!s.gate&&q.withdraw&&docked(q)
 const signed=q=>equipment.every(k=>q?.count[k]===true)
 const toolX=q=>q.dropped&&q.transfer===1?end+reach:q.car+q.transfer*reach
 function act(k){
  s.issue=''
  const q=s.order,p=position()
  if(k==='solo'||k==='join')return admit(k==='join')
  if(!q)return fail('先在 PM-01 登记')
  if(k==='hold')return stop('人工停工')
  if(!local()||!operator()&&!hall12(p))return fail('请本人到场复核')
  const err=problem()
  if(err)return fail(err)
  if(k==='check'&&s.alarm){
   s.alarm=''
   if(hall12(p)&&!q.recover)q.withdraw=true
   return true
  }
  if(s.alarm)return fail('仍在原位保护 · 先复点')
  if(k==='withdraw'&&!q.withdraw&&!q.recover){
   if(q.transfer>0&&q.transfer<1)return fail('工具交接尚未锁定')
   q.withdraw=true
   return true
  }
  if((k==='out'||k==='in')&&bay(p)&&unit&&q.car===end&&!q.speed&&!q.withdraw&&!q.recover){
   if(k==='out'&&!q.extend&&q.transfer===0){q.extend=true;return true}
   if(k==='in'&&q.dropped&&q.transfer===1&&q.extend){q.extend=false;return true}
  }
  if(!operator()||!safe(q))return fail('人和原车均须回到 PM-01，等候检修门复闭')
  if(k==='recover'&&q.dropped&&!q.recover){
   q.recover=true;q.withdraw=false;q.count.robot=false
   return true
  }
  if(equipment.includes(k)){
   if(q.count[k]||k==='tool'&&(q.dropped||q.transfer||toolX(q)!==home))return fail('重复清点或末件未回')
   q.count[k]=true
   return true
  }
  if(k==='clear'&&signed(q)&&!q.dropped&&!q.transfer){
   const row={id:q.id,operator:q.operator,core:q.core,kit:q.kit,visited:q.atEnd,
    consumedWh:unit?q.initialWh-unit.wh:0,checked:q.checks.slice(),at:q.at,until:s.time,recovered:q.trips}
   s.records.unshift(row);s.records.length=Math.min(32,s.records.length)
   if(unit)unit.job=0
   unit=null;s.order=null
   return true
  }
  return fail('核对原人、原车和工具后再解除闭锁')
 }
 function inspect(i){
  const q=s.order
  if(!q||q.withdraw||q.recover||!q.entered||!bay(position())||!local()||s.alarm||
   problem()||q.checks.length!==i||i>=3)return false
  q.checks.push(i+1)
  return true
 }
 function target(q){
  if(q.withdraw)return home
  return q.entered||q.recover?end:home
 }
 // The parked case is physically separate from the vehicle. Returning
 // the empty carrier cannot satisfy the third signature.
 function move(q,dt){
  const goal=target(q)
  if(s.gate!==1&&q.car===home)return
  if(q.transfer>0&&q.transfer<1)return
  // Split at exact acceleration, cruise and braking boundaries, also
  // when a retreat is requested before the carrier has stopped.
  for(let k=0;k<6&&dt>1e-10;k++){
   const delta=goal-q.car,direction=Math.sign(delta),distance=Math.abs(delta)
   if(distance<1e-9){q.car=goal;q.speed=0;break}
   const v=direction*q.speed,free=distance-v*v/(2*accel)
   let a,t
   if(v<0){a=accel;t=-v/a}
   else if(free<=1e-9){a=-accel;t=-v/a}
   else if(v<cruise-1e-9){
    a=accel;t=(Math.min(cruise,Math.sqrt(accel*distance+v*v/2))-v)/a
   }else{a=0;t=free/v}
   const h=Math.min(t,dt)
   q.car+=direction*h*(v+a*h/2)
   q.speed=direction*(v+a*h)
   dt-=h
   if(a<0&&h===t){q.car=goal;q.speed=0;break}
   if(Math.abs(q.speed)<1e-10)q.speed=0
  }
 }
 function tick(dt){
  s.time+=dt
  const p=position(),q=s.order
  if(!q)return
  if(hall12(p)){
   q.entered=true
   if(bay(p))q.atEnd=true
  }
  if(q.entered&&!q.recover&&clear(p)&&!q.withdraw)q.withdraw=true
  if(q.entered&&clear(p))q.back=true
  const err=problem()
  if(err)stop(err)
  if(s.alarm)return
  const x=q.car
  const want=q.withdraw&&clear(p)&&docked(q)?0:1
  s.gate=approach(s.gate,want,dt/shutter)
  if(unit){
   if(q.car===end&&!q.speed&&(q.extend||q.transfer)){
    if(q.recover&&q.dropped)q.extend=false
    if(!q.withdraw||q.transfer<1)q.transfer=approach(q.transfer,q.extend?1:0,dt/slide)
    if(q.transfer===1)q.dropped=true
    if(q.transfer===0){
     q.dropped=false
     if(q.recover){q.withdraw=true;q.recover=false;q.trips++}
    }
   }
   move(q,dt)
   if(q.car!==x)unit.wh-=watts[unit.i]*dt/3600
  }
 }
 function advance(dt){
  if(!Number.isFinite(dt)||dt<=0)return
  if(!active()){s.time+=dt;return}
  while(dt>1e-9){const h=Math.min(.025,dt);tick(h);dt-=h}
 }
 function allow(p,x,z){
  if(x<523||z<5.95||z>10.15)return true
  // Surface-mounted captive guide and docked cart. Keep the X524
  // access to the cooling panel clear in both directions.
  if(x>rail12.limit&&z>rail12.laneMax&&z<9.985)return false
  if(x>525.87&&x<=526.14&&Math.abs(z-8)>1.28)return false
  if(x>525.87&&Math.abs(z-8)<=1.28||x>526.14){
   const q=s.order
   if(!q||s.gate!==1||x>rail12.stop||z<rail12.laneMin||z>rail12.laneMax)return false
   if(q.withdraw||s.alarm||q.recover||problem())return x<=p.x
  }
  return true
 }
 const door=()=>!!s.order&&!s.alarm&&s.gate!==(s.order.withdraw&&clear(position())&&docked(s.order)?0:1)
 const watts12=()=>{
  const q=s.order
  if(!unit||s.alarm||!q||q.car!==end||q.speed)return 0
  return q.transfer>0&&q.transfer<1||q.recover&&q.dropped||!q.withdraw&&q.transfer!==Number(q.extend)?ratings.toolW:0
 }
 const api={s,act,advance,inspect,problem,operator,active,busy,inhibit,allow,toolX,door,watts:watts12,unit:()=>unit,
  hold:()=>busy()?'12 · 等待检修清场复核':'',accounted:()=>safe(s.order),signed:()=>signed(s.order)}
 motor.interlock(inhibit)
 dc.service12=api
 return api
}
