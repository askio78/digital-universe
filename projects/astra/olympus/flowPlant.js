// One live plant per ship. No independent renderer clock or catch-up on reload.
import {freshFlow,labBook,labMeter,holdNames,wetKind,freightKind,check} from './flowLedger.js'
import {greyMeter,freightMeter,makeJob,finish,names,duration,candidates} from './flowJobs.js'
import {gauges} from './pilotFlow.js'
export function flowPlant(live,orders,grid,pressure,drive,rings,monitor,wake){
 const {state}=orders,events=[]
 let owner,known,alarm='',test=null,ready=false,dirty=0,conflict=false
 const angle=()=>rings[1].rotation.x
 const data=()=>state.demo?orders.training.state:live.state
 const rows=()=>state.demo?orders.training.rows():live.rows()
 const cross=()=>!!orders.crossing?.()
 function note(t){
  events.unshift(t);events.length=Math.min(8,events.length);wake()
 }
 function attach(){
  const s=data()
  if(s===owner&&known===s.flow)return
  if(state.demo)s.r02=rows()
  owner=s;known=s.flow;alarm='';test=null;ready=conflict=false;dirty=0;events.length=0
  if(known?.job){known.job.hold='restart';note('在途工单已保位 · 复验后人工复通')}
  live.flowCargo=freightKind(known?.job?.kind)
  if(s.order?.to>0&&!state.demo){
   known=s.flow??=freshFlow(rows().length)
   known.gate='restart'
  }
 }
 function current(){attach();return known||freshFlow(rows().length)}
 function cause(kind,ring=false){
  if(conflict)return 'conflict'
  if(grid.s?.protect||grid.pumps?.()===0)return 'heat'
  if(!['water','life','pump',...(freightKind(kind)?['cargo']:wetKind(kind)?['pilot']:[])].every(id=>grid.powered(id)))return 'power'
  const zones=wetKind(kind)?['M01','G01','LC']:['R02','LC','G01']
  if(zones.includes(pressure?.s.id)||cross()&&['M01','M02'].includes(pressure?.s.id))return 'access'
  if((ring||!wetKind(kind))&&!drive[1])return 'rotation'
  if(alarm&&(kind==='grey'||ring||alarm!=='leak'&&alarm!=='quality'))return alarm
  return ''
 }
 function guard(){if(!state.demo)live.unchanged()}
 function save(refresh=true){
  dirty=0
  owner.flow=known
  live.flowCargo=freightKind(known.job?.kind)
  if(!state.demo&&!conflict)live.write()
  if(refresh){orders.refreshFlow();live.refresh();wake()}
 }
 function protect(msg){
  conflict=true
  if(known?.job)known.job.hold='conflict'
  if(known)known.gate='conflict'
  test=null;ready=false;note(msg)
 }
 function start(kind,options){
  const f=current()
  try{
   guard()
   check(!live.state?.stock11?.trip&&!live.pending11,'11 · 等总仓原罐和门区释放')
   check(test===null,'请等待复验完成')
   const why=cause(kind)
   check(!why,holdNames[why])
   if(freightKind(kind))check(!live.oreCargo&&!monitor.active()&&!monitor.duty()&&!live.busy&&!live.returning&&!live.lineBusy,'请等待货轨与工蚁释放')
   if(kind==='grey')check(!state.jobs?.[0],'E02 正在本地处理')
   if(kind==='lab')check(!owner.pilot?.job&&!f.job,'下游尚未释放')
   known=makeJob({...owner,r02:rows()},kind,options)
   ready=false;save();note(names[kind]+' · 预留并锁定');return true
  }catch(e){note(e.message);return false}
 }
 function hold(reason='operator',ring=true){
  const f=current()
  if(!Object.hasOwn(holdNames,reason))return
  test=null;ready=false
  if(ring)f.gate=reason
  if(f.job&&(!ring||f.job.kind==='grey'||reason==='operator'))f.job.hold=reason
  known=f;save();note(holdNames[reason]+' · 关阀锁止，需复验')
 }
 function inject(reason){
  if(!state.demo||reason&&!['leak','quality','block','valve','full'].includes(reason))return false
  attach();alarm=reason
  if(reason){
   hold(reason,true)
   if(current().job&&reason!=='leak'&&reason!=='quality')hold(reason,false)
  }
  else note('已撤销故障源 · 仍需复验')
  return true
 }
 function checkAgain(){
  const f=current(),why=cause(f.job?.kind,!!f.gate)
  if(why||!f.gate&&!f.job?.hold||test!==null){note(holdNames[why]||'当前无需复验');return false}
  test=0;ready=false;note('检漏 · 隔离冲洗 · 验质 · 核阀');return true
 }
 function resume(){
  const f=current()
  if(!ready||cause(f.job?.kind,!!f.gate)){note('需排障并完成复验');return false}
  try{guard()}catch(e){protect(e.message);return false}
  f.gate='';if(f.job)f.job.hold=''
  ready=false;save();note('已人工复通 · 沿用原批');return true
 }
 function claim(){
  const f=current()
  if(!known){known=owner.flow=f}
 }
 function checkClean(){
  const f=current()
  return f.gate||cause('clean',true)
 }
 function advance(dt){
  const f=current(),j=f.job
  if(!j&&test===null&&!cross()&&!ready)return
  const why=cause(j?.kind),badRing=cross()||j?.kind==='grey'||f.gate?cause('clean',true):''
  if((badRing||why&&j)&&(test!==null||ready)){test=null;ready=false;note('条件变化 · 复验失效')}
  if(badRing&&!f.gate)hold(badRing)
  if(j&&why&&!j.hold)hold(why,false)
  if(dt<=0||conflict)return
  if(test!==null){
   test+=dt
   if(test>=12){test=null;ready=true;note('复验合格 · 等待人工复通')}
   return
  }
  if(!j||j.hold)return
  try{
   guard();j.t=Math.min(duration(j),j.t+dt);dirty+=dt
   if(j.t===duration(j)){
    finish(owner,j)
    save();note(names[j.kind]+' · '+(j.id||j.first&&'M01-'+j.first||j.step&&'E02-'+j.step||'')+' 已完成')
   }else if(dirty>=.5)save(false)
  }catch(e){protect(e.message)}
 }
 function snapshot(){
  const f=current(),j=f.job,k=j?.kind,t=j?.t||0,a=angle()
  const m=k==='lab'?labMeter(j):k==='grey'?greyMeter(j):freightKind(k)?freightMeter(j,a):j?gauges(j):{}
  const phase=test!==null?['护套检漏','隔离冲洗','水质复核','双端核阀'][Math.floor(test/3)]:ready?'复验通过 · 待人工复通':
    j?.hold?holdNames[j.hold]+' · 保位':m.phase||holdNames[f.gate]||'待命'
  return {f,j,k,t,a,m,phase,ready,test,alarm,events,book:labBook(owner),rows:rows(),demo:state.demo,
   cleanProgress:state.pose?.flow||0,clean:!checkClean()&&cross()&&!!state.pose?.sealValve,gate:f.gate,
   link:checkClean(),progress:test!==null?test/12:j?t/duration(j):ready?1:0,
   cans:candidates(rows(),f,'can'),bales:candidates(rows(),f,'residue')}
 }
 function load(){
  const j=current().job
  return test!==null?.026:!j||j.hold?0:freightKind(j.kind)?.145:wetKind(j.kind)?.049:.066
 }
 const api={claim,advance,load,start,hold,inject,checkAgain,resume,snapshot,checkClean,
  get busy(){return test!==null||!!current().job},get testing(){return test!==null}}
 orders.connectFlow(api);attach()
 return api
}
