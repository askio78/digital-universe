import {exercise} from './medicalPlant.js'
// Advance a real, independent watch to each handover. No direct changes
// to the ticket, time, door position, vehicle position or signed receipts.
export function frontPractice(map,mode){
 const m=exercise(map,'M02'),{tick,command,until}=m
 function seek(match,max=1100){
  for(let j=0;j<max*4;j++){
   if(match(m.run?.pose(),m.run?.step()))return true
   if(m.run?.s.stopped)return false
   tick(.25)
  }
  return false
 }
 if(!command('reserve',true))throw Error('04 · '+m.s.note)
 if(['back','room'].includes(mode)){
  tick(1100)
  command('match','G06');command('send');command('accept');tick(65)
  until(15.9);command('extend');until(18.05);command('offer');command('take')
  until(18.5);command('release',true)
  if(mode==='room')seek((q,e)=>m.mode==='back'&&e?.label.includes('门外停车'),245)
 }else if(mode==='sync')seek((q,e)=>e?.junction)
 else if(mode==='loss'){
  seek((q,e)=>e?.kind==='ride'&&e.index===3&&q.z>36)
  m.s.signal=false;tick(.25)
 }else if(mode==='yield'){
  seek(q=>q?.front&&q.plane==='R01'&&q.s04>=27)
  const a=m.crew.list[8]
  // A walker entering this exercise from the wash module. Their real
  // roster record and original destination are kept throughout diversion.
  if(!a.transport&&!a.car){a.id='washDoor';a.leg=null}
 }else if(mode==='pin'){
  seek(q=>q?.door==='A'&&q.s04>=47.96)
  m.w.proof=false;tick(.25)
 }else if(mode==='gate')seek((q,e)=>e?.door==='A')
 else if(mode==='air'){
  seek(q=>q?.door==='A'&&q.s04>=50.14)
  tick(4);m.w.fan=false;tick(2)
 }else if(mode==='bed')seek((q,e)=>e?.label.includes('前员退位'))
 return m
}
