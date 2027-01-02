import {clearWard} from './medicalSpec.js'
import {clearLoop,wrap} from './loop.js'
import {carrier,rideTime} from './rotation.js'
import {clearDeck} from './habitat.js'
// Radial coordinate is measured along the docked port spoke in hull metres.
export const HUB=201,TRAVEL=90
export function transfer(p){
 const s={gate:0,hub:HUB,shift:0,angle:0,spoke:null,home:null,syncing:false,night:false,travel:Array(16).fill(0),lockers:Array(16).fill(false),offset:0,open:0,elapsed:0,moving:false,returning:false}
 function near(){
  if(p.y)return false
  if(p.z<=1.2&&!s.offset&&!s.moving){
   const hub=p.x>316?431:HUB
   if(hub!==s.hub){s.hub=hub;s.open=0}
  }
  return Math.abs(p.x-s.hub)<(p.z>1.2?27:4)
 }
 const aboard=()=>near()&&Math.abs(p.x-s.hub)<=1.42&&Math.abs(p.z-s.offset-4.5)<=1.26
 const active=()=>near()&&p.z>1.2
 const entry=()=>s.offset?96.5:2.5
 function ride(){
  if(!aboard()||s.moving||s.medical04&&s.hub===HUB)return
  s.moving=true;s.elapsed=0
 }
 function step(dt,dx,dz,aligned=true,angle=0){
  s.clinic?.person(s.offset===TRAVEL&&s.hub===HUB?HUB-p.x-s.shift:0,p.z-100,dt)
  if(s.offset===TRAVEL&&s.returning)carrier(s,angle)
  const access=s.stock11?.through()||s.hub===431&&s.offset===TRAVEL&&Math.abs(p.x-s.hub+s.shift)<2.65&&Math.abs(p.z-103)<2.5
  if(s.stock11?.active())s.gate=s.stock11.gate()
  else s.gate+=Math.sign(Number(access)-s.gate)*Math.min(Math.abs(Number(access)-s.gate),dt*1.85)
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
   const local=wrap(x-s.hub+s.shift),a=Math.abs(local)
   if(s.hub===431&&s.offset===TRAVEL&&s.stock11){
    // Fixed pressure jamb is present even when the emergency plates are folded.
    if(z>97.1&&z<99.44&&local> -2.36&&local<-.91)return false
    if(s.stock11.block(431+local,z))return false
   }
   if(s.hub===HUB&&s.offset===TRAVEL&&s.front04?.blocks(s.hub+local,z)){
    const at=s.front04.s.point
    if(Math.hypot(s.hub+local-at.x,z-at.z)<=Math.hypot(p.x+s.shift-at.x,p.z-at.z))return false
   }
   if(s.hub===HUB&&s.medical04){
    if(!s.offset&&z>1.2&&z>p.z)return false
    if(s.offset&&z<97.15&&z<p.z)return false
   }
   if(z<=1.2)return z>=-1.2
   if(s.offset&&s.hub===HUB&&local<=-40&&local>=-60)return clearWard(-local,z-100,s.clinic?.state)
   if(s.offset&&(z>=97.15||Math.abs(local)>8&&z>91))return clearLoop(local,z-100,s.hub===431,s.gate)??clearDeck(local,z-100)
   if(Math.abs(z-4.5-s.offset)<=1.26)return a<=1.42
   return aligned&&Math.abs(z-entry())<=1.31&&a<=s.open*.9-.34
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
  for(let k=0;k<n;k++){
   if(valid(p.x+dx/n,p.z)){
    if(s.offset===TRAVEL&&p.z>91){
     const local=wrap(p.x-s.hub+s.shift+dx/n)
     const clipped=Math.max(-26,Math.min(26,local))
     p.x=s.hub+clipped;s.shift=local-clipped
    }else p.x+=dx/n
   }
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
  }
 }
 return {s,step,ride,near,active,aboard}
}
