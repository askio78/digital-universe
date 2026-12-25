// Review drawings only. All dimensions follow the original hull axes, in metres.
import {pilot,takeoff,points,rail,spool,internal,lifts,floor,spaces,length,auxiliary} from '../hades-043/plan.js'
import {pilotValve,pilotEnd} from '../../olympus/poseidon.js'
import {passages} from '../../olympus/passages.js'
import {pathsTo,itinerary} from '../../olympus/pathfinder.js'
import {worldPoint} from '../../olympus/passagePlot.js'
export {pilot,takeoff,points,rail,spool,internal,lifts,floor,spaces,length,auxiliary,pilotValve,pilotEnd}
export const join=pilot[4]
export const tube=.36, trunk=.56, service=1.30
export const volumes={
 // Outer envelopes of the proposed equipment, not pipe bores.
 feed:[341.63,-6.90,-23.60,4.18,1.32,1.16],
 drain:[317.40,-8.90,2.80,.56,.72,.86],
 inlet:[317.62,-8.90,4.80,.80,.36,.36],
 receiver:[318.64,-8.90,4.80,1.60,.94,.94],
 blind:[322.50,-7.64,-23.60,.88,2.34,.88],
 old:[...pilotEnd,2.20,1.35,1.65],
 grey:[320.60,-8.90,4.10,1.70,1.35,1.65],
 clean:[322.60,-8.90,3.10,1.60,1.35,1.65],
}
export const stroke={feed:1.70,drain:1.40,receiver:1.80}
export const swept=k=>volumes[k].map((x,i)=>x+(i===1?-stroke[k]/2:i===4?stroke[k]:0))
export const routePoints=(from,to,avoid=[])=>{
 const graph=passages()
 for(const n of graph.nodes.values())n.edges=n.edges.filter(e=>!avoid.includes(e.to.id)&&!avoid.includes(n.id))
 const start=graph.nodes.get(from),path=pathsTo(graph,to)
 if(!path?.costs.has(start))return null
 const steps=itinerary(path,start),list=[start,...steps.map(leg=>leg.to)]
 return {ids:list.map(n=>n.id),pts:list.map(n=>worldPoint(n,graph.fit)),kinds:steps.map(s=>s.kind),cost:+path.costs.get(start).toFixed(2)}
}
export const walks={
 inspect:routePoints('shopWater','B1'),return:routePoints('B1','shopWater'),
 primary:routePoints('g313','hadShift',['HX-B-base']),
 alternate:routePoints('g313','hadShift',['HX-A-base']),
 wait:routePoints('hadShift','shelter'),
 home:routePoints('room1','shopWater'),air:routePoints('P01','shopWater')
}
// Static accounting examples in kg. No fluid solver, clock or storage is used.
export const states=[
 ['验批','未试压','保持干态，合格密封箱继续走 B1。双端试压、检漏和独立接收容量确认后，才可预约管输。',[4,0,0,0,0]],
 ['试送','同批锁定','假设试压已通过。批号只占一个通道，收端先留足容量。离岗仍按舰时和联锁运行。',[2,1.5,.5,0,0]],
 ['堵塞','停泵隔离','压差异常即停止进料。双端关闭，在管量保留原批号。隔离检漏后才可闭式排残，禁止同批改发 B1。',[2,1.5,.5,0,0]],
 ['失电','封闭保位','失电默认停泵、阀门关闭。复电核对压力、阀位与原批记录，人工确认后续送，重试沿用原凭据。',[2,1.5,.5,0,0]],
 ['满罐','禁止续送','高液位或余量不足时截断进料。核实已到量与罐内余量，恢复前不得继续或重新派箱。',[1,.5,2.5,0,0]],
 ['冲洗','闭式回收','先隔离并核实残压，再回收残液。冲洗液独立计量，收至专用回收容器。不得回灌净水或向 X02 排放。',[0,0,3.5,.5,0]],
 ['签收','只记一次','仅将核实的待收量转入已签收。余液另记，重读同一凭据不增加库存。管输批次不占 B1 四座。',[0,0,0,.5,3.5]]
]
