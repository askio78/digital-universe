import assert from 'node:assert/strict'
import * as T from 'three'
import {radial} from './radial.js'
import {rooms} from './habitat.js'
import {HUB,transfer} from './transfer.js'
import {locker,advanceDoors} from './locker.js'
const scene=new T.Group(),sync=radial(scene,()=>scene.add(new T.Group()))
const state=transfer({}).s
function tick(dt){
 advanceDoors(state,dt)
 sync(state)
 scene.updateMatrixWorld(true)
}
function depth(room,y){
 const {x,side}=room
 const origin=new T.Vector3(HUB+x+locker.x,y,100+side*(locker.front-1))
 const ray=new T.Raycaster(origin,new T.Vector3(0,0,side))
 return ray.intersectObject(scene)[0].distance-1
}
tick(0)
for(const room of rooms){
 const i=room.id-1
 assert.ok(depth(room,.29)<0)
 state.lockers[i]=true
 tick(.5)
 assert.ok(depth(room,.29)<0&&depth(room,-.8)>.85)
 state.lockers[i]=false
 tick(.6)
 assert.ok(depth(room,-.8)<0)
 state.lockers[i]=true
 tick(1.1)
 for(const y of [.29,-.8])assert.ok(depth(room,y)>.85&&depth(room,y)<.95)
 for(const y of [-.3,-1.45])assert.ok(depth(room,y)>.2&&depth(room,y)<.3)
 for(const other of rooms)if(other!==room)assert.ok(depth(other,.29)<0)
 state.lockers[i]=false
 tick(1.1)
 assert.ok(depth(room,.29)<0)
}
console.log('8 shutters: geometry, shelf depth, reversal, isolation and closure OK')
