// All vectors use metres in the lift frame. Lateral X points aft, U points
// outboard from the ship centreline. The reverse trace is the same transfer
// run backwards, including the individual people, doors and restraints.
export const clamp=(u,a=0,b=1)=>Math.min(b,Math.max(a,u))
export const lerp=(a,b,f)=>a+(b-a)*clamp(f)
const ease=u=>clamp(u)**2*(3-2*clamp(u))
const ramp=(u,k=.12)=>u<0?0:u>1?1:u<k?u*u/(2*k*(1-k)):u>1-k?1-(1-u)**2/(2*k*(1-k)):(u-k/2)/(1-k)
export function line(points,u){
 const len=points.slice(1).map((a,i)=>Math.hypot(...a.map((x,j)=>x-points[i][j])))
 let rest=clamp(u)*len.reduce((x,y)=>x+y,0)
 for(const [i,n] of len.entries()){
  if(rest<=n&&n)return points[i].map((x,j)=>lerp(x,points[i+1][j],rest/n))
  rest-=n
 }
 return points.at(-1)
}
export const hazards={
 g04:['05 正在绕行','G04 已随 05 损管组出动。原班组未清点归位前，禁止重复派遣。','05 交接完成'],
 ax:['AX 正在隔离','05 可经外廊绕行，医务调度仍受隔离约束。禁止借用货运通道。','隔离解除'],
 ring:['R01 同步车停运','跨环接驳不可用。人员留在出发侧监护，医务救援口不能代替同步车。','同步车复测'],
 bed:['前环单床占用','接收端没有空床。禁止占用第二张虚拟床位。','单床已释放'],
 fan:['专排失效','前环隔离段未就绪，须恢复供电、负压、专排和双门锁证。','专排复核'],
 lock:['双门未闭锁','床位可预约，发车暂缓。须等前环 A、B 门均复闭，重新核验。','双门已复闭']
}
export function plan(data,o){
 const {mode,rev}=o,r=data.routes[o.start],i=+(mode==='backup'||mode==='dual'||o.car===1)
 const m=data.measures.find(a=>a.d===r.d&&a.i===i),track=r.paths[i]
 const ride=data.profiles[[m.d,i,r.y,+rev].join('/')],dur=ride.at(-1)[0]
 const land=19.5+dur,end=land+34
 const outro=mode==='backup'&&rev?8:0,intro=mode==='backup'&&!rev?8:mode==='yield'?5:0
 const original=mode==='fit',slack=(m.width-data.gear.side)*500-Math.abs(o.offset)
 const blocked=original?'fit':slack<=1e-5?'offset':mode==='dual'&&!o.cleared?'dual':mode==='links'&&!o.cleared?o.fault:''
 const begin=rev?end-land:19.5,trip=begin+intro,brake=trip+dur*.42
 const outage=mode==='power'
 const wait=outage?4:0,total=end+intro+wait+outro
 let chapters=[[0,'换位'],[5,'进梯'],[17,'双锁'],[19.5,'升降'],[land,'先导'],[land+9,'送车'],[land+19,'尾随'],[land+28,'回转']]
 if(rev)chapters=[[0,'对正'],[6,'先导'],[15,'送车'],[25,'尾随'],[34,'升降'],[34+dur,'解锁'],[end-17,'出梯'],[end-5,'换位']]
 chapters=chapters.map(([t,n])=>[t+intro+(outage&&t>begin?wait:0),n])
 if(outro)chapters.push([end,'改道'])
 if(intro)chapters.unshift([0,mode==='backup'?'改道':'避让'])
 if(outage)chapters.push([brake,'失电'],[trip+dur+wait-.7,'平层'])
 if(blocked)chapters=[[0,original?'门框对照':'联锁']]
 return {o,r,i,m,track,ride,dur,land,end,intro,outro,trip,brake,outage,wait,total:blocked?7:total,blocked,slack,chapters:chapters.sort((a,b)=>a[0]-b[0])}
}
// Proposed hand-over around a stationary, braked guide. One escort at a
// time uses the open aisle beside the bed. No lateral passage through a post.
function escort(k,q,m){
 const a=m.center
 const path=k<0?[[.725,a],[.75,a-.91],[.62,a-1.29],[.46,a-1.56],[.46,1.6],[1.69,1.19],[1.69,0]]
 :[[.725,a],[.56,a-.95],[.45,2.03],[.61,1.61],[1.69,1.19],[1.69,0]]
 const [x,z]=line(path,ramp(q))
 return [x*k,z]
}
function lift(rows,t){
 const x=clamp(t*40,0,rows.length-1),a=rows[Math.floor(x)],b=rows[Math.ceil(x)]
 return [1,2].map(i=>lerp(a[i],b[i],x%1))
}
export function yielding(p,t){
 const a=clamp(t/4)
 if(p.o.rev)return [2.53+1.46*a,.52*a]
 return [.51+.9*clamp(a*1.8),7.55+.20*clamp((a-.55)/.45)]
}
export function frame(p,time){
 const {o,m,ride,r,intro,dur,end,land,trip,brake,wait,blocked}=p,rev=o.rev
 let t=clamp(time,0,p.total),hold='',title='',text='',u=t-intro
 const power=p.outage&&!blocked
 const level=trip+dur+wait-.7
 if(power&&t>=brake&&o.rescue<1){hold='brake';t=brake}
 if(power&&t>=level&&o.rescue<2){hold='level';t=level}
 u=t-intro
 if(power){
  // Slow the playback to a stop, hold the same locked car, then restart.
  // This is a kinematic drill, not measured power-loss stopping performance.
  const w=t-brake
  if(w>=-1&&w<0)u=brake-intro-1+(1-(w*w))
  if(w>=0&&w<2)u=brake-intro
  if(w>=2&&w<4)u=brake-intro+(w-2)**2/4
  if(w>=4&&w<6)u=brake-intro+1+(w-4)/2
  if(w>=6)u=t-intro-4
 }
 const raw=rev?end-clamp(u,0,end):clamp(u,0,end)
 const rt=blocked?(blocked==='fit'?land+.1:blocked==='offset'?18:rev?end:0):raw
 const rideT=rev?land-rt:rt-19.5
 let [y,gate]=lift(ride,rideT)
 if(hold==='level'){gate=0;y=rev?r.y:0}
 const z0=m.center,z1=z0+5.55
 const q=rt-land
 let z=z1-5.55*ramp((rt-5)/12)-z0*ramp((q-9)/10)
 const rotating=ease((q-28)/4)
 const side=ease(rt/5)
 const hands=[-1,1].map(k=>{
  if(rt<5){
   const [x,h]=line([[0,1.42],[.77,1.42],[.78,1.16],[.725,0]],side)
   return [k*x,z+k*h]
  }
  if(q<0)return [k*.725,z]
  if(q>32)return [k*lerp(1.69,1.42,ease((q-32)/2)),0]
  return escort(k,k<0?q/9:(q-19)/9,m)
 })
 const inMotion=rideT>=0&&rideT<dur,detour=!blocked&&o.mode==='backup'&&(rev?t>=end&&t<p.total-.001:t<intro)
 const locked=rt>=18.5&&q<9
 const travel=clamp(rideT/dur)
 let levelDoor=q>=0?clamp(1-(q-28)/1.3):rt<=19.5?1:gate
 if(inMotion)levelDoor=gate
 if(blocked&&blocked!=='fit')levelDoor=0
 const inner=(y<.0001?levelDoor:0),outer=(y>r.y-.0001?levelDoor:0)
 const going=rev?'主轴 → 机库':'机库 → 主轴'
 const direction=rev?'上行':'下行'
 let action=''
 if(blocked){
  if(blocked==='fit'){
   title='双侧握无法并排过门';text='固定门框仅 1.98 m。红色是 2.20 m 的过门试框，两侧各侵入 110 mm。实车停在锁定位。'
  }else if(blocked==='offset'){
   title='偏心超限 · 禁止发车';text='红框表示偏移后的保护范围。轿厢每侧仅余 70 mm，达到零余量也不放行。'
  }else if(blocked==='dual'){
   title='同舷双梯中断';text='保留同一患者、两名护送员和担架。就地监护、呼援，不计到站或接诊。';action='模拟备梯复通并复核'
  }else{
   ;[title,text]=hazards[blocked];action=hazards[blocked][2]+' · 重查放行'
  }
 }else if(hold==='brake'){
  title='双路失电 · 轿厢制停';text='三人留厢，双锁和层门保持。先确认通信、制动和独立救援电源，再受控续行。';action='核实制动 · 接通救援电源'
 }else if(hold==='level'){
  title='平层待确认 · 门仍闭锁';text='确认平层、接收侧安全和救援员在位。保留原班三人，不自动放门。';action='人工确认平层并开门'
 }else if(power&&t>=brake&&t<level){
  title='救援供电 · 受控续行';text='保留失电位置，从原行程恢复。保持双锁至目标层，复核后才允许开门。'
 }else if(detour){
  title='主梯停用 · 改走同舷备用梯';text='沿原人员廊经 X303.4。金色光标表示所选机位的路线进度，红色封锁 X324.5。'
 }else if(t<intro){
  title='人员与工蚁清道';text='G08 和 B01 分侧退至候位线，确认停车。门槛或换位区未清空就不放行。'
 }else if(t>=p.total-.001){
  title=rev?'机库侧交接 · 3 / 3':'主轴侧交接 · 3 / 3';text='本段两名护送员和一名伤员已清点。到站不代表前环接诊，仍须到床核腕带、双人签收。'
 }else if(rt<5){
  title=rev?'恢复前后端握':'驻车 · 护送员换到两侧';text='停车后两人沿床角换握，避免扫过床身。端握总长 3.60 m，超过两种轿厢深度。'
 }else if(rt<17){
  title=rev?'双侧握 · 驶出机库端':'双侧握 · 从机库端进梯';text='机库侧口宽 2.37 m，整组宽 2.20 m。以实际轿厢中心对正，禁止在门槛等候。'
 }else if(rt<19.5){
  title=rev?'停稳解锁 · 复核门位':'停车 · 复核两端扣锁';text='先核身份、车位和两端扣锁。锁证不足或有人在门槛时禁止启动。'
 }else if(rt<land){
  title=gate>0.01?(travel<.5?'门槛清空 · 层门关闭':'平层停稳 · 接收端开门'):'三人同乘 · '+direction
  text='随现役梯位同步移动。机库端朝外、主轴端朝内，两侧层门不同时开启。'
 }else if(q<9){
  title=rev?'G04 后入 · 确认双锁':'G04 先出 · 主轴接应';text='担架停稳锁定。G04 单独经过左侧通路，G07 保持监护。'
 }else if(q<19){
  title=rev?'导向车单独入厢':'担架单独通过窄口';text='拟用 07 导向方案，双人监护，空出门槛。仅 0.81 m 保护宽度过门，失联制动。'
 }else if(q<28){
  title=rev?'G07 先入 · 轿厢接应':'G07 后出 · 复核清场';text='车轮锁止后单人通过。两人分处车体两端外侧，保持沟通。'
 }else{
  title=rev?'主轴驻车 · 对正导轨':'主轴驻车 · 回转接应';text='保持制动，护送员避开回转区。先核导轨及转角净空，不能用镜头跳过交接。'
 }
 return {t,rt,q,y,z,hands,angle:rotating*Math.PI/2,side,inner,outer,locked,title,text,action,hold,travel,
  heading:going,detour,motion:inMotion,guide:q>=9&&q<19,blocked,
  phase:blocked?'blocked':hold?'hold':t>=p.total-.001?'complete':'move'}
}
