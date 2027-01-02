// One ship clock. No renderer, wall time, autonomous retries or offline production.
import {manifest} from './crossLine.js'
import {spec,serial,reasons,book,kg,pressureFor,timing,duration,restorePilot,startPilot,progress,emptyPilot} from './pilotLedger.js'
const clamp=x=>Math.min(1,Math.max(0,x))
const ramp=(t,a,b)=>clamp((t-a)/(b-a))
const proofDrop=4 // kPa over the sealed 6 s hold, simulated pressure decay
export function gauges(j,alarm='',test=null){
 const t=j?.t||0,isolated=!!j?.hold||!!alarm
 let phase='干态待命',v1=false,v2=false,pump=false,feed=0,flow=0,pressure=0,stroke=0,flush=0,loss=0
 if(test!==null||j?.kind==='proof'){
  const u=test??t
  phase=u<3?'双端锁闭 · 充压':u<9?'隔离保压 · 检漏':'回收试压气体'
  loss=(alarm==='leak'?spec.lossLimit+5:proofDrop)*ramp(u,3,9)
  pressure=(spec.proof-loss)*ramp(u,0,3)*(1-ramp(u,9,12))
  pump=u<3&&!alarm&&(test!==null||!isolated)
  if(test!==null){
   // Only the containment jacket is tested. Product valves stay shut,
   // even if a tool is halfway through an extraction.
   phase='护套复验 · '+phase
   if(j?.kind==='service')stroke=ramp(t,3,8)-ramp(t,10,15)
  }
 }else if(j?.kind==='send'){
  const a=timing(j)
  phase=t<2?'验批与闭式取样':t<4?'核阀 · 收端先开':t<a.stop?'定量泵送':t<a.shut?'闭式置换':
   t<a.drain?'双端隔离 · 泄压':t<a.wash?'收残入罐':t<a.meter?'独立冲洗回收':'称量复核 · 待签收'
  v2=!isolated&&t>=2&&t<a.shut
  v1=v2&&t>=3&&t<a.stop
  pump=v1&&t>=4
  feed=pump?spec.rate:0
  flow=v2&&t>=4?spec.rate:0
  pressure=t<3?0:t<4?pressureFor(spec.rate)*(t-3):
   pressureFor(spec.rate)*(1-ramp(t,a.shut,a.drain))
  if(t>=a.wash&&t<a.meter&&!isolated)flush=spec.rinse/8
 }else if(j?.kind==='service'){
  phase=t<3?'锁闭 · 零压验封':t<8?'下抽快换组件':t<10?'夹持 · 行程复核':t<15?'双端回装':'锁紧 · 复测待试压'
  stroke=ramp(t,3,8)-ramp(t,10,15)
 }else if(j?.kind==='store')phase=t<6?'接收盒隔离封存':'新盒验封'
 if(alarm==='block'&&test===null)pressure=pressureFor(60)
 if(isolated&&test===null)phase=reasons[j?.hold||alarm]+' · 双端隔离'
 return {phase,v1,v2,pump,feed,flow,pressure,stroke,flush,loss,dp:Math.max(0,pressure-spec.back),
  progress:test!==null?test/spec.proofSeconds:j?t/duration(j):0}
}
export function pilotFlow(live,orders,grid,air,wake=()=>{}){
 const data=()=>orders.state.demo?orders.training.state:live.state
 const ledger=()=>data().pilot
 const job=()=>ledger()?.job
 let known,owner,certified=false,alarm='',error='',test=null,ready=false,elapsed=0
 const events=[]
 function record(text){
  events.unshift({at:elapsed,text,demo:orders.state.demo})
  if(events.length>30)events.pop()
  wake()
 }
 function cause(){
  if(error)return 'conflict'
  if(alarm)return alarm
  if(grid.s?.protect||grid.pumps?.()===0)return 'heat'
  if(!grid.powered('pilot')||!grid.powered('life')||!grid.powered('pump'))return 'power'
  if(['M02','LC','G01'].includes(air?.s.id))return 'access'
  if(pressureFor(spec.rate)>spec.limit)return 'block'
  if(ledger()&&book(ledger()).free<0)return 'full'
  return ''
 }
 function write(next,persist=true,sync=false){
  if(!orders.state.demo&&persist)live.unchanged()
  data().pilot=known=next
  if(!orders.state.demo&&persist)live.write()
  if(sync){orders.syncIntake();live.refresh();wake()}
 }
 function fail(e){
  error=e.message
  test=null;ready=certified=false
  if(job())write({...ledger(),job:{...job(),hold:'conflict'}},false)
  record(error)
  return false
 }
 function attach(){
  if(data()===owner&&known===ledger())return
  owner=data();known=ledger()
  test=null;alarm=error='';certified=ready=false
  if(job()){
   write({...known,job:{...job(),hold:'restart'}},false)
   record('已恢复工单 · 保位待复验')
  }
 }
 function block(kind,options){
  attach()
  if(data().stock11?.trip)return '11 · 原罐复点，先等接收区释放'
  if(cause())return error||reasons[cause()]
  if(kind==='send'&&!certified)return '先完成双端试压检漏'
  try{startPilot(data(),kind,options)}catch(e){return e.message}
  return ''
 }
 function start(kind,options){
  const why=block(kind,options)
  if(why){record(why);return false}
  try{
   write(startPilot(data(),kind,options),true,true)
   if(kind!=='send')certified=false
   ready=false
   const j=job()
   record(j.first?serial(j.first)+' 锁定 '+j.kg+' kg · 收端已留容':gauges(j).phase)
   return true
  }catch(e){return fail(e)}
 }
 function brake(reason='operator'){
  if(!job()||!Object.hasOwn(reasons,reason))return false
  const testing=test!==null
  test=null;ready=certified=false
  if(job().hold){
   if(testing)record('复验中止 · 原批保持隔离')
   return testing
  }
  try{
   write({...ledger(),job:{...job(),hold:reason}})
   record(reasons[reason]+' · 停泵，双端关闭')
   return true
  }catch(e){return fail(e)}
 }
 function signal(reason){
  attach()
  if(!orders.state.demo||!['block','leak','full','valve','power','heat','access',''].includes(reason))return false
  alarm=reason
  if(reason){
   certified=false
   if(!brake(reason))record(reasons[reason])
  }else record('故障已清 · 保持隔离')
  return true
 }
 function verify(){
  try{
   if(!orders.state.demo)live.unchanged()
   restorePilot(data(),ledger())
   return manifest(data()).free>=0&&!cause()
  }catch(e){return fail(e)}
 }
 function recheck(){
  attach()
  if(!job()?.hold||cause()||test!==null||!verify())return false
  test=0;ready=false;record('复核原批、容量与阀位 · 隔离试压')
  return true
 }
 function resume(){
  attach()
  if(!job()?.hold||!ready||cause()||!verify())return false
  try{
   ready=false;certified=job().kind==='send'
   write({...ledger(),job:{...job(),hold:''}})
   record('人工复通 · 沿用原工单和余量')
   return true
  }catch(e){return fail(e)}
 }
 function advance(dt){
  if(!(dt>0&&Number.isFinite(dt)))return
  elapsed+=dt;attach()
  if(error)return
  const j=job(),fault=cause()
  if(fault){
   certified=false
   if(test!==null||ready)record('复验失效 · '+reasons[fault])
   ready=false;test=null
   if(j&&!j.hold)brake(fault)
   return
  }
  if(!j)return
  try{
   if(!orders.state.demo)live.unchanged()
   if(test!==null){
    test=Math.min(spec.proofSeconds,test+dt)
    if(test>=spec.proofSeconds-1e-8){
     ready=gauges(j,'',test).loss<=spec.lossLimit&&verify()
     test=null;record(ready?'复验通过 · 等待人工复通':'复验未通过')
    }
    return
   }
   if(j.hold)return
   const t=j.t+dt,end=duration(j)
   const done=t>=end-1e-8
   if(done&&!verify())return
   const next=progress(ledger(),j,done?end:t)
   write(next,done||Math.floor(t)!==Math.floor(j.t),done)
   if(!done)return
   if(j.kind==='proof'){
    certified=gauges(j,'',spec.proofSeconds).loss<=spec.lossLimit
    record(certified?'试压通过 · 压降 '+proofDrop+' kPa':'试压失败')
   }else if(j.kind==='send'){
    record(serial(j.first)+' 唯一签收 '+kg(j.kg*1000-spec.tail-j.sample)+' kg · 收残 '+kg(spec.tail)+' kg')
   }else record(j.kind==='service'?'回装完成 · 须重新试压':'已封存 · 换盒后须试压')
  }catch(e){fail(e)}
 }
 function load(){
  attach()
  if(test!==null)return .024
  const j=job()
  if(j?.hold||!j)return 0
  if(j.kind==='send'){
   const g=gauges(j)
   return g.pump?.060:g.flush?.035:g.flow?.028:.010
  }
  return j.kind==='proof'?.024:j.kind==='store'?.018:.042
 }
 // A ticket is immutable. While idle or held, avoid rebuilding the B1 manifest
 // and recolouring the rig on every frame. A recheck has its own clock.
 let drawn,lastAlarm,lastTest
 function syncRig(rig){
  attach()
  if(known===drawn&&alarm===lastAlarm&&test===lastTest)return
  drawn=known;lastAlarm=alarm;lastTest=test
  const j=job()
  rig.sync({j,b:book(known),g:gauges(j,alarm,test),alarm})
 }
 function snapshot(){
  attach()
  const p=ledger()||emptyPilot(),j=p.job
  return {demo:orders.state.demo,p,j,b:book(p),m:manifest(data()),g:gauges(j,alarm,test),test,ready,
   cause:cause(),alarm,certified,error,events,mw:grid.s?.feeds?.pilot?.actual||0}
 }
 attach()
 return {start,block,brake,recheck,resume,signal,advance,load,snapshot,syncRig,job,data}
}
