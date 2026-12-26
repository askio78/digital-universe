import {accounts} from './recycling.js'
import {sources,totals,dispatchPose,destinations} from './delivery.js'
import {ease} from './terrain.js'

// Three pairs of signed counters, in E02/M01/M02 order. Filter count is
// hardware, not an additional mass of water. One insert per completed batch.
export const dropX=[2.38,-3.46,-3.04]
export function checkRecovery(books,counts){
 if(!Array.isArray(counts)||counts.length!==6)throw Error('回收记录无效')
 for(let k=0;k<6;k++){
  const b=books[k>>1],max=k%2?(k===1?b.residue:Math.floor(b.step/2)):b.residue
  if(!Number.isSafeInteger(counts[k])||counts[k]<0||counts[k]>max)throw Error('回收数量超出产出')
 }
}
export function recoveryBook(rows,s){
 const books=accounts(totals(rows),s.loops,s.flow?.grey),counts=s.recovered??[0,0,0,0,0,0]
 checkRecovery(books,counts)
 const pending=books.map((b,i)=>[b.residue-counts[2*i],(i?Math.floor(b.step/2):b.residue)-counts[2*i+1]])
 const empty=sources(rows).filter(a=>a.kg===0)
 const tanks=rows.filter(r=>r.retired).length
 let spare=0,reused=0
 const received=Array(rows.length+1).fill(0)
 for(const r of rows)if(r.retired){
  received[r.retired]++
 }
 for(let n=1;n<=rows.length;n++){
  if(spare&&rows[n-1].lane!==1){spare--;reused++}
  spare+=received[n]
 }
 if(s.flow){const b=canBook(rows,s.flow);spare=b.ready.length;reused=b.used.size}
 return {counts,pending,empty,tanks,reused,spare,liquid:counts[0]+counts[2]+counts[4],filters:counts[1]+counts[3]+counts[5]}
}
export function queueFor(rows,s,area,kind='both'){
 const b=recoveryBook(rows,s),jobs=[]
 for(const i of area===-1?[0,1,2,3]:[area]){
  if(i===3){
   for(const a of b.empty){
    const travel=1.3+Math.abs(a.slot.x)/2.45,pump=2*travel+5
    jobs.push({i,id:a.id,source:a,travel,pump,seal:pump+6,end:pump+8,kg:0,to:-1,
     name:'R02 · S0'+a.sector+' W-0'+(a.i+1)+' 空罐'})
   }
   continue
  }
  for(const k of [0,1]){
   if(kind!=='both'&&Number(kind)!==k)continue
   for(let left=b.pending[i][k];left>0;left-=4){
    const qty=Math.min(4,left)
    jobs.push({i,k,qty,seal:16,end:17.5,name:destinations[i].code+' · '+(k?'废滤芯 '+qty+' 枚':'浓液 '+qty+' kg')})
   }
  }
 }
 return jobs
}
export function signReturn(rows,s,job,t){
 if(t<job.seal||job.signed)return false
 if(job.i===3){
  const r=rows.find(row=>row.id===job.id)
  if(!r||!recoveryBook(rows,s).empty.some(a=>a.id===r.id))throw Error('空罐状态已变更')
  r.retired=rows.length
 }else{
  const next=s.recovered?.slice()||[0,0,0,0,0,0]
  next[2*job.i+job.k]+=job.qty
  checkRecovery(accounts(totals(rows),s.loops,s.flow?.grey),next)
  s.recovered=next
 }
 job.signed=true
 return true
}
export function returnPose(job,t){
 const {i,k,seal,end,pump}=job
 const r=(a,b)=>ease((t-a)/(b-a)),progress=Math.min(t/end,1)
 if(i===3){
  // Same W05 pickup motion, then a vertical collet takes over at the pump.
  const p=dispatchPose({...job,end:2*pump+10},Math.min(t,pump))
  const release=r(pump+1,pump+1.6),withdraw=r(pump+1.6,pump+2.4)
  const up=r(pump+2.45,pump+4.2)
  return {...p,i,progress,grip:p.grip*(1-release),reach:p.reach*(1-withdraw),
   lift:p.lift*(1-withdraw),inset:p.inset*(1-withdraw),hoist:up,clamped:t>=pump,
   sealValve:r(pump,pump+.8)*(1-up),phase:t<pump?(p.phase==='送往泵站'?'送往清洗座':p.phase):
    t<pump+1?'锁定空罐':t<pump+2.45?'工蚁松爪':t<pump+4.2?'提升入柜':t<seal?'清洗与检漏':'已签收 · 释放货位'}
 }
 const dx=dropX[i],out=r(0,3),across=r(7,11)
 const reach=r(3,4.1)-r(13.1,14.2),grip=r(4.1,4.7)-r(12.5,13.1)
 const lift=r(4.7,5.35)-r(11.85,12.5),inset=.24*(r(5.35,6.6)-r(11,11.85))
 const extend=r(.5,2.8)-r(5.5,6.8),receive=r(8.7,10.8)-r(13.3,15.5)
 const x=dx*(1-out+across)
 const tray=q=>Math.max(0,(q-.2)/.8)
 const phase=t<3?'对位 · 密封推出':t<4.7?'伸臂夹取':t<7?'提离托盘':t<11?'沿线转运':t<13.1?'落座卸载':t<15.5?'收入隔离柜':t<seal?'核对封签':'签收 · 回位'
 return {i,k,x,phase,progress,reach,grip,lift,inset,extend,receive,
  cargoX:t<4.7?0:t>=12.5?dx:x,cargoZ:t<4.7?.31+.52*tray(extend):t>=12.5?.31+.52*tray(receive):.83+inset,
  visible:t<seal,qty:job.qty}
}

// Pre-V4 deposits drew washed cans automatically. Replay that FIFO exactly
// once. From the fork onward only physically returned cans can be reused.
export function canBook(rows,f){
 const legacy=[],retired=new Map(),used=new Map(),ready=[]
 rows.forEach(r=>{
  if(!r.retired)return
  if(!retired.has(r.retired))retired.set(r.retired,[])
  retired.get(r.retired).push(r.id)
 })
 for(let n=1;n<=f.since;n++){
  if(legacy.length&&rows[n-1].lane!==1)used.set(legacy.shift(),rows[n-1].id)
  legacy.push(...(retired.get(n)||[]))
 }
 for(let n=f.since;n<=rows.length;n++){
  if(n>f.since&&ready.length&&rows[n-1].lane!==1)used.set(ready.shift(),rows[n-1].id)
  for(const m of f.moves)if(m.kind==='can'&&m.at===n)ready.push(m.id)
 }
 return {ready,used}
}
