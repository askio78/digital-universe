// P and S have distinct receiving posts. A watch member walks to the
// assigned station and remains held until the physical handover is counted.
import {design as D,pressure as P} from './flagSpec.js'
import {breathable,matched} from './forePressure.js'
export const receiverPool=['G04','G08','G06','G11']
export const grade02=Object.freeze({kW:4,rated:1.8,brake:1.25,delay:.125,seconds:180,
 pod:1.28,frame:1.31,side:1.06,person:.66,separation:.12,rail:.72,railRadius:.036,trim:.82,eye:-.16})
export function rating02(l){
 const g=grade02
 const length=l.path.slice(1).reduce((s,p,i)=>s+Math.hypot(...p.map((n,j)=>n-l.path[i][j])),0)
 const seconds=length/g.rated+6*(g.rated/g.brake+.06)
 const kwh=(seconds*2*(g.kW+D.holdKW)+D.holdKW*g.seconds)/3600
 return {length,seconds,kwh,heat:kwh*3.6,margin:g.rail-g.railRadius-g.frame/2,
  stop:g.rated*g.delay+g.rated**2/(2*g.brake),double:g.side-g.person*2-g.separation}
}
export function foreCustody(dc,lanes,list,at){
 const get=d=>lanes.find(l=>l.d===d)
 const officer=l=>list().find(a=>a.r.id===l.post&&a.order02?.lane===l.d)
 const clock=()=>dc.s.time
 let qualify=()=>true,serial=0
 function eligible(a){
  return !!a&&receiverPool.includes(a.r.id)&&!a.retreat&&!a.transport&&!a.order09&&!a.order05&&!a.order08&&
   !a.dutyOverride&&!a.yield04&&!a.yield07&&!a.yield11&&(a.health??100)>=80&&(a.stamina??100)>=25&&(a.air??900)>=600&&qualify(a)
 }
 function ready(l){
  const a=officer(l),q=a&&at(a.r.id)
  return eligible(a)&&a.id==='ax'+l.stop&&!a.car&&!a.leg&&!(a.wait>0)&&q?.plane==='axis'&&
   Math.hypot(q.x-l.stop-1.23,q.z+.58*l.d)<.08
 }
 function hazard(l){
  const p=dc.cores?.front
  return [0,1.23].some(dx=>{
   const v={x:l.stop+dx,z:dx?-.58*l.d:0,plane:'axis'}
   return p?.obstruct(v.x,v.z)||p?.unsafe?.(v)||dc.zone?.()?.contains?.(v)
  })
 }
 function clean(l){
  const common=dc.cores?.front?.outside?.[1]
  return breathable(l.receiver)&&(!common||matched(common,l.receiver))&&!hazard(l)&&
   Math.abs(l.p-l.receiver.p)<=D.limit&&Math.abs(l.p-P)<=D.limit&&!l.smoke&&l.valid&&!l.locked&&!l.expired
 }
 function reserve(d,id){
  const l=get(d)
  if(!l||l.post||hazard(l)||l.ticket?.state==='return')return false
  const a=receiverPool.map(k=>list().find(t=>t.r.id===k)).filter(a=>eligible(a)&&(!id||id===a.r.id)&&
    !a.order02&&!a.leave02&&!a.car&&a.id!==undefined&&at(a.r.id)?.plane!=='bridge'&&a.r.id!==l.ticket?.id).sort((a,b)=>Number(b.id==='ax'+l.stop)-Number(a.id==='ax'+l.stop))[0]
  if(!a)return false
  a.order02={dest:'ax'+l.stop,job:'02 · 前轴接收',suit:0,lane:d,progress:0}
  l.post=a.r.id;l.permit='';l.verified=0
  return true
 }
 function release(l){
  const a=officer(l)
  if(a){
   if(a.order02.progress>0)a.leave02={...a.order02}
   delete a.order02
  }
  l.post=l.permit='';l.verified=0
 }
 function dismiss(d){
  const l=get(d)
  if(!l?.post||l.ticket?.state==='received'||l.ticket?.state==='out'&&!l.ticket.reason)return false
  release(l);return true
 }
 function grant(d,id){
  const l=get(d)
  if(!l||l.overload||l.ticket&&!l.ticket.reason||!ready(l)||!clean(l)||!id||id===l.post)return false
  const p=at(id)
  if(!l.ticket&&(!p||p.plane!=='bridge'||Math.hypot(p.x-96.03,p.z-4.19*d)>.24))return false
  if(l.ticket&&l.ticket.id!==id)return false
  l.permit=id;l.verified=clock()
  return true
 }
 function can(l,id){
  const v=rating02(l)
  return !!id&&l.permit===id&&ready(l)&&clean(l)&&l.post!==id&&clock()-l.verified<=90&&
   l.oxygen>=(v.seconds+grade02.seconds)*D.breath&&l.scrub>=(v.seconds+grade02.seconds)*D.co2&&
   l.kwh>=Math.max(.20,v.kwh)&&D.heatMJ-l.heat>=v.heat&&l.air>=D.volume*1.25
 }
 function check(l){
  const t=l.ticket
  if(l.post&&hazard(l)){
   // A contaminated post is evacuated. The same passenger and serial
   // remain aboard and a replacement must sign again.
   if(t?.state==='received'){t.state='arrived';t.signed=''}
   release(l)
  }
  if(!t){
   if(l.permit&&(!clean(l)||!ready(l)||clock()-l.verified>90))l.permit=''
   return
  }
  if(t.state==='return')return
  if(!clean(l)||!ready(l)||t.actor&&!t.actor.transport||l.overload){
   t.reason=l.overload?'载荷超限':!clean(l)?'接收端、舱压或通路失证':'接收员不在位'
   l.permit=''
  }
 }
 function resume(d){
  const l=get(d),t=l?.ticket
  if(!t?.reason||!ready(l)||!clean(l)||l.overload||l.permit!==t.id||clock()-l.verified>90||
     t.actor&&!t.actor.transport||l.entry||l.exit||l.side||l.kwh<=0||l.heat>=D.heatMJ)return false
  t.reason='';l.permit='';return true
 }
 function launch(l,id,actor){
  l.permit=''
  return {id,index:0,state:'out',actor,serial:++serial,reason:'',speed:0,depart:clock(),authorized:l.verified,post:l.post}
 }
 function accept(l){
  const t=l.ticket
  if(t?.state!=='arrived'||t.reason||!ready(l)||!clean(l)||t.actor&&!t.actor.transport||l.overload)return false
  t.state='received';t.received=clock();t.signed=l.post
  return true
 }
 function count(l){
  const t=l.ticket
  if(!t||t.state!=='received'||t.reason||t.signed!==l.post||!ready(l)||!clean(l)||l.overload||
   l.receipts.some(r=>r.serial===t.serial))return false
  l.receipts.push({serial:t.serial,id:t.id,x:l.stop,time:clock(),arrived:t.arrived,received:t.received,by:t.signed,depart:t.depart})
  if(l.receipts.length>64)l.receipts.shift()
  release(l);return true
 }
 return {setDuty:fn=>{qualify=fn},reserve,dismiss,ready,clean,grant,can,check,resume,launch,accept,count}
}
