// POSEIDON planning coordinates in hull metres. Rotating runs use the same
// zero phase and X pivot as shipPlan. No hydraulic state or inventory writes.
import {destinations} from './delivery.js'
import {ringPoint} from './returnRoutes.js'

export const media=[
 ['净水','#51baff','W05 已向三舱供水。拟向前环、舰桥和船坞延伸，补设止回阀。'],
 ['再生水','#55edaa','LC-01 净化出口拟回送灌溉与清洗用水。已有的本舱回注仍独立运行。'],
 ['废水','#cd9576','前后环与工作间分区收集，进入 LC-01 气液分离与处理单元。'],
 ['浓液','#ff933f','仅输送成分已知、可泵送的浓液。滤芯、异常样本和高固含物保留密封箱运。'],
 ['氧气','#edf6ff','独立供氧总管拟连接生态环、居住区、舰桥和船坞，各区设隔离阀。'],
 ['冷却液','#b89aff','动力段与散热器之间的供回双管，预留工作间换热器。'],
 ['工业介质','#ffda5a','船坞至动力检修区的专用管位。具体介质和兼容材料尚待选定。']
]
export const labs=destinations.map(({x,z},i)=>i?[x,.2,z]:ringPoint(431,x,z-100))
export const pump=[440.09,1.12,100],pilotEnd=[317.4,-8.9,4.8]
export const pilotValve=[pilotEnd[0],pilotEnd[1],2.8]
export const collarX=(hub,k)=>hub+5.1+.62*k
export const rotary=[0,1,2,4]
export const radius=5.8
export const lengthOf=points=>points.slice(1).reduce((s,p,i)=>s+Math.hypot(...p.map((n,j)=>n-points[i][j])),0)
export function pipeNetwork(){
 const list=[]
 function add(k,pts,hub=0,mode='plan'){
  list.push({k,pts,hub,mode,length:lengthOf(pts)})
 }
 const [eco,lab,shop]=labs
 // Existing service: the on-ring and fixed manifolds exchange water at
 // the R02 hub. Its rotary seal is still an engineering proposal.
 const feed=[434.76,2.24,97.46]
 add(0,[pump,[440.09,2.24,100],[434.76,2.24,100],feed],431,'live')
 add(0,[feed,[434.76,2.24,0],[431,2.24,0]],431,'live')
 // A schematic annulus ties the existing supply endpoints together at every phase.
 add(0,Array.from({length:49},(_,i)=>[431,2.24*Math.cos(i*Math.PI/24),2.24*Math.sin(i*Math.PI/24)]),0,'live')
 add(0,[feed,[eco[0],2.24,97.46],eco],431,'live')
 add(0,[[431,2.24,0],[431,2.24,-26.54],[shop[0],2.24,-26.54],[lab[0],2.24,-26.54],lab],0,'live')
 add(0,[[shop[0],2.24,-26.54],shop],0,'live')
 // Reserved pilot pipe only. Pass between L03 and the aft saddle, then
 // return to the original inlet and valve. B1 box transport has its own rig.
 const tee=[322.5,-6.9,-23.6]
 add(3,[shop,[344.18,-2.8,-26.51],[344.18,-2.8,-23.6],[344.18,-6.9,-23.6],tee,[tee[0],-6.9,-6.8],[tee[0],pilotEnd[1],-6.8],[tee[0],pilotEnd[1],1.4],[317.4,pilotEnd[1],1.4],pilotEnd],0,'pilot')
 add(3,[lab,[288.66,-2.8,-26.54],[288.66,-2.8,-23.6],[288.66,-6.9,-23.6],tee])
 const grey=[320.6,-8.9,4.1],clean=[322.6,-8.9,3.1]
 // Fixed axial buses meet the inner face of separate rotary channels.
 // No rigid segment stretches between a spinning and a stationary end.
 for(const k of rotary){
  const y=[7,9,-7.8,0,11][k],z=[-3.8,-6.2,-8.6,0,-11][k]
  const front=collarX(201,k),rear=collarX(431,k)
  const port=x=>[x,y,z]
  const run=(pts,hub=0)=>add(k,k===2?[...pts].reverse():pts,hub)
  if(k===0||k===4){
   run(k===0?[[431,2.24,0],[431,y,0],port(431)]:[port(rear),port(431)])
   run([port(431),port(320),port(front),port(91),[91,27,z],[91,29,0]])
   run([port(320),[320,y,18],[320,0,18]])
  }else{
   const plant=k===1?clean:grey
   const x=plant[0],h=k===1?8.2:y
   run([plant,[x,plant[1],z],[x,h,z],...(h!==y?[port(x)]:[])])
   run([port(x),port(lab[0]),port(front)])
   run([port(x),port(shop[0]),port(rear)])
   for(const [x0,,z0] of [lab,shop]){
    const xx=x0+(k===1?1.2:-1.2)
    run([port(x0),[xx,y,z],[xx,y,z0],[xx,.4,z0]])
   }
  }
  for(const hub of [201,431]){
   const x=collarX(hub,k),r=radius,sign=Math.sign(y)
   const fixed=[x,sign*r,0],coupling=[x,0,r]
   const rim=96-k*.68
   const inward=hub===431&&(k===0||k===4)
   const connect=(pts,h=0)=>run(inward?[...pts].reverse():pts,h)
   if(k===0&&hub===431)run([fixed,[x,y,0],port(x),port(431)])
   else connect([port(x),[x,y,0],fixed])
   connect([coupling,[x,0,rim]],hub)
   const ring=Array.from({length:97},(_,i)=>{
    const a=i*Math.PI/48
    return [x,-rim*Math.sin(a),rim*Math.cos(a)]
   })
   run(ring,hub)
   const local=hub===201?ringPoint(201,-10,0):k===0?pump:eco
   connect([[x,0,rim],[x,0,local[2]],local],hub)
  }
 }
 // Two distinct coolant legs and a reserved industrial service run.
 for(const [j,y] of [7.2,9.2].entries()){
  const path=[[566,1,8],[566,y,8],[525,y,8],[365,y,8],[347,y,8],[268,y,8],[268,y,11]]
  add(5,j?path.reverse():path)
  for(const side of [-1,1]){
   const branch=[[566,y,8],[566,y,41*side],[604,y,41*side],[604,j?-8:-2,41*side]]
   add(5,j?branch.reverse():branch)
  }
  const exchanger=[[347,y,8],[347,y,-24],[347,1,-24]]
  add(5,j?exchanger.reverse():exchanger)
 }
 add(6,[[333.5,-1,40],[339,-1,40],[339,-8.6,40],[339,-8.6,15],[524,-8.6,15],[524,-1,15],[524,-1,8]])
 return list
}
