import {open11,select11,launch11,sign11,wh11,restore11} from './stockLedger.js'
import {unit11,stroke11,hoist11} from './stockStroke.js'
import {queue11,post11,in11,escape11} from './stockCrew.js'

// The storage journal owns the one sealed load. The door, duty roster,
// power feeds, ship clock and ant reservation are the existing ship devices.
export function stock11(d){
 const {mission,rail,crew,ants,grid,pressure,position}=d,live=mission.live
 const staff=queue11(crew)
 const s={time:0,staged:null,stop:'',frame:null,issue:'',last:'',returning:false}
 const data=()=>live.state
 const job=()=>s.settling?.trip||open11(data())
 const booked=()=>!!job()||!!s.staged||staff.active()
 const operator=()=>d.panel()==='舰内'&&post11(position())&&!rail.moving&&rail.hub===431&&rail.offset===90
 const unit=()=>ants.s.units.find(v=>v.core===unit11&&v.active&&v.type==='B01')
 let plan,tracked,cold=true,actor
 function setHeld(msg){
  s.issue=msg
  return false
 }
 function permit(){
  if(!grid.main())return '主电中断'
  if(!['cargo','scan','shop','crew','life','pump','water'].every(k=>grid.powered(k)))return '支路失电'
  if(!d.drive[1]||rail.fault11)return '后环未同步'
  if(pressure.s.id)return '损管隔离'
  if(ants.s.shutdown)return '消防隔离'
  if(!live.saved())return '存档已锁，导出后刷新核对'
  return ''
 }
 function free(){
  const a=unit()
  if(!a)return 'MYR-13 未到位，请先按盖亚批次完成第三批入驻'
  if(a.yield06||a.yield07||a.job&&a!==actor)return '医疗或其他任务已占 MYR-13'
  if(!job()&&a.wh<=66)return 'B01 电量不足'
  if(live.demo||live.oreCargo||live.flowCargo||live.processing||live.returning||live.lineBusy||
    !job()&&live.busy||d.monitor.active()||d.monitor.duty()||rail.receiving||mission.batch()||data().order||
    data().bLine?.trip||data().bLine?.had?.job||data().pilot?.job||data().flow?.job||data().ore?.job)return '请先清空 W05、原批交接和货轨'
  return ''
 }
 function lockUnit(){
  const a=unit(),j=job()
  if(!j||!a||a.yield06||a.yield07||a.job&&a!==actor)return false
  actor=a;a.job=-11;a.charge=false
  a.wh=Math.min(a.wh,wh11(j))
  return true
 }
 function release(){
  if(actor?.job===-11)actor.job=0
  actor=null
  rail.refreshStock=true
  delete rail.delivery.stock11;delete rail.delivery.locked11
  s.frame=s.staged=plan=null
  staff.release();s.returning=staff.active()
 }
 function sync(){
  const j=job()
  if(!j)return
  s.frame=plan.pose(j.t)
  rail.gate=s.frame.gate
  rail.delivery.stock11=s.frame
  rail.delivery.locked11=!!j.hold||!!s.stop
  rail.liveStock=live
 }
 function attach(){
  const book=data().stock11
  if(tracked===book)return
  const prior=tracked;tracked=book
  const j=job()
  if(!j){if(prior?.trip)release();return}
  j.hold='重载待复点'
  if(cold)staff.prepare(true)
  else if(!staff.active()&&crew.list.some(a=>['E02','rack4'].includes(a.id))){
   // Import may meet an occupied live deck. Restore the locked envelope
   // on cold load rather than transporting the current staff across it.
   s.stop='已保存原批 · 重新载入后在复点线接班'
  }
  plan=stroke11(j)
  s.staged=null;rail.refreshStock=true
  lockUnit();sync()
 }
 // Re-read the previous generation before every mutation. A rejected
 // write blocks the instrument even if a second tab has already advanced.
 function write(next){
  if(!live.saved())return setHeld('库存锁定，请先导出核对')
  const old=data().stock11
  try{
   live.unchanged()
   data().stock11=tracked=next
   if(!live.write())throw Error('库存写入未确认')
  }catch(e){
   tracked=data().stock11=old
   s.stop='库存写入冲突'
   return setHeld(s.stop)
  }
  return true
 }
 function hold(reason){
  const j=job()
  if(!j||j.hold||s.settling)return false
  const ok=write({...tracked,trip:{...j,hold:reason}})
  if(!ok)s.stop=reason
  sync()
  return ok
 }
 function stop(){
  const j=job()
  if(!j)return ''
  if(!live.saved())return '库存冲突'
  if(s.stop||j.hold)return s.stop||j.hold
  return ''
 }
 function ready(){
  return permit()||free()||(!operator()?'请本人到后环复点线':staff.check()||
   (!staff.clear()?'人员正在撤至侧带':live.saving()?'等待原档写入完成':''))
 }
 function settled(){
  if(live.saving())return
  try{
   if(!live.saved())throw Error('本地库存锁定')
   live.unchanged()
   s.last='原罐回座 · 本批复点一次'
   s.settling=null
   release()
  }catch{
   tracked=data().stock11=s.settling
   s.settling=null
   s.stop='签收写入冲突 · 原批保持锁定'
   sync()
  }
  live.pending11=false
  live.refresh()
 }
 function act(k){
  attach()
  s.issue=''
  const j=job()
  if(s.settling)return setHeld('正在核对签收回写')
  if(k==='hold'&&j)return hold('人工制动')
  if(k==='cancel'&&s.staged&&!j){release();return true}
  if(!operator())return setHeld('请沿人行线到损管闸外侧黄框')
  if(k==='arm'&&!j&&!s.staged&&!s.returning){
   const row=select11(data())
   const issue=permit()||free()||staff.check()
   if(issue||!row)return setHeld(issue||'无未复点的满载净水原罐')
   if(!staff.prepare())return setHeld('等待清场')
   s.staged={id:row.id,sector:row.sector,bin:row.bin}
   return true
  }
  const note=ready()
  if(note)return setHeld(note)
  try{
   if(k==='go'&&!j&&s.staged){
    if(rail.gate>0||staff.through())return setHeld('等人员门复闭')
    const row=select11(data())
    if(!row||['id','bin','sector'].some(u=>row[u]!==s.staged[u]))return setHeld('封签已变，撤单重核')
    const book=launch11(data(),row,unit())
    if(!write(book))return false
    plan=stroke11(row);s.staged=null;s.stop=''
    rail.refreshStock=true
    lockUnit();sync()
    return true
   }
   if(!j||!lockUnit())return setHeld('无可复核在途原罐')
   if(s.stop||!live.saved())return setHeld('先处理库存写入冲突')
   restore11(data(),tracked)
   if(Math.abs(rail.gate-s.frame.gate)>1e-6)return setHeld('门位未对正')
   if(k==='check'&&j.hold){
    const valid=write({...tracked,trip:{...j,hold:''}})
    sync()
    return valid
   }
   if(k==='sign'&&!stop()&&j.t===plan.end&&rail.gate===0){
    const previous=tracked
    if(!write(sign11(data())))return false
    s.settling=previous
    live.pending11=true
    settled()
    return !s.stop
   }
  }catch(e){return setHeld(e.message)}
  return setHeld('未到签收位或尚未复点')
 }
 function advance(dt){
  if(!Number.isFinite(dt)||dt<=0)return
  s.time+=dt;attach();cold=false
  if(s.settling){settled();return}
  const j=job()
  if(s.staged&&(pressure.s.id||!operator()))release()
  if(staff.active()&&grid.powered('crew')){
   const rescue=!!j&&pressure.s.id==='R02'
   // The captain uses the certified cycling lock first. Other staff
   // queue behind the outer jamb until the passenger has cleared.
   if(!rescue||!pressure.s.masked)staff.step(dt,rail.gate,rescue)
  }
  if(!staff.active())s.returning=false
  if(!j)return
  const powered=permit(),reserved=lockUnit()
  if(stop()){sync();return}
  const issue=powered||free()||(!reserved?'原底盘未复核':!operator()?'责任人离位':
   !staff.clear()||staff.check()?'人员未清':Math.abs(rail.gate-s.frame.gate)>1e-6?'门锁失证':'')
  if(issue){hold(issue);return}
  if(j.t>=plan.end||live.saving())return
  const t=Math.min(plan.end,j.t+dt)
  const next={...j,t}
  if(actor.wh-(t-j.t)*60/3600<60){hold('车载电量不足');return}
  if(write({...tracked,trip:next})){
   actor.wh=Math.min(wh11(next),actor.wh-(t-j.t)*60/3600)
   sync()
  }else sync()
 }
 const arm=()=>!!s.staged||!!job()
 const gate=()=>job()?s.frame?.gate??0:null
 const block=(x,z)=>arm()&&z>escape11+.024&&in11({plane:'R02',x,z})
 const approaching=(a,id)=>booked()&&a.id==='R02-car'&&id==='R02'
 const watts=()=>job()&&!stop()&&s.frame?.tool&&job().t<plan.end?hoist11:0
 const api={s,operator,act,advance,job,stop,ready,permit,booked,free,gate,through:staff.through,
  clear:staff.clear,unit,block,approaching,watts,active:()=>!!job(),signed:()=>(s.settling||data().stock11)?.signed.length||0}
 rail.stock11=pressure.stock11=api
 attach()
 return api
}
