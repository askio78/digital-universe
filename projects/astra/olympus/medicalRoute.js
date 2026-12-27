import {hoists} from './hangars.js'
import {pathsTo,itinerary} from './pathfinder.js'
import {edgeOpen} from './pressureBoundary.js'
import {rideTime} from './rotation.js'
import {Y} from './escape.js'
export const footprint=Object.freeze({end:2*1.42+.60+.16,side:2*.74+.56+.16,fold:2+.16,width:.65+.16,
 swing:Math.hypot(2,.65)+.16,throat:1.36,turn:2.38,guard:1.4})
export function clearance(index,gear=footprint){
 const depth=[3.54,3.54*.85,3.02,3.8][index],width=[2.34,2.34,2.7,3.5][index]
 return {end:depth-gear.end,depth:depth-gear.fold,margin:width-gear.side,can:depth>=gear.fold&&width>=gear.side}
}
// Views reuse the live graph. Filter only the allowed lift for this dispatch.
export function planCarry(map,dc,src,dest='asBed',shaft='either'){
 const end=map.nodes.get(dest),start=map.nodes.get(src)
 if(!start||!end)return null
 const alt={busy:()=>dc?.busy()||false,get s(){return dc.s},zone:()=>dc.zone(),failed:k=>dc.failed(k),
  escape:{allowed:(a,b)=>{
   if(dc?.escape&&!dc.escape.allowed(a,b))return false
   if((a.plane===b.plane)||a.x!==b.x||!hoists.includes(a.x)||!/^H[LR]/.test(a.plane)&&!/^H[LR]/.test(b.plane))return true
   return shaft==='either'||shaft===(a.x===hoists[0]?'main':'backup')
  }}}
 const path=pathsTo(map,dest,alt)
 if(!path.costs.has(start))return null
 const steps=itinerary(path,start),legs=[]
 let a=start
 for(const {to:b,kind,cost} of steps){
  if(['B1','cold','Q01','cargoCar','LC-01'].includes(b.id))return null
  const time=kind==='walk'?cost/.7:kind==='hangar'?cost/5.5+1.4:kind==='ring'?rideTime:kind==='cross'?16:0
  if(!time)return null
  legs.push({a,b,kind,cost,time});a=b
 }
 return {src,dest,legs,metres:path.costs.get(start),seconds:legs.reduce((n,e)=>n+e.time,0)}
}
const level=n=>n.plane==='skyway'?Y:/^H[LR]/.test(n.plane)?+n.plane.slice(2):0
const mix=(a,b,f)=>a+(b-a)*f
export function evolve(plan){
 const script=[]
 const add=(kind,label,time,e={},props={})=>script.push({kind,label,time,...props,a:e.a,b:e.b,edge:e.kind})
 let folded=false
 for(let i=0;i<plan.legs.length;i++){
  const e=plan.legs[i],{a,b,kind,time}=e
  if(a.id==='cb'&&b.id==='cb1'){
   const last=plan.legs[i+2]
   if(last.b.id!=='ax321.45')throw Error('AS / 窄闸缺少出口')
   add('turn','停车折把 · 定位回转',6,e)
   add('approach','导向座 · 锁车复核',4,e,{z0:a.z,z1:-7.12})
   for(const [j,name] of ['前护送员','导向车','后护送员'].entries()){
    const origin=[-5.70,-7.12,-8.54][j],end=[1.02,-.4,-1.82][j]
    const stage=(label,t,door,z0,z1)=>add('cycle',name+' · '+label,t,e,{j,door,z0,z1})
    stage('开入闸',1,0,origin,origin);stage('独立进入',7,1,origin,-3.75)
    stage('闭锁复核',3,0,-3.75,-3.75);stage('开出闸',1,0,-3.75,-3.75)
    stage('出闸点名',7,2,-3.75,end);stage('复闭',3,0,end,end)
   }
   add('rejoin','三人齐 · 恢复端握',4,last,{z0:-.4,z1:0})
   i+=2;folded=true;continue
  }
  if(['hangar','cross','ring'].includes(kind)){
   const index=kind==='hangar'?hoists.indexOf(a.x):kind==='cross'?2:3
   const label=['主梯','备用梯','短井','R01 同步车'][index]
   if(index!==3)add('side',label+' · 停车换双侧握',6,e,{index})
   add('lock',label+' · 核两端扣锁',2,e,{index})
   add('ride',label+' · 运行',time,e,{index})
   add('exit',label+' · 停稳解锁',4,{...e,a:b},{index})
   continue
  }
  const door=a.id==='asAir'?(b.id==='asBed'?'B':'A'):b.id==='asAir'?(a.id==='asBed'?'B':'A'):''
  if(door)add('check','双门锁止 · 复核压差',3,e)
  add('walk',door?'隔离 '+door+' 门 · 整队过闸':b.id==='asRx'?'抵达接收台':b.id==='room7'?'A01–07 · 到舱':'双人护送 · '+(b.name||b.id),time,e,{door})
 }
 return {script,folded}
}
export function convoy(plan,air=900){
 const {script,folded}=evolve(plan)
 const s={steps:script.length,i:0,t:0,air,hold:'',stopped:false,done:false,checks:0,cycles:0,latches:0,seconds:0}
 const step=()=>script[s.i]
 const stop=why=>{s.stopped=true;s.hold=why}
 function advance(dt,v){
  if(s.done||!(dt>0))return
  s.seconds+=dt;s.air=Math.max(0,s.air-dt)
  const e=step(),g=v.gear||footprint
  if(!s.air)return stop('个人氧量到限 · 等待外援')
  if(!v.pair||!v.clear||!v.signal||!v.sight||!v.brake||!v.power||!v.latches)
   return stop('失电制动 · 核两人、双锁、视线、通信和清场')
  if(!edgeOpen(v.dc,e.a,e.b,e.edge)||v.dc?.s.id==='R01'||v.dc?.s.id==='M02'||folded&&!v.dc?.escape?.state.span)
   return stop('通道失效 · 就地保护呼援')
  if(folded&&(g.width>g.throat||g.swing>g.turn||g.fold>2.86||!v.fold||v.people>6))return stop('窄段净空、折把或人数不符')
  if(e.index!=null&&!clearance(e.index,g).can)return stop('换位后净空不足')
  if(s.stopped)return
  if(v.occupied?.(e.edge)){s.hold='等待人员与梯位清空';return}
  if(e.kind==='walk'&&e.door&&!v.request(e.door)){s.hold='等门锁与专排确认';return}
  if(e.kind==='cycle'&&e.door&&v.open&&!v.open(e.door)){s.hold='等窄闸另一端闭锁';return}
  s.hold='';s.t+=dt
  if(s.t+1e-7<e.time)return
  if(e.kind==='cycle'&&e.label.endsWith('复闭'))s.cycles++
  if(e.kind==='lock')s.latches++
  if(e.kind==='walk'&&e.door)v.release?.()
  s.t=0;s.i++;s.checks++
  s.done=s.i===script.length
 }
 function pose(){
  const e=step()||script.at(-1),{a,b,kind}=e,t=s.done?1:Math.min(1,s.t/e.time)
  const u=kind==='ride'||kind==='walk'?t:kind==='exit'?1:0
  const q={plane:u===1?b.plane:a.plane,x:mix(a.x,b.x,u),y:mix(level(a),level(b),u),z:mix(a.z,b.z,u),
   angle:Math.atan2(b.z-a.z,b.x-a.x),side:e.index==null||e.index===3?0:kind==='side'?t:kind==='exit'?1-t:1}
  if(kind==='turn')q.angle=Math.PI*(1-t*.5)
  if(kind==='approach'||kind==='rejoin')q.z=mix(e.z0,e.z1,t)
  if(kind==='cycle'){
   q.parts=[-5.70,-7.12,-8.54].map((x,j)=>j===e.j?mix(e.z0,e.z1,t):j<e.j?[1.02,-.4,-1.82][j]:x)
   q.z=q.parts[1]
  }
  return q
 }
 return {s,plan,step,advance,pose,stop,resume(){if(!s.air||!s.stopped)return false;s.hold='';s.stopped=false;return true}}
}
