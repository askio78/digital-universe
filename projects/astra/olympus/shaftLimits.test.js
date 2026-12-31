import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {medicalParty} from './medicalScenes.js'
import {clearance07,spec07,profile,endGrip} from './shaftLimits.js'
import {rescueRig} from './rescueRig.js'
import {N} from './escape.js'
const close=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,[a,b].join(' / '))
const stub=()=>new Proxy({},{get:(a,key)=>a[key]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
test('07 · actual four palms, handle axes, folding envelope and two moving leaves',()=>{
 const g=new T.Group(),m=medicalParty(g)
 for(let k=0;k<120;k++){
  m.pose(k*Math.PI/60,0,true)
  for(const [i,h] of m.team.entries()){
   assert(endGrip(h))
   for(const joint of h.joints){
    const p=joint.elbow.children.at(-1).getWorldPosition(new T.Vector3())
    close(p.x,(i?-1:1)*spec07.handle);close(p.y,spec07.height);close(Math.abs(p.z),spec07.span)
   }
  }
 }
 for(let k=0;k<120;k++){
  m.pose(k*Math.PI/60,1,true)
  for(const [i,h] of m.team.entries()){
   assert(endGrip(h,true))
   for(const joint of h.joints){
    const p=joint.elbow.children.at(-1).getWorldPosition(new T.Vector3())
    close(Math.abs(p.x),spec07.span);close(p.y,spec07.height);close(p.z,(i?-1:1)*spec07.sideBar)
   }
  }
 }
 const b=new T.Box3().setFromObject(m.cart,true)
 close(b.max.x-b.min.x,2);close(b.max.z-b.min.z,.65)
 const scene=new T.Group(),state={doors:[0,0]},draw=rescueRig(scene,{local:()=>false,state},{})
 const leaves=scene.children[0].children.filter(o=>o.isMesh&&o.position.x===N&&o.scale.x===1.36)
 assert.equal(leaves.length,2)
 for(let i=0;i<=100;i++){
  state.doors=[i/100,0];draw()
  const q=new T.Box3().setFromObject(leaves[0],true)
  close(q.max.z-q.min.z,.12);close(q.min.y,-1.701+i*.0318)
 }
})
test('07 · worst-case budgets and fail-closed inputs',()=>{
 const r=clearance07(.05)
 assert(r.ok);close(r.width,.245);close(r.stop,.18975);close(r.reserve,.07025)
 assert(clearance07(.058).swing>0&&!clearance07(.058).ok)
 for(const n of [.051,-.06,Infinity,NaN])assert(!clearance07(n).ok)
 for(const x of [{delay:.5},{decel:.6},{decel:0},{speed:1},{leafError:-.01},{speed:NaN}])
  assert(!clearance07(0,profile,{...spec07,...x}).ok)
})
