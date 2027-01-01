// HX-S is an independent, precharged kit. Air is stored in equivalent
// seconds at design occupancy, not four separate 30 minute batteries.
export const seats08=4, fullSeconds=1800, loadKW=2, minimum08=600
export const kit08=()=>({active:false,inside:false,beacon:false,air:fullSeconds,battery:3.6,
 expired:false,people:0,personSeconds:0,usedMJ:0,peak:0})
export function reserve08(a){
 const seconds=Math.max(0,Math.min(a.air,a.battery*1000/loadKW))
 return {seconds,low:seconds<minimum08-1e-7,urgent:seconds<=300+1e-7,personSeconds:a.air*seats08}
}
export function sustain08(a,dt,count){
 if(!a.active||!(dt>0&&Number.isFinite(dt)))return
 const n=Math.max(1,Math.min(seats08,count||seats08))
 const zero=v=>v<1e-8?0:v
 a.people=n;a.peak=Math.max(a.peak,n)
 const old=a.air,charge=a.battery
 a.air=zero(old-dt*n/seats08)
 a.battery=zero(charge-dt*loadKW/1000)
 a.personSeconds+=(old-a.air)*seats08
 a.usedMJ+=charge-a.battery
 a.beacon=!!a.battery
 a.expired||=!a.air||!a.battery
}
