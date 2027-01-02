// Two self-contained locks, breathing packs and sealed rescue carriers.
// Coordinates for *every* occupant use hull metres. No timers credit arrival.
import {foreCustody,grade02} from './foreCustody.js'
import {clearFloor} from './flagFloor.js'
import {design as D,gate,pressure as P} from './flagSpec.js'
import {breathable,cleanAir} from './forePressure.js'
const move=(x,y,t)=>x+Math.sign(y-x)*Math.min(t,Math.abs(y-x))
const entry=79+gate.near,exit=79+gate.far,mid=79+gate.mid
const keys=['entry','exit','side'],closed=l=>keys.every(k=>l[k]===0)
const maxGap=.435
const sideOf=p=>p.z>=0?1:-1
const at=(p,x,z,r=.35)=>p?.plane==='bridge'&&Math.hypot(p.x-x,p.z-z)<r
export const carrierPath=d=>{
 const x=d===1?154:158
 return [[mid,30,d*4.19],[mid,16,d*4.19],[mid,16,d*10],[x,16,d*10],[x,16,d*3.6],[x,0,d*3.6],[x,0,0]]
}
const supply=()=>({air:D.air,kwh:D.voltageHours,heat:0,oxygen:D.oxygenL,scrub:D.absorbL,
 exhaust:0,spent:0,seconds:0,expired:false})
function lane(d){
 const path=carrierPath(d)
 return {d,name:d>0?'左列 P':'右列 S',path,at:path[0].slice(),stop:path.at(-1)[0],
  entry:0,exit:0,side:0,p:P,smoke:0,valid:true,locked:false,cut:false,manual:false,
  post:'',permit:'',verified:0,queue:[],crossings:0,overload:false,owner:'',want:'',mode:'shut',delay:0,feed:true,receiver:cleanAir(),ticket:null,receipts:[],
  ...supply()}
}
export const remaining=l=>Math.floor(Math.max(0,Math.min(
 l.kwh*3600/D.holdKW,(D.heatMJ-l.heat)*1000/D.holdKW,l.oxygen/D.breath,l.scrub/D.co2)))
