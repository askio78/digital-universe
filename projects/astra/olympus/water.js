import {restore11} from './stockLedger.js'
import {restoreForge} from './forgeLedger.js'
import {validateJob} from './oreCycle.js'
import {restoreOre} from './oreLedger.js'
import {restoreFlow} from './flowJobs.js'
import {restorePilot} from './pilotLedger.js'
import {restoreLine} from './crossLine.js'
import {accounts} from './recycling.js'
import {totals,request} from './delivery.js'
import {checkRecovery} from './recovery.js'
import {receive,waterBin,available} from './warehouse.js'
import {position,thrust} from './thrust.js'
import {cycleTime,sealTime} from './transferBay.js'
// Integer kilograms. Keep one shared inventory per module type, including while detached.
export const initial=()=>({cargo:0,ice:0,water:0,grey:0,loss:0,total:0})
// A 20 kg shipping unit is a reusable 4 kg case plus 16 kg from TK-01.
export function deposit(s,row){
 if(s.stock11?.trip)throw Error('11 · 在途原座锁定')
 if(s.ore?.box&&!s.ore.stock)throw Error('请先交接矿石来料')
 if(s.ice<16||row.lane!==-1||row.product!==150||typeof row.id!=='string'||row.id.length>64)throw Error('批次无效')
 const rows=s.r02||[],next=receive(rows,{...row,bin:waterBin(rows,row.sector)})
 if(next===rows)throw Error('重复入库')
 s.r02=next;s.ice-=16
}
export function decode(raw){
 const f=JSON.parse(raw)
 if(f?.schema!==(f?.stock11!==undefined?'olympus/water/7':f?.forge!==undefined?'olympus/water/6':f?.ore!==undefined?'olympus/water/5':f?.flow!==undefined?'olympus/water/4':f?.pilot!==undefined?'olympus/water/3':f?.bLine?.had!==undefined?'olympus/water/2':'olympus/water/1'))throw Error('不支持的库存格式')
 const s=initial()
 for(const k of Object.keys(s)){
  const n=f[k]
  if(!Number.isSafeInteger(n)||n<0||n>1e9)throw Error()
  s[k]=n
 }
 if(f.r02!==undefined){
  if(!Array.isArray(f.r02)||f.r02.length>96)throw Error()
  s.ice+=16*f.r02.filter(r=>r.lane===-1).length
  for(const raw of f.r02){
   const {id,sector,lane,product,sent,retired}=raw
   if(lane===1){
    if(!f.ore||s.r02?.some(r=>r.id===id))throw Error('矿石单据缺失')
    s.r02=receive(s.r02||[],raw)
    continue
   }
   const row={id,sector,lane,product}
   if(sent!==undefined){
    if(!Array.isArray(sent)||sent.length!==3||sent.some(n=>!Number.isInteger(n)||n<0)||sent.reduce((a,b)=>a+b,0)>15)throw Error('出库记录无效')
    row.sent=sent
   }
   if(retired!==undefined){
    if(!Number.isInteger(retired)||retired<=(s.r02?.length||0)||retired>f.r02.length||available(row)!==0)throw Error('空罐签收无效')
    row.retired=retired
   }
   deposit(s,row)
  }
 }
 const books=accounts(totals(s.r02||[]),f.loops,f.flow?.grey)
 if(f.recovered!==undefined){checkRecovery(books,f.recovered);s.recovered=f.recovered}
 if(f.loops)s.loops=f.loops
 if(f.order){
  const {id,to,kg}=f.order
  request(s.r02||[],id,to,kg,s.loops,f.flow?.grey)
  s.order={id,to,kg}
 }
 if(f.bLine!==undefined)s.bLine=restoreLine(s,f.bLine)
 if(f.pilot!==undefined)s.pilot=restorePilot(s,f.pilot)
 if(f.flow!==undefined)s.flow=restoreFlow(s,f.flow)
 if(f.ore!==undefined){
  s.ore=f.ore
  restoreOre(s,f.ore,validateJob)
 }
 if(f.forge!==undefined)s.forge=restoreForge(s,f.forge)
 if(f.stock11!==undefined)s.stock11=restore11(s,f.stock11)
 const waterCount=s.r02?.filter(r=>r.lane===-1).length||0
 if(![0,20].includes(s.cargo)||s.ice>100||(s.ice+16*waterCount)%10||s.water+s.grey>100||s.grey%10||
    s.total%20||s.total!==s.cargo+s.ice+s.water+s.grey+s.loss+16*waterCount)throw Error()
 return s
}
// Preserve a canonical order even if an order and a local cycle finish concurrently.
export const encode=({loops,order,recovered,r02,pilot,bLine,flow,ore,forge,stock11,...s})=>JSON.stringify({...s,
 bLine:bLine&&{loads:bLine.loads,trip:bLine.trip,had:bLine.had},pilot,r02:r02?.map(({bin,residueAt,issued,...r})=>r.lane===1?{...r,bin}:r),loops,recovered,order,flow,ore,forge,stock11,schema:stock11?'olympus/water/7':forge?'olympus/water/6':ore?'olympus/water/5':flow?'olympus/water/4':pilot?'olympus/water/3':bLine?.had?'olympus/water/2':'olympus/water/1'})
