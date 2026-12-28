import {openOrder,advanceStage,at,ticket,ledger,holds,target,running,carried,recordHold,assess,instrument,pulses} from './forgeLedger.js'
import {loads} from './forgeSpec.js'
import {pose} from './forgeMotion.js'
import {check} from './flowLedger.js'
import {sample,assay,capture,insert,issue} from './oreLedger.js'
import {initial} from './water.js'
import {ratings} from './powerSpec.js'
const qualified=loads().ok
function fixture(){
 const s=initial(),b=sample('ORE-DRILL-047','HR-01')
 capture(s,b);insert(s,assay(b));issue(s,'metal')
 return s
}
const stepOf=j=>at(j)[0]
const scan=j=>['survey','rescan'].includes(stepOf(j))
const diagnostic=(mode,after,t)=>({...instrument(mode,after),volts:pulses(t,mode,after).map(x=>x.value)})
// A single simulation instance. A hidden panel only stops drawing.
export function forgePlant({live,grid,pressure,repair,wake=()=>{},station=()=>''}){
 let demo=false,school=fixture(),last=null,fault='',reason='local',auto=false,notice='',recheck=0,ready=false
 let dirty=0,acc=0,dwell=0,conflict=false,owns=false,walked=false
 const current=()=>demo?school:live.state
 const note=t=>{notice=t;wake()}
 const why=()=>{
  if(conflict)return 'conflict'
  if(!demo&&!live.saved())return 'storage'
  if(pressure.s.id&&['M02','G01','LC','AX'].includes(pressure.s.id))return 'access'
  if(grid.s.protect||grid.s.temperature>=ratings.warnK||grid.pumps()===0)return 'heat'
  if(!['life','pump','shop'].every(grid.powered))return 'power'
  if(!owns&&repair.active)return 'scan'
  return fault
 }
 function sync(j){
  if(j&&j.step<15){
   if(!owns&&repair.active)return
   owns=true
   repair.claim(scan(j)?j.ms/1000-(j.step===13?132:0):j.step>=14?31:0,scan(j)&&!j.hold)
  }else if(owns){repair.free(j?.step===15);owns=false}
  live.forgeCargo=!demo&&!!(carried(j)&&walked)
 }
 function bind(){
  const j=current().forge
  if(last!==j){
   last=j;recheck=dirty=acc=dwell=0;auto=ready=conflict=walked=false;fault='';notice=''
   if(j&&j.step!==15)recordHold(j,'restart')
   sync(j)
  }
  return j
 }
 function guard(){
  if(demo)return
  try{live.unchanged()}catch{conflict=true;throw Error(holds.conflict)}
  check(!conflict&&live.saved(),'库存不可写 · 从 J 导出当前记录')
 }
 function save(){
  const j=current().forge;dirty=0;last=j;sync(j);wake()
  if(!demo&&!conflict&&!live.write()){
   conflict=true;recordHold(j,'storage');sync(j);note('写入失败 · 保位并导出 J');return false
  }
  return true
 }
 function use(flag,reset=false){
  const j=bind()
  if(j&&j.step!==15&&(!demo||!reset)){note('当前工单未结 · 演练可单独重置');return false}
  if(reset&&flag)school=fixture()
  demo=flag;last=null;reason='local';bind();wake();return true
 }
 function hold(id='stop'){
  const j=bind()
  if(!j||j.step===15)return
  auto=ready=false;recheck=0
  if(!j.hold){recordHold(j,id);save()}
  note(holds[j.hold]+' · 断驱制动，保留原位')
 }
 function command(fn){
  try{guard();fn();return true}catch(e){note(e.message);return false}
 }
 function verify(){
  return command(()=>{
   const j=bind(),block=why()
   check(j?.hold&&!block,holds[block]||'请先保位')
   check(!recheck&&!ready,'复验已启动')
   recheck=8000;note('核对身份、门位、压力及夹持反馈')
  })
 }
 function resume(){
  return command(()=>{
   const j=bind(),block=why()
   check(j?.hold&&ready&&!block,holds[block]||'先复验 8 舰秒')
   if(!demo)check(station()===recoverySite(j),'请在 '+recoverySite(j)+' 核对实物')
   check(!carried(j)||walked,'请在 LC-01 重新核验封匣')
   j.hold='';ready=false;save();note('人工复通 · 原步骤继续')
  })
 }
 const recoverySite=j=>carried(j)?(walked?'forgeMill':'LC-01'):target(j)
 function reclaim(){
  return command(()=>{
   const j=bind()
   check(carried(j)&&!walked&&j.hold&&station()==='LC-01'&&!why(),'到 LC-01 核对原封匣')
   walked=true;sync(j);note('核对原封匣完成 · 未再次领料，请带至 M02 复通')
  })
 }
 function feedback(j){
  const q=pose(j.ms/1000),k=stepOf(j)
  const parked=q.scan.x===342.2&&q.scan.extend===0
  return {zero:0,contact:true,closed:!q.inner&&!q.outer,
   clear:parked&&!q.inner&&!q.outer,seal:k==='deliver'?j.issue.seal:!q.inner&&!q.outer&&q.dirtyLid===(k==='return'?1:0),
   stopped:q.sled===-37.78,mass:k==='form'?15:12,flat:.13,insulated:true,
   seated:q.fresh[0]===348.6&&q.fresh[1]===-1.657&&q.grip===0,
   bolts:q.arm[1]===.49?4:0,nm:4,pressure:q.pressure,signal:diagnostic('local',true,q.t)}
 }
 function transition(j){
  const k=stepOf(j)
  advanceStage(current(),k,feedback(j))
  if(k==='issue')walked=true
  if(k==='deliver'||k==='receipt')walked=false
  dwell=0
  if(j.step===15||assess(j.before)==='先查上游'||assess(j.before)==='补采信号')auto=false
  save()
  note(j.step===15?'工单已关闭 · 新盖在位，旧件入隔离柜':at(j)[1])
 }
 function act(all=false){
  return command(()=>{
   const j=bind(),block=why()
   check(qualified&&!block,holds[block]||'支座未核准')
   check(!all||demo,'实采须在现场逐项确认')
   if(!j){
    const next=openOrder(current(),demo?reason:'local')
    auto=all;save();note('收到告警 · 巡检臂已接单');return
   }
   check(!j.hold&&!running(j)&&j.step<15,'先处理当前步骤')
   if(!demo)check(station()===target(j),'需到现场 · '+target(j))
   if(carried(j))check(walked,'须持有本批封匣')
   transition(j)
   auto=all&&j.step!==15
  })
 }
 function inject(id){
  if(!demo)return
  if(['local','missing','upstream'].includes(id)&&!bind()){reason=id;wake();return}
  if(!['','seal','meter','grip','power','test'].includes(id))return
  fault=id
  if(id)hold(id);else note('演练故障解除 · 保位待复验')
 }
 function advance(dt){
  const j=bind()
  if(!j||j.step===15||!Number.isFinite(dt)||dt<=0)return
  const exact=dt*1000+acc,ms=Math.floor(exact+1e-7)
  acc=exact-ms
  if(!ms)return
  if(!demo&&!conflict){
   try{guard()}catch{hold(conflict?'conflict':'storage');return}
  }
  const block=why()
  if(block){if(!j.hold||ready||recheck)hold(block);return}
  if(!demo&&live.saving())return
  j.clock+=ms
  if(j.hold){
   if(recheck>0){
    recheck=Math.max(0,recheck-ms)
    if(!recheck){
     const q=pose(j.ms/1000)
     ready=!(q.inner*q.outer)&&(!q.inner||q.pressure===101)&&(!q.outer||q.pressure===0)&&ledger(current()).balance===0&&
      !((q.t>=84&&q.t<91.5||q.t>=95.5&&q.t<103)&&q.grip!==1)
     note(ready?'复验通过 · 等待人工复通':'核对未过 · 保持锁止')
    }
   }
   return
  }
  if(!running(j)){
   if(auto&&(dwell+=ms)>=1200&&!act(true))auto=false
   return
  }
  j.ms=Math.min(at(j)[2]*1000,j.ms+ms)
  sync(j)
  if(j.ms===at(j)[2]*1000){
   try{transition(j)}catch(e){hold(stepOf(j)==='rescan'?'test':'meter');note(e.message)}
  }else if((dirty+=ms)>=500)save()
 }
 function load(){
  const j=bind()
  if(!j||j.step===15)return 0
  if(j.hold)return recheck?.018:0
  const k=stepOf(j)
  if(k==='mill'||k==='form')return k==='form'?.42:j.ms<51000?.88:.084
  if(k==='send'||k==='return')return .12
  if(k==='swap')return .19
  return 0
 }
 function snapshot(){
  const j=bind(),s=current(),k=stepOf(j),t=(j?.ms||0)/1000
  const after=k==='rescan'||t>=163
  const signal=diagnostic(after?'local':j?.mode||reason,after,t)
  return {j,k,t,demo,auto,notice,fault,reason,block:why(),recheck,ready,walked,owned:owns,feeder:load(),ticket,
   label:at(j)[1],run:running(j),where:j?.hold?recoverySite(j):target(j),here:station(),pose:pose(t),
   evidence:signal,advice:signal.volts.length===5?assess(signal):'采集 '+signal.volts.length+' / 5',
   stock:ledger(s),lot:s.ore?.metal?.id||'',needs:!demo&&k==='issue'&&!s.ore?.metal}
 }
 const canSurvey=()=>!demo&&!live.state.forge&&!why()
 return {canSurvey,survey:()=>canSurvey()&&act(false),advance,hold,act,load,inject,use,verify,resume,reclaim,snapshot,
  get busy(){return running(bind())||recheck>0},get local(){return station()}}
}
