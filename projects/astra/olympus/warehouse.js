import * as T from 'three'
import {ease} from './terrain.js'

export const stocked=118,storageKey='olympus.r02.training.v1'
const code=['W','M','R'],colors=[0x53d5ff,0xe9bd75,0xff7845]
const V=(...p)=>new T.Vector3(...p)

const slot=(kind,i)=>({
 kind,i,name:code[kind]+'-'+String(i+1).padStart(2,'0'),
 x:(kind===2?1:-1)*(1.26+.735*(i%3)),
 y:(kind===0?1.08:kind===1?-.36:1.08)-.72*Math.floor(i/3)
})
// One pair per receipt. Counts and masses are derived, never incremented on seek.
export function shelves(rows,sector,lane){
 const counts=[0,0,0],stored=[],occupied=new Set()
 for(const row of rows)if(row.sector===sector){
  if(!row.retired){
   const kind=row.lane<0?0:1
   const i=row.bin??counts[kind]
   if(!row.issued)stored.push(slot(kind,i))
   counts[kind]++
   if(!kind)occupied.add(i)
  }
  const index=counts[2]++
  // Keep the original socket reserved until the matching receipt is archived.
  if(!row.residueAt)stored.push(slot(2,index))
 }
 const kind=lane<0?0:1
 let free=0
 while(occupied.has(free))free++
 return {stored,full:counts[kind]>=6||counts[2]>=12,
  targets:[slot(kind,kind?counts[kind]:free),slot(2,counts[2])]}
}
export const waterFull=rows=>Array.from({length:8},(_,i)=>i+1).every(id=>shelves(rows,id,-1).full)
// Keep each receipt at its original address. A tank returned after receipt N
// can supply a free bin only to batches N+1 and later.
export function waterBin(rows,sector){
 const used=new Set(rows.filter(r=>r.lane===-1&&r.sector===sector&&(!r.retired||r.retired>rows.length)).map(r=>r.bin))
 let i=0
 while(used.has(i))i++
 if(i>=6)throw Error('净水货架已满')
 return i
}
export const available=row=>(row.product/10)-(row.sent?.reduce((n,v)=>n+v,0)||0)
export function balance(rows){
 const total=[0,0,0]
 for(const row of rows){
  if(!row.issued)total[row.lane<0?0:1]+=Math.round(available(row)*10)
  if(!row.residueAt)total[2]+=row.tail??(160-row.product)
 }
 return total.map(n=>n/10)
}
export function receive(rows,row){
 if(rows.some(r=>r.id===row.id))return rows
 if(!row.id||!Number.isInteger(row.sector)||row.sector<1||row.sector>8||
  ![-1,1].includes(row.lane)||!Number.isInteger(row.product)||row.product<0||row.product>160||
  shelves(rows,row.sector,row.lane).full)throw Error('货位或批次无效')
 return [...rows,row]
}
export function transferPlan(t,lane,targets){
 const r=(a,b)=>ease((t-106-a)/(b-a))
 const extension=r(.55,2.65),turn=lane*Math.PI/2*r(2.65,4.55)
 const cross=r(4.65,7.45),raise=r(7.45,9),push=r(9,10.9),locked=r(10.9,12)
 const phase=t<106.55?'解锁接收座':t<108.65?'移出双盘':t<110.65?'转台调平':t<113.45?'分轨横移':t<115?'升降对位':t<116.9?'推入货架':t<118?'锁定货位':'双盘就位'
 return {turn,extension,phase,locked,cross,push,positions:targets.map((s,i)=>{
  const p=V(0,i ? .33:-.33,2.65*extension)
  p.x+=s.x*cross;p.y+=(s.y-(i ? .33:-.33))*raise;p.z-=push*1.12
  return p
 })}
}

