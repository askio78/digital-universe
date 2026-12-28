import {actions,permission,grant} from './zeusPolicy.js'
import {observe,evidence,fresh} from './zeusSignals.js'
import {ratings} from './powerSpec.js'
import {pathsTo} from './pathfinder.js'

function clearance(d,k){
 const {medical:m,grid:g,crew,pressure,cores,rail,ants,monitor}=d
 if(!g.main()||!g.powered('life')||!g.powered('pump')||g.s.protect||g.s.low||
  g.s.temperature>=ratings.warnK||g.s.demand+.15>g.main()*ratings.mainMW)return '电热余量不足'
 if(k==='cool'||k==='reserve'){
  const b=cores.bays[Number(k==='reserve')]
  return !b.online||b.boost||cores.power&&!cores.power.supply(b)||!g.powered(b.feed)?'支路停用或已有备用泵工作':''
 }
 if(cores.power?.low()||cores.power?.abnormal())return '保安余量或独立直报未恢复'
 if(pressure.s.id||cores.front?.busy()||cores.s.sealed||cores.unsafe())return '损管优先 · 通道隔离'
 if(k==='scan')return !g.powered('scan')||rail.scanBay||monitor.duty()||rail.patrols[0].manual&&!rail.patrols[0].done?'仓储占用或支路停用':''
 if(!g.powered('crew')||!g.powered('shop')||m.q.bed||m.s.training)return '人员或工位受限'
 if(k==='medical'){
  if(crew.list.length!==12)return '未满编 · 无法召回双人护送与接收岗'
  if([3,6,7].some(i=>!m.board.eligible(i))||!m.board.qualified(7))return '护送或接收资格不足'
  return ''
 }
 const i=k==='ant'?3:1
 if(!crew?.onPost?.(i)||!m.board.eligible(i))return '监护员离岗、疲劳或需补休'
 if(!pathsTo(d.chart(),crew.list[i].r.post,pressure).costs.has(d.chart().nodes.get('ax100')))return '监护岗通路中断'
 if(k==='ant')return ants.reason('steps')
 return !d.forge.canSurvey()?'首件已开单、演练占用或设备受限':''
}
// Device acknowledgements, not elapsed animation time, close work orders.
function execute(d,r){
 const {rail,watch,ants,medical:m,forge,cores}=d
 switch(r.kind){
  case 'scan':{
   const ref=watch.warehouse.reports[0]
   rail.scanBay=1
   let pending=true,own
   return ()=>{
    const v=watch.warehouse.reports[0]
    if(pending&&v===ref)return ''
    if(pending){pending=false;own=v}
    if(v!==own||v?.id!==1)return '转现场 · 原车另有指令'
    return v.done?'01 架扫描完成':''
   }
  }
  case 'ant':{
   if(!ants.assign('steps'))return
   const job=ants.s.job,u=ants.current(),wh=u.wh
   r.device=job.core+' / #'+job.id
   return ()=>job.done?job.core+' · 完成，用电 '+(wh-u.wh).toFixed(3)+' Wh':job.stop?'转现场 · '+job.stop:''
  }
  case 'guard':{
   if(!forge.survey())return
   const job=d.mission.live.state.forge
   return ()=>job.hold||d.mission.live.state.forge!==job?'转现场 · 首件保位':job.step>0?'WO-047-02 取证结束 · 等待现场验零':''
  }
  case 'medical':{
   if(!m.command('reserve',true))return
   const id=m.q.id
   return ()=>m.q.id!==id||!m.q.bed?'转现场 · 医疗账变化':id+' · 已召回 G04 / G07，双签留在 AS'
  }
  case 'cool':case 'reserve':{
   const b=cores.bays[Number(r.kind==='reserve')]
   b.boost=b.i?180:60
   return ()=>!d.grid.powered(b.feed)||!b.online?'转现场 · 泵停供':b.boost>0?'':b.id+' · 备用泵周期结束'
  }
 }
}
export function commandWatch(d,audit){
 const [z,a]=d.cores.bays
 const s={now:0,routine:true,link:true,epoch:1,serial:0,log:[],pending:[],active:[],history:[],manual:false,
  auto:false,paused:false,check:false,halt:false,grant:null,approval:null,feed:[],mute:false,next:0,note:''}
 let sampleAt=-1,hadMain=true,inRescue=false
 const ready=()=>d.cores.power?.data(0)!==false&&z.mode==='运行'&&z.online&&!z.trip
 const review=()=>d.cores.power?.data(1)!==false&&a.mode==='运行'&&a.online&&!a.trip
 function sample(){
  if(!s.mute&&ready()){s.feed=observe(d,s.now);sampleAt=s.now}
 }
 function record(msg,r,by='舰长'){
  const row={time:s.now,by,id:r?.id??0,kind:r?.kind||'control',msg}
  s.log.unshift(row)
  s.note=msg
  return row
 }
 function finish(r,msg){
  s.pending=s.pending.filter(x=>x!==r)
  s.active=s.active.filter(x=>x!==r)
  const final=record(msg,r,actions[r.kind].owner)
  delete r.poll
  r.outcome=final;r.after=evidence(d)
  s.history.unshift(r)
  return r
 }
 function decide(r){
  if(!s.pending.includes(r))return false
  sample()
  const spec=actions[r.kind]
  const valid=['GRID','DC','TIME',spec.source,...(['ant','guard','medical'].includes(r.kind)?['GAIA','MED','NAV']:[])].every(k=>fresh(s.feed,k,s.now))
  const denied=permission(r,{...s,online:ready(),review:review(),fresh:valid})
  if(denied){
   if(r.kind==='reserve'&&denied==='等待舰长逐单批准'){
    r.hold=denied;record(denied,r,'ZEUS');return false
   }
   finish(r,'拒绝 · '+denied);return false
  }
  r.before=evidence(d)
  r.auth=spec.rank===1?{rule:'日常',epoch:s.epoch}:{...(spec.rank===2?s.grant:s.approval)}
  const block=clearance(d,r.kind)
  const objection=audit?.review(r,review(),block)
  if(objection){r.hold=objection;record('暂停 · '+objection,r,'ATHENA');return false}
  if(block){finish(r,'拒绝 · '+block);return false}
  const poll=execute(d,r)
  if(!poll){finish(r,'现场拒绝 · '+(r.kind==='medical'?d.medical.s.note:'复查资源及占用'));return false}
  if(spec.rank===2)s.grant.left--
  if(spec.rank===3)s.approval.left--
  r.hold='';r.poll=poll;s.pending=s.pending.filter(x=>x!==r);s.active.push(r)
  record('已下发 · '+spec.title+(spec.rank>1?' · 已报舰长':''),r,'ZEUS')
  return true
 }
 function issue(kind,by='舰长'){
  if(!Object.hasOwn(actions,kind)||by!=='ZEUS'&&!s.link)return false
  const old=[...s.active,...s.pending].find(r=>r.kind===kind)
  if(old){record('已存在 · 仅查原单',old,by);return false}
  const r={kind,actor:'ZEUS',id:++s.serial,at:s.now,epoch:s.epoch,initiator:by}
  s.pending.push(r);record(actions[kind].title,r,by)
  return decide(r)
 }
 function invalidate(){
  s.epoch++;s.approval=s.grant=null
  for(const r of [...s.pending])finish(r,'撤销 · 未执行')
 }
 function authority(k,id){
  if(k==='lost'){
   s.link=!s.link;s.approval=s.grant=null
   if(s.link)s.check=true
   record(s.link?'链路恢复 · 先核账':'失联 · 维持已授权日常与现场保护')
   return true
  }
  if(!s.link){record('失联 · 不能远程授权',null,'BR');return false}
  switch(k){
   case 'grant':
    if(s.check||s.manual||s.paused||!ready()||s.grant?.left&&s.grant.end>s.now)return false
    s.grant=grant('cool',s.now,s.epoch);record('已授权 Z 备用泵 · 300 秒内限一次');return true
   case 'approve':{
    const r=s.pending.find(v=>v.id===id&&v.kind==='reserve')
    if(!r||s.manual||s.check||s.paused||!ready())return false
    s.approval=grant('reserve',s.now,s.epoch,id)
    record('本单批准 · 60 秒有效',r)
    return decide(r)
   }
   case 'retry':case 'cancel':{
    const r=s.pending.find(v=>v.id===id)
    if(!r)return false
    if(k==='retry')return decide(r)
    finish(r,'舰长驳回 · 未执行');return true
   }
   case 'revoke':invalidate();s.routine=s.auto=false;record('撤销全部未执行授权 · 在途交给现场');return true
   case 'routine':s.routine=!s.routine;if(!s.routine)s.auto=false;record(s.routine?'开放常规单':'暂停常规单');return true
   case 'auto':
    if(!s.routine||s.manual||s.paused||!ready()||s.check)return false
    s.auto=!s.auto;s.next=s.now;record(s.auto?'每 5 分钟择空巡查':'停止排程');return true
   case 'pause':s.paused=!s.paused;record(s.paused?'暂停新单 · 现场保位':'解除暂停');return true
   case 'take':return takeover()
  }
  return false
 }
 function takeover(){
  invalidate();s.manual=s.check=true;s.auto=false
  record('人工接管 · 现场负责在途设备，暂停新单')
  return true
 }
 function advance(dt){
  s.now=d.watch.seconds
  const emergency=d.cores.unsafe()||d.cores.front?.busy()||d.cores.power?.abnormal()||d.cores.power?.low()
  if(emergency&&!inRescue){
   invalidate();s.check=true;s.auto=false;s.inventory=null
   record(d.cores.unsafe()?'计算舱人员待援 · 停止新单，撤出后核账':'前轴或保障降级 · 停止新单，复通后核账',null,'本地')
  }
  inRescue=emergency
  if(hadMain&&(!ready()||!review())){
   s.approval=s.grant=null
   if(!ready())s.check=true
   record('计算舱降级 · 复查在途设备',null,'本地')
  }
  hadMain=ready()&&review()
  if(s.now-sampleAt>=1||sampleAt<0)sample()
  audit?.advance(s,dt)
  for(const r of [...s.active]){
   const msg=r.poll()
   if(msg){finish(r,msg);audit?.receipt(r,review())}
  }
  for(const r of [...s.pending])if(s.now-r.at>=120)finish(r,'到期未执行')
  if(s.auto&&s.now>=s.next&&!s.manual&&!s.paused&&!s.check&&ready()){
   s.next=s.now+300
   if(!clearance(d,'ant'))issue('ant','ZEUS')
   else if(!clearance(d,'scan'))issue('scan','ZEUS')
   else record('无安全窗口 · 顺延巡查',null,'ZEUS')
  }
 }
 return {s,advance,issue,authority,record,ready,review,sample,takeover,audit}
}
