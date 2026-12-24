import assert from 'node:assert/strict'
import {portTransit,transfers} from './portTransit.js'
import {riseOptions} from './harbour.js'
const p={x:318,y:0,z:.65,target:0}
let frames=0
const port=portTransit(p,24,(fit,pos)=>{
 assert.equal(fit.fleet.length,3)
 assert.ok(pos.filter(t=>t>0&&t<1).length<=1)
 frames++
})
function move(dx,dz){
 port.walk(dx,dz)
}
function ride(end){
 const start=port.aboard()
 assert.ok(port.ride(end),start+' → '+end)
 assert.equal(port.ride(end),false)
 assert.equal(port.refit(30),false)
 const {path,car,duration}=port.s.trip
 assert.ok(path.getLength()>0)
 if(['hall','lower','starboard','port'].includes(start)&&['lower','port','hall','starboard'].includes(end)){
  for(let i=0;i<=100;i++){
   const point=path.getPointAt(i/100)
   assert.ok(Math.hypot(point.y+(-port.s.fit.sites.lower[1]+28)/2,point.z)>16.98)
  }
 }
 for(let j=0;port.s.trip&&j<1200;j++){
  const t=port.s.trip
  const last={...p}
  move(5,5)
  assert.deepEqual(p,last)
  port.advance(.033)
  if(t.elapsed>.7&&t.elapsed<duration-.7)assert.equal(port.carAt(car).open,0)
  assert.ok(Math.hypot(p.x-last.x,p.z-last.z,p.y-last.y)<.6)
 }
 assert.equal(port.aboard(),end)
 assert.equal(port.s.trip,null)
 assert.equal(port.carAt(car).open,1)
}
function clearQueue(){
 for(let t=0;port.sim.queue.length&&t<1400;t++){
  port.advance(.037)
  for(let i=0;i<3;i++){
   const {drop,sleeve,lock}=port.stroke(i)
   if(drop>0)assert.ok(!sleeve&&!lock)
   if(sleeve>0)assert.equal(lock,1)
  }
 }
 assert.equal(port.sim.queue.length,0)
}
assert.equal(port.refit(500),false)
assert.equal(port.dispatch([-1]),false)
for(const rise of riseOptions){
 assert.ok(port.available()&&port.refit(rise))
 assert.equal(port.s.fit.rise,rise)
 assert.equal(port.s.fit.sites.ship0[1],-112+rise)
 assert.equal(port.s.fit.sites.lower[1],-93+rise)
 assert.ok(!port.inside())
 assert.equal(port.ride('hall'),false)
 move(0,-7)
 assert.ok(port.inside())
 ride('service')
 move(0,4.4);move(-22,0)
 assert.ok(port.inspect()&&port.s.checks[0])
 move(32,0)
 assert.ok(port.inspect()&&port.s.checks[1])
 move(318-p.x,0);move(0,-5)
 ride('hall');move(25,0)
 assert.ok(p.x>333&&p.x<334)
 move(-22,0)
 for(const i of [1,2]){
  const sign=i===1?1:-1,name=transfers[i],room='ship'+i
  ride(name)
  assert.ok(port.dispatch([i]))
  move(0,33*sign)
  assert.ok(Math.abs(p.z)<59.5)
  assert.equal(port.ride(room),false)
  assert.equal(port.dispatch([i]),false)
  clearQueue()
  assert.ok(!port.berthed(i))
  assert.equal(port.refit(24),false)
  assert.ok(port.dispatch([i]))
  clearQueue()
  move(0,4*sign)
  assert.equal(port.aboard(),'dock'+i)
  assert.equal(port.dispatch([i]),false)
  ride(room)
  assert.equal(port.dispatch([0,1,2]),false)
  move(22,0);assert.ok(p.x>329&&p.x<330)
  move(-23,0);ride('dock'+i)
  assert.equal(port.s.stop,name)
  move(0,-27*sign)
  ride('lower');ride('ship0')
  assert.equal(port.dispatch([0]),false)
  move(16,0);assert.ok(p.x>329)
  move(-16,0);ride('lower')
  assert.equal(port.dispatch([0]),false,'接驳舱内禁止释放 01')
  move(6,0)
  assert.ok(port.dispatch([0]))
  move(-6,0)
  assert.equal(port.ride('ship0'),false);clearQueue()
  assert.equal(port.ride('ship0'),false)
  assert.equal(port.dispatch([0]),false,'接驳舱内禁止回接 01')
  move(6,0)
  assert.ok(port.dispatch([0]))
  move(-6,0);clearQueue()
  ride('hall')
 }
 ride('lower');ride('starboard');ride('hall')
 ride('axis');move(0,7)
 assert.ok(port.available()&&!port.inside())
 assert.ok(port.dispatch([0,1,2]))
 assert.equal(port.refit(rise),false)
 clearQueue()
 assert.deepEqual(port.sim.pos,[1,1,1])
 assert.equal(port.refit(rise),false)
 port.dispatch([0,1,2]);clearQueue()
 assert.deepEqual(port.sim.pos,[0,0,0])
}
console.log('三档实际换装、检修双端、双侧环行、三舰往返、舱门与人员联锁通过',frames)


const {airlock,clearance}=await import('./eva.js')
const {sortie}=await import('./sortie.js')
assert.ok(port.refit(18))
assert.ok(port.safeRadius()>=110&&port.safeRadius()<125)
port.dispatch([0,1,2])
assert.ok(port.safeRadius()>150)
clearQueue()
const safe=port.safeRadius()
assert.ok(safe>150&&safe<=156)
const eva={x:316,z:0,y:0},a=airlock(eva,port.safeRadius)
a.s.flight=true;a.s.height=-180
for(let i=0;i<150;i++){
 a.fly(.05,[0,1,0],true)
 assert.ok(Math.hypot(eva.z,a.s.height)>=safe)
}
assert.ok(a.s.blocked)
a.s.auto=a.s.tour=true;a.s.site=2
for(let i=0;i<350&&a.s.auto;i++){
 a.fly(.1,[0,0,0],false)
 assert.ok(Math.hypot(eva.z,a.s.height)>=clearance(eva.x,safe)-.002)
}
assert.ok(!a.s.auto&&Math.abs(eva.x-756)<.02)
const boat=sortie({x:316,y:0,z:46},port.safeRadius)
Object.assign(boat.s,{phase:'自由飞行',r:180,a:-Math.PI/2,bank:-Math.PI/2,seat:0})
for(let i=0;i<100;i++){
 boat.step(.1,1,0,0)
 assert.ok(boat.s.r>=safe+12)
}
console.log('离舰后舱外巡航、自由飞行净空通过')
