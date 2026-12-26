import {pilotView} from './pilotView.js'
import {bore,spec,fixed,reasons,kg,serial,duration} from './pilotLedger.js'
import {personnel,stroke} from './pilotSpec.js'
import {shipTime} from './shipWatch.js'
import {dockBusy} from './hadesLedger.js'

const $=id=>document.getElementById(id)
const all=s=>[...document.querySelectorAll(s)]
const text=(id,t)=>{const b=$(id);if(b.textContent!==t)b.textContent=t}
const mark=(el,on)=>{if(el.getAttribute('aria-pressed')!==String(on))el.setAttribute('aria-pressed',String(on))}
const mass=g=>kg(g)+' kg'
const receipt=r=>serial(r.first)+'　'+r.kg+' → '+mass(r.kg*1000-spec.tail-r.sample)+'　·　样 '+r.sample+' g'
const name={send:'泵送',store:'换盒',proof:'试压',service:'检修'}

export function pilotDesk({camera,orbit,pipe,orders,grid,live,position,inside,wake,frame,chooseRoute,guide}){
 const view=pilotView(camera,orbit,wake),body=document.body,dock=$('plDock')
 const tabs=all('[data-pl-tab]'),pages=all('[data-pl-page]'),amounts=all('[data-pl-kg]'),signals=all('[data-pl-fault]')
 let active=false,tab='send',amount=4,armed='',last=-1,notice='',prior
 const open=()=>!dock.hidden
 function local(){
  if(!inside())return ''
  const p=position(),graph=guide.current()
  for(const id of personnel){
   const node=graph.nodes.get(id)
   if(p.plane===node.plane&&Math.hypot(p.x-node.x,p.z-node.z)<1.12)return id
  }
  return ''
 }
 const notify=(t='')=>{notice=t;last=-1;wake()}
 function page(id){
  tab=id;armed=''
  tabs.forEach(el=>mark(el,el.dataset.plTab===tab))
  pages.forEach(el=>el.hidden=el.dataset.plPage!==tab)
  $('plScroll').scrollTop=0;notify()
 }
 function show(on){
  if(on){
   if(!active&&!local())return
   for(const [panel,close] of [['drawer','dismiss'],['dcDock','dcClose'],['pmDock','pmClose'],['hxDock','hxClose']]){
    if(!$(panel).hidden)$(close).click()
   }
  }
  armed='';dock.hidden=!on
  body.classList.toggle('plOpen',on)
  $('plToggle').setAttribute('aria-expanded',String(on))
  text('plToggle',on?'关闭控制台':'固定管控制台')
  if(active)view.fit()
  notify()
 }
 function toggle(on){
  if(active===on){if(on)view.fit();return}
  active=on
  body.classList.toggle('plStudy',on)
  $('plScene').hidden=$('plToggle').hidden=!on
  view.toggle(on)
  if(on)page('send')
  show(on&&innerWidth>910&&innerHeight>525)
 }
 function go(id){
  show(false)
  if(active)frame('all')
  chooseRoute(id)
  const q=guide.view()
  if(!q?.arrived&&!q?.block&&!guide.walking)guide.toggle()
 }
 function confirmOnce(key,warning,fn){
  if(armed!==key){armed=key;notify(warning);return}
  armed='';fn()
 }
 function use(demo,reset=false){
  const fresh=!orders.training.state.bLine&&!orders.training.state.pilot&&!orders.training.rows().some(r=>r.sent)
  if(!orders.use(demo,demo&&(fresh||reset)?'pilot':false)){
   notify('仍有作业未结束，请先检查工单或复通。');return
  }
  prior=null;amount=4;armed='';$('plSample').checked=false
  page('send')
 }
 function run(fn){
  armed=''
  notify(fn()?'':pipe.snapshot().events[0]?.text||'请先检查联锁与余量')
 }
 const opts=()=>({kg:amount,sample:$('plSample').checked})
 function openHere(){
  if(!local())return false
  if(!open())page(pipe.job()?.hold?'safe':'send')
  show(!open());return true
 }
 $('plWalk').onclick=()=>go('shopWater')
 $('plReach').onclick=()=>go('B1')
 $('plOther').onclick=()=>go(local()==='B1'?'shopWater':'B1')
 $('plPlan').onclick=()=>{frame('poseidon');$('pipeTrial').click()}
 $('plHome').onclick=()=>frame('all')
 $('plToggle').onclick=()=>show(!open())
 $('plClose').onclick=()=>show(false)
 $('plLocal').onclick=openHere
 tabs.forEach(el=>el.onclick=()=>page(el.dataset.plTab))
 amounts.forEach(el=>el.onclick=()=>{amount=Number(el.dataset.plKg);armed='';notify()})
 $('plSample').onchange=()=>{armed='';notify()}
 $('plDemo').onclick=()=>use(true)
 $('plReal').onclick=()=>use(false)
 $('plRestock').onclick=()=>confirmOnce('reset','再次点击重置本次演练的水务、B1、管输及 X02 记录。',()=>use(true,true))
 $('plProof').onclick=()=>run(()=>pipe.start('proof'))
 $('plSend').onclick=()=>{
  const fn=()=>run(()=>pipe.start('send',opts()))
  if(orders.state.demo)fn()
  else confirmOnce('real','请再次确认批次。实采将锁定 M02 的 '+amount+' kg 浓液。',fn)
 }
 $('plStore').onclick=()=>run(()=>pipe.start('store'))
 $('plService').onclick=()=>run(()=>pipe.start('service'))
 $('plStop').onclick=()=>{run(()=>pipe.brake());page('safe')}
 $('plClear').onclick=()=>run(()=>pipe.signal(''))
 $('plVerify').onclick=()=>run(()=>pipe.recheck())
 $('plResume').onclick=()=>run(()=>pipe.resume())
 signals.forEach(el=>el.onclick=()=>run(()=>pipe.signal(el.dataset.plFault)))
 $('plB1').onclick=()=>{
  const fn=()=>{armed='';orders.sendCross();notify(pipe.snapshot().m.trip?'':'未发箱，请检查库存与 B1 调度。')}
  if(orders.state.demo)fn()
  else confirmOnce('box','将使用另一个实采批次，再次点击确认发送。',fn)
 }
 $('plReport').onclick=()=>{
  const q=pipe.snapshot()
  const payload={version:'0.48.0',mode:q.demo?'training':'live',station:'P-01',units:'g / s / kPa, kg for issued and B1',
   lengthM:Number(fixed.length.toFixed(2)),limits:spec,receipts:q.p,grams:q.b,b1:q.m,readings:q.g,alarm:q.alarm,
   feeder:grid.s.feeds.pilot,events:q.events.filter(e=>e.demo===q.demo)}
  const a=document.createElement('a')
  a.download='Olympus-P01-'+(q.demo?'training':'live')+'.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 document.addEventListener('pointerdown',e=>{
  if(!open()||e.target.closest('#plDock,#plLocal,#plToggle,#fold,#plBottom'))return
  if(!active||e.target.closest('#quick'))show(false)
 },true)
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||body.classList.contains('folded'))return
  if(e.code==='Escape'&&(active||open())){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)open()?show(false):frame('all')
  }else if(active&&e.code==='KeyR'&&!e.repeat)view.reset()
  else if(open()&&['KeyN','KeyO','KeyJ','KeyK','KeyY','KeyE'].includes(e.code))show(false)
 },true)
 function journal(q){
  const {m,b,p}=q
  const total=pipe.data().recovered?.[4]||0
  const sum=(m.free+m.accepted+m.transit)*1000+b.source+b.line+b.pending+b.tail+b.sample+b.received+b.stored+b.tails+b.samples
  text('plBalance',kg(sum)+' / '+total+' kg'+(sum===total*1000?' · 守恒':' · 异常'))
  text('plLedger',[
   'M02 可发 '+m.free+' kg　·　B1 在途 '+m.transit+' kg',
   '在座 '+m.received+' kg　·　侧取 '+m.moving+' kg　·　暂存 '+m.held+' kg',
   '源端锁定 '+mass(b.source)+'　·　在管 '+mass(b.line),
   '待签收 '+mass(b.pending)+'　·　样品 '+mass(b.samples+b.sample),
   '收残 '+mass(b.tails+b.tail)+'　·　已签收 '+mass(b.received+b.stored),
   '其中接收盒 '+mass(b.received)+'　·　封存 '+mass(b.stored)
  ].join('\n'))
  text('plRinse','剩余 '+mass(b.rinseLeft)+'　·　已回收 '+mass(b.rinseReturn)+'\n不接净水，不排入 X02。')
  text('plReceipts',p.history.slice().reverse().map(receipt).join('\n')||'尚无管输签收')
  text('plEvents',q.events.filter(e=>e.demo===q.demo).slice(0,10).map(e=>shipTime(e.at)+'　'+e.text).join('\n')||'尚无本次舰时记录')
 }
 function safe(q){
  const {demo,g,j,b}=q
  $('plFaultNote').hidden=demo;$('plFaults').hidden=!demo
  signals.forEach(el=>{el.disabled=!!q.alarm;mark(el,el.dataset.plFault===q.alarm)})
  $('plClear').disabled=!q.alarm
  text('plGuards','二级支路　'+(grid.held('pilot')||'可用')+'　·　热控 '+grid.s.temperature.toFixed(1)+' K\n'+
    '压差 '+g.dp.toFixed(0)+' kPa　·　'+(q.cause?reasons[q.cause]:q.ready?'复验通过':q.certified?'密封合格':'检漏待核验')+
    '　·　'+(q.p.proofs?'试压 '+q.p.proofs+' 次':'未试压'))
  $('plService').disabled=!!pipe.block('service')
  text('plStroke',b.received?'接收盒内有液体，请先在批次页隔离封存。':
   '泵组 '+(g.stroke*stroke.feed).toFixed(2)+' m　·　V2 '+(g.stroke*stroke.drain).toFixed(2)+' m　·　接收盒 '+(g.stroke*stroke.receiver).toFixed(2)+' m\n回装 '+q.p.checks+' 次'+(j?.kind==='service'?'　·　'+g.phase:''))
  text('plDesign','仿真内径 '+(bore*1000).toFixed(3)+' mm。额定 '+spec.rate+' g/s，试压 '+spec.proof+' kPa，保压 6 s，允许压降 '+spec.lossLimit+' kPa。接收盒 8 kg。试验套件含 32 kg 独立冲洗剂。\n保留 B1 四座与 X02 盲板。与 B1 的设计静距 2.016 m。原位加宽、联通 X02 和旋转接头另审。')
 }
 function batch(q){
  const {demo,j,m,b,p}=q
  const busy=orders.active
  $('plDemo').disabled=demo||busy;$('plReal').disabled=!demo||busy
  $('plRestock').hidden=!demo;$('plRestock').disabled=busy
  text('plRestock',armed==='reset'?'确认重置演练':'重置演练')
  text('plDemo',demo?'演练中':orders.training.rows().some(r=>r.sent)?'继续演练':'载入 16 kg 演练')
  text('plTip',demo?'共用演练柜，不写入实采。试压合格后方可泵送。':!m.free?'实采需先由 W06 将 M02 浓液入柜。也可先载入独立演练。':'使用实采库存。首次操作另存 V3，旧代库存独立保留。')
  text('plFree',m.free+' kg');text('plTank',kg(b.received)+' / 8 kg')
  for(const el of amounts){
   mark(el,Number(el.dataset.plKg)===(j?.kg||amount))
   el.disabled=!!j
  }
  $('plSample').disabled=!!j
  if(j?.kind==='send')$('plSample').checked=!!j.sample
  const target=j?.kg?j.kg*1000-j.sample-spec.tail:amount*1000-Number(opts().sample)*spec.sample-spec.tail
  text('plTarget','预计签收 '+mass(target))
  const why=pipe.block('send',opts())
  text('plBatch',j?.kg?serial(j.first)+' 已领 '+j.kg+' kg　·　待收 '+mass(b.pending)+'　·　已收残 '+mass(b.tail):
   j?'当前工单结束前禁止改派。':why||'介质合格 · 预留 '+mass(target)+' · 另收残 '+mass(spec.tail))
  $('plProof').disabled=!!j||!!q.cause
  $('plProof').classList.toggle('plAction',!q.certified)
  text('plProof',q.certified?'✓ 试压合格 · 可重新检漏':'检漏与试压 · 12 s')
  $('plSend').disabled=!!why
  text('plSend',armed==='real'?'确认实采领料':j?.kg?'本批已锁定':(demo?'演练泵送':'核批并泵送')+' · '+amount+' kg')
  $('plStore').disabled=!!j||!b.received||!!q.cause
  text('plSeats','在座 '+m.loads.length+' / 4')
  text('plB1State',m.trip?('第 '+m.trip.t.toFixed(0)+' 舰秒　·　'+(m.trip.t<40?'在途 '+m.trip.kg+' kg':'已签收 · 返空')+(m.trip.paused?' · 已暂停':'')):
   '第 40 舰秒签收，64 秒归位。'+(m.loads.length===4?'原座已满，请先侧取。':''))
  const held=grid.held('line')
  $('plB1').disabled=!!held||!m.trip&&(!m.free||dockBusy(pipe.data().bLine)||m.loads.length===4||!!live.returning||!!live.busy||!!live.processing)
  text('plB1',held|| (m.trip?m.trip.paused?'继续 B1':'暂停 B1':!m.free?'等待 M02 入柜':armed==='box'?'确认实采箱运':'另发 B1 · '+Math.min(4,m.free)+' kg'))
 }
 function refresh(now){
  const at=local()
  $('plLocal').hidden=!at
  if(!active&&!at&&open())show(false)
  if(!active&&!open())return
  if(last>0&&now-last<100)return
  last=now
  const q=pipe.snapshot(),{j,b,g,p,demo}=q
  const key=[demo,j?.kind,j?.hold,q.alarm,q.cause,q.test!==null,q.ready,q.m.free,q.m.trip?.kg].join('/')
  if(prior&&prior!==key){armed='';notice=''}
  prior=key
  const phase=j?g.phase:reasons[q.cause]||(q.certified?'试压合格 · 可送液':'干态待检')
  const time=q.test!==null?q.test.toFixed(1)+' / 12 s':j?j.t.toFixed(1)+' / '+duration(j)+' s':p.history.length+' 批已收'
  const label=demo?'演练':'实采'
  text('plTag',label+'　/　'+(q.cause||j?.hold?'隔离':j?name[j.kind]:'待命'))
  $('plTag').classList.toggle('plBad',!!q.cause||!!j?.hold)
  text('plReadout',phase+'　·　'+g.pressure.toFixed(0)+' kPa　/　'+g.feed+' g/s　·　'+time)
  if(!open())return
  text('plSource',label+'　/　'+(demo?'独立库存':live.saved()?'本地存档':'请导出库存'))
  text('plStation',at==='B1'?'LC-01 · 密封接收窗':at?'M02 · 工具水站':'固定试验管　P-01')
  text('plPhase',phase);text('plTime',time)
  $('plPhase').classList.toggle('plBad',!!j?.hold||!!q.cause)
  $('plBar').value=j?g.progress:q.certified?1:0
  text('plV1',g.v1?'V1 开':'V1 闭');text('plV2',g.v2?'V2 开':'V2 闭')
  text('plInLine','在管 '+mass(b.line))
  $('plValveOne').setAttribute('fill',g.v1?'#80e4cd':'#8296aa')
  $('plValveTwo').setAttribute('fill',g.v2?'#80e4cd':'#8296aa')
  $('plFill').setAttribute('stroke-dasharray',100*b.line/spec.fill+' 100')
  text('plPressure',g.pressure.toFixed(0)+' kPa')
  text('plPower',(q.mw*1000).toFixed(0)+' kW')
  text('plRate',g.flush?'冲洗 '+g.flush+' g/s':g.flow&&!g.feed?'置换 '+g.flow+' g/s':g.feed+' g/s')
  const recent=q.events.find(e=>e.demo===demo)
  text('plNotice',q.error||notice||(j?.hold?'':!j?recent?.text||'':''))
  $('plStop').hidden=!j||!!j.hold&&q.test===null
  text('plStop',q.test!==null?'停止复验':j?.kind==='send'?'停泵隔离':'停机保位')
  $('plRecover').hidden=!j?.hold
  if(j?.hold){
   text('plWhy',q.cause?reasons[q.cause]+(q.alarm?' · 请在安全页排故':' · 请恢复外部条件'):q.ready?'压差、阀位、批次与容量已复核，请人工复通。':q.test!==null?'原工单保位 · 护套独立试压。':'工单已锁定。先复验，再人工复通。')
   $('plVerify').disabled=!!q.cause||q.test!==null||q.ready
   $('plResume').disabled=!q.ready||!!q.cause
  }
  $('plLocalNav').hidden=!at
  text('plOther',at==='B1'?'步行返回 M02 水站':'步行到 LC-01 接收窗')
  if(tab==='send')batch(q)
  else if(tab==='safe')safe(q)
  else journal(q)
 }
 return {toggle,resize:view.fit,refresh,open,local:openHere,use,draw(){if(active)view.draw(pipe.snapshot())}}
}
