import {manifest,restoreLine} from './crossLine.js'
import {beginIntake,forward,latch,startBlock,loadAt,tally,clearAt,releaseAt,completeAt,serial} from './hadesLedger.js'
import {cantilever,intakePose,pointFor} from './hadesSpec.js'

export const stops={operator:'人工制动',power:'供电中断',seal:'密封报警',access:'舱区隔离',load:'承载超限',restart:'读档复核',conflict:'库存另页变更 · 请导出并刷新'}
const risk=['HAD','G01','LC','LC01','M02']
export function hadesCargo(live,orders,grid,air,wake=()=>{}){
 const data=()=>orders.state.demo?orders.training.state:live.state
 const line=()=>data().bLine
 const job=()=>line()?.had?.job
 let known,error='',alarm=false,accept=true,trial={},elapsed=0
 const events=[]
 const record=text=>{
  events.unshift({at:elapsed,text,demo:orders.state.demo})
  if(events.length>32)events.pop()
 }
 function loadReport(added=0){
  const q=tally(line())
  return cantilever(trial,added+q.held+q.moving,q.store)
 }
 function cause(){
  if(error)return 'conflict'
  if(!grid.powered('hades')||!grid.powered('life')||!grid.powered('line')&&(!job()||job().t<clearAt))return 'power'
  if(alarm)return 'seal'
  if(risk.includes(air?.s.id))return 'access'
  if(!loadReport(job()&&job().t<releaseAt?job().kg:0).safe)return 'load'
  return ''
 }
 function fail(e){error=e.message;wake();return false}
 // crossPanel can replace the line on each B1 checkpoint while the rail
 // runs. Preserve both its current reference and its unrounded flight time.
 function commit(next,save=true,sync=true){
  if(!orders.state.demo&&save)live.unchanged()
  Object.assign(line(),next)
  known=job()
  if(!orders.state.demo&&save)live.write()
  if(sync){orders.syncIntake();live.refresh();wake()}
 }
 function restore(){
  const j=job()
  if(j&&j!==known){
   if(!j.hold)commit(latch(line(),'restart'))
   record(serial(j.id)+' 已恢复位置 · 等待复核')
  }
  known=job()
 }
 function block(seat,lane){
  if(!accept)return '已拒收 · 原座保留'
  const invalid=startBlock(line(),seat,lane)
  if(invalid)return invalid
  const why=cause()
  return stops[why]||(!loadReport(loadAt(line(),seat)).safe?stops.load:'')
 }
 function start(seat,lane){
  try{
   if(block(seat,lane))return false
   restoreLine(data(),line())
   commit(beginIntake(line(),seat,lane))
   record(serial(job().id)+' 侧取 '+(seat+1)+' 座 → '+lane+(job().index+1))
   return true
  }catch(e){return fail(e)}
 }
 function brake(reason='operator'){
  if(!job()||job().hold)return false
  try{
   commit(latch(line(),reason))
   record(serial(job().id)+' '+stops[reason])
   return true
  }catch(e){return fail(e)}
 }
 function resume(){
  if(!job()?.hold||cause())return false
  try{
   // Re-validate the actual serial, supporting seat and reserved cassette
   // after a load, a failed pressure test, or loss of the feeder.
   restoreLine(data(),line())
   commit(latch(line(),''))
   record(serial(job().id)+' 核对通过 · 人工复通')
   return true
  }catch(e){return fail(e)}
 }
 function advance(dt){
  if(!Number.isFinite(dt)||dt<=0)return
  elapsed+=dt
  try{
   if(error)return
   restore()
   const j=job()
   if(!j||j.hold)return
   const fault=cause()
   if(fault){brake(fault);return}
   const t=Math.min(completeAt,j.t+dt)
   const sync=[releaseAt,clearAt,completeAt].some(v=>j.t<v&&t>=v)
   commit(forward(line(),t),sync||Math.floor(t)!==Math.floor(j.t),sync)
   if(t>=completeAt)record(serial(j.id)+' '+j.kg+' kg 已锁止 · '+j.lane+(j.index+1))
  }catch(e){fail(e)}
 }
 function sealTest(){
  alarm=!alarm
  if(alarm)brake('seal')
  record(alarm?'双端密封报警':'复测通过 · 报警消除')
  wake()
 }
 function authorize(){
  accept=!accept
  record(accept?'开放新箱接收':'关闭新箱接收 · 在轨箱继续保管')
  wake()
 }
 function setTrial(v){
  cantilever(v)
  trial={...v}
  if(job()&&!causeSafe())brake('load')
  record(loadReport().safe?'试载在限值内':'试载超限 · 禁止接箱')
  wake()
 }
 const causeSafe=()=>loadReport(job()&&job().t<releaseAt?job().kg:0).safe
 function load(){
  const j=job()
  if(!j||error||j.hold)return 0
  return j.t<clearAt?.36:j.t<35?.54:j.t<43?.42:.32
 }
 function snapshot(){
  const q=manifest(data()),j=q.job
  return {demo:orders.state.demo,line:line(),...q,pose:j?intakePose(j):null,
   why:error||stops[cause()]||'',alarm,accept,load:loadReport(),events,trial,
   slots:q.store.map(p=>({...p,at:pointFor(p)}))}
 }
 return {start,brake,resume,block,load,advance,job,data,line,sealTest,authorize,setTrial,loadReport,snapshot,events,
  get error(){return error},get alarm(){return alarm},get accept(){return accept}}
}
