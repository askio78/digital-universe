// HAD-01 owns only sealed M02 concentrate that B1 has already signed.
// Loads stay dense in receipt order. Physical seat numbers survive holes.
// A signed parcel lives at ONE seat, in the shuttle, or on ONE staging pad.
export const releaseAt=5,clearAt=12,completeAt=54
export const lanes=['I','Q']
export const laneTitle={I:'工业浓液',Q:'异常隔离'}
export const capacity=6 // two sockets per cassette, three cassettes per live stream
export const serial=id=>'B1-'+String(id).padStart(3,'0')
const validKg=n=>Number.isInteger(n)&&n>=1&&n<=4
const m2=n=>Number.isSafeInteger(n)&&n>=0&&n<4
export const lifted=j=>!!j&&j.t>=releaseAt
export const dockBusy=line=>!!line?.had?.job&&line.had.job.t<clearAt
export const posted=line=>line?.had?.seats??(line?.loads||[]).map((_,seat)=>({seat,id:seat+1}))
export function loadAt(line,seat){
 const i=posted(line).findIndex(b=>b.seat===seat)
 return i<0?0:line.loads[i]
}
export function occupied(line){
 if(!line?.had)return line?.loads||[]
 const bins=[]
 posted(line).forEach(({seat},i)=>{bins[seat]=line.loads[i]})
 return Array.from(bins,n=>n||0)
}
export function freeSeat(line){
 return [0,1,2,3].find(i=>!loadAt(line,i))??-1
}
export function tally(line){
 const had=line?.had,job=had?.job,store=had?.store||[]
 const moving=lifted(job)?job.kg:0
 const held=store.reduce((v,x)=>v+x.kg,0)
 const count=lane=>store.filter(b=>b.lane===lane).length
 return {moving,held,job,store,industrial:count('I'),quarantine:count('Q'),
  count:store.length+Number(lifted(job))+(line?.loads?.length||0)}
}
export function receipt(line){
 if(!line.had)return undefined
 return {...line.had,seats:[...posted(line),{seat:freeSeat(line),id:tally(line).count+1}]}
}
export function startBlock(line,seat,lane){
 if(line?.had?.job)return '密封箱轨已占用'
 if(line?.trip)return '等待 B1 原吊具归位'
 if(!lanes.includes(lane))return '仅接收工业浓液或待隔离箱'
 if(!m2(seat)||!loadAt(line,seat))return '请先由 B1 向原座送箱'
 if(line?.had?.store.filter(b=>b.lane===lane).length>=capacity)return laneTitle[lane]+'暂存已满 · 保持原座'
 return ''
}
export function beginIntake(line,seat,lane){
 const fail=startBlock(line,seat,lane)
 if(fail)throw Error(fail)
 const seats=posted(line),kg=loadAt(line,seat),id=seats.find(q=>q.seat===seat).id
 const store=line.had?.store||[],index=store.filter(q=>q.lane===lane).length
 return {...line,had:{seats,store,job:{seat,id,kg,lane,index,t:0,hold:''}}}
}
export function latch(line,hold){
 const had=line?.had
 if(!had?.job||had.job.hold===hold)return line
 if(!['','operator','power','seal','access','load','restart'].includes(hold))throw Error('异常闭锁')
 return {...line,had:{...had,job:{...had.job,hold}}}
}
export function forward(line,time){
 const h=line?.had,j=h?.job
 if(!j||j.hold||!Number.isFinite(time)||time<=j.t)return line
 const next={...line,had:{...h,job:{...j,t:time}}}
 if(!lifted(j)&&time>=releaseAt){
  const i=h.seats.findIndex(b=>b.id===j.id&&b.seat===j.seat)
  if(i<0||j.kg!==line.loads[i]||line.trip)throw Error('侧取检查未通过 · 原座保留')
  next.loads=line.loads.filter((_,k)=>i!==k)
  next.had.seats=h.seats.filter((_,k)=>i!==k)
 }
 if(time>=completeAt){
  const {id,kg,lane,index}=j
  if(h.store.some(b=>b.id===id||b.lane===lane&&b.index===index))throw Error('禁止重复入位')
  next.had.store=[...h.store,{id,kg,lane,index}]
  delete next.had.job
 }
 return next
}
// Do not trust a new schema merely because the total mass still adds up.
export function restoreIntake(line,had){
 function check(ok){if(!ok)throw Error('HAD-01 箱号、座位或转交状态无效')}
 const ids=new Set(),taken=new Set(),count={I:0,Q:0}
 const add=id=>{check(Number.isSafeInteger(id)&&id>0&&!ids.has(id));ids.add(id)}
 check(had&&Array.isArray(had.seats)&&had.seats.length===line.loads.length&&Array.isArray(had.store)&&had.store.length<=capacity*2)
 const seats=had.seats.map(({seat,id},i)=>{
  check(m2(seat)&&!taken.has(seat)&&(!i||id>had.seats[i-1].id))
  taken.add(seat);add(id)
  return {seat,id}
 })
 const parcel=({id,kg,lane,index})=>{
  check(validKg(kg)&&lanes.includes(lane)&&index===count[lane]&&index<capacity)
  count[lane]++
  return {id,kg,lane,index}
 }
 const store=had.store.map(row=>{add(row.id);return parcel(row)})
 const h={seats,store}
 if(had.job!==undefined){
  const {seat,t,hold}=had.job,unit=parcel(had.job)
  check(m2(seat)&&Number.isFinite(t)&&t>=0&&t<completeAt&&
   ['','operator','power','seal','access','load','restart'].includes(hold))
  if(t<clearAt)check(!line.trip)
  if(t>=releaseAt){
   add(unit.id)
   // Before the outer gate shuts B1 cannot have refilled this seat.
   const reuse=seats.find(r=>r.seat===seat)
   if(reuse)check(t>=clearAt&&reuse.id>unit.id)
  }
  else check(seats.some((r,i)=>r.seat===seat&&r.id===unit.id&&line.loads[i]===unit.kg))
  h.job={seat,...unit,t,hold}
 }
 check(ids.size>0&&ids.size===Math.max(...ids))
 if(line.trip?.t>=40)check(seats.at(-1)?.id===ids.size)
 return h
}
