import {frontTraffic} from './frontTraffic.js'
import {clearance04} from './frontLimits.js'
import {liftControl} from './liftControl.js'
import {rating06,clearance06} from './liftLimits.js'
import {limits07} from './shaftSequence.js'
import {clearance07} from './shaftLimits.js'
import {dutyBoard,fitFor,rosterIndex,asleep,key} from './medicalWatch.js'
import {convoy,planCarry} from './medicalRoute.js'
import {medicalLedger,validLedger} from './medicalLedger.js'
import {isolation} from './medicalIsolation.js'
import {pressure} from './pressure.js'
import {rescueWay} from './escape.js'
import {crewWatch,start,assignment} from './gaiaCrew.js'
import {ants} from './gaiaAnts.js'
const party=[3,5,6],escorts=[3,6]
const valid=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max
export function medicalPlant({chart,crew,dc,fleet,clinic,clock,grid,occupied,position,climb,phase,rail,drill=false}){
 const front04=dc.front04=frontTraffic({crew,fleet,position,grid,clinic,phase,rail})
 if(rail)rail.front04=front04
 const lift06=dc.lift06=liftControl({dc,crew,grid,fleet,position,climb,drill})
 const board=dutyBoard(crew,clock),d=board.s,ledger=medicalLedger(),q=ledger.s,w=clinic.state
 const s={source:'HL28.5shop',shaft:'main',signal:true,fold:true,brake:true,sight:true,latches:true,
  people:3,note:'',staff:7,waiting:false,alarm:false,clear:true,blocked:false,training:false,elapsed:0,
  order06:null,last06:null,route06:'',order07:null,last07:null,offset07:0,spares:1,duty:[],limit:1800,escort:[],totals:[]}
 const a=i=>crew.list[i],at=(i,id)=>a(i)?.id===id&&!a(i).leg&&a(i).wait<=0
 const well=i=>fitFor(a(i)),on=()=>grid.powered('life')&&grid.powered('crew')
 const tell=t=>{s.note=t;return false}
 const gate=dc.escape.state,traffic=dc.escape.traffic
 const occupied07=()=>traffic.s.active||traffic.s.returning||traffic.s.slots.length
 const hold=()=>crew.list.some(a=>a.order02||a.leave02||a.route02)||dc.flag?.lanes.some(l=>l.ticket)?'02 · 接应交接尚未清点':front04.cabin.s.busy||front04.s.core||crew.list.some(a=>a.yield04)?'04 · 等候退让人员归位':s.order06||lift06.s.site?'06 医疗转运 · 待交接':s.order07||occupied07()?'07 · 等待交接与退让人员归位':q.bed||s.training||s.waiting?'请完成医疗工单或待援交接':!clinic.ready()||!clinic.sealed()?'复核医务段与专排':''
 const hangar=id=>/^H[LR]/.test(id)
 function route06(src,dest,preference){
  const route=i=>planCarry(chart(),dc,src,dest,i)
  const path=route(preference)||(preference==='main'&&hangar(hangar(src)?src:dest)?route('backup'):null)
  const leg=path?.legs.find(l=>l.kind==='hangar')
  if(leg){
   const m=(leg.a.dock06||leg.b.dock06)
   if(!m||!lift06.adequate(m))return null
   s.route06=m.key
  }
  return path
 }
 const getPlan=()=>route06(s.source,'asBed',s.shaft)
 const ready=()=>clinic.ready()&&on()&&!dc.s.id&&!fleet.s.shutdown
 const pair=()=>escorts.every(well)
 const qualified=i=>board.qualified(i)&&well(i)&&at(i,'asRx')
 const canMove=()=>ready()&&s.clear&&s.signal&&s.sight&&s.brake&&s.latches&&pair()
 let run=null,group=[],mode='',proposed=0
 const kit06=()=>s.people===3&&s.fold&&s.clear&&s.signal&&s.sight&&s.brake&&s.latches&&
  pair()&&well(5)&&fleet.s.parked&&!fleet.s.shutdown&&fleet.s.medical&&!s.blocked
 const safe06start=()=>kit06()&&lift06.canPower()&&clinic.state.closed>=1.5
 const safe06=()=>kit06()&&!dc.s.id&&!crew.list.some(a=>a.order05||a.order08)&&
  (!q.bed||q.phase==='going'&&qualified(7)&&clinic.ready()&&clinic.sealed())
 function begin06(){
  const job=s.order06
  if(!job||run)return
  s.escort=party.filter(i=>at(i,job.src))
  if(s.escort.length!==3||!ready()||!safe06()||!clinic.sealed()||!lift06.canPower())return
  const route=route06(job.src,job.dest,job.shaft)
  if(!route){s.alarm=true;s.note='06 · 同舷梯位或通路中断，就地监护呼援';return}
  if(begin('transfer06',job.src,job.dest,party,route)){job.phase='moving';s.alarm=false;s.note=''}
 }
 function dispatch06(arg){
  if(!arg||typeof arg.reverse!=='boolean'||!['main','backup'].includes(arg.shaft)||
   !/^H[LR](28[.]5|41[.]5)(shop|wait)$/.test(arg.site))return tell('06 · 核对机务岗、梯位和方向')
  if(run||q.bed||s.order07||s.order06||s.training||occupied07()||s.waiting||s.blocked)return tell('06 · 人员或医疗工单尚未交接')
  if(!ready()||!clinic.sealed()||!canMove()||!s.fold||s.people!==3||!lift06.canPower())return tell('06 · 核查压差、制动、人数、锁证和电源')
  if(crew.list.length!==12||!party.every(i=>board.eligible(i))||fleet.s.job&&!fleet.s.job.done||!fleet.s.parked)
   return tell('06 · 须满编、三人适岗、工蚁停靠后调度')
  const [src,dest]=arg.reverse?['ax316',arg.site]:[arg.site,'ax316']
  if(!route06(src,dest,arg.shaft)){
   s.waiting=true;s.alarm=true;return tell('06 · 双梯或保障中断，原位监护并呼援')
  }
  s.order06={src,dest,reverse:arg.reverse,shaft:arg.shaft,phase:'muster'}
  s.elapsed=0;s.alarm=false;fleet.s.medical=true
  assign();begin06();return true
 }
 function path07(){
  const job=s.order07
  if(!job||!gate.span||gate.trip)return null
  const path=planCarry(chart(),dc,job.src,job.dest)
  return path?.legs.some(e=>e.a.id==='cb1')?path:null
 }
 function begin07(){
  if(!s.order07||run)return
  const job=s.order07
  s.escort=party.filter(i=>at(i,job.src))
  if(s.escort.length!==3||!canMove()||!well(5)||!limits07(s))return
  const path=path07()
  if(!path||!fleet.s.parked||fleet.s.shutdown)return
  if(begin('transfer07',job.src,job.dest,party,path)){
   job.phase='moving';traffic.claim(fleet,crew)
  }
 }
 function command(k,arg){
  s.note=''
  if(['dispatch06','dispatch07'].includes(k)&&dc.service12?.unit())return tell('12 · 工具车未回，MYR-13 尚在检修')
  if(['dispatch06','dispatch07'].includes(k)&&dc.stock11?.active())return tell('11 · MYR-13 正在交接，等待归位')
  if(['reserve','dispatch06','dispatch07','train','release'].includes(k)&&crew.list.some(a=>a.order09))return tell('09 · 等待巡检员原路撤回')
  if(['reserve','dispatch06','dispatch07','train','release'].includes(k)&&crew.list.some(a=>[3,5,6,7,10].includes(a.i)&&(a.order02||a.leave02||a.route02)))return tell('02 · 接收员尚未交回')
  if(dc.refuge?.active())return tell('08 · 请先完成人员接回')
  if(dc.bypass?.on()&&crew.list.some(a=>a.order05))return tell('05 号在途 · 暂停重复派工')
  if(k==='dispatch06')return dispatch06(arg)
  if(k==='cancel06'&&s.order06&&!run){
   s.order06=null;fleet.s.medical=false;s.alarm=false;assign();return true
  }
  if(k==='rescue06'||k==='level06'){
   if(!lift06.confirm(run,k,safe06()&&(k!=='level06'||ready()&&clinic.sealed())))
    return tell('06 · 先核停车、通信、电量、净空、接收与平层条件')
   return true
  }
  if(s.order06&&['reserve','train','resupply','remove','release','clean','dispatch07'].includes(k))
   return tell('06 · 同一护送组已占用')
  if(k==='dispatch07'){
   if(typeof arg!=='boolean'||q.bed||s.order07||s.training||s.waiting||run||occupied07())return tell('07 · 先完成当前工单及人员归位')
   if(!gate.span||gate.trip||!ready()||!clinic.sealed())return tell('07 · 通路或保障中断，原位待援')
   if(crew.list.length<12||!party.every(i=>board.eligible(i))||!canMove())return tell('07 · 须满编且 G04、G06、G07 均适岗，核查通信与制动')
   if(fleet.s.job&&!fleet.s.job.done||!fleet.s.parked||fleet.s.shutdown)return tell('07 · 等待工蚁安全停靠')
   if(fleet.s.units.some(u=>u.active&&u.type==='B01'&&u.j===2&&(u.job||!(u.wh>=.12))))return tell('07 · B01 退让与归位电量不足或仍在工作')
   if(!limits07(s))return tell('07 · 折把、限速或回转偏心不合格，禁止发车')
   const [src,dest]=arg?['ax316','cDown']:['cDown','ax316']
   s.order07={src,dest,reverse:arg,phase:'muster'}
   if(!path07()){s.order07=null;return tell('07 · 无连续路径，原位待援')}
   fleet.s.medical=true;s.elapsed=0;s.alarm=false;s.note=''
   assign();begin07();return true
  }
  if(k==='cancel07'&&s.order07&&!run){
   s.order07=null;fleet.s.medical=false;s.alarm=false;assign();return true
  }
  if(k==='offset07'){
   if(!drill||run||!Number.isFinite(arg)||Math.abs(arg)>.1)return false
   s.offset07=arg;return true
  }
  if(s.order07&&['reserve','train','resupply','remove','release','clean'].includes(k))return tell('07 · 同一护送组已占用')
  if(k==='ack')return clinic.ack()||tell('先恢复供电、专排与锁证，等待压差合格')
  if(k==='rescue')return clinic.rescue()||tell('停运并封闭双门后才能启用人工撤出')
  if(k==='resume'){
   if(front04.s.held&&(!run||!front04.safe(s,run)||s.blocked||!fleet.s.parked||!fleet.s.medical||
    occupied?.(run.step().edge)||mode==='going'&&!qualified(7)))return tell('04 · 核对门槛、车位、退让与接收条件')
   if(lift06.s.phase||run?.step()?.spec06&&(!safe06()||!lift06.canPower()||!lift06.clear()||
    dc.failed(run.transfer.m.key)||!clearance06(run.transfer.m,lift06.s.alignment).ok))
    return tell('06 · 先完成困人救援或清场复核')
   if(run?.folded&&(!limits07(s)||!gate.span||!fleet.s.parked||fleet.s.shutdown||
    !fleet.s.medical||!well(5)||traffic.s.admitted&&traffic.ready(crew)))return tell('07 · 通路、门位、清场或制动条件未恢复')
   if(!canMove()||!run?.resume())return tell('复核电源、双人和气量后再放行')
   return true
  }
  if(k==='cancelWait'&&s.waiting&&!q.bed){s.waiting=false;s.limit=1800;s.alarm=false;return true}
  if(k==='refill'&&s.spares&&run?.s.stopped&&s.brake&&pair()&&on()){
   if(!run.s.air)return tell('额定时限已尽，须外部救援')
   s.spares--;run.s.air=900;return true
  }
  if(k==='reserve'){
   if(s.waiting&&s.limit===0)return tell('供氧时限已尽，先核实外援交接')
   if(!clearance04().ok||!(Math.abs(s.error04??0)<=.02)||!s.fold||s.people!==3||!s.brake)return tell('04 · 复核端握、停车误差与制动')
   if(front04.helper()&&(front04.helper().wh<.25||front04.helper().job||front04.s.core))
    return tell('04 · 等待清洁侧 B01 完成归位与补能')
   if(q.bed||s.training)return tell('单床或带教席在用')
   if(hangar(s.source)&&(!s.fold||s.people!==3||!lift06.canPower()))return tell('06 · 复核三人、折把与梯电')
   if(crew.list.length<12||!getPlan()||!q.kits||!ready()||s.people>6||s.blocked){
    s.waiting=true;return tell(crew.list.length<12?'未满编，缺 G08 · 原位防护呼援':'无安全通路、医材或隔离保障 · 就地待援')
   }
   const here=position?.()
   if(!drill&&here?.plane==='R01'&&here.x<=154&&here.z<98.55)return tell('请先离开隔离段，清空双门与床位')
   if(!drill&&(a(5).id!==s.source||a(5).leg))return tell('G06 尚未到左舷机务岗，请待人员到岗后再派遣')
   if(w.water<1||w.waste>=16)return tell('清洁水不足或废水满载 · 暂停接入')
   if(!s.clear||!pair()||!s.latches||fleet.s.job&&!fleet.s.job.done||!fleet.s.parked)return tell('先清场、锁止工蚁并复核双人扣锁')
   if(!board.eligible(3)||!board.eligible(6)||!board.eligible(7)||!well(5))return tell('睡眠、补休或健康条件不符 · 呼援')
   if(!arg)return tell('须确认召回与副岗资格')
   if(!ledger.event(k,{source:s.source,ok:true}))return false
   s.waiting=false;s.alarm=false;s.limit=1800;s.staff=7;s.elapsed=0
   d.recall=true;d.extension=false;fleet.s.medical=true
   assign();return true
  }
  if(k==='pauseTraining'&&s.training){s.training=false;assign();return true}
  if(k==='train'){
   if(crew.list.length!==12||!board.eligible(10)||!board.eligible(7)||d.cert||asleep(7,board.h())||!ready())return tell('需满编、两人适岗，G11 在 14 时结束保护睡眠')
   s.training=true;assign();return true
  }
  if(k==='answer'||k==='certify'){
   if(!s.training||![7,10].every(i=>at(i,'asRx'))||!ready())return tell('等待 G08、G11 一同抵达接收台')
   if(k==='answer')return board.answer(arg)||tell('复核失败，重新从腕带开始')
   if(!board.certify('G08'))return tell('须答对三项，由 G08 复核')
   s.training=false;assign();return true
  }
  if(k==='extend'){
   if(q.phase!=='accepted'||!well(7)||board.h()>=18.25)return false
   d.extension=true;return true
  }
  if(!ready()||!clinic.sealed())return tell('等待双门闭锁、专排确认与电源正常')
  const tx=(event,v={})=>ledger.event(event,{ok:true,id:q.id,...v})
  if(k==='resupply'||k==='remove'){
   const point=k==='resupply'?'asSupply':'asAir',n=chart().nodes.get(point),p=position?.()
   if(!drill&&(!p||p.plane!=='R01'||Math.hypot(n.x-p.x,n.z-p.z)>1.25))return tell('请到'+(k==='resupply'?'清洁补给台':'双门缓冲间')+'核实封签')
   return tx(k,{order:q.order,intact:true,at:point})
  }
  if(run)return tell('等待人员与移动床全部停稳')
  if(k==='match'&&(!front04.s.last?.proof||w.dockProof||!w.occupied||!clinic.sealed()))return tell('04 · 等待床锁、舱压与到站证明')
  if(k==='match')return tx(k,{band:arg})||tell('腕带不符 · 原护送组继续负责')
  if(k==='send')return tx(k,{by:'G04',pair:pair()&&escorts.every(i=>at(i,'asBed'))})
  if(k==='accept'){
   if(!tx(k,{by:'G08',qualified:qualified(7),lock:w.occupied,band:q.band}))return tell('核对资质、床锁与双签')
   return begin('withdraw','asBed','asRx',escorts)
  }
  if(k==='offer'){
   const i=proposed
   if(!i||!qualified(i)||asleep(i,board.h())||!qualified(s.staff))return tell('接班员必须适岗、有资格并已到台')
   return tx(k,{by:q.owner,next:key(i),readback:true,qualified:true})
  }
  if(k==='take'){
   const i=rosterIndex(q.next)
   if(i<0||!qualified(i)||asleep(i,board.h())||!qualified(s.staff)||!tx(k,{by:q.next,readback:true,band:q.band,qualified:true,lock:w.occupied}))return false
   s.staff=i;s.alarm=false;return true
  }
  if(k==='release'){
   if(!escorts.every(i=>s.duty.includes(i)&&at(i,'asRx')&&well(i)&&!asleep(i,board.h()))||!qualified(s.staff)||!canMove())
    return tell('等待双人回台与接收员复核')
   if(!tx(k,{by:q.owner,pair:pair(),fit:well(5),authorized:arg===true,cleared:arg===true}))return false
   return begin('collect','asRx','asBed',escorts)
  }
  if(k==='confirm')return front04.s.last?.dest==='room7'&&front04.s.last.proof&&tx(k,{by:'G06',at:a(5).id})
  if(k==='clean'){
   if(q.phase!=='clean'||!clinic.rinse()||!tx(k,{washed:true,sealed:true}))return false
   fleet.s.medical=false;w.mobile=false;w.occupied=false;d.recall=false
   for(const i of party){a(i).transport='';delete a(i).route04}
   assign();return true
  }
  return false
 }
 function begin(type,src,dest,ids,plan=planCarry(chart(),dc,src,dest)){
  if(!plan)return tell('路线中断 · 保护等待')
  mode=type;group=ids
  run=convoy(plan,Math.min(...ids.map(i=>a(i).air??900)))
  for(const i of ids)a(i).transport=i===5?'伤员随护':'双人护送'
  front04.reserve(run)
  if(ids.includes(5)&&type!=='transfer07'&&type!=='transfer06')w.mobile=true
  return true
 }
 function finish(){
  const place=run.plan.dest,actual=run.pose()
  if(mode==='going'||mode==='back'){
   const goal=chart().nodes.get(place)?.berth04
   const proof=!!goal&&actual.front&&Math.hypot(goal.x-actual.x,goal.z-actual.z)<1e-5&&
    run.s.pass04===(mode==='going'?'AB':'BA')&&clinic.sealed()
   if(!proof){
    s.alarm=true;s.note='04 · 落位没有得到实证，保持监护'
    run.s.done=false;run.s.i=run.s.steps-1;run.s.t=0;run.stop(s.note);return
   }
   front04.s.last={dest:place,pose:actual,x:actual.x,z:actual.z,doors:run.s.pass04,air:run.s.air,proof}
  }
  front04.after(null)
  s.totals.push({mode,metres:run.plan.metres,seconds:run.s.seconds,cycles:run.s.cycles,latches:run.s.latches})
  for(const i of group){
   const p=a(i);delete p.route06;delete p.route04;p.id=place;p.metres+=run.plan.metres;p.rides+=run.s.latches;p.transport=place==='asBed'?(i===5?'隔离监护':'床旁护送'):''
  }
  if(traffic.s.active)traffic.release()
  if(run.transfer){
   s.last06={...s.totals.at(-1),at:place,people:group.map(i=>key(i)),site:run.transfer.m,
    reverse:run.transfer.rev,rescueWh:lift06.s.used,manual:lift06.s.manual}
   lift06.release()
   if(mode==='transfer06'){
    s.order06=null;fleet.s.medical=false;s.alarm=false;s.note='06 · 原班三人已交接，未登记接诊'
   }
  }
  if(mode==='transfer07'){
   s.last07={...s.totals.at(-1),reverse:s.order07.reverse,at:place,people:group.map(i=>key(i))}
   s.order07=null;fleet.s.medical=false;s.alarm=false;s.note='07 · 三轮复闭，两端点名完成'
  }
  run=null;gate.convoy=null;clinic.release()
  if(mode==='going'){
   w.occupied=true;w.dockProof=1.5
   front04.drawTeam(null,mode,crew.list)
   ledger.event('arrive',{id:q.id,at:place,lock:true,ok:true})
  }else if(mode==='collect'){
   const back=planCarry(chart(),dc,'asBed','room7')
   if(back&&ledger.event('return',{id:q.id,pair:true,ok:true})){w.occupied=false;begin('back','asBed','room7',party,back)}
  }else if(mode==='back'){
   for(const i of party)a(i).transport='04 · 到舱复点'
   front04.drawTeam(null,mode,crew.list)
   w.mobile=false;ledger.event('home',{id:q.id,at:place,ok:true})
  }
  assign()
 }
 function assign(){
  const h=board.h(),work=[]
  for(const r of crew.list){
   r.dutyOverride=null
   if(r.yield11||r.order09||r.order02||r.leave02)continue
   if(d.debt[r.i]>0||r.i===3&&d.extra[3]>0&&h>=10&&h<22)
    r.dutyOverride={dest:'room'+(r.i+2),job:asleep(r.i,h)?'睡眠':d.debt[r.i]>0?'疲劳补休':'清醒待命',suit:3}
  }
  const post=(i,dest,job)=>{
   if(!a(i))return
   a(i).dutyOverride={dest,job,suit:0}
   if(!work.includes(i))work.push(i)
  }
  if(s.order06)for(const i of party)post(i,s.order06.src,i===5?'06 · 医疗转运':'06 · 护送集结')
  if(s.order07){
   for(const i of party)post(i,s.order07.src,i===5?'07 · 医疗转运':'07 · 护送集结')
  }
  if(s.training)for(const i of [7,10])post(i,'asRx',i===7?'接收带教':'医疗跟岗')
  proposed=0
  if(q.bed){
   const p=q.phase
   if(['reserved','going','bed','matched','readback'].includes(p)){
    for(const i of escorts)post(i,p==='reserved'?s.source:'asBed','双人护送')
   }
   post(5,p==='reserved'?s.source:['home','clean'].includes(p)?'room7':'asBed','伤员监护')
   if(!['returning','home','clean'].includes(p))post(s.staff,'asRx','医疗接收')
   if(['accepted','relief'].includes(p)){
    proposed=p==='relief'?rosterIndex(q.next):h>=16&&h<22&&d.cert&&board.eligible(10)?10:h>=18&&h<22&&(board.eligible(3)||s.duty.includes(3))?3:0
    if(proposed)post(proposed,'asRx','轮值交班')
    s.alarm=h>=16&&s.staff===7&&(!d.extension||h>=18.25)||!well(s.staff)
   }
   if(p==='handed'||p==='ready'){
    for(const i of escorts)if(!asleep(i,h)&&(!d.debt[i]||i===s.staff||s.duty.includes(i)))post(i,'asRx','返舱随护')
   }
   if(run)for(const i of group)if(!work.includes(i))work.push(i)
  }
  s.duty=work
 }
 function advance(dt,bus=grid.powered('life')){
  if(!(dt>0&&Number.isFinite(dt)))return
  front04.cabin.tick(dt,run,bus&&on())
  clinic.advance(dt,bus);lift06.maintain(dt);front04.move(dt,bus)
  if(traffic.s.returning)traffic.advance(dt,crew,bus&&on()&&!fleet.s.shutdown)
  if(s.waiting){s.limit=Math.max(0,s.limit-dt);if(!s.limit)s.alarm=true}
  if(s.training&&[7,10].some(i=>asleep(i,board.h())||!well(i)))s.training=false
  const mobilised=crew.list.filter(a=>a.yield11||a.order09||a.order05||a.order02||a.leave02).map(a=>a.i)
  if(!q.bed&&!s.order06&&!s.order07&&!s.training&&!d.extra.some(Boolean)&&!s.duty.length){
   if(mobilised.length)board.advance(dt,mobilised)
   return
  }
  assign()
  board.advance(dt,[...s.duty.filter(i=>i!==5),...mobilised])
  if(!q.bed&&!s.order06&&!s.order07)return
  s.elapsed+=dt
  if(s.order06&&!run)begin06()
  if(s.order07&&!run){s.alarm=!gate.span||!canMove();begin07()}
  if(q.phase==='reserved'){
   const h=board.h(),bridge=h<8?0:h<16?4:9
   if(escorts.some(i=>asleep(i,h))||asleep(7,h)||!qualified(7)&&s.elapsed>900){s.alarm=true;return}
   s.escort=party.filter(i=>at(i,s.source))
   s.alarm=false
   if(s.escort.length===3&&qualified(7)&&at(bridge,'bridge')&&canMove()&&clinic.sealed()&&(!hangar(s.source)||safe06start())){
    const path=getPlan()
    if(path&&ledger.event('go',{id:q.id,pair:true,ok:true}))begin('going',s.source,'asBed',party,path)
   }
  }
  if(!run)return
  // Re-plan at the next stationary node only, before the personnel bridge is claimed.
  if(run.transfer&&!run.s.crossed06&&!lift06.s.site&&!run.s.t&&!run.s.stopped&&dc.failed(run.transfer.m.key)&&!run.transfer.m.i){
   const here=run.step().a.id,route=route06(here,run.plan.dest,'backup')
   if(route?.legs.some(a=>a.kind==='hangar')){
    route.metres+=run.plan.metres-run.plan.legs.slice(run.plan.legs.findIndex(a=>a.a.id===here)).reduce((n,l)=>n+l.cost,0)
    const was=run.s;run=convoy(route,was.air);run.s.seconds=was.seconds
    run.s.checks=was.checks;run.s.latches=was.latches
   }else run.stop('06 · 双梯中断，保留伤员与护送组待援')
  }
  const e=run.step(),local=e.shaft||e.shaftEdge||mode==='transfer07'
  if(local&&!traffic.s.active)traffic.claim(fleet,crew)
  if(!local&&traffic.s.active)traffic.release()
  const powered=ready()&&bus
  if(e.spec06&&lift06.protect(run,dt,safe06,powered)){
   syncTeam06();return
  }
  const clear06=!e.spec06||safe06()&&powered&&lift06.canPower()
  if(e.spec06&&!clear06)run.stop('06 · 转运保障中断，制动待援')
  if(e.spec06&&dc.failed(e.spec06.m.key))run.stop('06 · 梯位故障，待复测后人工续行')
  const access06=e.spec06&&!run.s.stopped&&lift06.ready(run,dt,clear06)
  if(local){
   traffic.s.frozen=run.s.stopped||!powered||!s.signal||!s.brake||!s.latches||!gate.span
   traffic.advance(dt,crew,powered)
   if(traffic.s.admitted&&traffic.s.hold)run.stop('07 · 接收区被占，制动待援')
  }
  if(!traffic.s.frozen)gate.convoy=local&&traffic.s.admitted?e.kind==='cycle'?e.door:0:null
  if(e.front||e.index===3){
   if(!front04.s.held)front04.reserve(run)
   if(front04.s.car&&!front04.cabin.ok())run.stop('04 · R01 停运，原车制动待援')
   if(e.front&&mode==='going'&&!qualified(7))run.stop('04 · 接收员离岗，保留转运')
  }
  run.advance(dt,{...s,dc,permission04:front04.can,phase04:phase?.(),
   sealed04:()=>clinic.sealed()&&w.closed>=1.5,align06:lift06.s.alignment,permission06:()=>access06,clear:s.clear&&fleet.s.medical&&fleet.s.parked&&!fleet.s.shutdown,
   power:powered,pair:pair(),occupied,request:clinic.request,release:clinic.release,
   permission07:()=>traffic.s.admitted&&!traffic.s.hold,
   sealed:()=>gate.doors.every(v=>v===0),open:j=>gate.doors[j-1]===1&&!gate.doors[2-j]})
  if(e.spec06)lift06.sync(run)
  if(e.front||e.index===3){
   front04.after(run);front04.drawTeam(run,mode,crew.list)
  }
  if(run.s.stopped){
   clinic.release()
   if(local)traffic.s.frozen=true
   else gate.convoy=null
  }
  if(run.transfer&&!run.s.done&&!front04.s.held)syncTeam06()
  const bed=run.folded?run.pose():null
  gate.bedLift=bed&&!run.s.done&&Math.hypot(bed.x-335.35,bed.z+9.25)<1.62?{i:1,y:bed.y}:bed&&!run.s.done&&Math.hypot(bed.x-332.4,bed.z+23.95)<1.62?{i:0,y:bed.y}:null
  if(run.s.done)finish()
 }
 function syncTeam06(){
   const p=run.pose(),team=p.team
   for(const [j,i] of party.entries()){
    const anchor=j===1?null:team?.[j/2]
    a(i).route06={x:anchor?.[0]??p.x,z:anchor?.[1]??p.z,y:p.y,plane:p.plane,angle:p.angle}
   }
 }
 function checkpoint(){
  return structuredClone({v:1,rescue06:lift06.s.wh,ledger:q,watch:d,wh:w.wh,water:w.water,waste:w.waste,monitor:w.monitor})
 }
 function validate(r,batch){
  if(!r||r.v!==1||'rescue06' in r&&!valid(r.rescue06,rating06.capacity)||!validLedger(r.ledger)||!valid(r.wh,400)||!valid(r.monitor,1e8)||!valid(r.water,16)||!valid(r.waste,16)||r.water+r.waste!==16||r.ledger.used!==r.waste)return false
  const b=r.watch
  if(!b||!Number.isInteger(b.failed)||!valid(b.failed,1e6)||!['G08',''].includes(b.mentor)||!Number.isInteger(b.progress)||!valid(b.progress,3)||typeof b.cert!=='boolean'||b.cert&&(b.progress!==3||b.mentor!=='G08')||batch!==2&&(b.progress||r.ledger.used))return false
  return ['extra','debt','rest','sleep'].every(k=>Array.isArray(b[k])&&b[k].length===12&&b[k].every(v=>valid(v,32*86400)))&&
   b.extra.every((x,i)=>Math.abs(x-b.rest[i]-b.debt[i])<.0001)
 }
 function restore(r){
  lift06.s.wh=r.rescue06??rating06.capacity
  Object.assign(q,r.ledger);Object.assign(d,r.watch)
  for(const k of ['wh','water','waste','monitor'])w[k]=r[k]
  assign()
 }
 return {s,q,w,lift06,board,clinic,crew,dc,clock,command,advance,hold,checkpoint,validate,restore,load:clinic.load,drill,
  traffic,front04,fleet,clearance07:()=>clearance07(s.offset07),get run(){return run},get mode(){return mode},get proposed(){return proposed},get group(){return group}}
}

