import {destinations} from './delivery.js'
import {dropX} from './recovery.js'

// Coordinates in ship metres. Rotor points are authored at the zero phase.
// The rotating hatch meets the lower lock once per revolution.
export const ringPoint=(hub,arc,cross)=>[hub+cross,-100*Math.sin(arc/100),100*Math.cos(arc/100)]
export const hatch=[427,0,4.25],joint=[427,-4.25,0],receiver=[312,-9,9.65]
export const cabinets=Object.fromEntries(destinations.map(({code,x,z},i)=>
 [code,i?[x+dropX[i],-1.098,z+.32]:ringPoint(431,x+dropX[i],z+.32-100)]))
export const sources=['M02','M01','E02']
const turn=[427,0,100],low=[312,-4.25,-26.2],lift=[312,-9,-26.2]
const merge=[cabinets.M02[0],-4.25,-26.2]
const dock=[316,-5.61,9.65],lock=[316,-9,9.65],tap=[cabinets.M02[0],-5.61,9.65]
export const options=['A','B']
// Centre lines are candidate envelopes. A shares the existing K01 return
// movement. B keeps all loads below G01 and clear of the K01 carriage.
export function route(option,code){
 const start=cabinets[code],x=start[0],eco=code==='E02'
 const lead=eco?[start,[427,start[1],start[2]],turn,hatch,joint]:[start]
 if(option==='B'){
  const branch=eco?[[427,-4.25,-26.2],merge]:[[x,-4.25,start[2]],[x,-4.25,-26.2]]
  return [...lead,...branch,low,lift,receiver]
 }
 const branch=eco?[[427,-5.61,0],[427,-5.61,9.65],tap]:
  code==='M02'?[[x,-5.61,start[2]],tap]:[[x,-5.61,start[2]],[316,-5.61,start[2]]]
 return [...lead,...branch,dock,lock,receiver]
}
export function distance(points){
 return points.slice(1).reduce((sum,b,i)=>b===joint&&points[i]===hatch?sum:sum+Math.hypot(...b.map((v,j)=>v-points[i][j])),0)
}
// Split at shared junctions for a single visible flow on merged paths.
export function segments(option,source='all'){
 const list=new Map()
 for(const code of source==='all'?sources:[source]){
  const path=route(option,code)
  let rotor=code==='E02'
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   if(b===joint)continue // wait for alignment, never draw a chord across the crew passage
   list.set([a,b].join(),{a,b,rotor})
   if(b===hatch)rotor=false
  }
 }
 return [...list.values()]
}
const commissioned=new Set(segments('B','M02').map(({a,b})=>[a,b].join()))
export const isBuilt=({a,b})=>commissioned.has([a,b].join())
export const reservations=[
 ['密封接收间',[...receiver,8,2.6,6]],
 ['环下交接锁',[...joint,1.6,2.5,2.5]],
 ['下送井',[312,-6.625,-26.2,1.6,4.75,1.6]]
]
export const trunkBox=({a,b},w=.86)=>[...a.map((x,i)=>(x+b[i])/2),...a.map((x,i)=>Math.abs(x-b[i])+w)]
