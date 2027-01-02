import {service12,rail12 as r} from './service12.js'
import {prometheus} from './prometheus.js'
import {propulsion} from './propulsion.js'
import {ants} from './gaiaAnts.js'
import {engineering} from './engineering.js'

// Exercises share the machinery, not the ship's clock, roster or controls.
// The walk advances in metres. No shortening the route in slow scenarios.
export function exercise12(key){
 const grid=prometheus(),motor=propulsion(),pressure={s:{id:''}},crew={list:[]}
 const p={x:r.post,y:0,z:8,plane:'axis'},fleet=ants(crew),eng=engineering(grid)
 fleet.expand(1);fleet.expand(2)
 const d={grid,motor,pressure,position:()=>p,panel:()=>'舰内',ants:fleet,crew,bypass:{active:()=>false}}
 const api=service12(d),h=.05
 const status={key,t:0,stop:false,loss:false,done:false,cool:false}
 let carry=0,dwell=0
 function act(k){
  if(k==='power'&&grid.start()){status.stop=false;return true}
  if(k==='cool'&&motor.s.phase==='运行'){
   motor.toggle(true);status.cool=true;status.stop=false
   api.s.issue=''
   return true
  }
  if(!api.act(k))return false
  if(['join','recover','check','withdraw'].includes(k))status.stop=false
  if(k==='hold'||k==='clear')status.stop=true
  if(k==='clear')status.done=true
  return true
 }
 function required(k){if(!act(k))throw Error(k+' · '+api.s.issue)}
 function travel(to){
  const dx=to-p.x
  eng.step(p,Math.sign(dx)*Math.min(Math.abs(dx),1.32*h),0,motor.s.phase!=='待机',api)
 }
 function step(){
  status.t+=h
  grid.advance(h,{rings:2,phase:motor.s.phase,output:motor.s.output,
   doors:api.door(),toolWatts:api.watts(),gaia:fleet.demand()})
  if(!grid.powered('drive')&&motor.s.phase!=='待机')motor.toggle(true)
  motor.tick(h);fleet.advance(h);api.advance(h)
  const q=api.s.order
  if(!q){
   if(status.done||status.cool&&!api.problem(true))status.stop=true
   return
  }
  if(api.s.alarm){
   if(!api.problem())status.stop=true
   return
  }
  if(q.withdraw&&p.x>r.post+.001&&p.x<=r.gate-.79){travel(r.post);return}
  if(api.accounted()){status.stop=true;return}
  if(api.s.gate!==1||q.recover)return
  if(!q.withdraw){
   travel(612)
   if(Math.abs(p.x-612)>.001||q.car!==r.end)return
   dwell+=h
   if(q.checks.length<3){
    if(dwell>=q.checks.length+1)api.inspect(q.checks.length)
   }else if(dwell>=4&&!q.extend&&!q.transfer&&dwell<6)required('out')
   else if(dwell>=8&&q.dropped&&q.extend){
    if(key==='tool')required('withdraw')
    else required('in')
   }else if(dwell>=11&&!q.transfer)required('withdraw')
  }else{
   travel(r.post)
   if(key==='loss'&&!status.loss&&p.x<=560){
    grid.trip();api.advance(1e-6)
    status.loss=true;status.stop=true
   }
  }
 }
 function tick(dt){
  if(!status.stop&&Number.isFinite(dt)&&dt>0)carry+=dt
  while(!status.stop&&carry>=h-1e-9){carry-=h;step()}
  if(status.stop)carry=0
  return !status.stop
 }
 if(key==='hot'){
  motor.toggle(false);tick(5)
  if(act('join'))throw Error('热态非法入廊')
  status.stop=true
 }else if(key!=='manual'){
  required('join')
  if(key==='loss'||key==='tool'||key==='clear'){
   tick(215)
   if(!status.stop)throw Error('12 演练未到复核点')
   if(key==='tool'){
    required('person');required('robot')
    if(act('tool'))throw Error('工具漏签')
   }
  }else if(key==='back')tick(94)
 }
 return {d,api,act,tick,status}
}
