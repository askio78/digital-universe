import {frontCarrier} from './frontCarrier.js'
import {fit04} from './frontLimits.js'
import {parked04} from './frontSequence.js'
import {ward} from './medicalSpec.js'
// Only the original crew records can yield. Finish each diversion at its
// starting point; do not complete the underlying edge while standing aside.
export function frontTraffic({crew,fleet,position,grid,clinic,phase,rail}){
 const cabin=frontCarrier({rail,phase,grid,position,crew})
 const s={held:false,car:false,clearing:false,reason:'',yielded:0,point:null,last:null,radial:null}
 // MYR-12 is the second mobile B01. The first ball drive stays at the
 // dining berth and the third is retained by 06 / 07 until their release.
 const helper=()=>fleet.s.units.find(u=>u.active&&u.type==='B01'&&u.j===1)
 const clear=()=>!s.core||s.offset>=2.26
 function move(dt,bus){
  const unit=helper(),p=s.point
  if(!unit)return
  if(!s.core&&s.held&&p?.plane==='R01'&&p.s04>=32){
   if(unit.job||unit.wh<.25)return
   unit.yield04=true;unit.charge=false
   s.core=unit.core;s.offset=0
  }
  s.move=false
  if(!s.core)return
  if(!bus||fleet.s.shutdown||!grid.powered('shop')||!unit.wh)return
  const d=Math.min(dt*.47,unit.wh*3600*.47/180),prev=s.offset
  s.offset=Math.max(0,Math.min(2.26,prev+(s.held?d:-d)))
  s.move=s.offset!==prev
  unit.wh=Math.max(0,unit.wh-Math.abs(s.offset-prev)*180/(.47*3600))
  if(s.offset===0&&!s.held){delete unit.yield04;s.core='';s.move=false}
 }
 function check(e,p){
  const h=position?.()
  if(s.car&&!cabin.can(e))return 'R01 · 等待原车清空、到站与门锁'
  if(e.junction||e.index===3){
   if(rail?.hub===201&&rail.moving)return '等候在途接驳车到站'
   if(h?.plane==='axis'&&Math.abs(h.x-201)<2.65&&h.z>=-1.2)return 'R01 轴线仍有人'
   if(h?.plane==='R01'&&h.x>198&&h.x<204&&h.z<96.7)return 'R01 升降口仍有人'
   if(!grid.powered('pump')||rail?.fault04)return '同步车保障中断'
  }
  if(!e.front)return ''
  if(h?.plane==='R01'){
   if(Math.abs(p.x-h.x)<3.35&&Math.abs(p.z-h.z)<1.32)return '请离开医疗保护带'
   if(h.x<=159.95&&h.x>=141&&h.z<98.55)return '接收区有人，请先清场'
   if(p.reverse&&h.x>=180&&h.x<=183&&h.z>101.35)return '住舱内有人'
  }
  if(e.junction)return ''
  if(p.s04>=37&&helper()&&(!s.core||!clear()))return 'B01 正退入 AS-S · 核车位和电量'
  if(fleet.s.shutdown||!fleet.s.parked||fleet.lane?.())return 'B01 未退至原避让位'
  for(const a of crew.list){
   if(a.transport||a.id==='asRx'&&!a.leg)continue
   const q=crew.location(a)
   if(q?.plane!=='R01')continue
   if(a.yield04){
    if(a.yield04.t<1)return '等候行人退至侧带'
    continue
   }
   if(Math.abs(p.x-q.x)<3.6&&Math.abs(p.z-q.z)<1.1)return '清空交会位'
  }
  return ''
 }
 function divert(a,dt){
  if(a.transport||a.car)return false
  if(!a.yield04&&s.held&&s.point?.plane==='R01'){
   const p=crew.location(a)
   if(p?.plane!=='R01'||Math.abs(p.z-100)>.78||p.x<157||p.x>200||Math.abs(s.point.x-p.x)>6)return false
   // Leave the medical side free at AS-R and the cabin side free at A01.
   const sign=p.x<162?1:p.x>179&&p.x<184?-1:p.z<100?-1:1
   a.yield04={x:p.x,z:p.z,start:p.z,end:100+sign*1.1,t:0,plane:'R01',angle:sign>0?0:Math.PI}
   s.yielded++
  }
  const v=a.yield04
  if(!v)return false
  v.t=Math.max(0,Math.min(1,v.t+dt*(s.held?1:-1)/2))
  v.z=v.start+(v.end-v.start)*v.t
  if(!v.t&&!s.held)delete a.yield04
  return true
 }
 function reserve(run){
  const e=run?.step()
  s.held=!!(e?.front||e?.index===3)
  s.car=!!(e?.junction||e?.index===3||e?.front&&(e.a.id==='R01-car'||e.b.id==='R01-car'))
  if(rail&&cabin.s.busy)rail.medical04=true
  s.point=s.held?run.pose():null
  s.clearing=crew.list.some(a=>a.yield04)
  if(!s.held)s.reason=''
 }
 function can(e,p){
  s.reason=check(e,p)
  return !s.reason
 }
 function after(run){
  cabin.sync(run)
  reserve(run)
  const p=s.point,k=p?.door
  const swept=k&&Math.abs(p.s04-ward[k])<1.93
  clinic.protect04(swept?k:'')
  if(p?.ring04&&p.phase!=null)s.radial={z:p.z,angle:p.phase,spoke:p.spoke}
 }
 function drawTeam(run,mode,list){
  const q=run?.pose()||(mode==='back'?s.last.pose:parked04())
  if(!q.front&&!q.ring04)return
  for(const [j,i] of [3,5,6].entries()){
   const a=list[i]
   if(!a?.transport)continue
   const p=j===1&&q.foot?parked04():q
   const [x,z]=j===1?[p.x,p.z]:p.team[j/2]
   a.route04={x,z,y:p.y,plane:p.plane,angle:p.angle}
  }
 }
 function safe(s0,run){
  return fit04(s0)&&!check(run.step(),run.pose())&&
   (!clinic.state.occupied04||clinic.state[clinic.state.occupied04]===1)
 }
 return {s,cabin,helper,move,clear,reserve,can,divert,after,drawTeam,safe,phase,
  watts:()=>s.car||cabin.s.busy?480000:s.held?1200:0,
  blocks:(x,z)=>s.held&&s.point?.plane==='R01'&&Math.abs(s.point.x-x)<2.4&&Math.abs(s.point.z-z)<.96}
}
