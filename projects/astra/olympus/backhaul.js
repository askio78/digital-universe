import {haul,origin,unloaded} from './keel.js'
import {ease} from './terrain.js'

// Time is the shared Q01 process clock. The two pallets have left K01 by
// 81.65 s. Wait for the transfer gate to shut before reversing the car.
export function backhaul(t,k){
 const ramp=(a,b)=>ease((t-a)/(b-a))
 const car=haul(75-Math.max(0,t-83))
 const x=2.06*k,h=1.98
 const grab=ramp(82,82.8)-ramp(95,95.8)
 const lift=ramp(82.8,85)-ramp(92.8,95)
 const turn=1-ramp(85,87.6)
 const boxX=-1.24+(x+1.24)*turn,boxZ=origin*(1-ramp(87.6,92.8))
 const parked=t>=95.8
 const phase=t<80.5?'吊机横移对位':t<82?'吊具下降':t<82.8?'锁紧箱耳':t<85?'垂直提箱':t<87.6?'转正对轨':t<92.8?'跨越加工区':t<95?'落至装载座':!parked?'解除吊锁':t<98?'吊具撤离':t<102?'吊机复位':'装载位就绪'
 return {boxX,boxY:.57+(h-.57)*lift,boxZ,angle:turn*Math.PI/2,grab,parked,phase,
  x:boxX*ramp(unloaded,80.5)*(1-ramp(98,101)),z:boxZ+origin*ramp(98,102),
  y:h-(h-.57)*(ramp(80.5,82)-lift-ramp(95.8,98)),
  car:{...car,lock:0,phase:t<83?'待接驳闸关闭':t<86?'空车出站':t<98?'沿龙骨返程':t<101?'LC-01 制动':'空车归位'}}
}

export function gantry({root,node,box,label,ink,metal,white,orange,cyan}){
 const frame=node(root,'LC-01 / C01 回箱吊机')
 const bridge=node(frame,'移动横梁'),trolley=node(bridge,'横移小车'),head=node(trolley,'吊箱夹具')
 for(const s of [-1,1]){
  box(frame,ink,s*2.72,2.88,-2.92,.14,.19,6.74)
  box(frame,metal,s*2.72,2.774,-2.92,.092,.024,6.7)
  for(const z of [-5.92,-3.02,.08]){
   box(frame,metal,s*2.72,3.21,z,.108,.5,.135)
   box(frame,orange,s*2.72,3.006,z,.209,.085,.24)
  }
  box(bridge,white,s*2.72,2.689,0,.29,.15,.52)
  box(bridge,orange,0,2.69,s*.105,5.4,.136,.071)
  box(bridge,ink,0,2.665,s*.146,5.24,.038,.012)
  box(trolley,white,s*.22,2.552,0,.11,.112,.37)
 }
 box(trolley,ink,0,2.535,0,.4,.12,.42)
 label(trolley,'C01   /   RT',0,2.54,.212,.31,.079)
 const jaw=[-1,1].map(s=>{
  const arm=node(head,'侧锁滑块')
  box(arm,orange,0,.126,0,.028,.156,.139)
  box(arm,metal,-s*.017,.063,0,.012,.092,.095)
  const cable=box(trolley,metal,s*.124,0,0,.019,1,.019)
  return {arm,cable,s}
 })
 box(head,ink,0,.222,0,.49,.082,.205)
 box(head,white,0,.27,0,.38,.044,.21)
 const lamp=box(head,cyan,0,.226,.105,.264,.023,.012)
 const ready=box(frame,cyan,-1.24,.36,.233,.28,.018,.01)
 return q=>{
  bridge.position.z=q.z;trolley.position.x=q.x
  head.position.y=q.y;head.rotation.y=q.angle
  lamp.visible=q.grab===1;ready.visible=q.parked
  for(const {s,arm,cable} of jaw){
   arm.position.x=s*(.235-.042*q.grab)
   cable.scale.y=2.49-q.y-.27
   cable.position.y=2.49-cable.scale.y/2
   cable.position.x=s*.124*Math.cos(q.angle)
   cable.position.z=-s*.124*Math.sin(q.angle)
  }
 }
}
