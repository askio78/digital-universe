import {ratings as R,servicePoints,branches,bankNames,powerStation} from './powerSpec.js'
import {powerView} from './powerView.js'
import {shipTime} from './shipWatch.js'

const $=id=>document.getElementById(id)
const set=(el,v)=>{if(el.textContent!==v)el.textContent=v}
const text=(id,v)=>set($(id),v)
const warn=(id,on)=>$(id).classList.toggle('pmWarning',!!on)
const mw=x=>x.toFixed(2)+' MW'
const pct=(x,r)=>(100*x/r).toFixed(1)+'%'
function toggle(el,on){el.setAttribute('aria-pressed',String(on))}
function spark(id,first,second,a,b){
 const root=$(id)
 root.className='pmPlot'
 root.innerHTML='<output><span>'+first+'</span><span>60 s</span><span>'+second+'</span></output>'+
  '<svg viewBox="0 0 300 68" preserveAspectRatio="none" role="img" aria-label="最近 60 个舰上秒，单位兆瓦">'+
  '<path stroke="#284456" d="M0 6H300M0 34H300M0 62H300M75 6V62M150 6V62M225 6V62" fill="none" stroke-dasharray="2 3"/>'+
  '<path fill="none" stroke="#80ebf8" stroke-width="2.5"/><path fill="none" stroke="#ffa56c" stroke-width="1.5" stroke-dasharray="5 3"/></svg>'
 const [,p,q]=root.querySelectorAll('path')
 const caption=root.querySelector('output').children[1]
 let last
 return history=>{
  if(!history.length||last===history.at(-1))return
  last=history.at(-1)
  const cap=Math.max(5,Math.ceil(Math.max(...history.map(t=>Math.max(t[a],t[b])))/5)*5)
  set(caption,'60 s　/　0–'+cap+' MW')
  const plot=i=>history.map((h,k)=>(k?'L':'M')+(300-5*(last[0]-h[0])).toFixed(1)+' '+(62-h[i]*56/cap).toFixed(1)).join('')
  p.setAttribute('d',plot(a));q.setAttribute('d',plot(b))
 }
}
function bar(label){
 const el=document.createElement('div')
 el.innerHTML='<div class="pmBetween"><div>'+label+'</div><span></span></div><div class="pmBar"><div></div></div>'
 $('pmReserve').append(el)
 const name=el.querySelector('span'),fill=el.lastElementChild.firstElementChild
 return (value,max,alert)=>{
  set(name,value.toFixed(1)+' MJ　/　'+pct(value,max))
  fill.style.width=pct(value,max);fill.style.background=alert?'var(--orange)':'var(--ice)'
 }
}
// A single console with multiple physical entry points. Only actions on the
// plant change supply. Neither UI visibility nor the camera steps the grid.
export function powerDesk(options){
 const {grid,frame,wake,walk,person,aboard,canRoute,release,canStudy}=options
 const s=grid.s,dock=$('pmDock'),body=document.body,open=()=>!dock.hidden
 const study=powerView(options,open)
 // Park the original P3 controls in the thermal tab during observation or
 // at a station. Keep every existing ignition interlock and the same motor.
 const drive=$('propulsion'),anchor=document.createComment('P3'),foldout=$('pmDrive')
 drive.before(anchor)
 function mountDrive(active){
  if(active===!foldout.hidden)return
  foldout.hidden=!active
  if(active)foldout.append(drive)
  else anchor.after(drive)
 }
 const tabs=[...dock.querySelectorAll('[data-pm-tab]')],pages=dock.querySelectorAll('[data-pm-page]')
 const watts=spark('pmWattGraph','电源输出','支路用电',2,1),thermal=spark('pmHeatGraph','热负荷','辐射散热',3,4)
 const mainBar=bar('主储能'),emergencyBar=bar('UPS')
 let page=0,source='',last=-1,confirmed='',until=0,notice=0,previousEvent
 const at=()=>aboard()?powerStation(person):''
 function answer(message){
  notice=s.time+4
  text('pmNotice',message)
 }
 function clear(){
  if(confirmed)$(confirmed).classList.remove('pmConfirm')
  confirmed=''
  text('pmNotice','')
 }
 function show(on,take='remote'){
  clear()
  if(on){
   if(!$('drawer').hidden)$('dismiss').click()
   $('mapBox').classList.remove('big')
   if(take==='grid'||take==='emergency')release()
   source=take
   $('pmScroll').scrollTop=0
  }
  dock.hidden=!on
  body.classList.toggle('pmOpen',on)
  $('pmToggle').setAttribute('aria-expanded',String(on))
  if(study.active())study.place()
  refresh(true);wake()
 }
 function tab(i){
  page=i;clear()
  tabs.forEach((b,j)=>{toggle(b,j===page);pages[j].hidden=j!==page})
  $('pmScroll').scrollTop=0
  refresh(true);wake()
 }
 function local(){
  const here=at()
  if(!here)return false
  if(open())show(false)
  else{show(true,here);tab(0)}
  return true
 }
 function studyMode(on){
  if(!on){study.close();show(false);return}
  if(!study.active()){
   show(innerWidth>860&&innerHeight>480,'study')
   tab(0)
  }
  study.activate()
  refresh(true)
 }
 function tripRisk(id,message,apply){
  if(confirmed===id&&s.time<=until){clear();apply();return}
  clear();confirmed=id;until=s.time+5
  $(id).classList.add('pmConfirm')
  answer(message+'。5 秒内再按一次确认。')
 }
 function act(el,fn){
  el.onclick=()=>{
   if(confirmed&&confirmed!==el.id)clear()
   const prev=s.events[0]
   fn()
   if(s.events[0]!==prev)answer(s.events[0].message)
   refresh(true);wake()
  }
 }
 const doIt=(id,fn)=>act($(id),fn)
 const route=id=>{
  if(!canRoute()){answer('请先结束当前驾驶或跟踪，再选择引导');return}
  show(false)
  if(study.active())frame('all')
  walk(id)
 }
 $('pmBack').onclick=()=>frame('all')
 $('pmToGrid').onclick=()=>route('grid')
 $('pmToBridge').onclick=()=>route('emergency')
 $('pmRemote').onclick=()=>{show(true);tab(0)}
 $('pmSignal').onclick=()=>{show(true);tab(!grid.main()||s.level<3?0:s.protect||grid.pumps()<2?2:1)}
 $('pmLocal').onclick=local
 $('pmToggle').onclick=()=>show(!open(),'study')
 $('pmClose').onclick=()=>show(false)
 tabs.forEach((b,i)=>b.onclick=()=>tab(i))
 $('pmStandby').onclick=()=>{
  if(study.active())study.shot(1)
  else if(canStudy())$('prometheus').click()
  else tab(3)
  if(innerWidth<=860&&study.active())show(false)
 }
 $('pmFix').onclick=()=>{tab(2);$('pmLoops').scrollIntoView({block:'nearest'})}
 doIt('pmTrip',()=>tripRisk('pmTrip','双机将断电，作业支路停用',()=>grid.trip('双机失电演练')))
 doIt('pmBlack',()=>{if(!grid.start())answer(grid.starterBlock())})
 doIt('pmRescue',()=>grid.rescue())
 const gens=[0,1].map(i=>{
  const id='pmG'+(i+1)
  doIt(id,()=>{
   if(grid.main()===1&&s.online[i])tripRisk(id,'末台机组解列将触发应急供电',()=>grid.switchSet(i))
   else grid.switchSet(i)
  })
  return ()=>{
   const item=$(id)
   toggle(item,s.online[i])
   item.disabled=!grid.main()||s.level<3
   set(item,confirmed===id?'确认末机解列':'G'+(i+1)+(s.online[i]?'  '+(s.generated/grid.main()).toFixed(3)+' · 解列':'　停机 · 并网'))
  }
 })
 const feeds=branches.map(({id,title,stage})=>{
  const row=document.createElement('div')
  row.innerHTML='<div>'+title+'<span></span></div>'+(stage?'<button id="pmCut-'+id+'"></button>':'<b>E</b>')
  $('pmFeed').append(row)
  const info=row.querySelector('span'),b=row.querySelector('button')
  const test=id==='bench'||id==='spare'
  if(b)act(b,()=>test?grid.bench(id):grid.isolate(id))
  return ()=>{
   const value=s.feeds[id],block=grid.held(id)
   const q=value?.actual||0,req=value?.request||0
   set(info,block?block+' · 请求 '+mw(req):test&&!s[id]?'试载 '+(id==='bench'?R.testMW:R.spareMW)+' MW':mw(q)+(stage?'':' · 保供'))
   info.classList.toggle('pmWarning',!!block)
   if(!b)return
   b.disabled=test&&!s[id]&&(!!block||!grid.main()||s.level<3)
   toggle(b,test?s[id]:s.isolated.has(id))
   set(b,test?s[id]?'卸载':'接入':s.isolated.has(id)?'合闸':'断开')
   b.setAttribute('aria-label',title+' · '+b.textContent)
  }
 })
 const loops=bankNames.map((name,i)=>{
  const row=document.createElement('div')
  row.innerHTML='<div>'+name+(i===2?'　应急散热':'　主散热')+'<span></span></div>'+(i===2?'<b>E</b>':
   '<button id="pmLead'+i+'"></button><button id="pmFault'+i+'"></button>')
  $('pmLoops').append(row)
  const info=row.querySelector('span'),lead=$('pmLead'+i),fault=$('pmFault'+i)
  if(i<2){
   act(lead,()=>grid.select(i))
   act(fault,()=>{
    if(s.coolers[i]&&grid.pumps()===1&&grid.main())tripRisk(fault.id,'最后一路主泵隔离将切断双机',()=>grid.fault(i))
    else grid.fault(i)
   })
  }
  return ()=>{
   const off=i!==2&&!s.coolers[i]
   set(info,off?'已隔离':s.banks[i]>.0001?mw(s.banks[i]):'待命')
   info.classList.toggle('pmWarning',off)
   if(i===2)return
   const isLead=i===s.lead&&!off
   lead.disabled=off||isLead
   set(lead,isLead?'主用':'切主用')
   toggle(lead,isLead)
   set(fault,confirmed===fault.id?'确认停泵':off?'排故':'停泵')
   fault.classList.toggle('pmDanger',!off)
  }
 })
 const ledger=[
  ['主燃料余量',()=>Math.floor(s.fuel).toLocaleString('zh-CN')+' MJ'],
  ['应急燃料余量',()=>Math.floor(s.auxFuel).toLocaleString('zh-CN')+' MJ'],
  ['累计供电',()=>s.delivered.toFixed(1)+' MJ'],
  ['累计散热',()=>s.vented.toFixed(1)+' MJ'],
  ['P3 待排余热',()=>s.exhaust.toFixed(2)+' MJ'],
  ['用电峰值',()=>mw(s.peak)],
  ['能量平衡差',()=>Math.abs(grid.balance()).toFixed(5)+' MJ']
 ].map(([key,fn])=>{
  const row=document.createElement('div')
  row.className='pmBetween';row.innerHTML='<span>'+key+'</span><div></div>'
  $('pmLedger').append(row)
  return ()=>set(row.lastElementChild,fn())
 })
 function events(){
  if(previousEvent===s.events[0])return
  previousEvent=s.events[0]
  const rows=s.events.map(e=>{
   const el=document.createElement('div'),time=document.createElement('time')
   time.textContent=shipTime(e.at);el.append(time,e.message)
   return el
  })
  $('pmEvents').replaceChildren(...rows)
 }
 function recovery(){
  const noMain=!grid.main(),block=grid.starterBlock()
  $('pmRecovery').hidden=!noMain&&s.level===3&&!s.protect&&!s.low
  if($('pmRecovery').hidden)return
  $('pmBlack').hidden=!noMain
  $('pmBlack').disabled=!!block
  text('pmBlack',s.starting?'正在励磁 '+s.start.toFixed(1)+' / '+R.startTime+' s':'黑启动 · 恢复主供电')
  $('pmRescue').hidden=!s.external&&(grid.main()||s.auxFuel*R.auxEfficiency>=R.auxMW||s.ups>R.upsMJ*.2)
  text('pmRescue',s.external?'撤下救援电源':'接入外部救援电源')
  $('pmFix').hidden=page===2||grid.pumps()>0
  const blocked=s.feeds.life?.block||s.feeds.crew?.block
  if(noMain){
   text('pmGuide',blocked?'保供不足 · 需外援':s.lastTrip+' · E 保供')
   text('pmReason',blocked?'电源耗尽后，可接入救援电源保障返舱。':
    s.starting?'保供持续，励磁完成后逐级恢复，P3 保持停机。':
    (block||'黑启动将先接通 G1，随后并入 G2')+'。人员可乘梯、复压、返舱。')
  }else if(s.level<3){
   text('pmGuide',s.level===1?'G1 在线 · 母港与转运复电':'G2 在线 · 水站与机务复电')
   text('pmReason',(R.stageTime-s.staging).toFixed(1)+' s 后接入下一级。P3 须人工点火。')
  }else{
   text('pmGuide',s.protect?'热保护 · 工业与高功率负载暂停':'主储能保底 · 暂停高功率负载')
   text('pmReason',s.protect?'降至 '+R.resetK+' K 自动解除。检查双泵与排热。':'储能恢复到 '+Math.round(R.rearm*100)+'% 后解除。检查第二台机组。')
  }
 }
 function refresh(force=false){
  const here=at()
  $('pmLocal').hidden=!here
  mountDrive(study.active()||!!here)
  if(open()&&(source==='grid'||source==='emergency')&&here!==source){show(false);return}
  if(!force&&s.time-last<.12&&last!==-1)return
  last=s.time
  if(confirmed&&s.time>until)clear()
  if(s.time>=notice&&$('pmNotice').textContent)text('pmNotice','')
  const alert=!grid.main()||s.level<3||s.protect||s.low||grid.pumps()<2||s.isolated.size||s.overload>.001
  const title=grid.bus(),K=s.temperature.toFixed(1)
  $('pmSignal').hidden=open()||study.active()||!alert
  if(!$('pmSignal').hidden)text('pmSignal','配电 · '+(!grid.main()||s.level<3||s.protect||s.low?title:grid.pumps()<2?'单泵运行':s.isolated.size?'支路断开':'容量不足')+' ›')
  if(!$('live').hidden)text('pmLive',title+'　'+mw(s.draw)+'　'+K+' K')
  if(study.active()){
   text('pmState',title);warn('pmState',alert)
   text('pmReading','用电 '+mw(s.draw)+'　/　总管 '+K+' K')
  }
  if(!open()||body.classList.contains('folded'))return
  text('pmWhere',here?servicePoints[here].role:study.active()?'能源调度　/　PM':'远程配电　/　PM')
  text('pmTime',shipTime(s.time))
  text('pmBus',title+(s.isolated.size?' · 隔离 '+s.isolated.size+' 路':''))
  warn('pmBus',alert)
  recovery()
  if(page===0){
   text('pmWatt',(s.generated+s.aux+s.shore).toFixed(2))
   text('pmDraw',s.draw.toFixed(2));text('pmK',K)
   warn('pmK',s.temperature>=R.warnK)
   watts(s.history)
   const limit=grid.main()?grid.main()*R.mainMW:s.aux?R.auxMW:s.external||s.ups?R.upsMW:0
   const exchange=s.buffer>.001?'储能放电 '+mw(s.buffer):s.charge>.001?'充电 '+mw(s.charge):'储能待命'
   text('pmCapacity',(!grid.main()&&!s.aux&&!s.external?'UPS':'电源')+'上限 '+limit+' MW　·　'+exchange)
   gens.forEach(fn=>fn());mainBar(s.battery,R.batteryMJ,s.low);emergencyBar(s.ups,R.upsMJ,s.ups<R.upsMJ*.2)
   text('pmAux',s.external?'救援 '+mw(s.shore):s.aux?'E 机 '+mw(s.aux):grid.main()?'E 机待命 · '+R.auxMW+' MW':
    s.feeds.life?.block?'电源不足':s.auxTime<R.auxDelay?'UPS 接管 · '+(R.auxDelay-s.auxTime).toFixed(1)+' s':'UPS 供电')
   text('pmCritical','保供对象为生命保障、人员通行、返航和热控。失电后 UPS 先接管，'+R.auxDelay+' 秒后应急机接替。')
   $('pmTrip').disabled=!grid.main()&&!s.starting
   text('pmTrip',confirmed==='pmTrip'?'确认切断双机':'模拟双机失电')
   text('pmStandby',study.active()?'查看应急段':canStudy()?'查看动力舱':'核对运行记录')
  }else if(page===1){
   text('pmDemand','需求 '+mw(s.demand))
   feeds.forEach(fn=>fn())
  }else if(page===2){
   text('pmHeat',s.heat.toFixed(2));text('pmReject',s.rejected.toFixed(2));text('pmTemp',K)
   warn('pmTemp',s.temperature>=R.warnK)
   thermal(s.history);loops.forEach(fn=>fn())
   text('pmThermal',!grid.main()?'E 独立散热':s.assist?'双泵并联':bankNames[s.lead]+' 路主用')
   text('pmDriveState',$('phase').textContent+'　'+$('actual').textContent)
   text('pmLimit',R.warnK+' K 双泵强制协同 · '+R.tripK+' K 热保护 · '+R.resetK+' K 复位。P3 余热 '+s.exhaust.toFixed(2)+' MJ。')
  }else{
   text('pmCounts','跳闸 '+s.trips+'　启动 '+s.starts)
   ledger.forEach(fn=>fn());events()
  }
 }
 dock.addEventListener('wheel',e=>e.stopPropagation(),{passive:true})
 dock.addEventListener('pointerdown',e=>e.stopPropagation())
 document.addEventListener('pointerdown',e=>{
  if(!open()||e.target.closest('#pmDock,#pmToggle,#fold,#pmLocal,#pmNav'))return
  if(!study.active()&&e.target.closest('button,dialog,[data-pane]'))show(false)
 },true)
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||body.classList.contains('folded'))return
  if(e.code==='Escape'&&(open()||study.active())){
   e.stopImmediatePropagation();e.preventDefault()
   if(!e.repeat)open()?show(false):frame('all')
  }else if(open()&&e.code!=='F2'){
   if(['KeyN','KeyM','KeyK','KeyJ','KeyW','KeyS','KeyA','KeyD'].includes(e.code))show(false)
   else if(e.code==='Space'&&dock.contains(e.target))e.stopImmediatePropagation()
  }
 },true)
 return {studyMode,local,at,refresh,draw:study.draw}
}
