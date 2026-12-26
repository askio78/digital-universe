// One controller supplies the cabin, inspection cameras and the R02 material overlay.
// Travel times are active ship seconds. There is no UI accelerator or real-time catch-up.
import {assay,atBay,filterReceipt,holds,insert,issue,kinds,rowAt,weigh} from './oreLedger.js'
import {check,clamp} from './flowLedger.js'
import {segments,handoff} from './hangarCargo.js'
import {finish} from './cargoCell.js'
import {refining} from './refining.js'
import {dispatch} from './dispatch.js'
import {haul} from './keel.js'
import {freightMeter} from './flowJobs.js'
import {speed} from './rotation.js'
import {stocked,transferPlan,shelves} from './warehouse.js'
import {transfer} from './oreSpec.js'
import {slots} from './isolation.js'

export const labels={accept:'接箱入库',metal:'精矿复秤',tail:'矿尾封存',filter:'滤芯拆解'}
export const sourceId=(o,k)=>k==='filter'?'W06-E02-1':o.box.id
export const inlet=o=>segments(atBay(o.box.home)).extra+24.35
export const qcStart=o=>inlet(o)+3+finish
export const duration=(o,k)=>k==='filter'?72:k==='accept'?qcStart(o)+stocked:78
export const transit=k=>k==='metal'||k==='tail'
export const next=o=>!o?.stock?'accept':!o.metal?'metal':!o.tail?'tail':''
export const pathAngle=(a,sector)=>a+(sector-1)*Math.PI/4
export const wrapped=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const phaseError=(angle,sector)=>wrapped(pathAngle(angle,sector)-.4)
export function inspectBox({seal,liner=true,known=true,leak=false},used=0){
 if(!liner||leak)return '上游保位'
 if(!seal||!known)return used>=slots.length?'三座满 · 上游保位':'C · 隔离'
 return 'B'
}
export function canStart(s,k){
 const o=s.ore
 check(kinds.includes(k)&&!o?.job&&!s.order&&!['can','residue'].includes(s.flow?.job?.kind),'单批或共用轨道已占用')
 if(k==='filter'){
  check(!o?.filter&&s.recovered?.[1]>=1,'需先由 W06 签收 E02 的首枚废滤芯')
  check(!o?.box||o.stock,'请先完成来料入库')
 }else{
  check(o?.box&&next(o)===k,'按原单顺序签收 · 不可重复领用')
  assay(o.box)
  if(transit(k)){
   const r=rowAt(s)
   check(o.slot.sector===4,'非 S04 区只入库 · 等待该区升降口复核')
   check(k==='metal'?!r.issued:!r.residueAt,'原位已释放')
  }
 }
}
export function begin(s,k){
 canStart(s,k)
 const o=s.ore??={}
 return o.job={kind:k,id:sourceId(o,k),t:0,mj:0,hold:''}
}
export function validateJob(s,j){
 check(j&&Object.keys(j).length===5&&j.id===sourceId(s.ore,j.kind))
 canStart({...s,ore:{...s.ore,job:null}},j.kind)
 check(Number.isFinite(j.t)&&j.t>=0&&j.t<duration(s.ore,j.kind)&&Number.isFinite(j.mj)&&j.mj>=0&&j.mj<=500)
 check(j.hold===''||Object.hasOwn(holds,j.hold))
}
// Simulated duty curves in MW. Use the shared cargo feeder. No reserved PM-X power.
export function demand(o){
 const j=o?.job
 if(!j||j.hold)return 0
 if(j.kind==='filter')return j.t<50?.122:.256
 if(j.kind!=='accept')return j.t<14?.242:j.t<58?.356:.149
 const t=j.t-qcStart(o)
 return t<0?.315:t<16?.21:t<24?.82:t<55?.43:t<79?.475:.38
}
export function pose(o,a=0){
 const j=o?.job
 if(!j)return {phase:o?.tail?'矿料闭环完成':o?.metal?'复秤封存 · 等待尾料':o?.stock?'双位签收 · 待领用':o?.box?'EX-01 封箱待卸':'等待单箱',grip:true,inner:false,outer:false}
 const {kind:k,t}=j,u=(l,r)=>clamp((t-l)/(r-l))
 let phase,inner=false,outer=false,grip=true,data={}
 if(k==='accept'){
  const d=inlet(o),v=t-d-3,q=t-qcStart(o)
  const h=handoff(atBay(o.box.home),Math.min(d,t))
  const motor=refining(q,1,o.box),car=haul(q)
  const lift=transferPlan(q,1,[{x:-1.26,y:-.36},{x:1.26,y:1.08}])
  phase=t<d?h.stage:t<d+3?'转接匣独立锁封 · 绕开冰料管':v<finish?(v<8?'C01 · 先落座再松爪':'W01 · 封箱交接'):q<14?'Q01 · 称重与检疫':q<24?motor.phase:q<55?'W02 · '+dispatch(q,1).phase:q<79?car.phase:q<84?'关内闸 · 预约 S0'+o.slot.sector:q<89?'同相捕获 · 锁定辐条':q<102?'同步外送':q<106?'外闸交盘':lift.phase
  inner=q>=79&&q<82.7;outer=q>=102&&q<106
  grip=q<14||q>=55
  data={h,v,q,car,motor,angle:pathAngle(a,o.slot.sector),locked:lift.locked}
 }else if(transit(k)){
  const m=freightMeter(j,pathAngle(a,o.slot.sector))
  phase=t<61?m.phase:t<64?'落座核号 · 上游锁盘':t<67.5?'下接双闸检漏':t<70?'下送独立内衬匣':t<75?'左腔复秤 · 清点':'移入专柜 · 封存回执'
  inner=m.inner;outer=m.outer;grip=m.locked
  const {first,second,y}=transfer(t)
  data={...m,y,store:u(73,76),lid:first,gate:second}
 }else{
  phase=t<6?'W06 · E02 原柜锁单':t<46?'污染专匣 · 独立封闭回运':t<51?'专口检漏':t<57?'右腔双闸转接':t<64?'锁壳 · 隔离抽芯':t<69?'滤壳待验 · 芯体封存':'截留物独立留样 · 签收'
  data={drop:u(50,57),split:u(57,64),store:u(64,69),lid:u(49,50)-u(51,52),gate:u(53,54)-u(57,58)}
 }
 if(j.hold){grip=true;inner=outer=false;data.sleeve=true}
 return {...data,phase:j.hold?holds[j.hold]+' · 夹具锁止':phase,inner,outer,grip}
}
export function settle(s,j,reading){
 const o=s.ore
 check(o.job===j&&j.id===sourceId(o,j.kind)&&!j.hold&&j.t>=duration(o,j.kind),'尚未到位')
 if(j.kind==='accept'){
  const scale=weigh(o.box,reading)
  const targets=shelves(s.r02||[],o.slot.sector,1).targets
  check(transferPlan(stocked,1,targets).locked===1,'双位未落锁')
  insert(s,scale)
 }else if(j.kind==='filter'){
  check(!o.filter&&s.recovered?.[1]>=1,'污染匣来源不符')
  o.filter=filterReceipt()
 }else{
  check(reading===(j.kind==='metal'?o.scale.product:o.scale.tail),'复秤不符')
  issue(s,j.kind)
 }
 delete o.job
}
// Approach the chosen spoke. Only a sealed inner transfer may wait at the bearing.
// A lost phase during emergency stop is reacquired on that same spoke at restart.
export function step(s,dt,a,reading){
 const o=s.ore,j=o.job
 if(j.hold||!(dt>0))return false
 const end=duration(o,j.kind)
 let t=Math.min(end,j.t+dt)
 if(j.kind==='accept'){
  const engage=qcStart(o)+84
  if(j.t<=engage&&t>=engage&&Math.abs(phaseError(a,o.slot.sector))>speed*dt+.00001)t=engage
 }
 j.mj+=demand(o)*dt
 if(t===end){
  const prev=j.t;j.t=t
  try{settle(s,j,reading);return true}
  catch(e){j.t=prev;j.hold='weigh';throw e}
 }
 j.t=t;return false
}
