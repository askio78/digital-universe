// Candidate geometry in hull metres. Never part of a live manifest.
import {pilotEnd} from './poseidon.js'
import {receiver} from './returnRoutes.js'
export const variants={
 A:{name:'船坞下叠',at:[316,-30,44],note:'与 D01 同舷，可从坞底交接。船坞一侧更重，需复核坞底检修。'},
 B:{name:'对舷错层',at:[316,-16,-60],note:'与船坞分列两舷，压低顶面避开 O2。跨轴管线较长，需为承力梁留位。'},
 C:{name:'舰腹中挂',at:[324,-30,0],note:'沿中轴向舰尾错开 8 m。靠近下挂 K1，扩容要复核挂架与维护空间。'}
}
export const sizes=[40,22,36],rack=[26,7,26]
export const zones=[
 ['01','接收分类',0x75e4f4,0,'双闸接收、批次核对和独立控制室'],
 ['02','有机处理',0x81e6b0,1,'有机废弃物与可回收养分分流'],
 ['03','工业拆解',0xffbb64,1,'滤芯拆解、材料分选与回库'],
 ['04','样本隔离',0xe89cff,1,'封闭样本和独立观察位'],
 ['05','塔尔塔罗斯',0xff774f,2,'终端残余物封存，中央转运轨与双排封存位']
]
export const corridor=[316,0,113,20,12,134] // straight leg, z=46 to 180
export const sweeps=[201,431].map(x=>[x,0,0,48,212,212])
export const dockZone=[316,0,35,48,22,50]
export function bounds(id,expand){
 const center=variants[id].at
 const boxes=[[...center,...sizes]]
 if(expand)boxes.push([center[0],center[1]-14.5,center[2],...rack])
 return boxes
}
export function gap(a,b){
 return Math.hypot(...a.slice(0,3).map((x,i)=>Math.max(0,Math.abs(x-b[i])-(a[i+3]+b[i+3])/2)))
}
export function review(id,expand,items,k1){
 const boxes=bounds(id,expand)
 const min=others=>Math.min(...boxes.flatMap(b=>others.map(o=>gap(b,o))))
 // The current installation includes oriented arc segments. Use conservative
 // hull-aligned bounds for that envelope, also reported separately in the study.
 // Legacy siting compares candidates to the hull before its own installation.
 const built=items.filter(o=>!o.hub&&!o.planned&&o.owner!=='X02'&&o.owner!=='P-01')
 const fixed=built.filter(o=>o.k!==7).map(o=>o.box)
 const port=built.filter(o=>o.k===7).map(({box,angle=0})=>{
  const [x,y,z,w,h,d]=box,s=Math.abs(Math.sin(angle)),c=Math.abs(Math.cos(angle))
  return [x,y,z,w,h*c+d*s,d*c+h*s]
 })
 const installed=min(k1)
 return {rings:min(sweeps),flight:min([corridor]),service:min([...fixed,dockZone,...k1,...port]),installed,harbour:min(port)}
}
// Schematic branch centre lines. Stop the common services at their roof sockets.
export function links(id){
 const [cx,y,z]=variants[id].at,side=id==='B',roof=y+10
 const service=-16,entry=id==='A'?-10:6
 const crew=side?[[304.5,0,-18.5],[304.5,-4,-18.5],[304.5,-4,z+8]]:
 [[304.5,-9,14],[304.5,-15,14],[304.5,-15,z+8]]
 function branch(start,x,d,h){
  const lead=[start,[x,start[1],start[2]],[x,h,start[2]]]
  return side?[...lead,[x,h,z+17]]:[...lead,[x,h,z+d],[x,roof,z+d]]
 }
 return {
  crew:[...crew,...(cx===316?[]:[[cx-11.5,-15,z+8]]),[cx-11.5,roof,z+8]],
  cargo:branch(receiver,cx-5,entry,service),
  pipe:branch(pilotEnd,cx+5,entry,service-1.6)
 }
}
