import {drop} from './cargoDeck.js'
// Two independent heights overlap in plan at LC-01. All coordinates
// are absolute ship metres. Keep the through floor above the B1 landing.
export const lane09=305.30
// The survey centre remains registered. Steer in the clear part of the
// existing 3 m stair, away from the longitudinal rib at X304.64.
export const anchor09=p=>p?.walkX09?{...p,x:p.walkX09}:p
export const steps09=Object.freeze([
 {x:lane09,start:19.6,end:25.4,top:0,rise:drop,n:22},
 {x:lane09,start:16.25,end:10.6,top:drop,rise:4.69,n:28}
])
export const route09=['LC-01','landing','turn','aisle','Q01','junction','ramp','B1']
const clamp=n=>Math.max(0,Math.min(1,n))
const first=(x,z)=>x<=305.55&&z>=19.1
export function depth09(x,z,lower=false){
 const k=first(x,z)?0:lower&&x<=305.55&&z<=16.25?1:-1
 if(k<0)return lower?drop:0
 const a=steps09[k]
 return a.top+a.rise*clamp((z-a.start)/(a.end-a.start))
}
const leg=(x,z,plane)=>plane==='stairs'||plane==='process'||plane==='axis'&&
 x>=303&&x<313.3&&z>16.46&&z<27.33
