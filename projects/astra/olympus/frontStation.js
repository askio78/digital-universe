import {frontPractice} from './frontPractice.js'
import {frontRig} from './frontRig.js'
import {steps} from './medicalLedger.js'
import {clearance04} from './frontLimits.js'
const mm=x=>Math.round(x*1000)+' mm'
const limits=clearance04()
const views={follow:'跟随',top:'俯视',spoke:'径向',gate:'双闸',bed:'床位',room:'住舱',all:'环廊'}
const modes={live:'现役',sync:'R01 接驳',yield:'避让',gate:'双闸',bed:'靠床',back:'康复',room:'返舱',pin:'锁证丢失',air:'失压',loss:'断同步'}
const links=[['med','医疗工单'],['05','05 绕行'],['06','06 转运'],['07','07 短井'],['08','08 避难']]
export const station04={name:'前环医疗与住舱',zone:'AS   /   R01     ·     04',create(root,env){
 const rig=frontRig(root)
 return {views,modes,open(mode){
  const live=mode==='live',m=live?env.medical:frontPractice(env.guide.current(),mode)
  const {q,w,s,front04:f}=m,fs=f.s
  function read(){
   const e=m.run?.step(),r=m.run?.s,pos=fs.point,stage=steps[q.phase]||q.phase
   const fault=!!(r?.stopped||w.alarm||s.alarm),waiting=!!r?.hold
   const room=m.mode==='back'&&pos?.s04<24||q.phase==='home'||q.phase==='clean'
   const metric=room?'床架侧余 '+mm(limits.bunk):pos?.ring04?'径向行程 '+(pos.z-4.5).toFixed(1)+' m':
    e?.door?'端握 3.60 m · 闸宽 1.60 m':'靠柜余量 '+mm(limits.bed)
   const hint=room?'停位沿 s 减小 160 mm，门框侧余 180 mm。计入误差后床架侧净余 '+mm(limits.budget.bunk)+'，低速监护。':
    pos?.ring04?'原车原组锁定同一辐条。故障制动，信号恢复后仍须人工复核。':
    e?.door?'单门放行，原地保持另一道闭锁。扣门扇、误差和制动后缓冲余量 '+mm(limits.budget.buffer)+'。':
    '床心 4.36 m，原步行点 3.65 m。先回转，再横移到床。扣除停车与误差余 '+mm(limits.budget.cabinet)+'。'
   const orders=[]
   if(!live&&r)orders.push(!s.signal||!w.fan||!w.proof?['restore','恢复保障','go']:['stop','断开通信','stop'])
   if(w.alarm)orders.push(['ack','复核门压','go'])
   if(r?.stopped)orders.push(['resume','人工续行','go'])
   if(!live&&q.phase==='bed')orders.push(['match','核对 G06 腕带','go'])
   if(!live&&q.phase==='matched')orders.push(['send','G04 送签','go'])
   if(!live&&q.phase==='readback')orders.push(['accept','G08 接签','go'])
   if(!live&&q.phase==='home')orders.push(['confirm','G06 到舱回执','go'])
   if(!live&&q.phase==='clean')orders.push(['clean','清洁结案','go'])
   return {phase:fault?'就地保护 · '+stage:e?.label||stage,
    note:r?.hold||fs.reason||(r?'同一移动床 · G04 与 G07 全程随护 · '+stage:live?'通过「医疗工单」进行召回、签收与轮值，关闭本台不会暂停运行。':s.note||'已停稳，核对回执或选择下一段。'),
    progress:r?(r.i+r.t/e.time)/r.steps:fs.last?1:0,metric,hint,fault,wait:room||waiting,
    rules:'人员与 B01 先退出保护带。05、06、07、08 共用班组互斥。救援口只出，门槛压占时先保车上人员。现役读同一工单。',
    orders,links,alert:fs.reason||s.note,rows:[
     ['工单 · 责任人',(q.id||'待命')+' / '+q.owner],
     ['A 门 / B 门',Math.round(100*w.A)+'% / '+Math.round(100*w.B)+'%',w.occupied04?'hold04':''],
     ['负压 / 锁证',w.pa.toFixed(1)+' Pa · '+(w.proof?'在位':'丢失'),w.alarm?'fault04':'lit04'],
     ['停位',pos?.s04<61?'s '+pos.s04.toFixed(2)+' m':fs.last?.proof?fs.last.dest==='room7'?'19.34 · 归舱':'56.40 · 锁床':'待核'],
     ['B01 / 退让人次',(fs.core?f.clear()?'锁止':'退避':'在位')+' / '+fs.yielded],
     ['随行气量 / 医材', (r?Math.floor(r.air)+' s':'—')+' / '+q.kits+' 份',r?.air<120?'hold04':''],
     ['通行',r?.pass04||fs.last?.doors||'未越闸']
    ]}
  }
  return {clock:m.clock,read,frame:view=>rig(m,view),paused:!!m.run?.s.stopped,rate:mode==='sync'||mode==='back'?4:1,
   tick(dt){m.tick(dt);return !!m.run&&!m.run.s.stopped||!!w.dockProof},
   next(){
    const first=m.run?.step()
    for(let n=0;n<260&&first&&first===m.run?.step()&&!m.run.s.stopped;n++)m.tick(.125)
    if(w.dockProof)m.tick(1.5)
   },
   action(k){
    if(!live&&k==='stop'&&m.run){s.signal=false;m.tick(.125);this.play=false;return '原车制动 · 先恢复通信'}
    if(!live&&k==='restore'){
     s.signal=w.proof=w.fan=true;m.tick(3)
     return w.alarm?'保障恢复 · 先复核门压，再续行':'通信恢复 · 仍需人工续行'
    }
    if((live&&!['ack','resume'].includes(k))||!['ack','resume','match','send','accept','confirm','clean'].includes(k))return ''
    const ok=m.command(k,k==='match'?'G06':undefined)
    if(!live&&ok&&m.run&&!m.run.s.stopped)this.play=true
    return ok?(k==='ack'?'门压确认 · 车辆保持':'已执行 · '+steps[q.phase]):s.note||'条件不足，保持原位'
   }}
 }}
}}
