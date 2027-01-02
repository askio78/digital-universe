import {levels,hoists,commissioned,here,label,prefix,clamp,smooth} from './hangars.js'
// The escape car has less depth to leave a clear gap to the processing wing.
export const doorSpace=(a,z)=>a?.i?(Math.abs(z)-.34)/.85:Math.abs(z)
export const decks=[0,...levels]
export const deckName=y=>y===0?'主轴':y===levels[0]?'下层':'上层'
export const activeSides=Array.from(new Set(commissioned.map(b=>b.d)))
export function crewAccess(p,boat,dc){
 const cars=activeSides.flatMap(d=>hoists.map((x,i)=>({x,d,i,name:prefix(d)+(i?' 备用梯':' 主梯'),y:0,dest:0,gate:1,trip:null})))
 const shaft=(x=p.x,d=Math.sign(p.z))=>cars.find(a=>Math.abs(x-a.x)<1.86&&d===a.d)
 const inside=()=>here(p)||!!station()&&Math.abs(p.z)>1.2
 const station=()=>Math.abs(p.z)<8.4&&shaft()
 const board=()=>{
  const a=station()
  return a&&doorSpace(a,p.z)>=3.36&&doorSpace(a,p.z)<=5.53&&Math.abs(p.x-a.x)<=1.16&&a.y===p.y&&!a.trip&&!a.medical06?a:null
 }
 const motion=()=>cars.some(c=>c.trip)
 const failed=a=>!!a&&!!dc?.failed(prefix(a.d)+(a.i?'B':''))
 const sealed=(a,y)=>!!a&&!a.i&&!!dc?.s.id&&dc.zone().d===a.d&&dc.zone().y===y
 function travel(a,y,ride){
  if(!a||a.medical06||!decks.includes(y)||a.trip||a.y===y)return false
  // A failed machine completes its committed run on the safety feeder.
  // Only an occupied car cut off by the main seal can lower to the axis.
  if(sealed(a,y)||failed(a)&&!(ride&&sealed(a,p.y)&&y===0))return false
  a.trip={from:a.y,time:0,duration:Math.abs(a.y-y)/5.5+1.4,ride};a.dest=y
  return true
 }
 const ride=y=>travel(board(),y,true)
 function call(){
  const a=station()
  if(!a||!decks.includes(p.y)||a.y===p.y||a.trip)return
  const z=doorSpace(a,p.z)
  if(p.y===0?z<2.6:z>6.32)travel(a,p.y,false)
 }
 function tick(dt){
  for(const a of cars){
   const q=a.trip
   if(!q)continue
   q.time+=dt
   const t=q.time,end=q.duration
   a.gate=clamp(Math.max(1-t/.68,(t-(end-.68))/.68),0,1)
   a.y=q.from+(a.dest-q.from)*smooth((t-.7)/(end-1.4))
   if(t>=end){a.y=a.dest;a.trip=null;a.gate=1}
   if(q.ride)p.target=p.y=a.y
  }
 }
 function handles(dz){
  return inside()||!p.y&&Math.abs(p.z)<=1.2&&!!shaft(p.x,Math.sign(dz))
 }
 function step(dx,dz,reserved=false){
  if(boat.pilot()||cars.some(a=>a.trip?.ride))return
  const valid=(x,z)=>{
   const a=shaft(x,Math.sign(z)),u=Math.abs(z)
   if(dc?.lift06&&!dc.lift06.authorized(p,{x,y:p.y,z}))return false
   if(!p.y&&u<=1.2)return true
   if(!activeSides.includes(Math.sign(z)))return false
   if(here(p)&&u>=41.5){
    if(u<=45.48)return x>=266.15&&x<=365.45
    if(boat.desk?.s.pressureBlock?.(boat.s.berth))return false
    if(u<46.01)return Math.abs(x-boat.s.berth.x)<=1.42&&boat.present()&&!reserved
    return boat.gangway(x,z,reserved)
   }
   if(p.y&&u>6.58){
    if(u>=33.36&&u<41.5&&x>320.15&&x<328.85)return true
    return a&&Math.abs(x-a.x)<1.32
   }
   if(!a)return false
   const delta=Math.abs(x-a.x),v=doorSpace(a,z)
   if(failed(a)&&!sealed(a,p.y)){
    if(!p.y&&Math.abs(p.z)<=2.25&&u>2.25)return false
    if(p.y&&Math.abs(p.z)>=6.6&&u<6.6)return false
   }
   if(!p.y&&v<2.41)return delta<=1.04
   if(p.y&&v>6.5)return delta<=1.04
   if(a.trip||a.y!==p.y)return false
   if(v<=3.14)return !p.y&&delta<=.91
   if(v>=5.79)return p.y&&delta<=.91
   return delta<=1.24
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.045))
  for(let i=0;i<n;i++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
  }
  call()
 }
 function description(){
  const a=station(),u=Math.abs(p.z),d=Math.sign(p.z)
  if(u<.05)return
  const b=boat.desk.s.home,forward=b.x>p.x?'舰尾':'舰首'
  if(!inside()&&!(!p.y&&Math.abs(p.z)<=1.2&&a))return
  if(boat.pilot()||u>46.01)return
  const lift=a&&u<8.4
  const status=lift?a.name:prefix(d)+' · '+deckName(p.y)+' · '+(u<33?'密封连廊':u<41.5?'候船厅':p.x<299?'机务观察廊':'登艇走廊')
  const info=lift?a.trip?(a.trip.ride?'正在前往':'呼梯中 · 请等候')+' '+deckName(a.dest):board()?'R '+(p.y?'返回主轴':'前往下层')+' · 可选择其他楼层':u<2.41?'沿标线进入'+label(d)+'机库电梯':p.y?'向舷外走至候船厅，回程可乘任一梯':'向主轴方向走出':u<41.5?'沿标线往舷外 · 由另一部梯也可返回主轴':
    !boat.desk.s.parked?'飞行中 · 等待复压，沿青线返回主梯':b.d!==d?'信使号在'+label(b.d)+' · 乘梯回主轴过舷':b.y!==p.y?'信使号在'+deckName(b.y)+' · 主梯 324.5 m，备用梯 303.4 m':
    Math.abs(p.x-b.x)<1.38?'沿橙线向舷外登艇 · 到双门前按 E':b.id+' 朝'+forward+' '+Math.abs(b.x-p.x).toFixed(1)+' m · 主梯 324.5 m'
  if(a?.medical06)return {status:status+' · 06 医疗占用',info:'请在人员桥外等候'}
  if(dc?.failed(prefix(d))&&dc.failed(prefix(d)+'B'))return {status:status+' · 双梯中断',info:'就地防护并呼援，等候复通'}
  if(failed(a)&&a.i)return {status:status+' · 备用梯停运',info:'请经主梯通行'}
  if(failed(a))return {status:status+' · 故障',info:sealed(a,p.y)?'已隔离 · 留在梯内按 R 安全下放至主轴':'请离开梯厢，经 303.4 m 备用梯通行'}
  if(p.y&&u>=8.4&&(dc?.failed(prefix(d))||dc?.zone()?.primary?.plane===prefix(d)+p.y))
   return {status,info:Math.abs(p.x-hoists[1])<1.9?'沿备用梯标线向主轴撤离':'主梯封闭 · 经候船厅至 303.4 米备用梯'}
  return {status,info}
 }
 return {cars,inside,station,board,motion,ride,failed,sealed,step,tick,handles,description}
}
