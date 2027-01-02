import {append04,pose04,radial04} from './frontSequence.js'
import {fit04} from './frontLimits.js'
import {append06,pose06} from './liftSequence.js'
import {clearance06} from './liftLimits.js'
import {is07,append07,pose07,landing07,limits07} from './shaftSequence.js'
import {hoists} from './hangars.js'
import {pathsTo,itinerary} from './pathfinder.js'
import {edgeOpen} from './pressureBoundary.js'
import {rideTime} from './rotation.js'
import {Y} from './escape.js'
import {profile as footprint,spec07} from './shaftLimits.js'
export {footprint}
export function clearance(index,gear=footprint){
 const depth=[3.54,3.54*.85,3.02,3.8][index],width=[2.34,2.34,2.7,3.5][index]
 return {end:depth-gear.end,depth:depth-gear.fold,margin:width-gear.side,can:depth>=gear.fold&&width>=gear.side}
}
// Views reuse the live graph. Filter only the allowed lift for this dispatch.
export function planCarry(map,dc,src,dest='asBed',shaft='either'){
 const end=map.nodes.get(dest),start=map.nodes.get(src)
 if(!start||!end)return null
 const alt={bypass:dc?.bypass,flag:dc?.flag,cores:dc?.cores,busy:()=>dc?.busy()||false,get s(){return dc.s},zone:()=>dc.zone(),failed:k=>dc.failed(k),
  escape:{allowed:(a,b)=>{
   if(dc?.escape&&!dc.escape.allowed(a,b))return false
   if((a.plane===b.plane)||a.x!==b.x||!hoists.includes(a.x)||!/^H[LR]/.test(a.plane)&&!/^H[LR]/.test(b.plane))return true
   return shaft==='either'||shaft===(a.x===hoists[0]?'main':'backup')
  }}}
 const path=pathsTo(map,dest,alt)
 if(!path.costs.has(start))return null
 const steps=itinerary(path,start),legs=[]
 let a=start
 for(const {to:b,kind,cost} of steps){
  if(['B1','cold','Q01','cargoCar','LC-01'].includes(b.id))return null
  const time=kind==='walk'?cost/.7:kind==='hangar'?cost/5.5+1.4:kind==='ring'?rideTime:kind==='cross'?16:0
  if(!time)return null
  legs.push({a,b,kind,cost,time});a=b
 }
 return {src,dest,legs,metres:path.costs.get(start),seconds:legs.reduce((n,e)=>n+e.time,0)}
}
const level=n=>n.plane==='skyway'?Y:/^H[LR]/.test(n.plane)?+n.plane.slice(2):0
const mix=(a,b,f)=>a+(b-a)*f
export function evolve(plan){
 const script=[]
 const add=(kind,label,time,e={},props={})=>script.push({kind,label,time,...props,a:e.a,b:e.b,edge:e.kind})
 let folded=false
 for(let i=0;i<plan.legs.length;i++){
  const e=plan.legs[i],{a,b,kind,time}=e
  const next=plan.legs[i+1]
  if(append04(plan,e,add))continue
  if(next?.kind==='hangar'&&(next.a.plane==='axis'||next.b.plane==='axis')){
   append06(plan.legs,i,add);i+=2;continue
  }
  if(is07(e)){
   append07(plan.legs,i,add)
   i+=2;folded=true;continue
  }
  if(['hangar','cross','ring'].includes(kind)){
   const index=kind==='hangar'?hoists.indexOf(a.x):kind==='cross'?2:3
   const label=['主梯','备用梯','短井','R01 同步车'][index]
   if(index!==3)add('side',label+' · 停车换双侧握',6,e,{index})
   add('lock',label+' · 核两端扣锁',2,e,{index})
   add('ride',label+' · 运行',time,e,{index})
   add('exit',label+' · 停稳解锁',4,{...e,a:b},{index})
   continue
  }
  const door=a.id==='asAir'?(b.id==='asBed'?'B':'A'):b.id==='asAir'?(a.id==='asBed'?'B':'A'):''
  if(door)add('check','双门锁止 · 复核压差',3,e)
  add('walk',door?'隔离 '+door+' 门 · 整队过闸':b.id==='asRx'?'抵达接收台':b.id==='room7'?'A01–07 · 到舱':'双人护送 · '+(b.name||b.id),time,e,{door})
 }
 if(folded){
  const start=script.findIndex(e=>e.shaft),last=script.findLastIndex(e=>e.shaft)
  for(const [i,entry] of [[start-1,true],[last+1,false]]){
   const w=script[i]
   if(!w||w.kind!=='walk')continue
   w.landing=w.a.id==='cb'||w.b.id==='cb'
   // Allow 2.5% extra movement while correcting the 50 mm turn offset.
   w.time=w.time*.7/(w.landing?.535:spec07.speed)
   w.shaftEdge=entry?'entry':'exit';w.reverse=script[start].reverse
   const tail=script[i+(entry?-1:1)]
   if(!w.landing&&tail?.kind==='walk'&&[tail.a.id,tail.b.id].sort().join('/')==='ax316/ax318'){
    // Keep the entire receiving bay reserved through the handoff at X316.
    tail.time=tail.time*.7/spec07.speed
    tail.shaftEdge=w.shaftEdge;tail.reverse=w.reverse
   }
  }
 }
 return {script,folded}
}
export function convoy(plan,air=900){
 const {script,folded}=evolve(plan)
 const transfer=script.find(e=>e.spec06)?.spec06
 const s={steps:script.length,i:0,t:0,air,hold:'',stopped:false,done:false,checks:0,cycles:0,latches:0,seconds:0}
 const step=()=>script[s.i]
 const stop=why=>{s.stopped=true;s.hold=why}
 function advance(dt,v){
  if(s.done||!Number.isFinite(dt)||!(dt>0))return
  s.seconds+=dt;s.air=Math.max(0,s.air-dt)
  const e=step(),g=v.gear||footprint
  if(!s.air)return stop('个人氧量到限 · 等待外援')
  if(!v.pair||!v.clear||!v.signal||!v.sight||!v.brake||!v.power||!v.latches)
   return stop('失电制动 · 核两人、双锁、视线、通信和清场')
  if(e.spec06&&(!clearance06(e.spec06.m,v.align06,g).ok||v.people!==3||!v.fold))return stop('06 · 停车复核净空、三人及制动')
  if(e.spec06&&v.permission06&&!v.permission06(e)){s.hold='06 · 等待独占人员桥与呼梯';return}
  if(!edgeOpen(v.dc,e.a,e.b,e.edge)||v.dc?.s.id==='R01'||v.dc?.s.id==='M02'||folded&&!v.dc?.escape?.state.span)
   return stop('通道失效 · 就地保护呼援')
  if(folded&&!limits07(v))return stop('窄段净空、折把或人数不符')
  if(e.index!=null&&!clearance(e.index,g).can)return stop('换位后净空不足')
  if((e.front||e.index===3)&&!fit04(v))return stop('04 · 核对握把、门位与制动余量')
  if(s.stopped)return
  if((e.front||e.index===3)&&v.permission04&&!v.permission04(e,pose())){
   if(e.index===3&&e.kind==='ride'&&s.t>0)return stop('04 · 同步受阻，原车制动等待接应')
   s.hold='04 · 等待 R01、人员与工蚁清场';return
  }
  if(e.index===3&&e.kind==='ride'){
   s.phase04=v.phase04??s.seconds*.16
   if(s.spoke04==null)s.spoke04=Math.round(s.phase04/(Math.PI/4))
  }
  if(e.front&&e.door){
   if(!v.request(e.door)){
    if(s.t>0)return stop('04 · 门位丢失 · 门槛保护')
    s.hold='04 · 等待另一闸闭锁与压差';return
   }
  }
  if(e.front&&!e.door&&v.sealed04&&!v.sealed04()){s.hold='04 · 复闭与锁证';return}
  if((e.shaft||e.shaftEdge||v.order07)&&v.permission07&&!v.permission07(e)){s.hold='07 · 等待接收区、人员和工蚁退让';return}
  if(v.occupied?.(e.edge)){s.hold='等待人员与梯位清空';return}
  if(e.kind==='walk'&&e.door&&!v.request(e.door)){s.hold='等门锁与专排确认';return}
  if(e.kind==='cycle'){
   if(e.door&&e.z0!==e.z1&&v.open&&!v.open(e.door))return stop('07 · 门位丢失，制动保护')
   if(e.check&&v.sealed&&!v.sealed()&&s.t>=.5){s.hold='07 · 等双门闭锁证实';return}
   if(s.t+dt>=e.time-1e-7&&((e.check&&v.sealed&&!v.sealed())||(e.door&&v.open&&!v.open(e.door)))){
    s.hold='07 · 等门扇到位';return
   }
  }
  if(e.seq?.some(l=>!edgeOpen(v.dc,l.a,l.b,l.kind)))return stop('07 · 线路失效，保留现场')
  if(folded)s.offset07=v.offset07??0
  s.hold='';s.t+=dt
  if(s.t+1e-7<e.time)return
  if(e.kind==='cycle'&&e.label.endsWith('复闭'))s.cycles++
  if(e.kind==='lock')s.latches++
  if((e.kind==='walk'||e.front)&&e.door)v.release?.()
  if(e.front&&e.door)s.pass04=(s.pass04||'')+e.door
  s.t=0;s.i++;s.checks++
  s.done=s.i===script.length
 }
 function pose(){
  const e=step()||script.at(-1),{a,b,kind}=e,t=s.done?1:Math.min(1,s.t/e.time)
  if(e.front)return pose04(e,t)
  if(e.index===3){
   if(kind==='ride')return radial04(e,t,s)
   const z=a.z
   return {x:a.x,y:0,z,plane:a.plane,angle:Math.PI/2,side:0,ring04:true,grip:true,team:[[201,z+1.42],[201,z-1.42]]}
  }
  if(e.spec06)return pose06(e,t,s.emergency06)
  const u=kind==='ride'||kind==='walk'?t:kind==='exit'?1:0
  const q={plane:u===1?b.plane:a.plane,x:mix(a.x,b.x,u),y:mix(level(a),level(b),u),z:mix(a.z,b.z,u),
   angle:Math.atan2(b.z-a.z,b.x-a.x),side:e.index==null||e.index===3?0:kind==='side'?t:kind==='exit'?1-t:1}
  // On the reverse run the escorts back out with the same handles.
  if(transfer?.rev&&kind==='walk')q.angle+=Math.PI
  if(e.shaft)return pose07(q,e,t,s.offset07)
  if(e.index===2&&(a.id==='cDown'||b.id==='cDown'||a.id==='cs3'||b.id==='cs3')){
   q.side=1;q.angle=plan.legs.some(l=>l.a.id==='cDown'&&l.b.id==='cs3')?0:Math.PI
  }
  if(e.landing){
   landing07(q,e)
   q.x-=(s.offset07||0)*Math.max(0,1-(q.x-321.45)/2)
  }
  return q
 }
 return {s,plan,step,advance,pose,stop,folded,transfer,resume(){if(!s.air||!s.stopped)return false;s.hold='';s.stopped=false;return true}}
}
