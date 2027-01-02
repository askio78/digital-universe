import {phaseNames,lockNames} from './pressure.js'
import {capacity,liftNames,stationAt,activeGate} from './pressureSpec.js'
import {chamberHint} from './pressureBoundary.js'
import {damageView} from './damageView.js'
import {shipTime} from './shipWatch.js'
import {restriction} from './pathfinder.js'

const $=id=>document.getElementById(id),body=document.body
const set=(el,v)=>{if(el.textContent!==v)el.textContent=v}
const text=(id,v)=>set($(id),v)
const warning=(id,b)=>$(id).classList.toggle('dcBad',!!b)
const mark=(el,on)=>el.setAttribute('aria-pressed',String(on))
const kinds={leak:'失压演练',fire:'烟气演练',isolate:'预防隔离'}
const side=z=>z.side||(z.id==='BR'?'L01':z.id==='HAD'?'HAD':'')
const each=sel=>[...document.querySelectorAll(sel)]

export function damagePanel(opts){
 const {pressure:dc,position,guide,damage,frame,wake,grid,climb,say,state:crew,inside,enter,canUse}=opts
 const s=dc.s,dock=$('dcDock'),pick=$('dcZone')
 let selected='HR2',page=0,kind='leak',armed='',lastEvent,lastPlot=-1
 const current=()=>dc.zone(selected),open=()=>!dock.hidden
 const view=damageView(opts,current,open)
 const pages=each('[data-dc-page]'),tabs=each('[data-dc-tab]'),choices=each('[data-dc-kind]')
 const here=()=>dc.zones.find(z=>z.contains(position()))
 function select(id){
  if(!dc.zone(id))return
  armed='';pick.value=selected=id;view.focus();refresh();wake()
 }
 function tab(n){
  page=n;armed=''
  tabs.forEach((t,i)=>mark(t,n===i))
  pages.forEach((p,i)=>p.hidden=n!==i)
  $('dcScroll').scrollTop=0;refresh();wake()
 }
 const cars=Object.entries(liftNames).map(([id,name])=>{
  const row=document.createElement('div')
  row.className='dcLine'
  const hangar=/^H[LR]B?$/.test(id),side=id.slice(0,2),index=Number(id.endsWith('B'))
  const car=hangar&&climb.cars.find(c=>c.i===index&&c.name.startsWith(side))
  const other=hangar&&climb.cars.find(c=>c.i!==index&&c.name.startsWith(side))
  const peer=index?side:side+'B'
  const left=document.createElement('div'),title=document.createElement('strong'),note=document.createElement('span')
  left.append(title,note)
  const btn=document.createElement('button')
  btn.dataset.dcLift=id
  btn.onclick=()=>{
   if(dc.failed(id)){
    dc.fixLift(id);armed=''
   }else if(armed===id){
    dc.fail(id);armed=''
    guide.stop()
   }else armed=id
   refresh();wake()
  }
  row.append(left,btn);$('dcCars').append(row)
  return ()=>{
   const q=s.lifts.get(id),confirm=armed===id&&!q
   set(title,name+' · '+(q?q.testing?'自检 '+q.timer.toFixed(1)+' s':'故障':'正常'))
   title.classList.toggle('dcBad',!!q)
   const mate=hangar?liftNames[peer]+'　'+(dc.failed(peer)?'停运':other.medical06?'医疗占用':other.y.toFixed(1)+' m'):''
   set(note,id==='HAD'?'HX-B 备用井　'+crew.xport.cars[1].y.toFixed(1)+' m':id==='L01'?'L01-B　'+crew.backup.s.y.toFixed(1)+' m':id==='L01B'?'L01 主井 · '+(dc.failed('L01')?'停用':'在位'):mate)
   const busy=id==='L01B'?crew.backup.moving()||crew.backup.aboard()||crew.backup.reserved():id==='HAD'?!!crew.xport.cars[0].trip||s.id==='HAD'&&position().plane==='hades'&&position().z> -34&&crew.xport.current()?.i===0:id==='L01'?crew.person.target!==crew.person.y&&crew.lift.near()||crew.lift.calling():!!car.trip||!!(car.medical06&&dc.lift06?.s.armed&&dc.lift06.s.phase!=='level')
   btn.disabled=q?!!q.testing||busy||!s.powered:id==='HAD'&&busy
   set(btn,q?q.testing?'检修中':busy?'等候停层':'检修复位':confirm?'确认停梯':'模拟故障')
   btn.classList.toggle('dcArmed',confirm)
  }
 })
 for(const z of dc.zones)pick.add(new Option(z.name,z.id))
 pick.value=selected
 pick.onchange=()=>select(pick.value)
 $('dcHere').onclick=()=>select(here()?.id)
 tabs.forEach((btn,i)=>btn.onclick=()=>tab(i))
 choices.forEach(btn=>btn.onclick=()=>{kind=btn.dataset.dcKind;armed='';refresh();wake()})
 $('dcAlso').onchange=()=>{armed='';refresh()}
 $('dcEvent').onclick=()=>{if(s.id){select(s.id);tab(0)}else tab(s.lifts.size?1:2)}
 function show(on,local=false){
  if(on&&!view.active()&&!canUse()){say('请先返回舰内或总装视图');return}
  if(on&&!$('drawer').hidden)$('dismiss').click()
  if(on&&!$('pmDock').hidden)$('pmClose')?.click()
  dock.hidden=!on;body.classList.toggle('dcOpen',on)
  $('dcToggle').setAttribute('aria-expanded',String(on))
  armed=''
  if(on&&local){
   const z=here()
   if(s.id||z)select(s.id||z.id)
   tab(!s.id&&s.lifts.size?1:0)
  }
  view.fit();refresh();wake()
 }
 function study(on){
  if(!on){show(false);view.study(false);return}
  const start=!view.active()
  if(start&&s.id)selected=pick.value=s.id
  view.study(true)
  if(start){tab(0);show(innerWidth>860&&innerHeight>500)}
 }
 function local(){
  if(!stationAt(position())||!canUse())return false
  show(true,true);return true
 }
 function retreat(){
  const result=damage.retreat()
  if(result){say(result);return}
  show(false);wake()
 }
 $('dcToggle').onclick=()=>show(!open())
 $('dcClose').onclick=()=>show(false)
 $('dcRemote').onclick=$('dcButton').onclick=$('dcWarn').onclick=()=>show(true,true)
 $('dcEscape').onclick=$('dcRoute').onclick=$('dcEvacKey').onclick=retreat
 $('dcStart').onclick=()=>{
  if(damage.block(selected))return
  if(armed!=='start')armed='start'
  else{
   if(damage.start(selected,kind,$('dcAlso').checked))armed=''
   else say(damage.block(selected))
  }
  refresh();wake()
 }
 $('dcRepair').onclick=()=>{dc.repair(position());refresh();wake()}
 $('dcUnseal').onclick=()=>{
  if(armed!=='unseal')armed='unseal'
  else if(dc.unseal(position()))armed=''
  refresh();wake()
 }
 $('dcRefill').onclick=()=>{dc.refill();refresh();wake()}
 $('dcWalk').onclick=()=>{
  const id=current().target
  if(restriction(id,crew))return
  show(false);enter();guide.select(id)
  const state=guide.view()
  if(state?.block)say(state.hint)
  else if(!state?.arrived)guide.toggle()
  wake()
 }
 $('dcSave').onclick=()=>{
  const a=document.createElement('a')
  const data={version:'0.51.1',...dc.snapshot(),person:position(),bus:grid.bus()}
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='Olympus-DC-'+Math.floor(s.time)+'.json'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
 function records(){
  if(lastEvent!==s.events[0]){
   lastEvent=s.events[0]
   $('dcHistory').replaceChildren(...s.events.map(q=>{
    const li=document.createElement('li'),at=document.createElement('time')
    at.textContent=shipTime(q.time);li.append(at,q.message);return li
   }))
  }
  if(lastPlot!==s.history.at(-1)?.[0]){
   lastPlot=s.history.at(-1)?.[0]
   for(const [i,path] of each('#dcTrace path[stroke^="#"]:not(:first-child)').entries())
    path.setAttribute('d',s.history.map((q,j)=>(j?'L':'M')+(j*2.5).toFixed(1)+' '+(69-q[i+1]*.63).toFixed(1)).join(' '))
  }
  text('dcReport','完成撤离 '+s.rescued+' 次 · 超时 '+s.overdue+' · 复通 '+s.cycles+' 次。外部换装 '+s.external.toFixed(1)+' m³，排出 '+s.exhaust.toFixed(1)+' m³。个人氧余 '+Math.floor(s.mask)+' 秒。')
  $('dcRefill').disabled=!!s.id||!s.powered||s.gas>=capacity&&s.mask===900
 }

 function procedure(z,t,p){
  const isolate=s.id===z.id,gate=activeGate(z,p)
  const chamber=t.gates[z.gates.indexOf(gate)]
  const percent=q=>q===1?'全开':q===0?'关闭':Math.round(100*q)+'%'
  text('dcLeafA',percent(chamber.a));text('dcLeafB',percent(chamber.b))
  warning('dcLeafA',chamber.a!==1);warning('dcLeafB',chamber.b!==1)
  text('dcChamber',chamber.pressure.toFixed(1)+' kPa')
  text('dcSequence',lockNames[chamber.mode])
  text('dcDifference','区间压差 '+(101-t.p).toFixed(1)+' kPa')
  text('dcSupply',s.powered?grid.main()?'主母线':'应急保供':'无电')
  $('dcNormal').hidden=!!s.id
  $('dcResponse').hidden=!isolate
  const nav=$('dcWalk'),block=restriction(z.target,crew)
  nav.hidden=!!s.id
  nav.disabled=!!block||crew.seated()||crew.boat.pilot()
  set(nav,block||'沿线前往 '+guide.current().nodes.get(z.target).name)
  if(!s.id){
   const primary=side(z),reason=damage.block(z.id)
   if(reason)armed=armed==='start'?'':armed
   $('dcPair').hidden=!primary||dc.failed(primary)
   set($('dcPair').lastElementChild,'同时模拟'+(liftNames[primary]||'主梯')+'故障')
   for(const c of choices)mark(c,c.dataset.dcKind===kind)
   text('dcStart',(armed==='start'?'再次确认 · ':'启动')+kinds[kind])
   $('dcStart').classList.toggle('dcArmed',armed==='start')
   $('dcStart').disabled=!!reason
   text('dcRule',reason||(z.contains(p)?'你在该区。启动后自动接通个人氧，按「引导撤离」经实体通道离开。':
    '你在区外。可先沿线前往该区，再按 O 从现场启动撤离演练。'))
  }else if(isolate){
   const exiting=s.masked,res=s.shelter
   const hint=chamberHint(dc,p),pending=dc.repairBlock(p)
   const ready=t.phase==='ready',count=t.timer>0?' · '+t.timer.toFixed(1)+' s':''
   text('dcPpe',res.active?(res.inside?'已在避难位':'前往四人避难位')+' · 独立气源 '+Math.floor(res.air)+' s · '+res.battery.toFixed(2)+' MJ · '+(res.beacon?'信标已发':'保障超时'):exiting?'个人氧余 '+Math.ceil(s.mask)+' s · '+(hint||'沿标线撤离'):'人员已在安全侧 · '+phaseNames[t.phase]+count)
   $('dcEscape').hidden=!exiting&&(!res.active||res.inside)
   text('dcEscape','引导撤离 → '+guide.current().nodes.get(dc.exit(p)).name)
   $('dcRepair').hidden=exiting||ready||t.phase==='opening'
   $('dcRepair').disabled=!!pending
   text('dcRepair',pending||'启动'+(t.kind==='fire'?'灭火排烟':'封堵维修')+'与复压')
   $('dcUnseal').hidden=!ready
   $('dcUnseal').disabled=!s.powered||dc.inside(p)||res.active&&!res.inside
   text('dcUnseal',armed==='unseal'?'再次确认 · 解除隔离':'复检通过 · 人工开闸')
   text('dcRule',res.active?'两井共用 G01，上口已封。留在避难位启动远程抢修，复压并保压后人工开闸。':exiting?'区侧 B 闸均压后进入缓冲舱，A 闸全开后走出。请留意个人氧余量。':
    t.phase==='fill'?'补气来自标准气瓶组，压力稳定后保压 5 秒。':
    '温度 '+Math.round(t.temp)+' K · 双闸封闭、氧分压与烟气复检合格后，须人工确认复通。')
  }else text('dcRule','当前隔离区为 '+s.id+'。点击上方隔离区返回处置，其余分区继续运行。')
 }
 function refresh(){
  const p=position(),post=stationAt(p),incident=dc.state(),busy=dc.busy()
  const alarm=busy&&!view.active()&&canUse()
  $('dcBeacon').hidden=!alarm
  if(alarm){
   const zone=incident?s.id+' · '+phaseNames[incident.phase]+' '+incident.p.toFixed(1)+' kPa':''
   const hint=chamberHint(dc,p)
   text('dcWarn',[zone,...[...s.lifts.keys()].map(k=>liftNames[k]+'停用'),s.masked?'氧 '+Math.ceil(s.mask)+' s':'',hint].filter(Boolean).join(' / ')+'　损管 O')
   $('dcEvacKey').hidden=!!post||!(s.masked||s.lifts.size||s.shelter.active)||guide.walking
  }
  if(!open())return
  const z=current(),t=dc.state(z.id),local=here()
  text('dcWhere',view.active()?'DC　/　工程检视':post?.name||'DC　/　舰上远控')
  text('dcEvent',incident?s.id+' · '+phaseNames[incident.phase]:s.lifts.size?'升降机故障 · 进入检修':'全部 '+dc.zones.length+' 区气密正常')
  warning('dcEvent',busy)
  text('dcPhase',s.id?dc.zones.length-1+' 区正常':grid.bus())
  text('dcKpa',t.p.toFixed(1));text('dcOxy',(t.p*t.frac).toFixed(1));text('dcSmoke',(t.smoke*100).toFixed(0)+'%')
  warning('dcKpa',t.p<98);warning('dcOxy',t.p*t.frac<19.5);warning('dcSmoke',t.smoke>.004)
  $('dcHere').disabled=!local
  $('dcHere').title=local?.name||'当前位置为公共通路'
  if(page===0)procedure(z,t,p)
  if(page===1){
   cars.forEach(f=>f())
   text('dcLife',grid.bus()+' · 损管增载 '+dc.load().toFixed(2)+' MW · '+(grid.powered('crew')?'人员支路供电':'交通等待复电'))
  }
  if(page===2)records()
  text('dcReserve','储气 '+Math.floor(s.gas).toLocaleString('en-US')+' m³')
  text('dcClock','舰时 '+shipTime(s.time))
 }
 dock.addEventListener('wheel',e=>e.stopPropagation(),{passive:true})
 dock.addEventListener('pointerdown',e=>e.stopPropagation())
 document.addEventListener('pointerdown',e=>{
  if(!open()||e.target.closest('#dcDock,#dcToggle,#dcBeacon,#fold,#dcFocus'))return
  if(!view.active()&&e.target.closest('button,[data-pane],dialog'))show(false)
 },true)
 window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||body.classList.contains('folded'))return
  const code=e.code
  if(code==='Escape'&&(open()||view.active())){
   e.stopImmediatePropagation();e.preventDefault()
   if(!e.repeat)open()?show(false):frame('all')
  }else if(code==='KeyO'&&!e.target.matches?.('input,textarea')&&(view.active()||inside()&&canUse())){
   e.stopImmediatePropagation();e.preventDefault()
   if(!e.repeat)show(!open(),!view.active())
  }else if(open()&&code!=='F2'){
   if(dock.contains(e.target)&&['Space','Enter','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(code))e.stopImmediatePropagation()
   else if(['KeyN','KeyM','KeyJ','KeyK','KeyW','KeyS','KeyA','KeyD'].includes(code)&&!view.active())show(false)
  }
 },true)
 return {study,refresh,draw:view.draw,local,open,show}
}