export function operations(s,slots,berthed){
 const tank=slots.includes('TK-01'),rack=slots.includes('FR-02')
 return {
  unload:!berthed?'请先回坞、停机并断电':!s.cargo?'艇上无样品':!tank?'需安装 TK-01':s.ice>80?'请先净化储罐水冰':'',
  purify:!tank||!rack?'需安装 TK-01 和 FR-02':s.ice<10?'储罐水冰不足':s.water+s.grey>90?'请先供水并回收':'',
  use:!rack?'需安装 FR-02':s.water<10?'水包不足':'',
  reclaim:!rack?'需安装 FR-02':s.grey<10?'灰水不足':s.water>91?'货架空间不足':''
 }
}
export function process(s,id,slots,berthed){
 if(operations(s,slots,berthed)[id]!=='')return false
 switch(id){
  case 'unload':s.ice+=s.cargo;s.cargo=0;break
  case 'purify':s.ice-=10;s.water+=10;break
  case 'use':s.water-=10;s.grey+=10;break
  case 'reclaim':s.grey-=10;s.water+=9;s.loss++;break
 }
 return true
}
export function expedition(f,s,ore=false){
 const m={recall:false,phase:'待命',t:0,duration:1}
 function set(phase,duration=1){Object.assign(m,{phase,duration,t:0})}
 function launch(){
  if(f.phase!=='自由飞行'||s.cargo||m.phase!=='待命')return
  const angle=Math.atan2(Math.sin(f.a),Math.cos(f.a))
  m.start={x:f.x,r:f.r,a:angle,bank:angle+Math.atan2(Math.sin(f.bank-f.a),Math.cos(f.bank-f.a))}
  set('前往冰体',Math.max(7,Math.abs(angle)*6,Math.abs(f.x-316)/42))
 }
 function act(){
  if(m.phase==='待命')launch()
  else if(m.phase==='抵达')set('扫描',4)
  else if(m.phase==='发现水冰'||m.phase==='发现矿脉')set('采集',cycleTime)
  else if(m.phase==='装载完成')set('待命')
 }
 function tick(dt){
  if(m.phase==='待命')return
  f.pulse=null
  const prev=position(f)
  thrust(f,prev,dt)
  if(m.recall){
   m.t=Math.max(0,m.t-dt/cycleTime)
   if(!m.t){m.recall=false;set('待命')}
   return
  }
  m.t=Math.min(1,m.t+dt/m.duration)
  if(m.phase==='前往冰体'){
   const v=m.t*m.t*(3-2*m.t),a=m.start
   f.x=316+(a.x-316)*(1-v);f.r=480+(a.r-480)*(1-v)
   f.a=a.a*(1-v);f.bank=a.bank*(1-v)
   thrust(f,prev,dt)
   if(m.t===1)set('抵达')
  }else if(m.phase==='扫描'&&m.t===1)set(ore?'发现矿脉':'发现水冰')
  else if(m.phase==='采集'&&m.t===1){
   s.cargo=20;s.total+=20;set('装载完成')
   return true
  }
 }
 function cancel(){
  if(m.phase!=='采集'){set('待命');return true}
  if(m.t*cycleTime<sealTime)m.recall=true
  return false
 }
 return {m,act,tick,cancel}
}
