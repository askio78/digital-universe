import {dockBusy,occupied} from './hadesLedger.js'
import {inspect09,launch,manifest,pose,seal,end,advance,limit,span} from './crossLine.js'
const $=id=>document.getElementById(id)
export function crossPanel(state,live,monitor,source,stock,wake){
 let time=0,rate=1,error='',last='',record
 const data=()=>source().state
 const blocked=()=>dockBusy(data().bLine)||live.processing||live.busy||monitor.active()||!!data().order||!!state.collect
 function load(){
  const {trip,seat,accepted,free}=manifest(data())
  if(record!==data().bLine){
   record=data().bLine;time=trip?.t||0;error='';state.lineView=''
   live.lineBusy=!!trip
   live.returning=!!trip||!!state.collect
   if(trip)live.refresh()
  }
  state.receipts=occupied(record);state.accepted=accepted;state.cabinet=free;state.nextSeat=seat
  state.line=trip?pose(time,seat):null
  last=''
 }
 function show(){
  if($('crossControls').hidden)return
  const {loads,trip,received,transit,free,moving,held}=manifest(data()),p=state.line
  const id=[error,moving,held,state.lineHold,loads.length,trip?.paused,free,p?.phase,p?.metres.toFixed(1),Math.floor(time*5),state.lineView,blocked(),rate,state.demo].join('/')
  if(last===id)return
  last=id
  $('crossPhase').textContent=error||(trip?.inspection?'09 联检 · 原位锁车':trip&&state.lineHold?'制动 · '+state.lineHold:trip?(trip.paused?'暂停 · ':'')+p.phase:loads.length?'空车已归位 · 可交 HAD-01':'M02 → LC-01　封存浓液')
  $('crossBar').value=trip?time/end:loads.length?1:0
  $('crossNote').textContent=trip?'B1-0'+(p.i+1)+'　'+trip.kg+' kg　/　'+(time<seal?'载货':'已签收')+'\n距 M02 '+p.metres.toFixed(1)+' m　·　余 '+Math.ceil((end-time)/rate)+' 秒':
   '独立支线　'+span.toFixed(1)+' m　/　每箱 ≤ 4 kg'
  $('crossLedger').textContent='M02 可发　'+free+' kg　　途中　'+transit+' kg\nLC-01 在座　'+received+' kg　　占用　'+loads.length+' / '+limit+(moving||held?'\nX02 在轨 '+moving+' kg · 暂存 '+held+' kg':'')
  $('crossMode').textContent=state.demo?'演练 · 独立库存':live.saved()?'实采 · 自动保存进度':'实采 · 仅本页有效'
  $('crossSlots').replaceChildren(...Array.from({length:limit},(_,i)=>{
   const el=document.createElement('span')
   el.className=state.receipts[i]?'filled':p?.i===i?'held':''
   el.textContent='B1-0'+(i+1)+'\n'+(state.receipts[i]?state.receipts[i]+' kg':p?.i===i?'预留':'空闲')
   return el
  }))
  $('crossStart').disabled=!!trip?.inspection||!!error||!trip&&(!!blocked()||!free||loads.length===limit)
  $('crossStart').textContent=trip?.inspection?'09 号通行台复核原批':error?'请刷新库存':trip?trip.paused?'继续回运':'暂停回运':dockBusy(record)?'等待侧取盒关门':blocked()?'等待其他作业结束':loads.length===limit?'接收间已满 · 等待再处理':free?'发运一箱 · '+Math.min(free,4)+' kg':'先派 W06 将 M02 浓液入柜'
  $('crossRate').textContent=rate+'×'
  for(const b of $('crossCams').children)b.setAttribute('aria-pressed',String(state.lineView===b.dataset.cam))
 }
 function commit(next){
  if(!state.demo)live.unchanged()
  record=data().bLine=next
  live.returning=live.lineBusy=!!next.trip
  if(!state.demo)live.write()
  live.refresh();wake()
 }
 function update(t){
  const next=advance(record,t)
  const receipt=next.loads!==record.loads
  commit(next)
  if(!next.trip)state.lineView=''
  if(receipt||!next.trip)stock()
 }
 function tick(dt){
  const trip=record?.trip
  if(trip&&!trip.paused&&!error){
   time=Math.min(end,time+dt*rate)
   if(Math.floor(time)!==Math.floor(trip.t)){
    try{update(time)}catch(e){error=e.message;time=trip.t}
   }
   if(record.trip)state.line=pose(time,manifest(data()).seat)
  }
  show()
 }
 function inspect(hold){
  if(error||!record||record!==data().bLine)return false
  try{
   const next=inspect09(record,time,hold)
   if(!next||!hold&&(blocked()||state.lineHold||manifest(data()).free<0))return false
   commit(next);last='';show();return true
  }catch(e){error=e.message;show();return false}
 }
 function send(){
  if(error||record?.trip?.inspection||blocked())return
  try{
   if(record?.trip){
    const trip={...record.trip,t:time,paused:!record.trip.paused}
    commit({...record,trip})
   }else{
    commit(launch(data()));time=0;state.follow=false;state.lineView='track';stock()
   }
  }catch(e){error=e.message}
  show();wake()
  if(innerWidth<800&&record?.trip&&!record.trip.paused&&!error)$('dismiss').click()
 }
 $('crossStart').onclick=send
 $('crossRate').onclick=()=>{rate=rate===1?2:rate===2?4:1;show()}
 for(const b of $('crossCams').children)b.onclick=()=>{
  state.lineView=b.dataset.cam;state.follow=false;show();wake()
 }
 return {load,tick,show,send,inspect,draw:()=>record?.trip&&!record.trip.paused&&!error?rate:0}
}
