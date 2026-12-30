import assert from 'node:assert/strict'
import {bays,frame,layers,compound,flexure,paneProof,bridgeManifest,design} from './flagSpec.js'
import {slide,sheets} from './parts/bridge/panes.js'
import * as reference from '../reviews/panorama-210/protection.js'
const rows=bridgeManifest(),proof=flexure(frame)
assert.ok(proof.stressMPa<200&&proof.deflectionMM<20)
assert.ok(Math.abs(layers[0].z-layers[1].z-compound.t-compound.gap)<1e-6)
for(const b of bays){
 assert.ok(paneProof(b).pass)
 assert.deepEqual(sheets(b),reference.sheets(b))
 for(const s of sheets(b))for(let j=0;j<=180;j++){
  const p=slide(b,...s,j/180)
  assert.deepEqual(p,reference.slide(b,...s,j/180))
  assert.ok(p.z+p.d/2<layers[1].z-compound.t/2)
  assert.ok(p.y+p.h/2<frame.top-frame.h/2&&p.y-p.h/2>frame.low+frame.h/2)
 }
}
assert.equal(paneProof(bays[1],101,{...compound,t:.034}).pass,false)
assert.equal(rows.length,14)
assert.ok(design.air>design.volume*2.5)
console.log('D++',proof,bays.map(b=>paneProof(b)),rows.reduce((t,r)=>t+r.t,0))
