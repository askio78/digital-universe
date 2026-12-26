import {initial} from './water.js'
import {check} from './flowLedger.js'
import {assay,atBay,capture,holds,reserve,sample} from './oreLedger.js'
import {begin,next,duration,step,pose,labels,demand,inspectBox} from './oreCycle.js'
import {ratings} from './powerSpec.js'
import {hangarZone} from './pressureSpec.js'

// Unit of custody is one signed box. No catch-up timers. The crew can leave every station.
export function orePlant({live,grid,pressure,orders,monitor,rings,drive,rail,wake,home,canUnload}){
 const fresh=()=>({...initial(),r02:[{id:'drill-water',lane:-1,sector:2,product:150,sent:[5,0,0],bin:0}],
  total:20,ice:4,loops:[2,0,0],recovered:[0,1,0,0,0,0]})
 let demo=false,sandbox=fresh(),bound,old,meter=0,test=null,ready=false,fault='',conflict=false,chain=false
 const notes=[],now=()=>demo?sandbox:live.state
 const log=t=>{notes.unshift(t);notes.length=Math.min(6,notes.length);wake()}
 const reserved=o=>!!o?.job||!!o?.box&&!o.stock
 const busy=()=>reserved(now().ore)||!!live.mining
 function attach(){
  const s=now(),o=s.ore
  if(bound===s&&old===o)return s
  bound=s;old=o;ready=conflict=false;test=null;meter=0;chain=false;notes.length=0
  if(o?.job){o.job.hold='restart';log('读档已锁止 · 请先复验')}
  live.oreCargo=reserved(o)||!!live.mining
  return s
 }
 function guard(){
  if(!demo){
   live.unchanged()
   check(!conflict&&live.saved(),'存储不可用 · 请导出 J 库存')
  }
 }
 function save(){
  const s=now();meter=0;old=s.ore
  live.oreCargo=reserved(old)||!!live.mining
  if(!demo){
   if(!live.write()){conflict=true;if(old.job)old.job.hold='storage';log('库存未落盘 · 停机并导出当前进度');return false}
   rail.liveStock=live;rail.refreshStock=true;live.refresh()
  }
  wake();return true
 }
 function issueReason(k){
  if(conflict)return 'conflict'
  if(!demo&&!live.saved())return 'storage'
  if(grid.s.protect||grid.s.temperature>=ratings.warnK||grid.pumps()===0)return 'heat'
  if(!['life','cargo','pump'].every(grid.powered))return 'power'
  const id=pressure.s.id,b=atBay(now().ore?.box?.home||home())
  if(['LC','R02','G01','AX'].includes(id)||k==='accept'&&b&&id===hangarZone(b.d,b.y))return 'access'
  if(!drive[1])return 'spin'
  if(live.busy||live.flowCargo||live.returning||monitor.active()||orders.state.demo||orders.state.pose||live.mining)return 'busy'
  if(!demo&&k==='accept'&&(!canUnload()||home()!==b?.id))return 'dock'
  return fault
 }
 function use(flag,reset=false){
  attach()
  if(busy()&&!(reset&&demo&&flag)||flag&&reserved(live.state.ore)){log('保管未释放 · 请先完成原工单');return false}
  if(flag&&reset)sandbox=fresh()
  demo=flag;fault='';attach();wake();return true
 }
 function prime(){
  if(!demo||busy()||!use(true,true))return false
  const o=sandbox.ore={box:sample('ORE-DRILL-01','HR-01'),slot:reserve(sandbox.r02)}
  begin(sandbox,'accept')
  // An isolated starting fixture, produced by the same locks and receipt logic.
  for(let i=0;i<4000&&o.job;i++)step(sandbox,.1,-.016*i,assay(o.box))
  attach();log('双位起点 · 已重置隔离演练');return !!o.stock
 }
 function command(fn){
  try{guard();fn();return true}catch(e){log(e.message);return false}
 }
 function start(k,auto=false){
  const s=attach()
  return command(()=>{
   const why=issueReason(k)
   check(!why,holds[why]);check(!s.ore?.job&&!live.processing,'工单尚未释放')
   if(k==='accept'&&!s.ore?.box){
    if(!demo){
     reserve(s.r02||[])
     const ticket=sample('ORE-'+Date.now().toString(36)+'-01',home())
     live.mine(()=>{
      // Seal event, before the aircraft returns. A reload retains it on EX-01.
      guard();capture(s,ticket);save();log('EX-01 已封箱 · 等待返舰锁止')
     },()=>{
      live.oreCargo=reserved(s.ore)
      if(!s.ore?.box){log('未取样 · 货位已释放');return}
      if(!start(k,auto))log('原箱留艇 · 条件允许后接箱')
     })
     log('EX-01 出航 · 矿物取样');return
    }
    capture(s,sample('ORE-DRILL-01','HR-01'))
   }
   begin(s,k);ready=false;test=null;chain=auto
   save();log(labels[k]+' · 预约完成')
  })
 }
 function hold(why='stop'){
  const j=attach().ore?.job
  if(!j)return
  test=null;ready=false;chain=false
  if(!j.hold){j.hold=why;if(!conflict)save();log(holds[why]+' · 双端隔离')}
 }
 function verify(){
  const o=attach().ore,j=o?.job
  if(!j?.hold||test!==null)return false
  return command(()=>{
   const bad=issueReason(j.kind)
   check(!bad,holds[bad]);check(j.kind==='filter'?now().recovered?.[1]>=1:inspectBox(o.box)==='B','仍需隔离')
   test=0;ready=false;log('核号、检漏、复称与空载制动')
  })
 }
 function resume(){
  const j=attach().ore?.job
  return command(()=>{
   check(ready&&j?.hold&&!issueReason(j.kind),'须先排障、复验并确认')
   ready=false;j.hold='';save();log('已人工复通 · 沿用原批')
  })
 }
 function inject(id){
  if(!demo||!['','seal','weigh','block','power','spin'].includes(id))return
  fault=id;ready=false;test=null
  if(id)hold(id)
  log(id?holds[id]+' · 演练故障':'故障源已撤销 · 停机仍须复验')
 }
 function advance(dt){
  const s=attach(),o=s.ore,j=o?.job
  if(!j||conflict||dt<=0)return
  try{guard()}catch(e){conflict=true;hold('conflict');log(e.message);return}
  const bad=issueReason(j.kind)
  if(bad){if(!j.hold||ready||test!==null)hold(bad);return}
  if(!demo&&live.saving())return
  if(test!==null){
   test+=dt
   if(test>=8){test=null;ready=true;log('复验合格 · 等待人工复通')}
   return
  }
  if(j.hold)return
  try{
   const w=j.kind==='filter'?null:assay(o.box)
   const read=j.kind==='accept'?w:j.kind==='metal'?w.product:w?.tail
   if(step(s,dt,rings[1].rotation.x,read)){
    log(labels[j.kind]+'已签收 · '+j.id+' · '+j.mj.toFixed(2)+' MJ')
    if(!save())return
    if(chain&&next(o)&&o.slot.sector===4)start(next(o),true)
    else chain=false
   }else if((meter+=dt)>=.5)save()
  }catch(e){j.hold='weigh';chain=false;save();log(e.message)}
 }
 function snapshot(){
  const s=attach(),o=s.ore,j=o?.job,k=j?.kind,a=rings[1].rotation.x,m=pose(o,a)
  const phase=live.mining?monitor.duty()?.stage||'EX-01 取样中':test!==null?'检漏复验 '+test.toFixed(1)+' / 8 s':ready?'复验通过 · 等待人工复通':m.phase
  return {o,j,k,m,a,t:j?.t||0,demo,ready,test,fault,notes,phase,chain,rows:s.r02||[],box:o?.box,slot:o?.slot,
   filters:Math.max(0,(s.recovered?.[1]||0)-Number(!!o?.filter)),flight:!!live.mining,
   weight:o?.scale,temperature:grid.s.temperature,load:load(),next:next(o),progress:j?j.t/duration(o,k):o?.tail?1:0}
 }
 function load(){return test!==null?.03:demand(attach().ore)}
 attach()
 return {start,use,prime,hold,verify,resume,inject,advance,load,snapshot,busy}
}
