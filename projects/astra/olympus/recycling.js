// Signed shipments never change. Count completed use/filter stages per cabin.
// An odd step means one spent batch is sealed and awaiting treatment.
export const batch=5,capacity=30
export const circuits=[
 {task:'苗床滴灌',filter:'回液净化',held:2,yield:2,seconds:10},
 {task:'样管冲洗',filter:'精滤抛光',held:0,yield:4,seconds:8},
 {task:'零件清洗',filter:'油水分离',held:0,yield:3,seconds:12}
]
export function ledger(sent,i,step=0,diverted=[]){
 const spec=circuits[i]
 if(!spec||!Number.isSafeInteger(step)||step<0||step>2*sent)throw Error('用水记录无效')
 const cuts=i===0?diverted:[]
 if(!Array.isArray(cuts)||cuts.length>8||cuts.some((n,k)=>!Number.isSafeInteger(n)||n%2!==1||n>=step||k&&n<=cuts[k-1]))throw Error('E02 转送记录无效')
 const used=Math.ceil(step/2),filtered=Math.floor(step/2)-cuts.length
 const grey=(step%2)*(batch-spec.held),reclaimed=filtered*spec.yield
 const clean=sent-batch*used+reclaimed,held=spec.held*used
 const residue=(batch-spec.held-spec.yield)*filtered
 const reserve=grey?spec.yield:0
 if(clean<0||clean+reserve>capacity||step&&!grey&&cuts.at(-1)!==step-1&&clean<spec.yield)throw Error('接收罐账目不符')
 return {step,clean,grey,held,residue,reclaimed,used:used*batch,free:capacity-clean-reserve}
}
export function accounts(sent,steps,diverted){
 if(steps!==undefined&&(!Array.isArray(steps)||steps.length!==3||!steps.every(Number.isSafeInteger)))throw Error('舱室记录无效')
 return sent.map((n,i)=>ledger(n,i,steps?.[i],diverted))
}
export function begin(book,i,auto){
 const {step,clean,grey}=book
 if(!grey&&clean<batch)throw Error('净水不足 5 kg')
 const spec=circuits[i]
 return {i,step,auto:!!auto&&!grey,filter:!!grey,seconds:grey?9:spec.seconds,progress:0}
}
export function stageName(job){
 const s=circuits[job.i],t=job.progress
 return job.filter?(t<.18?'抽取废水':t<.78?s.filter:'净水回注'):
  (t<.14?'进水加压':t<.8?s.task:'收集回液')
}
// Both the physical columns and the panel read the same instantaneous quantities.
// Water in the chamber stays booked to the current stage until it is sealed.
export function readings(book,job){
 if(!job)return {clean:book.clean,grey:book.grey,inside:0}
 const t=job.progress,s=circuits[job.i],round=x=>Math.round(x*10)/10
 const work=Math.max(0,Math.min(1,(t-.14)/.66))
 const clean=round(book.clean+(job.filter?s.yield*Math.max(0,(t-.78)/.22):-batch*work))
 const grey=round(job.filter?book.grey*Math.max(0,1-t/.78):(batch-s.held)*Math.max(0,(t-.8)/.2))
 return {clean,grey,inside:round(book.clean+book.grey-clean-grey)}
}
export function settle(sent,steps,job,diverted){
 const {i,step}=job
 if(job.progress!==1||!circuits[i]||step!==(steps?.[i]??0))throw Error('工序未完成或已结算')
 const next=steps?.slice()||[0,0,0]
 next[i]++
 accounts(sent,next,diverted)
 return next
}
