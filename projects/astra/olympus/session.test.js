import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createSession} from './runtime/session.js'
import {stamp,version} from './release.js'

// Each ship starts with fresh transient input. Releasing input must not abandon a route,
// move the crew member, reset the camera, or switch desks.
const first=createSession(),second=createSession()
for(const key of ['keys','controls','cameraState','screenState','travelState'])
 assert.notEqual(first[key],second[key])
assert.equal(first.travelState.inside,false)
assert.equal(first.travelState.loadingEntry,true)
assert.equal(first.screenState.mode,'all')
assert.equal(first.cameraState.tailZoom,1)
Object.assign(first.controls,{held:1,slide:-1,vertical:1,drag:{x:23}})
first.keys.add('KeyW')
Object.assign(first.travelState,{inside:true,deck:{},circuit:{stop:2}})
first.cameraState.yaw=.82
first.screenState.mode='pressure'
const state=({travelState,cameraState,screenState})=>({travelState,cameraState,screenState})
const before=structuredClone(state(first))
const route=first.travelState.circuit
second.keys.add('KeyD')
first.release()
first.release()
assert.equal(first.keys.size,0)
assert.deepEqual(first.controls,{held:0,slide:0,vertical:0,drag:null,touchStart:undefined})
assert.deepEqual(state(first),before)
assert.equal(first.travelState.circuit,route)
assert.deepEqual([...second.keys],['KeyD'])
assert.equal(second.travelState.inside,false)
assert.equal(second.screenState.mode,'all')

// The probe and deployed page share the same version source.
const template=readFileSync(new URL('./index.html',import.meta.url),'utf8')
const result=stamp(template)
assert(result.includes('<title>奥林匹斯号 V'+version+' · 舰体总装</title>'))
assert(!result.includes('__OLYMPUS_VERSION__'))
assert.equal(result.split('/*JS*/').length,2)
assert.throws(()=>stamp(result),/模板标记/)
console.log('PASS isolated sessions, input release and version stamping')
