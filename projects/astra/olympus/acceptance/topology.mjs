// B06 (10) adds two level changes on the same L03 shaft. Check both
// lengths and the exact v0.51.4 contract after reversing just those edges.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {passages} from '../passages.js'
import {pathsTo,itinerary} from '../pathfinder.js'
import {fittings} from '../portTransit.js'
import {commissioned} from '../hangars.js'
import {riseOptions} from '../harbour.js'

function measure(original){
 const signature=createHash('sha256')
 const record=list=>signature.update(JSON.stringify(list)+'\n')
 let profiles=0,roundTrips=0,pairs=0
 for(const rise of riseOptions)for(const bay of commissioned){
  const graph=passages(fittings(rise),bay,true,true,true)
  // Limit the reverse transform to the two L03 edges, both directions.
  const hall=graph.nodes.get('pc-hall')
  for(const [name,from,to]of [['axis',28.986227137986702,30.455056390711782],['service',12.336227137986706,13.805056390711783]]){
   const n=graph.nodes.get('pc-'+name)
   for(const [a,b]of [[n,hall],[hall,n]]){
    const edges=a.edges.filter(e=>e.to===b)
    assert.equal(edges.length,1)
    const [edge]=edges
    assert.equal(edge.kind,'port')
    assert.equal(edge.cost,to)
    if(original)edge.cost=from
   }
  }
  const hub=graph.nodes.get('brHolo'),back=pathsTo(graph,hub.id)
  const ids=graph.places.map(n=>n.id)
  assert.equal(new Set(ids).size,138)
  assert(ids.includes('KB1')&&ids.includes('KB2'))
  assert.equal(back.costs.size,graph.nodes.size)
  record([rise,bay.id,ids])
  for(const n of graph.nodes.values()){
   record([n.id,n.x,n.z,n.plane,n.edges.map(e=>[e.to.id,e.kind,e.cost])])
  }
  for(const target of graph.places){
   const tree=pathsTo(graph,target.id)
   assert.equal(tree.costs.size,graph.nodes.size)
   for(const start of graph.places){
    const cost=tree.costs.get(start)
    assert(Number.isFinite(cost))
    pairs++
   }
   // All next hops in the tree encode the actual itinerary for every source.
   record([target.id,[...tree.via].map(([a,e])=>[a.id,e.to.id,e.kind,tree.costs.get(a)])])
   for(const [start,end,t] of [[hub,target,tree],[target,hub,back]]){
    const steps=itinerary(t,start)
    assert.equal(steps.at(-1)?.to??start,end)
    assert(Math.abs(steps.reduce((s,e)=>s+e.cost,0)-t.costs.get(start))<1e-6)
   }
   roundTrips++
  }
  profiles++
 }
 assert.deepEqual([profiles,roundTrips,pairs],[48,6624,914112])
 return {profiles,roundTrips,pairs,digest:signature.digest('hex')}
}
const current=measure(false),prior=measure(true)
console.log(JSON.stringify({...current,prior:prior.digest}))
assert.equal(current.digest,'e636201f92af49bc5aca59344781a32ae446c02d9121ba1c803b36b6c206471d','route contract changed since v0.53.0')
assert.equal(prior.digest,'adb215ba1b662e750963bd2585badece34c80382737ed32310f7e456e4caacc9','route contract changed since v0.51.4')
