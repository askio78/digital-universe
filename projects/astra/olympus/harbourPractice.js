import {portTransit,transfers} from './portTransit.js'

// Rehearsal is a separate traveller and control circuit. Drive every step
// through the public controls, including the 25 m gangway on each side.
export function harbourPractice(mode,rise=24){
 const p={x:318,y:0,z:.55,target:0},m=portTransit(p,rise),{s,gate}=m
 const i=mode==='port'||mode==='power'?1:mode==='star'?2:0
 const w={time:0,mode,i,walking:false,dir:0,done:false,main:true,crew:true,hit:false,returning:false,steps:[]}
 m.setGuard(()=>w.main?'':'母港断电')
 gate.connect({crew:()=>w.crew})
 const room='ship'+i,arm=transfers[i],d=i===1?1:-1
 const move=(key,value)=>({key,value}),ride=dest=>({dest})
 const take=()=>w.steps.push(move('z',.55))
 const step=(dt)=>{
  w.time+=dt;w.walking=false
  const a=w.steps[0],t=s.trip
  if(t){
   if(!t.alarm&&!w.hit){
    if(['loss','clear'].includes(mode)&&t.start==='hall'&&t.distance>=t.length*.37){
     w.hit=true;m.dispatch([i])
    }else if(mode==='power'&&t.ship===1&&t.distance>=8){
     w.main=w.crew=false;w.hit=true
    }
   }
   m.advance(dt,w.crew,w.main?'':'断电')
   if(!s.trip){
    if(t.retreat)back()
    else w.steps.shift()
   }
   return
  }
  if(!a){w.done=true;return}
  if(a.dest){
   if(!m.ride(a.dest,w.returning||mode==='neck'?null:room))w.issue='接驳条件未通过'
  }else if(a.inspect){
   if(m.inspect())w.steps.shift()
   else w.issue='尚未抵达承力架'
  }else{
   const delta=a.value-p[a.key],dist=Math.sign(delta)*Math.min(Math.abs(delta),dt*1.6)
   const prev=p[a.key]
   if(a.key==='x')m.walk(dist,0)
   else m.walk(0,dist)
   w.dir=a.key==='x'?Math.sign(delta)*Math.PI/2:delta<0?Math.PI:0
   w.walking=true
   if(Math.abs(a.value-p[a.key])<.001)w.steps.shift()
   else if(p[a.key]===prev)w.issue='通道受阻'
  }
 }
 function back(){
  w.steps=[];w.done=false;w.returning=true
  const start=m.aboard()||s.stop
  if(start.startsWith('ship')){
   w.steps.push(move('x',316),ride(i?'dock'+i:'lower'))
  }
  if(start==='service'){
   w.steps.push(move('x',318),move('z',-4.4))
  }else if(start!=='axis'){
   if(start.startsWith('dock')||start.startsWith('ship')&&i)w.steps.push(move('z',37*d))
   if(start!=='hall')w.steps.push(ride('hall'))
  }
  if(start!=='axis')w.steps.push(ride('axis'))
  take()
 }
 function tick(dt){
  while(dt>1e-9&&!w.done&&!w.issue){
   const k=Math.min(dt,.025);step(k);dt-=k
   if(s.trip?.alarm&&!s.trip.brake&&(!s.trip.distance||!s.trip.open))return false
  }
  return !w.done&&!w.issue
 }
 w.steps.push(move('z',-4.4))
 if(mode==='neck'){
  w.steps.push(ride('service'),move('z',0),move('x',304.65),{inspect:1},move('x',327.15),{inspect:2},
   move('x',318),move('z',-4.4),ride('axis'))
  w.returning=true;take()
 }else{
  w.steps.push(ride('hall'),ride(arm))
  if(i)w.steps.push(move('z',62*d))
  w.steps.push(ride(room),move('x',321))
 }
 if(['loss','clear','power'].includes(mode)){
  tick(125)
  if(mode==='clear'&&!gate.review())gate.rescue()
 }
 function action(k){
  if(k==='back'&&w.done&&!w.returning){back();return true}
  if(k==='power'&&!w.main){w.main=w.crew=true;return true}
  if(k==='launch'&&s.trip?.aim===i){m.dispatch([i]);w.hit=true;return true}
  if(k==='stop')return gate.interrupt()
  if(k==='rescue')return gate.rescue()
  return false
 }
 return {m,p,w,action,tick}
}
