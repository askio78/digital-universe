import {cycleTime} from './transferBay.js'

// A remote crew uses the same power interlocks, docking sequence and I-01
// expedition as the manual cockpit. No player location changes on departure.
export function recoveryFlight(boat,trip,save){
 const f=boat.s,m=trip.m
 if(f.phase!=='停泊'||!f.locked||f.power!=='断电'||m.phase!=='待命')throw Error('信使号未就绪')
 Object.assign(f,{phase:'就座',time:0,seat:0,returned:false})
 boat.control('supply')
 let returning=false,done=false,recall=false
 return {
  recall(){recall=true;if(m.phase==='采集')trip.cancel()},
  step(dt){
   if(done)return {done,recall}
   if(m.phase!=='待命'){
    if(trip.tick(dt))save()
    if(m.phase==='装载完成'||recall&&m.phase!=='采集'){
     trip.cancel();returning=true;boat.action()
    }else if(['抵达','发现水冰','发现矿脉'].includes(m.phase))trip.act()
   }else{
    boat.step(dt,0,0,0)
    if(f.phase==='就座'){
     if(returning||recall){
      if(['就绪','自检','预热'].includes(f.power))boat.control('drive')
      if(['待命','通电'].includes(f.power))boat.control('supply')
      if(f.power==='断电'){boat.leave();done=true}
     }else if(f.power==='待命')boat.control('drive')
     else if(f.power==='就绪')boat.control('launch')
    }else if(boat.flying()){
     if(recall){returning=true;boat.action()}
     else trip.act()
    }
   }
   return {done,recall,phase:m.phase==='待命'?(f.phase==='就座'?f.power:f.phase):m.phase,
    time:m.phase==='采集'?m.t*cycleTime:0,field:f.r>250}
  }
 }
}
