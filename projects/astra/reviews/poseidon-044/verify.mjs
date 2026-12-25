import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join as path} from 'node:path'
import {pilot,join,takeoff,points,rail,length,volumes,stroke,tube,trunk,service,swept,walks,states,routePoints,pilotValve,pilotEnd} from './plan.js'
import {seal,end,limit} from '../../olympus/crossLine.js'
import {layout} from '../../olympus/shipPlan.js'
import {sweeps} from '../../olympus/hades.js'
import {media,pipeNetwork} from '../../olympus/poseidon.js'
import {floor} from '../../olympus/hadesSpec.js'
assert.deepEqual([limit,seal,end],[4,40,64])
assert.deepEqual(pilot.at(-1),pilotEnd)
assert.deepEqual(pilotValve,volumes.drain.slice(0,3))
assert.deepEqual(takeoff,[join,[322.5,-10.3,-23.6],[322.5,-10.3,-42]])
assert.equal(media.length,7)
for(const [k,key] of [[2,'grey'],[1,'clean']]){
 const end=volumes[key].slice(0,3)
 assert.ok(pipeNetwork().some(l=>l.k===k&&[l.pts[0],l.pts.at(-1)].some(p=>end.every((v,i)=>p[i]===v))))
 assert.equal(media[k][0],k===2?'废水':'再生水')
}
assert.deepEqual(pipeNetwork().find(q=>q.mode==='pilot').pts,pilot)
const lengths=Object.fromEntries(Object.entries({pilot,takeoff,points,rail}).map(([k,v])=>[k,+length(v).toFixed(3)]))
assert.deepEqual(lengths,{pilot:67.19,takeoff:21.8,points:72.892,rail:51.41})
for(const [k,w] of Object.entries(walks)){
 assert.ok(w.ids.length>=2&&w.pts.every(p=>p.every(Number.isFinite)))
 assert(w.kinds.every(kind=>['walk','ring','hades'].includes(kind)))
 const back=routePoints(w.ids.at(-1),w.ids[0],k==='primary'?['HX-B-base']:k==='alternate'?['HX-A-base']:[])
 assert.equal(back.cost,w.cost)
}
assert.deepEqual(walks.inspect.ids,walks.return.ids.slice().reverse())
assert.ok(walks.inspect.ids.includes('LC-01')&&walks.inspect.ids.includes('turn'))
assert.ok(walks.primary.ids.includes('HX-A-base')&&walks.alternate.ids.includes('HX-B-base'))
assert.equal(routePoints('hadShift','shopWater',['HX-A-base','HX-B-base']),null)
for(const [,,,t] of states)assert(t.length===5&&t.every(n=>n>=0)&&t.reduce((v,n)=>v+n,0)===4)
assert.deepEqual(states[1][3],states[2][3]);assert.deepEqual(states[2][3],states[3][3])
const u=states[5][3],v=states[6][3]
assert.equal(u[2],v[4]);assert.equal(u[3],v[3]);assert.equal(v[2],0)
const reserved=layout().filter(o=>['G01 双闸','DC-X1 预留','DC-X2 预留','PM-X1 预留','PM-X2 预留','W06 维修回运','B1 回运线','HAD-01 清洁侧','X02 密封侧取'].includes(o.id))
const clear=[floor.hand,floor.refuge,floor.pull,floor.equipment,floor.aisle,...floor.gates,...floor.wait,...floor.jobs,...floor.turn]
for(const [x,z,w,d] of clear)assert.ok(Math.abs(x-322.5)>(w+trunk)/2||Math.abs(z+42)>(d+trunk)/2)
const trial={pilot,takeoff,tube,trunk,service,volumes,stroke,sweeps,reserved,
 extract:Object.fromEntries(Object.keys(stroke).map(k=>[k,swept(k)])),
 costs:Object.fromEntries(Object.entries(walks).map(([k,w])=>[k,w.cost])),lengths}
if(process.argv[2])writeFileSync(path(process.argv[2],'drawing.json'),JSON.stringify(trial))
console.log('Checked lengths, 7 return routes, 7 illustrative balance sheets and X02 floor reservations.')
