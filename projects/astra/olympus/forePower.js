// Replacement bank in A, not a second allotment. Heat in MJ, cells in kWh.
// Standby electronics for the local locks are included in normal bay demand.
export const bankRating=Object.freeze({battery:6,hold:4.8,buffer:18})
export const duration=b=>Math.max(0,Math.floor(Math.min(b.cell*3600/b.hold,(b.buffer-b.heat)*1000/b.hold)+1e-7))
export function remaining(l){
 if(!l.breaker||!l.online)return 0
 return Math.max(0,Math.floor(Math.min((l.cell*3600-72)/.8,(4000-l.heat*1000-72)/.8)+1e-7))
}
const channel=()=>({fire:false,fuse:true,optic:true,tested:true,temperature:0,records:[]})
export function forePower(bays,grid,changed){
 const lines=[channel(),channel()]
 const local={failure:'',time:0,sequence:0}
 const data=i=>lines[i].optic&&!lines[i].fire&&lines[i].tested
 const supply=b=>!!(lines[b.i].fuse&&!lines[b.i].fire&&grid.main()&&grid.powered(b.feed))
 const cold=b=>!!(grid.pumps()&&grid.powered('pump')&&b.cold&&!lines[b.i].fire)
 const abnormal=()=>lines.some((a,i)=>!data(i)||!a.fuse||!bays[i].loop||!bays[i].short.breaker)
 const low=()=>bays.some(b=>duration(b)<1800||remaining(b.short)<300)
 function log(i,msg){
  const a=lines[i]
  a.records.unshift({event:++local.sequence,time:local.time,msg})
  a.records.length=Math.min(a.records.length,32)
  local.failure=bays[i].id+' · '+msg
  changed();return true
 }
 function command(i,k){
  const b=bays[i],a=lines[i]
  if(!b)return false
  const l=b.short
  if(k==='fire'&&!a.fire&&a.tested){
   a.fire=true;a.fuse=a.optic=a.tested=false;a.temperature=1
   b.trip=true;b.boost=0;b.mode=b.online&&b.loop&&duration(b)>0?'保安':'断电'
   return log(i,'本舷火区 · 熔断供电并封闭光路')
  }
  if(k==='fight'&&a.fire){
   a.fire=false
   return log(i,'灭火完成 · 保持两端断开，等待冷却')
  }
  if(k==='test'&&!a.fire&&!a.tested&&!a.temperature){
   a.tested=true
   return log(i,'绝缘、封堵和回路检查通过 · 仍断开')
  }
  if(k==='optic'&&a.tested&&!a.fire){
   a.optic=!a.optic
   return log(i,a.optic?'光路复通，重新采样':'光路中断，仅就地记录')
  }
  if(k==='fuse'&&a.tested&&!a.fire){
   a.fuse=!a.fuse
   if(!a.fuse)b.trip=true
   return log(i,a.fuse?'馈电恢复 · 禁止自动重启':'馈电切断，转本地保安')
  }
  if(k==='loop'&&b.i){
   b.loop=!b.loop
   if(!b.loop)b.trip=true
   return log(i,b.loop?'独立循环复位，热量保留':'独立循环泵停机')
  }
  if(k==='gate'&&!l.inner&&!l.outer&&!l.waiting.length&&!l.queue&&!l.drill&&!l.armed){
   l.breaker=!l.breaker
   return log(i,l.breaker?'救援闸复电 · 保留原余量':'本地救援闸保安电源隔离')
  }
  return false
 }
 function advance(b,dt){
  const l=b.short,a=lines[b.i],before=data(b.i),holdState=b.mode
  if(!b.i)local.time+=dt
  if(!a.fire&&a.temperature)a.temperature=Math.max(0,a.temperature-dt/18)
  const powered=supply(b),cooled=cold(b)||powered&&b.boost>0
  if(!powered||!cooled)b.trip=true
  const running=b.online&&!b.trip&&powered&&cooled
  // Independent pump is necessary to couple A to its local heat store.
  const protect=b.online&&!running&&(cooled||b.loop)&&(powered||b.cell>1e-8)&&
   (cooled||b.heat<b.buffer-1e-8)
  const heat=running?b.kw:protect?b.hold:0
  const work=!powered&&protect?Math.min(dt,b.cell*3600/b.hold,cooled?dt:(b.buffer-b.heat)*1000/b.hold):dt
  if(protect&&!powered)b.cell=Math.max(0,b.cell-b.hold*work/3600)
  if(powered&&b.cell<b.battery*.8)b.cell=Math.min(b.battery*.8,b.cell+dt*.9/3600)
  b.heat=Math.min(b.buffer,Math.max(0,b.heat+(heat*work-(cooled?b.cool*dt:0))/1000))
  b.temp=298+24*b.heat/b.buffer
  b.mode=!b.online?'停用':running?'运行':protect&&b.heat<b.buffer-1e-8&&(powered||b.cell>1e-8)?'保安':'断电'
  b.boost=Math.max(0,b.boost-dt)
  if(b.mode!==holdState&&!before)log(b.i,'离线留证 · '+b.mode)
  const was=l.online
  if(l.breaker){
   if(powered){
    l.cell=Math.min(.8,l.cell+dt*.45/3600)
    if(!cooled&&l.online)l.heat=Math.min(4,l.heat+dt*.0008)
   }else if(l.online){
    const seconds=Math.min(dt,l.cell*3600/.8,cooled?dt:(4-l.heat)*1000/.8)
    l.cell=Math.max(0,l.cell-.8*seconds/3600)
    l.heat+=.8*seconds/1000
   }
   if(cooled)l.heat=Math.max(0,l.heat-dt*.003)
  }
  l.online=l.breaker&&l.cell>1e-7&&l.heat<4-1e-7
  if(was!==l.online)log(b.i,l.online?'短闸保安恢复':'短闸断电闭锁')
 }
 function actuate(b,n){
  if(!n)return
  const l=b.short
  // Full inner/outer round trip = 12 kJ. Each completed leaf pair costs half.
  l.cell=Math.max(0,l.cell-n*6/3600)
  l.heat=Math.min(4,l.heat+n*.006)
  if(!l.cell||l.heat>=4){l.online=false;changed()}
 }
 function demand(){
  return Object.fromEntries(bays.map(b=>[b.feed,lines[b.i].fuse?
   (b.online?(b.trip?b.hold:b.kw):0)+Number(b.cell<b.battery*.8)+2*Number(b.boost>0)+
   (b.short.breaker&&b.short.cell<.8?.5:0):0]))
 }
 return {lines,local,data,supply,cold,abnormal,low,command,advance,actuate,demand}
}
