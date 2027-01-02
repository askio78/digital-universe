import {workHud} from "./workHud.js"
import {serviceReport,shipTime} from './shipWatch.js'
import {duration} from './maintenance.js'
const $=id=>document.getElementById(id)
const titles={shopDesk:'现场机务台',orders:'舰内水循环',camera:'观察视角',plans:'规划与剖视',access:'选择登舰位置',tools:'工程工坊',build:'舰体总装',travel:'舰内导航',craftTools:'艇载控制',live:'实时舰况'}
export function angle(rad){
 return Math.floor((rad*180/Math.PI%360+360)%360)+'°'
}
export function scanReport(q){
 return q.phase+'　'+q.count+' / 3　·　'+(q.progress>=1?'已归位':q.progress?'剩余约 '+Math.ceil(duration*(1-q.progress))+' 秒':'预计 '+duration+' 秒')
}
export function hud({pipe,intake,watch,pressure,rail,lock,boat,portOps,waterRoute,repair,engine,drive,rings,mission,flight,assembled}){
 const body=document.body,drawer=$('drawer'),keys=[...document.querySelectorAll('[data-pane]')]
 let pane='',last=0
 const updateWork=workHud()
 const special=()=>body.matches('.plStudy,.hxStudy,.dcStudy,.planning,.sectioning,.globalPlanning,.portMode,.hangarMode,.surface')
 function show(next=''){
  if(pane)$(pane).hidden=true
  pane=next
  drawer.hidden=!pane
  for(const key of keys)key.setAttribute('aria-expanded',String(key.dataset.pane===pane))
  if(pane){
   $('paneTitle').textContent=titles[pane]
   $(pane).hidden=false
   $('mapBox').classList.remove('big')
   $('buildNote').textContent=$('details').textContent
   drawer.scrollTop=0
   refresh()
  }
 }
 for(const key of keys){
  key.setAttribute('aria-controls','drawer')
  key.onclick=()=>show(pane===key.dataset.pane?'':key.dataset.pane)
 }
 $('dismiss').onclick=()=>{const trigger=keys.find(k=>k.dataset.pane===pane);show();trigger?.focus()}
 drawer.addEventListener('click',event=>{
  const btn=event.target.closest('button')
  if(!btn||btn.disabled)return
  if(btn.dataset.link)$(btn.dataset.link).click()
  if(btn.id!=='spin'&&pane!=='orders'&&!btn.hasAttribute('data-stay'))show()
 })
 document.addEventListener('pointerdown',e=>{
  if(pane&&!e.target.closest('#drawer,[data-pane]'))show()
 },true)
 function fold(){
  show()
  const off=body.classList.toggle('folded')
  $('fold').innerHTML=(off?'展开':'收起')+' <kbd>F2</kbd>'
  $('fold').title=(off?'展开':'收起')+'界面 F2'
  $('fold').setAttribute('aria-expanded',String(!off))
 }
 $('fold').onclick=fold
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(e.code==='F2'||(pane&&e.code==='Escape')){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)e.code==='F2'?fold():$('dismiss').click()
  }
 },true)
 const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value}
 function refresh(){
  if(pane==='craftTools')text('craftState',flight.phase+' · '+flight.power+' · 照明 '+flight.light)
  if(pane!=='live')return
  const q=repair.pose,parts=assembled(),stock=mission.inventory()
  text('powerNow',parts<3?'未装配':engine.phase+' · '+Math.round(engine.output)+'%')
  $('powerBar').value=parts<3?0:engine.output
  rings.forEach((r,i)=>text(i?'rearNow':'frontNow',parts<2?'未装配':(drive[i]?(i?'反转':'正转'):'暂停')+' · '+angle(r.rotation.x)))
  text('shipTime',shipTime(watch.seconds))
  text('dcLive',pressure.s.id?pressure.s.id+' 隔离 · '+pressure.state().p.toFixed(1)+' kPa':pressure.s.lifts.size?'升降机停运 · 按 O 核对通路':pressure.zones.length+' 区气密正常 · 101 kPa')
  text('lockNow',[1,-1].map(d=>(d===1?'P01':'S01')+' '+Math.round(lock.chambers[d].pressure)+' kPa').join(' · '))
  text('workNow',boat.desk.s.workshops.map(serviceReport).join('\n'))
  text('portNow',[0,1,2].map(i=>'0'+(i+1)+' '+portOps.status(i)).join(' · ')+'\n01 廊压 '+portOps.central.s.pressure.toFixed(1)+' kPa · '+portOps.central.drop().toFixed(1)+' m')
  text('waterNow',(rail.delivery.demo?'演练':'实采')+' · '+(waterRoute.active?'有工单':'待命'))
  const qp=pipe.snapshot()
  text('plNow',(qp.demo?'演练':'实采')+' · '+(qp.j?qp.g.phase:'已收 '+qp.p.history.length+' 批'))
  const qx=intake.snapshot()
  text('hxNow',(qx.demo?'演练':'实采')+' · '+(qx.job?qx.job.hold?'制动保位':qx.pose.phase:'暂存 '+qx.held+' kg'))
  text('patrolTotal',watch.warehouse.scans+' 区次')
  text('patrolNow',rail.patrols.map((b,i)=>{
   const record=watch.warehouse.reports[i]
   return 'S0'+b.id+' '+(b.done?'已核对':b.scan>=0?'扫描中':'行进中')+
    (record?' · 指派 S0'+record.id+(record.done?' 已完成':' 执行中'):'')
  }).join('\n'))
  text('scanNow',scanReport(q))
  $('scanBar').value=q.progress
  text('scanTime',q.progress===1?'本轮完成 · 可在 M02 或 O2 重新派工':repair.active?'当前进度 '+Math.floor(q.progress*100)+'%':'前往 M02 或 O2 按 E 派工')
  text('shipNow',$('duty').hidden?(flight.berth?.id||'')+' · '+flight.phase+' · '+flight.power:$('jobText').textContent)
  text('holdNow',stock.cargo+' kg 在艇 · '+stock.ice+' kg 低温仓')
  text('stockNow',stock.rows+' 批 · 净水 '+stock.stockWater+' kg')
 }
 show()
 return now=>{
  if(now-last<120)return
  last=now
  updateWork()
  const hide=flight.phase!=='停泊'
  const noTools=!body.classList.contains('inside')||!$('craftTools').querySelector('button:not([hidden])')
  if($('moreCraft').hidden!==noTools)$('moreCraft').hidden=noTools
  if($('travelKey').hidden!==hide)$('travelKey').hidden=hide
  if(pane&&(pane==='shopDesk'&&$('shopControls').hidden||pane==='orders'&&!body.classList.contains('inside')||special()||pane==='craftTools'&&noTools||$('stores').open||pane==='travel'&&(!body.classList.contains('inside')||hide)))show()
  else refresh()
 }
}
