import {anchor09} from './fold09.js'
import {stations} from './zeusBays.js'
import {apron} from './hadesSpec.js'
import {TOP} from './lift.js'
import {levels} from './hangars.js'
import {TRAVEL} from './transfer.js'
import {roof} from './lookout.js'
import {drop} from './cargoDeck.js'
import {movement,restriction,floorPosition} from './pathfinder.js'
import {faceStop} from './walkGuide.js'

// A jump is an explicit inspection aid. It cannot complete a journey, pass
// an airlock or substitute for opening the EX-01 crew doors. Place people
// beside moving platforms, never in a shaft. All coordinates come from
// the live walk graph (including C refits and EX-01 changes of berth).
export function jumpSite(map,id){
 const node=map.nodes.get(id)
 if(stations.includes(id)||id==='asBed'||!node?.name||id.endsWith('-out'))return
 const transfer={ship0:'lower',ship1:'port',ship2:'starboard'}[id]
 const n=transfer?map.nodes.get(transfer):id==='P3'?map.nodes.get('engine'):['equipment','EX-01'].includes(id)?map.nodes.get('gangway'):node
 const {plane,x}=anchor09(n)
 let z=n.z,y=0,label='传送'
 if(plane==='hades')y=apron
 else if(plane==='bridge')y=TOP
 else if(plane==='roof')y=roof
 else if(plane.startsWith('port-'))y=map.fit.sites[plane.slice(5)][1]
 else if(/^H[LR]/.test(plane))y=levels.find(h=>plane.endsWith(String(h)))
 if(/^H[LR]lift/.test(id)||['rescueLift','pc-axis'].includes(id)){
  z=.91*Math.sign(z)
  label='梯前'
 }
 if(transfer)label='登舰前'
 if(id==='P3')label='检修门外'
 if(n.id==='gangway')label='门前'
 const look=id==='rescueLift'?[-Math.PI/2,0]:faceStop(n)||(
  id==='pc-axis'||id==='S01'?[-Math.PI/2,0]:
  id==='P01'||id==='LC-01'||id==='depot'?[Math.PI/2,0]:
  id==='starboard'?[-Math.PI/2,0]:id==='port'?[Math.PI/2,0]:
  id==='P3'?[0,0]:id==='g387'?[Math.PI,0]:
  /^K|^H[LR]lift/.test(id)?[Math.sign(z)*Math.PI/2,-.05]:
  id.startsWith('room')?[Math.sign(z-100)*Math.PI/2,-.12]:[0,-.06])
 return {x,y,z,plane,look,label,id:n.id}
}
export function jumpHold(s){
 const {pressure,boat,grid,lock,lift,person,monitor}=s
 if(s.rail?.clinic?.state?.mobile||s.rail?.clinic?.state?.occupied)return '医疗转运在途 · 保持救援通道畅通'
 if(s.mission?.live?.forgeCargo)return '封匣随身 · 请沿主轴步行送至 M02，禁止传送'
 if(pressure.cores&&(pressure.cores.abnormal()||pressure.cores.unsafe()||pressure.cores.locate(floorPosition(s)).b))return '计算舱与前室须步行通过'
 if(s.portOps?.gate?.reserved())return '10 · 请沿原车接回，禁止越过接收舱'
 if(pressure.service12?.busy())return pressure.service12.hold()
 if(pressure.stock11?.booked())return '11 · 等待后环交接与复闭'
 if(pressure.fold09?.occupied())return '09 · 请沿折返梯实走至清洁侧'
 if(pressure.refuge?.hold())return '08 · 人员名额保证中，请步行完成交接'
 if(pressure.bypass?.on())return '05 号通行保护 · 请沿现场路线步行'
 if(pressure.busy())return '隔离或主梯故障中 · 传送锁定，请按现场路线通行'
 if(!grid.main()||!grid.powered('crew')||!grid.powered('life'))return '保安供电 · 传送停用'
 if(s.seated()||boat.pilot())return '请先离席'
 const moving=movement(s)
 if(moving)return moving+' · 等候到站'
 if(lock.exposed()||lock.moving()||Object.values(lock.chambers).some(c=>c.mode!=='ready'))return '请完成返舱并关闭气闸'
 if(s.mission?.active()||s.mission?.paused()||s.landing?.alive()||monitor.inFlight()||monitor.duty())return '航次或任务执行中 · 请先完成交接'
 if(boat.s.link||boat.s.open||boat.s.hatch||boat.present()&&Math.abs(person.z)>51.4)return '请回母舰并关闭登艇双门'
 if(s.xport?.nearCar()?.trip||lift.near()&&lift.inDoor()||s.climb.station()?.trip||s.backup.near()&&s.backup.moving())return '请离开门槛或等候梯厢停稳'
 return ''
}
export function padBlock(s,id,hold=jumpHold(s)){
 if(hold)return hold
 if(id==='brHolo')return '态势台沿舰桥通道实走抵达'
 if(id==='brPhold'||id==='brShold')return '待援室必须通过实体短闸'
 if(stations.includes(id))return '计算舱必须通过互锁门'
 if(id==='asBed')return '医疗隔离 · 仅可从 AS-R 按门禁步行进入'
 if(id.endsWith('-out'))return '必须经气闸本人确认出舱'
 const node=s.graph.nodes.get(id)
 if(!node?.name)return '未知工作点'
 const reason=restriction(id,s)
 if(reason)return reason
 if((node.plane.startsWith('port-')||s.portOps.inside())&&s.portOps.sim.queue.length)return '母港调度中 · 请等待泊位停稳'
 if(/^H[LR]/.test(node.plane)&&Math.abs(node.z)>45.48&&s.boat.desk.reason(s.boat.desk.s.home))return '登艇廊暂停使用'
 return ''
}
export function jumpTo(s,id,enabled){
 if(!enabled)return {block:'需本人开启本次会话的快捷传送'}
 const block=padBlock(s,id)
 if(block)return {block}
 const site=jumpSite(s.graph,id)
 if(!site)return {block:'无安全传送位置'}
 const {plane,x,y,z}=site
 const {rail,boat,person,portOps,lock,skyLift,rings}=s
 s.prepare()
 const ring=plane==='R01'||plane==='R02',aft=plane==='R02',hub=ring?(aft?431:201):x>316?431:201
 const shift=ring?x-hub-Math.max(-26,Math.min(26,x-hub)):0
 // Passenger reference frames may change only while idle. Do not replace
 // inventory, jobs, flight, door cycles, protection states or any timers.
 Object.assign(rail,{hub,shift,offset:ring?TRAVEL:0,open:ring?1:0,gate:0,returning:ring,
  spoke:ring?Math.round(rings[Number(aft)].rotation.x/(Math.PI/4)):null,
  home:null,angle:0,syncing:false,elapsed:0,inDepot:aft,refreshStock:true})
 boat.wing.down=plane==='process'
 boat.wing.depth=boat.wing.down?drop:0
 if(boat.wing.down)boat.wing.sync(x-316,z)
 boat.car.lower=plane==='freight'
 boat.car.depth=boat.car.lower?drop:0
 skyLift.height=plane==='roof'?roof:0
 portOps.s.stop=plane.startsWith('port-')?plane.slice(5):'axis'
 portOps.s.heading=null
 if(id==='P01'||id==='S01')lock.s.side=lock.s.target=Math.sign(z)
 Object.assign(person,{x:x-shift,y,z,target:y,want:0})
 s.face(site.look)
 const at=floorPosition(s)
 s.pressure.fold09?.landing(at)
 return {site,at}
}
