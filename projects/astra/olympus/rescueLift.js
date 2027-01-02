import {TOP} from './lift.js'
import {backupX as X,backupZ as Z} from './pressureSpec.js'
import {smooth} from './hangars.js'

// Independent, single-person guided platform on the starboard side. The
// carrier remains at the last landing until an empty call, or a real ride.
export function rescueLift(p,failed=()=>false){
 const s={y:0,trip:null,gate:1}
 const moving=()=>!!s.trip
 const aboard=()=>!s.trip&&p.y===s.y&&Math.abs(p.x-X)<=1.13&&Math.abs(p.z-Z)<=1.15
 const near=()=>Math.abs(p.x-X)<1.86&&(p.y===0||p.y===TOP)&&p.z>=-6.36&&p.z<-.95
 const handles=dz=>!!s.trip?.ride||near()&&(
  p.y===0&&(p.z< -1.2||dz<0)||p.y===TOP&&(p.z< -2.1||dz<0&&p.z< -1.6))
 function start(to,ride){
  if(failed()||s.trip||s.y===to)return false
  s.trip={from:s.y,to,time:0,ride}
  if(ride)p.target=to
  return true
 }
 let owner=null
 function passage(a,n,to,e,dt){
  const floor=n.plane==='bridge'?TOP:0
  if(!owner){
   if(failed())return 0
   if(aboard()||near()||moving())return 0
   owner=a
  }
  if(owner!==a)return 0
  if(e.kind==='rescue'){
   if(failed()&&!moving()&&s.y===floor)return 0
   if(!moving()&&s.y===floor)start(TOP-floor,false)
   return Math.max(0,e.total*(moving()?Math.min(.99999,Math.abs(s.y-floor)/TOP):1)-e.t)
  }
  if(moving())return 0
  if(s.y!==floor){start(floor,false);return 0}
  if(s.gate!==1)return 0
  if((n.id==='rescueLift'||n.id==='upperB')&&e.t+dt>=e.total)owner=null
  return dt
 }
 function ride(){
  return !owner&&aboard()&&start(s.y===0?TOP:0,true)
 }
 function tick(dt){
  const t=s.trip
  if(!t)return
  t.time=Math.min(10,t.time+dt)
  s.gate=Math.max(0,1-Math.min(t.time,10-t.time)/.65)
  s.y=t.from+(t.to-t.from)*smooth((t.time-.72)/8.56)
  if(t.time===10){s.y=t.to;s.trip=null;s.gate=1}
  if(t.ride)p.y=s.y
 }
 function step(dx,dz){
  if(s.trip?.ride)return
  const valid=(x,z)=>{
   const a=Math.abs(x-X)
   if(p.y===0&&z>=-1.2)return z<=1.2&&x>=96.6
   if(p.y===TOP&&z>=-2.1)return z>=-.93?x<=101.5:a<=.59
   if(z>=-2.33)return a<=(p.y===TOP?.59:.91)
   if(owner||s.trip||s.y!==p.y||failed()&&z<p.z)return false
   return z>=-6&&a<=(z>=-3.04?.85:1.28)
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
  for(let k=0;k<n;k++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
  }
  if(!owner&&near()&&p.z< -1.55&&Math.abs(p.x-X)<1.24)start(p.y,false)
 }
 return {s,passage,reserved:()=>!!owner,owns:a=>a===owner,moving,aboard,near,handles,ride,tick,step}
}
