// Read-only engineering screen. Never accesses a save or advances the active ship.
import {ratings as R,demands} from '../../olympus/powerSpec.js'
export const round=(n,p=3)=>Number(n.toFixed(p))
export const clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n))
export const base={rings:2,zeus:42,athena:24}
const d=demands(base)
const sum=q=>Object.values(q).reduce((a,b)=>a+b,0)
export const budget=R.fuelMJ*R.efficiency,backup=R.auxFuelMJ*R.auxEfficiency
export const idle=round(sum(d)+.16,6),critical=round(d.life+d.crew+d.pump+.13,6)
export const floor=budget/777600
export const work=[
 ['医疗和工蚁',.0029,1440],['升降',.48,30],['气闸',.35,12],
 ['净水作业',.38,60],['B1 回运',.48,30],['辅泵预扣',.16,180]]
// Proposed day envelope, extra energy reserved uniformly. Not a measured duty cycle.
export const daily=work.reduce((a,[,mw,m])=>a+mw*m*60,0)
export const service=round(idle+daily/86400,6),shore=1.4
export const direct=budget/service/3600
export const emergency=critical+.0009+.04
export const bridge=backup/emergency/3600
export const need=service*777600-budget
export const minFeed=need/604800
export const shoreMJ=shore*604800
export const policies=[
 {code:'A',source:0,period:0,mw:idle,cut:budget/idle/3600,hold:0},
 {code:'B',source:0,period:0,mw:service,cut:direct,hold:bridge},
 {code:'C',source:shore,period:168,mw:service,cut:(budget+shoreMJ)/service/3600,hold:bridge},
 {code:'C−',source:shore,period:96,mw:service,cut:(budget+shore*96*3600)/service/3600,hold:bridge}]
export function power(k,h){
 const {mw,source,period,cut,hold}=policies[k]
 const fetch=source*Math.min(h,period)*3600
 const delta=budget+fetch-mw*h*3600
 const aux=Math.max(0,h-cut)
 const live=aux===0
 const end=hold||backup/critical/3600
 return {mw,fetch,delta,main:Math.max(0,delta),aux:Math.max(0,backup-aux*3600*(hold?emergency:critical)),cut,hold,
  stage:live?'主供':aux>=end?'待援':hold?'应急保水':'仅保安',
  water:live||aux<hold,life:live||aux<end,admit:delta>=0}
}
// Nine-day demand and conditional unbroken water balance (the real queue is replayed in verify.mjs).
export function living(h,n=13,rate=.8){
 const d=n*h/24
 const draw=12*d,late=12*n*Math.min(h,24)/24*rate,returned=Math.max(0,draw*rate-late)
 return {draw,late,returned,water:432+returned-draw,oxygen:112-.84*d,food:96-.72*d,space:54-.38*d,tail:draw*(1-rate)}
}
export const seat={x:25.04,z:-4.68,w:1.40,d:.86,h:2.48,stroke:.70,stand:-3.05,clear:1.05}
export const tank={each:180,limit:162,seal:324,r:.19,height:1.6}
// Amounts are gram integers. Deliberately independent of medical, pilot & real inventory.
export function order(id='W05-α/01'){
 return {id,lot:15000,locked:0,transit:0,lab:0,retain:0,tail:0,accepted:0,quarantine:0,state:0,sign:'',hold:false,revision:0}
}
export const mass=a=>['lot','locked','transit','lab','retain','tail','accepted','quarantine'].reduce((s,k)=>s+a[k],0)
export function move(a,event,{id=a.id,revision=a.revision,free=4900,sealed=4950,route=true,quality=true,role=true,main=true}={}){
 const b=structuredClone(a)
 if(!id||id!==a.id||revision!==a.revision||!main||a.hold||a.sign||!Number.isInteger(free)||!Number.isInteger(sealed))return a
 if(event==='reserve'&&a.state===0&&a.lot>=5000&&free>=4900&&sealed>=4950&&route){
  b.lot-=5000;b.locked=5000;b.state=1
 }else if(event==='sample'&&a.state===1&&a.locked===5000&&sealed>=4950){
  b.locked=0;b.retain=50;b.tail=50;b.lab=4900;b.state=2
 }else if(event==='release'&&a.state===2&&quality&&role&&route&&free>=4900&&sealed>=4950){
  b.transit=b.lab;b.lab=0;b.state=3
 }else if(event==='receive'&&a.state===3&&a.transit===4900&&quality&&role&&route&&free>=4900){
  b.accepted=b.transit;b.transit=0;b.state=4;b.sign=id
 }else if(event==='reject'&&[2,3].includes(a.state)&&sealed>=4950&&role){
  b.quarantine=b.transit+b.lab;b.transit=b.lab=0;b.state=5;b.sign=id+'-Q'
 }else return a
 b.revision++
 if(mass(b)!==15000)throw Error('未守恒')
 return b
}
export function timeline(k,u){
 let a=order()
 if(k===3)return a
 for(const [at,event] of [[10,'reserve'],[27,'sample'],[52,k===1?'reject':'release'],[90,'receive']]){
  if(u>=at)a=move(a,event)
  if(k===2&&u>=62&&event==='release')return {...a,hold:true}
 }
 return a
}
export const phase=a=>a.hold?'断电保位':['未发出','锁定来源','留样待检','密封在途','签收一次','隔离拒收'][a.state]
export const esc=()=>({clean:[seat.x,seat.z],grey:[-seat.x,seat.z],wall:seat.x-seat.w/2-24.06,wet:26.75-.815-seat.x-seat.w/2,dry:27.62-1.21-seat.x-seat.w/2,back:5.345+seat.z-seat.d/2,lane:-seat.z-seat.d/2-seat.stroke-1.8})
