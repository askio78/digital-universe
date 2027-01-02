import {crossPanel} from './crossPanel.js'
import {returnPanel} from './returnPanel.js'
import {cyclePanel} from './cyclePanel.js'
import {sources,capacity,request,acknowledge,destinations,dispatchPose} from './delivery.js'
const $=id=>document.getElementById(id)
export function orders(live,rail,monitor,wake){
 const demoRows=[2,5,7].map(sector=>({sector,id:'training-'+sector,lane:-1,product:150}))
 const training={state:{},rows:()=>demoRows}
 const state={demo:false,levels:[0,0,0],pose:null,follow:false}
 rail.delivery=state
 let flow
 let display='',loaded,loadedManifest
 let source=live,job=null,t=0,speed=1,notice='',error=''
 const select=$('sourceTank'),amount=$('litres'),dest=$('sinks')
 const loop=cyclePanel(state,live,()=>source,stock,wake)
 const returns=returnPanel(state,live,rail,monitor,()=>source,stock,wake)
 const cross=crossPanel(state,live,monitor,()=>source,stock,wake)
 function openCross(){
  $('supplyControls').hidden=$('loopControls').hidden=$('returnControls').hidden=true
  $('crossControls').hidden=false
  for(const b of $('waterTabs').children)b.setAttribute('aria-pressed',String(b.id==='crossTab'))
  $('drawer').scrollTop=0
  cross.show()
 }
 $('crossTab').onclick=openCross
 function openReturns(i){
  state.lineView=''
  $('crossControls').hidden=true
  $('crossTab').setAttribute('aria-pressed','false')
  $('supplyControls').hidden=$('loopControls').hidden=true
  $('returnControls').hidden=false
  for(const id of ['loopTab','supplyTab','returnTab'])$(id).setAttribute('aria-pressed',String(id==='returnTab'))
  $('drawer').scrollTop=0
  returns.open(i)
 }
 $('returnTab').onclick=()=>openReturns(rail.atRack?3:rail.localStation??-1)
 const all=()=>source.rows()
 const selected=()=>Number(dest.value)
 destinations.forEach(({code,label},i)=>dest.add(new Option(code+'　'+label,i)))
 dest.value='1'
 function stock(){
  display='';loaded=all();loadedManifest=source.state.bLine
  const list=sources(all()),id=select.value
  select.replaceChildren(...list.filter(a=>a.kg||a.id===job?.source.id).map(a=>new Option('S0'+a.sector+' · W-0'+(a.i+1)+'　余 '+a.kg+' kg',a.id)))
  if(job)select.value=job.source.id
  else if(list.some(a=>a.id===id&&a.kg))select.value=id
  if(!select.length)select.add(new Option('暂无可用净水',''))
  loop.load();returns.load();cross.load()
  $('waterTotal').textContent=list.reduce((s,r)=>s+r.kg,0)+' kg'
  $('waterSource').textContent=state.demo?'配送演练 · 独立库存':'R02 总仓 · 实采净水'
  $('waterPractice').textContent=state.demo?'返回实采':'试用演练库存'
  $('destTotals').replaceChildren(...destinations.map(({code,label},i)=>{
   const line=document.createElement('div')
   line.textContent=code+'　'+label
   const n=document.createElement('output');n.textContent=state.levels[i]+' / '+capacity+' kg';line.append(n)
   return line
  }))
 }
 function show(){
  const pose=state.pose,i=selected()
  const changed=[pose?.phase,Math.ceil((job?.end-t)/speed),!!live.state.stock11?.trip,Math.floor(100*pose?.progress),speed,state.follow,rail.atRack,rail.liveStock===source,!!source.state.pilot?.job,monitor.active(),live.processing,live.returning,state.demo,select.value,i,amount.value,notice,error].join('|')
  if(changed===display)return
  display=changed
  const limit=Math.min(sources(all()).find(a=>a.id===select.value)?.kg||0,state.books[i].free)
  amount.max=job?15:limit||15
  $('kg').textContent=amount.value+' kg'
  $('orderNow').disabled=!!live.state.stock11?.trip||live.oreCargo||live.flowCargo||live.returning||!!job||!limit||!!monitor.active()
  $('orderNow').textContent=live.state.stock11?.trip?'11 · 原罐占用':live.returning?'工蚁回运中':job?'配送中':monitor.active()?'入库作业中':!limit?state.books[i].free===0?(state.books[i].grey?'已预留回注空间':'接收罐已满'):'请先采集入库':state.demo?'开始演练':'确认申领'
  for(const el of [select,amount,dest,$('waterPractice')])el.disabled=!!job||!!monitor.active()
  if(live.state.stock11?.trip||live.returning||live.processing||source.state.pilot?.job||source.state.bLine?.had?.job)$('waterPractice').disabled=true
  $('tracePicker').disabled=live.returning||!rail.atRack||rail.liveStock!==source
  $('tracePicker').textContent=state.follow?'返回人物':'跟随 W05'
  $('orderSpeed').disabled=!job
  $('orderSpeed').textContent=speed+'×'
  $('orderPhase').textContent=error||pose?.phase||notice||'等待申领'
  $('orderBar').value=pose?.progress||(notice?1:0)
  $('orderStatus').textContent=job?'S0'+job.source.sector+' → '+destinations[job.to].code+'　'+job.kg+' kg · '+(job.signed?'已结算':'已预留')+' · 约 '+Math.ceil((job.end-t)/speed)+' 秒':
   state.demo?'演练仅本页有效，不写实采库存':!live.saved()?'存储不可用，仅本页有效':'接收端锁定后结算，原罐送回货架'
  $('ordersKey').textContent=live.lineBusy?'跨舱回运':live.returning?'工蚁回运中':job?'配送 '+Math.floor(100*pose.progress)+'%':live.processing?'水站运行中':'用水与配送'
 }
 function use(demo,seed=false){
  if(live.state.stock11?.trip||live.oreCargo||flow?.busy||demo&&live.state.order||job||live.returning||live.processing||monitor.active()||source.state.pilot?.job||source.state.bLine?.had?.job)return false
  if(seed&&(!demo||training.state.bLine?.had?.job||training.state.pilot?.job))return false
  if(seed){
   if(training.state.flow?.job)return false
   training.state={}
   for(const r of demoRows){delete r.retired;delete r.residueAt}
  }
  if(seed==='flow'){
   demoRows.forEach((r,i)=>{r.sent=[[0,15,0],[15,0,0],[0,0,10]][i]})
   demoRows[0].retired=3
   training.state={r02:demoRows,recovered:[0,0,4,0,4,0],loops:[1,8,4],
    flow:{since:3,proofs:0,services:0,refill:0,lab:[],grey:[],moves:[],gate:''}}
   seed=false
  }
  if(seed==='pilot'){
   // Eight filtration cycles. The same training cabinet can supply either
   // line. Do not touch the real inventory or a running training job.
   demoRows.forEach(r=>{delete r.retired;r.sent=[0,0,15]})
   training.state={recovered:[0,0,0,0,16,0],loops:[0,0,16]}
   seed=false
  }
  if(seed==='hades'){
   // Isolated instructor fixture. Three shipments, ten completed M02
   // filtration cycles and four already-signed parcels. Never seed live stock.
   demoRows.forEach(r=>{delete r.retired;r.sent=[0,0,15]})
   training.state={recovered:[0,0,0,0,20,0],loops:[0,0,20],bLine:{loads:[4,4,4,4]}}
   seed=false
  }
  if(seed)demoRows.forEach((r,i)=>{r.sent=[0,0,0];r.sent[i]=10})
  if(seed==='cross')training.state.recovered=[0,0,0,0,4,0]
  if(seed==='returns'||seed==='cross'){
   demoRows[0].sent=[15,0,0]
   training.state.loops=[2,2,4]
  }
  state.lineView=''
  returns.reset();loop.reset()
  source=demo?training:live;state.demo=live.demo=demo;notice=error='';state.follow=false
  rail.liveStock=source;rail.refreshStock=true
  amount.max=15;amount.value=5;stock();show();wake();return true
 }
 function start(order){
  const {id,to,kg}=order
  job=request(all(),id,to,kg,source.state.loops,source.state.flow?.grey);t=0;speed=1;error=notice=''
  state.pose=dispatchPose(job,t)
  if(to>0)flow?.claim()
  live.busy=true
  rail.liveStock=source;rail.refreshStock=true
  show();wake()
 }
 $('waterPractice').onclick=()=>{
  const preset=!state.demo&&!$('returnControls').hidden&&!demoRows.some(r=>r.sent)
  use(!state.demo,!state.demo&&!$('crossControls').hidden&&!demoRows.some(r=>r.sent)?'cross':preset?'returns':false)
 }
 $('orderNow').onclick=()=>{
  if(live.state.stock11?.trip||job||live.oreCargo||live.flowCargo||live.returning||monitor.active())return
  try{
   const order={id:select.value,to:selected(),kg:Number(amount.value)}
   if(order.to&&flow?.checkClean())throw Error('旋转接口已隔离 · 在分流台复验')
   if(!state.demo)live.unchanged()
   start(order)
   if(!state.demo){live.state.order=order;live.write()}
   state.follow=rail.atRack
  }catch(e){error=e.message;show()}
 }
 $('orderSpeed').onclick=()=>{speed=speed===1?2:speed===2?4:1;show()}
 $('tracePicker').onclick=()=>{state.follow=!state.follow;show();wake()}
 for(const el of [select,amount,dest])el.oninput=()=>{notice='';show()}
 function stop(){
  job=state.pose=null;state.follow=false;live.busy=false;rail.refreshStock=true;speed=1
  live.refresh();stock();show();wake()
 }
 function loads(){
  return {flow:flow?.load()||0,processing:loop.draw(),delivery:job?speed:returns.draw(),line:cross.draw()}
 }
 function tick(seconds,grid,fault){
  flow?.advance(seconds)
  const waterHold=grid?.held('water')||''
  const dt=waterHold?0:seconds
  state.lineHold=grid?.held('line')||''
  // A line breaker alone is a controlled stop. A ship blackout or an
  // affected compartment latches this consignment for a physical check.
  if(source.state.bLine?.trip&&!state.demo&&(grid?.main&& !grid.main()||['M02','G01','LC'].includes(fault)))cross.inspect(true)
  const locked=$('crossControls').hidden?waterHold:state.lineHold
  const warning=$('waterPower')
  if(warning){
   warning.hidden=!locked
   const msg=locked?locked+(source.state.bLine?.trip?.inspection&&!state.demo?
    ' · 封箱原位锁定，复电后须在 B1 复点。':' · 工单保留，供电恢复后按原进度继续。'):''
   if(warning.textContent!==msg)warning.textContent=msg
  }
  if(!rail.atRack&&!live.returning)state.follow=false
  const pending=live.state.order
  if(!state.demo&&!job&&pending&&!monitor.active()){
   use(false);select.value=pending.id;dest.value=pending.to;amount.max=15;amount.value=pending.kg;start(pending)
  }
  if(job){
   const closed=job.to>0&&flow?.checkClean()
   if(!closed)t=Math.min(job.end,t+dt*speed)
   state.pose=dispatchPose(job,t)
   if(closed){state.pose.sealValve=0;state.pose.phase='旋转接口隔离 · 分流台复验复通'}
   if(!closed&&!job.signed&&t>=job.seal){
    try{
     if(!state.demo)live.unchanged()
     acknowledge(all(),job,t,source.state.loops,source.state.flow?.grey)
     if(!state.demo){delete live.state.order;live.write()}
     stock()
    }catch(e){
     error=e.message
     delete live.state.order
     stop();return
    }
   }
   if(t===job.end){
    notice=destinations[job.to].code+' 已签收 '+job.kg+' kg · 原罐归位'
    stop();return
   }
  }
  // Deposit and restore replace the row array. Signing mutates one row and calls stock above.
  if(loaded!==all()||!live.lineBusy&&loadedManifest!==source.state.bLine){
   stock()
   if(rail.liveStock===source)rail.refreshStock=true
  }
  returns.tick(dt);loop.tick(dt);cross.tick(state.lineHold?0:seconds)
  if(job||live.returning||live.processing||!display||!$('orders').hidden)show()
  if(!$('orders').hidden)loop.render()
 }
 stock();show()
 function bridge(to=1,kg=1){
  if(live.state.stock11?.trip||job||live.oreCargo||live.flowCargo||live.returning||monitor.active()||flow?.checkClean())return false
  const source=sources(all()).find(r=>r.kg>=kg)
  if(!source)return false
  const req={id:source.id,to,kg}
  try{
   if(!state.demo)live.unchanged()
   start(req)
   if(!state.demo){live.state.order=req;live.write()}
   return true
  }catch(e){error=e.message;return false}
 }
 return {state,use,tick,loads,bridge,connectFlow(f){flow=f},crossing:()=>job?.to>0,
  refreshFlow(){stock();rail.refreshStock=true;display=''},inspect09:cross.inspect,sendCross:cross.send,syncIntake(){cross.load();display='';show()},openCross,openReturns,openStation:i=>loop.tab(true,i),get active(){return flow?.busy||!!job||live.processing||live.returning||!!source.state.pilot?.job||!!source.state.bLine?.had?.job},training}
}
