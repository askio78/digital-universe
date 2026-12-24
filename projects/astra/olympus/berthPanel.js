import {faults,outbound,inbound} from './berthControl.js'
import {testLimits as L,travel01} from './berthSpec.js'
import {limit} from './crossLine.js'

const $=id=>document.getElementById(id),el=id=>$('bt'+id)
const text=(node,label)=>{if(node.textContent!==label)node.textContent=label}
const set=(id,label)=>text(el(id),label)
const pct=t=>Math.round(t*100)+'%'
const distance=t=>t.toFixed(2)+' m'
const status=(value,on,off)=>value===1?on:value===0?off:pct(value)
const pair=({fore,aft})=>Math.round(fore)+' / '+Math.round(aft)+' kN'
const advice={
 home:'先封闭两端隔离闸，再回收廊气。',away:'冷移完成，须回接并复检后登舰。',
 close:'两端闸门联动关闭。',drain:'回收廊气，待降至 '+L.vacuum+' kPa 以下。',low:'真空保压 1 秒，监测泄漏。',
 retract:'双闸已闭，收回五节登舰廊。',take:'向冷移机构交接试载。',release:'前后锁分开反馈，均释放后方可移动。',
 out:'冷态下移，保持双闸关闭。',scan:'在终点复核双喷口几何净空。',
 back:'冷态回接，监测横向偏差。',align:'确认偏差不超过 '+L.capture+' m。',latch:'确认前后锁脚分别捕获。',
 load:'将试载交还两组锁座。',extend:'双锁承载，接通密封廊。',fill:'恢复廊压，双闸保持关闭。',
 high:'复压保压 1 秒，重新检查气密性。',open:'压差与气密检查通过，正在开闸。'
}
export function berthPanel({ops,delivery,paused,wake,close}){
 const c=ops.central,s=c.s,panel=$('berthPanel')
 const steps=outbound.map(()=>el('Bar').appendChild(document.createElement('i')))
 const controls=['Force','Trim','Fault','Reset'].map(el)
 for(const [value,name] of Object.entries(faults))el('Fault').add(new Option(name,value))
 const metrics=['Pressure','Drop'].map((name,i)=>{
  const value=document.createElement('span'),unit=document.createElement('em')
  unit.textContent=i?'/ '+travel01+' m':'kPa';el(name).append(value,unit);return value
 })
 const recent=Array.from({length:12},()=>el('Events').appendChild(document.createElement('li')))
 set('Rules','下列试验阈值可在工程参数中调整。锁座和短颈列出满载反力。单锁上限 '+L.seat+' kN，单架 '+L.frame+' kN。保压漂移 ≤ '+L.drift+' kPa，开闸压差 ≤ '+L.match+' kPa。双喷口预测长 '+L.plumeLength+' m，半角 '+L.halfAngle+'°。')
 let local=false
 function present(show,inside=false){
  if(show&&inside&&!ops.atSafety())return
  local=show&&inside
  panel.classList.toggle('local',local)
  if(show&&panel.hidden)panel.scrollTop=0
  if(!show&&panel.contains(document.activeElement))document.activeElement.blur()
  panel.hidden=!show
  if(show)refresh()
  wake()
 }
 const dismiss=()=>local?present(false):close()
 el('Close').onclick=dismiss
 for(const type of ['wheel','pointerdown','touchstart'])panel.addEventListener(type,e=>e.stopPropagation(),{passive:true})
 // Consume Escape before the first-person and study view handlers. Native
 // selects and sliders retain their own arrow keys, and F2 stays global.
 window.addEventListener('keydown',e=>{
  if(panel.hidden||document.querySelector('dialog[open]'))return
  if(e.code==='Escape'){
   e.stopImmediatePropagation();e.preventDefault()
   if(!e.repeat)dismiss()
  }else if(e.code!=='F2'&&['INPUT','SELECT'].includes(e.target?.tagName)&&panel.contains(e.target)&&!['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){
   e.stopImmediatePropagation()
  }
 },true)
 function command(f){
  f();refresh();wake()
 }
 el('Start').onclick=()=>command(()=>ops.dispatch([0]))
 el('Pause').onclick=()=>command(()=>ops.command(s.held?'resume':'pause'))
 el('Clear').onclick=()=>command(()=>ops.command('clear'))
 el('Abort').onclick=()=>command(()=>ops.command('abort'))
 el('Reset').onclick=()=>command(()=>ops.configure(L.trial,L.trim,'none'))
 function adjust(){command(()=>ops.configure(Number(el('Force').value),Number(el('Trim').value),el('Fault').value))}
 el('Force').oninput=el('Trim').oninput=el('Fault').onchange=adjust
 function gap(id,value,bad){
  set(id,value);el(id).className=bad?'warn':'clear'
 }
 function refresh(){
  if(panel.hidden)return
  if(local&&(!ops.atSafety()||!document.body.classList.contains('inside')||!$('drawer').hidden)){present(false);return}
  const data=c.read(),{proof,envelope}=c,run=c.active(),out=s.direction===1,home=c.docked()
  const blocked=run?s.alarm:ops.blocking(0),sequence=out?outbound:inbound
  const index=run?sequence.indexOf(s.phase):7
  const state=blocked?'blocked':s.held?'held':run?'active':'ready'
  if(panel.dataset.state!==state)panel.dataset.state=state
  set('State',s.alarm?'联锁停机':s.held?'暂停 · '+data.phase:run?data.phase:ops.status(0))
  set('Step',run?(s.direction===-2?'中止回稳':out?'离泊':'回接')+'　'+(index+1)+' / 8':ops.berthed(0)?'可登舰':'通道关闭')
  steps.forEach((e,i)=>{const name=i<index?'done':i===index?'current':'';if(e.className!==name)e.className=name})
  text(metrics[0],data.pressure.toFixed(1));text(metrics[1],c.drop().toFixed(1))
  for(const [id,v] of [['Fore',s.fore],['Aft',s.aft]])set(id,status(v,'已锁','已释'))
  set('Sleeve',status(s.sleeve,'接通','收回'))
  set('Hatch',status(s.hatch,'开启','关闭'))
  set('Seal',(s.sealed?'已检漏':'未放行')+' · Δ '+data.delta.toFixed(1)+' kPa')
  set('Offset','偏差 '+distance(data.alignment))
  el('Offset').style.color=data.alignment>L.capture?'#ffac84':''
  gap('Travel',envelope.travel.name+'  '+distance(envelope.travel.distance),envelope.travel.distance<envelope.minimum)
  gap('Gap',data.jet.distance<1e-6?data.jet.name+' 相交':distance(data.jet.distance)+(data.plumeOK?' · 通过':' · 禁点火'),!data.jet.clear)
  gap('End',envelope.final.name+'  '+distance(envelope.final.distance),!envelope.final.clear)
  const issue=s.fault==='none'?'':s.fault==='offset'?'演练 · 回接偏位，只在回接时触发。':'演练 · '+faults[s.fault]+'，开始后观察联锁。'
  set('Message',blocked|| (s.held?out?'已制动。复核后继续，或中止离泊。':'已制动。复核后继续回接。':issue&&!run?issue:advice[s.phase]))
  el('Start').hidden=run
  el('Start').disabled=!!blocked
  set('Start',home?'启动离泊':'启动回接')
  el('Pause').hidden=!run||!!s.alarm
  set('Pause',s.held?'继续':'暂停')
  el('Clear').hidden=!s.alarm
  el('Abort').hidden=!run||!out||!s.held||!!s.alarm
  const {line,demo,receipts}=delivery
  set('Line','B1 '+(demo?'演练':'实采')+' · '+(line?(delivery.lineHold?'失电':paused()?'暂停':line.phase):'待命')+' '+receipts.filter(Boolean).length+'/'+limit)
  el('Line').classList.toggle('running',!!line)
  set('Total','上抬 '+ops.s.fit.rise+' m')
  for(const node of controls)node.disabled=!!ops.sim.queue.length
  for(const [name,value] of [['Force',proof.force],['Trim',proof.trim],['Fault',s.fault]]){
   if(el(name).value!==String(value))el(name).value=value
  }
  set('ForceVal',proof.force+' kN');set('TrimVal',(proof.trim>0?'+':'')+proof.trim+' m')
  gap('Peak','峰值 '+pct(proof.peak),!!proof.issue)
  gap('LoadsSeat',pair(proof.lock),proof.lock.ratio>1)
  gap('LoadsFrame',pair(proof.frame),proof.frame.ratio>1)
  set('Guide',Math.round(data.guide)+' kN')
  set('Buffer',data.buffer.toFixed(1)+' kPa')
  set('Bearing',pct(s.share))
  set('Count',s.passes+' 离泊 · '+s.returns+' 回接 · '+s.stops+' 停机')
  if(el('History').open){
   const r=s.record
   set('Record',r?r.result+' · '+r.seconds.toFixed(1)+' s · +'+r.rise+' m · '+r.force+' kN · 终点 '+distance(r.clearance):'本次会话内保留最近 12 项，计时只含执行时长。')
   recent.forEach((node,i)=>{
    const n=s.events[i]
    node.hidden=!n
    if(n)text(node,n.at.toFixed(1)+' s　'+n.event)
   })
  }
 }
 el('History').ontoggle=refresh
 return {present,refresh,local:()=>local,station:()=>present(!local,true)}
}
