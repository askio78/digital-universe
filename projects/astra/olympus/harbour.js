// Ship axes in metres. +x aft, +y dorsal, +z port. A positive side rolls inward at its roof.
import {gap,sweeps} from './hades.js'
import {bays,plant,sequence} from './fleet.js'
export const designs={
 A:['三叉放射','三组斜撑从中央接驳厅分开，侧舰沿各自腹向脱离。',44,64,74],
 B:['倒三角错层','三艘保持水平，中央低 24 米。可前移中央舰，比较登舰口错位。',38,57,81],
 C:['半包覆式弧形母港','上拱连接龙骨，两侧泊位向下斜收，共同承托中央舰。中间留空。',62,66,112],
 D:['可变角度机械挂架','每侧两组刚性折臂同步承托。肩轴摆动、肘轴开合，腕轴调整锁座角度。',59,70,78]
}
export const vessels=[
 ['远征探索舰',120,0,0xff9c38],['行星登陆舰',105,1,0x7ee5ff],['工程资源舰',110,-1,0x96e4ae]
]
export const defaults=()=>({mode:'C',angle:30,trim:0,lower:0,spread:1})
export const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
export function layoutOf({mode,angle,trim,lower,spread}){
 const [,,z,depth,mid]=designs[mode],mobile=mode==='D'
 const travel=mobile?ease(spread):1
 const degrees=mode==='B'?0:mobile?(12+(angle-12)*travel)*(1-ease(spread-1)):angle
 return vessels.map(([name,length,s,color],i)=>{
  const roll=-s*degrees*Math.PI/180
  const x=316+(s?0:trim),y=-(s?depth-(1-travel)*9:mid)-lower
  const at=[x,y,s*(z-(1-travel)*23)]
  const up=[0,Math.cos(roll),Math.sin(roll)]
  const point=d=>at.map((v,j)=>v+up[j]*d)
  const a=Math.abs(up[1]),b=Math.abs(up[2])
  const box=[...at,length,16*a+30*b,30*a+16*b]
  const lane=[...point(-23),length,box[4]+46*a,box[5]+46*b]
  return {i,name,color,at,s,roll,point,box,lane,length,lower,degrees:s?degrees:0}
 })
}
export function checkSpace(fleet){
 const low=(boxes,others)=>Math.min(...boxes.flatMap(b=>others.map(o=>gap(b,o))))
 const hulls=fleet.map(f=>f.box),paths=fleet.map(f=>f.lane)
 const others=[...sweeps,plant('B'),...bays('B',24).map(b=>b.box)]
 const between=Math.min(...hulls.map((b,i)=>low([b],hulls.slice(i+1))))
 const width=Math.max(...hulls.map(b=>Math.abs(b[2])*2+b[5]))
 const lanes=paths.map((b,i)=>low([b],[...others,...hulls.filter((_,j)=>i!==j)]))
 return {width,between,lanes,ring:low(paths,sweeps),plant:low(paths,[plant('B')]),bay:low(paths,others.slice(3))}
}
// State belongs only to the planning scene. One lock is serviced at a time.
export function drill(){
 const pos=[0,0,0],queue=[]
 let direction=0
 const reset=()=>{queue.length=0;pos.fill(0);direction=0}
 function start(indices){
  if(queue.length)return
  direction=indices.every(i=>pos[i]===1)?-1:1
  for(const i of direction<0?[...indices].reverse():indices)if(pos[i]!==Number(direction>0))queue.push(i)
 }
 function step(dt){
  if(!queue.length)return
  const i=queue[0]
  pos[i]=Math.min(1,Math.max(0,pos[i]+direction*dt/5))
  if(pos[i]===Number(direction>0))queue.shift()
 }
 function state(){
  const i=queue[0],t=pos[i],out=direction>0
  if(!queue.length)return pos.every(v=>!v)?'全部锁定':pos.filter(Boolean).length+' 艘已脱离'
  return '0'+(i+1)+' · '+(t<.22?(out?'收回登舰廊':'接通登舰廊'):t<.4?(out?'解锁':'锁紧'):(out?'脱离 ':'回接 ')+sequence(t).drop.toFixed(1)+' m')
 }
 return {pos,queue,start,reset,step,state}
}