// A staffed practice watch has a separate roster, clock, supplies, doors
// and damage controller. Uses the same routing and event code as the ship.
export function exercise(map,source='HL28.5shop',shaft='main',n=13){
 let time=9*3600-start
 const dc=pressure(map.fit,true),chart=()=>map,grid={powered:()=>true}
 const escape=dc.escape=rescueWay({x:201,y:0,z:0},dc)
 if(source==='M02'||source==='O2')escape.configure(true)
 const crew=crewWatch(chart,dc),fleet=ants(crew),way={doors:[0,0]}
 crew.add(n,true)
 if(n>=8)fleet.expand(1)
 if(n>=13)fleet.expand(2)
 for(const r of crew.list)r.id=assignment(r.i,9).dest
 if(crew.list[5])crew.list[5].id=source
 if(['cDown','ax316'].includes(source)&&n===13){
  // Independent exercise initial conditions. The live watch always musters.
  for(const i of party)crew.list[i].id=source
  const person=crew.list[8],from=map.nodes.get('ax321.45')
  const target='ax318'
  const length=Math.abs(map.nodes.get(target).x-from.x)
  person.id='ax321.45'
  person.leg={id:target,kind:'walk',cost:length,total:length/1.3,t:1.24/1.3}
 }
 const m=medicalPlant({chart,clock:()=>time,dc,grid,crew,fleet,clinic:isolation(),drill:true})
 Object.assign(m.s,{source,shaft})
 function tick(seconds){
  while(seconds>1e-8){
   const e=m.run?.step()
   const dt=Math.min(seconds,e?.kind==='cycle'||e?.door?.length ? .125 : e ? .5 : 2)
   seconds-=dt;time+=dt
   if(dc.s.lifts.size)dc.advance(dt,null,true)
   crew.advance(dt,time);m.advance(dt);escape.advance(dt,way,true)
  }
 }
 function until(h){
  const seconds=h*3600-start-time
  if(!m.run&&seconds>0&&seconds<=43200)tick(seconds)
 }
 return Object.assign(m,{tick,until})
}
