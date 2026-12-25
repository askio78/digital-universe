import {ledger} from './recycling.js'
import {socket} from './receiving.js'
import {ease} from './terrain.js'
import {available} from './warehouse.js'

// Index order is part of the water save format. Units are whole kilograms.
export const destinations=[
 {code:'E02',label:'育苗区',x:4,z:97.46,seconds:4},
 {code:'M01',label:'分析室',x:288.66,z:-26.54,seconds:15},
 {code:'M02',label:'维修间',x:344.18,z:-26.51,seconds:12}
]
export {capacity} from './recycling.js'
export const totals=rows=>destinations.map((_,i)=>rows.reduce((n,r)=>n+(r.sent?.[i]||0),0))
export function sources(rows){
 const count=Array(8).fill(0)
 return rows.filter(r=>r.lane===-1&&!r.retired).map(row=>{
  const i=row.bin??count[row.sector-1]++
  return {id:row.id,sector:row.sector,i,kg:available(row),slot:socket(row.sector,0,i)}
 })
}
export function request(rows,id,to,kg,steps,diverted){
 const source=sources(rows).find(r=>r.id===id)
 if(!source||!Number.isInteger(to)||!destinations[to]||!Number.isInteger(kg)||kg<1||kg>source.kg)throw Error('请检查批次和申领量')
 if(kg>ledger(totals(rows)[to],to,steps?.[to],diverted).free)throw Error('接收罐余量不足')
 const travel=1.3+Math.abs(source.slot.x)/2.45
 const pump=2*travel+5
 const seal=pump+kg*.42+destinations[to].seconds+2
 return {source,to,kg,travel,pump,seal,end:seal+2*travel+5}
}
export function acknowledge(rows,job,t,steps,diverted){
 if(t<job.seal||job.signed)return false
 const {source,to,kg}=job
 const row=rows.find(r=>r.id===source.id)
 if(!row||available(row)!==source.kg)throw Error('来源批次已变更')
 request(rows,source.id,to,kg,steps,diverted)
 row.sent??=[0,0,0]
 row.sent[to]+=kg
 job.signed=true
 return true
}
// The return stroke reverses the pickup trajectory, including the shelf fork.
export function dispatchPose(job,t){
 const {travel:a,pump,seal,end,to,kg,source}=job
 const u=Math.min(t,end-t,pump)
 const ramp=(l,h)=>ease((u-l)/(h-l))
 const {x,y}=source.slot
 const grip=ramp(a+2,a+2.55),pull=ramp(a+3.1,a+3.9)
 const across=ramp(0,a)-ramp(a+4,pump)
 const lift=ramp(a+2.55,a+3.1)
 const z=109.98-.65*ramp(a,a+1.2)-.24*pull
 const sealValve=ease((t-pump)/.9)-ease((t-seal+.95)/.95)
 const flow=Math.max(0,Math.min(1,(t-pump-1)/(seal-pump-2)))
 const phase=t>=end?'原罐归位':t>=seal?'已签收 · 送罐归架':t>=seal-1?'接收端核量':t>=pump+1?
  !to?'育苗支路供水':flow<.36?'沿辐条输送':flow<.46?'通过旋转接头':flow<.86?'沿龙骨输送':'接收罐注水':
  t>=pump?'泵站密接':t>=a+4?'送往泵站':t>=a+2?'夹持提罐':t>=a?'货架推出':'工蚁对位'
 return {source,to,kg,phase,flow,sealValve,progress:Math.min(t/end,1),
  x:x*across,y:.27+(y-.27)*across,z,grip,lift,inset:.24*pull,reach:ramp(a+.94,a+2),
  fork:ramp(a,a+1.2)-ramp(a+3.15,a+4),moving:u>0,level:(source.kg-kg*flow)/15}
}
