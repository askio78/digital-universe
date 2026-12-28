import {forePressure,cleanAir,matched} from './forePressure.js'
import {decks,gates,study as S} from '../reviews/zeus-050/design.js'
export {decks,gates}
export const stations=['zeusCore','athenaCore']
export const cuts=d=>gates(decks[d<0?1:0])
const move=(a,b,t)=>a+Math.sign(b-a)*Math.min(Math.abs(a-b),t)
const room=(p,b)=>p?.plane==='axis'&&Math.abs(p.x-b.x)<7&&p.z*b.d>1.2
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
 const bays=decks.map((b,i)=>({...b,i,feed:i?'athena':'zeus',online:true,trip:false,cold:true,
  atmo:cleanAir(),boost:0,cell:b.battery*.8,heat:0,temp:298,mode:'运行',air:1800,persons:0,occupants:[],incident:0,cleared:0,drawer:0,open:false,
  locks:gates(b).map((x,n)=>({x,id:b.id+(n+1),...cleanAir(),outer:0,inner:0,want:'',failed:false,cycles:0}))}))
 const all=bays.flatMap(b=>b.locks)
 const s={sealed:false,revision:0}
 const changed=()=>{s.revision++;dc.s.revision++}
 const front=forePressure(dc,changed)
 const available=l=>!s.sealed&&!l.failed&&!front.blocked(front.zones[l.id[0]==='Z'?0:1])
 const exits=b=>b.locks.filter(available).length
 const trapped=b=>!!b.persons&&!exits(b)
 const pending=b=>b.incident!==b.cleared
 const seconds=b=>Math.floor(b.air/Math.max(1,b.persons))
 const unsafe=()=>bays.some(b=>pending(b)||b.persons&&(!b.air||!exits(b)))
 function warning(b){
  if(!b.persons&&!pending(b))return ''
  const cause=!b.air?'余氧耗尽 · 外援紧急接应':trapped(b)?
   (s.sealed?'主轴封闭':'双口中断')+' · 就地待援':pending(b)?'通路恢复 · 待撤出清点':''
  return cause?b.id+' 舱 '+b.persons+' 人 · '+cause:''
 }
 const alarm=()=>bays.map(warning).filter(Boolean).join(' / ')
 // A door can be restored before anyone is out. Only a measured return
 // past the outer vestibule on a usable route closes that incident.
 let crewPoints=[],lastPosition
 const cabinNodes=new Set([...stations,...all.map(l=>l.id+'door')])
 function census(b,p){
  p??=lastPosition
  const ids=room(p,b)?['舰长']:[]
  for(const q of crewPoints)if(room(q.p,b))ids.push(q.id)
  if(ids.length!==b.persons||ids.some((id,i)=>id!==b.occupants[i]))s.revision++
  b.occupants=ids;b.persons=ids.length
  if(trapped(b)&&!pending(b)){b.incident++;s.revision++}
  if(pending(b)&&!b.persons&&exits(b)){b.cleared=b.incident;s.revision++}
 }
 function locate(p){
  const b=bays.find(b=>room(p,b))
  if(!b)return {}
  return {b,l:b.locks.find(l=>Math.abs(p.x-l.x)<.85&&p.z*b.d<5.48)}
 }
 const abnormal=()=>front.busy()||s.sealed||all.some(l=>l.failed)
 function fault(i,k,p=lastPosition){
  if(s.sealed)return false
  const ok=front.control(i,k,[p,...crewPoints.map(a=>a.p)],all.some(l=>l.outer||l.inner||l.want))
  if(ok)for(const b of bays)census(b,p)
  return ok
 }
 function isolate(id,p=lastPosition){
  if(id==='axis'&&front.busy())return false
  const l=all.find(a=>a.id===id)
  if(id!=='axis'&&!l)return false
  if(locate(p).l||crewPoints.some(q=>locate(q.p).l)||all.some(q=>q.inner||q.outer))return false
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
  return bays.every(q=>q.locks.every(l=>{
   if(available(l))return true
   if(Math.abs(a.x-l.x)>.9||Math.abs(b.x-l.x)>.9)return true
   return (a.z*q.d-S.outer)*(b.z*q.d-S.outer)>=0
  }))
 }
 function valid(x,z){
  if(Math.abs(z)<=S.axis)return false
  const b=bays[z<0?1:0],a=Math.abs(z)
  if(Math.abs(x-b.x)>6.48||a>7.3)return false
  if(a>=5.63)return true
  const l=b.locks.find(q=>Math.abs(q.x-x)<=.47)
  if(!l||!available(l))return false
  return (clear(a,S.outer)||l.outer===1)&&(clear(a,S.inner)||l.inner===1)
 }
 // Presence requests a door. Pressure equality and the other seal, not a
 // timeline, release it. A person over the sill always keeps the leaf open.
 function request(p,dz){
  const {b,l}=locate(p)
  if(!l||!available(l)||!dz)return
  const a=p.z*b.d,into=dz*b.d>0
  if(a<S.outer-.42&&!into||a>S.inner+.42&&into){l.want='';return}
  l.want=a<S.outer+.42?'outer':a>S.inner-.42?'inner':into?'inner':'outer'
 }
 function hint(p){
  const {b,l}=locate(p)
  if(!b)return ''
  if(warning(b))return warning(b)+' · 余氧 '+seconds(b)+' s'
  return l?l.id+' · '+(l.failed?'故障 · 换另一口':l.p.toFixed(1)+' kPa · '+(l.inner?'内门':l.outer?'外门':'互锁均压')):''
 }
 function advance(dt,p,crew){
  if(!(dt>0&&Number.isFinite(dt)))return
  if(p)lastPosition=p
  const current=locate(p)
  front.advance(dt);dc.s.foreVoid=front.empty()
  if(crew?.location)crewPoints=crew.list.filter(a=>cabinNodes.has(a.id)||cabinNodes.has(a.leg?.id)||a.id?.startsWith('ax')||a.leg?.id?.startsWith('ax'))
   .map(a=>({id:a.r.id,p:crew.location(a)}))
  for(const b of bays){
   const powered=grid.main()>0&&grid.powered(b.feed)
   const cooling=!!(grid.pumps()&&grid.powered('pump')&&b.cold||powered&&b.boost>0)
   const running=b.online&&!b.trip&&powered&&cooling
   if(!powered||!cooling)b.trip=true
   b.mode=!b.online?'停用':running?'运行':powered||b.cell>0?'保安':'断电'
   const hold=b.mode==='保安'
   if(hold&&!powered)b.cell=Math.max(0,b.cell-b.hold*dt/3600)
   if(powered&&b.cell<b.battery*.8)b.cell=Math.min(b.battery*.8,b.cell+dt*.9/3600)
   const loss=running?b.kw:hold?b.hold:0
   b.heat=Math.min(b.buffer,Math.max(0,b.heat+(loss-(cooling?b.cool:0))*dt/1000))
   b.temp=298+24*b.heat/b.buffer
   if(b.online&&(b.heat>=b.buffer-1e-9||b.temp>=322||!powered&&b.cell<1e-8))b.mode='断电'
   b.boost=Math.max(0,b.boost-dt)
   b.drawer=move(b.drawer,Number(b.open),dt*.5)
   census(b,p)
   // Shared bottle measured in person-seconds. No free refill on a
   // door toggle, power cycle, panel change or crew change.
   if(trapped(b)){
    const before=b.air
    b.air=Math.max(0,b.air-dt*b.persons)
    if(before&&!b.air)s.revision++
   }
   for(const l of b.locks){
    const a=l===current.l?p.z*b.d:Infinity
    if(a===Infinity||!available(l))l.want=''
    const keep=!clear(a,S.outer)?'outer':!clear(a,S.inner)?'inner':l.want
    const prev=!!(l.inner||l.outer)
    for(const k of ['outer','inner']){
     const target=keep===k&&!l[k==='outer'?'inner':'outer']&&available(l)&&Math.abs(l.p-ref)<.25&&matched(l,k==='outer'?front.zones[b.i]:b.atmo)&&matched(b.atmo,front.zones[b.i])
     l[k]=move(l[k],Number(target),dt*1.8)
    }
    if(!l.inner&&!l.outer){
     if(prev)l.cycles++
     l.p=move(l.p,ref,dt*2)
    }
   }
  }
 }
 function recover(b){
  if(!grid.main()||!grid.powered(b.feed)||!grid.pumps()||!grid.powered('pump')||!b.cold||b.heat>.1||!b.online)return false
  b.trip=false
  return true
 }
 function demand(){
  return Object.fromEntries(bays.map(b=>[b.feed,(b.online?(b.trip?b.hold:b.kw):0)+Number(b.cell<b.battery*.8)+2*Number(b.boost>0)]))
 }
 return {bays,s,front,fault,advance,demand,request,hint,valid,locate,allowed,isolate,abnormal,recover,exits,trapped,pending,seconds,unsafe,alarm,warning}
}
