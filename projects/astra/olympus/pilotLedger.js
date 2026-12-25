// P-01, fixed M02 → LC-01. Whole kg are issued by W06. In a sealed
// circuit every gram is in exactly one bin. Coordinates are not bore sizes.
import {posted,tally} from './hadesLedger.js'
import {pipeNetwork} from './poseidon.js'
export const fixed=pipeNetwork().find(p=>p.mode==='pilot')
export const spec=Object.freeze({
 density:1120,fill:1500,rate:50,tail:500,sample:50,tank:8000,
 rinse:2000,supply:32000,proof:1900,lossLimit:10,proofSeconds:12,
 friction:.032,localK:14,back:125,limit:1580
})
const area=spec.fill/1000/spec.density/fixed.length
export const bore=Math.sqrt(4*area/Math.PI)
export const pressureFor=rate=>{
 const v=rate/1000/spec.density/area
 return spec.back+(spec.friction*fixed.length/bore+spec.localK)*spec.density*v*v/2000
}
export const reasons={
 restart:'读档保位',operator:'人工停泵',power:'供电中断',heat:'热控不足',access:'舱区隔离',
 block:'压差超限',leak:'护套检漏报警',full:'收端高液位',valve:'阀位不符',conflict:'库存冲突'
}
export const emptyPilot=()=>({history:[],boxed:0,proofs:0,checks:0})
export const serial=first=>'P-'+String(first).padStart(4,'0')
export const kg=g=>+(g/1000).toFixed(3)
const clamp=(n,max=1)=>Math.max(0,Math.min(max,n))
const mass=r=>r.kg*1000-r.sample-spec.tail
const cargo=j=>j?.kind==='send'
export function timing(j){
 const stop=4+(j.kg*1000-j.sample)/spec.rate
 const shut=stop+(spec.fill-spec.tail)/spec.rate
 return {stop,shut,drain:shut+3,wash:shut+8,meter:shut+16,end:shut+19}
}
export const duration=j=>cargo(j)?timing(j).end:({proof:spec.proofSeconds,store:8,service:18})[j?.kind]||0
// The travelling interface fills the bore first, then a closed displacement
// charge sweeps up to the drain trap. The trapped heel never enters LC-01.
export function bins(j){
 if(!cargo(j))return {source:0,line:0,pending:0,tail:0,sample:0}
 const {t}=j,{stop,drain}=timing(j)
 const sample=t>=2?j.sample:0
 const sent=clamp(Math.round((t-4)*spec.rate),j.kg*1000-j.sample)
 const pending=clamp(sent-spec.fill+Math.round(Math.max(0,t-stop)*spec.rate),mass(j))
 const tail=clamp(Math.round((t-drain)*100),spec.tail)
 return {source:j.kg*1000-sample-sent,line:sent-pending-tail,pending,tail,sample}
}
export function book(p=emptyPilot()){
 const {history,boxed,job}=p,b=bins(job)
 let received=0,stored=0,samples=0,issued=cargo(job)?job.kg:0
 history.forEach((r,i)=>{
  issued+=r.kg
  if(i<boxed)stored+=mass(r)
  else received+=mass(r)
  samples+=r.sample
 })
 const reserved=cargo(job)?mass(job):0
 const rinseNow=cargo(job)?clamp(Math.round((job.t-timing(job).wash)*spec.rinse/8),spec.rinse):0
 const rinseReturn=history.length*spec.rinse+rinseNow
 return {issued,received,stored,samples,tails:history.length*spec.tail,reserved,
  free:spec.tank-received-reserved,rinseReturn,rinseLeft:spec.supply-rinseReturn,...b}
}
// IDs are first kg indices, globally interleaved with B1, including parcels
// in transit, in side pickup or already on a staging pad. A parcel may never
// be split around a pipe ticket, even if the imported total still balances.
function boxes(line){
 const {store,moving,job}=tally(line)
 const a=posted(line).map(({id},i)=>({id,kg:line.loads[i]})).concat(store)
 if(moving)a.push(job)
 a.sort((x,y)=>x.id-y.id)
 if(line?.trip?.t<40)a.push(line.trip)
 return a
}
export function restorePilot(s,p){
 function check(ok){if(!ok)throw Error('固定段批次、留容或封存记录无效')}
 const natural=x=>Number.isSafeInteger(x)&&x>=0
 const {history,boxed,proofs,checks,job}=p
 check(Array.isArray(history)&&history.length<=spec.supply/spec.rinse)
 check(natural(boxed)&&boxed<=history.length&&natural(proofs)&&natural(checks))
 const q={history:[],boxed,proofs,checks},parcels=boxes(s.bLine)
 let first=1,volume=0
 function ticket(r,i){
  check(proofs>0&&Number.isSafeInteger(r.first)&&Number.isSafeInteger(r.kg)&&
   r.kg>=1&&r.kg<=4&&[0,spec.sample].includes(r.sample))
  while(first<r.first&&parcels.length)first+=parcels.shift().kg
  check(first===r.first)
  first+=r.kg
  if(i>=boxed)volume+=mass(r)
  check(volume<=spec.tank)
  return {first:r.first,kg:r.kg,sample:r.sample}
 }
 for(const r of history)q.history.push(ticket(r,q.history.length))
 if(job!==undefined){
  const {kind,t,hold}=job
  check(['send','proof','service','store'].includes(kind)&&
    (hold===''||Object.hasOwn(reasons,hold))&&Number.isFinite(t)&&t>=0)
  check(kind!=='store'||volume>0)
  check(kind!=='service'||volume===0)
  check(kind==='send'||!['first','kg','sample'].some(k=>k in job))
  q.job={kind,t,hold,...(cargo(job)?ticket(job,history.length):{})}
  check(t<duration(q.job))
 }
 check((history.length+Number(cargo(job)))*spec.rinse<=spec.supply)
 check(first-1+parcels.reduce((n,r)=>n+r.kg,0)<=(s.recovered?.[4]||0))
 return q
}
export function startPilot(s,kind,{kg=4,sample=false,medium='concentrate'}={}){
 const p=s.pilot||emptyPilot(),b=book(p)
 if(['lab','proof','service'].includes(s.flow?.job?.kind))throw Error('M01 已锁定共用下游')
 if(p.job)throw Error('已有工单 · 不可改派')
 if(!['send','proof','store','service'].includes(kind))throw Error('未知操作')
 const job={kind,t:0,hold:''}
 if(kind==='send'){
  if(!p.proofs)throw Error('需先检漏试压')
  if(medium!=='concentrate'||typeof sample!=='boolean')throw Error('只接收已核验的可泵送浓液')
  const first=1+b.issued+boxes(s.bLine).reduce((sum,r)=>sum+r.kg,0)
  if(!Number.isInteger(kg)||kg<1||kg>4||first+kg-1>(s.recovered?.[4]||0))throw Error('请核对 M02 可用浓液和批量')
  Object.assign(job,{first,kg,sample:sample?spec.sample:0})
  if(b.free<mass(job))throw Error('收端余量不足 · 先封存接收盒')
  if(b.rinseLeft<spec.rinse)throw Error('独立冲洗剂不足 · 更换整套耗材后再送')
 }
 if(kind==='service'&&b.received)throw Error('先封存接收液再下抽')
 if(kind==='store'&&!b.received)throw Error('接收盒为空')
 return restorePilot(s,{...p,job})
}
// Atomic receipt. A stale completion cannot be applied to the next job.
export function progress(p,expected,t){
 const j=p.job
 if(!j||j!==expected||j.hold||!Number.isFinite(t)||t<=j.t)return p
 if(t<duration(j))return {...p,job:{...j,t}}
 const {job,...q}=p
 if(cargo(job)){
  const {first,kg,sample}=job
  q.history=[...q.history,{first,kg,sample}]
 }else if(job.kind==='store')q.boxed=q.history.length
 else if(job.kind==='proof')q.proofs++
 else q.checks++
 return q
}
