import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {sortie,DOCK} from './sortie.js'
import {keelFrame} from './feeder.js'
import {drop} from './cargoDeck.js'
import {proposals} from './keelPlan.js'
const p={x:DOCK,y:0,z:0},b=sortie(p)
const move=(x,z)=>{b.walk(x,z,true);assert.ok(b.near())}
move(0,18);move(-11.5,0)
assert.ok(b.inWing())
move(0,3);assert.ok(b.wing.depth>0&&b.wing.depth<drop)
move(4,0);assert.ok(p.x<DOCK-10.4)
move(0,6);assert.equal(b.wing.depth,drop)
move(DOCK-8.3-p.x,0);move(0,-17)
assert.ok(b.wing.down&&p.z<11)
move(7,0);assert.ok(p.x<=DOCK-7.5)
move(0,16.5);move(-5,0);move(0,18-p.z)
assert.equal(b.wing.depth,0);assert.ok(!b.wing.down)
move(DOCK-p.x,0);move(0,-18);assert.ok(!b.active())
const rail=new Vector3(3.98,0,-5.84).applyMatrix4(keelFrame)
assert.ok(rail.z<13.8)
const port=new Vector3(5.35,.8,-4.46).applyMatrix4(keelFrame)
assert.ok(port.distanceTo(new Vector3(314.62,-4.81,15))<1e-6)
for(const [x,y,z,w,h,d] of proposals[0][4].slice(0,3)){
 assert.ok(x-w/2>227+6&&x+w/2<405-6)
 assert.ok(z+d/2< -14.5&&Math.abs(y)+h/2<12)
}
