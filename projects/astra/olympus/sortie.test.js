import assert from 'node:assert/strict'
import {sortie} from './sortie.js'
import {traffic,bayAt} from './hangars.js'
const dock=bayAt('HL-01'),p={x:dock.x,y:dock.y,z:43.5}
const b=sortie(p,()=>0,traffic(dock,[dock])),s=b.s,BERTH=s.r
function tick(n,...axes){
 for(let i=0;i<n;i++){
  b.step(.1,...axes)
  assert(!(s.hatch&&s.gate))
  if(!s.locked){assert.equal(s.retract,1);assert.equal(s.hatch,0)}
  if(s.r>BERTH){if(s.r<100)assert.equal(s.gate,1);assert.equal(s.release,1);assert.equal(s.power,'就绪')}
  if(s.retract)assert(!s.link&&!s.hatch&&!s.storage)
  if(s.r<145){assert.equal(s.x,dock.x);if(s.r<93)assert(Math.abs(s.r*Math.sin(s.a)-dock.y)<1e-7)}
 }
}
b.action();assert(!b.pilot())
b.walk(0,60);assert(p.z<=50.42&&p.z>50)
b.action();tick(5);assert(s.link>0&&!s.hatch)
b.walk(0,4);assert(p.z<=50.42)
tick(12);b.walk(0,1.5);b.action();assert(b.passage())
b.walk(0,54.75-p.z);b.action();assert(!b.pilot()&&b.row()===-1)
for(const [row,z] of [[2,56.25],[4,57.75],[0,60.1]]){
 b.walk(0,z-p.z)
 for(const side of [0,1]){
  b.action(false,side);assert.equal(s.seat,row+side)
  if(s.seat!==0){b.action();assert.equal(s.phase,'乘坐')}
  b.leave()
 }
}
s.stow=1;tick(10);assert.equal(s.storage,1)
for(const mode of ['manual','lap','abort']){
 b.action();b.action(true);assert.equal(s.phase,'就座')
 b.action();assert.equal(s.phase,'就座')
 b.control('supply');b.control('drive');assert.equal(s.power,'通电')
 tick(17);b.control('drive',true);assert.equal(s.power,'待命')
 b.control('drive');tick(22);assert.equal(s.power,'预热')
 b.control('supply');b.leave();assert.equal(s.seat,0)
 tick(32);assert.equal(s.power,'就绪')
 b.action(true);assert.equal(s.phase,'就座')
 b.action();tick(25);b.leave();assert(b.pilot())
 tick(95);assert(b.flying())
 b.control('drive');b.control('supply');assert.equal(s.power,'就绪')
 if(mode==='manual'){
  b.control('limit');assert.equal(s.limit,1)
  tick(1,1);assert.deepEqual(s.output,[1,1])
  tick(1,-1);assert.deepEqual(s.output,[0,0]);assert(s.reverse>0&&s.reverse<.1);assert(s.pulse.fire)
  tick(13,0,1);assert.equal(s.side,1);assert.equal(s.reverse,0);assert.deepEqual(s.output,[0,0])
  tick(13,0,-1);assert.equal(s.side,-1);assert.deepEqual(s.output,[0,0])
  tick(10);assert.deepEqual(s.output,[0,0])
  b.control('limit');tick(10,1);assert.deepEqual(s.output,[.25,.25])
  b.control('limit');assert.equal(s.limit,.6)
  const z=s.r,x=s.x
  tick(13,0,0,1);assert.equal(s.lift,.6);assert.deepEqual(s.output,[0,0])
  assert(Math.abs(s.r*Math.sin(s.a)-48*(.089+.39+.1))<1e-8)
  assert(Math.abs(s.r*Math.cos(s.a)-z)<1e-8)
  assert.equal(s.x,x);assert.equal(s.bank,0)
  tick(13,0,0,-1);assert(Math.abs(s.a)<1e-8)
  tick(240,0,1);assert.equal(s.x,745)
  tick(10,1);assert.equal(s.r,145)
  tick(101,-1);assert.equal(s.r,480);assert.equal(s.reverse,0);assert.deepEqual(s.output,[0,0])
 }else{
  b.orbit()
  if(mode==='lap'){tick(385);assert.equal(s.lap,1)}
  else{tick(130);tick(2,0,1);assert.equal(s.phase,'自由飞行');b.orbit()}
 }
 b.action();b.leave();assert.equal(s.phase,'返航')
 while(s.phase==='返航'&&s.time<22)tick(1)
 assert.equal(s.phase,'进坞')
 tick(107);b.leave();assert.equal(s.phase,'锁定复压')
 tick(35);assert.equal(s.phase,'就座');assert.equal(s.r,BERTH)
 b.leave();assert(b.pilot())
 b.control('drive');tick(19);b.control('supply')
 b.leave();assert(!b.pilot())
}
b.walk(0,-56);assert(p.z>=53.3&&p.z<53.4)
b.action();tick(16);b.walk(0,-56);assert(!b.present()||!b.doorway());assert(p.z>=41.5&&p.z<41.6)
console.log('HL boarding, hot inhibit, flight limits, takeover, return and door sequencing OK')
