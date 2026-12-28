import {duration,remaining} from './forePower.js'
import {evidence} from './zeusSignals.js'
import {ratings} from './powerSpec.js'
import {actions} from './zeusPolicy.js'

export function relief(d,z){
 const {s,audit,record}=z,c=d.cores
 let seal=null
 function reset(){seal=null;s.inventory=null}
 // Releasing automated dispatch requires at least one full 1,800 s
 // refuge window, even if the main feeders have already returned.
 function endurance(b){
  return duration(b)
 }
 function blocker(){
  const g=d.grid,m=d.medical
  if(c.unsafe())return c.alarm()||'先撤出并完成清点'
  if(c.power?.abnormal())return '先复通光路、分支与独立保安'
  if(c.bays.some(b=>b.short&&remaining(b.short)<300))return '救援闸保安余量不足 300 秒'
  if(c.abnormal()||d.pressure.busy())return '先复通气密与退路'
  if(!s.link||!z.ready()||!z.review()||s.mute)return '恢复双舱和指挥链路'
  if(!g.main()||!g.pumps()||g.s.protect||g.s.low||g.s.temperature>=ratings.warnK||
    !['life','pump','zeus','athena'].every(g.powered))return '先恢复供能和冷却'
  if(c.bays.some(b=>!b.cold||!(endurance(b)>=1800)))return '保安电热余量不足 1,800 秒'
  if(m.s.alarm||m.s.waiting||m.run?.s.stopped||d.ants.s.job?.stop||d.mission.live.state.forge?.hold||
    d.gaia.s.stores.blocked||audit.s.alarm)return '重大告警未解除'
  if(d.mission.live.saving()||evidence(d).balance!==0)return '原账尚未核清'
  return ''
 }
 function snapshot(){
  const e=evidence(d)
  return {epoch:s.epoch,doors:c.s.revision,alarm:audit.s.revision,blocker:blocker(),
   refuge:c.bays.map(b=>({id:b.id,people:[...b.occupants],air:b.air,incident:b.incident,
    cleared:b.cleared,ready:endurance(b)>=1800})),people:e.people,b1:e.kg,inTransit:e.transit,lot:e.lot,draw:e.draw,plate:e.plate,medical:e.medical,
   owner:e.owner,kits:e.kits,unit:e.ant,serial:e.serial,job:d.ants.s.job?.done,pressure:d.pressure.s.id,
   current:s.active.map(q=>q.id),waiting:s.pending.map(q=>q.id),status:c.bays.map(b=>b.mode),
   grid:d.grid.bus(),locks:c.abnormal(),cargo:!!d.monitor.duty(),water:d.gaia.s.stores.water.toFixed(1)}
 }
 function mayReturn(){
  return !!(seal&&s.inventory&&(s.check||s.manual)&&!blocker()&&seal===JSON.stringify(snapshot()))
 }
 function run(k,n){
  if(['hard','take','mute','lost','seal','cut','cold','restart','feed','revoke'].includes(k))reset()
  if(k==='hard'){
   const p=d.position()
   const x=[100,118,161].find(x=>Math.hypot(p.x-x,p.z)<=(x===118?1.1:.6))
   if(!d.inside()||p.plane!=='axis'||!x||c.front?.unsafe(p))return false
   z.takeover();record('X'+x+' 就地硬停 · 停止智能下单，保留现场保障',null,'本地')
   return true
  }
  if(k==='branch'){
   if(!Array.isArray(n)||!c.power?.command(...n))return false
   reset();s.check=true;s.auto=false;s.approval=s.grant=null
   record(c.power.local.failure,null,'本地');return true
  }
  if(k==='fault'||k==='assist'){
   if(!s.link||!Array.isArray(n)||!c.bays[n[0]])return false
   const [i,key]=n
   if(!c[k](i,key,d.inside()?d.position():undefined))return false
   reset()
   if(c.abnormal()){s.check=true;s.auto=false;s.approval=s.grant=null}
   record(k==='fault'?c.front.state.note:c.bays[i].short.report,null,'舰长')
   return true
  }
  if(!s.link&&k!=='lost')return false
  if(!['ack','lost','inspect','return','take'].includes(k)&&c.power?.data(0)===false)return false
  if(k==='inspect'){
   if(!s.check&&!s.manual)return false
   s.inventory=snapshot()
   seal=s.inventory.blocker?null:JSON.stringify(s.inventory)
   record(s.inventory.blocker||'核对人员、物料、设备和工单 · 再确认交回')
   return true
  }
  if(k==='return'){
   if(!mayReturn()){
    reset();record(blocker()||'状态变化或未达复通条件 · 重新核对');return false
   }
   reset();s.manual=s.check=false;s.epoch++;s.approval=s.grant=null
   for(const r of [...s.pending])z.authority('cancel',r.id)
   record('舰长已交回 · 不重发历史动作');return true
  }
  if(k==='rescue'){audit.s.rescue=!audit.s.rescue;record(audit.s.rescue?'G04 优先救援':'解除 G04 预留，仍核资质');return true}
  if(k==='mute'){s.mute=!s.mute;record(s.mute?'暂停 Z 采样':'恢复 Z 采样');return true}
  if(k==='ack'){audit.s.unread=0;record('舰长已阅 · 保留原报告');return true}
  if(k==='seal'){
   if(!c.isolate(n,d.position()))return false
   record(n+' · 改变隔离状态，未跨越门禁');return true
  }
  if(k==='cut'||k==='cold'||k==='restart'||k==='tray'||k==='feed'){
   const b=c.bays[n]
   if(!b)return false
   if(k==='restart'){if(!c.recover(b))return false}
   if(k==='tray')b.open=!b.open
   if(k==='feed'){if(!c.power.lines[n].fuse)return false;d.grid.isolate(b.feed)}
   if(k==='cold')b.cold=!b.cold
   if(k==='cut'){b.online=!b.online;b.trip=true}
   if(k!=='tray'){s.check=true;s.approval=s.grant=null}
   record(b.label+' · '+({cut:b.online?'接通保安':'停用',cold:b.cold?'冷源复位':'隔离冷源',feed:'切换断路器',restart:'人工复位',tray:b.open?'抽盘':'收盘'})[k])
   return true
  }
  return z.authority(k,n)
 }
 // Two evidence-only records. No action queue, certification, inventory
 // or valid authority can ever be imported from a previous session.
 function archive(read=false,storage){
  try{
   storage??=globalThis.localStorage
   const key='olympus.command.050.',v=1
   if(!read){
    const stamp=Date.now()
    storage.setItem(key+'A',JSON.stringify({v,stamp,log:audit.s.log}))
    storage.setItem(key+'Z',JSON.stringify({v,stamp,log:s.log,orders:[...s.active,...s.pending,...s.history],inventory:snapshot()}))
    record('双份证据已保存 · 不含可执行授权');return true
   }
   const entries=[]
   for(const id of ['A','Z']){
    try{
     const q=JSON.parse(storage.getItem(key+id))
     if(q?.v!==v||!Number.isFinite(q.stamp)||!Array.isArray(q.log))continue
     for(const r of q.log)if(typeof r.msg!=='string'||!Number.isFinite(r.time)||r.kind&&!Object.hasOwn(actions,r.kind))throw Error()
     entries.push({id,stamp:q.stamp,log:q.log.map(r=>({time:r.time,msg:r.msg}))})
    }catch{/* A damaged journal does not suppress the other channel. */}
   }
   s.files=entries
   record(entries.length?'仅查看原记录 · 不重发工单':'未发现有效交班记录')
   return !!entries.length
  }catch{record('本地存储不可写 · 请保留本页');return false}
 }
 return {run,archive,snapshot,mayReturn,endurance,blocker}
}
