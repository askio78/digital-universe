import {labBook} from './flowLedger.js'
import {book,kg} from './pilotLedger.js'
import {manifest} from './crossLine.js'
import {recoveryBook} from './recovery.js'
import {balance,waterFull} from './warehouse.js'
import {accounts} from './recycling.js'
import {totals} from './delivery.js'
import {sortie} from './sortie.js'
import {recoveryFlight} from './voyage.js'
import {deposit,initial,operations,process,encode,decode,expedition} from './water.js'
import {cycleTime,sealTime} from './transferBay.js'
import {iceField} from './ice.js'
import {journal,stockKey,intakeKey,pilotKey,flowKey,oreKey,forgeKey,custodyKey} from './inventoryJournal.js'
const $=id=>document.getElementById(id)
export function stores(scene,boat,systems,release,wake,berth,monitor,inside,outboundBlock=()=>'',grid){
 const s=initial(),f=boat.s,trip=expedition(f,s),m=trip.m
 const field=iceField(scene),panel=$('stores')
 const log=journal(raw=>Object.assign(s,decode(raw)),message=>{
  $('persist').textContent=message
  $('inventory').title=message
  $('inventory').classList.add('stockWarning')
  cargo();wake()
 })
 globalThis.addEventListener?.('beforeunload',e=>{
  if(log.busy()){e.preventDefault();e.returnValue=true}
 })
 globalThis.addEventListener?.('storage',e=>{
  if(e.key===null||e.key===stockKey||e.key===intakeKey||e.key===pilotKey||e.key===flowKey||e.key===oreKey||e.key===forgeKey||e.key===custodyKey){
   log.check()
   if(panel.open)render()
  }
 })
 function write(){
  const ok=log.write(encode(s),!!s.bLine?.had,!!s.pilot,!!s.flow,!!s.ore,!!s.forge,!!s.stock11)
  if(panel.open)render()
  if(s.ore)cargo()
  return ok
 }
 function unchanged(){
  if(!log.check()&&log.conflict())throw Error(log.message())
 }
 function save(){
  write();cargo()
 }
 function cargo(){
  berth.depot.stock(s.ice)
  berth.bay.update(0,!!s.cargo)
  $('inventory').textContent=!log.available()?'库存待导出 J':s.ore?.box&&!s.ore.stock?'矿样锁定 · 物资 J':s.cargo?'样品 20 kg · 物资 J':'物资 J'
 }
 cargo()
 const berthed=()=>f.locked&&f.power==='断电'&&['停泊','就座'].includes(f.phase)
 const active=()=>m.phase!=='待命'
 const details=[
  ['cargo','EX-01','取样箱',20],['ice','TK-01','水冰',100],
  ['water','FR-02','净水包',100],['grey','回收系统','灰水',100]
 ]
 let batch=null
 const steps=[
  ['unload','卸货','20 kg → 储罐','样品已转入低温储罐'],
  ['purify','净化','10 kg → 水包','已封装 10 kg 净水'],
  ['use','供水','10 kg → 灰水','已供水 10 kg，灰水待处理'],
  ['reclaim','回收','9 kg → 水包','回收 9 kg，损耗 1 kg']
 ]
 const empty=[]
 let deliveryBusy=false
 const live={
  get busy(){return deliveryBusy||!!live.pending11||!!s.stock11?.trip},
  set busy(on){deliveryBusy=on},
  refresh(){if(panel.open)render()},
  rows:()=>s.r02||empty,state:s,write,unchanged,saved:log.available,saving:log.busy,
  commit(row){
   if(!berthed()||!systems.slots.includes('TK-01'))throw Error('低温仓离线')
   unchanged()
   deposit(s,row);save();return log.available()
  }
 }
 // Independent sealed ore carrier. The water tank and s.cargo stay unchanged.
 live.mine=(seal,arrive)=>{
  unchanged()
  const why=outboundBlock()
  if(why||batch||s.cargo||s.order||live.busy||live.oreCargo||live.demo||live.processing||monitor.active()||monitor.duty()||
     !berthed()||f.phase!=='停泊'||f.open||f.hatch||f.link||active()||!systems.slots.includes('TK-01'))
   throw Error(why||'需空艇、锁泊断电、关闭双门及接通转接匣')
  const helm=sortie({x:316,y:0,z:0},undefined,boat.desk)
  const box={cargo:0,total:0,mineral:true},remote=expedition(helm.s,box,true)
  let warning=''
  const pilot=recoveryFlight(helm,remote,()=>{try{seal()}catch(e){warning=e.message}})
  live.mining=live.oreCargo=true
  monitor.beginDuty()
  monitor.fly(box,dt=>{
   const q=pilot.step(dt)
   if(q.done)boat.syncPort()
   field(remote.m,!q.done&&q.field)
   if(q.phase==='前往冰体')q.phase='前往 I-01 矿脉'
   return q
  },()=>pilot.recall(),()=>{
   live.mining=false
   monitor.finishDuty(warning||(box.cargo?'矿样已返舰 · LC-01 保管':'已召回 · 未取样'),!!box.cargo&&!warning)
   arrive()
  },helm.s)
 }
 function fly(){
  try{unchanged()}catch{open();return}
  if(live.oreCargo||batch||live.demo||live.returning||live.flowCargo||live.busy||s.order||monitor.active()||!berthed()||f.phase!=='停泊'||!systems.slots.includes('TK-01')||waterFull(live.rows())||s.ice>80){
   open();return
  }
  if(f.open||f.hatch||f.link){open();render('请先关闭登艇廊双门');return}
  if(s.cargo){through();return}
  if(outboundBlock()){open();render(outboundBlock());return}
  // The remote helm never occupies a player seat or consumes walking input.
  const helm=sortie({x:316,y:0,z:0},undefined,boat.desk)
  const remote=expedition(helm.s,s)
  const pilot=recoveryFlight(helm,remote,save)
  monitor.beginDuty()
  monitor.fly(s,dt=>{
   const result=pilot.step(dt)
   if(result.done)boat.syncPort()
   field(remote.m,!result.done&&result.field)
   return result
  },()=>pilot.recall(),through,helm.s)
 }
 $('voyage').onclick=fly
 function launch(rate=2){monitor.start(s,null,6);monitor.run(0,live,rate)}
 $('through').onclick=()=>through()
 // In the ship the cargo job owns the freight equipment, never the crew camera.
 // Keep the standalone assembly viewer usable without a walking scene.
 function startJob(){
  panel.close()
  if(inside()&&!monitor.duty())monitor.beginDuty()
 }
 function unload(deliver,message){
  startJob()
  monitor.start(s,rate=>{
   const ok=process(s,'unload',systems.slots,berthed())
   if(ok){
    save()
    if(deliver){launch(rate);return}
   }
   const result=ok?message:'接收失败，样品留在艇上'
   if(monitor.duty()){monitor.finishDuty(result,ok);if(panel.open)render()}
   else {open();render(result)}
  })
 }
 function through(){
  try{unchanged()}catch{open();return}
  if(live.oreCargo||batch||live.returning||live.flowCargo||live.busy||live.demo||s.order||!berthed()||!systems.slots.includes('TK-01')||waterFull(live.rows()))return
  if(s.cargo&&!operations(s,systems.slots,true).unload)unload(true)
  else if(s.ice>=16){startJob();launch()}
 }
 function render(message=''){
  const stale=log.conflict()
  const reserved=live.oreCargo||!!batch||stale||monitor.duty()||live.demo||live.returning||live.flowCargo||live.busy||s.order,slots=systems.slots,blocked=operations(s,slots,berthed())
  const n=live.rows().length,unloading=s.cargo&&!blocked.unload
  $('through').disabled=reserved||!berthed()||!slots.includes('TK-01')||(!unloading&&s.ice<16)||waterFull(live.rows())
  $('through').textContent=waterFull(live.rows())?'总仓净水位已满':!berthed()?'联运需回坞断电':!slots.includes('TK-01')?'联运需 TK-01':unloading?'卸货并联运 16 kg 至总仓':s.ice>=16?'低温仓 → 总仓 · 16 kg':'联运需 16 kg 水冰'
  $('liveBook').textContent='R02 实采　'+n+' 批 · 在仓净水 '+balance(live.rows())[0]+' kg · 已配送 '+totals(live.rows()).reduce((a,b)=>a+b,0)+' kg · 在架残料 '+balance(live.rows())[2]+' kg · 精矿 '+balance(live.rows())[1]+' kg'+(n?'　最近入库 S0'+s.r02.at(-1).sector:'')
  if(s.ore){
   const o=s.ore
   $('liveBook').textContent+='　/　V5 '+(o.box?.id||'W06')+' · '+(o.tail?'精矿与矿尾已分柜':o.stock?'双位已签收':'封存中')+(o.filter?' · E02 已拆 1 枚':'')
  }
  if(s.forge)$('liveBook').textContent+='　/　V6 · WO-047-02 '+(s.forge.issue?'领用 1.6 kg · D–01 余 '+((s.ore.metal.mass-16)/10).toFixed(1)+' kg':'待领料')+(s.forge.returned?' · 旧盖已入隔离柜':'')
  const books=accounts(totals(live.rows()),s.loops,s.flow?.grey)
  const sum=k=>books.reduce((n,b)=>n+b[k],0)
  const returns=recoveryBook(live.rows(),s)
  $('returnBook').textContent='工蚁已收　浓液 '+returns.liquid+' kg · 滤芯 '+returns.filters+' 枚 · 空罐 '+returns.tanks+' 只（已复用 '+returns.reused+' 只）'
  const line=manifest(s)
  $('returnBook').textContent+='　/　其中 M02 柜 '+line.free+' kg · B1 在途 '+line.transit+' kg · LC-01 在座 '+line.received+' kg · X02 在轨 '+line.moving+' kg · 已暂存 '+line.held+' kg'
  if(s.pilot){
   const b=book(s.pilot)
   $('returnBook').textContent+='　/　P-01 已锁领 '+b.issued+' kg · 管中 '+kg(b.line)+' · 已签收 '+kg(b.received+b.stored)+' · 已收残 '+kg(b.tails+b.tail)+' · 样品 '+kg(b.samples+b.sample)+' kg'
  }
  if(s.flow)$('returnBook').textContent+='　/　M01 未领 '+labBook(s).free+' kg · LC-01 废水隔离 '+s.flow.grey.length*3+' kg · 回送签收 '+s.flow.moves.length+' 盘'
  $('loopBook').textContent='舱内净水 '+sum('clean')+' · 待处理 '+sum('grey')+' · 基质留存 '+sum('held')+' · 舱内待运浓液 '+(sum('residue')-returns.liquid)+' kg　/　累计再生 '+sum('reclaimed')+' kg'
  $('accounts').replaceChildren()
  for(const [id,code,label,cap] of details){
   const item=document.createElement('section')
   const offline=['TK-01','FR-02'].includes(code)&&!slots.includes(code)
   item.innerHTML='<small>'+code+(offline?' · 离线':'')+'</small><div>'+label+'</div><b>'+s[id]+' <span>/ '+cap+' kg</span></b><progress value="'+s[id]+'" max="'+cap+'"></progress>'
   $('accounts').append(item)
  }
  for(const [id,label,qty] of steps){
   const b=$(id)
   b.disabled=reserved||!!blocked[id]
   b.innerHTML=label+'<span>'+(blocked[id]||qty)+'</span>'
  }
  $('balance').textContent='累计采集 '+s.total+' kg　 /　现存 '+(s.total-s.loss)+' kg　 /　累计损耗 '+s.loss+' kg'
  $('logbook').textContent=message||(!s.total?'前往上置机库，驾驶信使号离舰后按 Z 前往冰体。':s.cargo?blocked.unload||'样品已就位，可以卸货。':'每 10 kg 灰水可回收 9 kg 净水。')
  const generation=log.generation()
  $('persist').textContent=log.message()||(
   generation>=4?'当前使用 V'+generation+' 库存 · 旧代独立保留，禁止叠加':
   generation===3?'当前使用 V3 库存 · 保留旧代，禁止叠加':
   generation===2?'当前使用 V2 库存 · 旧版 V1 独立保留，切勿叠加':'库存自动保存于本浏览器')
  $('supplyVisitJ').disabled=reserved||!berthed()
  $('restoreWater').disabled=!!s.forge&&!s.forge.returned||reserved||!berthed()||live.processing||!!s.pilot?.job||s.flow?.job||!!s.bLine?.had?.job
  if(batch)$('logbook').textContent=batchText()
  else if(stale)$('logbook').textContent='库存冲突 · 已锁定本页实采写入'
  else if(reserved)$('logbook').textContent=s.stock11?.trip?'11 · 原罐复点中，货位锁定':live.returning?'工蚁回运中 · 每趟签收后更新库存':live.demo?'配送演练中 · 在配送面板返回实采后可操作':live.busy||s.order?'实采配送中 · 接收端核量后结算':'实采联运中 · 库存只读，货架锁定后结算'
 }
 function open(){release();log.check();render();panel.showModal()}
 $('supplyVisit').onclick=$('supplyVisitJ').onclick=()=>{
  if(live.oreCargo||live.returning||live.flowCargo||live.busy||live.demo||s.order){open();return}
  if(!berthed())return
  if(panel.open)panel.close()
  monitor.start(s)
 }
 $('antVisit').onclick=()=>{if(berthed())monitor.start(s,null,5)}
 $('inventory').onclick=$('resources').onclick=open
 function batchText(){
  const hold=grid?.held('water')
  return batch.label+' · '+(hold?hold+'，进度保留':'剩余 '+Math.ceil(batch.remaining)+' 秒')+' · 完成后结算，可离岗'
 }
 // The original J-menu ten-kilogram actions share the water feeder.
 // Do not debit a batch until its powered interval and the inventory check both pass.
 function utility(dt){
  if(!batch)return
  batch.remaining=Math.max(0,batch.remaining-dt)
  if(batch.remaining>1e-8){
   if(panel.open&&$('logbook').textContent!==batchText())$('logbook').textContent=batchText()
   return
  }
  const {id,message}=batch
  batch=null
  try{
   unchanged()
   const ok=process(s,id,systems.slots,berthed())
   if(ok)save()
   if(panel.open)render(ok?message:'设备或库存状态变化，未扣料')
  }catch(e){if(panel.open)render(e.message)}
  wake()
 }
 for(const [id,label,,message] of steps)$(id).onclick=()=>{
  if(live.oreCargo||batch||live.busy)return
  try{unchanged()}catch(e){render(e.message);return}
  if(id==='unload'){
   if(operations(s,systems.slots,berthed()).unload)return
   unload(false,message)
  }else if(!operations(s,systems.slots,berthed())[id]){
   batch={id,label,message,remaining:id==='use'?4:8}
   render();wake()
  }
 }
 $('exportWater').onclick=()=>{
  const a=document.createElement('a')
  a.download='Olympus-water.json';a.href=URL.createObjectURL(new Blob([encode(s)],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 $('restoreWater').onclick=()=>$('waterFile').click()
 $('waterFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size>262144)throw Error()
   const next=decode(await file.text())
   if(next.pilot?.job)next.pilot.job.hold='restart'
   if(s.forge&&!s.forge.returned||live.oreCargo||batch||s.pilot?.job||s.flow?.job||s.bLine?.had?.job||!berthed()||!panel.open||live.processing||live.returning||live.flowCargo||live.busy||live.demo||s.order)return
   try{unchanged()}catch(e){render(e.message);return}
   if(!confirm('用所选存档替换现有库存？当前累计采集 '+s.total+' kg，存档为 '+next.total+' kg。'))return
   try{unchanged()}catch(e){render(e.message);return}
   if(s.forge&&!s.forge.returned)return
   delete s.stock11;delete s.forge;delete s.r02;delete s.order;delete s.loops;delete s.recovered;delete s.bLine;delete s.pilot;delete s.flow;delete s.ore;Object.assign(s,next);save();render('库存已恢复')
  }catch{render('存档格式或物资总量不正确，原库存已保留。')}
 }
 panel.onclose=()=>{release();wake()}
 $('prospect').onclick=()=>{
  if(!boat.flying())return
  if(f.phase==='绕舰巡航')boat.orbit()
  trip.act();release();wake()
 }
 let inspect=false,pending=''
 $('bayCam').onclick=()=>{if(f.phase==='就座'){inspect=!inspect;wake()}}
 function cancel(request=''){
  inspect=false
  if(!trip.cancel()){
   if(request)pending=request
   return false
  }
  field(m,false)
  return true
 }
 $('leaveSite').onclick=()=>{cancel();wake()}
 function tick(dt){
  if(!active()||panel.open)return
  if(trip.tick(dt))save()
  if(m.phase!=='采集'&&pending){
   const request=pending;pending=''
   $(request).click()
  }
 }
 function update(cam){
  const busy=active(),free=boat.flying()
  field(m,busy)
  const running=m.phase==='采集',time=running?m.t*cycleTime:0
  const state=berth.bay.update(time,!!s.cargo)
  $('bayCam').hidden=f.phase!=='就座'
  if(f.phase!=='就座')inspect=false
  $('bayCam').textContent=inspect?'返回驾驶 U':'无人机舱 U'
  $('leaveSite').textContent=running?'召回无人机':'结束作业'
  $('leaveSite').disabled=running&&(m.recall||time>=sealTime)
  if(inspect||running){
   for(const id of ['lap','perspective','panorama','tailCam','forward','back','up','down','slideLeft','slideRight','limit','lamp','prospect'])$(id).hidden=true
   $('leaveSite').hidden=!running
   $('readout').textContent='D-01　/　'+(inspect?'机库剖视 · 三机锁定':m.recall?'中止采集 · 正在回收':state.stage)
   $('info').textContent='载人舱 101 kPa　·　气闸 '+Math.round(state.pressure)+' kPa　·　机库 0 kPa'
   $('guide').textContent=inspect?'密封监控 · 剖视不改变压力边界':pending?'安全收妥后'+(pending==='exit'?'返回总装':'自动回坞'):'外闸 '+(state.outer?'开放':'锁闭')+'　内闸 '+(state.inner?'开放':'锁闭')+'　·　R 排队回坞'
   if(running)$('board').textContent=pending==='board'?'等待收妥':'排队回坞 R'
   cam.layers.set(0);cam.up.set(0,1,0);cam.fov=54;cam.updateProjectionMatrix()
   const at=(x,y,z)=>berth.craft.localToWorld(cam.position.clone().set(x,y,z))
   if(time>=4.8&&time<=14.2){
    const drone=berth.bay.fuselage.position
    const k=state.fly
    cam.position.copy(at(-12+8.1*k,drone.y+3-1.45*k,drone.z+8-6.9*k))
    cam.lookAt(at(0,drone.y,drone.z-.69))
   }else if(time>=18&&time<20.9){
    berth.bay.cover.visible=false
    const p=berth.bay.trolley.position
    cam.position.copy(at(p.x+1.89,-3.19,p.z-.83))
    cam.lookAt(at(p.x,-3.47,p.z))
   }else if(time>=20.9){
    berth.bay.cover.visible=false
    cam.position.copy(at(3.42,-2.9,-4.96))
    cam.lookAt(at(1.92,-2.91,-4.96))
    cam.fov=80;cam.updateProjectionMatrix()
   }else{
    berth.bay.cover.visible=false
    cam.position.copy(at(inspect?3.84:7.92,inspect?-2.79:-4.85,inspect?-2.8:-4.4))
    cam.lookAt(at(0,inspect?-3.21:-4.43,inspect?-1.56:-1.95))
   }
   return
  }
  const btn=$('prospect')
  btn.hidden=!free||!!s.cargo&&!busy
  $('leaveSite').hidden=!busy
  if(!free){
   if(!s.total&&f.phase==='就座'&&f.power==='断电')$('guide').textContent='首次任务 · P 通电 → I 自检 → E 离舰 → Z 前往冰体'
   if(s.cargo&&f.phase==='就座'&&berthed())$('info').textContent='取样箱已锁定 · 按 J 打开物资并卸货'
   return
  }
  const labels={'待命':'前往冰体 Z','抵达':'扫描 Z','发现水冰':'采集水冰 Z','装载完成':'返回驾驶 Z'}
  btn.disabled=!labels[m.phase]
  btn.textContent=labels[m.phase]||m.phase+' '+Math.floor(m.t*100)+'%'
  if(!busy){
   if(s.cargo)$('info').textContent='已装载 20 kg 水冰 · R 回坞'
   return
  }
  for(const id of ['lap','perspective','panorama','tailCam','forward','back','up','down','slideLeft','slideRight','limit','lamp'])$(id).hidden=true
  $('readout').textContent='I–01　 /　'+m.phase
  $('info').textContent=({'抵达':'已保持安全距离 · 扫描冰体表面','发现水冰':'发现近表层冰脉 · 可采集 20 kg','扫描':'正在测绘水冰分布','采集':'三机协同 · 测绘、取样、照明','装载完成':'已装载 20 kg 水冰 · R 回坞'})[m.phase]||'信使号自动导航中'
  $('guide').textContent='Z 执行下一步　·　R 辅助回坞'
  cam.layers.set(0);cam.up.set(0,1,0)
  if(m.phase==='前往冰体'){
   cam.position.copy(berth.craft.position).addScalar(24);cam.position.z-=52
   cam.lookAt(berth.craft.position)
  }else{
   cam.position.set(368,17,473)
   cam.lookAt(316,1,504)
   cam.fov=55;cam.updateProjectionMatrix()
  }
 }
 return {utility,batch:()=>batch,inventory:()=>({cargo:s.cargo,ice:s.ice,rows:live.rows().length,stockWater:balance(live.rows())[0]}),refresh:()=>{if(panel.open)render()},live,inspecting:()=>inspect,active,tick,update,cancel,paused:()=>panel.open}
}
