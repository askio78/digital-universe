import {aligned03,limits03 as G,reserve03} from './evaSeal.js'
const sides=[1,-1]
export function evaControl(p,s,cells,geom,blocked,isolated,env){
 const {PORT,INNER,OUTER}=geom
 const bank=reserve03(env,cells,s)
 const at=d=>!s.flight&&!p.y&&!p.target&&Math.abs(p.x-PORT)<=1.16&&d*p.z>INNER-4
 const centered=()=>aligned03(p.x-PORT)
 const inside=d=>at(d)&&centered()&&p.z*d>INNER+G.threshold&&p.z*d<OUTER-G.threshold
 const pressureOK=c=>Number.isFinite(c.pressure)&&c.pressure>=0&&c.pressure<=101
 const valid=(c,d)=>!isolated(d)&&c.proof&&c.seal&&pressureOK(c)&&!(c.inner&&c.outer)
 const open=(d,leaf)=>{
  const c=cells[d],inner=leaf==='inner'
  return !!c&&valid(c,d)&&bank.online()&&!c.fault&&
   (c.request!=='out'||bank.main()&&!blocked())&&c.mode===(inner?'entry':'vacuum')&&
   c[leaf]===1&&c[inner?'outer':'inner']===0&&c.pressure===(inner?101:0)
 }
 const busy=d=>s.flight||s.armed||s.auto||(d?[d]:sides).some(k=>cells[k].mode!=='ready'||at(k)&&p.z*k>INNER-G.threshold)
 const occupied=(d,z)=>at(d)&&(Math.abs(p.z*d-z)<G.threshold||z===OUTER&&p.z*d>=z)||s.flight&&
   Math.abs(p.x-PORT)<1.16&&Math.abs(s.height)<1.22&&Math.abs(p.z*d-z)<G.threshold
 const reason=(msg,ok=false)=>{s.note=msg;return ok}
 const reset=c=>{c.request=c.fault='';c.ack=c.verified=c.priority=false;c.steady=0}
 function seal(c,mode){c.mode=mode;c.steady=0;c.verified=false}
 function halt(c,why){
  c.fault=why
  c.verified=c.ack=false;c.steady=0
  c.mode='hold'
 }
 function authorize(d=s.side){
  const c=cells[d]
  if(!c||!at(d)||!centered()||d!==s.side||s.auto||!valid(c,d))return reason('须本人到场，核对本侧测压和门锁')
  const z=p.z*d
  if(z>=INNER-3&&z<=INNER-G.threshold&&c.mode==='ready'){
   if(s.armed||s.flight||!bank.online()||c.pressure!==101||c.outer||c.inner)return reason('外返优先 · 核对门压和供电')
   reset(c);c.mode='admit'
   return reason('本人已在内廊 · 开内门',true)
  }
  if(!inside(d))return reason('请站到两门之间的确认线，先离开门槛')
  if(open(d,'inner')&&!s.armed){
   if(blocked()||!bank.main()||!bank.online()||!c.pump)return reason('禁止新出舱 · 保留返舱')
   if(!bank.arm())return reason('储气或个人氧不足 · 先撤回内廊补给')
   s.expired=false
   s.ticket={id:++s.serial,from:d,start:s.t,out:false,returned:false,spent:s.spent}
   c.request='out';seal(c,'sealIn')
   return reason('本人确认出舱 · 关内门并抽气',true)
  }
  // Distress may withdraw permission to go out, never permission to
  // close a proven open outer door from inside the vestibule.
  if(s.armed&&c.mode==='vacuum'&&c.outer===1&&!c.inner&&c.pressure===0&&bank.online()){
   c.request='return';c.ack=true;seal(c,'sealOut')
   return reason('本人回舱 · 先锁外门，再复压',true)
  }
  if(c.mode==='verify'&&s.ticket&&c.pressure===101&&c.steady>=G.hold&&
    !c.outer&&!c.inner&&c.ack&&bank.online()){
   c.verified=true;c.mode='admit';s.ticket.verified=s.t
   return reason('本人已复核 101 kPa · 内门放行',true)
  }
  if(c.mode==='hold'&&!c.inner&&!c.outer&&bank.online()&&c.pump&&bank.canFill()){
   if(!s.armed&&c.pressure===101){reset(c);c.mode='admit';return reason('核验通过 · 返回内廊',true)}
   if(!s.armed)return false
   c.fault='';c.request='return';c.ack=true;seal(c,'fill')
   return reason('故障复核 · 仅允许回舰，复压后再确认',true)
  }
  return reason('未取得供电、供气、双锁与稳压证明')
 }
 // A change of destination cannot give away the last usable lock.
 // Charge a complete cycle for the alternative before parking this one.
 function retarget(d){
  const next=cells[d],prior=cells[-d]
  if(!s.flight||!s.ticket||!bank.online()||!valid(next,d)||!next.pump||
     !['ready','vacuum','hold'].includes(next.mode)||!['ready','vacuum','hold'].includes(prior.mode))
   return reason('暂不能换舷 · 保留原返舱口')
  if(!bank.enough(next)&&!bank.charge(bank.report().empty+G.volume*next.pressure/101))
   return reason('另一舷储气不足 · 保留原返舱口')
  return reason('已保留本次返舱气量',true)
 }
 function gate(c,d,k,end,h,next){
  if(!end&&occupied(d,k==='inner'?INNER:OUTER))return
  if(end){
   if(!bank.online()||!valid(c,d)||c.fault)return
   if(k==='inner'&&(c.outer||c.pressure!==101||c.request==='return'&&!c.verified))return
   if(k==='outer'&&(c.inner||c.pressure!==0||!s.armed))return
  }
  c[k]+=Math.sign(end-c[k])*Math.min(h*G.handle,Math.abs(end-c[k]))
  if(c[k]===end)c.mode=next
 }
 function handover(d,c){
  const q=s.ticket
  if(c.request==='return'&&q?.verified!=null&&!s.flight&&q.returned&&p.z*d<=INNER-G.threshold){
   if(!s.receipts.some(a=>a.id===q.id))s.receipts.push({id:q.id,from:q.from,to:d,out:q.depart,
    in:q.arrive,approved:q.verified,time:s.t,gas:s.spent-q.spent,overdue:s.expired})
   if(s.receipts.length>64)s.receipts.shift()
  }
  if(c.request==='return'){s.armed=false;s.ticket=null}
  reset(c)
 }
 function step(c,d,h){
  const powered=bank.online(),local=at(d)
  const ingress=s.flight&&s.target===d
  const sealed=!c.inner&&!c.outer
  const returning=c.request==='return'
  if(c.mode==='ready'){
   if(!ingress||!s.armed||!powered||!valid(c,d)||!c.pump)return
   if(!bank.enough(c)&&!bank.charge(bank.report().empty+G.volume))return
   c.priority=true;c.request='receive';c.mode='pump'
  }
  if(c.mode==='entry'&&(!local||returning&&p.z*d<=INNER-G.threshold))c.mode='shut'
  if(c.mode==='vacuum'&&!local&&!ingress)c.mode='park'
  if(c.mode==='hold'){
   const inward=s.flight&&d===s.target&&p.z*d<OUTER&&p.z*d>=INNER&&Math.abs(s.height)<.1&&centered()
   if(c.outer)gate(c,d,'outer',0,h,'hold')
   if(c.inner)gate(c,d,'inner',0,h,'hold')
   // Empty lock recovery is automatic only to a sealed standby or to
   // service the actual external returnee. A rider must confirm locally.
   if(!inward&&(!local||d*p.z<=INNER-G.threshold)&&sealed&&valid(c,d)&&c.pump&&powered&&(ingress?bank.enough(c):bank.canFill())){
    c.fault=''
    if(ingress){c.request='receive';seal(c,'pump')}
    else{
     if(!s.flight&&s.armed&&c.request==='out')c.request='return'
     seal(c,c.pressure<101?'restore':'shut')
    }
   }
   return
  }
  if(!valid(c,d)||!powered||!c.pump&&['pump','fill','restore','release'].includes(c.mode)){
   if(c.mode==='shut'){
    gate(c,d,'inner',0,h,'ready');if(c.mode==='ready')handover(d,c)
    return
   }
   halt(c,!powered?'保安电源中断':!valid(c,d)?'气密、测压或门锁失证':'复压机组失效')
   return
  }
  if(c.request==='out'&&(!bank.main()||blocked())&&!s.flight&&local){
   halt(c,'出舱条件中断 · 仅准撤回');return
  }
  switch(c.mode){
   case 'admit':gate(c,d,'inner',1,h,'entry');break
   case 'shut':gate(c,d,'inner',0,h,'ready');if(c.mode==='ready')handover(d,c);break
   case 'sealIn':gate(c,d,'inner',0,h,'pump');break
   case 'pump':
    if(!bank.enough(c)||!bank.change(c,-G.rate*h)){halt(c,'请先保证返舱气量');break}
    if(c.pressure===0)c.mode='release'
    break
   case 'release':gate(c,d,'outer',1,h,'vacuum');break
   case 'sealOut':gate(c,d,'outer',0,h,'fill');break
   case 'park':gate(c,d,'outer',0,h,'restore');break
   case 'fill':case 'restore':
    if(!bank.change(c,G.rate*h)){halt(c,'回充中断 · 原位待援');break}
    if(c.pressure===101){
     if(c.mode==='restore'){reset(c);c.mode='ready'}
     else if(s.ticket?.out){c.mode='verify';c.steady=0}
     else {c.verified=true;c.mode='admit'}
    }
    break
   case 'verify':
    if(!inside(d)||c.pressure!==101||!sealed){c.steady=0;break}
    c.steady=Math.min(G.hold,c.steady+h);break
  }
 }
 function cycle(dt){
  if(!(dt>0&&Number.isFinite(dt)))return
  if(!busy()&&Object.values(cells).every(c=>!c.inner&&!c.outer)&&!bank.report().reserve){s.t+=dt;return}
  for(let left=dt;left>1e-8;left-=.05){
   const h=Math.min(left,.05)
   s.t+=h
   bank.breathe(h,s.flight||s.armed&&sides.some(d=>at(d)&&cells[d].pressure<101))
   for(const d of sides)step(cells[d],d,h)
   bank.release()
  }
 }
 function status(){
  return {...bank.report(),ticket:s.ticket&&{...s.ticket},expired:s.expired,returned:s.receipts.length,
   ports:sides.map(d=>({side:d,...cells[d]}))}
 }
 const api={open,authorize,retarget,cycle,bank,status,busy,inside}
 if(env.dc)env.dc.air03=api
 return api
}
