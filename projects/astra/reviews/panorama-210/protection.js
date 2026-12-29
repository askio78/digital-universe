// Review-only mechanisms. Positive local z is inboard. Distances are in metres.
// Two pressure boundaries, an instrumented interspace and an independent outside guard.
export const bays=[
 {id:'port',code:'P',name:'左窗',x:-6,w:2.40,h:2.57,y:1.635},
 {id:'center',code:'C',name:'中窗',x:0,w:9,h:2.98,y:1.665},
 {id:'star',code:'S',name:'右窗',x:6,w:2.40,h:2.57,y:1.635}
]
export const layers=[{id:'inner',z:-.008,t:.034},{id:'outer',z:-.104,t:.034}]
export const dtClose=3.6
export const halfDepth=.036
export const lash=.04
export const housing={back:-.634,front:-.162,depth:.472}
export const clamp=p=>Math.max(0,Math.min(1,p))
export const step=p=>p*p*(3-2*p)
export const slide=(b,sign,i,f)=>{
 const pitch=b.h/6,h=pitch+.044
 const park=b.h/2+lash+h/2
 const closed=(2.5-i)*pitch
 return {x:b.x,y:b.y+sign*(park+(closed-park)*f),z:-.245-.093*i-(i===2&&sign<0?.093:0),w:b.w+.092,h,d:2*halfDepth}
}
export const sheets=b=>[1,-1].flatMap(d=>[0,1,2].map(i=>[d,i]))
export const scenarios={normal:'正常值守',outage:'贯穿失电',outer:'单层破损',breach:'两层贯穿',jam:'导轨卡滞',power:'驱动失电'}
export function createGuard(){
 const v={travel:[0,0,0],goal:[0,0,0],kind:'normal',affected:-1,paused:false,cycle:false,dwell:0,feed:false}
 function initialise(){
  Object.assign(v,{travel:[0,0,0],goal:[0,0,0],kind:'normal',affected:-1,paused:false,cycle:false,dwell:0,feed:false})
 }
 const isLocked=i=>['power','outage'].includes(v.kind)||i===v.affected&&(v.kind==='outer'||v.kind==='breach'||v.kind==='jam')
 const moving=()=>!v.paused&&!['power','outage'].includes(v.kind)&&(v.cycle||v.goal.some((q,i)=>q!==v.travel[i]))
 function set(n,target,scrub=false){
  if(['power','outage'].includes(v.kind)||v.kind==='breach')return false
  let hit=false
  v.goal.forEach((_,i)=>{
   if((n===-1||i===n)&&!isLocked(i)){
    const value=clamp(target)
    v.goal[i]=value
    if(scrub)v.travel[i]=value
    hit=true
   }
  })
  if(hit){v.cycle=false;v.paused=false}
  return hit
 }
 function fault(k,n){
  if(v.kind!=='normal'||!Object.hasOwn(scenarios,k)||k==='normal'||!bays[n])return false
  v.origin=[...v.travel];v.kind=k;v.affected=n;v.paused=false;v.cycle=false
  v.goal=[...v.travel]
  if(k==='power'||k==='outage'){v.feed=false;return true}
  if(k==='breach')v.goal.fill(1)
  if(k==='outer')v.goal[n]=1
  if(k==='jam')v.goal[n]=Math.max(v.travel[n],.52)
  return true
 }
 function loop(){
  if(v.kind!=='normal')return false
  v.paused=false;v.cycle=true;v.dwell=0
  v.goal.fill(v.travel.every(x=>x===1)?0:1)
  return true
 }
 function tick(dt){
  if(!moving()||!(dt>0))return
  if(v.cycle&&v.travel.every((x,i)=>x===v.goal[i])){
   v.dwell+=dt
   if(v.dwell>=1.15){v.dwell=0;v.goal.fill(v.goal[0]===1?0:1)}
   return
  }
  v.travel=v.travel.map((q,i)=>{
   const g=v.goal[i],s=dt/dtClose
   return Math.abs(g-q)<=s?g:q+Math.sign(g-q)*s
  })
 }
 function status(i){
  if(v.kind==='jam'&&i===v.affected&&v.goal[i]===v.travel[i])return '卡滞'
  if(v.kind==='power'||v.kind==='outage')return '失电'
  return v.travel[i]===1?'闭合':v.travel[i]===0?'全开':Math.max(1,Math.min(99,Math.round(step(v.travel[i])*100)))+'%'
 }
 return {v,initialise,isLocked,moving,set,fault,loop,tick,status}
}
