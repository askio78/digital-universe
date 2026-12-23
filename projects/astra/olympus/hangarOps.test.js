import assert from 'node:assert/strict'
import {sortie} from './sortie.js'
import {traffic,bayAt,mainBay,cells,commissioned} from './hangars.js'
import {initial,expedition} from './water.js'
import {recoveryFlight} from './voyage.js'
const home=mainBay,alt=bayAt('HL-01')
{
 const desk=traffic(home,[home,alt])
 assert(desk.isolate(alt)&&!desk.request(alt))
 assert(desk.isolate(alt)&&desk.request(alt))
 assert(!desk.isolate(alt))
 assert(desk.fault(alt,'门故障'));assert.equal(desk.s.target,home)
 assert(!desk.request(alt))
 assert(desk.fault(home,'失电'));assert(!desk.depart())
 assert(desk.fault(home,'')&&desk.depart())
 assert(!desk.fault(home,'失电','自由飞行'))
 assert(desk.fault(alt,'','自由飞行')&&desk.fault(home,'失电','自由飞行'))
 assert.equal(desk.s.target,alt)
 assert(!desk.fault(alt,'门故障','进坞'))
 assert(!desk.service(1,0))
 desk.receive();assert.equal(desk.s.home,alt)
 assert(desk.service(1,1));assert(!desk.depart());assert(!desk.request(alt))
 desk.tick(8);const w=desk.shop(1);w.power=false;desk.tick(21)
 assert.equal(w.progress,.4)
 w.power=true;desk.tick(13)
 assert(w.dirty&&w.cycles===1&&!desk.service(1,0))
 assert.equal(desk.reason(alt),'邻位待清洁')
 assert(!desk.depart()&&!desk.request(alt))
 assert(desk.service(1,2))
 desk.tick(17);assert(!w.dirty&&w.cycles===2)
 assert(desk.service(1,0));desk.tick(13)
 assert(desk.depart())
}
for(const start of commissioned){
 const target=commissioned.find(q=>q.d===-start.d&&q.n===(commissioned.length===cells.length?(start.n+3)%8+1:1))
 const p={x:start.x,y:start.y,z:start.d*60.1}
 const desk=traffic(start),boat=sortie(p,()=>0,desk),f=boat.s
 const tick=n=>{for(let j=0;j<n;j++)boat.step(.05)}
 assert(desk.request(target));boat.action();boat.control('supply');tick(35)
 boat.control('drive');tick(110);boat.action();tick(255)
 assert(boat.flying()&&f.gate===0)
 boat.action();tick(56);assert(boat.waveOff()&&boat.flying())
 assert(desk.request(start,f.phase));assert(desk.request(target,f.phase))
 boat.action();tick(390);assert(!boat.waveOff())
 tick(320);assert.equal(desk.s.home,target);assert.equal(f.gate,0)
 assert.equal(p.x,target.x);assert.equal(p.z,target.d*60.1);assert.equal(p.y,target.y)
 assert.equal(f.berth,desk.s.home)
}
{
 const desk=traffic(),stock=initial(),p={x:316,y:0,z:0},f=sortie(p,undefined,desk)
 assert(desk.request(alt))
 let saved=0,result
 const pilot=recoveryFlight(f,expedition(f.s,stock),()=>saved++)
 for(let i=0;i<2000&&!result?.done;i++)result=pilot.step(.1)
 assert(result.done&&desk.s.home===alt&&desk.s.parked);assert.equal(stock.cargo,20)
 assert.deepEqual(p,{x:316,y:0,z:0});assert.equal(saved,1)
}
console.log('B / reservations, faults, lockouts, rescue, power loss, decontamination, manual and remote alternate landing OK')
