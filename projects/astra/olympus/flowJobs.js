import {freshFlow,holdNames,check,wetKind,freightKind,branchJob,labSchedule,verifyLab,clamp} from './flowLedger.js'
import {ledger} from './recycling.js'
import {totals} from './delivery.js'
import {handling} from './flowSpec.js'
import {haul,length as keelLength} from './keel.js'
import {socket} from './receiving.js'

export const duration=j=>j.kind==='lab'?labSchedule(j).end:({grey:32,proof:12,service:18,can:67,residue:67})[j.kind]
export const names={proof:'分管试压',service:'下抽换装',lab:'M01 浓液',grey:'E02 废水',can:'洁净空罐',residue:'残料匣'}
export const greyCapacity=24
export const greyMeter=j=>{
 const t=j.t,sent=clamp(Math.round((t-4)*150),3000),incoming=clamp(Math.round((t-8)*150),3000)
 return {source:3000-sent,line:sent-incoming,pending:incoming,valve:!j.hold&&t>=2&&t<28,
  phase:t<2?'锁定回液与待验位':t<4?'双封检漏 · 核阀':t<24?'废水转送 · 禁止回注':t<28?'隔离置换':'称量 · 隔离封签'}
}
import {canBook} from './recovery.js'
export {canBook}
export function candidates(rows,f,kind){
 const signed=new Set(f.moves.filter(m=>m.kind===kind).map(m=>m.id))
 const {used}=canBook(rows,f)
 return rows.filter(r=>!signed.has(r.id)&&r.product===150&&r.lane===-1&&
  (kind==='can'?r.retired&&!used.has(r.id):true))
}
export function makeJob(s,kind,{kg=1,medium='concentrate',id}={}){
 const rows=s.r02||[],f=s.flow||freshFlow(rows.length)
 check(!f.job,'已有分流工单')
 let ticket
 if(wetKind(kind))ticket=branchJob(s,kind,kg,medium)
 else if(kind==='grey'){
  check(!f.gate,'需先复验旋转接口')
  const {grey,step}=ledger(totals(rows)[0],0,s.loops?.[0],f.grey)
  check(grey===3,'需在 E02 单步滴灌，保留 3 kg 回液')
  check(f.grey.length*3<greyCapacity,'废水待验位已满')
  ticket={kind,step}
 }else{
  check(freightKind(kind)&&!s.order,'请等待 W05 配送完毕')
  const list=candidates(rows,f,kind),row=id===undefined?list[0]:list.find(r=>r.id===id)
  check(row,kind==='can'?'需先清洗空罐并检漏':'无待送残料匣')
  ticket={kind,id:row.id}
 }
 return {...f,job:{...ticket,t:0,hold:''}}
}
export function restoreFlow(s,raw){
 const rows=s.r02||[],n=rows.length
 check(raw&&Number.isInteger(raw.since)&&raw.since>=0&&raw.since<=n)
 const {since,proofs,services,refill,lab,grey,moves,gate,job}=raw
 check((gate===''||Object.hasOwn(holdNames,gate))&&Array.isArray(moves)&&moves.length<=2*n)
 check(Array.isArray(grey)&&grey.length<=8)
 ledger(totals(rows)[0],0,s.loops?.[0],grey)
 const f={since,proofs,services,refill,lab,grey,moves:[],gate}
 let last=since
 for(const m of moves){
  const {kind,id,at}=m
  check(freightKind(kind)&&Number.isInteger(at)&&at>=last&&at<=n)
  const row=candidates(rows.slice(0,at),f,kind).find(r=>r.id===id)
  check(row&&(kind!=='can'||row.retired<=at))
  f.moves.push({kind,id,at})
  if(kind==='residue')row.residueAt=at
  last=at
 }
 if(job!==undefined){
  const {kind,t,hold}=job
  check(Object.hasOwn(names,kind)&&Number.isFinite(t)&&t>=0&&t<duration(job))
  check(hold===''||Object.hasOwn(holdNames,hold))
  const candidate=makeJob({...s,flow:{...f,gate:''}},kind,job).job
  for(const key of Object.keys(candidate))if(!['t','hold'].includes(key))check(job[key]===candidate[key])
  check(Object.keys(candidate).length===Object.keys(job).length)
  check(kind!=='grey'||!gate||!!hold)
  f.job={...candidate,t,hold}
 }
 verifyLab(s,f)
 return f
}
// Caller commits this mutation and the receipt in one journal snapshot.
export function finish(s,expected){
 const f=s.flow,j=f.job
 check(j&&j===expected&&!j.hold&&j.t>=duration(j))
 const {kind,first,kg,step,id}=j
 if(kind==='proof')f.proofs++
 if(kind==='service'){f.proofs=0;f.services++;f.refill=f.lab.length}
 if(kind==='lab')f.lab.push({first,kg})
 if(kind==='grey'){
  check(s.loops[0]===step&&!f.gate)
  f.grey.push(step);s.loops[0]++
 }
 if(freightKind(kind)){
  const r=candidates(s.r02,f,kind).find(r=>r.id===id)
  check(r)
  const at=s.r02.length
  if(kind==='residue')r.residueAt=at
  f.moves.push({kind,id,at})
 }
 delete f.job
}
export function freightPath(rows,j){
 if(j.kind==='can')return handling.can
 const r=rows.find(a=>a.id===j.id)
 const slot=rows.slice(0,rows.indexOf(r)).filter(a=>a.sector===r.sector).length
 const [x,y,z]=socket(r.sector,2,slot).toArray()
 const [, , ,roof,...rest]=handling.residue
 return [[x,y,z],[x,y+.045,z],[x,y+.045,111.53],[roof[0],y+.045,roof[2]],roof,...rest]
}
export function freightMeter(j,angle){
 const t=j.t,span=(start,end)=>clamp((t-start)/(end-start))
 const u=span(33,38),a=angle+.16*(t-33)
 const relative=a-Math.round(a/(Math.PI*2))*Math.PI*2
 // Run the existing K01 acceleration and brake law in reverse after axial lock.
 const car=haul(75-18*span(40,58))
 return {lift:span(2,14),radial:100-92.5*span(21,33),distance:keelLength-car.distance,velocity:car.velocity,
  angle:t<33?angle:(relative-.16*(t-33))*(1-u*u*(3-2*u)),outer:t>=16&&t<19,inner:t>=38&&t<40,
  locked:!!j.hold||t<2||t>=14&&t<16||t>=19&&t<21||t>=61,
  phase:t<2?'独占货轨 · 锁盘':t<14?'后抽提升 · 独立顶口':t<16?'封口 · 缓冲锁定':t<19?'外闸转交':t<21?'双闸核封':
   t<33?'沿辐条内收':t<38?'减速 · 轴端锁止':t<40?'轴端交盘':t<58?'K01 反向制动回运':t<61?'LC-01 入闸':t<64?'LC-01 核验批次':'洗消封存 · 待签收'}
}
