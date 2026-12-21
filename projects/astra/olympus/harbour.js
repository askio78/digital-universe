// Ship axes in metres. +x aft, +y dorsal, +z port. A positive side rolls inward at its roof.
import {gap,sweeps} from './hades.js'
import {bays,plant,sequence} from './fleet.js'
export const designs={
 A:['三叉放射','三组斜撑从中央接驳厅分开，侧舰沿各自腹向脱离。',44,64,74],
 B:['倒三角错层','三艘保持水平，中央低 24 米。可前移中央舰，比较登舰口错位。',38,57,81],
 C:['弧形母港','两道弧形承力肋环抱接驳层。中间的加压廊分别连接三座登舰桥。',51,66,82],
 D:['可变挂架','液压臂收放两侧泊位。展开后可释放，检修时两侧子舰调平。',59,70,78]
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
  return {i,name,color,at,s,roll,point,box,lane,length,degrees:s?degrees:0}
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
