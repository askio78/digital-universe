import {rows} from '../reviews/zeus-050/interfaces.js'
import {manifest} from './crossLine.js'
import {ledger,at} from './forgeLedger.js'
import {steps} from './medicalLedger.js'
import {ratings} from './powerSpec.js'
import {shipTime} from './shipWatch.js'

// Pull only scalar observations. Never call a desk's bind, use, open or
// restore methods here: they can select a drill or acquire a live tool.
const missing='未接入'
const phase=q=>q?.phase??q?.step??(q?'占用':'空闲')
const f=(n,k=1)=>Number.isFinite(n)?n.toFixed(k):null
export function observe(d,now){
 const {grid:g,mission,crew,medical:m,ants,gaia,rail,boat,portOps,pressure,monitor,drive,waterRoute,repair,motor,lock}=d
 const s=mission?.live?.state,w=g?.s,p=d.position?.(),a=ants?.s,h=gaia?.s,b=boat?.desk?.s
 const signals={
  FRAME:()=>portOps.s.fit.rise+' m · C 弧底',
  TIME:()=>Number.isFinite(now)?shipTime(now):null,
  GRID:()=>g.bus()+' · '+w.draw.toFixed(3)+' MW / '+w.temperature.toFixed(1)+' K',
  DC:()=>[pressure.s.id,pressure.cores?.alarm()].filter(Boolean).join(' / ')|| (pressure.cores?.abnormal()?'计算舱封闭':pressure.busy()?'停梯':'气密正常'),
  NAV:()=>p.plane+' · X '+p.x.toFixed(1)+' / Z '+p.z.toFixed(1),
  EVA:()=>lock.s.mode+' · '+lock.s.pressure.toFixed(1)+' kPa',
  MED:()=>steps[m.q.phase]+' · '+(m.q.id||'AS')+' / '+m.q.kits+' 套',
  GAIA:()=>crew.list.length+' 人 · '+crew.list.filter((_,i)=>crew.onPost(i)).length+' 在岗',
  HAB:()=>h.stores.water.toFixed(2)+' kg 水 · '+h.stores.oxygen.toFixed(2)+' kg O₂',
  RING:()=>drive.map(v=>v?'转动':'停转').join(' / '),
  G01:()=>pressure.state('G01').p.toFixed(1)+' kPa',
  M01:()=>pressure.state('M01').p.toFixed(1)+' kPa · 舱压',
  FORGE:()=>s.forge?at(s.forge)[1]+(s.forge.hold?' · 保位':''):'02 · 未开单',
  M02:()=>repair.active?'检修臂作业':'检修臂待命',
  R02:()=>rail.patrols.map(q=>'S0'+q.id+(q.done?' 已扫':' 巡查')).join(' / '),
  W05:()=>waterRoute.active?'调运中':'空闲',
  W06:()=>mission.live.returning?'回运中':'待命',
  STOCK:()=>mission.live.rows().length+' 行 · 实采原批',
  B1:()=>{const t=manifest(s);return t.accepted+' kg 已收 · '+t.transit+' kg 在途'},
  ORE:()=>s.ore?.metal?.id|| (s.ore?'单批处理中':'未入料'),
  FLOW:()=>phase(s.flow?.job),
  'P-01':()=>phase(s.pilot?.job),
  HAD:()=>phase(s.bLine?.had?.job),
  PORT:()=>portOps.active()?'机构动作中':'机构静止',
  BERTH:()=>portOps.central.s.phase+' · 仅试泊',
  HGR:()=>b.workshops.map(v=>v.task<0?'空闲':'机务中').join(' / '),
  FLIGHT:()=>boat.s.power+' · '+b.home.id,
  BOT:()=>a.units.filter(u=>u.active).length+' 台 · '+ants.status(),
  CARGO:()=>monitor.duty()?.stage||'待命',
  DRIVE:()=>motor.s.phase+' · '+motor.s.output.toFixed(0)+'%',
  UI:()=>d.panel?.(),
  LOOK:()=>d.lighting?.()
 }
 return rows.map(([id,file,name,rule,owner,stop])=>{
  let value=null
  try{value=signals[id]?.()}catch{/* A disconnected instrument is unavailable. */}
  const ok=typeof value==='string'&&!!value&&!/undefined|NaN|Infinity|null/.test(value)
  return {id,file,name,rule,owner,stop,value:ok?value:missing,time:ok?now:null}
 })
}
export function fresh(data,id,t){
 const v=data?.find(x=>x.id===id)?.time
 return Number.isFinite(v)&&t>=v&&t-v<3
}
// Identity and occupancy, without changing inventory or read-back certificates.
export function evidence(d){
 const s=d.mission.live.state,q=d.medical.q,w=d.grid.s,b=manifest(s),m=ledger(s),j=s.forge
 return {people:d.crew.list.map(a=>a.r.id+' '+a.id+(a.leg?'→'+a.leg.id:'')).join(' · '),
  kg:b.accepted,transit:b.transit,free:b.free,lot:s.ore?.metal?.id||'无',draw:m.draw,
  balance:m.balance,stage:j?.step??-1,plate:at(j)[1],hold:j?.hold||'',kits:q.kits,patient:q.id||'无',
  bed:q.bed,owner:q.owner,medical:steps[q.phase],cert:d.medical.board.s.cert,
  reserve:f(d.grid.main()*ratings.mainMW-w.demand,3),temperature:f(w.temperature),
  local:d.pressure.s.id||'无',serial:d.ants.s.serial,ant:d.ants.s.job?.core||'无'}
}
