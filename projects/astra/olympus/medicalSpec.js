// AS • R01 unrolled metres. +s follows the negative arc, z is axial offset.
export const ward=Object.freeze({a:40,b:60,gate:42.6,triage:45.6,A:48,buffer:50.2,B:52.4,bed:56.4,exit:58.5,z:3.65,dock:4.36,clear:1.6,cabinetEdge:5.005,roomShift:.16})
export const stations=['asRx','asBed','asSupply','asSafe']
export function clinicalWing(x,id,add,line,place){
 const w=ward,put=(k,s,z=0)=>add(k,x-s,100+z,id)
 const gate=put('asGate',w.gate),safe=put('asSafe',w.exit)
 line(gate,put('asTurn',w.gate,-w.z),put('asRx',w.triage,-w.z),put('asAir',w.buffer,-w.z),put('asBed',w.bed,-w.z))
 // asBed is the approach on foot. The cart has a separate lateral stroke.
 line(gate,put('asSupply',w.gate,w.z))
 place(2,'asRx','AS-R · 医疗接收','Shift+M 核对腕带和责任人')
 place(2,'asBed','AS-I · 隔离监护','沿双门分次通过，故障时从末端救援口撤出')
 place(2,'asSupply','AS-S · 清洁补给','Shift+M 签收封包，不与货运线混行')
 place(2,'asSafe','AS-E · 保护等待','黄色救援口只供人工撤出，直行返回大厅')
 return [gate,safe]
}
// Game load budget after subtracting removed panels. Twin underfloor rails
// carry four symmetric stations. Opposite trim cassettes share their radius.
export const supports=[42.5,47.5,52.5,57.5].map((s,i)=>({s,trim:s-Math.PI*100,kg:[410,370,370,410][i]}))
export function survey(omega=.16){
 let x=0,y=0,mass=0,peak=0
 for(const {s,trim,kg} of supports){
  peak=Math.max(peak,(kg+480)*omega**2*100*2/2) // one occupied span, 2x dynamic allowance
  for(const u of [s,trim]){x+=kg*100*Math.cos(u/100);y+=kg*100*Math.sin(u/100);mass+=kg}
 }
 return {mass,inertia:mass*100**2,imbalance:Math.hypot(x,y),peak,perRail:3000,spoke:25*Math.PI-ward.b}
}
export function clearWard(s,z,lock={}){
 const w=ward
 if(s<w.a||s>w.b)return null
 if(Math.abs(z)<=1.45)return true
 if(s<40.45||s>59.55||Math.abs(z)>4.72)return false
 if(z>0)return z>=2.22||Math.abs(s-w.gate)<=.85
 const hatch=s>57.25
 if(z> -2.22)return Math.abs(s-w.gate)<=.85||hatch&&Math.abs(s-w.exit)<.46&&lock.outer===1
 if(hatch){
  if(s<58.05)return z<=-3.52
  if(z> -3.52&&z< -2.69)return Math.abs(s-w.exit)<.46&&lock.inner===1
 }
 for(const k of ['A','B'])if(Math.abs(s-w[k])<=.44)return Math.abs(z+w.z)<=.46&&lock[k]===1
 return true
}
