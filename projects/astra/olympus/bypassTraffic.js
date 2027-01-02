import {links,gates,seams} from './crewWay.js'
import {hatches} from './maintenance.js'
import {van,distance} from './bypassLimits.js'

const axis=p=>p&&p.plane==='axis'
const near=(p,x,z,r)=>axis(p)&&Math.abs(p.x-x)<1.56&&Math.abs(p.z-z)<r
const inDoor=(p,x,r)=>gates.some(z=>near(p,x,z,r))
const footClear=(p,base)=>p.x>521&&p.z>=5.8?Math.max(base,1.25):base
const gallery=p=>axis(p)&&p.x>=238&&p.x<=394&&p.z<=-16.5&&p.z>=-20.5
const signed=(p,q,z)=>(p.z-z)*(q.z-z)<=0

// The traffic stop is independent of the pressure compartment. It can
// coexist with a real AX isolation without synthesizing a second gas ledger.
export function traffic05({dc,way,crew,position,travellers,park,active,frozen}){
 let locked=false
 const outer=()=>dc.zone('G01')
 const inside=p=>axis(p)&&p.z>=-20.5&&outer().contains(p)
 const others=()=>[position?.(),...crew.list.filter(a=>!a.route05).map(a=>crew.location(a))].filter(axis)
 const all=()=>[...travellers(),...others()]
 const on=()=>active()||locked||!!dc.refuge?.active()
 function change(value){
  if(value===locked)return true
  if(value&&dc.refuge?.closure())return false
  if(!value&&(!dc.s.powered||dc.s.id==='G01'))return false
  // A secondary lock never closes against someone already in the passage.
  if(value&&all().some(p=>inside(p)||near(p,...hatches[0],1.1)||links.some(x=>inDoor(p,x,1.6))))return false
  if(value&&(dc.escape?.state.trip||dc.escape?.traffic?.s.active))return false
  locked=value;dc.s.revision++
  return true
 }
 function block(id){
  if(active()&&crew.list.some(a=>a.order05&&!a.route05&&dc.zone(id).contains(crew.location(a))))
   return '05 号集结中 · 先清出隔离段'
  if(id==='G01'&&active()&&travellers().some(p=>inside(p)||links.some(x=>inDoor(p,x,1.6))))
   return '05 号在途 · 先清出外廊及门槛'
  if((id==='AX'||id==='PM')&&active()){
   const zone=dc.zone(id)
   if(travellers().some(p=>zone.contains(p)||zone.gates.some(g=>Math.hypot(g.x-p.x,g.z-p.z)<2)))
    return '05 号在途 · 先清出隔离段'
  }
  return ''
 }
 function allowed(a,b){
  if(!locked)return true
  if(a.plane==='hades'&&b.plane==='axis'||b.plane==='hades'&&a.plane==='axis')return false
  return !inside(b)||inside(a)
 }
 function clip(p,dx,dz){
  if(!axis(p))return {dx,dz}
  const q={...p,x:p.x+dx,z:p.z+dz}
  const cart=park?.()
  if(cart&&distance(q,cart)<1.56&&distance(q,cart)<distance(p,cart))return {dx:0,dz:0}
  if(!on())return {dx,dz}
  if(locked&&!inside(p)&&(inside(q)||links.some(x=>Math.abs(x-q.x)<1.8&&p.z>gates[0]&&q.z<gates[0]+.56&&dz<0)))return {dx:0,dz:0}
  for(const a of [...travellers(),...crew.list.filter(a=>a.route08).map(a=>a.route08).filter(axis)]){
   const clearance=a.van?1.56:footClear(a,1.02)
   if(distance(q,a)<clearance&&distance(q,a)<distance(p,a))return {dx:0,dz:0}
  }
  return {dx,dz}
 }
 function doors(who,dt){
  if(!on())return false
  if(frozen())return true
  const people=all()
  const ask=(p,x,z)=>near(p,x,z,p.van?3.48:3)
  const move=(x,on)=>x+Math.max(-1.5*dt,Math.min(1.5*dt,Number(on)-x))
  links.forEach((x,j)=>{
   const a=j*2,b=a+1
   const need=gates.map(z=>!locked&&people.some(p=>ask(p,x,z)))
   const existing=way.open[a]>0?0:way.open[b]>0?1:-1
   const choose=existing>=0?existing:need[0]?0:1
   for(const k of [0,1])way.open[a+k]=move(way.open[a+k],k===choose&&need[k]&&way.open[a+1-k]===0)
  })
  seams.forEach((x,i)=>way.bulk[i]=move(way.bulk[i],!locked&&people.some(p=>gallery(p)&&Math.abs(p.x-x)<4)))
  return true
 }
 function clear(p,q,vehicle=false){
  if(locked&&(!allowed(p,q)||inside(p)))return false
  const r=vehicle?van.nose+.56:.94
  for(const [i,[x,z]] of hatches.entries()){
   if(near(q,x,z,.97)&&way.doors[i]<.999999)return false
  }
  for(const [i,x] of links.entries())for(const [j,z] of gates.entries()){
   if((near(q,x,z,r)||Math.abs(p.x-x)<1.56&&signed(p,q,z))&&
      (way.open[i*2+j]<.999999||way.open[i*2+1-j]!==0))return false
  }
  return !gallery(q)||seams.every((x,j)=>Math.abs(q.x-x)>r||way.bulk[j]>=.999999)
 }
 function crewStep(a,p,to,dt){
  if(!axis(p)||!axis(to)||!on())return dt
  if(frozen()&&a.order05&&!a.retreat)return 0
  const scale=Math.min(1,dt*1.3/(distance(p,to)||.001))
  const q={...p,x:p.x+(to.x-p.x)*scale,z:p.z+(to.z-p.z)*scale}
  if(!clear(p,q))return 0
  if(!a.order08&&crew.list.some(b=>b.route08&&axis(b.route08)&&distance(b.route08,q)<1.1&&distance(b.route08,q)<distance(b.route08,p)))return 0
  if(!a.order05&&travellers().some(t=>distance(t,q)<(t.van?2.12:footClear(t,1.18))&&distance(t,q)<distance(t,p)))return 0
  return dt
 }
 function obstacle(p,q,car){
  return others().some(a=>distance(a,q)<(car?2.1:footClear(q,1.06))&&distance(a,q)<distance(a,p)-1e-9)
 }
 function hatch(i,p){
  const [x,z]=hatches[i]
  if(frozen())return way.doors[i]
  return !locked&&[...all(),p].some(a=>a&&Math.abs(a.x-x)<2.5&&Math.abs(a.z-z)<3.3)
 }
 const api={hatch,allowed,block,clip,crewStep,doors,change,clear,obstacle,on,
  get locked(){return locked},get people(){return others()},inside}
 dc.bypass=way.bypass=api
 return api
}