// Each side has two identical parallel linkages. Solve in the transverse
// plane, using the inward-folding solution to leave X02 clear.
export const upper=20,fore=22,wr=18.6
export function jointPose(f){
 const {s,lower}=f
 const base=[316,-36-lower,21*s],tip=f.point(wr)
 const dy=tip[1]-base[1],dz=(tip[2]-base[2])*s,dist=Math.hypot(dy,dz)
 if(!s||dist>upper+fore||dist<Math.abs(upper-fore))throw RangeError('挂架行程超限')
 const along=(upper**2-fore**2+dist**2)/(2*dist)
 const h=Math.sqrt(upper**2-along**2)
 const elbow=[316,base[1]+(along*dy-h*dz)/dist,base[2]+s*(along*dz+h*dy)/dist]
 const a=Math.atan2(elbow[2]-base[2],elbow[1]-base[1])
 const b=Math.atan2(tip[2]-elbow[2],tip[1]-elbow[1])
 const bend=Math.acos((upper**2+fore**2-dist**2)/(2*upper*fore))*180/Math.PI
 return {base,elbow,tip,a,b,bend}
}
// One transverse pressure loop. Starboard is the reflection of port.
// Distances along the centreline also drive the boarding overlay.
export const flank=[
 [0,-28],[18,-28],[26,-28.4],[31,-30.1],[34.4,-33.4],[37,-39],
 [39.6,-47],[40,-54],[39,-60],[35,-68],[26,-78],[17,-87],[11,-91.5],[6,-93],[0,-93]
]
export const shoulder=7
export function walkway(f,side){
 const pts=flank.slice(0,f.s?shoulder+1:flank.length)
 const path=[[316,0,0],...pts.map(([z,y])=>[316,y-f.lower,z*side])]
 if(!f.s&&f.at[0]!==316)path.push([f.at[0],-93-f.lower,0])
 if(f.s)path.push(f.point(19))
 return path
}

// Drive shoulder/elbow travel and wrist angle separately. A commanded change
// retracts both passenger sleeves before the bearing moves.
export function rackDrive(conf){
 let queue=[],time=0,play=false
 const reset=()=>{queue=[];play=false;time=0;conf.spread=1}
 const active=()=>queue.length>0
 let transfer=1
 function begin(steps,demo=false){
  queue=[];time=0;play=demo
  let spread=conf.spread,angle=conf.angle
  const add=(what,from,to,duration,phase)=>queue.push({what,from,to,duration,phase})
  if(transfer)add('transfer',transfer,0,.65,'收回登舰廊')
  for(const [next,tilt] of steps){
   if(next!==spread)add('spread',spread,next,Math.abs(next-spread)*3.8,next===2?'腕轴调平':next===0?'双臂收拢':'双臂展开')
   if(tilt!==angle)add('angle',angle,tilt,1.8,'腕轴调角')
   if(demo)add('spread',next,next,.8,next===2?'检修定位':next===0?'远航收拢':'展开锁定')
   spread=next;angle=tilt
  }
  if(spread!==0)add('transfer',0,1,.65,'接通登舰廊')
 }
 function step(dt){
  while(dt>0&&queue.length){
   const op=queue[0],used=Math.min(dt,op.duration-time)
   dt-=used;time+=used
   const v=time>=op.duration?op.to:op.from+(op.to-op.from)*ease(time/op.duration)
   if(op.what==='transfer')transfer=v
   else conf[op.what]=v
   if(time>=op.duration){queue.shift();time=0}
  }
  if(!active())play=false
 }
 return {
  active,step,get transfer(){return transfer},get demo(){return play},
  get phase(){return queue[0]?.phase},
  reset(){reset();transfer=1},
  change(spread,tilt=conf.angle){if(spread!==conf.spread||tilt!==conf.angle)begin([[spread,tilt]])},
  preview(){
   const stop=conf.spread===0?[1,2,1]:[0,1,2,1]
   begin(stop.map(i=>[i,conf.angle]),true)
  }
 }
}
