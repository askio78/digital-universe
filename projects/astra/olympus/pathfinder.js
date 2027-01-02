import {anchor09,lane09} from './fold09.js'
import {clearLane} from './flagDeck.js'
import {apron} from './hadesSpec.js'
import {gap,deckId,cabinPlane} from './routeGeometry.js'
import {edgeOpen,closedStop} from './pressureBoundary.js'
import {roof} from './lookout.js'
import {TOP} from './lift.js'
import {levels} from './hangars.js'
import {short} from './portTransit.js'

// Dijkstra runs once per destination and physical configuration. A moving
// crew member joins the nearest *walkable segment*, never a node on another
// floor. The returned instructions have no access to position setters.
export function pathsTo(graph,id,pressure){
 const end=graph.nodes.get(id)
 if(!end)return
 const costs=new Map([[end,0]]),via=new Map(),open=new Set([end])
 while(open.size){
  let node
  for(const n of open)if(!node||costs.get(n)<costs.get(node))node=n
  open.delete(node)
  for(const {to,kind,cost} of node.edges){
   if(!edgeOpen(pressure,to,node,kind))continue
   const d=cost+costs.get(node)
   if(d>=(costs.get(to)??Infinity))continue
   costs.set(to,d)
   via.set(to,{to:node,kind,cost})
   open.add(to)
  }
 }
 return {end,costs,via,pressure}
}
export function itinerary(path,node){
 const steps=[]
 while(node!==path.end){
  const leg=path.via.get(node)
  if(!leg)throw Error('路段未接通 '+node.id)
  steps.push(leg)
  node=leg.to
 }
 return steps
}
export function floorPosition({person:p,rail,boat,portOps,lock,skyLift}){
 if(lock.outside())return {plane:'eva',x:p.x,z:p.z}
 const stop=portOps.s.stop
 let x=p.x,plane='axis'
 if(portOps.inside())plane=cabinPlane(stop)
 else if(rail.offset===90){
  plane=rail.hub===431?'R02':'R01'
  x+=rail.shift
 }else if(p.y===4.6&&p.z< -6)plane='skyway'
 else if(p.y===apron)plane='hades'
 else if(p.y===TOP)plane='bridge'
 else if(p.y===roof&&skyLift.height===roof)plane='roof'
 else if(levels.includes(p.y))plane=deckId(Math.sign(p.z),p.y)
 else if(boat.car.lower)plane='freight'
 else if(boat.inWing()){
  if(x<=305.55&&(p.z>=19.1||!boat.wing.down&&p.z>18.035)&&(x<lane09+.035||p.z<26.315))plane='stairs'
  else if(boat.wing.down)plane='process'
 }
 return {plane,x,z:p.z}
}
const EPS=.035
export function nextLeg(graph,path,p){
 // A surveyed node has a separate standing point at the LC-01 beam.
 // Unlabelled live positions are already on the walking surface.
 p=anchor09(p)
 const inHall=p.plane==='bridge'&&p.x<=94.24&&graph.nodes.has('brFront')
 let near=Infinity,left=Infinity,anchor,turn
 for(const {from:a,to:b,planes} of graph.segments){
  if(!planes.includes(p.plane))continue
  const start=anchor09(a),end=anchor09(b)
  const dx=end.x-start.x,dz=end.z-start.z
  const t=Math.min(1,Math.max(0,((p.x-start.x)*dx+(p.z-start.z)*dz)/(dx*dx+dz*dz)))
  const foot={x:start.x+dx*t,z:start.z+dz*t}
  const d=gap(foot,p)
  if(d>near+.001||inHall&&d>.015&&!clearLane(p,foot))continue
  for(const node of [a,b]){
   if(!path.costs.has(node)||!edgeOpen(path.pressure,p,node))continue
   const cost=d+gap(anchor09(node),foot)+path.costs.get(node)
   if(d<near-.001||cost<left){
    near=d;left=cost;anchor=node;turn=foot
   }
  }
 }
 if(!anchor)return null
 const follow=path.via.get(anchor)
 const end=anchor09(anchor)
 const leg=near>EPS?{kind:'walk',to:turn}:gap(end,p)>EPS?{kind:'walk',to:end}:
   follow?.to.walkX09?{...follow,to:anchor09(follow.to)}:follow
 return {anchor,leg,left,near}
}

