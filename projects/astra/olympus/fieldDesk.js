import {here,jobs,label} from './hangars.js'
import {serviceReport} from './shipWatch.js'
import {inShop} from './maintenance.js'
import {drop} from './cargoDeck.js'

const $=id=>document.getElementById(id)
export function fieldLocation(p,boat,inside,outside){
 if(!inside||outside||boat.pilot())return null
 if(here(p)&&Math.abs(p.x-285.5)<5&&Math.abs(Math.abs(p.z)-43.5)<2.12)
  return {shop:Math.sign(p.z)}
 if(p.y===0&&(inShop(p)&&p.z>=-27.5||boat.inWing()&&boat.wing.depth>=drop+4.67))return {line:true}
 return null
}
export function fieldDesk({person,boat,lock,monitor,mission,waterRoute,inside,wake}){
 const {desk}=boat
 const current=()=>fieldLocation(person,boat,inside(),lock.outside())
 const busy=()=>!!monitor.duty()||mission.active()
 const buttons=jobs.map((job,i)=>{
  const btn=document.createElement('button')
  btn.textContent=job;btn.dataset.stay='';btn.dataset.service=i
  btn.onclick=()=>{
   const side=current()?.shop
   if(side&&!busy()&&desk.service(side,i)){refresh();wake()}
  }
  $('serviceJobs').append(btn)
  return btn
 })
 $('localPower').onclick=()=>{
  const side=current()?.shop
  if(!side||busy())return
  const w=desk.shop(side)
  w.power=!w.power;refresh();wake()
 }
 $('localLine').onclick=()=>{
  if(!current()?.line)return
  if($('orders').hidden)$('ordersKey').click()
  waterRoute.openCross();wake()
 }
 function refresh(){
  const spot=current(),side=spot?.shop
  $('localLine').hidden=!spot?.line
  $('shopControls').hidden=!side
  if(!side||$('shopDesk').hidden)return
  const w=desk.shop(side),off=busy()
  $('serviceSide').textContent=label(side)+'通高机务间 · '+(person.y>35?'上层':'下层')+'观察廊'
  $('serviceState').textContent=serviceReport(w)
  $('serviceMeter').value=w.progress
  buttons.forEach((button,i)=>{
   button.disabled=!!w.feed||off||!desk.s.parked||w.task>=0||!w.power||w.dirty&&i!==2
  })
  $('localPower').textContent=w.power?'机务断电':'机务复电'
  $('localPower').disabled=off
  $('serviceTip').textContent=w.feed?w.feed+' · 机务制动，检查配电。':off||!desk.s.parked?'信使号作业中，等待停靠。':
   !w.power?'断电制动，复电后从当前进度继续。':w.task>=0?'相邻列已联锁。可离开，在舰况查看进度。':
   w.dirty?'救援演练已结束，清洁后恢复相邻泊位。':'与总装调度台共用作业记录。演练不改变实采库存。'
 }
 return {refresh}
}
