import {assess} from './forgeLedger.js'
import {manifest} from './crossLine.js'
import {evidence,observe} from './zeusSignals.js'
import {ratings} from './powerSpec.js'

// No dispatch dependency. ATHENA samples the devices separately and has
// no reference to a grant, the pilot controls or a stock writer.
export function supervisor(d){
 const [z,a]=d.cores.bays
 const s={log:[],feed:[],alarm:'',rescue:false,last:-1,unread:0,missed:0,receipts:[]}
 const powered=b=>b.online&&['运行','保安'].includes(b.mode)
 function report(msg,id=0,urgent=false){
  const item={time:d.watch.seconds,id,msg,urgent}
  s.log.unshift(item)
  if(urgent)s.unread++
  return item
 }
 function review(r,on,block){
  const m=d.medical
  if(!on){
   if(['guard','medical'].includes(r.kind)||s.rescue&&r.kind==='ant')return '等待雅典娜独立复核'
   return ''
  }
  const direct=evidence(d)
  let reason=''
  if(r.kind==='ant'&&(s.rescue||m.s.waiting||m.s.alarm||m.q.bed))reason='G04 已留作救援 · 请改派仓储巡查'
  if(r.kind==='medical'&&(block||!m.s.signal||!m.s.brake||!m.s.latches||!m.s.sight))
   reason=(block||'护送链未闭合')+' · 就地保护，G11 禁止代签'
  if(r.kind==='guard'&&(direct.balance!==0||direct.stage!==-1))reason='沿用现役 02 工单 · 禁止重领'
  if(r.kind==='scan'&&d.medical.s.staff===10&&m.q.bed)reason='G11 正在接收 · 暂停仓储'
  if(d.grid.s.temperature>=ratings.warnK)reason='热控预警 · 先减载'
  r.opinion=report(reason||block||'现场输入一致，等待原岗签回',r.id,!!reason)
  r.opinion.basis=direct
  return reason
 }
 function receipt(r,on){
  if(!on){s.missed++;return}
  const q=evidence(d),j=d.mission.live.state.forge
  const issue=q.balance!==0||r.kind==='guard'&&(!j?.before||assess(j.before)!=='隔离后复核')
  s.receipts.push(r.id)
  report(issue?'证据不全 · 禁止复通':'现场回执复核 · '+r.outcome.msg,r.id,issue)
 }
 let old=''
 function advance(){
  const t=d.watch.seconds
  if(!powered(a)||d.cores.power?.data(1)===false){s.alarm='雅典娜直报中断 · 仅现场保护';s.bayRevision=null;old='';return}
  if(t-s.last<.5&&s.bayRevision===d.cores.s.revision)return
  s.bayRevision=d.cores.s.revision
  s.last=t;s.feed=observe(d,t)
  const {grid,pressure,medical:m,mission,cores}=d,state=mission.live.state
  const q=evidence(d),b=manifest(state),j=state.forge
  const hazards=[
   cores.power?.data(0)===false?'宙斯光路断开 · 雅典娜独立直报':'',
   cores.front?.busy()?'前轴损管 · 禁止穿越故障段':'',
   cores.power?.abnormal()?'核实火区、电源和本地保护':'',
   cores.power?.low()?'保安时限不足 · 暂停新单':'',
   !powered(z)||z.mode!=='运行'?'宙斯离线 · 现场保持，人工接管':'',
   a.mode==='保安'?'仅保安直报 · 暂停高级复核':'',
   !grid.main()?'主电中断 · 现场保供':'',
   pressure.s.id?pressure.s.id+' 隔离 · 按损管台撤离':'',
   d.gaia.s.stores.blocked?'生活保障短缺 · 核对分项缺口':'',
   cores.alarm()||(cores.s.sealed?'主轴封闭 · 核人数、余氧，就地待援':''),
   m.s.waiting||m.s.alarm||m.run?.s.stopped?'医疗等待 · 禁止占用救援通道':'',
   q.balance!==0||b.free<0?'原批不平 · 停止流转':'',
   j?.hold?'02 首件保位 · 等现场复验':'',
   grid.s.temperature>=ratings.warnK?'电热余量不足 · 建议错峰':''
  ].filter(Boolean)
  const alarm=hazards.join(' / ')
  if(s.alarm!==alarm){s.revision=(s.revision||0)+1;report(alarm||'告警条件变化 · 复通仍需人工核准',0,!!alarm)}
  s.alarm=alarm
  const trace=[q.kg,q.free,q.transit,q.plate,q.medical,q.owner,q.cert].join('/')
  if(trace!==old){
   const diag=j?.after?assess(j.after):j?.before?assess(j.before):q.plate
   report('B1 签收 '+q.kg+' kg · 02 '+diag+' · AS '+q.medical+' / '+q.owner)
   old=trace
  }
 }
 return {s,advance,review,receipt,report}
}
