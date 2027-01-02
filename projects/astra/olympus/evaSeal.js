// P01 / S01 share the existing damage-control banks. A load is an
// isothermal standard cubic metre at 101 kPa, as in pressure.js.
export const limits03=Object.freeze({pressure:101,volume:3.57*3.36*8.60,suit:900,minimum:180,
 halfWidth:.46,reach:.59,overhead:.20,boot:1.70,tracking:.06,guide:.23,
 lane:1.04,threshold:.94,clear:2.05,turn:39,rate:38,hold:.4,handle:1.20})
// Repeated 50 mm substeps near hull X161 accumulate fractions of a
// nanometre. The guide width remains the physical 230 mm limit.
export const aligned03=offset=>Math.abs(offset)<=limits03.guide+1e-12
export function cell03(){
 return {inner:0,outer:0,pressure:101,mode:'ready',proof:true,pump:true,seal:true,
   request:'',fault:'',steady:0,ack:false,verified:false,priority:false}
}
export function reserve03(env,stations,s){
 const G=limits03,b=env.dc?.s||{gas:2*6000,exhaust:0}
 b.evaReserve??=0;b.evaVoid??=0;b.evaOxygen??=G.suit
 const online=()=>!env.grid||!!env.grid.powered('crew')
 const main=()=>!env.grid||!!env.grid.main()
 const empty=()=>Object.values(stations).reduce((a,c)=>a+(101-c.pressure)/101*G.volume,0)
 const report=()=>({suit:b.evaOxygen,reserve:b.evaReserve,empty:b.evaVoid,spent:s.spent,gas:b.gas,
   main:main(),online:online(),used:s.oxygen,exhaust:s.exhaust})
 function charge(volume){
  if(![volume,b.evaReserve,b.gas].every(n=>Number.isFinite(n)&&n>=0))return false
  const need=volume-b.evaReserve
  if(need<=1e-7)return true
  if(!Number.isFinite(b.gas)||b.gas<need||!online()||!main())return false
  b.gas-=need;b.evaReserve+=need
  return true
 }
 // Do not vent another return vestibule until all deficient rooms
 // (including the selected one at full vacuum) can be filled again.
 const enough=c=>b.evaReserve+1e-7>=empty()+G.volume*c.pressure/101
 function arm(){
  if(!Number.isFinite(b.evaOxygen)||b.evaOxygen<G.minimum||!charge(G.volume*2))return false
  s.armed=true
  return true
 }
 function release(){
  if(s.flight||s.armed||Object.values(stations).some(c=>c.mode!=='ready'))return
  b.gas+=b.evaReserve;b.evaReserve=0
 }
 function breathe(h,exposed){
  if(!exposed)return
  const used=Math.min(h,b.evaOxygen)
  s.oxygen+=used;b.evaOxygen-=used
  if(!b.evaOxygen&&!s.expired){
   s.expired=true
   if(env.dc)b.overdue=(b.overdue||0)+1
  }
 }
 function change(c,dp){
  if(!Number.isFinite(dp)||!Number.isFinite(c.pressure)||!online()||c.inner||c.outer||!c.proof||!c.seal||!c.pump)return false
  const goal=Math.max(0,Math.min(101,c.pressure+dp))
  const gas=(goal-c.pressure)*G.volume/101
  if(gas>0){
   if(gas>b.evaReserve+1e-7)return false
   b.evaReserve=Math.max(0,b.evaReserve-gas);s.spent+=gas
  }else{
   s.exhaust-=gas;b.exhaust-=gas
  }
  c.pressure=goal;b.evaVoid=empty()
  return true
 }
 const canFill=()=>b.evaReserve+1e-7>=empty()
 const supply=()=>b.evaOxygen>0
 return {report,charge,supply,canFill,enough,main,online,release,arm,breathe,change}
}
