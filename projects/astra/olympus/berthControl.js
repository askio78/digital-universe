import {testLimits as L,travel01} from './berthSpec.js'
import {survey,reactions,jetSurvey} from './berthEnvelope.js'
import {ease} from './harbour.js'

// Only the installed central berth uses this controller. The study models
// and the two flanking ships keep their original mechanisms and commands.
export const faults={
 none:'正常',leak:'保压泄漏',sleeve:'伸缩廊卡滞',aft:'后锁卡滞',
 path:'脱离区占用',jet:'终点喷流区占用',offset:'回接偏位'
}
export const phases={
 home:'已锁定',close:'关闭双闸',drain:'回收廊气',low:'真空保压',retract:'收回登舰廊',
 take:'载荷交接',release:'双锁释放',out:'冷态移出',scan:'喷流复核',away:'已脱离',
 back:'冷态回接',align:'对中复核',latch:'双锁捕获',load:'锁座承载',extend:'接通登舰廊',
 fill:'廊内复压',high:'气密复检',open:'均压开闸'
}
export const outbound=['close','drain','low','retract','take','release','out','scan']
export const inbound=['back','align','latch','load','extend','fill','high','open']
const approach=(x,to,step)=>Math.abs(x-to)<=step+1e-10?to:x+Math.sign(to-x)*step
export function centralBerth(fitting){
 let fit=fitting,modules=[],envelope,proof,plan=[]
 const s={
  phase:'home',direction:0,elapsed:0,age:0,hatch:1,sleeve:1,pressure:L.reference,
  fore:1,aft:1,share:1,rail:0,held:false,alarm:'',fault:'none',sealed:true,
  passes:0,returns:0,stops:0,events:[],record:null,clock:0
 }
 const active=()=>s.direction!==0
 const latched=()=>s.fore===1&&s.aft===1
 const unlocked=()=>s.fore===0&&s.aft===0
 const match=()=>Math.abs(s.pressure-L.reference)<=L.match
 const vacuum=()=>s.pressure<=L.vacuum
 const docked=()=>!active()&&s.phase==='home'&&!s.rail&&s.sleeve===1&&latched()&&s.share===1&&s.hatch===1&&s.sealed&&match()
 const away=()=>!active()&&s.phase==='away'&&s.rail===1&&unlocked()&&!s.share&&!s.sleeve&&!s.hatch&&vacuum()
 const drop=()=>travel01*ease(s.rail)
 const alignment=()=>s.fault==='offset'&&['back','align','latch'].includes(s.phase)?.34:0
 function note(event){
  s.events.unshift({at:s.clock,phase:s.phase,event})
  s.events.length=Math.min(s.events.length,12)
 }
 function recalibrate(){
  const [x,y,z]=fit.fleet[0].at
  const obstacles=modules.slice()
  if(s.fault==='path')obstacles.push({name:'模拟吊具',box:[x,y-26,z,4,4,4]})
  if(s.fault==='jet')obstacles.push({name:'模拟探头',box:[x+98,y-travel01,z+12,2,2,2]})
  envelope=survey(fit,obstacles)
 }
 function setup(next,items=modules){
  fit=next;modules=items
  proof=reactions(fit.fleet[0],proof?.force,proof?.trim)
  recalibrate()
 }
 setup(fit)
 function configure(force,trim,fault='none'){
  if(active()||!Object.hasOwn(faults,fault)||!Number.isFinite(force)||!Number.isFinite(trim)
   ||force<400||force>2600||Math.abs(trim)>12)return false
  proof=reactions(fit.fleet[0],force,trim)
  s.fault=fault
  recalibrate()
  return true
 }
 function reason(){
  if(active())return s.alarm||'01 正在调度'
  if(!docked()&&!away())return '锁座或气密状态异常'
  return proof.issue||envelope.issue
 }
 function phase(name){
  s.phase=name;s.age=0
  note(phases[name])
 }
 function start(){
  if(reason())return false
  const out=docked()
  s.direction=out?1:-1;s.elapsed=0;s.held=false;s.alarm=''
  plan=(out?outbound:inbound).slice()
  phase(plan.shift())
  return true
 }
 function next(){
  if(plan.length){phase(plan.shift());return}
  const released=s.direction===1
  if(released)s.passes++
  if(s.direction===-1)s.returns++
  s.record={result:released?'冷态移出':s.direction===-1?'回接完成':'已中止并回稳',seconds:s.elapsed,
   rise:fit.rise,force:proof.force,trim:proof.trim,peak:proof.peak,clearance:envelope.final.distance}
  s.direction=0;phase(released?'away':'home')
 }
 function halt(msg){
  if(!s.held){s.stops++;note(msg)}
  s.alarm=msg;s.held=true
 }
 function pause(){
  if(!active()||s.held)return false
  s.held=true;note('人工暂停')
  return true
 }
 function resume(block=''){
  if(!active()||!s.held||block||s.alarm)return false
  s.held=false;note('继续执行')
  return true
 }
 // Clear only the injected fault. Never rewrite pressure, position, a
 // measured lock or an external interlock. Restart the failed proof step.
 function clear(block=''){
  if(!s.held||!s.alarm||block)return false
  s.fault='none';recalibrate()
  if(guard())return false
  s.alarm=''
  if(s.phase==='low'){plan.unshift('low');phase('drain')}
  if(s.phase==='high'){plan.unshift('high');phase('fill')}
  note('已复核 · 等待继续')
  return true
 }
 // Retrace an interrupted outbound cycle without resetting an actuator.
 // An abort cannot command a second departure during a return.
 function abort(block=''){
  if(block||!active()||s.direction!==1||s.alarm||!s.held||proof.issue||envelope.issue)return false
  s.direction=-2;s.held=false
  const start=s.rail>0?0:!latched()?2:s.share<1?3:s.sleeve<1?4:s.hatch===0?5:7
  plan=inbound.slice(start)
  phase(plan.shift());note('中止脱离 · 返回锁定位')
  return true
 }
 function guard(){
  if(proof.issue||envelope.issue)return proof.issue||envelope.issue
  if([s.share,s.hatch,s.rail,s.fore,s.aft,s.sleeve,s.pressure/L.reference].some(n=>!Number.isFinite(n)||n<0||n>1))return '传感器读数越界'
  if(s.hatch>0&&(!latched()||s.sleeve<1||s.share<1||!match()||!s.sealed||s.rail))return '未满足通行条件'
  if(s.hatch&&s.phase!=='open'&&s.phase!=='close')return '双闸未闭合'
  if((s.sleeve<1||s.phase==='retract'||s.phase==='extend')&&(!vacuum()||s.hatch))return '廊内残压越限'
  if((s.share<1||s.phase==='take')&&(s.sleeve||s.hatch||!vacuum()))return '卸载前须收廊'
  if((!latched()||s.phase==='release')&&(s.sleeve||s.share||s.hatch||!vacuum()))return '收廊或卸载未完成'
  if((s.rail||s.phase==='out'||s.phase==='back')&&(!unlocked()||s.sleeve||!vacuum()||s.share))return '冷移通道未释放'
  if(s.phase==='latch'&&(s.rail||alignment()>L.capture))return '捕获偏差越限'
  if(s.phase==='open'&&(!latched()||!s.sealed||s.share!==1||s.sleeve!==1||!match()))return '压差或气密复检未通过'
  return ''
 }
 function tick(dt){
  const fail=guard()
  if(fail){halt(fail);return}
  s.age+=dt;s.elapsed+=dt;s.clock+=dt
  const rise=(key,value,time)=>{s[key]=approach(s[key],value,dt/time);return s[key]===value}
  const pressure=(to)=>{s.pressure=approach(s.pressure,to,dt*L.reference/4);return s.pressure===to}
  switch(s.phase){
   case 'close':
    if(rise('hatch',0,1)){s.sealed=false;next()}
    break
   case 'drain':if(pressure(0))next();break
   case 'fill':if(pressure(L.reference))next();break
   case 'low':case 'high':{
    const low=s.phase==='low'
    // Model a bypass to the local recovery tank, preserving total gas.
    if(s.fault==='leak')s.pressure+=dt*(low?1:-1)*1.6
    if(Math.abs(s.pressure-(low?0:L.reference))>L.drift){halt('保压漂移超限');break}
    if(s.age>=1-1e-9){s.sealed=!low;next()}
    break
   }
   case 'retract':case 'extend':{
    const goal=Number(s.phase==='extend')
    if(rise('sleeve',s.fault==='sleeve'?.35:goal,2)){
     if(s.sleeve!==goal)halt('登舰廊行程异常')
     else next()
    }
    break
   }
   case 'take':case 'load':if(rise('share',Number(s.phase==='load'),1.5))next();break
   case 'release':case 'latch':{
    const goal=Number(s.phase==='latch')
    const a=rise('fore',goal,1.6),b=rise('aft',s.fault==='aft'?.32:goal,1.8)
    if(a&&b){
     if(s.aft!==goal)halt('后锁反馈异常')
     else next()
    }
    break
   }
   case 'out':if(rise('rail',1,12))next();break
   case 'back':
    if(alignment()>L.capture&&s.rail<=.15+dt/12){halt('回接偏差越限');break}
    if(rise('rail',0,12))next()
    break
   case 'align':if(s.age>=1-1e-9)next();break
   case 'scan':
    if(drop()!==travel01||!jetSurvey(fit,envelope.objects,drop()).clear)halt('终点喷流净空不足')
    else if(s.age>=1-1e-9)next()
    break
   case 'open':if(rise('hatch',1,1))next();break
   default:halt('未知阶段 · 保持制动')
  }
 }
 function advance(dt,block=''){
  if(!active()||!Number.isFinite(dt)||dt<=0||s.held)return
  if(block){halt(block);return}
  // Bounded substeps prevent slow frames from skipping any interlock.
  while(active()&&!s.held&&dt>1e-9){
   const used=Math.min(.05,dt)
   tick(used);dt-=used
  }
 }
 function read(){
  const jet=jetSurvey(fit,envelope.objects,drop())
  return {pressure:s.pressure,buffer:L.reference-s.pressure,delta:Math.abs(s.pressure-L.reference),
   guide:proof.force*(1-s.share),alignment:alignment(),jet,
   plumeOK:away()&&jet.clear&&!envelope.issue,canBoard:docked(),phase:phases[s.phase]}
 }
 // Public mechanical snapshot only. Session history and all saves stay private.
 function snapshot(){
  const {buffer,delta,alignment,jet,canBoard,plumeOK}=read()
  return {id:'01',mode:'cold-test',phase:s.phase,held:s.held,alarm:s.alarm,simulatedFault:s.fault,
   dropM:drop(),travelM:travel01,fore:s.fore,aft:s.aft,sleeve:s.sleeve,hatches:s.hatch,
   sealed:s.sealed,pressureKPa:s.pressure,recoveredKPa:buffer,deltaKPa:delta,boarding:canBoard,
   proofKN:proof.force,trimM:proof.trim,lockShare:s.share,frameKN:[proof.frame.fore,proof.frame.aft],
   lockKN:[proof.lock.fore,proof.lock.aft],peak:proof.peak,offsetM:alignment,
   limits:{...L},travelGapM:envelope.travel.distance,plumeGapM:jet.distance,endGapM:envelope.final.distance,
   plumeClearAtEnd:plumeOK,issue:s.alarm||proof.issue||envelope.issue}
 }
 return {s,active,away,docked,configure,setup,start,pause,resume,clear,abort,advance,read,reason,drop,snapshot,
  get proof(){return proof},get envelope(){return envelope}}
}
