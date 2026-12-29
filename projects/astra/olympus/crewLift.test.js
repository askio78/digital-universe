import assert from 'node:assert/strict'
import {flagRescue} from './flagRescue.js'
import {liftState} from './lift.js'
import {rescueLift} from './rescueLift.js'
import {crewWatch} from './gaiaCrew.js'
import {passages} from './passages.js'
import {pressure} from './pressure.js'
for(const hz of [10,30,60])for(const fault of [false,true]){
 const chart=passages(undefined,undefined,true,true,true),dc=pressure(chart.fit,true)
 const lift=liftState(()=>dc.failed('L01')),p=lift.s,backup=rescueLift(p)
 lift.door();lift.step(1,0,0);lift.step(4,0,5.4);lift.ride()
 for(let i=0;i<90;i++)lift.step(.1,0,0)
 lift.step(4,0,-4.5);lift.step(2,-1.68,0);lift.door();lift.step(1,0,0)
 assert(lift.cabin().open===0&&p.y===30)
 if(fault)dc.fail('L01')
 const flag=flagRescue(dc,p)
 const watch=crewWatch(()=>chart,dc,{lift,backup,power:()=>true})
 watch.add(5,true);watch.advance(.1,0);watch.add(8)
 const a=watch.list[4]
 let before,hit=0,up=false,down=false
 for(let j=1;j<=260*hz;j++){
  const dt=1/hz
  lift.step(dt,0,0);backup.tick(dt);flag.advance(dt,{...p,plane:"bridge"},watch);watch.advance(dt,j/hz)
  const loc=watch.location(a)
  if(before&&loc.plane===before.plane&&loc.plane==='bridge'&&(Math.abs(before.z)-1.46)*(Math.abs(loc.z)-1.46)<=0&&loc.x>99){
   const c=fault?{open:backup.s.gate,y:backup.s.y}:lift.cabin()
   assert.equal(c.open,1);assert.equal(c.y,30);hit++
  }
  if(a.car&&lift.owns(a))assert.equal(lift.cabin().open*Number(lift.cabin().y>0&&lift.cabin().y<30),0)
  if(!up&&watch.onPost(4)){up=true;a.dutyOverride={dest:'P01',suit:0,job:'返程'}}
  if(up&&a.id==='P01'&&!a.leg){down=true;break}
  before=loc
 }
 assert.ok(up&&down&&hit>=2,JSON.stringify([hz,fault,a.id,a.status,hit,watch.location(a).x,flag.snapshot()[0]]))
 assert.equal(p.y,30)
 console.log(hz,fault?'L01-B':'L01',hit,'crossings, all open and level')
}
