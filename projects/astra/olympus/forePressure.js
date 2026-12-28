import {cabinKPa as P,oxygen} from './pressureSpec.js'
import {pressureVolume as V,partitions} from './foreStructure.js'

export const cleanAir=()=>({p:P,o:P*oxygen,smoke:0,signal:true})
export function breathable(a){
 return !!a?.signal&&Number.isFinite(a.p)&&Math.abs(a.p-P)<=.30000001&&
  Number.isFinite(a.o)&&a.o>=19.5&&a.o<=23.5&&Number.isFinite(a.smoke)&&a.smoke>=0&&a.smoke<.005
}
export const matched=(a,b)=>breathable(a)&&breathable(b)&&Math.abs(a.p-b.p)<=.30000001
export const frontNames={normal:'畅通',leak:'泄漏',smoke:'烟侵',repair:'封堵',purge:'排烟',fill:'回充',hold:'保压',ready:'待双确认'}
const fresh=(id,i)=>({...cleanAir(),id,i,x:partitions[i],volume:V,phase:'normal',timer:0,checked:false})
export function forePressure(dc,changed){
 const zones=[fresh('FZ',0),fresh('FA',1)],outside=[cleanAir(),cleanAir()]
 const state={jam:false,gas:0,lost:0,note:'前轴通行',pump:true}
 const active=a=>a.phase!=='normal'
 const busy=()=>zones.some(active)||state.jam||zones.some(a=>!breathable(a))
 const affected=i=>state.jam?zones:[zones[i]]
 const blocked=a=>active(a)||!breathable(a)
 const contains=(z,p)=>p?.plane==='axis'&&Math.abs(p.z)<=2.98&&p.x>=z.x-.48&&p.x<=z.x+20.48
 const unsafe=p=>zones.some(a=>blocked(a)&&contains(a,p))
 function obstruct(x,z){
  return Math.abs(z)<=1.25&&zones.some(a=>blocked(a)&&x>=a.x-.44&&x<=a.x+20.44)
 }
 function allowed(p,q){
  if(p.plane!=='axis'||q.plane!=='axis')return true
  if(Math.min(Math.abs(p.z),Math.abs(q.z))>1.25)return true
  return !zones.some(a=>blocked(a)&&Math.max(p.x,q.x)>=a.x-.43&&Math.min(p.x,q.x)<=a.x+20.43)
 }
 const sync=()=>{
  dc.s.foreActive=zones.some(active)
  dc.s.forePumping=zones.some(z=>['fill','purge'].includes(z.phase))
  dc.s.foreVoid=empty()
 }
 dc.s.foreStatus=()=>({zones:zones.map(z=>({...z})),...state})
 const note=(msg,ok=false)=>{state.note=msg;if(ok){sync();changed()}return ok}
 function control(i,k,people=[],moving=false){
  if(!zones[i])return false
  const group=affected(i),z=zones[i]
  if(group.some(a=>people.some(p=>contains(a,p)))||moving)return note('人员、门扇或担架占用，先清空')
  if(k==='jam'){
   if(zones.some(active))return note('须先完成损管')
   state.jam=!state.jam
   return note(state.jam?'X132 卡开 · 任一事件均隔离两段':'中闸复位',true)
  }
  if(k==='sensor'){
   if(!active(z))return false
   z.signal=!z.signal
   for(const a of group){a.checked=false;if(['hold','ready'].includes(a.phase)){a.phase='hold';a.timer=0}}
   return note(z.signal?'恢复采样，重新保压':'失联 · 禁止开闸',true)
  }
  if(k==='leak'||k==='smoke'){
   if(group.some(active)||dc.s.id)return note('请先解除原损管事件')
   for(const a of group){a.phase=k;a.timer=0;a.checked=false;if(k==='smoke')a.smoke=1}
   return note(group.map(a=>a.id).join(' + ')+' 已隔离 · 清点双舱',true)
  }
  if(k==='repair'&&group.every(a=>['leak','smoke'].includes(a.phase))){
   for(const a of group){a.phase=a.phase==='leak'?'repair':'purge';a.timer=0}
   return note('启动封堵或受控排烟',true)
  }
  if(!['check','release'].includes(k)||!dc.s.powered||
   !group.every(a=>a.phase==='ready'&&matched(a,outside[a.i])&&a.timer>=5))return note('未满足复压、验气和供电条件')
  if(k==='check'){
   for(const a of group)a.checked=true
   return note('已复核 · 仍保持闭锁，请二次确认',true)
  }
  if(group.some(a=>!a.checked))return note('先复核，再确认复通')
  for(const a of group)Object.assign(a,{phase:'normal',checked:false,timer:0})
  return note('人工复通完成',true)
 }
 // Isothermal 101 kPa equivalents, shared with DC. Exhaust is never credited.
 function take(n){
  const amount=Math.max(0,Math.min(dc.s.gas,n))
  dc.s.gas-=amount;state.gas+=amount
  return amount
 }
 function lose(n){dc.s.exhaust+=n;state.lost+=n}
 function change(z,value){
  const amount=(value-z.p)*V/P
  if(amount<0){lose(-amount);z.p=value}
  else z.p=Math.min(P,z.p+take(amount)*P/V)
  if(Math.abs(z.p-P)<1e-8)z.p=P
  z.o=z.p*oxygen
 }
 // Advance in bounded steps to preserve leak, fill and dwell under large clock jumps.
 function advance(dt){
  if(!zones.some(active))return
  for(let t=dt;t>1e-8;t-=.25){
   const h=Math.min(.25,t)
   for(const z of zones){
    if(!active(z))continue
    const power=dc.s.powered&&state.pump
    if(!power||!breathable(z)){
     z.checked=false
     if(z.phase==='ready'){z.phase='hold';changed()}
    }
    if(z.phase==='leak'||z.phase==='repair'){
     change(z,Math.max(4,z.p*Math.exp(-.098*h)))
     if(z.phase==='repair'&&power&&(z.timer+=h)>=4){z.phase='fill';z.timer=0}
    }else if(z.phase==='fill'&&power){
     change(z,Math.min(P,z.p+3*h))
     if(z.p===P)z.phase='hold'
    }else if(z.phase==='purge'&&power){
     const m=take(h*V/5)
     lose(m);z.smoke*=Math.exp(-m/V)
     if(z.smoke<=Math.exp(-6)+1e-10)z.phase='hold'
    }else if(z.phase==='hold'){
     z.timer=power&&matched(z,outside[z.i])?z.timer+h:0
     if(z.timer>=5){z.phase='ready';changed()}
    }
   }
   if(zones.every(a=>!active(a)||a.phase==='ready'))break
  }
  sync()
 }
 const empty=()=>zones.reduce((v,z)=>v+(P-z.p)*V/P,0)
 const closed=x=>zones.some(z=>blocked(z)&&(z.x===x||z.x+20===x))&&!(x===132&&state.jam)
 return {zones,outside,state,control,advance,unsafe,obstruct,allowed,empty,busy,closed,blocked,take,lose}
}
