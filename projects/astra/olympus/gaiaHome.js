import {batches,crewWatch,hour} from './gaiaCrew.js'
import {pressure} from './pressure.js'
import {ants} from './gaiaAnts.js'
// Commissioning stores (kg), distinct from mined water, flight samples,
// the P-01 tank and the B1 shipment ledger. No offline accrual.
export const stocks=()=>({water:432,oxygen:112,food:96,capacity:54,used:0,returned:0,solid:0,
 gross:0,delay:Array(24).fill(0),hour:0,clock:0,air:true,meals:0,refits:0,blocked:false,
 plant:{batch:1,water:0,nutrients:0,light:0,harvest:0,residue:0,accepted:false}})
const day=86400
export function consume(q,n,dt,reclaim=.8,powered=true){
 if(!(dt>0&&Number.isFinite(dt)&&batches.includes(n)&&[.6,.8].includes(reclaim)))return false
 q.air=powered
 while(dt>1e-7){
  const step=Math.min(dt,3600-q.clock),amount=n*step/day,w=12*amount
  const i=q.hour%24
  if(q.clock===0&&powered){q.returned+=q.delay[i];q.water+=q.delay[i];q.delay[i]=0}
  if(q.water<w||q.oxygen<.84*amount||q.food<.72*amount||q.capacity<.38*amount){q.blocked=true;return false}
  q.water-=w;q.gross+=w;q.delay[i]+=w*reclaim;q.used+=w*(1-reclaim)
  q.oxygen-=.84*amount;q.food-=.72*amount;q.solid+=.38*amount;q.capacity-=.38*amount
  // A separate 2 kg test reservoir, 40 g nutrient charge. No food/oxygen credit.
  const p=q.plant
  if(powered&&p.light<16*7&&q.hour%24<16){
   const h=Math.min(step/3600,112-p.light)
   p.light+=h;p.water+=h/56;p.nutrients+=h/2800
  }
  q.clock+=step;dt-=step
  if(q.clock>3599.999999){
   q.hour++;q.clock=0
   if(q.hour%8===0)q.meals+=n
  }
 }
 return !q.blocked
}
export function reserve(q,n,days=2,rate=.8){
 // Do not credit pending or uninspected product.
 return Math.min(q.water/(12*n*(1-rate)),q.oxygen/(.84*n),q.food/(.72*n),q.capacity/(.38*n))>=days-1e-7
}
// Continuous simulated residency. Discrete transport queues use the same
// routes, assignments and interlocks. The engineering run cannot advance
// the captain's watch, credit a harvest or generate external cargo.
export function endurance(map,n,rate=.8,initial=stocks()){
 const dc=pressure(map.fit,true),crew=crewWatch(()=>map,dc)
 const stores=structuredClone(initial),days=[],fail=new Set(),sleep=Array(n-1).fill(0)
 const team=ants(crew)
 crew.add(n,true)
 if(n>5)team.expand(1)
 if(n>8)team.expand(2)
 const seen=crew.list.map(()=>new Set())
 let relays=0
 for(let t=0;t<7*day;t+=10){
  const h=hour(t)
  crew.advance(10,t)
  for(const a of crew.list){
   const u=(h+24-a.r.shift*8)%24
   if(!a.leg)seen[a.i].add(a.id)
   if(a.job==='睡眠'){
    if(a.leg||a.id!=='room'+(a.i+2))fail.add(a.r.name+' 未归舱')
    else sleep[a.i]+=10
   }
   if(u>=23.75&&u<23.7528&&!crew.onPost(a.i))fail.add(a.r.name+' 延迟交接')
  }
  if(t%3600===0){
   if(!consume(stores,n,3600,rate)){fail.add('保障不足');break}
   if(t%28800===0){
    const index=Math.floor(t/28800)
    const op=['jet','work','keys'][index%3]
    if(team.assign(op,0,true)){
     team.advance(8);if(op==='work')team.sign()
     team.advance(10);if(team.s.job.done)relays++
     team.advance(60)
    }
   }
   if((t+3600)%day===0)days.push([stores.water,stores.oxygen,stores.food,stores.capacity])
  }
 }
 if(!reserve(stores,n)||days.length!==7)fail.add('不足两日储备')
 if(sleep.some(v=>v!==56*3600))fail.add('睡眠不足')
 if(relays!==21)fail.add('人机交接缺项')
 for(const a of crew.list)for(const id of [a.r.post,'mess','wash','room'+(a.i+2)])if(!seen[a.i].has(id))fail.add(id+' 未抵达')
 return {n,rate,pass:!fail.size,fail:[...fail],days,sleep,relays,stores,rides:crew.list.map(a=>a.rides)}
}
export function gaiaHome({crew,ants,grid,dc,chart,escape}){
 const s={batch:0,stores:stocks(),rate:.8,trial:null,reason:'',seconds:0}
 function check(){
  if(dc.busy()||escape.state.jam||!escape.state.span)return '先复通退路'
  if(!grid.main()||!grid.powered('life')||!grid.powered('shop')||ants.s.shutdown)return '检查生命保障和消防状态'
  if(ants.s.job&&!ants.s.job.done)return '等待机器人回座'
  if(s.stores.blocked)return '需外部补给'
  return ''
 }
 function trial(){
  s.reason=check()
  if(s.reason)return false
  s.trial=endurance(chart(),batches[s.batch],s.rate,s.stores)
  if(!s.trial.pass)s.reason=s.trial.fail.join(' · ')
  return s.trial.pass
 }
 function admit(){
  if(s.batch>=2)return false
  s.reason=check()
  if(s.reason)return false
  if(!s.trial?.pass||s.trial.n!==batches[s.batch]||s.trial.rate!==s.rate){s.reason='先通过本批七日试住';return false}
  const next=batches[s.batch+1],future=structuredClone(s.stores)
  if(!consume(future,next,9*day,s.rate)){s.reason='下批九日保障不足';return false}
  if(!ants.expand(s.batch+1))return false
  s.batch++;crew.add(next);s.trial=null
  return true
 }
 function advance(dt){
  if(!(dt>0))return
  s.seconds+=dt
  const power=grid.powered('life')
  consume(s.stores,batches[s.batch],dt,s.rate,power&&grid.powered('water'))
  for(const a of crew.list){
   const sleep=a.job==='睡眠'&&!a.leg
   a.stamina=Math.min(100,Math.max(0,(a.stamina??100)+dt*(sleep?1/600:-1/1200)))
   a.health??=100;a.air??=900
   const n=chart().nodes.get(a.id)
   if(dc.zone()?.contains(n)||!power){
    a.air=Math.max(0,a.air-dt)
    if(!a.air)a.health=Math.max(0,a.health-dt/6)
   }
   a.counted=!a.leg&&['dc1','dc2','ax100'].includes(a.id)
  }
 }
 return {s,advance,admit,trial,check}
}
