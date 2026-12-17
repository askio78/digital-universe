import {carrier,rideTime} from './rotation.js'
import {clearDeck} from './habitat.js'
// Radial coordinate is measured along the docked port spoke in hull metres.
export const HUB=201,TRAVEL=90
export function transfer(p){
 const s={angle:0,spoke:null,home:null,syncing:false,night:false,travel:Array(8).fill(0),lockers:Array(8).fill(false),offset:0,open:0,elapsed:0,moving:false,returning:false}
 const near=()=>!p.y&&Math.abs(p.x-HUB)<(p.z>1.2?24:4)
 const aboard=()=>near()&&Math.abs(p.x-HUB)<=1.42&&Math.abs(p.z-s.offset-4.5)<=1.26
 const active=()=>near()&&p.z>1.2
 const entry=()=>s.offset?96.5:2.5
 function ride(){
  if(!aboard()||s.moving)return
  s.moving=true;s.elapsed=0
 }
 function step(dt,dx,dz,aligned=true,angle=0){
  if(s.offset===TRAVEL&&s.returning)carrier(s,angle)
  const want=aligned&&!s.syncing&&(s.offset===TRAVEL||s.angle===0)&&!s.moving&&near()?1:0
  s.open+=Math.sign(want-s.open)*Math.min(Math.abs(want-s.open),dt*1.6)
  if(s.moving){
   if(s.open)return
   s.elapsed=Math.min(rideTime,s.elapsed+dt)
   const old=s.offset
   s.offset=TRAVEL*carrier(s,angle)
   p.z+=s.offset-old
   if(s.elapsed===rideTime){
    s.moving=false;s.returning=!!s.offset;s.elapsed=0;s.syncing=false
    if(!s.offset){s.angle=0;s.spoke=null;s.home=null}
   }
   return
  }
  if(!near())return
  const valid=(x,z)=>{
   const a=Math.abs(x-HUB)
   if(z<=1.2)return z>=-1.2
   if(s.offset&&(z>=97.15||x<HUB-8&&z>91))return clearDeck(x-HUB,z-100)
   if(Math.abs(z-4.5-s.offset)<=1.26)return a<=1.42
   return aligned&&Math.abs(z-entry())<=1.31&&a<=s.open*.9-.34
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
  for(let k=0;k<n;k++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
  }
 }
 return {s,step,ride,near,active,aboard}
}
