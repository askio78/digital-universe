// Location data shared by the hull, crew collision map, plots, logistics and flight.
// +X points aft, +Y dorsal and +Z port. Standard cells face directly outboard.
export const levels=[28.5,41.5],centres=[307.5,324.5,341.5,358.5]
export const hoists=[324.5,303.4],sides=[1,-1],lounge=43.5
export const label=d=>d>0?'左舷':'右舷'
export const prefix=d=>d>0?'HL':'HR'
export const hullSize=[108,29,32] // X,Y,Z
export const jobs=['吊架自检','救援接收演练','隔离清洁','消防自检']
const workTime=[12,20,16,10]
export function workPose(w){
 const task=w?.task??-1,t=task>=0?w.progress:0,u=Math.sin(Math.PI*t)**2
 const moving=task===0||task===1
 return {pad:-10.9+(moving?u*(task===1?8.4:4.9):0),crane:-7.7+(moving?15.1*u:0),
  wash:-10.45+(task===2?20.9*u:0),valve:task===3?u:0}
}
export const cells=sides.flatMap(d=>levels.flatMap((y,tier)=>centres.map((x,col)=>{
 const n=tier*4+col+1
 return Object.freeze({id:prefix(d)+'-0'+n,n,d,x,y,z:58*d,tier,col})
})))
export const bayAt=id=>cells.find(b=>b.id===id)
export const mainBay=bayAt('HR-01')
export const commissioned=cells
export const serviceBox=d=>[282,35,58*d,34,26,32]
export const positionOf=b=>[b.x,b.y,b.z]
export const here=p=>p.x>=262&&p.x<=370&&Math.abs(p.z)>1.2&&levels.includes(p.y)
export const atBay=(p,b)=>p.y===b.y&&Math.abs(p.x-b.x)<1.95&&p.z*b.d>=41.5
export const toLocal=(p,b)=>({x:(p.x-b.x)*b.d,y:p.y-b.y,z:p.z*b.d-58})
export const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
export const smooth=v=>{const t=clamp(v,0,1);return t*t*(3-2*t)}
// Arc of the approach is outside the doors. Until the complete craft clears
// the hull, it stays upright at the exact slot height, with folded wings.
export function railPose(b,fraction){
 const distance=58+122*fraction
 const u=smooth((distance-99)/62)
 const height=b.y*(1-u),lateral=distance*b.d
 const yaw=b.d>0?Math.PI*u:Math.PI
 return {x:b.x,r:Math.hypot(height,lateral),a:Math.atan2(height,lateral),bank:b.d>0?0:Math.PI*u,
  yaw,fold:1-smooth((distance-93)/39),guided:distance<100}
}
export const foldedWidth=12.8, openWidth=16.72, opening=15.95
export const servicePoint=d=>[282,28.5,d*43.5]
// Exactly one EX-01, one reserved return destination and one approach clearance.
// No reservation or job allocates a replica of the vehicle or of its inventory.
export function traffic(home=mainBay,online=commissioned){
 if(!online.includes(home))throw Error('初始泊位不在线')
 const workshops=sides.map(d=>({d,task:-1,progress:0,cycles:0,dirty:false,power:true,paused:false}))
 const s={home,target:home,outbound:null,parked:true,closed:new Set(),failures:new Map(),workshops}
 const shop=d=>workshops.find(q=>q.d===d)
 function reason(b){
  if(!online.includes(b))return '未验收'
  const damage=s.pressureBlock?.(b)
  if(damage)return damage
  if(s.closed.has(b.id))return '隔离'
  if(s.failures.has(b.id))return s.failures.get(b.id)
  if(!b.col&&shop(b.d).task>=0)return '邻位作业'
  if(!b.col&&shop(b.d).dirty)return '邻位待清洁'
  return ''
 }
 const clear=b=>!reason(b)
 function fault(b,failure,phase='停泊'){
  if(!online.includes(b)||!['停泊','就座','自由飞行','绕舰巡航'].includes(phase))return false
  if(!failure){s.failures.delete(b.id);return true}
  if(!['失电','门故障'].includes(failure)||s.closed.has(b.id))return false
  // Prefer the verified departure berth, then the nearest usable landing point.
  const score=q=>q===s.home?-1:Math.hypot(q.x-b.x,q.y-b.y,q.z-b.z)
  const spare=online.filter(q=>q!==b&&clear(q)).sort((x,y)=>score(x)-score(y))[0]
  if(!s.parked&&!spare)return false
  s.failures.set(b.id,failure)
  if(b===s.target&&spare)s.target=spare
  return true
 }
 function request(b,phase='停泊'){
  if(!clear(b)||!['停泊','就座','自由飞行','绕舰巡航'].includes(phase))return false
  if(!s.parked&&!['自由飞行','绕舰巡航'].includes(phase))return false
  s.target=b;return true
 }
 function isolate(b){
  if(!online.includes(b)||s.failures.has(b.id)||b===s.home||b===s.target||!s.parked)return false
  if(s.closed.has(b.id))s.closed.delete(b.id)
  else s.closed.add(b.id)
  return true
 }
 function depart(){
  if(!s.parked||!clear(s.home)||!clear(s.target))return false
  s.parked=false;s.outbound=s.home;return true
 }
 function receive(){
  s.parked=true;s.home=s.target;s.outbound=null
 }
 function service(d,task){
  const w=shop(d)
  if(!w||!s.parked||w.task!==-1||w.feed||!w.power||!Number.isInteger(task)||!jobs[task]||w.dirty&&task!==2)return false
  w.task=task;w.progress=0;w.paused=false;return true
 }
 function tick(dt){
  for(const w of workshops){
   if(w.feed||!w.power||w.paused||w.task<0)continue
   w.progress=Math.min(1,w.progress+dt/workTime[w.task])
   if(w.progress>=1){
    w.dirty=w.task===1;w.task=-1;w.cycles++
   }
  }
 }
 return {s,online,shop,reason,clear,fault,request,isolate,depart,receive,service,tick}
}
