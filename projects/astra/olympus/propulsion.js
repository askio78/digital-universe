// Normalized bench-test controls. These values never move the ship.
export function propulsion(){
 const s={phase:'待机',target:45,output:0,heat:0,time:0}
 function phase(name){s.phase=name;s.time=0}
 function toggle(blocked){
  if(s.phase==='待机'){
   if(!blocked)phase('预热')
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
 return {s,tick,toggle}
}
export const driveText=s=>'主推 '+s.phase+' '+Math.round(s.output)+'%'
