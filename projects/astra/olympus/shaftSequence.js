// Both directions use the very same physical centreline, leaves and handoff
// points. Never reverse a clock to implement a reverse door sequence.
import {axis07 as X,elbow07 as Z,doors07,clearance07,spec07} from './shaftLimits.js'
const near=[-5.70,-7.12,-8.54],far=[1.02,-.4,-1.82],mid=(doors07[0]+doors07[1])/2
const pi=Math.PI, lerp=(a,b,t)=>a+(b-a)*t
const keys=['cb','cb1','cb2','ax321.45']
export const is07=e=>e.a.id==='cb'&&e.b.id==='cb1'||e.a.id==='ax321.45'&&e.b.id==='cb2'
export function append07(legs,i,add){
 const reverse=legs[i].a.id==='ax321.45',order=reverse?[...keys].reverse():keys
 const seq=legs.slice(i,i+3)
 if(seq.length!==3||seq.some(({a,b},k)=>a.id!==order[k]||b.id!==order[k+1]))throw Error('07 · 窄闸缺少连续通路')
 const elbow=reverse?seq[2]:seq[0],axis=reverse?seq[0]:seq[2]
 function put(kind,label,time,edge,props={}){
  add(kind,label,time,edge,{...props,reverse,shaft:true,seq})
 }
 const turn=()=>put('turn','停车折把 · 定位回转',6,elbow)
 const align=()=>put('approach',reverse?'退出导向座':'导向座 · 锁车复核',4,elbow)
 const join=()=>put('rejoin',reverse?'主轴解组 · 先核三人':'三人齐 · 恢复端握',4,axis)
 const swivel=()=>put('swivel','主轴接收位 · 端握换向',6,axis)
 if(reverse){swivel();join()}else{turn();align()}
 for(const [j,name] of ['前护送员','导向车','后护送员'].entries()){
  const from=reverse?far[2-j]:near[j],end=reverse?near[2-j]:far[j],entry=reverse?2:1
  const stage=(label,t,door,z0,z1,check=false)=>put('cycle',name+' · '+label,t,seq[1],{j,door,z0,z1,check})
  stage('开入闸',1,entry,from,from);stage('独立进入',7,entry,from,mid)
  stage('闭锁复核',3,0,mid,mid,true);stage('开出闸',1,3-entry,mid,mid)
  stage('出闸点名',7,3-entry,mid,end);stage('复闭',3,0,end,end,true)
 }
 if(reverse){align();turn()}else{join();swivel()}
}
// The 13.90 m landing has room to detach the leader before the bed reaches
// the turn. Keep both helpers out of the swept disc until the tail clears.
export function landing07(q,e){
 const rev=e.a.id==='cb',x=q.x-X
 // At C4 an end-grip helper would stand against the end wall. Stay
 // alongside until we are clear, round the padded corner, then re-grip.
 if(x>=10.80){
  const v=Math.min(1,Math.max(0,(13.90-x-.16)/2.84))
  const a=Math.min(1,Math.max(0,(v-.5)/.33))*pi/2
  const dx=Math.min(1,2*v)+.42*Math.sin(a)
  const dz=(.325+(spec07.sideGrip-.325)*Math.cos(a))*Math.min(1,(1-v)/.17)
  const k=rev?1:-1
  q.landing=true;q.reverse=rev;q.side=v===0?1:0;q.grip=!v||v===1
  q.team=[k,-k].map(s=>[q.x+s*dx,Z+s*dz])
  return
 }
 if(x>4.5)return
 const lead=x>2.4?[X+x-1.42,Z]:[X+Math.max(0,.98*(x-1.75)/.65),Z+Math.min(1.69,(2.4-x)*.99)]
 const rear=[X+1.72+x*(1-.30/4.5),Z]
 q.landing=true;q.team=rev?[rear,lead]:[lead,rear];q.reverse=rev
 q.grip=x>3.5&&x<=4.5
}
export function pose07(q,e,t,offset=0){
 const {reverse:rev,kind}=e,u=rev?1-t:t
 q.approaching=kind==='approach'||kind==='rejoin';q.shaft=true;q.reverse=rev;q.x=X;q.z=Z;q.angle=pi/2
 let lead,trail
 if(kind==='cycle'){
  q.parts=near.map((z,j)=>j===e.j?lerp(e.z0,e.z1,t):rev?(j<e.j?near[2-j]:far[2-j]):(j<e.j?far[j]:z))
  q.z=q.parts[1]
  q.team=[[X,q.parts[0]],[X,q.parts[2]]]
  q.moving=e.z0!==e.z1?e.j:-1
 }else if(kind==='turn'||kind==='approach'){
  const p=kind==='turn'?0:u
  q.angle=kind==='turn'?pi*(1-u/2):pi/2
  q.x-=offset*Math.max(0,1-2*p);q.z=lerp(Z,near[1],p)
  lead=[X,lerp(Z+1.69,near[0],p)]
  const v=Math.max(0,(p-.54)/.46),a=(v-.6)*pi/.8
  trail=v<.6?[X+lerp(1.72,.36,v/.6),Z]:[X+.36*(1-Math.sin(a)),Z+.71*(1-Math.cos(a))]
 }else{
  q.z=kind==='rejoin'?lerp(-.4,0,u):0
  if(kind==='swivel')q.angle=(1+u)*pi/2
  const dx=Math.cos(q.angle)*1.42,dz=Math.sin(q.angle)*1.42
  lead=[X+dx,q.z+dz];trail=[X-dx,q.z-dz]
  q.grip=kind==='swivel'
 }
 if(rev)q.angle+=pi
 q.team??=rev?[trail,lead]:[lead,trail]
 return q
}
export function limits07(v){
 const off=v.offset07??0
 return v.fold&&v.people<=6&&clearance07(off,v.gear,v.limits07).ok
}
