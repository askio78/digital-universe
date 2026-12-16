// Port P01, in hull metres. Keep vertical EVA displacement separate from lift travel.
export const PORT=161,INNER=26,OUTER=34.6
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const approach=(v,t,d)=>v+clamp(t-v,-d,d)
export function airlock(p){
 const s={inner:0,outer:0,pressure:101,mode:'ready',height:0,auto:false}
 const v=[0,0,0]
 const near=()=>!p.y&&!p.target&&(Math.abs(p.x-PORT)<3||p.z>=36)
 const outside=()=>p.z>=36
 const moving=()=>s.auto||v.some(Math.abs)||!['ready','entry','vacuum'].includes(s.mode)
 function action(){
  if(!near()||s.auto)return
  if(p.z>=INNER-3&&p.z<INNER-.5&&s.mode==='ready')s.mode='admit'
  else if(p.z>INNER+.5&&p.z<OUTER-.5){
   if(s.mode==='entry')s.mode='sealIn'
   else if(s.mode==='vacuum')s.mode='sealOut'
  }
 }
 function cycle(dt){
  const panel=(key,end,next)=>{
   s[key]=approach(s[key],end,dt*1.2)
   if(s[key]===end)s.mode=next
  }
  switch(s.mode){
   case 'admit':panel('inner',1,'entry');break
   case 'shut':panel('inner',0,'ready');break
   case 'sealIn':panel('inner',0,'pump');break
   case 'pump':s.pressure=approach(s.pressure,0,dt*38);if(!s.pressure)s.mode='release';break
   case 'release':panel('outer',1,'vacuum');break
   case 'sealOut':panel('outer',0,'fill');break
   case 'fill':s.pressure=approach(s.pressure,101,dt*38);if(s.pressure===101)s.mode='admit';break
  }
  if(s.mode==='entry'&&p.z<INNER-4)s.mode='shut'
 }
 function walk(dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05))
  function valid(x,z){
   if(z<=1.2)return z>=-1.2
   const offset=Math.abs(x-PORT)
   if(offset>1.16)return false
   if(Math.abs(z-INNER)<.53)return offset<.46&&s.mode==='entry'&&s.inner===1
   if(Math.abs(z-OUTER)<.53)return offset<.46&&s.mode==='vacuum'
   return z<=36.1
  }
  for(let i=0;i<n;i++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
   if(outside())break
  }
 }
 function fly(dt,axes,boost){
  if(s.auto){
   const range=Math.hypot(p.x-PORT,s.height)
   const target=range>.02?Math.max(42,p.z):30
   const speed=dt*clamp(Math.hypot(range,p.z-target)*1.6,3,48)
   const scale=Math.min(1,speed/Math.hypot(range,p.z-target))
   p.x+=(PORT-p.x)*scale;s.height*=1-scale;p.z+=(target-p.z)*scale
   if(p.z<=30.05)s.auto=false
   v.fill(0);return
  }
  const k=(boost?54:2.6)/Math.max(1,Math.hypot(...axes))
  for(let i=0;i<3;i++){
   v[i]+=(axes[i]*k-v[i])*(1-Math.exp(-dt*5))
   if(Math.abs(v[i])<.01)v[i]=0
  }
  p.x=clamp(p.x+v[0]*dt,65,179)
  s.height=clamp(s.height+v[1]*dt,-84,84)
  const aligned=Math.abs(p.x-PORT)<.46&&Math.abs(s.height)<.18
  p.z=clamp(p.z+v[2]*dt,aligned?35.4:36,320)
  if(!outside()){v.fill(0);s.height=0}
 }
 return {s,near,outside,action,moving,cycle,walk,fly}
}
