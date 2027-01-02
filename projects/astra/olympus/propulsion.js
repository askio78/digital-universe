// Normalized bench-test controls. These values never move the ship.
export const p3Names=Object.freeze(['P3 / 01','P3 / 02','P3 / 03'])
export function propulsion(){
 // The three fitted units share one bench. Its aggregate output, power and
 // temperature cannot tell us which assembly failed. Only accept a named report.
 const failed=new Set()
 // All ignition paths use the original bench and the same occupancy latch.
 // A new consumer cannot replace a previously wired safety contact.
 const contacts=new Set()
 function interlock(blocked){contacts.add(blocked)}
 function report(id){
  if(!p3Names.includes(id)||failed.has(id))return false
  failed.add(id)
  if(!['待机','冷却'].includes(s.phase))phase('冷却')
  return true
 }
 function retest(id,passed){
  return s.phase==='待机'&&passed===true&&failed.delete(id)
 }
 const s={phase:'待机',target:45,output:0,heat:0,time:0}
 function phase(name){s.phase=name;s.time=0}
 function toggle(blocked){
  if(s.phase==='待机'){
   if(!blocked&&!failed.size&&![...contacts].some(held=>held()))phase('预热')
  }else if(s.phase!=='冷却')phase('冷却')
 }
 function tick(dt){
  s.time+=dt
  const approach=(a,b,rate)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),rate*dt)
  switch(s.phase){
   case '预热':
    s.heat=Math.min(1,s.time/3)
    if(s.time>=3)phase('点火')
    break
   case '点火':
   case '运行':
    s.output=approach(s.output,s.target,32)
    if(s.phase==='点火'&&s.time>=1)phase('运行')
    break
   case '冷却':
    s.output=approach(s.output,0,48)
    s.heat=approach(s.heat,0,.18)
    if(!s.output&&!s.heat)phase('待机')
  }
 }
 return {s,tick,toggle,interlock,report,retest,faults:()=>p3Names.filter(id=>failed.has(id)),held:()=>failed.size>0}
}
export const driveText=s=>'主推 '+s.phase+' '+Math.round(s.output)+'%'