const inRoom=p=>p?.plane==='bridge'&&p.x>=entry-.40&&p.x<=exit+.40
export function flagRescue(dc,person){
 const lanes=[lane(1),lane(-1)]
 const by=d=>lanes[d===1?0:1]
 let points=[],crewList=[],blocked=false,fed=true
 const get=(id)=>points.find(t=>t.id===id)?.p
 const custody=foreCustody(dc,lanes,()=>crewList,get)
 const alarm=()=>dc.s.id==='BR'
 const sealed=()=>blocked
 const isolated=()=>blocked||!!dc.cores?.front?.busy()||dc.failed('L01')&&dc.failed('L01B')
 const riding=()=>lanes.some(l=>l.ticket?.id==='舰长'&&l.ticket.state!=='return')
 const safe=l=>breathable(l.receiver)&&!dc.cores?.front?.obstruct(l.stop,0)
 const eligible=l=>l.valid&&!l.locked&&!l.expired&&Number.isFinite(l.p)&&l.air>=D.volume*1.25
 const select=p=>by(sideOf(p))
 const reserve=(l,id)=>!l.owner||l.owner===id
 const live=(l,k)=>l.valid&&l[k]===1&&keys.every(u=>u===k||!l[u])
 function occupied(l,k){
  return points.some(({p})=>p.plane==='bridge'&&sideOf(p)===l.d&&(k==='side'?
   Math.abs(Math.abs(p.z)-gate.side)<.38&&Math.abs(p.x-mid)<.94:
   Math.abs(p.x-(k==='entry'?entry:exit))<.39&&Math.abs(p.z)<1.5))
 }
 // A walk request gets a short-lived place in the same FIFO as crew.
 function lineUp(d,id='舰长'){
  const l=by(d),p=get(id)
  if(!p||!Number.isFinite(p.z)||p.plane!=='bridge'||p.x>=entry-.39||p.x<entry-3.5||
    d!==l.d||l.owner===id||lanes.some(u=>u.queue.some(q=>q.id===id)))return false
  l.queue.push({id,time:6,door:'entry'})
  return true
 }
 function ask(l,id,k){
  const other=points.some(t=>t.id!==id&&at(t.p,mid,l.d*4.19,1.3))
  if(k==='side'&&(l.ticket||other))return false
  if(k==='entry'&&isolated()&&!l.owner&&(l.ticket||other))return false
  if(l.locked||!l.valid||l.expired||lanes.some(q=>q!==l&&q.owner===id))return false
  if(l.owner!==id){
   let q=l.queue.find(v=>v.id===id)
   if(!q){q={id};l.queue.push(q)}
   q.time=.6;q.door=k
   if(!reserve(l,id)||l.queue[0]!==q)return false
   if(points.some(t=>t.id!==id&&inRoom(t.p)&&sideOf(t.p)===l.d&&Math.abs(t.p.z)<gate.side+.35))return false
  }
  if(!l.owner&&!eligible(l))return false
  if(k==='exit'&&isolated())return false
  if(k==='entry'&&alarm()&&dc.state().phase==='seal')return false
  if(!l.owner){l.first=k;l.queue=l.queue.filter(q=>q.id!==id)}
  l.owner=id;l.want=k;l.delay=.55
  return true
 }
 function request(p,dx,dz,id='舰长'){
  if(p?.plane!=='bridge'||p.x<entry-1.28||p.x>exit+1.27||!(dx||dz))return
  const l=select(p),u=Math.abs(p.z)
  if(u>gate.side-.34&&dz*l.d<0){ask(l,id,'side');return}
  if(u>gate.side+.4)return
  if(Math.abs(p.x-mid)<.85&&dz*l.d>0&&u>1.09){ask(l,id,'side');return}
  if(Math.abs(dx)<1e-6||u>1.24)return
  const out=dx>0
  if(!out&&alarm()&&p.x>exit-.42)return
  const k=out?p.x<entry+.42?'entry':p.x<exit+.42?'exit':'':
   p.x>exit-.42?'exit':p.x>entry-.42?'entry':''
  if(k)ask(l,id,k)
 }
 // Door cutouts include a swept body radius. Blocking is independent of camera.
 function valid(x,z,id='舰长'){
  if(x<entry-maxGap||x>exit+maxGap)return true
  const l=by(z>=0?1:-1),u=Math.abs(z)
  if(!reserve(l,id)&&u<gate.side+.34)return false
  for(const [k,a] of [['entry',entry],['exit',exit]]){
   if(Math.abs(x-a)<maxGap)return live(l,k)&&Math.abs(u-gate.axis)<=gate.clear/2-gate.radius
  }
  if(u<.35||u>5.32)return false
  if(Math.abs(u-gate.side)<.415)return live(l,'side')&&Math.abs(x-mid)<=.27
  if(u>gate.side)return !l.ticket&&!points.some(t=>t.id!==id&&at(t.p,mid,l.d*4.19,1.4))&&x>mid-.94&&x<mid+.15
  return u<=1.44||Math.abs(x-mid)<=.28
 }
 function crewStep(id,p,to,t){
  if(p.plane!=='bridge'||to.plane!=='bridge')return t
  const dx=to.x-p.x,dz=to.z-p.z,len=Math.hypot(dx,dz)
  if(len<1e-6)return t
  request(p,dx,dz,id)
  const n=Math.max(1,Math.ceil(Math.min(t*1.3,len)/.04))
  for(let i=1;i<=n;i++){
   const f=Math.min(t*1.3/len,1)*i/n
   const x=p.x+dx*f,z=p.z+dz*f
   if(x<entry-maxGap&&!clearFloor(-z,x-79)||!valid(x,z,id))return t*(i-1)/n
  }
  return t
 }
 function pay(l,kw,h){
  if(l.feed)return true
  const e=kw*h/3600
  if(l.kwh<e||l.heat+3.6*e>D.heatMJ)return false
  l.kwh-=e;l.spent+=e;l.heat+=3.6*e
  return true
 }
 function fill(l,target,h){
  const diff=move(l.p,target,h*(target<l.p?54:2))-l.p
  const gas=Math.min(l.air,diff*D.volume/P)
  l.p=Math.max(0,Math.min(P,l.p+gas*P/D.volume))
  if(gas>0)l.air-=gas
  else l.exhaust-=gas
 }
 function tick(l,h){
  for(const q of l.queue)q.time-=h
  if(l.queue.some(q=>q.time<=0))l.queue=l.queue.filter(q=>q.time>0)
  const t=dc.state('BR'),front=alarm()?t.p:P
  l.feed=fed&&!l.cut
  const inside=points.filter(({p})=>inRoom(p)&&sideOf(p)===l.d).length+Number(!!l.ticket&&l.ticket.state!=='return')
  const holding=inside||!!l.owner
  if(!pay(l,holding?D.holdKW:D.standbyKW,h)&&holding&&!l.manual)l.expired=true
  if(inside){
   l.seconds+=h
   l.oxygen=Math.max(0,l.oxygen-D.breath*h*inside);l.scrub=Math.max(0,l.scrub-D.co2*h*inside)
   if(!l.oxygen||!l.scrub)l.expired=true
  }
  l.delay=Math.max(0,l.delay-h)
  if(!l.delay)l.want=''
  if(!l.valid||l.expired||l.locked||(l.want==='exit'&&isolated()))l.want=''
  const k=l.want
  // Follow the damaged side until the last millimetre of door travel.
  if(l.entry){
   fill(l,front,h)
   l.smoke=t.smoke
  }
  const motor=l.manual||payMotor()
  function payMotor(){
   const moving=keys.some(a=>l[a]&&a!==k&&!occupied(l,a))||k&&l[k]!==1&&Math.abs(l.p-(k==='entry'?front:P))<=D.limit
   return !moving||pay(l,D.motorKW,h)
  }
  const stroke=motor?h/(l.manual?4:1.25):0
  for(const a of keys)if(a!==k&&l[a]){
   if(!occupied(l,a))l[a]=move(l[a],0,stroke)
   else l[a]=1
   l.mode=a==='entry'?'close':'reset'
  }
  if(keys.some(a=>a!==k&&l[a]))return
  if(!k&&closed(l)){
   const p=get(l.owner)
   if(!p||!inRoom(p)||Math.abs(p.z)>gate.side+.4){
    if(p&&p.plane==='bridge'&&(l.first==='entry'&&p.x>=exit+.4||l.first==='exit'&&p.x<=entry-.4))l.crossings++
    l.owner=''
   }
   l.mode='shut'
   if(l.owner||Math.abs(l.p-P)<1e-6&&!l.smoke||!l.valid||l.expired)return
  }
  const target=k==='entry'?front:P
  if(!motor||!l.valid||l.expired||l.locked)return
  if(k==='entry')l.smoke=t.smoke
  if(!l.entry&&!l.side&&!l.exit&&Math.abs(l.p-target)>1e-7){
   l.mode=k==='entry'?'match':'clean'
   fill(l,target,h);return
  }
  if(k!=='entry'&&l.smoke>0&&!l.entry){
   const amount=Math.min(l.smoke*D.volume,l.air,h*D.volume*.3)
   l.air-=amount;l.exhaust+=amount;l.smoke=Math.max(0,l.smoke-amount/D.volume)
   if(l.smoke<1e-7)l.smoke=0
   l.mode='clean';return
  }
  if(!k||Math.abs(l.p-target)>D.limit)return
  l[k]=move(l[k],1,stroke)
  l.mode=k==='entry'?'enter':'exit'
 }
 function dispatch(d,id='舰长'){
  const l=by(d),p=get(id)
  if(d!==l.d||l.overload||!custody.can(l,id)||occupants(d).length!==1||l.owner)return false
  if(points.some(t=>t.id!==id&&at(t.p,mid,d*4.19,1.4)))return false
  if(l.ticket||(!isolated()&&!alarm())||!at(p,mid,d*4.19,.24)||!closed(l)||!safe(l)||l.expired||!l.valid||
    l.smoke||Math.abs(l.p-P)>D.limit||remaining(l)<180||l.kwh<.20)return false
  const actor=crewList.find(a=>a.r.id===id)
  if(id!=='舰长'&&(!actor||actor.transport))return false
  if(actor)actor.transport='D++ 独立接应'
  l.ticket=custody.launch(l,id,actor)
  // Store no rider position until the first physical step. The short
  // alignment from the marked spot is included in the measured path.
  l.at=l.path[0].slice()
  l.ticket.align=[p.x,30,p.z]
  return true
 }
 function shuttle(l,h){
  const t=l.ticket
  custody.check(l)
  if(!t||l.expired||!l.valid||t.reason||t.state==='received'){
   if(t)t.speed=0
   return
  }
  const back=t.state==='return'
  if(!back&&(!safe(l)||t.state==='arrived'))return
  if(!closed(l)||!pay(l,grade02.kW,h)){
   if(!back){t.reason='闭锁或牵引供电不足';l.permit=''}
   return
  }
  if(!back&&!t.index){
   const v=t.align,len=Math.hypot(v[0]-mid,v[2]-l.d*4.19),f=Math.min(1,h*.42/(len||1e-9))
   for(const j of [0,2])v[j]+=f*(l.at[j]-v[j])
   if(t.actor)t.actor.route02={x:v[0],y:30,z:v[2],plane:'receiver',angle:0}
   else Object.assign(person,{x:v[0],z:v[2]})
   if(f===1)t.index=1
   return
  }
  const goal=l.path[t.index],distance=Math.hypot(...goal.map((x,i)=>x-l.at[i]))
  const accel=grade02.brake
  t.speed=Math.min(grade02.rated,t.speed+accel*h,Math.sqrt(2*accel*distance))
  const step=Math.min(1,h*t.speed/(distance||1e-9))
  for(const j of [0,1,2])l.at[j]=step===1?goal[j]:l.at[j]+(goal[j]-l.at[j])*step
  if(!back&&t.id==='舰长')Object.assign(person,{x:l.at[0],y:l.at[1],target:l.at[1],z:l.at[2]})
  if(!back&&t.actor)t.actor.route02={x:l.at[0],y:l.at[1],z:l.at[2],plane:'receiver',angle:0}
  if(l.at.every((v,i)=>v===goal[i])){
   t.speed=0
   if(back&&!t.index){l.ticket=null;return}
   if(t.index===l.path.length-1){t.state='arrived';t.arrived=dc.s.time;return}
   t.index+=back?-1:1
  }
 }
 function receive(d){
  const l=by(d),t=l.ticket
  if(!t||t.state!=='arrived'||l.expired||!safe(l)||!l.valid||!closed(l)||l.at[0]!==l.stop||l.at[1]||l.at[2])return false
  if(d!==l.d||t.id==='舰长'&&(person.x!==l.stop||person.y||person.z))return false
  return custody.accept(l)
 }
 function count(d){
  const l=by(d),t=l.ticket
  if(d!==l.d||!t||!closed(l)||!safe(l)||!l.valid||l.at[0]!==l.stop||l.at[1]||l.at[2]||
    t.id==='舰长'&&(person.x!==l.stop||person.y||person.z)||t.actor&&!t.actor.transport||!custody.count(l))return false
  if(t.id==='舰长'){
   if(dc.s.masked){dc.s.masked=false;if(dc.s.mask)dc.s.rescued++;else dc.s.overdue++}
  }else{
   if(!t.actor?.transport)return false
   delete t.actor.route02
   Object.assign(t.actor,{id:'ax'+l.stop,leg:null,transport:null,safe:'ax'+l.stop})
  }
  Object.assign(t,{index:l.path.length-2,state:'return'})
  return true
 }
 function replenish(d){
  const l=by(d)
  if(!fed||alarm()||l.ticket||l.owner||!closed(l)||l.cut||l.smoke||Math.abs(l.p-P)>.01||
    points.some(({p})=>inRoom(p)&&sideOf(p)===d))return false
  const n=D.air-l.air
  if(dc.s.gas<n)return false
  // Transfer standard gas out of the main ledger. Exchange sealed service packs explicitly.
  dc.s.gas-=n;dc.s.bridgeGas=(dc.s.bridgeGas||0)+n
  Object.assign(l,supply())
  return true
 }
 function advance(dt,p,crew,grid=true){
  fed=grid
  crewList=crew?.list||[]
  points=crewList.filter(a=>!a.transport).map(a=>({id:a.r.id,p:crew.location(a)}))
  if(p&&!riding())points.unshift({id:'舰长',p})
  for(let left=dt;left>1e-8;left-=.05)for(const l of lanes){
   const h=Math.min(.05,left)
   tick(l,h);shuttle(l,h)
  }
  const g=dc.state('BR').gates
  for(const [i,l] of lanes.entries()){
   Object.assign(g[i]??={}, {a:l.exit,b:l.entry,side:l.side,pressure:l.p,volume:D.volume,
    smoke:l.smoke,oxygen:.2095,mode:l.mode})
  }
 }
 function hint(p){
  if(p?.plane!=='bridge'||p.x<entry-1.25||p.x>exit+1.26)return ''
  const l=select(p)
  return l.name+' · '+(!l.valid?'测压失信':l.expired?'保障耗尽':l.locked?'闭锁':!l.owner&&!eligible(l)?'储气不足':
   isolated()?'X100 封锁 · 转侧室':l.mode==='clean'?'换气复压':l.owner&&l.owner!=='舰长'?'等候 '+l.owner:'门间联锁')+' · '+l.p.toFixed(1)+' kPa'
 }
 function allowed(a,b){
  if(![a,b].every(n=>n?.plane==='bridge'))return true
  const n=[a,b].find(p=>/^br[PS]/.test(p.id))
  if(!n)return true
  const l=select(n)
  if(isolated()&&Math.max(a.x,b.x)>97.45&&Math.min(a.x,b.x)<97.45)return false
  return !l.locked&&l.valid&&!l.expired
 }
 const snapshot=()=>lanes.map(({ticket:t,...l})=>({...l,ready:custody.ready(l),ticket:t&&{id:t.id,state:t.state,reason:t.reason,serial:t.serial},left:remaining(l)}))
 const watts=()=>lanes.reduce((s,l)=>s+(l.cut?0:1000*((l.owner||l.ticket?D.holdKW:D.standbyKW)+
  (l.ticket&&!l.ticket.reason&&['out','return'].includes(l.ticket.state)?grade02.kW:0)+(l.manual?0:l.want||!closed(l)?D.motorKW:0))),0)
 const pending=()=>lanes.some(l=>l.ticket&&l.ticket.state!=='return')||points.some(({p})=>p.plane==='bridge'&&p.x<exit+.34)
 function shelter(a,n){
  if(!isolated()||n?.plane!=='bridge'||n.x>97.45)return ''
  if(a.id==='brPhold'||a.id==='brShold')return a.id
  const first=by(a.i%2===0?1:-1)
  const l=eligible(first)&&!first.ticket?first:by(-first.d)
  return l.d===1?'brPhold':'brShold'
 }
 const occupants=d=>points.filter(({p})=>at(p,mid,d*4.19,.25)).map(t=>t.id)
 const api={lanes,sealed,lineUp,custody,count,by,shelter,occupants,allowed,valid,request,crewStep,advance,dispatch,receive,riding,replenish,isolated,hint,snapshot,watts,
  block(value){if(lanes.some(l=>l.exit)||value&&api.inShaft?.())return false;blocked=value;dc.s.revision++;return true}}
 dc.s.rezone=()=>{
  const z=dc.zone('BR'),origin=z.gates[0]
  z.gates=lanes.map(l=>({...origin,z:l.d*.62,width:1.06}))
 }
 dc.s.rezone()
 dc.s.bridgeBusy=()=>isolated()||crewList.some(a=>a.leave02)||lanes.some(l=>!!l.post||!!l.ticket||l.locked||!l.valid||l.expired)
 dc.flag=api;dc.s.lockSnapshot=snapshot
 dc.s.bridgeOccupied=pending
 dc.s.carried=riding
 dc.s.sheltered=()=>riding()||lanes.some(l=>!l.expired&&at(get('舰长'),mid,4.19*l.d,1.17))
 return api
}
