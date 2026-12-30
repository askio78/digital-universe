// The fitted ship owns the measurements. The console is just one observer.
// A real O2 pass records where the arm was, never an inferred damage polygon.
import {activePlates} from './armourPlates.js'
import {survey,kinds} from './armourField.js'
export function armourWatch({devices:d,ship,command}){
 const clock=()=>d.watch.seconds
 const flight=survey(clock),trial=survey(clock,true),passes=new Map()
 let current=flight,history=null,event=0,stamp=0,rise,pass=d.repair.pose.count
 function update(){
  const now=d.portOps.s.fit.rise
  if(rise!==now){
   const installed=activePlates([ship,command.room],now)
   flight.sync(installed);trial.sync(installed)
   rise=now;rewind(0)
  }
  const q=d.repair.pose
  if(q.count>pass&&(!d.repair.claimed||!d.forge.snapshot().demo)){
   for(let i=pass+1;i<=q.count;i++)passes.set('O2-0'+i,clock())
   stamp++
  }
  pass=q.count
 }
 function rewind(num){
  history=null;event=0;stamp++
  if(!num||!current.log[num-1])return
  const last=new Map()
  for(const e of current.log.slice(0,num))for(const {plate} of e.boards)last.set(plate,e.number)
  history=new Map()
  for(const [id,no] of last)if(current.live.has(id)){
   const f=current.snapshot(id,no)
   f.history=[no];history.set(id,f)
  }
  event=num
 }
 const display={
  get live(){return current.live},get revision(){return stamp+'/'+current.revision},
  get historical(){return event},get trial(){return current===trial},
  get source(){return current},read:id=>history?history.get(id):current.read(id),
  active:()=>history?[...history.values()].filter(f=>f.area>0):current.active(),
  select(isTrial=false){current=isTrial?trial:flight;rewind(0)},rewind
 }
 d.armour=flight
 update()
 return {flight,display,update,passes}
}
export function plateAlerts(source){
 return (source?.active()||[]).map(f=>({
  id:'plate-'+f.id,at:null,level:f.breach?'critical':'warning',
  title:'装甲 '+f.id+' · '+kinds[f.worst],
  detail:'受损 '+f.area.toFixed(3)+' m² · 贯穿 '+f.breach.toFixed(3)+' m²'
 }))
}
