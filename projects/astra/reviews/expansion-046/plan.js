// Revision 1.87, detached study. Box units [X,Y,Z, size X, size Y, size Z] in hull metres.
import {layout} from '../../olympus/shipPlan.js'
import {riseOptions} from '../../olympus/harbour.js'
import {fittings} from '../../olympus/portTransit.js'
import {cells} from '../../olympus/hangars.js'
import {returnPort} from '../../olympus/flowSpec.js'
import {points} from '../../olympus/crossLine.js'
import {sweeps,gap} from '../../olympus/hades.js'
import {routePoints} from '../poseidon-044/plan.js'
import {site as original} from '../demeter-046/plan.js'
export {original,returnPort,points,gap,riseOptions,sweeps}
// Lower takeoff only after transfer at the existing receiving lock. Clean cans never take the proposed branch.
export const adjacent={
 frame:[323.39,-11.5,3.1,3.35,2.36,2],
 port:[322.60,-9.9475,3.1,.72,.745,.72],
 service:[323.39,-11.5,4.525,3.35,2.36,.85],
 spare:[320.45,-11.5,1.50,2,2.36,2]
}
export const industrial={
 plant:[316,-16,64,36,16,26],
 service:[316,-16,79,36,16,4],
 fore:[305,-15,33,2.4,3,36],
 aft:[327,-15,33,2.4,3,36],
 // The following stop short of the existing pressure hulls. No openings are implied.
 main:[324.65,0,54.3,3,3.2,4.4],
 lift:[324.65,-3.2,56,3,9.6,3],
 high:[303.4,18.15,43.5,3.1,3.2,3],
 escape:[303.4,16,49.75,3,3.15,15.5],
 secondary:[303.4,4,56,3.2,24,3.2],
 shaft:[316,-12.25,39,1.6,7.5,1.6],
 cargo:[316,-16,44.6,1.6,1.6,12.8]
}
export const groups={shell:['plant'],service:['service'],structure:['fore','aft'],crew:['main','lift'],exit:['high','escape','secondary'],cargo:['shaft','cargo']}
export const ports={
 crew:[[324.65,0,52.1],[324.65,0,56],[324.65,-8,56]],
 exit:[[303.4,19.75,43.5],[303.4,16,43.5],[303.4,16,56],[303.4,-8,56]],
 cargo:[[316,-8.5,39],[316,-16,39],[316,-16,51]]
}
export const nodes={crew:'window',exit:'HL28.5exit',cargo:'freight',local:'Q01',repair:'shopWater',depot:'rack4'}
export const paths=Object.fromEntries(Object.entries(nodes).map(([key,id])=>[key,routePoints('ax316',id)]))
export const trays=['can','residue'].map((k,i)=>{
 const x=i?323.16:322.6
 return [[316,-5.61,9.65],[316,-8.90,9.65],[x,-8.90,9.65],[x,-8.90,3.10]]
})
export const traySize=[.58,.49,.58]
export const segments=(pts,d)=>pts.slice(1).map((b,j)=>[...b.map((n,i)=>(n+pts[j][i])/2),...b.map((n,i)=>Math.abs(n-pts[j][i])+d[i])])
export const travel=trays.map(v=>segments(v,traySize))
export const fleetAt=h=>fittings(h).fleet.map(f=>f.lane)
export const planes=cells.map(b=>[b.x,b.y,128*b.d,17,12.8,108])
export const dockHulls=[1,-1].map(s=>[316,35,58*s,108,29,32])
export const nearest=(a,b)=>Math.min(...a.flatMap(x=>b.map(y=>gap(x,y))))
export const extents=r=>{
 const b=r.box.slice(),c=Math.abs(Math.cos(r.angle)),s=Math.abs(Math.sin(r.angle))
 b[4]=r.box[4]*c+r.box[5]*s;b[5]=r.box[4]*s+r.box[5]*c
 return b
}
export const chart=(rise=24)=>layout(fittings(rise)).filter(r=>!r.hub).map(r=>({...r,box:extents(r)}))
export const phasing=[
 {id:'LC-01',area:'来料、称量与隔离',decision:'原区复用',location:'C01 / Q01 / W05',load:'不新增生产许可',owner:'V0.46 单批验证'},
 {id:'LC-01 ↓',area:'小型双腔单元',decision:'邻接候选',location:'回送座下方',load:'载荷和热量待核',owner:'双闸、封签、抽换'},
 {id:'DEMETER',area:'大宗精炼',decision:'独立候选',location:'左舷下方',load:'未核配',owner:'吞吐、排热、承力'},
 {id:'M02 / O2',area:'工坊与维修',decision:'原区优先',location:'右舷外廊',load:'试载另计',owner:'V0.47 先验一件'},
 {id:'HAD-03',area:'工业拆解',decision:'继承预留',location:'右舷 X02',load:'未核配',owner:'不重复建总拆线'},
 {id:'R01',area:'居住、餐厨与医务',decision:'原区扩建',location:'前重力环',load:'保留生命保障',owner:'V0.48 船员实测'},
 {id:'R02',area:'总仓、取货与回程',decision:'原架改造',location:'后重力环',load:'额载和制动待核',owner:'取货走货侧'},
 {id:'PM-X1/X2',area:'能源扩展',decision:'继承预留',location:'X 593 m',load:'共用 3 MW 试载',owner:'禁止重复计额'},
 {id:'K1',area:'任务选装',decision:'保持可换',location:'X 268 / 364 m',load:'按配置重算',owner:'腹挂与母港兼容'},
 {id:'DC-X1/X2',area:'损管扩展',decision:'继承预留',location:'X 331 / 375 m',load:'保安优先',owner:'不分配给生产'}
]
