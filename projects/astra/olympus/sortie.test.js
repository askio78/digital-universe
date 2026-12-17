import assert from 'node:assert/strict'
import {sortie,DOCK,BERTH} from './sortie.js'
const p={x:DOCK,y:0,z:-1.1},b=sortie(p),s=b.s
function tick(n,...axes){
 for(let i=0;i<n;i++){
  b.step(.1,...axes)
  assert(!(s.hatch&&s.gate))
  if(!s.locked){assert.equal(s.gate,1);assert.equal(s.hatch,0)}
  if(s.r<145){assert.equal(s.x,DOCK);assert.equal(Math.abs(s.a),0)}
 }
}
b.action();assert(!b.pilot())
b.walk(0,60);assert(p.z<=47.9&&p.z>47)
for(const mode of ['manual','lap','abort']){
 b.action();b.action(true);assert.equal(s.phase,'就座')
 b.action();tick(25);b.leave();assert(b.pilot())
 tick(75);assert(b.flying())
 if(mode==='manual'){
  tick(240,-1,-1,1);assert.equal(s.r,145);assert.equal(s.x,745)
  tick(101,1,0,-1);assert.equal(s.r,480)
 }else{
  b.orbit()
  if(mode==='lap'){tick(385);assert.equal(s.lap,1)}
  else{tick(130);tick(2,0,1);assert.equal(s.phase,'自由飞行');b.orbit()}
 }
 b.action();b.leave();assert.equal(s.phase,'返航')
 while(s.phase==='返航'&&s.time<22)tick(1)
 assert.equal(s.phase,'进坞')
 tick(76);b.leave();assert.equal(s.phase,'锁定复压')
 tick(35);assert.equal(s.phase,'就座');assert.equal(s.r,BERTH)
 b.leave();assert(!b.pilot())
}
b.walk(0,-56);assert(!b.active());assert(p.z>=-1.2)
console.log('D01 boarding, hot inhibit, flight limits, takeover, return and door sequencing OK')
