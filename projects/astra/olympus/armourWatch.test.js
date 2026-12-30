import {moduleWarnings,pulse} from './holoModules.js'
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

const hull=new T.Group(),warn=moduleWarnings(hull),group=hull.getObjectByName('整板告警')
assert.equal(pulse(.625),0);assert.equal(pulse(1.25),1);assert.equal(pulse(.625,true),1)
const active={time:0,alerts:[{plate:'O2-01'}]}
warn(active,[],flight.live,true)
const board=group.children[0]
assert(board.name==='O2-01'&&!board.material.map&&!board.material.depthTest)
assert.equal(board.geometry.attributes.position.count,flight.live.get('O2-01').faces.length*3)
ship.rotation.x=.75;active.time=.625;warn(active,[],flight.live,false)
assert.equal(board,group.children[0])
assert(board.matrix.equals(ship.matrixWorld)&&board.material.depthTest&&board.material.uniforms.shine.value===0)
let disposed=0
board.traverse(o=>o.geometry.addEventListener('dispose',()=>disposed++))
warn({time:1,alerts:[]},[],flight.live,false)
assert.equal(group.children.length,0);assert.equal(disposed,2)
console.log('Full fitted face, host motion, visibility, pulse and disposal OK')
