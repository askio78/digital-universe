import {evidence} from './zeusSignals.js'
import {actions} from './zeusPolicy.js'

export function relief(d,z){
 const {s,audit,record}=z,c=d.cores
 let seal=null
 function snapshot(){
  const e=evidence(d)
  return {people:e.people,b1:e.kg,inTransit:e.transit,lot:e.lot,draw:e.draw,plate:e.plate,medical:e.medical,
   owner:e.owner,kits:e.kits,unit:e.ant,serial:e.serial,job:d.ants.s.job?.done,pressure:d.pressure.s.id,
   current:s.active.map(q=>q.id),waiting:s.pending.map(q=>q.id),status:c.bays.map(b=>b.mode),
   grid:d.grid.bus(),locks:c.abnormal(),cargo:!!d.monitor.duty(),water:d.gaia.s.stores.water.toFixed(1)}
 }
 function safe(){
  return s.link&&z.ready()&&z.review()&&!c.abnormal()&&!d.pressure.busy()&&d.grid.main()&&
   !d.grid.s.protect&&!s.mute&&!d.mission.live.saving()&&!d.medical.s.alarm&&!d.medical.s.waiting&&
   !d.ants.s.job?.stop&&!d.mission.live.state.forge?.hold&&evidence(d).balance===0
 }
 function run(k,n){
  if(k==='hard'){
   const p=d.position()
   if(!d.inside()||p.plane!=='axis'||Math.hypot(p.x-118,p.z)>1.1)return false
   z.takeover();record('X118 就地硬停 · 停止智能下单，保留现场保障',null,'本地')
   return true
  }
  if(!s.link&&k!=='lost')return false
  if(k==='inspect'){
   if(!s.check&&!s.manual)return false
   seal=JSON.stringify(snapshot());s.inventory=snapshot();record('核对人员、物料、设备和工单 · 再确认交回');return true
  }
  if(k==='return'){
   if(!seal||!safe()||seal!==JSON.stringify(snapshot())){
    seal=null;s.inventory=null;record('状态变化或未达复通条件 · 重新核对');return false
   }
   seal=null;s.inventory=null;s.manual=s.check=false;s.epoch++;s.approval=s.grant=null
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
   if(k==='feed')d.grid.isolate(b.feed)
   if(k==='cold')b.cold=!b.cold
   if(k==='cut'){b.online=!b.online;b.trip=true}
   if(k!=='tray'){s.check=true;seal=null;s.inventory=null;s.approval=s.grant=null}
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
 return {run,archive,snapshot}
}
