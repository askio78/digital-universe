// 06 · dimensions from the installed twin hangar. X aft, +Z port, Y up.
// Rated values below are simulation inputs, not certified hardware data.
import {hoists,levels,prefix} from './hangars.js'
import {profile,stopDistance} from './shaftLimits.js'
export const rating06=Object.freeze({
 tare:650,payload:450,base:90,person:120,gravity:9.81,efficiency:.70,
 creep:.45,lag:.125,brake:1.25,sideLimit:.04,alignment:.02,leaf:.01,sill:.11,
 level:.008,step:.012,travel:2,accel:1,delay:.12,decel:2,
 rescue:.35,aux:600,drive:8000,capacity:600,protected:120,charge:300,wait:300
})
export function site06(d,i,y){
 if(![1,-1].includes(d)||![0,1].includes(i)||!levels.includes(y))throw Error('06 · 未登记梯位')
 const scale=i?.85:1,plane=prefix(d)+y
 const u=z=>+(z*scale+(i?.34:0)).toFixed(5)
 return {d,i,y,x:hoists[i],plane,key:prefix(d)+(i?'B':''),center:u(4.4),inside:u(2.43),
  outside:u(6.37),width:2.34,depth:+(3.54*scale).toFixed(3),outer:2.37,throat:1.98}
}
export function clearance06(m,v={},g=profile){
 const c=rating06,{offset=0,level=0,sill=0,kg=c.payload,speed=c.creep,delay=c.lag,brake=c.brake}=v
 const stop=stopDistance(speed,delay,brake)
 const side=(m.width-g.side)/2-Math.abs(offset)-c.leaf
 const outer=(m.outer-g.side)/2-Math.abs(offset)-c.leaf
 const single=(m.throat-g.width)/2-Math.abs(offset)-c.leaf
 const swing=(g.turn-g.swing)/2-Math.abs(offset)
 const reserve=(m.depth-g.fold)/2-c.sill-c.leaf-c.alignment-stop
 const ok=[offset,level,sill,kg,speed,delay,brake].every(Number.isFinite)&&
  [side,outer,single,swing,reserve,stop].every(n=>Number.isFinite(n)&&n>1e-9)&&
  Math.abs(level)<=c.level&&Math.abs(sill)+Math.abs(level)<=c.step&&Math.abs(offset)<=c.sideLimit&&
  speed>0&&speed<=c.creep&&delay>=0&&delay<=c.lag&&brake>=c.brake&&kg>=c.base&&kg<=c.payload&&
  g.side>=profile.side&&g.fold>=profile.fold&&g.width>=profile.width&&g.swing>=profile.swing&&g.turn<=profile.turn
 return {ok,stop,side,outer,single,swing,reserve,end:m.depth-g.end,parallel:m.throat-g.side}
}
export const bound06=x=>Math.min(1,Math.max(0,x))
export const seconds06=(h,speed=rating06.travel)=>Math.max(1.5*h/speed,Math.sqrt(6*h/rating06.accel),.01)
export function motion06(from,to,t,duration){
 const u=bound06(t/duration)
 return {y:u>=1?to:from+(to-from)*u*u*(3-2*u),speed:(to-from)*6*u*(1-u)/duration}
}
export const runout06=(v,c=rating06)=>stopDistance(Math.abs(v),c.delay,c.decel)
export function energy06(h,kg=rating06.payload,c=rating06){
 const watts=(c.tare+kg)*(c.gravity+c.accel)*c.rescue/c.efficiency+c.aux
 const time=seconds06(Math.abs(h),c.rescue)
 // Upper bound, including all auxiliary loads through the supervised wait.
 const wh=(watts*time+c.aux*c.wait)/3600
 return {time,watts,wh,ok:watts<=c.drive&&wh+c.protected<c.capacity&&kg<=c.payload&&kg>=c.base}
}
