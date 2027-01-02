import {airlock,PORT} from './eva.js'
import {pressure} from './pressure.js'
import {prometheus} from './prometheus.js'
import {limits03 as G} from './evaSeal.js'
// The scripted key presses below are restricted to the private exercise.
// There is one occupant and one actuator clock for both sides.
export function evaPractice(map,mode){
 const start=mode==='back'?-1:1,bad=['loss','clear','sensor'].includes(mode)
 const p={x:PORT,y:0,z:start*24.4,target:0,plane:'axis'},grid=prometheus(),dc=pressure(map.fit,true)
 const lock=airlock(p,()=>0,()=>!grid.main(),d=>dc.zone()?.air===d,{dc,grid})
 const {s,chambers:c}=lock
 s.side=s.target=start
 const a={stage:0,pause:false,done:false,action:'',t:0}
 function advance(next,action){a.stage=next;a.action=action;a.t=0}
 const go=z=>lock.walk(0,Math.sign(z-p.z)*Math.min(Math.abs(z-p.z),.05*1.25))
 function step(){
  grid.advance(.05,{lock:lock.moving()||lock.exposed(),rings:2,phase:'待机',output:0})
  dc.advance(.05,p,grid.powered('life'));lock.cycle(.05)
  a.t+=.05
  const cell=c[s.side]
  if(a.stage===0&&lock.action())advance(1,'本人核对内廊')
  else if(a.stage===1&&cell.mode==='entry'){
   go(start*30.2)
   if(Math.abs(p.z)>=30.19&&lock.action())advance(2,'本人确认泄压')
  }else if(a.stage===2&&cell.mode==='vacuum'){
   go(start*37)
   if(s.flight){p.plane='eva';advance(3,'外门通过')}
  }else if(a.stage===3){
   if(!s.auto&&lock.select())s.auto=true
   lock.fly(.05,[0,0,0],false)
   if(!s.flight){
    p.plane='axis'
    if(bad)grid.trip()
    if(lock.action()){
     if(mode==='loss'||mode==='clear')c[s.side].pump=false
     advance(4,'本人已回到舱内，锁外门')
    }
   }
  }else if(a.stage===4){
   if(mode==='sensor'&&cell.mode==='fill'&&cell.pressure>39)cell.proof=false
   if(cell.mode==='hold'&&!cell.outer&&!cell.inner){a.pause=true;advance(5,'就地保氧')}
   else if(cell.mode==='verify'&&cell.steady>=G.hold&&a.t>=5.2&&lock.action())advance(7,'本人复核 101 kPa')
  }else if(a.stage===6&&cell.mode==='verify'&&cell.steady>=G.hold){
   a.pause=true;advance(8,'待本人验压')
  }else if(a.stage===7){
   if(cell.mode==='entry'||cell.mode==='shut'||cell.mode==='ready')go(-start*24.4)
   if(s.receipts.length&&Math.abs(p.z+start*24.4)<1e-8&&!lock.busy()){
    a.pause=a.done=true;advance(9,'回舰 1 人 · 复闭清点')
   }
  }
 }
 let carry=0
 function tick(dt){
  if(!a.pause)carry+=dt
  while(carry>=.05-1e-9&&!a.pause){carry-=.05;step()}
  if(a.pause)carry=0
  return !a.pause
 }
 function act(k){
  const cell=c[s.side]
  if(k==='repair'&&a.stage===5){cell.proof=cell.pump=true;return true}
  if(k==='check'&&(a.stage===5||a.stage===8)&&lock.action()){
   a.pause=false
   if(a.stage===5)advance(6,'保障已核 · 仅回充')
   else advance(7,'本人确认内门放行')
   return true
  }
  return false
 }
 if(mode==='clear'){tick(100);act('repair');act('check');tick(1.2)}
 if(mode==='turn')tick(16.8)
 if(mode==='sensor'||mode==='loss')tick(23.4)
 return {p,dc,grid,lock,a,tick,act}
}
