import {prometheus} from '../../olympus/prometheus.js'
import {proof} from '../../olympus/hadesSpec.js'
import {industrial as D} from './plan.js'

// Sensitivity study only. Two equal supports, centred test mass, no assumed joint rating.
export function moment(mass=100){
 const force=mass*proof.accel*proof.factor
 const arm=D.plant[2]-(D.fore[2]-D.fore[5]/2)
 const span=D.aft[0]-D.fore[0],fore=force*(D.aft[0]-D.plant[0])/span
 return {mass,arm,force,fore,aft:force-fore,moment:Math.max(fore,force-fore)*arm,
  oneBase:force*arm,offset:mass*D.plant[2]/(proof.parent+mass)}
}
export const cases=[
 ['低负载',false,false,0],['满推力',true,false,0],['双试载',true,true,0],
 ['单主机组',true,false,1],['单泵',false,false,2],['双泵停',false,false,3]
]
export function simulate(index){
 const [name,drive,shop,fault]=cases[index],grid=prometheus(),s=grid.s
 if(fault===1)grid.switchSet(1)
 if(fault===2)grid.fault(1)
 grid.bench('spare')
 if(shop)grid.bench('bench')
 const records=[],v={rings:2,phase:drive?'运行':'待机',output:drive?100:0}
 let peak=0,max=0,protection=null,off=null,warning=null,loss=0
 for(let i=0;i<=9000;i++){
  const t=i/10
  if(i===101&&fault===3){grid.fault(0);grid.fault(1)}
  if(i)grid.advance(.1,v)
  peak=Math.max(peak,s.draw);max=Math.max(max,s.temperature)
  if(warning==null&&s.temperature>=466)warning=t
  if(off==null&&!s.spare)off=t
  if(protection==null&&s.protect)protection=t
  loss=Math.max(loss,Math.abs(grid.balance()))
  if(i%10===0)records.push([t,s.temperature,s.draw,s.heat,s.rejected,s.spare])
 }
 return {name,peak,max,warning,protection,off,loss,records}
}
