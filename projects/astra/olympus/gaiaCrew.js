import {crew12} from './engineering.js'
import {escape11} from './stockCrew.js'
import {anchor09,stair09} from './fold09.js'
import {liftState} from './lift.js'
import {rescueLift} from './rescueLift.js'
import {roster,duty} from './gaiaSpec.js'
import {pathsTo} from './pathfinder.js'
import {edgeOpen} from './pressureBoundary.js'
export const batches=[5,8,13],start=7*3600+36*60
export const clothes=['值勤服','检修服','舱外服','生活服']
export const hour=t=>((t+start)/3600)%24
export const displayTime=t=>new Date(((t+start)%86400)*1000).toISOString().slice(11,19)
export function assignment(i,h){
 const r=roster[i],u=(h+24-r.shift*8)%24
 const job=duty(r,h),room='room'+(i+2)
 const dest=u<8||u>=23?r.post:u<9||u>=11&&u<13||u>=22.3?'mess':
   u<11||u>=13&&u<13.75||u>=22?'wash':room
 const suit=dest===r.post?([1,2,4].includes(r.dept)&&r.id!=='G10'?1:0):3
 return {job,dest,suit,room}
}
// A crew record occupies one graph edge or one node. Admission starts at
// P01. The first watch is already on duty when the simulation opens.
export function crewWatch(chart,dc,env={}){
 const list=[],paths=new Map(),cars=new Map()
 const lift=env.lift??liftState(()=>dc.failed('L01')),backup=env.backup??rescueLift(lift.s,()=>dc.failed('L01B'))
 const service=id=>id==='l01'||id==='bridgeCar'?lift:id==='rescueLift'||id==='upperB'?backup:null
 let map,revision
 function add(n,initial=false){
  for(let i=list.length;i<n-1;i++){
   const r=roster[i]
   list.push({i,r,id:initial?assignment(i,hour(0)).dest:'P01',job:'报到',suit:0,wait:initial?0:12*(i%4),metres:0,rides:0})
  }
 }
 function advance(dt,time){
  if(!env.lift)lift.step(dt,0,0)
  if(!env.backup&&backup.moving())backup.tick(dt)
  const next=chart(),h=hour(time)
  if(map!==next||revision!==dc.s.revision){
   map=next;revision=dc.s.revision;paths.clear()
  }
  const zone=dc.zone(),alarm=zone?.id,traffic=dc.escape?.traffic
  traffic?.beginFrame()
  for(const a of list){
   const post=a.leave02||a.order02
   if(post&&!a.leg&&a.id===post.dest){
    const v=post.progress
    post.progress=Math.max(0,Math.min(1,v+dt*(a.leave02?-1:1)/1.8))
    a.metres+=Math.abs(post.progress-v)*Math.hypot(1.23,.58)
    a.status=a.job=a.leave02?'02 · 交接后离位':'02 · 独立接收'
    a.suit=0
    if(a.leave02&&!post.progress)delete a.leave02
    continue
   }
   if(a.yield11){a.status='11 · 总仓让行';continue}
   if(dc.front04?.divert(a,dt)){a.status='04 · 医疗通道让行';continue}
   if(a.yield07&&traffic?.divert(a,dt)){a.status='07 医疗优先 · 退让';continue}
   if(a.transport){a.status=a.job=a.transport;a.suit=0;continue}
   const n=map.nodes.get(a.id),work=a.order09||a.order02||a.order08||a.order05||a.dutyOverride||assignment(a.i,h)
   let dest=map.nodes.has(work.dest)?work.dest:'R01'
   const hurt=zone?.contains(n),evac=hurt||zone?.contains(map.nodes.get(dest))||a.retreat===alarm&&!!alarm
   if(evac){dest=a.safe=hurt?dc.exit(n):a.safe||'dc1';a.retreat=alarm}
   else if(!alarm){a.retreat=a.safe=null}
   const refuge=dc.flag?.shelter(a,n)||dc.cores?.rescue?.target(a.r.id)
   if(refuge)dest=refuge
   const blocked=refuge?'':env.block?.(a,dest)
   a.job=refuge?'独立救援 · 等待清点':evac?'撤离清点':blocked||work.job
   a.suit=evac?2:work.suit
   a.dest=dest
   if(a.wait>0){a.wait-=dt;continue}
   // A fault before traction must permit egress at the same landing.
   // Leave any active ride on the real encoder until it reaches a floor.
   if(a.leg&&!a.leg.t&&(a.leg.kind==='rescue'&&backup.owns(a)&&dc.failed('L01B')&&!backup.moving()||
        a.leg.kind==='lift'&&lift.owns(a)&&dc.failed('L01')&&!lift.calling())){
    if(a.car)cars.delete(a.car)
    a.car=a.leg=null
   }
   // Finish leaving a reserved car even during a route or shift change.
   if(!a.leg&&lift.owns(a)&&dc.failed('L01')&&(n.id==='l01'||n.id==='bridgeCar')){
    const exit=n.id==='l01'?'ax100':'upper'
    a.leg={id:exit,t:0,total:4.5/1.3,cost:4.5,kind:'walk'}
   }
   if(!a.leg&&backup.owns(a)&&dc.failed('L01B')&&(n.id==='rescueLift'||n.id==='upperB')){
    const exit=n.id==='rescueLift'?'ax100':'upper'
    const next=map.nodes.get(exit),cost=Math.hypot(next.x-n.x,next.z-n.z)
    a.leg={id:exit,t:0,total:cost/1.3,cost,kind:'walk'}
   }
   if(!a.leg&&n.id===dest){a.status=evac?'已到集合站':blocked||a.job;continue}
   if(!a.leg){
    if(!paths.has(dest))paths.set(dest,pathsTo(map,dest,dc))
    const e=paths.get(dest).via.get(n)
    if(!e){a.status='待援 · 保持供氧';continue}
    if(blocked&&!evac){a.status=blocked;continue}
    if(dc.stock11?.approaching(a,e.to.id)){a.status='11 · 等后环门区释放';continue}
    const cab=service(n.id)||service(e.to.id)
    if(cab&&!cab.owns(a)&&[...list].some(b=>cab.owns(b))){a.status='候梯';continue}
    if(e.kind!=='walk'){
     if(e.kind==='hangar'&&dc.lift06?.s.site&&dc.lift06.s.site.x===n.x&&dc.lift06.s.site.d===Math.sign(n.z)){a.status='06 医疗占用';continue}
     const key=e.kind+':'+Math.min(e.to.x,n.x)
     if(cars.has(key)||env.occupied?.(e.kind)){a.status='排队候车';continue}
     cars.set(key,a);a.car=key
    }
    const chamber=alarm==='M02'&&['cm2','co2'].includes(e.to.id)
    let cost=e.cost
    if(a.i===8&&(n.id==='grid'||e.to.id==='grid')){
     const u=crew12(a,n),v=crew12(a,e.to)
     cost=Math.hypot(u.x-v.x,u.z-v.z)
    }
    if(n.walkX09||e.to.walkX09){
     const u=anchor09(n),v=anchor09(e.to)
     cost=stair09(u,v)?.cost??Math.hypot(u.x-v.x,u.z-v.z)
    }
    a.leg={id:e.to.id,t:0,total:e.kind==='walk'?cost/1.3+(chamber?22:0):e.kind==='ring'?24:e.kind==='cross'?16:12,kind:e.kind,cost}
   }
   const e=a.leg,to=map.nodes.get(e.id)
   const cab=service(n.id)||service(to.id)
   if(!cab?.owns(a)&&!edgeOpen(dc,n,to,e.kind)){
    if(n.plane==='bridge'&&dc.flag&&e.t>0){
     const t=dc.flag.crewStep(a.r.id,location(a),n,dt)
     if(t<dt){a.status='等待退回';e.t-=t;continue}
    }
    // Reverse on the same continuous edge. Never skip across a closed door.
    if(e.t<=dt){if(a.car)cars.delete(a.car);a.car=a.leg=null}
    else e.t-=dt
    a.status='退到安全侧';continue
   }
   if((cab||e.kind!=='walk')&&env.power&&!env.power(e.kind)){a.status='停梯待电';continue}
   a.status=e.kind==='walk'?'步行':'乘梯接驳'
   const step=traffic&&!cab&&Math.min(n.x,to.x)<337&&Math.max(n.x,to.x)>317&&n.plane==='axis'&&e.kind==='walk'?traffic.walk(a,location(a),to,dt):cab?cab.passage(a,n,to,e,dt):dc.flag&&n.plane==='bridge'?dc.flag.crewStep(a.r.id,location(a),to,dt):dc.cores?.crewStep?.(a.r.id,location(a),to,dt)??dt
   const room=dc.lift06?.s.site&&e.kind==='walk'?dc.lift06.walk(location(a),to,step,e):step
   const safe=dc.bypass?.on()&&e.kind==='walk'?dc.bypass.crewStep(a,location(a),crew12(a,to),room):room
   const allow=dc.fold09&&e.kind==='walk'?dc.fold09.step(a,location(a),to,safe):safe
   if(allow<dt)a.status='等候互锁闸'
   e.t+=allow
   if(e.t>=e.total-1e-9){
    if(a.id==='R02')delete a.exit11
    if(a.car){cars.delete(a.car);a.rides++;a.car=null}
    else a.metres+=e.cost
    a.id=e.id;a.leg=null
   }
  }
 }
 function location(a){
  if(a.yield11)return a.yield11
  if(a.route02)return a.route02
  const post=a.leave02||a.order02
  if(post&&post.progress>0&&a.id===post.dest&&!a.leg){
   const n=(map??chart()).nodes.get(post.dest)
   return {...n,x:n.x+1.23*post.progress,z:-.58*post.lane*post.progress,angle:-Math.PI/2}
  }
  if(a.yield04)return a.yield04
  if(a.route04)return a.route04
  if(a.route06)return a.route06
  if(a.route08)return a.route08
  if(a.route05)return a.route05
  if(a.yield07)return dc.escape.traffic.at(a.yield07)
  const at=id=>{
   const node=anchor09((map??chart()).nodes.get(id))
   if(id==='grid')return crew12(a,node)
   if(id==='R02'&&a.exit11)return {...node,z:escape11}
   if(id==='E02')return {...node,x:node.x+(a.i===2?-.62:.62)}
   if(!dc.front04)return node
   if(id==='room7'&&a.i===5&&node?.berth04)return {...node,...node.berth04}
   if(id!=='asRx')return node
   // Fixed receiving staff stand behind the cart lane. Escort positions
   // coincide with the ends of the foot return stroke, not the bed node.
   if(a.i===3||a.i===6)return {...node,x:node.x+(a.i===3?-.94:.94)}
   return {...node,x:node.x+(a.i===10?-.95:0),z:97.50}
  }
  const n=at(a.id),e=a.leg
  if(!e)return {...n,angle:0}
  const b=at(e.id),q=e.t/e.total
  const ramp=stair09(n,b)
  if(ramp)return {...ramp.location(q),angle:Math.atan2(0,b.z-n.z),to:b,q}
  return {plane:n.plane,x:n.x+(b.x-n.x)*q,z:n.z+(b.z-n.z)*q,angle:Math.atan2(b.x-n.x,b.z-n.z),to:b,q}
 }
 const onPost=i=>!!list[i]&&!list[i].transport&&!list[i].order09&&!list[i].order02&&!list[i].leave02&&!list[i].order08&&!list[i].order05&&!list[i].yield11&&!list[i].yield04&&!list[i].yield07&&!list[i].dutyOverride&&!list[i].leg&&list[i].id===list[i].r.post&&list[i].dest===list[i].id&&!list[i].retreat
 return {add,advance,location,list,onPost,cars}
}
