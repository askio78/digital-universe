import {batches,crewWatch,hour} from './gaiaCrew.js'
import {pressure} from './pressure.js'
import {ants,team} from './gaiaAnts.js'
// Commissioning stores (kg), distinct from mined water, flight samples,
// the P-01 tank and the B1 shipment ledger. No offline accrual.
const deficits=()=>({water:0,oxygen:0,food:0,capacity:0})
const labels={water:'净水',oxygen:'氧气',food:'干粮',capacity:'固废余容'}
export const shortLabels=q=>Object.keys(labels).filter(k=>q.missing.includes(k)).map(k=>labels[k]).join('、')
export const stocks=()=>({water:432,oxygen:112,food:96,capacity:54,used:0,returned:0,solid:0,
 gross:0,due:0,delay:Array(24).fill(0),hour:0,clock:0,air:true,meals:0,refits:0,blocked:false,shortage:deficits(),missing:[],
 plant:{batch:1,water:0,nutrients:0,light:0,harvest:0,residue:0,accepted:false}})
const day=86400
export function consume(q,n,dt,reclaim=.8,powered=true){
 if(!(dt>0&&Number.isFinite(dt)&&batches.includes(n)&&[.6,.8].includes(reclaim)))return false
 q.air=powered
 let supplied=true
 // Record unmet demand once. Never back-bill past shortages on resupply.
 function issue(k,need){
  const got=Math.min(q[k],need)
  q[k]-=got
  if(need-got>1e-10){
   q.shortage[k]+=need-got;q.missing.push(k);supplied=false
  }
  return got
 }
 while(dt>1e-7){
  const step=Math.min(dt,3600-q.clock),amount=n*step/day,w=12*amount
  const i=q.hour%24
  if(q.clock===0){q.due+=q.delay[i];q.delay[i]=0}
  if(q.due&&powered){
   // Pause the mature lot on outages. Throttle release on restoration.
   const release=Math.min(q.due,w*reclaim,q.due*step/(3600-q.clock))
   q.due-=release;q.water+=release;q.returned+=release
  }
  q.missing.length=0
  const delivered=issue('water',w)
  q.gross+=delivered;q.delay[i]+=delivered*reclaim;q.used+=delivered*(1-reclaim)
  issue('oxygen',.84*amount);issue('food',.72*amount)
  q.solid+=issue('capacity',.38*amount)
  q.blocked=!!q.missing.length
  // A separate 2 kg test reservoir, 40 g nutrient charge. No food/oxygen credit.
  const p=q.plant
  if(powered&&p.light<16*7&&q.hour%24<16){
   const h=Math.min(step/3600,112-p.light)
   p.light+=h;p.water+=h/56;p.nutrients+=h/2800
  }
  q.clock+=step;dt-=step
  if(q.clock>3599.999999){
   q.delay[i]+=q.due;q.due=0;q.hour++;q.clock=0
   if(q.hour%8===0&&!q.missing.includes('food'))q.meals+=n
  }
 }
 return supplied
}
export function reserve(q,n,days=2,rate=.8){
 // Do not credit pending or uninspected product.
 return Math.min(q.water/(12*n*(1-rate)),q.oxygen/(.84*n),q.food/(.72*n),q.capacity/(.38*n))>=days-1e-7
}
// Continuous simulated residency. Discrete transport queues use the same
// routes, assignments and interlocks. The engineering run cannot advance
// the captain's watch, credit a harvest or generate external cargo.
export function endurance(map,n,rate=.8,initial=stocks(),powered=true){
 const dc=pressure(map.fit,true),crew=crewWatch(()=>map,dc)
 const stores=structuredClone(initial),days=[],fail=new Set(),sleep=Array(n-1).fill(0)
 const team=ants(crew)
 crew.add(n,true)
 if(n>5)team.expand(1)
 if(n>8)team.expand(2)
 const seen=crew.list.map(()=>new Set())
 let relays=0
 const windows={1:'jet',4:'steps',8:'life',...(n>=8?{10:'work'}:{}),...(n===13?{18:'keys'}:{})}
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
   if(!consume(stores,n,3600,rate,powered)){fail.add('保障不足');break}
   const op=windows[Math.floor(h)]
   if(op){
    // Real qualified windows only, no simulated stand-ins on the first two manifests.
    if(team.assign(op)){
     team.advance(8);if(op==='work')team.sign()
     team.advance(10);if(team.s.job.done)relays++
     team.advance(60)
    }else fail.add(team.s.hold)
   }
   if((t+3600)%day===0)days.push([stores.water,stores.oxygen,stores.food,stores.capacity])
  }
 }
 if(!reserve(stores,n)||days.length!==7)fail.add('不足两日储备')
 if(sleep.some(v=>v!==56*3600))fail.add('睡眠不足')
 if(relays!==7*Object.keys(windows).length)fail.add('人机交接缺项')
 for(const a of crew.list)for(const id of [a.r.post,'mess','wash','room'+(a.i+2)])if(!seen[a.i].has(id))fail.add(id+' 未抵达')
 return {n,rate,pass:!fail.size,fail:[...fail],days,sleep,relays,stores,rides:crew.list.map(a=>a.rides)}
}
export function gaiaHome({crew,ants,grid,dc,chart,escape}){
 const s={batch:0,stores:stocks(),rate:.8,trial:null,reason:'',seconds:0}
 const reclaiming=()=>grid.powered('life')&&grid.powered('water')
 const basis=()=>[s.batch,s.rate,grid.s?.trips,grid.s?.supplyRevision,dc.s?.revision].join('/')
 function check(){
  if(s.bypass?.())return s.bypass()
  if(dc.busy()||escape.state.jam||!escape.state.span)return '先复通退路'
  if(!grid.main()||!grid.powered('life')||!grid.powered('shop')||ants.s.shutdown)return '检查生命保障和消防状态'
  if(!reclaiming())return '水务停供 · 恢复回水后重新试住'
  if(dc.cores?.unsafe())return '计算舱人员待援'
  if(ants.s.job&&!ants.s.job.done)return '等待机器人回座'
  if(s.stores.blocked)return shortLabels(s.stores)+'不足 · 先补给'
  return ''
 }
 function trial(){
  s.trial=null;s.reason=check()
  if(s.reason)return false
  s.trial=endurance(chart(),batches[s.batch],s.rate,s.stores,reclaiming())
  s.trial.basis=basis()
  if(!s.trial.pass)s.reason=s.trial.fail.join(' · ')
  return s.trial.pass
 }
 function admit(){
  if(s.batch>=2)return false
  s.reason=check()
  if(s.reason){s.trial=null;return false}
  if(s.trial&&s.trial.basis!==basis())s.trial=null
  if(!s.trial?.pass||s.trial.n!==batches[s.batch]||s.trial.rate!==s.rate){s.reason='先通过本批七日试住';return false}
  const next=batches[s.batch+1],future=structuredClone(s.stores)
  // Recompute from the current ledger including all pending returns.
  if(!consume(future,next,9*day,s.rate,reclaiming())){
   s.trial=null;s.reason='下批九日保障不足 · 请补给后重试';return false
  }
  if(!ants.expand(s.batch+1))return false
  s.batch++;crew.add(next);s.trial=null
  return true
 }
 function advance(dt){
  if(!(dt>0&&Number.isFinite(dt)))return
  s.seconds+=dt
  const power=grid.powered('life'),before=s.stores.shortage.oxygen
  consume(s.stores,batches[s.batch],dt,s.rate,reclaiming())
  if(s.trial&&(s.trial.basis!==basis()||!grid.main()||!reclaiming()||!grid.powered('shop')||s.stores.blocked||dc.cores?.unsafe())){
   s.trial=null;s.reason=check()||'保障条件变化 · 请重新试住'
  }
  const shortSeconds=(s.stores.shortage.oxygen-before)*day/(.84*batches[s.batch])
  for(const a of crew.list){
   const sleep=a.job==='睡眠'&&!a.leg
   a.stamina=Math.min(100,Math.max(0,(a.stamina??100)+dt*(sleep?1/600:-1/1200)))
   a.health??=100;a.air??=900
   const n=chart().nodes.get(a.id)
   const exposure=dc.zone()?.contains(n)||!power?dt:shortSeconds
   if(exposure>0){
    const exhausted=Math.max(0,exposure-a.air)
    a.air=Math.max(0,a.air-exposure)
    a.health=Math.max(0,a.health-exhausted/6)
   }
   a.counted=!a.leg&&['dc1','dc2','ax100'].includes(a.id)
  }
 }
 // Explicit personal checkpoint. Only a quiescent crew can sign out.
 // No cargo, mission, pressure, power or vessel-state fields are imported.
 const key='olympus.gaia.048'
 function handover(read=false,storage){
  const issue=dc.stock11?.booked()?'11 · 等待总仓交接与归岗':dc.fold09?.occupied()?'09 · 等待巡检折返清点':dc.air03?.busy()?'03 · 请先完成外返清点':s.medical?.hold()||check()
  if(issue)return issue
  try{
   storage??=globalThis.localStorage
   if(!read){
    if(crew.list.some(a=>a.leg||a.wait>0))return '请等待全员到站再交班'
    const file={medical:s.medical?.checkpoint(),version:1,batch:s.batch,rate:s.rate,seconds:s.seconds,stores:s.stores,serial:ants.s.serial,
     units:ants.s.units.map(({core,type,wh})=>({core,type,wh})),
     list:crew.list.map(({id,air=900,health=100,stamina=100,metres,rides})=>({id,air,health,stamina,metres,rides}))}
    const value=JSON.stringify(file)
    storage.setItem(key,value)
    return storage.getItem(key)===value?'交班已保存 · 本机盖亚专档':'本机未能写入'
   }
   if(s.batch||ants.s.serial||s.seconds>300||s.restored)return '仅可在开局五分钟内、派工及扩编前接班'
   const raw=storage.getItem(key)
   if(!raw)return '未找到本机交班记录'
   const record=JSON.parse(raw),{batch,rate,seconds,stores:z,serial,units,list}=record
   const test=ok=>{if(!ok)throw Error('invalid')}
   const valid=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max
   test(record.version===1&&Number.isInteger(batch)&&batches.includes(batches[batch])&&[.6,.8].includes(rate))
   test(Number.isSafeInteger(serial)&&serial>=0&&valid(seconds,32*day)&&list.length===batches[batch]-1)
   const expected=team(batch)
   test(units.length===expected.length)
   for(const [i,u] of units.entries()){
    const b=expected[i]
    test(u.core===b.core&&valid(u.wh,b.max)&&(u.type===b.type||b.type==='B01'&&b.j>0&&u.type==='L02'))
    if(u.type!==b.type){b.type='L02';b.i=2;b.role='快换双足'}
    b.wh=u.wh
   }
   for(const [i,a] of list.entries()){
    const r=chart().nodes.get(a.id)
    test(r?.name&&!a.id.endsWith('-out')&&valid(a.air,900)&&valid(a.health,100)&&valid(a.stamina,100)&&valid(a.metres,1e8)&&valid(a.rides,1e6))
   }
   const original=stocks(),close=(x,y)=>Math.abs(x-y)<.0001
   for(const k of Object.keys(original))if(typeof original[k]==='number')test(valid(z[k],1e7))
   test(Array.isArray(z.delay)&&z.delay.length===24&&z.delay.every(n=>valid(n,1e4)))
   test(close(z.water+z.gross-z.returned,432)&&close(z.used+z.due+z.returned+z.delay.reduce((a,b)=>a+b,0),z.gross))
   test(close(z.hour*3600+z.clock,seconds)&&z.clock<3600&&Number.isInteger(z.hour))
   // Older V1 records predate independent shortage accounting.
   if(!('shortage' in z)&&!('missing' in z)){z.shortage=deficits();z.missing=[]}
   test(z.blocked===false&&Array.isArray(z.missing)&&!z.missing.length)
   for(const k of Object.keys(labels))test(valid(z.shortage[k],1e5))
   const total=(z.gross+z.shortage.water)/12
   test(total>=seconds/day*5-.0001&&total<=seconds/day*batches[batch]+.0001)
   test(close(z.oxygen+.84*total,112+z.shortage.oxygen)&&close(z.food+.72*total,96+z.shortage.food))
   test(close(z.solid+z.capacity,54)&&close(z.solid+z.shortage.capacity,.38*total))
   test(valid(z.plant.light,112)&&valid(z.plant.water,2.0001)&&valid(z.plant.nutrients,.041)&&!z.plant.accepted&&!z.plant.harvest)
   if(record.medical)test(!!s.medical?.validate(record.medical,batch))
   crew.add(batches[batch])
   list.forEach(({id,air,health,stamina,metres,rides},i)=>Object.assign(crew.list[i],{id,air,health,stamina,metres,rides,wait:0,car:null,leg:null}))
   if(record.medical)s.medical.restore(record.medical)
   Object.assign(ants.s,{serial,units:expected,batch})
   Object.assign(s,{seconds,stores:z,batch,rate,trial:null,restored:true})
   return '已接班 · 休眠时段不补算'
  }catch{return '记录不可用或校验失败，未接班'}
 }
 return {s,advance,admit,trial,check,handover}
}
