import {ward as w} from './medicalSpec.js'
// Battery in usable Wh. Values here are simulator budgets only.
// Mechanical rescue pair is one way. Never tie its exhaust to the ring.
export const wardWatts=Object.freeze({monitor:200,fan:450,lock:150,nominal:500,fraction:.8})
export function isolation(){
 const state={A:0,B:0,inner:0,outer:0,wh:400,fan:true,proof:true,sensor:true,
  pa:-15,online:true,powered:true,alarm:false,closed:4,occupied:false,manual:false,
  occupied04:'',dockProof:0,recovery04:0,rescue:0,cycles:0,fanHours:0,monitor:0,heatWh:0,water:16,waste:0,mobile:false,trip:false}
 const s=state,keys=['A','B','inner','outer']
 let visitor='',priority='',pin='',exit=false
 function person(d,z){
  visitor=pin=''
  if(d>39&&d<60&&z< -1.3){
   if(Math.abs(d-w.exit)<.63){
    if(z< -2.47&&z>=-4.64&&s.manual){visitor='inner';exit=true}
    if(z>=-2.47&&exit&&s.manual)visitor='outer'
    if(Math.abs(z+3.1)<.43)pin='inner'
    if(Math.abs(z+1.86)<.43)pin='outer'
   }
   for(const k of ['A','B']){
    if(Math.abs(w[k]-d)<1.36&&Math.abs(z+w.z)<1.05)visitor=k
    if(Math.abs(w[k]-d)<.44&&Math.abs(z+w.z)<.87)pin=k
   }
  }else if(exit&&z>=-1.3){exit=false;s.manual=false;s.rescue++}
 }
 const fresh=()=>s.powered&&s.fan&&s.sensor&&s.proof&&s.pa<=-10
 const ready=()=>fresh()&&!s.alarm&&!s.manual
 const sealed=()=>s.dockProof===0&&keys.every(k=>s[k]===0)
 // A mechanical latch retains the open leaf pair if a trolley is stranded
 // in the threshold. Confirm the other three pairs without crushing anyone.
 function protect04(k){
  if(k!=='A'&&k!=='B')k=''
  if(k!==s.occupied04)s.recovery04=0
  s.occupied04=k
 }
 const pinned=()=>s.occupied04&&s[s.occupied04]===1&&keys.every(k=>k===s.occupied04||!s[k])
 function advance(dt,bus=true){
  if(!(dt>0&&Number.isFinite(dt)))return
  s.dockProof=Math.max(0,s.dockProof-dt)
  s.online=bus&&!s.trip
  const energy=800*dt/3600,used=s.online?energy:Math.min(energy,s.wh)
  if(s.online)s.wh=Math.min(400,s.wh+100*dt/3600)
  else s.wh=Math.max(0,s.wh-used)
  s.heatWh+=used
  s.powered=used>=energy-1e-10
  if(s.occupied)s.monitor+=used*3600/800
  const air=s.powered&&s.fan
  if(air)s.fanHours+=dt/3600
  s.pa=air?Math.max(-15,s.pa-5*dt):Math.min(0,s.pa+10*dt)
  if(!s.powered||!s.fan||!s.proof||!s.sensor||!s.online)s.alarm=true
  let target=ready()?priority||(!s.occupied&&!s.mobile?visitor:''):s.manual&&['inner','outer'].includes(visitor)?visitor:''
  if(pin&&s[pin]>0)target=pin
  if(pinned())target=s.occupied04
  s.recovery04=pinned()&&s.online&&fresh()&&!pin?s.recovery04+dt:0
  if(target&&s[target]===0&&(!sealed()||s.closed<(target==='outer'?5:1.5)))target=''
  for(const k of keys){
   const prev=s[k]
   s[k]=Math.max(0,Math.min(1,prev+(k===target?1:-1)*dt*(s.manual?.65:1.6)))
   if(prev&&s[k]===0){s.cycles++;s.closed=0}
  }
  s.closed=sealed()?s.closed+dt:0
 }
 function ack(){
  if(!s.online||!fresh()||exit||pin)return false
  if(!(sealed()&&s.closed>=1.5)&&!(pinned()&&s.recovery04>=1.5))return false
  s.alarm=s.manual=false;return true
 }
 function rescue(){
  if(!sealed()||!s.alarm||priority||s.occupied04)return false
  s.manual=true;return true
 }
 function request(k){
  if(!['A','B'].includes(k)||!ready()||visitor&&visitor!==k)return false
  priority=k
  return s[k]===1
 }
 function rinse(){
  if(!ready()||!sealed()||s.water<1||s.waste>=16)return false
  s.water--;s.waste++;return true
 }
 return {state,ready,person,protect04,advance,sealed,ack,rescue,request,rinse,release(){priority=''},
  load:()=>s.trip?0:800+(s.wh<400?100:0)}
}
