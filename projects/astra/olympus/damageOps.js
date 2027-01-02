import {cabinKPa,hangarZone,stationAt} from './pressureSpec.js'
import {hangarBlock} from './pressureBoundary.js'
import {movement} from './pathfinder.js'

// These are equipment interlocks, independent of whether an operator has
// opened a console. The centre and each of the side ships have separate holds.
export function connectSafety(dc,boat,portOps){
 boat.desk.s.pressureBlock=b=>hangarBlock(dc,b)
 // C1 covers the safety lounge beyond the two gates, not the shaft.
 // Each side receiver, its lift and the outer gallery share one C zone.
 portOps.gate?.connect({
  pressure:i=>i?dc.state('C'+(i+1)).p:cabinKPa,
  evac:i=>dc.s.id==='C'+(i+1)&&(i?dc.s.masked&&dc.s.mask>0:
   dc.state('C1').gates.every(g=>g.a===0&&g.b===0))
 })
 portOps.s.pressureBlock=i=>/^C/.test(dc.s.id)&&(i==null||dc.s.id==='C'+(i+1))?'母港分区隔离':''
}

// Procedures at either damage-control post and on the remote console use
// identical checks. A committed passenger or cargo transit may finish.
export function damageOps(s,guide,enter){
 const {pressure:dc,position,boat,portOps,lock,monitor,grid}=s
 function block(id){
  const p=position(),z=dc.zone(id)
  const reason=dc.blocked(id,p)
  if(reason)return reason
  if(!grid.powered('crew')||!grid.powered('life'))return '保安或交通支路不可用'
  if(movement(s))return movement(s)+' · 等候到站再封区'
  if(id==='G01'&&s.xport?.nearCar()&&(p.plane==='axis'&&p.z< -19.97||p.plane==='hades'&&p.z> -24))return '请先离开井口和梯厢，再封锁 G01'
  if(id==='HAD'&&dc.failed('HAD')&&s.xport?.current()?.i===0&&p.plane==='hades'&&p.z> -34)return '请离开停用的主井前室'
  if(z.air&&(lock.outside()||lock.chambers[z.air].mode!=='ready'||z.contains(p)&&Math.abs(p.z)>25))
   return '气闸正在使用 · 请先返舱并关闭内外门'
  if(z.side){
   const fleet=boat.desk.s
   const conflict=b=>b&&hangarZone(b.d,b.y)===id
   if(conflict(fleet.home)&&(boat.pilot()||boat.s.link||boat.s.hatch||boat.s.open||z.contains(p)&&Math.abs(p.z)>45.46))
    return '请离开登艇桥并关闭信使号双门'
   if((!fleet.parked||monitor.inFlight())&&[fleet.target,fleet.home].some(conflict))
    return '该层参与航次 · 请先完成回收'
  }
  if(z.stop&&portOps.sim.queue.includes(+id[1]-1))return '该泊位正在调度 · 请等候锁定'
  return ''
 }
 function start(id,kind,combine){
  if(block(id))return false
  if(id==='HAD'&&combine&&s.xport?.current()?.i===0&&position().plane==='hades'&&position().z> -34)return false
  if(!dc.isolate(id,kind,position()))return false
  const lift=dc.zone().side||(id==='BR'?'L01':id==='HAD'?'HAD':'')
  if(combine&&lift)dc.fail(lift)
  guide.stop()
  s.prepare()
  return true
 }
 function retreat(){
  if(s.seated())return '请先按 F 离开舰长席'
  if(boat.pilot())return '请先完成停泊并离席'
  if(!grid.powered('crew'))return '交通支路失电 · 请先恢复保安电源'
  const p=position()
  if(!dc.s.id&&stationAt(p))return '已在集结站'
  const target=dc.s.id?dc.exit(p):p.plane==='bridge'||p.x<202?'ax100':p.x>350?'dc2':'dc1'
  enter()
  guide.select(target)
  const state=guide.view()
  if(state?.block)return state.hint
  if(!state?.arrived)guide.toggle()
  return ''
 }
 return {block,start,retreat}
}
