import assert from 'node:assert/strict'
import {pilotFlow,gauges} from './pilotFlow.js'
import {spec,book,timing,pressureFor} from './pilotLedger.js'
import {prometheus} from './prometheus.js'
import {circuit} from './powerSpec.js'
import {launch,advance,manifest} from './crossLine.js'
const ok=assert.ok,eq=assert.equal
function fixture(demo=true){
 const grid=prometheus(),air={s:{}},orders={state:{demo},syncIntake(){},training:{state:{recovered:[0,0,0,0,16,0]}}}
 let n=0,stale=false
 const live={state:{recovered:[0,0,0,0,12,0]},unchanged(){if(stale)throw Error('stale')},write(){n++},refresh(){}}
 const pipe=pilotFlow(live,orders,grid,air)
 function step(dt){
  for(let t=0;t<Math.round(dt*20);t++){
   grid.advance(.05,{pilot:pipe.load(),line:1,rings:2})
   pipe.advance(.05)
  }
 }
 function send(){
  ok(!pipe.start('send'))
  ok(pipe.start('proof'));step(11.9);ok(!pipe.start('send'));step(.1)
  ok(pipe.snapshot().certified)
  ok(pipe.start('send'))
 }
 function recover(){
  ok(!pipe.resume());ok(pipe.recheck())
  step(11.9);ok(!pipe.resume())
  step(2);ok(pipe.snapshot().ready&&pipe.job().hold);ok(pipe.resume())
 }
 return {pipe,step,grid,air,orders,send,recover,writes:()=>n,stale:()=>stale=true}
}
for(const id of ['power','heat','access','valve','full','leak','block']){
 const {pipe,step,grid,send,recover,writes}=fixture()
 send();step(44)
 eq(grid.s.feeds.pilot.actual,.060)
 eq(circuit('pilot').heat,.88)
 const a=pipe.snapshot()
 eq(a.g.feed,50);ok(a.g.v1&&a.g.v2&&a.g.pressure===pressureFor(50))
 eq(a.b.line,1500)
 pipe.signal(id);step(1)
 const b=pipe.snapshot()
 eq(b.j.hold,id);eq(b.j.t,a.j.t);eq(b.g.feed,0);eq(b.g.flow,0);eq(b.g.v1||b.g.v2,false)
 if(id==='block')ok(b.g.pressure>spec.limit)
 eq(grid.s.feeds.pilot.actual,0);eq(b.b.line,1500)
 ok(!pipe.recheck());pipe.signal('');step(10)
 eq(pipe.job().t,a.j.t);recover();step(86)
 const end=pipe.snapshot()
 eq(end.p.history.length,1);eq(end.b.received,3500);eq(end.b.rinseReturn,2000)
 eq(writes(),0);ok(Math.abs(grid.balance())<1e-5)
}
{
 const {pipe,step,grid,send,air,recover,writes,stale}=fixture(false)
 send();step(12);const data=pipe.data()
 ok(!pipe.signal('block'))
 data.bLine=launch(data)
 grid.isolate('pilot');step(.5)
 eq(pipe.job().hold,'power');ok(grid.powered('line'))
 grid.isolate('pilot');step(40);data.bLine=advance(data.bLine,40)
 eq(manifest(data).accepted,4);eq(manifest(data).free,4)
 recover()
 for(const id of ['G01','M02','LC']){
  air.s.id=id;step(.1);eq(pipe.job().hold,'access')
  air.s.id='';step(.1);recover()
 }
 air.s.id='HAD';step(1);eq(pipe.job().hold,'')
 grid.fault(0);grid.fault(1);step(.1)
 eq(pipe.job().hold,'heat')
 grid.fault(0);ok(grid.start());step(12);recover()
 data.pilot=structuredClone(data.pilot)
 step(1);eq(pipe.job().hold,'restart');recover()
 const n=writes();stale();step(2)
 eq(pipe.job().hold,'conflict');eq(writes(),n)
}
{
 const {pipe,step,recover}=fixture()
 ok(pipe.start('proof'));step(7);pipe.signal('leak');step(15)
 ok(!pipe.snapshot().certified)
 pipe.signal('');recover();step(6)
 ok(pipe.start('service'));step(5.5);pipe.brake()
 const before=pipe.snapshot().g.stroke
 ok(Math.abs(before-.5)<1e-8)
 ok(pipe.recheck());step(4);eq(pipe.snapshot().g.stroke,before)
 pipe.signal('full');pipe.signal('');step(18);ok(!pipe.resume())
 recover();step(14);eq(pipe.snapshot().p.checks,1)
 ok(!pipe.start('send'));eq(pipe.snapshot().g.stroke,0)
}
{
 const {pipe,step,send,recover}=fixture()
 let n=0
 const draw=()=>pipe.syncRig({sync(){n++}})
 draw();step(.1);draw();eq(n,1)
 send();step(21);pipe.brake();draw()
 ok(pipe.recheck());step(3);draw();eq(n,3)
 ok(pipe.brake());draw();eq(n,4)
 step(15);draw();eq(n,4)
 eq(pipe.snapshot().test,null);ok(!pipe.resume());ok(pipe.job().hold)
 recover();step(110);draw();eq(n,5);eq(pipe.snapshot().b.received,3500)
}
const send={kind:'send',kg:4,sample:0}
for(const t of [0,2,3,4,84,104,107,112,120,122]){
 const g=gauges({...send,t})
 if(t>=timing(send).drain)eq(g.pressure,0)
 if(t>=timing(send).shut)ok(!g.v1&&!g.v2&&!g.pump)
 if(t>=112&&t<120)eq(g.flush,250)
}
console.log('P-01 · seven fault latches, pressure zones, black start, shared B1, reload and extraction hold passed')
