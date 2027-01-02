import {kit08,reserve08,sustain08} from './refugeSupply.js'
import {inShelter} from './hadesTransit.js'
import {cabinKPa as P,oxygen as O,compartments,qAt,crossAt,refuge,inThroat,inBuffer,
 activeGate,exitFor,gateTolerance,liftNames,liftAdvice,capacity} from './pressureSpec.js'

// Local isothermal gas model. Volumes are measured at 101 kPa, with an
// explicit feed bottles, exhaust meter and independent lock volumes.
const approach=(a,b,d)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),d)
const snap=a=>Math.abs(a)<1e-9?0:a
const lockVolume=g=>g.length*g.width*2.7 // effective clear height between sill and header
const kindName={leak:'局部失压',fire:'火警烟气',isolate:'预防隔离'}
export const phaseNames={normal:'气密正常',seal:'关闭隔离闸',leak:'失压隔离',fire:'火警隔离',isolate:'预防隔离',
 repair:'封堵检修',fight:'灭火排烟',fill:'补气复压',test:'保压检漏',ready:'等待人工复通',opening:'解除隔离'}
export const lockNames={shut:'双门封闭',match:'内侧均压',enter:'进入缓冲舱',standby:'等待再次接近',close:'关闭区侧闸',
 clean:'换气复压',exit:'向安全区撤离',reset:'封闭外闸',open:'正常通行'}
export const cleanAir=(p,frac,smoke)=>Math.abs(P-p)<=.3&&frac*p>=19.5&&frac*p<=23.5&&smoke<.005
function chamber(geom){
 return {volume:lockVolume(geom),a:1,b:1,pressure:P,smoke:0,oxygen:O,mode:'open'}
}
const fresh=z=>({id:z.id,p:P,frac:O,smoke:0,temp:293,phase:'normal',timer:0,kind:'',gates:z.gates.map(g=>z.id==='G01'?{...chamber(g),a:0,b:0}:chamber(g)),primary:1})