export const inside09=p=>p&&!!leg(p.x,p.z,p.plane)
export const y09=p=>-depth09(p.x,p.z,p.plane==='process')
export const near09=p=>p?.plane==='axis'&&p.x>=314.35&&p.x<=317.65&&Math.abs(p.z-18)<=1.83
export function stair09(a,b){
 if(!a.walkX09||!b.walkX09||b.x!==a.x)return
 const k=steps09.find(v=>(a.z-v.start)*(b.z-v.start)<=0&&(a.z-v.end)*(b.z-v.end)<=0)
 if(!k)return
 const begin=a.z<b.z?Math.min(k.start,k.end):Math.max(k.start,k.end)
 const finish=k.start===begin?k.end:k.start
 const len=Math.hypot(k.rise,finish-begin),approach=Math.abs(a.z-begin)
 const cost=len+approach+Math.abs(b.z-finish)
 function location(q){
  const u=q*cost
  const z=a.z+Math.sign(b.z-a.z)*(Math.min(u,approach)+
    Math.abs(finish-begin)*clamp((u-approach)/len)+Math.max(0,u-approach-len))
  return {x:lane09,z,plane:k===steps09[0]?'stairs':'process'}
 }
 return {cost,location,begin,finish}
}
// Project the walking budget onto each incline, including a partial
// stroke at the ends. On either stair the longitudinal speed is limited.
export function pace09(p,dz,dt){
 if(!dz||p.x>305.55||p.x<305.2)return dz
 const a=steps09.find(s=>Math.min(p.z,p.z+dz)<=Math.max(s.start,s.end)&&
   Math.max(p.z,p.z+dz)>=Math.min(s.start,s.end))
 const slope=a?a.rise/Math.abs(a.end-a.start):0
 const cap=dt*1.30/Math.hypot(1,slope)
 return Math.sign(dz)*Math.min(cap,Math.abs(dz))
}
// Incoming and returning patrols use one folded corridor. The upper
// crossover includes an off-stair waiting position at LC-01. Do not time
// out an occupied stair: the tail has to clear the upper landing.
export function fold09({position,crew,dc,grid,boat,fleet,medical}){
 const s={who:'',direction:'',to:'',last:'',serial:0,at:0,t:0,count:[],wait:'',visited:[]}
 const me='舰长'
 const officer=()=>crew.list.find(v=>v.r.id==='G07')
 const occupied=()=>!!s.who||!!officer()?.order09
 const safe=()=>dc.s.id!=='LC'&&grid.powered('crew')&&grid.powered('life')
 function record(id){
  const q=s.visited
  if(!q.includes(id))q.push(id)
 }
 function move(id,p){
  if(!s.who){
   if(!inside09(p))return
   s.at=s.t;s.who=id;s.serial++;s.direction='下行';s.visited=[]
  }
  if(s.who!==id)return
  const {x,z}=p
  if(p.plane==='process'&&x>=306.97&&Math.abs(z-21)<.59)record('Q01')
  if(p.plane==='process'&&x>=306.95&&Math.abs(z-10.3)<.59)record('C01')
  if(p.plane==='process'&&x<305.55&&Math.abs(z-9.42)<.60)record('B1')
  if(s.visited.includes('B1')||s.visited.includes('C01')||x>311&&s.visited.length)s.direction='返程'
  if(p.plane==='axis'&&x>=314.22){
   const done=s.visited.includes('Q01')&&s.visited.includes('B1')
   s.last=s.jump?'快捷落点原路退出':done?'到窗后返回':'提前撤回'
   s.jump=false
   s.count.push({serial:s.serial,who:id,at:s.at,end:s.t,last:s.last,visited:s.visited.slice()})
   if(s.count.length>64)s.count.shift()
   s.who=s.direction=s.wait=''
  }
 }
 function captain(old,p){
  const order=officer()?.order09
  const same=s.who===me
  const approach=q=>q.x<317&&q.x>312.3&&Math.abs(q.z-18)<1.13
  if(!same&&(inside09(p)||order&&approach(p)&&!approach(old))){
   if(occupied()){s.wait='09 · 返程优先，在调度厅标线外等候';return false}
   if(!safe()&&!inside09(old)){s.wait='09 · 观察侧封闭';return false}
  }
  s.wait=''
  move(me,p)
  return true
 }
 function step(a,p,to,dt){
  if(!dt||!inside09(p)&&!inside09(to)&&a.r.id!==s.who)return dt
  const other=position()
  if(a.r.id!==s.who&&(s.who||inside09(other)||!safe()))return 0
  if(inside09(p)||a.r.id===s.who)move(a.r.id,p)
  return dt
 }
 function action(){
  const a=officer(),p=position()
  if(!near09(p))return '请本人先到 LC-01 调度厅'
  if(a?.order09){
   a.order09.dest='LC-01';s.to='LC-01'
   return 'G07 沿原路撤回，等候清点'
  }
  if(!safe()||!grid.main()||dc.s.id||occupied())return '请等通道清空并复核电源和气密'
  if(Math.abs(p.z-18)<1.18)return '请沿 Z 方向侧让至距中线 1.18–1.83 m'
  if(!a||!crew.onPost(a.i)||a.id!=='LC-01'||a.wait>0||a.order02||a.dutyOverride||a.transport||
    a.yield04||a.yield07||a.retreat||a.health<80||a.stamina<25||a.air<600||
    fleet?.s.job?.operator===a.i&&!fleet.s.job.done||medical?.hold())return 'G07 未在调度岗或另有值守'
  a.order09={dest:'B1',job:'09 · 检疫巡检',suit:1}
  s.to='B1'
  return 'G07 出发，回程清点前不派第二人'
 }
 function advance(dt){
  s.t+=dt
  const officer09=officer()
  if(officer09?.order09){
   const r=officer09
   if(!safe()||!r.leg&&r.id==='B1'){
    s.to=r.order09.dest='LC-01'
    s.direction='返程'
   }
   if(!r.leg&&r.id==='LC-01'&&s.to==='LC-01'||r.retreat&&!r.leg&&!inside09(crew.location(r))){
    move(r.r.id,crew.location(r))
    delete r.order09;s.to=''
   }
  }
  if(s.who===me)move(me,position())
  else if(s.who){
   const owner=crew.list.find(a=>a.r.id===s.who)
   if(owner)move(s.who,crew.location(owner))
  }
 }
 const api={s,action,advance,captain,step,occupied,safe,landing(p){
  if(!inside09(p))return
  move(me,p)
  s.jump=true
 }}
 if(boat)boat.wing.traffic=api
 dc.fold09=api
 return api
}
