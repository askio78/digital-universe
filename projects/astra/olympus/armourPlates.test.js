import assert from 'node:assert/strict'
import * as T from 'three'
import {activePlates,arc,center,point,rect,strip,flat} from './armourPlates.js'
const ship=new T.Group(),flap=new T.Group()
ship.add(flap)
const p=rect(flap,'F','F-test','tile','port',2,1,103,0,31,48,25,2)
assert.equal(p.area,1200)
assert.deepEqual(point(p,48,25).toArray(),[127,12.5,32])
assert.equal(point(p,48.01,25),null)
flap.position.set(10,0,0)
assert.deepEqual(flap.localToWorld(point(p,...center(p))).toArray(),[113,0,32])
const shape=[[0,0,0],[3,0,0],[0,1,0]].map(a=>new T.Vector3(...a))
const trim=flat(ship,'F','trim','cut','F',[shape],new T.Vector3(1,0,0),new T.Vector3(0,1,0))
assert(!point(trim,2,.8)&&point(trim,...center(trim)))
const stripRows=[[0,1,0],[0,.8,.6],[0,0,1]].map(a=>[new T.Vector3(...a),new T.Vector3(...a).setX(1)])
const curved=strip(ship,'RA','RA-01','curve','RA',stripRows)
assert(Math.abs(curved.h-Math.sqrt(.4)-Math.sqrt(.8))<1e-8)
assert(point(curved,.25,Math.sqrt(.4)).distanceTo(new T.Vector3(.25,.8,.6))<1e-8)
const curve=Array.from({length:6},(_,i)=>r=>[i,r])
for(const rise of [20,24,28])arc(ship,rise,curve,286,2,0,5,1,2.46)
for(const rise of [20,24,28]){
 const installed=activePlates([ship],rise)
 assert.equal(installed.length,4)
 assert.equal(installed.find(p=>p.code==='C').id,'C'+rise+'-FO-01')
}
assert.throws(()=>activePlates([ship,flap],24),/duplicate/)
console.log('PASS metre coordinates, bevel, curved surface, flap, assembly selection, ID conflicts')
