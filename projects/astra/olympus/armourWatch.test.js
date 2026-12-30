import assert from 'node:assert/strict'
import * as T from 'three'
import {rect} from './armourPlates.js'
import {armourWatch,plateAlerts} from './armourWatch.js'
const ship=new T.Group(),command={room:new T.Group()}
rect(ship,'O2','O2-01','apron','O2',1,1,1,0,1,2,.1,2)
const devices={watch:{seconds:6.25},repair:{pose:{count:0}},portOps:{s:{fit:{rise:24}}},forge:{snapshot:()=>({demo:true})}}
const {flight,display,update,passes}=armourWatch({devices,ship,command})
assert.equal(devices.armour,flight)
devices.repair.pose.count=1;update()
assert.equal(passes.get('O2-01'),6.25)
devices.repair.claimed=true;devices.repair.pose.count=3;update()
assert.equal(passes.size,1)
assert.deepEqual(plateAlerts(flight),[])
display.select(true)
display.source.impact('O2-01',1,1,4,.6)
assert.equal(display.active().length,1)
assert.deepEqual(plateAlerts(flight),[])
display.select()
const scan={plate:'O2-01',key:'read-1',kind:4,loss:100,uv:[[0,0],[1,0],[1,1],[0,1]]}
flight.ingest({schema:'Olympus.surface/1',scans:[scan]})
assert.deepEqual(plateAlerts(flight).map(a=>[a.id,a.at,a.level]),[['plate-O2-01',null,'critical']])
flight.retest('O2-01',1);display.rewind(1)
assert.equal(display.read('O2-01').breach,1)
assert.deepEqual(plateAlerts(flight),[])
display.rewind(0);assert.equal(display.active().length,0)
display.select(true);assert.equal(display.active().length,1)
console.log('PASS O2 evidence, drill isolation, live alerts and read-only history')