export function restriction(id,{systems,boat,portOps,hot,monitor,grid,lock,graph,pressure,rail}){
 const clinic=rail?.clinic?.state
 if(id==='asBed'&&clinic&&(clinic.mobile||clinic.occupied||clinic.alarm))return '医疗隔离 · 请从 AS-R 观察，受困时从 AS-E 撤出'
 const closed=closedStop(pressure,graph?.nodes.get(id))
 if(closed)return closed
 const k=['KA1','KA2','KB1','KB2'].indexOf(id)
 if(k>=0&&!systems.slots[k])return '锁座空置 · 舱门封闭'
 if(id==='P3'&&hot())return '须先在动力间停机并冷却'
 if(id==='ship0'&&pressure?.s.id==='C1')return '01 安全厅隔离 · 暂停登舰'
 if(id==='ship0'&&portOps.central&&!portOps.berthed(0))return '01 '+portOps.status(0)+' · 请等待双锁和气密复检'
 if(/^ship[012]$/.test(id)&&!portOps.berthed(Number(id.at(-1))))return '离泊或调度中 · 请等待回接'
 if(/^ship[012]$/.test(id)&&portOps.gate&&portOps.s.stop!==id){
  const reason=portOps.gate.reason(+id.at(-1))
  if(reason)return reason
 }
 if(['EX-01','gangway','equipment'].includes(id)&&(!boat.desk.s.parked||!boat.s.locked||monitor.inFlight()))return '信使号作业中 · 请等待停稳复压'
 if(id.endsWith('-out')&&grid&&!grid.main()&&!lock.exposed())return '应急供电 · 暂停新出舱，返舱可用'
 if(id.endsWith('-out')&&portOps?.sim?.queue.length)return '母港调度中 · 暂停出舱'
 if(id.endsWith('-out')&&(hot()||monitor.duty()||boat.pilot()))return '出舱联锁 · 请等候主机冷却或航次结束'
 return ''
}
export function changeName(leg){
 const {kind,to}=leg
 if(kind==='cross')return '跨廊短井 · E 升降'
 if(kind==='hades')return to.id.slice(0,4)+(to.plane==='axis'?' 上行 G01':' 下行 HAD-01')
 if(kind==='port')return 'L03 · '+short[to.id.slice(3)]
 if(kind==='hangar')return to.plane==='axis'?'机库梯回主轴':'机库梯至'+(to.plane.endsWith(String(levels[0]))?'下层':'上层')
 return ({rescue:'L01-B 舰桥应急梯',lift:'L01 舰桥升降机',ring:'重力环接驳舱',roof:'L02 坞顶梯',car:'货运观察梯'})[kind]||''
}
export function movement(state){
 if(state.pressure?.flag?.riding())return '气密接应舱运行中'
 const {person,rail,skyLift,portOps,boat,climb}=state
 if(state.escape?.state.trip)return '救援短井运行中'
 if(state.xport?.riding())return state.xport.riding().id+' 升降中'
 if(state.backup?.s.trip?.ride)return 'L01-B 应急升降中'
 if(portOps.s.trip)return '母港接驳中'
 if(rail.moving)return rail.syncing?'同步辐条中':'环站接驳中'
 if(skyLift.moving)return 'L02 升降中'
 if(climb.cars.some(c=>c.trip?.ride))return '机库梯运行中'
 if(boat.car.moving)return '货运观察梯运行中'
 if(person.y!==person.target)return 'L01 升降中'
 return ''
}
export function direction(p,to){
 const dx=to.x-p.x,dz=to.z-p.z
 if(p.plane==='R01'||p.plane==='R02')
  return Math.abs(dx)>Math.abs(dz)?dx>0?'沿环廊正向':'沿环廊反向':dz>0?'向环外侧':'向环心'
 return Math.abs(dx)>Math.abs(dz)?dx>0?'向舰尾':'向舰首':dz>0?'向左舷':'向右舷'
}