export function warehouse({root,node,box,disc,label,grey,white,metal,ink,orange,cyan}){
 const room=node(root,'R02 / 后环总仓')
 const rack=node(room,'分类货架')
 for(const sign of [-1,1]){
  box(room,grey,0,sign*1.95,2.10,6.85,.126,2.03)
  box(room,metal,sign*2.02,0,1.04,2.78,3.81,.138)
  for(const y of [-1.815,1.815])box(room,cyan,sign*2.02,y,1.123,2.32,.022,.019)
 }
 const lifts=[],bins=new Map()
 for(const sign of [-1,1]){
  const x=sign*1.995
  box(rack,ink,x,0,1.15,2.28,3.22,.085)
  for(let j=0;j<4;j++){
   const u=sign*(.8925+j*.735)
   box(rack,grey,u,0,1.52,.065,2.98,.707)
   box(rack,metal,u,0,1.878,.041,2.98,.018)
  }
  for(let j=0;j<5;j++)box(rack,grey,x,1.44-j*.72,1.52,2.28,.065,.75)
  box(rack,white,x,1.631,1.52,2.29,.265,.795,.024)
  label(rack,sign<0?'01   /   H2O + ORE':'02   /   RESIDUE',x,1.63,1.922,1.64,.193)
  for(let j=0;j<12;j++){
   const a=slot(sign>0?2:j<6?0:1,sign>0?j:j%6)
   const g=node(rack,a.name,V(a.x,a.y,1.53))
   for(const side of [-1,1])box(g,metal,side*.254,-.302,0,.059,.052,.43)
   box(g,colors[a.kind],0,-.362,.369,.676,.052,.018)
   label(g,a.name,0,-.36,.382,.21,.055)
   const signal=box(g,cyan,.273,-.358,.383,.088,.021,.012)
   const load=node(g,'在库 / '+a.name)
   box(load,metal,0,-.293,0,.58,.064,.468)
   if(a.kind===0){
    disc(load,0x368ab5,0,-.038,0,.16,.395)
    for(const y of [-.229,.16])disc(load,white,0,y,0,.177,.058)
    disc(load,cyan,0,.11,0,.164,.022)
   }else{
    box(load,a.kind===1?0xb5a283:orange,0,-.085,0,.427,.349,.314,.018)
    for(const k of [-1,1])box(load,ink,k*.133,-.085,0,.034,.357,.326)
   }
   bins.set(a.name,{g,load,signal})
  }
  const mast=node(room,'分仓升降机')
  box(mast,metal,sign*.315,0,2.99,.066,3.81,.107)
  for(const y of [-1.89,1.89])box(mast,orange,sign*.315,y,2.99,.265,.148,.194)
  const fork=node(mast,'伸缩货叉')
  box(fork,grey,0,-.276,2.99,.655,.105,.095)
  const tines=[-1,1].map(j=>box(fork,metal,j*.155,-.294,2.65,.061,.031,.66))
  const tray=node(fork,'锁固托盘')
  box(tray,grey,0,-.258,0,.566,.044,.461)
  box(tray,orange,0,-.251,.233,.51,.034,.012)
  lifts.push({mast,fork,tines,tray})
 }
 for(const y of [-1.89,1.89]){
  box(room,ink,0,y,2.99,6.94,.183,.135)
  box(room,cyan,0,y,3.063,6.75,.021,.015)
 }
 for(const s of [-1,1]){
  box(room,grey,s*3.436,0,2.04,.13,3.93,2.07)
  box(room,orange,s*3.436,0,3.081,.103,2.83,.021)
 }
 const motor=node(root,'总仓 / 双盘回转台')
 const rail=node(root,'总仓 / 进料导轨')
 for(const j of [-1,1]){
  box(rail,metal,j*.452,-.085,1.33,.066,.101,2.64)
  const pivot=node(motor,'货盘调平轴',V(j*.33,.16,0))
  const hub=disc(pivot,orange,0,0,-.274,.191,.089)
  hub.rotation.x=Math.PI/2
  box(pivot,grey,0,-.223,0,.493,.089,.492)
  box(pivot,metal,0,-.096,-.257,.13,.261,.069)
 }
 box(motor,grey,0,.15,-.349,1.26,.328,.08)
 const badge=node(room,'分区编号',V(0,1.6,1.72))
 const numbers=Array.from({length:8},(_,i)=>{
  const n=node(badge,'仓区 '+(i+1))
  label(n,'S / 0'+(i+1),0,0,0,1.13,.237)
  return n
 })
 return (q,t,center,plan,joined=false)=>{
  room.visible=rail.visible=motor.visible=t>=106&&!!q.k
  if(!room.visible)return
  if(joined)room.visible=false
  const p=transferPlan(t,q.k,plan.targets)
  room.position.copy(center);room.rotation.z=q.angle+q.k*Math.PI/2
  rail.position.copy(center);rail.rotation.z=q.angle
  motor.position.copy(center);motor.position.z+=2.65*p.extension
  motor.rotation.z=q.angle
  for(const part of motor.children)if(part.isGroup)part.rotation.z=p.turn
  motor.position.z-=1.96*ease((t-110.65)/1.12)
  numbers.forEach((n,i)=>n.visible=i+1===q.spoke)
  for(const [name,b] of bins){
   b.load.visible=plan.stored.some(s=>s.name===name)
   b.signal.visible=b.load.visible||plan.targets.some(s=>s.name===name)&&p.locked===1
  }
  lifts.forEach(({mast,fork,tines,tray},i)=>{
   const loc=p.positions[i]
   mast.position.x=loc.x+(i?1:-1)*2.34*(1-ease((t-106.55)/3.08))
   fork.position.y=loc.y
   tray.position.z=loc.z
   fork.visible=t>=109.65
   const pickup=1-ease((t-109.65)/.90)
   fork.position.y-=.056*pickup
   const stroke=p.push*(1-ease((t-117.1)/.9))
   for(const tine of tines){
    tine.scale.z=1+1.12*stroke/.66
    tine.position.z=2.65-.56*stroke
   }
  })
  return p
 }
}
