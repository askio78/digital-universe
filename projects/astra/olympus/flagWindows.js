import {bays,pressure as P,compound} from './flagSpec.js'
import {dtClose} from '../reviews/panorama-210/protection.js'
export const windowStatus={sound:'双层正常',outer:'外片失效',inner:'内片失效',probe:'测压失信',both:'贯穿失压'}
const move=(a,b,d)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),d)
export function flagWindows(dc){
 const cells=bays.map(b=>({name:b.name,kind:'sound',gap:P/2,travel:0,goal:0,test:0,blind:0,
  gas:b.w*b.h*compound.gap/2,volume:b.w*b.h*compound.gap,lost:0,added:0,initial:b.w*b.h*compound.gap/2}))
 let fed=true
 function shield(i,close){
  let ok=false
  for(const [j,c] of cells.entries())if((i===-1||i===j)&&!c.test&&(close||c.kind==='sound'&&dc.s.id!=='BR')){
   c.goal=Number(close);ok=true
  }
  return ok
 }
 function fault(i,kind,p){
  const c=cells[i]
  if(!c||!windowStatus[kind]||kind==='sound'||c.test||c.kind==='both')return false
  if(c.kind!=='sound'&&kind!=='both')return false
  // Reject an unsafe request to initiate a new drill before changing hardware.
  if(kind==='both'&&!dc.isolate('BR','leak',p))return false
  c.kind=kind;c.goal=1
  if(kind==='both')shield(-1,true)
  return true
 }
 function service(i){
  const c=cells[i]
  if(!fed||!c||c.test||c.kind==='sound'||c.travel!==1)return false
  if(c.kind==='both'&&(dc.s.masked||dc.s.id!=='BR'||dc.state().phase!=='leak'||dc.s.bridgeOccupied?.()))return false
  c.test=24;c.maintenance=true
  return true
 }
 function advance(dt,powered){
  fed=powered
  for(const c of cells){
   if(powered)c.travel=move(c.travel,c.goal,dt/dtClose)
   // A replaceable pressure blank is deployed before service. Armour never seals.
   if(c.test&&powered){
    c.test=Math.max(0,c.test-dt)
    c.blind=Math.max(0,Math.min(1,(24-c.test)/3,c.test/3))
   }
   let goal=c.kind==='outer'||c.kind==='both'?0:c.kind==='inner'?dc.state('BR').p:P/2
   if(c.maintenance&&c.test<=17)goal=P/2
   if(c.kind!=='probe'||c.maintenance){
    const v=move(c.gas,goal/P*c.volume,c.volume*dt*.4)
    if(v<c.gas)c.lost+=c.gas-v
    else c.added+=v-c.gas
    c.gas=v;c.gap=P*v/c.volume
   }else c.gap=null
   if(!c.test&&c.blind===0&&c.maintenance&&Math.abs(c.gap-P/2)<.01){
    c.kind='sound';c.maintenance=false
   }
   if(c.test)c.maintenance=true
  }
 }
 dc.s.windowBlock=()=>cells.some(c=>c.kind==='both')?'贯穿窗待封堵和分层保压':''
 const watts=()=>cells.reduce((n,c)=>n+12+Number(c.goal!==c.travel)*2100+Number(!!c.test)*820,0)
 const snapshot=()=>({fed,cells:cells.map(c=>({...c})),travel:cells.map(c=>c.travel),faults:cells.map(c=>c.kind)})
 return {cells,advance,shield,fault,service,watts,snapshot}
}
