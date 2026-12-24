import assert from 'node:assert/strict'
import {liftState} from './lift.js'
import {airlock} from './eva.js'
import {transfer} from './transfer.js'
import {crewAccess} from './hangarCrew.js'
import {walkway} from './crewWay.js'
import {observation} from './lookout.js'
import {sortie} from './sortie.js'
import {propulsion} from './propulsion.js'
import {inspectionRun} from './maintenance.js'
import {portTransit} from './portTransit.js'
import {shipWatch,shipTime,serviceReport} from './shipWatch.js'
const lift=liftState(),p=lift.s,lock=airlock(p),tram=transfer(p),rail=tram.s
const boat=sortie(p),climb=crewAccess(p,boat),portOps=portTransit(p),repair=inspectionRun()
const rings=[{rotation:{x:0}},{rotation:{x:0}}],drive=[true,true],motor=propulsion()
let elapsed=0
const watch=shipWatch({lift,tram,rail,boat,lock,climb,drive,rings,portOps,repair,motor,
 way:walkway(),lookout:observation(),waterRoute:{tick:dt=>{elapsed+=dt}}})
function wait(n){for(let i=0;i<n*60;i++)watch.advance(1/60)}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7)
for(const dt of [0,-1,NaN,Infinity])watch.advance(dt)
assert.equal(watch.seconds,0)
assert.equal(shipTime(3600+75.5),'01:01:15')
assert.ok(boat.desk.service(1,0))
const shop=boat.desk.shop(1)
repair.start()
lift.door()
rail.scanBay=2
wait(6)
near(shop.progress,.5)
assert.ok(serviceReport(shop).includes('吊架'))
assert.equal(rail.scanBay,0)
assert.equal(p.open,1)
near(rings[0].rotation.x,.96)
near(rings[1].rotation.x,-.96)
shop.paused=true
drive[1]=false
wait(10)
near(shop.progress,.5)
near(rings[1].rotation.x,-.96)
assert.ok(watch.warehouse.scans>0)
assert.deepEqual(watch.warehouse.reports[0],{id:2,done:true})
rail.scanBay=7
shop.paused=false
wait(16)
assert.equal(repair.active,false)
assert.equal(repair.pose.count,3)
assert.equal(shop.cycles,1)
assert.ok(watch.warehouse.reports[1].done)
assert.equal(rail.patrols.length,2)
assert.ok(rail.patrols.every(q=>!q.manual))
near(watch.seconds,32)
near(elapsed,watch.seconds)
assert.ok(!lock.exposed())
assert.deepEqual([p.x,p.y,p.z],[100,0,-.88])
console.log('Ship watch · independent patrols, motion, pause, elapsed time and work orders OK')
