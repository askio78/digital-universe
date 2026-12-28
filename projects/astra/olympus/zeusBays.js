import {forePower,bankRating} from './forePower.js'
import {shortLock,shortRescue} from './shortRescue.js'
import {forePressure,cleanAir,matched} from './forePressure.js'
import {decks,gates,study as S} from '../reviews/zeus-050/design.js'
export {decks,gates}
export const stations=['zeusCore','athenaCore']
export const cuts=d=>gates(decks[d<0?1:0])
const move=(a,b,t)=>a+Math.sign(b-a)*Math.min(Math.abs(a-b),t)
const room=(p,b)=>p?.plane==='axis'&&(Math.abs(p.x-b.x)<7||Math.abs(p.x-b.short.x)<1.1)&&p.z*b.d>1.2&&p.z*b.d<=11.2
const ref=101
const clear=(z,q)=>Math.abs(z-q)>.42
// Installed mass budgets include the frames, jackets, feeds and cells.
// The A side adds a removable 1.2 t trim shoe below its deck.
export function loadCase(){
 const pads=decks.map((b,i)=>{
  const t=b.tons+(i?1.2:0)
  return {x:b.x,z:8*b.d,t,force:t*9.81*S.force*S.uneven/4,capacity:28}
 })
 const sum=f=>pads.reduce((n,p)=>n+f(p),0)
 return {pads,mass:sum(p=>p.t),moment:sum(p=>p.t*p.z),about340:sum(p=>p.t*(p.x-340)),
  inertiaX:sum(p=>p.t*(p.z**2+(6**2+3.6**2)/12)),proof:1.5*ref*1.6*2.32/4,corner:160}
}
export function bayControl(dc,grid){
 const bays=decks.map((b,i)=>({...b,...(i?bankRating:{}),loop:true,i,feed:i?'athena':'zeus',online:true,trip:false,cold:true,
  atmo:cleanAir(),short:shortLock(i),boost:0,cell:(i?bankRating:b).battery*.8,heat:0,temp:298,mode:'运行',air:1800,persons:0,occupants:[],incident:0,cleared:0,drawer:0,open:false,
  locks:gates(b).map((x,n)=>({x,id:b.id+(n+1),...cleanAir(),outer:0,inner:0,want:'',failed:false,cycles:0}))}))
 const locks=b=>[...b.locks,b.short]
 const all=bays.flatMap(locks)
 const s={sealed:false,revision:0}
 const changed=()=>{s.revision++;dc.s.revision++}
 const power=forePower(bays,grid,changed)
 const front=forePressure(dc,changed)
 const rescue=shortRescue(bays,front,changed)
 const available=l=>l.short?rescue.enabled(bays[l.i]):!s.sealed&&!l.failed&&!front.blocked(front.zones[l.id[0]==='Z'?0:1])
 const normal=b=>b.locks.some(available)
 const exits=b=>b.locks.filter(available).length+Number(available(b.short))
 const trapped=b=>!!b.persons&&!exits(b)
 const pending=b=>b.incident!==b.cleared
 const seconds=b=>Math.floor(b.air/Math.max(1,b.persons))
 const unsafe=()=>bays.some(b=>pending(b)||b.persons&&(!b.air||!exits(b)))
 function warning(b){
  if(!b.persons&&!pending(b))return ''
  const cause=!b.air?'余氧耗尽 · 外援紧急接应':trapped(b)?
   (s.sealed?'主轴封闭':front.blocked(front.zones[b.i])?'前轴隔离':'双口中断')+' · 就地待援':pending(b)?b.short.waiting.length?'独立接应 X'+b.short.stop+' · '+b.short.arrived.length+' 待签收':'通路恢复 · 待撤出清点':''
  return cause?b.id+' 舱 '+b.persons+' 人 · '+cause:''
 }
 const alarm=()=>bays.map(warning).filter(Boolean).join(' / ')
 // A door can be restored before anyone is out. Only a measured return
 // past the outer vestibule on a usable route closes that incident.
 let crewPoints=[],lastPosition,complement
 const cabinNodes=new Set([...stations,...all.map(l=>l.id+'door')])
 function census(b,p){
  p??=lastPosition
  const ids=room(p,b)?['舰长']:[]
  for(const q of crewPoints)if(room(q.p,b))ids.push(q.id)
  if(ids.length!==b.persons||ids.some((id,i)=>id!==b.occupants[i]))s.revision++
  b.occupants=ids;b.persons=ids.length
  const l=b.short
  if(b.persons&&!normal(b)&&!pending(b)){b.incident++;l.received=[];l.clock=0;changed()}
  if(pending(b)&&!normal(b)&&l.armed)rescue.remember(b,ids)
  if(l.waiting.length||l.queue)rescue.count(b,[{id:'舰长',p},...crewPoints])
  if(pending(b)&&!b.persons&&!l.waiting.length&&exits(b)){b.cleared=b.incident;s.revision++}
 }
 function locate(p){
  const b=bays.find(b=>room(p,b))
  if(!b)return {}
  return {b,l:locks(b).find(l=>Math.abs(p.x-l.x)<.85&&p.z*b.d<5.63)}
 }
 function assist(i,k,p=lastPosition){
  const b=bays[i]
  if(!b)return false
  census(b,p)
  if(k==='receiver'&&!b.short.receiver&&complement!=null){
   const occupied=new Set(bays.flatMap(q=>[...q.occupants,...q.short.waiting]))
   const reserved=bays.filter(q=>q.short.receiver).length
   if(complement-occupied.size<=reserved){
    b.short.report='无独立接收员 · 保持闭锁并请求外援'
    return false
   }
  }
  const near=q=>locate(q).l===b.short
  const ok=rescue.command(b,k,near(p)||crewPoints.some(q=>near(q.p)),normal(b))
  if(ok)census(b,p)
  return ok
 }
 const abnormal=()=>power.abnormal()||front.busy()||bays.some(b=>b.short.failed||b.short.armed||b.short.receiver||b.short.drill)||s.sealed||all.some(l=>l.failed)
 function fault(i,k,p=lastPosition){
  if(s.sealed||bays.some(b=>b.short.drill))return false
  const ok=front.control(i,k,[p,...crewPoints.map(a=>a.p)],all.some(l=>l.outer||l.inner||l.want))
  if(ok)for(const b of bays)census(b,p)
  return ok
 }
 function isolate(id,p=lastPosition){
  if(id==='axis'&&front.busy())return false
  const l=all.find(a=>!a.short&&a.id===id)
  if(id!=='axis'&&!l)return false
  if(locate(p).l||crewPoints.some(q=>locate(q.p).l)||all.some(q=>q.inner||q.outer||q.drill))return false
  if(l)l.failed=!l.failed
  else s.sealed=!s.sealed
  for(const q of all)q.want=''
  s.revision++;dc.s.revision++
  for(const b of bays)census(b,p)
  return true
 }
 function allowed(a,b){
  if(a.plane!=='axis'||b.plane!=='axis')return true
  if(!front.allowed(a,b))return false
  return bays.every(q=>locks(q).every(l=>{
   if(available(l))return true
   if(Math.abs(a.x-l.x)>.9||Math.abs(b.x-l.x)>.9)return true
   const t=l.short?2.5:S.outer
   return (a.z*q.d-t)*(b.z*q.d-t)>=0
  }))
 }
 function valid(x,z){
  if(Math.abs(z)<=S.axis)return false
  const b=bays[z<0?1:0],a=Math.abs(z)
  const reach=(x-b.x)*b.d
  if(reach>6.48||reach< -8.35||a>7.3)return false
  if(a>=5.63)return true
  const l=locks(b).find(q=>Math.abs(q.x-x)<=.47)
  if(!l||!available(l)||l.queue)return false
  return (clear(a,l.short?2.5:S.outer)||l.outer===1)&&(clear(a,l.short?4.9:S.inner)||l.inner===1)
 }
 // Presence requests a door. Pressure equality and the other seal, not a
 // timeline, release it. A person over the sill always keeps the leaf open.
 function request(p,dz){
  const {b,l}=locate(p)
  if(!l||!available(l)||!dz)return
  if(l.queue)return
  const a=p.z*b.d,into=dz*b.d>0,outer=l.short?2.5:S.outer,inner=l.short?4.9:S.inner
  if(a<outer-.42&&!into||a>inner+.42&&into){l.want='';return}
  l.want=a<=outer+.42?'outer':a>=inner-.42?'inner':into?'inner':'outer'
 }
 // NPCs share the actual moving leaves with the captain. One reservation per lock.
 function crewStep(id,p,to,seconds){
  if(p.plane!=='axis'||to.plane!=='axis'||Math.abs(p.x-to.x)>.05||Math.abs(p.z-to.z)<.001)return seconds
  const l=all.find(l=>Math.abs(l.x-p.x)<.05)
  if(!l)return seconds
  if(!available(l)||l.queue&&l.queue!==id||locate(lastPosition).l===l)return 0
  const b=bays[Number(l.id[0]==='A')],a=p.z*b.d,dir=Math.sign(to.z*b.d-a)
  if(!l.queue&&a>5.7&&dir>0)return seconds
  l.queue=id
  const outer=l.short?2.5:S.outer,inner=l.short?4.9:S.inner
  const k=dir>0?(a<outer+.43?'outer':'inner'):(a>inner-.43?'inner':'outer')
  const limit=k==='inner'?inner:outer
  l.want=(a-limit)*dir>.43?'':k
  if(!l.want){if(!l.short)l.queue='';return seconds}
  return l[k]===1?Math.min(seconds,Math.max(0,((limit-a)*dir+.5)/1.3)):Math.min(seconds,Math.max(0,((limit-a)*dir-.45)/1.3))
 }
 function hint(p){
  const {b,l}=locate(p)
  if(!b)return ''
  if(b.short.waiting.includes('舰长'))return b.short.id+' → X'+b.short.stop+' · 余氧 '+seconds(b)+' s'
  if(warning(b))return warning(b)+' · 余氧 '+seconds(b)+' s'
  return l?l.id+' · '+(l.failed?'故障 · 换另一口':l.p.toFixed(1)+' kPa · '+(l.inner?'内门':l.outer?'外门':'互锁均压')):''
 }
 function advance(dt,p,crew){
  if(!(dt>0&&Number.isFinite(dt)))return
  if(p)lastPosition=p
  const current=locate(p)
  front.advance(dt)
  if(crew?.location)complement=1+crew.list.filter(a=>!a.transport).length
  if(crew?.location)crewPoints=crew.list.filter(a=>cabinNodes.has(a.id)||cabinNodes.has(a.leg?.id)||a.id?.startsWith('ax')||a.leg?.id?.startsWith('ax'))
   .map(a=>({id:a.r.id,p:crew.location(a)}))
  for(const b of bays){
   power.advance(b,dt)
   b.drawer=move(b.drawer,Number(b.open),dt*.5)
   census(b,p)
   // Shared bottle measured in person-seconds. No free refill on a
   // door toggle, power cycle, panel change or crew change.
   if(pending(b))b.short.clock+=dt
   if(b.persons&&!normal(b)){
    const before=b.air
    b.air=Math.max(0,b.air-dt*b.persons)
    if(before&&!b.air)s.revision++
   }
   const cycles=b.short.cycles
   const drill=rescue.run(b,dt)
   if(drill)power.actuate(b,2*(b.short.cycles-cycles))
   for(const l of locks(b)){
    if(l.short&&drill)continue
    const a=l===current.l?p.z*b.d:Infinity
    if((a===Infinity&&!l.queue)||!available(l))l.want=''
    const outer=l.short?2.5:S.outer,inner=l.short?4.9:S.inner
    const side=l.short?front.outside[b.i]:front.zones[b.i]
    const keep=!clear(a,outer)?'outer':!clear(a,inner)?'inner':l.want
    const prev=!!(l.inner||l.outer)
    for(const k of ['outer','inner']){
     const straddle=!clear(a,k==='outer'?outer:inner)||crewPoints.some(q=>locate(q.p).l===l&&!clear(q.p.z*b.d,k==='outer'?outer:inner))
     const target=straddle&&l[k]===1||keep===k&&!l[k==='outer'?'inner':'outer']&&available(l)&&(l.short||Math.abs(l.p-ref)<.25)&&matched(l,k==='outer'?side:b.atmo)&&matched(b.atmo,side)&&(!l.short||l[k]>0||l.hold>=5)
     l[k]=move(l[k],Number(target),dt*1.8)
    }
    if(l.short&&(l.inner||l.outer))l.hold=0
    if(!l.inner&&!l.outer){
     if(prev){l.cycles++;if(l.short)power.actuate(b,1)}
     if(l.short)l.hold=prev||!matched(l,side)||!available(l)?0:Math.min(5,l.hold+dt)
     l.p=move(l.p,ref,dt*2)
    }
   }
  }
 }
 function recover(b){
  if(!power.supply(b)||!power.cold(b)||!power.data(b.i)||!b.loop||b.heat>.1||!b.online)return false
  b.trip=false
  return true
 }
 const demand=power.demand
 return {bays,s,power,front,fault,rescue,assist,available,crewStep,advance,demand,request,hint,valid,locate,allowed,isolate,abnormal,recover,exits,trapped,pending,seconds,unsafe,alarm,warning}
}