export function pressure(fit,gaia=false){
 let zones=compartments(fit,gaia)
 const zonesById=new Map(zones.map(z=>[z.id,fresh(z)]))
 const s={time:0,revision:0,id:'',lifts:new Map(),events:[],history:[],rescued:0,overdue:0,cycles:0,
  shelter:kit08(),
  masked:false,mask:900,evaOxygen:900,evaReserve:0,evaVoid:0,gas:capacity,exhaust:0,external:0,powered:true}
 let sample=0
 const zone=id=>zones.find(q=>q.id===(id??s.id))
 const state=id=>zonesById.get(id??s.id)
 const busy=()=>!!api.bypass?.locked||!!s.id||!!s.lifts.size||!!s.bridgeBusy?.()
 const failed=id=>s.lifts.has(id)
 const inside=p=>!!p&&refuge(zone(),p)
 function note(message){
  s.events.unshift({time:s.time,message})
  if(s.events.length>24)s.events.pop()
 }
 function refit(value){
  if(value===fit)return
  fit=value;zones=compartments(fit,gaia);s.rezone?.();s.revision++
 }
 function balance(){
  const t=state()
  const empty=t?(P-t.p)/P*zone().volume+(t.id==='BR'&&s.carried?0:t.gates.reduce((n,g)=>n+(P-g.pressure)/P*g.volume,0)):0
  return capacity+s.external-s.gas-(s.bridgeGas||0)-s.evaReserve+s.evaVoid+empty+(s.foreVoid||0)-s.exhaust
 }
 function blocked(id,p){
  const z=zone(id)
  if(!z)return '未知气密区'
  if(z.air&&api.air03?.busy(z.air))return '03 · 外返优先，等待人员和气闸回到安全侧'
  const busy05=api.refuge?.block(id)||api.bypass?.block(id)
  if(busy05)return busy05
  if(s.foreActive)return '请先完成前轴隔离与复通'
  if(s.id)return '请先完成 '+s.id+' 的隔离与复通'
  if(!s.powered)return '须先恢复保安电源'
  if(s.mask<600)return '个人氧不足 10 分钟 · 请先换瓶'
  if(s.gas<z.volume+2*z.gates.reduce((n,g)=>n+lockVolume(g),0)+60)return '储气不足 · 请先更换气瓶组'
  if(id==='G01'&&(p?.plane==='hades'||api.refuge?.below())&&reserve08(s.shelter).low)return '避难保障不足 10 分钟 · 请先换装'
  if(p&&(inBuffer(z,p,gateTolerance+.13)||z.primary&&inThroat(z.primary,p,.84)))return '门槛有人 · 请离开双门缓冲区'
  return ''
 }
 function isolate(id,kind,p){
  if(!Object.hasOwn(kindName,kind)||blocked(id,p))return false
  s.id=id;s.revision++;s.masked=inside(p)
  if(id==='G01'&&(p?.plane==='hades'||api.refuge?.below())){
   Object.assign(s.shelter,{active:true,beacon:true,inside:inShelter(p),expired:false,people:api.refuge?.count()||1})
   note('G01 两井上口已锁闭 · 下层独立救援信标发出')
  }
  s.history=[];sample=s.time
  const t=state()
  Object.assign(t,{phase:'seal',timer:0,kind})
  for(const g of t.gates)g.mode='shut'
  note(id+' · '+kindName[kind]+'，封闭边界')
  if(s.masked)note('区内有人 · 个人应急供氧接通')
  return true
 }
 function fail(id){
  if(!Object.hasOwn(liftNames,id)||failed(id)||id==='HAD'&&api.refuge?.boarding())return false
  s.lifts.set(id,{timer:0,testing:false});s.revision++
  note(liftNames[id]+'故障 · '+liftAdvice(s.lifts,id))
  return true
 }
 function fixLift(id){
  const t=s.lifts.get(id)
  if(!t||t.testing||!s.powered)return false
  const l=api.lift06
  if(l?.s.site?.key===id&&l.s.armed&&l.s.phase!=='level')return false
  t.testing=true;t.timer=5;note(liftNames[id]+(l?.s.site?.key===id?' · 平层闭锁自检':' · 检修与空载自检'))
  return true
 }
 function repairBlock(p){
  if(!s.id)return '未隔离'
  if(s.id==='BR'&&s.bridgeOccupied?.())return '舰桥尚有人员或正在接应'
  if(s.id==='BR'&&s.windowBlock?.())return s.windowBlock()
  if(!s.powered)return '等待保安电源'
  if(inside(p)||s.masked)return '人员未撤出 · 请先通过缓冲舱'
  if(s.shelter.active&&!(api.refuge?.safe(p)??inShelter(p)))return '请先沿清洁廊进入四人避难位'
  const t=state()
  if(!['leak','isolate','fire'].includes(t.phase))return '等待隔离完成'
  if(t.gates.some(g=>g.a||g.b||g.mode!=='shut'))return '等待双闸封闭'
  return ''
 }
 function repair(p){
  if(repairBlock(p))return false
  const t=state()
  t.phase=t.kind==='fire'?'fight':'repair';t.timer=t.kind==='fire'?6:4
  note(t.id+' · '+phaseNames[t.phase]);return true
 }
 function unseal(p){
  const t=state()
  if(!t||!s.powered||s.shelter.active&&!(api.refuge?.safe(p)??inShelter(p))||inside(p)||s.masked||t.phase!=='ready'||!cleanAir(t.p,t.frac,t.smoke)
   ||t.gates.some(g=>g.a||g.b||!cleanAir(g.pressure,g.oxygen,g.smoke)))return false
  t.phase='opening';note(s.id+' · 人工确认开闸')
  return true
 }
 function refill(){
  if(s.id||s.evaReserve>0||s.evaVoid>0||api.air03?.busy()||api.refuge?.active()||!s.powered||s.gas>=capacity&&s.mask===900&&s.evaOxygen===900&&s.shelter.air===1800&&s.shelter.battery===3.6)return false
  const add=capacity-s.gas
  s.external+=add;s.gas=capacity;s.mask=s.evaOxygen=900
  Object.assign(s.shelter,kit08())
  note('外部换装 · 标准气 '+add.toFixed(1)+' m³，个人应急瓶更换')
  return true
 }
 // Charge only the gas physically delivered. Discharge is recorded, never
 // credited back as breathable air. Fire suppression uses a separate purge.
 function admit(amount){
  const actual=Math.min(s.gas,Math.max(0,amount))
  s.gas-=actual
  return actual
 }
 function fill(value,target,volume,rate,dt){
  const delta=approach(value,target,dt*rate)-value
  if(delta>0)return Math.min(target,value+admit(delta/P*volume)*P/volume)
  s.exhaust-=delta/P*volume
  return value+delta
 }
 function cycle(g,geom,t,p,dt,active){
  const R=geom.tolerance??gateTolerance
  const q=p?qAt(geom,p):Infinity
  const aligned=active&&Math.abs(crossAt(geom,p))<=geom.width/2+.15
  const occupied=active&&inThroat(geom,p,R)
  // The lock continues to breathe with the damaged side until B seats.
  if(g.b&&!g.a){
   g.pressure=fill(g.pressure,t.p,g.volume,54,dt)
   g.smoke=t.smoke;g.oxygen=t.frac
  }
  if(!s.powered)return
  const open=(k,on)=>g[k]=approach(g[k],Number(on),dt*1.65)
  const safe=()=>cleanAir(g.pressure,g.oxygen,g.smoke)
  switch(g.mode){
   case 'shut':
    // On a two-ended segment the unused, pre-equalized lock must also
    // purge after the occupant leaves by the opposite end.
    if(!s.masked&&(g.smoke||g.oxygen!==O||g.pressure<P-1e-7)){g.mode='clean';break}
    if(aligned&&s.masked&&q>=geom.length&&q<geom.length+2.55)g.mode='match'
    break
   case 'match':
    if(g.a)break
    g.pressure=fill(g.pressure,t.p,g.volume,54,dt)
    g.smoke=t.smoke;g.oxygen=t.frac
    if(Math.abs(g.pressure-t.p)<.05)g.mode='enter'
    break
   case 'enter':
    if(g.a)break
    g.pressure=fill(g.pressure,t.p,g.volume,54,dt)
    g.smoke=t.smoke;g.oxygen=t.frac
    open('b',true)
    if(occupied&&q<geom.length-R-.05&&q>=0)g.mode='close'
    else if(!occupied&&(!active||q>geom.length+3))g.mode='standby'
    break
   case 'standby':
    // If the evacuee stepped back, close without wasting another purge.
    // This also reserves enough gas to escape after repeated approaches.
    if(!open('b',false))g.mode='shut'
    break
   case 'close':
    if(occupied&&q>geom.length-R){g.mode='enter';break}
    if(!open('b',false)){g.mode='clean';note(t.id+' · 区侧闸闭合，缓冲舱换气')}
    break
   case 'clean':
    if(g.b)break
    g.pressure=fill(g.pressure,P,g.volume,29,dt)
    if(g.smoke||g.oxygen!==O){
     const next=approach(g.smoke,0,dt*.62)
     s.exhaust+=admit((g.smoke-next)*g.volume)
     g.smoke=next;g.oxygen=approach(g.oxygen,O,dt*.03)
    }
    if(safe()&&g.pressure>P-1e-7&&g.smoke===0&&g.oxygen===O)g.mode=occupied?'exit':'shut'
    break
   case 'exit':
    if(!g.b&&safe())open('a',true)
    if(!occupied){g.mode='reset';note(t.id+' · 人员越过安全门')}
    break
   case 'reset':
    if(!open('a',false)&&!open('b',false))g.mode='clean'
    break
  }
 }
 function load(){
  const t=state()
  let n=0
  if(t)n=['fill','fight'].includes(t.phase)||t.gates.some(g=>['clean','match'].includes(g.mode)) ? .28:.09
  if(s.lifts.size)n+=.08
  if(s.foreActive)n+=s.forePumping?.28:.09
  return n
 }
 function tick(dt,p,powered){
  s.time+=dt;s.powered=!!powered
  for(const [id,l] of s.lifts)if(l.testing&&powered){
   l.timer=Math.max(0,snap(l.timer-dt))
   if(!l.timer){s.lifts.delete(id);s.revision++;note(liftNames[id]+' · 检修通过')}
  }
  const t=state()
  if(!t)return
  const z=zone()
  if(s.shelter.active){
   // Independent 2 kW ventilation and distress beacon, rated with all
   // four seats occupied. No credit from the failed common gallery.
   const a=s.shelter,occupied=api.refuge?.safe(p)??inShelter(p)
   if(occupied&&!a.inside)note('四人避难位 · 到位并确认接警')
   a.inside=occupied
   const expired=a.expired,before=reserve08(a)
   sustain08(a,dt,api.refuge?.count()||a.people)
   const remaining=reserve08(a)
   if(!before.low&&remaining.low)note('HX-S · 保障不足 10 分钟')
   if(!before.urgent&&remaining.urgent)note('HX-S · 保障仅余 5 分钟')
   if(!expired&&a.expired){s.overdue++;note('避难保障超时 · 救援演练未通过，继续抢修')}
  }
  if(s.masked){
   if(p&&!inside(p)&&!(t.id==='BR'&&s.carried&&(s.carried()||p.plane!=='axis'||Math.abs(p.z)>1.2))){
    s.masked=false
    if(s.mask){s.rescued++;note(t.id+' · 已撤至安全侧')}
    else{s.overdue++;note(t.id+' · 已越界，供氧超时，撤离未通过')}
   }else{
    const before=s.mask
    if(!(t.id==='BR'&&s.sheltered?.()))s.mask=Math.max(0,s.mask-dt)
    if(before>120&&s.mask<=120)note('个人应急氧低 · 请立即撤离')
    if(before>0&&!s.mask)note('个人瓶已耗尽 · 立即撤往安全侧')
   }
  }
  if(t.phase==='seal'||t.phase==='opening'&&powered){
   const opening=t.phase==='opening'
   const v=approach(t.primary,Number(opening),dt*1.6)
   t.primary=v
   // G01 normally runs as interlocked proximity doors. On hand-back
   // leave both closed for crewWay to operate one at a time.
   for(const g of t.gates){
    const release=t.id==='G01'?0:v
    g.a=opening?release:Math.min(g.a,v)
    g.b=opening?release:Math.min(g.b,v)
   }
   if(v===Number(opening)){
    if(opening){
     if(s.shelter.active){
      if(!s.shelter.expired){if(!api.refuge?.active())s.rescued++;note('G01 保障恢复 · 待上层接收')}
      Object.assign(s.shelter,{active:false,inside:false,beacon:false})
     }
     note(t.id+' · 气密复通');s.id='';s.cycles++;s.revision++
     Object.assign(t,fresh(z));return
    }
    t.phase=t.kind;note(t.id+' · 双闸关闭，跨区供气切断')
   }
  }else if(t.phase==='leak'){
   const prev=t.p
   t.p=Math.max(4,t.p*Math.exp(-dt*.098))
   s.exhaust+=(prev-t.p)/P*z.volume
  }else if(t.phase==='fire'){
   t.smoke=Math.min(1,t.smoke+dt*.073)
   t.frac=Math.max(.15,t.frac-dt*.0045)
   t.temp=Math.min(355,t.temp+dt*4)
  }else if(powered){
   if(t.phase==='repair'||t.phase==='fight'){
    if(t.phase==='fight'){
     const f=Math.min(1,dt/t.timer)
     s.exhaust+=admit(t.smoke*f*z.volume*.32)
     t.smoke*=1-f;t.temp+=(293-t.temp)*f;t.frac+=(O-t.frac)*f
    }
    t.timer=Math.max(0,snap(t.timer-dt))
    if(!t.timer){t.phase='fill';note(t.id+' · 修复完成，受控补气')}
   }else if(t.phase==='fill'){
    t.p=fill(t.p,P,z.volume,Math.min(12,48000/z.volume),dt)
    if(t.p>=P-1e-7&&cleanAir(t.p,t.frac,t.smoke)){
     t.phase='test';t.timer=5;note(t.id+' · 保压检漏 5 s')
    }
   }else if(t.phase==='test'){
    if(!cleanAir(t.p,t.frac,t.smoke)){t.phase=t.kind;note(t.id+' · 保压失败，重新隔离')}
    else{
     t.timer=Math.max(0,snap(t.timer-dt))
     if(!t.timer){t.phase='ready';note(t.id+' · 复检通过，等待人工开闸')}
    }
   }
  }
  if(!(t.id==='BR'&&s.carried)&&!['seal','opening'].includes(t.phase)){
   for(const [i,g] of z.gates.entries())cycle(t.gates[i],g,t,p,dt,p?.plane===g.plane&&g===activeGate(z,p))
  }
  if(s.time>=sample){
   s.history.push([s.time,t.p,t.frac*t.p,t.smoke])
   if(s.history.length>121)s.history.shift()
   sample=s.time+.5
  }
 }
 function advance(dt,p,powered=true){
  if(!Number.isFinite(dt)||dt<=0)return
  while(dt>1e-9){
   const step=Math.min(dt,.1)
   tick(step,p,powered);dt-=step
  }
 }
 function snapshot(){
  return {mode:'simulation',shipSeconds:s.time,active:s.id,events:s.events.slice(),lifts:[...s.lifts.keys()],
   shelter:{...s.shelter},masked:s.masked,oxygenSeconds:s.mask,rescued:s.rescued,overdue:s.overdue,cycles:s.cycles,gasM3:s.gas,gasUsedM3:s.exhaust,eva03:api.air03?.status(),
   externalM3:s.external,balanceM3:balance(),front:s.foreStatus?.(),flagship:s.lockSnapshot?.(),zones:zones.map(z=>({...state(z.id),name:z.name,volume:z.volume,
    oxygenKPa:state(z.id).frac*state(z.id).p}))}
 }
 const api={s,get zones(){return zones},zone,state,inside,busy,refit,blocked,isolate,fail,failed,fixLift,repair,
  repairBlock,unseal,refill,advance,load,balance,snapshot,exit:p=>exitFor(zone(),p)}
 return api
}
