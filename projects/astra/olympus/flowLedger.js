// Source quantities are kg. The wet side meters whole grams. Existing P-01
// tickets keep their original sequence and are never counted as M01 receipts.
import {spec,bore,book} from './pilotLedger.js'
import {installed} from './flowSpec.js'
export const freshFlow=(since=0)=>({since,proofs:0,services:0,refill:0,lab:[],grey:[],moves:[],gate:''})
export const holdNames={operator:'人工停机',power:'供电中断',heat:'热控保护',access:'舱区隔离',leak:'检漏带报警',block:'断流或堵塞',full:'接收位已满',quality:'水质隔离',restart:'读档保位',conflict:'库存冲突',rotation:'后环失步',valve:'阀位失配'}
export const wetKind=kind=>['lab','proof','service'].includes(kind)
export const freightKind=kind=>kind==='can'||kind==='residue'
export const clamp=(v,max=1)=>Math.max(0,Math.min(max,v))
export const check=(ok,msg='分流工单或账目不符')=>{if(!ok)throw Error(msg)}
export const labSpec={rate:40,tail:200,sample:50,limit:1580,proof:1900,rinse:2000,stock:32000,receiver:8000}
export function branchPressure(rate=labSpec.rate){
 const speed=rate/1000/spec.density/(Math.PI*bore*bore/4)
 return spec.back+(spec.friction*installed.labPath/bore+22)*spec.density*speed*speed/2000
}
const fill=Math.round(spec.fill*installed.labPath/67.19)
export const sentMass=r=>r.kg*1000-labSpec.sample-labSpec.tail
export function labSchedule(j){
 const stop=4+(j.kg*1000-labSpec.sample)/labSpec.rate
 const close=stop+(fill-labSpec.tail)/labSpec.rate
 return {stop,close,end:close+16}
}
export function labMeter(j){
 const {stop,close,end}=labSchedule(j),t=j.t
 const sample=t>=2?labSpec.sample:0
 const sent=clamp(Math.round((t-4)*labSpec.rate),j.kg*1000-sample)
 const pending=clamp(sent-fill+Math.round(Math.max(0,t-stop)*labSpec.rate),sentMass(j))
 const heel=clamp(Math.round((t-close-2)*100),labSpec.tail)
 const rinse=clamp(Math.round((t-close-4)*250),labSpec.rinse)
 return {end,sample,source:j.kg*1000-sent-sample,pipe:sent-pending-heel,pending,heel,rinse,
  phase:t<2?'核封签 · 留容':t<4?'闭式取样 · 开收端':t<stop?'M01 定量泵送':t<close?'共用管段置换':t<close+2?'双截断泄压':t<close+4?'密闭收残':t<close+12?'冲洗回收':'称量封盒',
  pump:!j.hold&&t>=4&&t<stop,valve:!j.hold&&t>=2&&t<close,pressure:t>=3&&t<close?branchPressure():0}
}
export function labBook(s){
 const f=s.flow||freshFlow(),n=f.lab.length,job=f.job?.kind==='lab'?f.job:null
 const issued=f.lab.reduce((a,r)=>a+r.kg,0),reserved=job?.kg||0
 return {issued,reserved,free:(s.recovered?.[2]||0)-issued-reserved,
  stored:issued*1000-n*(labSpec.tail+labSpec.sample),tail:n*labSpec.tail,sample:n*labSpec.sample,
  rinse:labSpec.stock-labSpec.rinse*(n-f.refill)-(job?labMeter(job).rinse:0),receiver:book(s.pilot).free-(job?sentMass(job):0)}
}
export function branchJob(s,kind,kg,medium){
 check(!s.pilot?.job,'P-01 正在作业，请等 M02 释放下游')
 const b=labBook(s)
 if(kind==='lab'){
  check(medium==='concentrate','只接收合格的 M01 可泵浓液')
  check(s.flow?.proofs>0,'须先完成 M01 试压')
  check(Number.isInteger(kg)&&kg>=1&&kg<=4&&kg<=b.free,'M01 未入柜或批量不足')
  check(b.rinse>=labSpec.rinse,'冲洗剂已用完，需下抽换装')
  check(b.receiver>=sentMass({kg}),'LC-01 余量不足，请先在 P-01 封存接收盒')
  check(branchPressure()<labSpec.limit,'压降超限')
  return {kind,kg,first:b.issued+1}
 }
 check(kind==='proof'||kind==='service')
 return {kind}
}
export function verifyLab(s,f){
 check([f.proofs,f.services].every(n=>Number.isSafeInteger(n)&&n>=0))
 check(Array.isArray(f.lab)&&f.lab.length<=1440)
 check(Number.isInteger(f.refill)&&f.refill>=0&&f.refill<=f.lab.length&&(!f.refill||f.services>0))
 check(f.lab.length-f.refill<=labSpec.stock/labSpec.rinse)
 let first=1
 for(const r of f.lab){
  check(r?.first===first&&Number.isInteger(r.kg)&&r.kg>=1&&r.kg<=4&&Object.keys(r).length===2)
  first+=r.kg
 }
 check(first-1<=(s.recovered?.[2]||0))
 check(!f.lab.length||f.proofs+f.services>0)
 if(wetKind(f.job?.kind)){
  const {kind,kg}=f.job
  const q=branchJob({...s,flow:{...f,job:null}},kind,kg,'concentrate')
  check(q.first===f.job.first&&q.kg===kg)
 }
}
