import assert from 'node:assert/strict'
import {commissioned,mainBay,traffic,levels,hoists,railPose,bayAt,cells,positionOf,foldedWidth,opening} from './hangars.js'
import {crewAccess,activeSides,doorSpace} from './hangarCrew.js'
import {sortie} from './sortie.js'
import {position} from './thrust.js'
assert.equal(new Set(cells.map(b=>b.id)).size,16)
assert((opening-foldedWidth)/2>1.55)
assert(cells.every(q=>bayAt(q.id)===q))
for(const b of cells){
 for(let i=0;i<=300;i++){
  const f=railPose(b,i/300),[x,y,z]=position(f)
  if(i===0)assert(Math.hypot(...positionOf(b).map((t,k)=>t-position(f)[k]))<1e-8)
  if(Math.abs(z)<93){
   assert.equal(f.fold,1);assert.equal(f.guided,true)
   assert(Math.abs(y-b.y)<1e-7);assert.equal(x,b.x)
  }
  if(!f.guided)assert(Math.abs(z)>=99.99)
 }
}
for(const d of activeSides)for(const level of levels)for(const i of [0,1]){
 const p={x:hoists[i],y:0,z:0}
 const boat=sortie(p),access=crewAccess(p,boat)
 const z=target=>access.step(0,target*d-p.z)
 const x=target=>access.step(target-p.x,0)
 const tick=n=>{for(let j=0;j<n;j++)access.tick(.05)}
 z(2.1);assert(!access.ride(level))
 z(4.4);assert(access.ride(level))
 tick(20);assert(!access.ride(0))
 z(30);assert(Math.abs(p.z*d-4.4)<.001)
 tick(200);assert.equal(p.y,level)
 z(43.5);assert(Math.abs(p.z*d-43.5)<.01)
 x(282);z(52);assert(Math.abs(p.z)<45.5)
 z(43.5);x(hoists[1-i]);z(4.4)
 assert(doorSpace(access.station(),p.z)>6.45)
 tick(220);z(4.4);assert(access.ride(0))
 tick(220);z(0);assert(!access.inside()&&p.y===0)
}
for(const home of commissioned){
 const p={...home,z:60.1*home.d}
 const desk=traffic(home),boat=sortie(p,()=>0,desk),f=boat.s
 const step=(n=1)=>{
  for(let i=0;i<n;i++){
   boat.step(.05)
   if(f.guided)assert.deepEqual([...f.output,f.reverse,f.side,f.lift],[0,0,0,0,0])
   if(!f.locked)assert(!f.open&&!f.hatch&&!f.link&&!f.storage)
  }
 }
 assert(!desk.isolate(home))
 boat.action();boat.control('supply');step(38);boat.control('drive');step(113)
 boat.action();assert(!desk.s.parked)
 assert(!desk.request(mainBay,f.phase))
 step(243);assert(boat.flying());boat.action()
 step(450);assert(f.locked&&desk.s.parked&&f.phase==='就座')
 assert.equal(desk.s.home,home)
 assert.equal(p.z,home.d*60.1)
}
console.log('B / apertures, folding, protected personnel lifts, evacuation, ignition and recovery OK')
