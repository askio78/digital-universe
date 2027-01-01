// Distances are true 3-D metres; t is ship time, independent of playback speed.
export const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t))
const ease=t=>clamp(t)**2*(3-2*clamp(t))
const mix=(a,b,q)=>a.map((v,i)=>v+(b[i]-v)*q)
function profile(d,f){
 const u=clamp(f)*120,n=Math.min(119,Math.floor(u))
 return mix(d.profile[n],d.profile[n+1],u-n)
}
export const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
export function widths(d,body=d.limits.person){
 const {gap}=d.limits,solo=body+gap*2,duo=2*body+gap*3,pair=d.cartWidth+body+gap*3
 return [
  ['避难位入口',d.guard,duo,'双人并行',[329.85,-9,-47.43]],
  ['清洁主廊',d.floor.aisle[3],pair,'人车会行',[319.88,-9,-49.22]],
  ['共用支闸',d.limits.clear,pair,'人车会行',[313,0,-14.2]]
 ].map(([name,w,need,type,point])=>({name,w,need,type,point,margin:w-need,single:w-solo}))
}
// Reserve a place at dispatch, include anyone still in the car and release
// only on actual hand-off upstairs. A denied descent never consumes a place.
export function register(){
 const names=new Set()
 return {get count(){return names.size},
  dispatch(id,enabled){if(!enabled||names.has(id)||names.size>=4)return false;names.add(id);return true},
  accept(id,clear){return clear&&names.delete(id)}}
}
export function route(d,points){
 const legs=[]
 let duration=0,length=0
 for(let k=1;k<points.length;k++){
  const a=points[k-1],b=points[k],len=distance(a,b)
  if(!len)continue
  const lift=a[1]!==b[1],span=lift?6:len/d.limits.pace
  legs.push({a,b,start:duration,end:duration+span,len,offset:length,lift})
  duration+=span; length+=len
 }
 const ride=legs.find(l=>l.lift)
 function pose(t){
  const h=clamp(t,0,duration),l=legs.find(l=>h<l.end)||legs.at(-1)
  const u=(h-l.start)/(l.end-l.start)
  const q=l.lift?profile(d,u)[0]/d.apron:u
  const p=mix(l.a,l.b,q)
  return {p,walk:!l.lift&&t>0&&t<duration,ride:l.lift,yaw:l.lift?(l.b[1]===0?0:Math.PI):Math.atan2(l.b[0]-l.a[0],l.b[2]-l.a[2]),dist:l.offset+l.len*q,sit:0}
 }
 return {legs,ride,pose,duration,length,points}
}
export const titles={normal:'正常通行',single:'单井故障',dual:'双井中断',full:'满员限制',rescue:'救援复通',link:'05 联锁试验'}
export function simulation(d,id){
 const normal=id==='normal',single=id==='single',dual=id==='dual',full=id==='full',rescue=id==='rescue',link=id==='link'
 const [x,z]=d.floor.refuge
 const seats=d.flee.map((_,i)=>[x+(i%2?1:-1)*1.36,d.apron,z+(i<2?.61:-.61)])
 const centres=seats.map(p=>[x,d.apron,p[2]])
 const escape=d.flee.map((a,i)=>route(d,[...a.points.slice(0,-1),centres[i]]))
 const tours=seats.map((_,i)=>route(d,[centres[i],...d.back.points.slice(1),[306+2*(3-i),0,-18.5]]))
 const start=2,board=1.8,clear=d.rescue.open
 const down=route(d,single?d.single.points:d.normal.points)
 const ascend=[3,2,1,0].map((i,n)=>({i,r:tours[i],start:clear+2+n*20}))
 const endSeat=i=>start+escape[i].duration+board
 const denied=route(d,[[312,0,-18.5],[317.12,0,-18.5],[317.12,0,-19.63]])
 const duration=normal||single?down.duration+4:dual?endSeat(3)+5:full?12:rescue?ascend.at(-1).start+board+tours[0].duration+3:19
 const stages=normal||single?[[0,single?'主井停用，沿 G01 外廊转向 HX-B':'在 G01 登记，预留一个避难名额'],[down.ride.start+1,single?'备用井关门，下降 9 米':'主井关门，下降 9 米'],[down.ride.end+1,'沿独立气密廊进入清洁区'],[down.duration-1,'查箱岗接收，登记下层在岗']]:
 dual?[[0,'G01 失压，两座上口同时封闭'],[2,'信标发出，四人沿清洁廊撤离'],[endSeat(0),'先入内侧座位，入口保持单列'],[endSeat(2),'末员通过交班区，准备清点'],[endSeat(3),'四人到位，就地待援，尚未撤回主轴']]:
 full?[[0,'四席已占，第五人提出下行申请'],[3,'核对在途和在岗人数，剩余名额为零'],[denied.duration+1,'第五人止于井外，不启动轿厢']]:
 rescue?[[0,'四人在位，远程抢修 G01'],[4,'受控复压，双井继续闭锁'],[d.rescue.ready-5,'保压检漏 5 秒，等待人工确认'],[d.rescue.ready,'保压通过，等待值守员开闸'],[clear,'人工复通，HX-B 逐人接回'],[ascend[0].start+board+tours[3].ride.start,'首员上行，轿厢空载回接'],[ascend[3].start,'末员离席，接应组逐人核销'],[duration-3,'四人均已到达 G01 接收线']]:
 [[0,'05 经中支绕行，接近两井共用区'],[3,'通道有人，拒绝停派和气密封闭请求'],[8,'队伍先行，08 在共用区外等待'],[12,'切换空廊试例，05 停派，双井停用'],[15,'无电拒绝复通，信标不因交通停用触发'],[17,'恢复供电并人工解锁，两井允许派入']]
 const lines=normal||single?[down.points]:dual?escape.map(r=>r.points):rescue?[tours[3].points]:full?[denied.points]:[[[313,0,-14.2],[313,0,-18.5],[335,0,-18.5]]]
 function sitAt(i,k){
  const s=ease(k)
  return {p:mix(centres[i],seats[i],s),yaw:(i%2?-1:1)*Math.PI/2,walk:false,ride:false,sit:ease((k-.45)/.55),dist:0}
 }
 function sample(time){
  const t=clamp(time,0,duration),people=[],cars=[[0,1],[0,1]]
  const put=(i,v)=>people.push({...v,i})
  const car=(i,dt,up=false)=>{
   const [a,b]=profile(d,dt/6)
   cars[i]=[up?d.apron-a:a,b]
  }
  const occupied=register()
  const all=()=>seats.forEach((_,i)=>occupied.dispatch(i,true))
  let met=0,seatCount=0,received=0,denial=false,phase='',kpa=101,active=false,age=0
  const locked=link&&t>=12&&t<17
  const isolated=dual||rescue&&t<clear
  const enable=[!(isolated||locked||single),!(isolated||locked)]
  if(normal||single){
   occupied.dispatch(0,true)
   const v=down.pose(t-1);put(0,v);met=v.dist
   car(+single,t-1-down.ride.start)
  }else if(dual){
   all();age=t;active=true
   phase='隔离';kpa=d.leak[Math.floor(t*10+1e-7)]
   escape.forEach((r,i)=>{
    const k=(t-start-r.duration)/board
    put(i,k>0?sitAt(i,k):r.pose(t-start))
    if(k>=1)seatCount++
   })
   met=people[3].dist|| (people[3].sit?escape[3].length:0)
  }else if(full){
   all();seats.forEach((_,i)=>put(i,sitAt(i,1)))
   cars[1][1]=0;seatCount=4;denial=!occupied.dispatch(4,enable[1])
   const v=denied.pose(t-1);put(4,v);met=v.dist
  }else if(rescue){
   all()
   const row=d.rescue.rec[Math.min(d.rescue.rec.length-1,Math.floor(t*10+1e-7))]
   phase=isolated?row.label:'已复通';kpa=isolated?row.p:101
   active=isolated;age=61+Math.min(t,clear)
   for(const [n,a] of ascend.entries()){
    const u=t-a.start,tt=u-board,{r,i}=a
    const v=u<board?sitAt(i,1-u/board):r.pose(tt)
    put(i,v)
    if(u<=0)seatCount++
    if(occupied.accept(i,tt>=r.duration-1e-7))received++
    const lift=tt-r.ride.start
    if(lift>=0)car(1,lift,true)
    if(lift>=9.8&&n<3)car(1,lift-9.8)
   }
   if(t<ascend[0].start+board+tours[3].ride.start)car(1,t-clear-1)
  }else{
   if(t<12){
    const trace=d.coupling.trace,at=clamp(t/12)*(trace.length-1),n=Math.floor(at)
    for(let i=0;i<2;i++)put(i,{p:mix(trace[n][i],trace[Math.min(n+1,trace.length-1)][i],at-n),sit:0,walk:true,yaw:Math.PI/2,dist:t*1.36})
   }
  }
  const step=stages.findLastIndex(a=>t+1e-7>=a[0])
  return {id,t,step,event:stages[step][1],people,cars,enable,active,age,phase,kpa,met,seatCount,received,denial,locked,isolated,reserved:occupied.count,
   air:d.seconds-age,battery:d.battery-age*.002,beacon:active,
   lead:rescue?people.find(v=>!v.sit&&v.p[1]<0)||people.find(v=>v.walk)||people.at(-1):dual||full?people.at(-1):people[0]}
 }
 return {duration,stages,lines,sample,down,tours,escape,ascend,seats}
}
