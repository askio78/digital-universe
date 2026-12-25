import {hadesView} from './hadesView.js'
import {station} from './hadesTransit.js'
import {loadAt,serial,laneTitle,posted,dockBusy,capacity,completeAt} from './hadesLedger.js'
import {stops} from './hadesCargo.js'
import {shipTime} from './shipWatch.js'
import {proof,serviceEnd,serviceStroke} from './hadesSpec.js'
const $=id=>document.getElementById(id)
const put=(el,t)=>{if(el.textContent!==t)el.textContent=t}
const text=(id,t)=>put($(id),t)
const mark=(el,on)=>{if(el.getAttribute('aria-pressed')!==String(on))el.setAttribute('aria-pressed',String(on))}
const all=s=>[...document.querySelectorAll(s)]
const trials=[{}, {add:.048},{trim:10},{add:220},{single:true}]
const trialLabels=['现装与在轨预留','附加 48 kg 对称满载试重','重心后偏 10 m','下挂试重 220 t','单侧拆架 · 禁止带载']
const closed=a=>a===1?'开':a===0?'闭':'动作中'
const fix=(n,k=1)=>n.toFixed(k)
export function hadesDesk({camera,orbit,intake,waterRoute:orders,pressure:dc,person,xport,grid,wake,inside,frame,chooseRoute,guide,live}){
 const view=hadesView(camera,orbit,intake,wake)
 const body=document.body,dock=$('hxDock'),tabs=all('[data-hx-tab]'),pages=all('[data-hx-page]'),seats=all('[data-hx-seat]'),lanes=all('[data-hx-lane]'),loads=all('[data-hx-case]')
 let active=false,selected=-1,lane='I',trial=0,tab=0,confirm='',recent,ledgerKey='',lastTime=-1
 const open=()=>!dock.hidden
 const local=()=>inside()&&station(person)
 const show=(on,focus=false)=>{
  if(on){
   if(!active&&!local())return
   if(!$('drawer').hidden)$('dismiss').click()
   if(!$('dcDock').hidden)$('dcClose').click()
   if(!$('pmDock').hidden)$('pmClose').click()
  }
  dock.hidden=!on;body.classList.toggle('hxOpen',on)
  $('hxToggle').setAttribute('aria-expanded',String(on))
  text('hxToggle',on?'关闭接收台':'接收台')
  if(!on)confirm=''
  if(focus)page(station(person)==='service'?1:0)
  if(active)view.fit()
  lastTime=-1;wake()
 }
 function toggle(on){
  if(active===on){if(on)view.fit(true);return}
  active=on
  body.classList.toggle('hxStudy',on)
  $('hxScene').hidden=$('hxToggle').hidden=!on
  view.toggle(on)
  show(on&&innerWidth>860&&innerHeight>525)
  page(0)
 }
 function page(n){
  tab=n;confirm=''
  tabs.forEach((b,i)=>mark(b,n===i))
  pages.forEach((p,i)=>p.hidden=n!==i)
  $('hxScroll').scrollTop=0;text('hxMessage','')
  lastTime=-1;wake()
 }
 function notify(t=''){text('hxMessage',t);lastTime=-1;wake()}
 function go(id){
  show(false)
  if(active)frame('all')
  chooseRoute(id)
  const q=guide.view()
  if(!q?.arrived&&!q?.block)guide.toggle()
 }
 $('hxToggle').onclick=()=>show(!open())
 $('hxClose').onclick=()=>show(false)
 $('hxLocal').onclick=()=>show(!open(),true)
 $('hxBack').onclick=()=>frame('all')
 $('hxWalk').onclick=()=>go('had1')
 $('hxEgress').onclick=()=>go('shelter')
 $('hxDamage').onclick=()=>{
  show(false)
  if(active)frame('pressure')
  $('dcRemote').click()
  if($('dcDock').hidden)$('dcToggle').click()
  const select=$('dcZone')
  select.value=dc.s.id||'HAD';select.dispatchEvent(new Event('change'))
 }
 tabs.forEach((b,i)=>b.onclick=()=>page(i))
 seats.forEach((b,i)=>b.onclick=()=>{
  selected=i;view.selectSeat(i);confirm='';notify()
  if(active)view.select('dock')
 })
 lanes.forEach(b=>b.onclick=()=>{lane=b.dataset.hxLane;confirm='';notify()})
 function training(on,reset=false){
  const fresh=!orders.training.state.bLine&&!orders.training.rows().some(r=>r.sent)
  const seeded=on&&(reset||fresh)
  if(!orders.use(on,seeded?'hades':false)){notify('仍有工单。请等待归位或复通后再切换。');return}
  selected=-1;lane='I';confirm=''
  if(seeded&&active)view.select('dock')
  notify()
 }
 $('hxDemo').onclick=()=>training(true)
 $('hxRestock').onclick=()=>{
  if(confirm==='demo')training(true,true)
  else{confirm='demo';notify('仅重置本页演练用水、回运和暂存记录。')}
 }
 $('hxReal').onclick=()=>training(false)
 $('hxStart').onclick=()=>{
  const j=intake.job()
  if(j){
   if(j.hold)intake.resume()
   else intake.brake()
  }else if(!orders.state.demo&&confirm!=='real'){
   confirm='real';notify('已封存的实采箱保留在 X02，后续处理待审。');return
  }else if(intake.start(selected,lane)){
   if(active)view.select('trace')
   confirm=''
  }
  notify(intake.error)
 }
 $('hxB1Send').onclick=()=>{
  orders.sendCross()
  orders.state.lineView=''
  notify(!intake.line()?.trip?'请检查配送、W06 及 B1 剩余库存。':'')
 }
 $('hxCheck').onclick=()=>{
  const t=intake.inspection
  if(t)t.hold?intake.resume():intake.brake()
  else if(intake.inspect()&&active)view.select('trace')
  confirm='';notify()
 }
 $('hxAccept').onclick=()=>{intake.authorize();notify()}
 $('hxAlarm').onclick=()=>{intake.sealTest();notify()}
 $('hxPower').onclick=()=>{
  if(grid.s.isolated.has('hades')||confirm==='power'){
   grid.isolate('hades');confirm=''
  }else confirm='power'
  notify()
 }
 loads.forEach((b,i)=>b.onclick=()=>{
  if(i===trial)return
  trial=i;intake.setTrial(trials[trial]);notify()
 })
 $('hxReport').onclick=()=>{
  const q=intake.snapshot()
  const data={version:'0.45.0',station:'HAD-01',units:'kg, ship seconds, kN, kN m',demo:q.demo,
   mass:{p01:q.piped,m02:q.free,b1:q.transit,seated:q.received,rail:q.moving,held:q.held,total:(intake.data().recovered||[])[4]||0},
   boxes:q.line||{loads:[]},carriage:q.pose,inspection:q.inspection,checks:q.checks,sealAlarm:q.alarm,pressure:dc.state('HAD').p,emergency:dc.s.shelter,
   feeder:grid.s.feeds.hades,assumptions:{...proof,...q.trial},check:q.load,events:q.events}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='Olympus-HAD-01-'+(q.demo?'demo':'live')+'.json'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 const resetKey=()=>{confirm='';lastTime=-1;wake()}
 document.addEventListener('pointerdown',e=>{
  if(!open()||e.target.closest('#hxDock,#hxToggle,#hxLocal,#fold,#hxAngles,#hxNav'))return
  if(!active||e.target.closest('#quick'))show(false)
 },true)
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||body.classList.contains('folded'))return
  if(e.code==='Escape'&&(open()||active)){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)open()?show(false):frame('all')
  }else if(active&&e.code==='KeyR'){
   if(!e.repeat)view.select(view.mode())
  }else if(open()&&['KeyN','KeyO','KeyJ','KeyK'].includes(e.code)){
   show(false)
  }
 },true)
 function ledger(q,total){
  const k=[total,q.piped,q.demo,q.transit,q.received,q.moving,q.held,q.job?.id,q.events[0]?.text].join('/')
  if(k===ledgerKey)return
  ledgerKey=k
  const sum=q.piped+q.free+q.transit+q.received+q.moving+q.held
  text('hxBalance',sum+' / '+total+' kg'+(total===sum?' · 守恒':' · 请停机'))
  text('hxLedger','M02 可发 '+q.free+' kg　·　B1 在途 '+q.transit+' kg\n原座 '+q.received+' kg　·　在轨 '+q.moving+' kg　·　暂存 '+q.held+' kg\nP-01 独立领料 '+q.piped+' kg · HAD-01 未处理或排放。')
  const row=(str,kind)=>{const el=document.createElement('div');el.dataset.row=kind;el.textContent=str;return el}
  $('hxRows').replaceChildren(...(q.store.length?q.store.map(b=>row(serial(b.id)+'　  '+laneTitle[b.lane]+'   '+b.lane+'0'+(b.index+1)+'　'+b.kg+' kg',b.lane)):[row('I / Q    暂无封存箱','I')]))
  text('hxLog',q.events.slice(0,10).map(e=>shipTime(e.at)+'  '+(e.demo?'演练':'实采')+'  '+e.text).join('\n')||'等待第一项操作')
 }
 function safety(q){
  const d=q.pose?.doors||[0,0,0,0],load=q.load,res=dc.s.shelter
  const t=q.inspection
  text('hxTool',t?(t.hold?stops[t.hold]:q.tool.phase):q.job?'转交占用':q.checks?'复测通过 × '+q.checks:'密封件已回座')
  text('hxCheckNote',t?fix(t.t)+' / '+serviceEnd+' s　·　抽出 '+fix(q.tool.dy,2)+' / '+fix(serviceStroke,2)+' m\n双闸封堵，禁止接箱。B1 独立运行。':'双闸封闭后，在 LC-01 内向上抽出 0.84 m，复位后检漏。仅检查侧取密封件，保留原座。')
  text('hxCheck',t?t.hold?'核对并恢复检修':'制动保位':'空轨抽换自检 · 12 s')
  $('hxCheck').disabled=!!q.job||!!q.why&&(!t||!!t.hold)
  text('hxLock',q.alarm?'密封报警':q.pose?.test?'检漏 '+Math.round(100*q.pose.test)+'%':'两端互锁')
  text('hxDoors','输出盒　'+closed(d[0])+' / '+closed(d[1])+'　　 接收室　'+closed(d[2])+' / '+closed(d[3])+'\nHAD-01　'+fix(dc.state('HAD').p)+' kPa　　 G01　'+fix(dc.state('G01').p)+' kPa')
  text('hxAccept',intake.accept?'暂停新收':'恢复接收')
  text('hxAlarm',intake.alarm?'复测并消警':'密封故障演练')
  text('hxPower',grid.s.isolated.has('hades')?'合上 X02 支路':confirm==='power'?'确认隔离支路':'隔离 X02 支路')
  const feed=grid.s.feeds.hades?.actual||0
  text('hxGrid','二级支路　'+(grid.held('hades')||fix(feed,2)+' MW')+'　·　余热 '+fix(feed*.86,3)+' MW\n制动后核对箱号、位置、压差和容量，需人工复通。')
  loads.forEach((b,i)=>mark(b,i===trial))
  text('hxMargin',load.safe?'试算通过':'停止带载')
  $('hxMargin').classList.toggle('hxBad',!load.safe)
  text('hxProof',trialLabels[trial]+'　·　'+fix(load.total,3)+' t\n前 / 后反力 '+(q.trial.single?'单侧 '+fix(load.force):fix(load.front)+' / '+fix(load.rear))+' kN')
  text('hxArms','最大弯矩 '+fix(load.bending)+' kN·m\n横向质量矩 '+fix(load.moment)+' t·m　·　右移 '+fix(load.offset,3)+' m')
  text('hxRescue',xport.cars.map(c=>c.id+' '+(xport.reason(c)?'停用':c.trip?'运行':fix(c.y)+' m')).join('　')+'\n四人独立保障 '+Math.ceil(res.air)+' s　·　'+fix(res.battery,2)+' MJ　·　'+(res.beacon?'信标已发':'待命'))
 }
 function transfer(q){
  const {job:j,line,trip}=q,count=q.loads.length
  if(j){selected=j.seat;lane=j.lane}
  else if(!loadAt(line,selected))selected=posted(line)[0]?.seat??-1
  const noRoom=count>=4
  const seatsAt=posted(line)
  text('hxCount',count+' / 4　·　'+q.received+' kg')
  seats.forEach((b,i)=>{
   const kg=loadAt(line,i)
   const r=seatsAt.find(o=>o.seat===i)
   put(b,'0'+(i+1)+'\n'+(kg?kg+' kg':trip&&q.seat===i?'预留':'空闲'))
   b.disabled=!!j||!kg
   b.title=kg?serial(r.id)+' · 第 '+(i+1)+' 座':''
   mark(b,i===selected&&!!kg)
  })
  for(const b of lanes){
   const id=b.dataset.hxLane,used=id==='I'?q.industrial:q.quarantine
   put(b,laneTitle[id]+' '+used+'/'+capacity)
   b.disabled=!!j||used===capacity
   mark(b,id===lane)
  }
  const fail=j?q.why:intake.block(selected,lane)
  const button=$('hxStart')
  button.disabled=j?!!intake.error||!!j.hold&&!!fail:!!fail
  put(button,j?(j.hold?'核对并人工复通':'制动保位'):(confirm==='real'?'确认实采转交':selected<0?'等待 B1 签收':'侧取 0'+(selected+1)+' 座  →  '+laneTitle[lane]))
  text('hxReason',fail||(j?j.hold?'故障已清除 · 请核对后复通':'保持密封 · 离岗后继续按舰时作业':selected>=0?serial(seatsAt.find(o=>o.seat===selected).id)+' · 核对通过。第 5 秒脱座，第 12 秒释放 B1。':''))
  text('hxB1',trip?(trip.paused?'暂停':orders.state.lineHold||'运行中')+' '+Math.floor(trip.t)+' / 64 s':'原吊具已归位')
  text('hxCargo','M02 可发 '+q.free+' kg　·　B1 在途 '+q.transit+' kg\nHAD-01 在轨 '+q.moving+' kg　·　暂存 '+q.held+' kg')
  $('hxB1Send').disabled=!trip&&(dockBusy(line)||noRoom||!q.free||!!grid.held('line')||!!live.returning||!!live.busy||!!live.processing)
  text('hxB1Send',trip?(trip.paused?'继续 B1':'暂停 B1'):dockBusy(line)?'密封输出盒占用':noRoom?'四座已满 · 先取走一箱':q.free?'由 M02 补发 '+Math.min(q.free,4)+' kg':'M02 等待浓液入柜')
  const busy=orders.active||live.busy||!!q.inspection
  $('hxDemo').disabled=!!busy||q.demo
  $('hxReal').disabled=!!busy||!q.demo
  $('hxRestock').hidden=!q.demo
  $('hxRestock').disabled=!!busy
  text('hxRestock',confirm==='demo'?'确认清空本页演练并重置':'重置四箱演练')
  text('hxDemo',q.demo?'演练中':orders.training.rows().some(r=>r.sent)?'继续上次演练':'载入四箱演练')
  mark($('hxReal'),!q.demo);mark($('hxDemo'),q.demo)
  $('hxDemo').classList.toggle('hxPrimary',!q.demo&&!count)
  text('hxGuide',q.demo?'独立演练。四箱已签收，M02 另留一箱供补发。可选任意原座，转交需 54 舰秒。':'实采沿用原库存。若尚无来箱，可先载入四箱演练。首次实采转交会另存新版库存。')
 }
 function refresh(now){
  const at=local()
  $('hxLocal').hidden=!at||at==='shelter'
  if(!active&&open()&&!at)show(false)
  if(!active&&!open())return
  if(lastTime>0&&now-lastTime<100)return
  lastTime=now
  const q=intake.snapshot(),j=q.job,mode=q.demo?'演练':'实采'
  if(recent?.job?.id!==j?.id||recent?.demo!==q.demo||recent?.line!==q.line)resetKey()
  recent=q
  const msg=q.inspection?q.inspection.hold?stops[q.inspection.hold]:q.tool.phase:j?(j.hold?stops[j.hold]:q.pose.phase):q.store.length?'已封存 '+q.store.length+' 箱':q.received?'等待核对':'等待来箱'
  text('hxFlag',mode+'　/　'+(q.why?'闭锁':'HAD-01'))
  $('hxFlag').classList.toggle('hxBad',!!q.why)
  text('hxNote',q.inspection?'LC-01　'+msg+'　·　'+fix(q.tool.dy,2)+' m　 /　双端封堵':j?serial(j.id)+'　'+msg+'　·　'+fix(j.t)+' / 54 s':'LC-01　在座 '+q.received+' kg　 /　HAD-01　暂存 '+q.held+' kg　 /　'+fix(dc.state('HAD').p)+' kPa')
  if(!open())return
  text('hxSource',q.demo?'演练　/　独立库存':live.saved()?'实采　/　本地保存':'实采　/　请导出库存')
  text('hxPhase',msg)
  $('hxPhase').classList.toggle('hxBad',!!j?.hold||!!q.why)
  text('hxTime',q.inspection?fix(q.inspection.t)+' / 12 s':j?fix(j.t)+' / 54 s':grid.held('hades')||'二级供电')
  $('hxBar').value=q.tool?q.tool.fraction*completeAt:j?.t??(q.store.length?completeAt:0)
  text('hxState',q.inspection?'侧取盒检修　·　安全页可制动与复通':j?serial(j.id)+'　'+j.kg+' kg　·　'+laneTitle[j.lane]+' '+(j.index+1)+' 位':q.why||(!q.accept?'暂停新箱接收':q.store.length?serial(q.store.at(-1).id)+' 已锁位 · '+q.held+' kg 暂存':q.demo?'选定下方任一座位进行侧取':'B1 原座签收后，密封箱分流至工业或隔离暂存位。'))
  if(tab===0)transfer(q)
  if(tab===1)safety(q)
  if(tab===2)ledger(q,intake.data().recovered?.[4]||0)
 }
 return {toggle,open,show,refresh,render:view.render,draw(){if(active)view.draw(intake.snapshot())},
  local(){const at=local();if(!at)return false
   if(at==='shelter')$('dcRemote').click()
   else show(!open(),true)
   return true
  }}
}
