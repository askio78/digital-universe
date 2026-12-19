import assert from 'node:assert/strict'
import {sortie,DOCK} from './sortie.js'
import {drop} from './cargoDeck.js'
const p={x:DOCK,y:0,z:0},boat=sortie(p),{car}=boat
const ride=()=>{
 const x=p.x,z=p.z,lower=car.lower
 assert.ok(car.start(x-DOCK,z))
 for(let i=0;i<39;i++){
  car.step(.1)
  if(car.depth>0&&car.depth<drop)assert.equal(car.gate,0)
  boat.walk(-1,1,true)
  assert.equal(p.x,x);assert.equal(p.z,z)
  assert.ok(!car.start(x-DOCK,z))
 }
 car.step(.2)
 assert.equal(car.lower,!lower)
 assert.equal(car.depth,lower?0:drop)
 assert.equal(car.gate,1)
}
boat.walk(0,32.5,true)
assert.ok(!car.start(0,32.5))
boat.walk(11.5,0,true)
assert.ok(boat.active())
ride()
boat.walk(-6,0,true)
boat.walk(0,5.5,true)
boat.walk(9,0,true)
assert.ok(p.x>DOCK+14)
boat.walk(0,-4,true);boat.walk(8,0,true)
assert.ok(p.x<=DOCK+15.15)
boat.walk(-.6,0,true);boat.walk(0,4,true);boat.walk(-9,0,true)
boat.walk(0,4,true);boat.walk(-5,0,true)
assert.ok(p.x>=DOCK+3.66&&p.x<DOCK+4&&p.z>41)
assert.ok(!boat.doorway());assert.equal(boat.row(),-1)
boat.walk(0,-30,true)
assert.ok(p.z>=14.88&&p.z<15)
boat.walk(0,32.5-p.z,true);boat.walk(8,0,true)
ride()
boat.walk(DOCK-p.x,0,true);boat.walk(0,-32.5,true)
assert.ok(!boat.active())
