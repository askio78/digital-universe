// Live hull datums. Keep the reviewed drawings immutable. Rated values below
// are parameters of the simulation, not material certificates.
import {bays,boxCases,flexure,gate,pressure} from '../reviews/safety-211/spec.js'
export {bays,gate,pressure,flexure}
export const frame=boxCases[1],rib={x:82.23,upper:32.68,lower:26.01}
export const world=([x,y,z])=>[79+z,28.30+y,-x]
export const compound=Object.freeze({name:'尖晶石 / 硅玻璃层合板',E:150e9,rho:3020,t:.18,allowMPa:85,limitMM:8,gap:.062})
export const layers=[{id:'inner',z:.212,t:compound.t},{id:'outer',z:-.030,t:compound.t}]
export function paneProof(b,p=pressure,m=compound){
 // Unit-width, simply supported strip. No credit for the other pressure layer.
 const q=p*1000,I=m.t**3/12,M=q*b.h**2/8
 const stress=M*m.t/2/I/1e6,deflection=5000*q*b.h**4/(384*m.E*I)
 return {code:b.code,loadKN:b.w*b.h*p,stress,deflection,t:b.w*b.h*m.t*m.rho/1000,
  pass:stress<=m.allowMPa&&deflection<=m.limitMM&&deflection/1e3<m.gap/2}
}
export const design=Object.freeze({
 voltageHours:.52,heatMJ:2,air:36,oxygenL:240,absorbL:210,
 holdKW:.42,motorKW:1.2,standbyKW:.08,limit:.30,breath:.012,co2:.010,
 volume:gate.cabinW*gate.depth*gate.height,refuge:gate.refugeW*gate.depth*gate.height
})
export function bridgeManifest(){
 const rows=[],add=(id,t,at,size)=>rows.push({id,t,at,size,source:'D++ 装配预算'})
 for(const b of bays)for(const l of layers)add('BR-'+b.code+'-'+l.id,paneProof(b).t,world([b.x,b.y,l.z]),[l.t,b.h,b.w])
 for(const y of [frame.low,frame.top])add('BR-梁'+y,flexure(frame).pairT/2,world([0,y,frame.z]),[frame.d,frame.h,14.92])
 for(const d of [-1,1]){
  add('BR-闸室'+d,4.6,[96.03,29.45,d*3.9],[2.7,2.5,7.2])
  add('BR-肋框与装甲'+d,10.8,[80.7,29.6,d*5.8],[4,7,4])
  add('BR-接应轨道'+d,8.8,[d>0?125:127,16,d*10],[d>0?58:62,2.5,2.5])
 }
 return rows
}
