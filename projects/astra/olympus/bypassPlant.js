import {pathsTo} from './pathfinder.js'
import {crewWatch} from './gaiaCrew.js'
import {fitFor} from './medicalWatch.js'
import {pressure} from './pressure.js'
import {walkway} from './crewWay.js'
import {rescueWay} from './escape.js'
import {limits,van,margin,split,distance} from './bypassLimits.js'
import {route05,vanTrips,carriage,bay} from './bypassRoute.js'
import {traffic05} from './bypassTraffic.js'

const partner=[3,1] // G04 damage control, G02 engineering
export const phases05={idle:'待命',muster:'实走集结',stage:'货车退让',out:'损管组先行',
 pass:'反向放车',return:'空车回泊',refuge:'前站集结',hold:'待援 · 未抵达',done:'已交接',recall:'原路撤回'}
const parked=()=>({...bay(),angle:-Math.PI/2,van:true,v:0})
const away=()=>({...split(0,0),y:0})
export function bypassPlant({chart,crew,dc,way,grid,position=away,medical,hot=()=>false,drill=false}){
 const s={phase:'idle',front:false,signal:true,brake:true,sight:true,latch:true,stop:'',note:'',serial:0,
  route:null,metres:0,cart:parked(),arrived:false,released:false,delivery:false,clock:0,log:[]}
 const active=()=>!['idle','done'].includes(s.phase)
 const powered=()=>grid.powered('crew')&&grid.powered('life')&&dc.s.powered
 const actors=()=>partner.map(i=>crew.list[i])
 let truck,trips,pair=[],lastRevision
 const who=()=>pair.map(a=>a.route05).filter(Boolean)
 const travellers=()=>[...who(),...(truck?[s.cart]:[])]
 const control=traffic05({dc,crew,way,position,travellers,park:()=>!truck&&s.cart,active,frozen:()=>!!s.stop||!powered()})
 function note(msg){s.note=msg;return false}
 function log(text){
  s.log.unshift({at:s.clock,text});if(s.log.length>16)s.log.pop()
 }
 function phase(name){s.phase=name;log(phases05[name])}
 function issue(){
  if(hot())return '动力间热态闭锁'
  if(!powered())return '保安或交通失电'
  if(!s.signal)return '通信失联'
  if(!s.sight)return '净空反馈缺失'
  if(!s.brake)return '制动未确认'
  if(!s.latch)return '闭锁回执缺失'
  if(!margin.ok)return '车体余量不足'
  if(dc.s.id&&!['AX','G01'].includes(dc.s.id))return '联动隔离 · 等待复通'
  if(dc.escape?.traffic?.s.active||dc.escape?.state.trip)return '07 正在转运'
  if(pair.some(a=>!fitFor(a)))return '人员状态待复核'
  return ''
 }
 function stop(text){
  if(!s.stop){s.stop=text;log('原位保护 · '+text)}
  for(const q of who())q.moving=false
  if(truck){truck.stop();s.cart.v=0}
  return false
 }
 function ready(){
  if(active())return '05 号工单进行中'
  if(dc.service12?.busy())return '12 · 动力间检修未清场'
  if(dc.refuge?.active()&&dc.refuge.closure())return '08 · 等候井口交接'
  if(medical?.hold()||medical?.s.training)return '医疗或交班占用'
  if(partner.some(i=>{
   const a=crew.list[i]
   return !fitFor(a)||a.transport||a.yield11||a.order09||a.order02||a.leave02||a.dutyOverride||a.yield07||a.car||
    (medical&&!medical.board.eligible(i))
  }))return 'G04 或 G02 未适岗'
  return issue()
 }
 function cartRun(i){
  truck=carriage(trips[i],s.cart.angle)
  s.cart={...truck.position(),van:true}
 }
 function staging(map,team,targets){
  const zone=dc.zone()
  for(const [i,a] of team.entries()){
   const at=map.nodes.get(a.id),next=map.nodes.get(a.leg?.id)
   if(zone&&(zone.contains(crew.location(a))||zone.contains(at)||next&&zone.contains(next)))
    return a.r.id+' 在隔离范围内 · 优先撤离清点'
   const costs=pathsTo(map,targets[i],dc)?.costs
   if(!costs?.has(at)&&!(next&&costs?.has(next)))return a.r.id+' 无可用集结路径 · 等待接应'
  }
  return ''
 }
 function start(front=false,staged=false){
  const denied=ready()
  if(denied)return note(denied)
  const map=chart(),path=route05(map,dc,front)
  if(!path)return note('未找到连续的安全路径')
  const refuge=path.refuge&&!staged
  const team=refuge?actors().slice(0,1):path.branch?actors().reverse():actors()
  if(!staged){
   const reason=staging(map,team,refuge?['dc1']:['ax316',path.rear])
   if(reason)return note(reason)
  }
  trips=path.branch&&vanTrips(map,dc)
  if(path.branch&&!trips)return note('回车路线不可用')
  pair=team
  Object.assign(s,{route:path,clock:0,metres:0,arrived:false,released:false,delivery:false,front,
   log:[],note:'',stop:'',serial:s.serial+1})
  lastRevision=dc.s.revision
  // When the order is issued during a dual outage, do not summon a member
  // stranded on the other side to a fictitious rendezvous.
  if(refuge){
   pair[0].order05={dest:'dc1',job:'05 · 前站待援',suit:0}
   phase('refuge');return true
  }
  for(const [i,a] of pair.entries()){
   const dest=i?path.rear:'ax316'
   a.order05={dest,job:'05 · 集结',suit:0}
   if(staged&&drill){a.id=dest;a.leg=null;a.wait=0}
  }
  if(trips){
   cartRun(0)
   if(staged&&drill){truck=null;s.cart={...split(van.stop,0),v:0,angle:Math.PI/2,van:true}}
  }
  phase('muster');if(staged&&drill)occupy();return true
 }
 function occupy(){
  for(const [i,a] of pair.entries()){
   a.transport='05 · 损管通行'
   a.route05={...(i?s.route.back:s.route.lead).at(0),moving:false,s:0}
  }
  phase(s.route.refuge?'refuge':'out')
 }
 function release(){
  for(const a of pair){
   if(a.route05){a.metres+=a.route05.s;a.id=a.route05.id}
   delete a.route05;delete a.order05;a.transport=''
  }
  pair=[];truck=null
 }
 function viable(){
  if(issue())return issue()
  const r=s.route
  if(!r)return ''
  if(r.branch&&(control.locked||dc.s.id==='G01'))return 'G01 停用'
  if(!who().length&&pair.length){
   const reason=staging(chart(),pair,pair.map(a=>a.order05.dest))
   if(reason)return reason
  }
  if(!s.arrived&&!r.refuge&&!r.track.clear(dc,s.metres))return '前路中断'
  return ''
 }
 function command(key,arg){
  s.note=''
  if(key==='dispatch')return start(arg===true)
  if(key==='lock'){
   if(typeof arg!=='boolean')return false
   if(!control.change(arg))return note('外廊、井口或门槛未清空，或供电不足')
   if(active()&&arg&&s.route.branch)stop('外廊停用 · 原位待援')
   return true
  }
  if(['signal','brake','sight','latch'].includes(key)){
   if(typeof arg!=='boolean')return false
   s[key]=arg
   if(active()&&!arg)stop(issue())
   return true
  }
  if(!active())return note('当前无在途工单')
  if(key==='stop')return stop('人工停车')||true
  if(key==='resume'){
   if(!s.stop)return false
   const reason=viable()
   if(reason)return note(reason)
   if(s.phase==='hold')return note('待援须先复通并接应')
   s.stop='';log('人工复核 · 原位续行');return true
  }
  if(key==='receive'&&s.phase==='hold'){
   if(issue()||!route05(chart(),dc)||route05(chart(),dc).refuge)return note('两路未恢复或接应条件不足')
   if(who().length){
    // Walk back from the actual holding poses to the original launch nodes.
    phase('recall');s.stop='';return true
   }
   release();s.stop='';s.phase='idle';log('前站交接 · 未登记抵达');return true
  }
  if(key==='cancel'&&s.phase==='muster'&&!truck&&!s.route.branch){
   release();s.stop='';s.phase='idle';return true
  }
  return false
 }
 function cartStep(dt){
  const a=s.cart,b=truck.route.at(a.s+Math.max(.02,dt*van.speed))
  if(control.obstacle(a,b,true)){truck.stop();a.v=0;s.note='货车礼让 · 等待清空';return}
  if(!control.clear(a,b,true)){truck.stop();a.v=0;s.note='货车等待门扇全开';return}
  truck.advance(dt);s.cart={...truck.position(),van:true};s.note=''
  if(!s.cart.done)return
  truck=null
  if(s.phase==='pass'){s.delivery=true;cartRun(2);phase('return')}
  else if(s.phase==='return')log('外廊末端 · 回泊锁止')
 }
 function move(dt){
  const r=s.route,back=s.phase==='recall'
  const end=r.refuge?r.length:r.lead.length
  // The rear member has the longer approach. Pace that member first,
  // then derive the lead station. The inverse also bounds the return trip.
  const excess=r.tail.length-limits.spacing
  const rearAt=m=>m+Math.min(1,m/4)*excess
  const leadAt=m=>m<4+excess?m/(1+excess/4):m-excess
  const advance=dt*limits.pace*(back?-1:1)
  const next=Math.min(end,Math.max(0,leadAt(rearAt(s.metres)+advance)))
  const tail=Math.min(r.back.length,rearAt(next))
  const points=[r.lead.at(next),r.back.at(tail)]
  if(pair.some((a,i)=>!control.clear(a.route05,points[i])||control.obstacle(a.route05,points[i],false))){
   for(const a of pair)a.route05.moving=false
   s.note='等待门扇或前方让行';return
  }
  s.note=''
  for(const [i,a] of pair.entries()){
   const p=points[i]
   if(back)p.angle+=Math.PI
   const d=distance(p,a.route05)
   a.route05={...p,s:(back?a.route05.s+d:i?tail:next),moving:d>1e-7}
  }
  s.metres=Math.min(next,end)
  if(back){
   if(!next){release();s.phase='idle';log('返回集结点 · 请重新下令')}
   return
  }
  if(r.branch&&!s.released&&tail-r.tail.length>=r.exit+limits.release-1e-7&&way.open.every(v=>v===0)){
   s.released=true;cartRun(1);phase('pass')
  }
  if(next<end)return
  for(const a of pair)a.route05.moving=false
  if(r.refuge){phase('hold');return}
  s.arrived=true;log('损管组抵达动力间')
 }
 function step(dt,assembling){
  if(!active())return
  s.clock+=dt
  if(s.stop)return
  const fail=issue()
  if(fail)return stop(fail)
  if(lastRevision!==dc.s.revision){
   const reason=viable()
   if(reason)return stop(reason)
   lastRevision=dc.s.revision
  }
  if(s.phase==='hold')return
  if(truck)cartStep(dt)
  if(s.phase==='muster'||s.phase==='stage'){
   if(!pair.every(a=>!a.leg&&a.id===a.order05.dest&&a.wait<=0))return
   if(truck){if(s.phase==='muster')phase('stage');return}
   if(!who().length)occupy()
  }
  if(s.phase==='refuge'&&!who().length){
   if(!pair[0].leg&&pair[0].id==='dc1')phase('hold')
   return
  }
  // crew.advance() already spent this frame reaching the assembly point.
  if(!s.arrived&&!assembling)move(dt)
  if(s.arrived&&(!s.route.branch||s.delivery&&!truck)){
   release();phase('done')
  }
 }
 function advance(dt){
  if(!active()||!(dt>0&&Number.isFinite(dt)))return
  const assembling=s.phase==='muster'||s.phase==='stage'
  while(dt>1e-9){const d=Math.min(dt,.05);step(d,assembling);dt-=d}
 }
 const hold=()=>active()?'05 号在途 · 请先完成通行或接应':''
 const watts=()=>active()?(truck&&!s.stop?220:12):0
 return {s,active,control,watts,cartTrack:()=>truck?.route,hold,ready,command,advance,actors:()=>pair,crew,dc,way,drill,
  preview:front=>route05(chart(),dc,front),prepare:front=>drill&&start(front,true)}
}

// The classroom owns independent locks, people and power. It has no handles
// to live commands, inventory, cabin pressure or a captain position.
export function drill05(map,kind='fault',staged=true){
 const dc=pressure(map.fit,true),p=away(),grid={on:true,powered:()=>grid.on},chart=()=>map
 dc.escape=rescueWay(p,dc)
 const way=walkway(null,dc.escape),crew=crewWatch(chart,dc)
 crew.add(5,true)
 const plant=bypassPlant({chart,crew,dc,way,grid,drill:true})
 if(kind!=='normal')dc.isolate('AX','isolate',p)
 if(kind==='dual')plant.command('lock',true)
 if(staged)plant.prepare(kind==='front')
 else plant.command('dispatch',kind==='front')
 let time=0
 function tick(dt){
  if(!Number.isFinite(dt)||dt<=0)return
  while(dt>1e-8){
   const h=Math.min(.1,dt);dt-=h;time+=h
   dc.advance(h,p,grid.on);crew.advance(h,time);plant.advance(h)
   if(grid.on)way.tick(p,h)
   dc.escape.advance(h,way,grid.on)
  }
 }
 return {...plant,tick,grid}
}
