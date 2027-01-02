import {book} from './pilotLedger.js'
import {tally,receipt,restoreIntake,dockBusy,freeSeat,posted} from './hadesLedger.js'
import {route,distance} from './returnRoutes.js'

export const limit=4,seal=40,end=64
const [cab,,foot,bend,base,port]=route('B','M02')
export const points=[cab,foot,bend,base,port]
export const span=distance(points)
export const slot=i=>[310,-9.18,8.15+i]
const phases=[[0,'M02 · 核对封签'],[1,'隔离柜解锁'],[2,'装箱井下降'],[5,'G01 下层横移'],[14,'下送井换层'],[18,'越过主轴下方'],[28,'LC-01 密封门对接'],[30,'吊具夹紧'],[31,'垂直起吊'],[33,'横移至接收座'],[36,'落箱锁止'],[39,'复核箱号'],[seal,'已签收 · 空车返航'],[49,'空车提升'],[53,'沿外廊返空'],[61,'空车归柜'],[end,'归位完成']]
export function manifest(s){
 const {loads=[],trip=null}=s.bLine||{}
 const received=loads.reduce((sum,n)=>sum+n,0)
 const transit=trip&&trip.t<seal?trip.kg:0
 const q=tally(s.bLine),accepted=received+q.held+q.moving
 const seat=trip&&trip.t>=seal?posted(s.bLine).at(-1).seat:freeSeat(s.bLine)
 const piped=s.pilot?book(s.pilot).issued:0
 return {loads,trip,received,transit,accepted,seat,piped,...q,free:(s.recovered?.[4]||0)-accepted-transit-piped}
}
export function restoreLine(s,line){
 const valid=q=>Number.isInteger(q)&&q>=1&&q<=4
 if(!line||!Array.isArray(line.loads)||line.loads.length>limit||!line.loads.every(valid))throw Error('接收座记录无效')
 const next={loads:line.loads.slice()}
 if(line.trip!==undefined){
  const {t,kg,paused}=line.trip
  if(s.order||!Number.isFinite(t)||t<0||t>=end||!valid(kg)||typeof paused!=='boolean'||
   (t<seal?next.loads.length===limit:next.loads.at(-1)!==kg))throw Error('跨舱任务无效')
  if(line.trip.inspection!==undefined&&(!paused||line.trip.inspection!==true))throw Error('联检记录无效')
  next.trip={t,kg,paused,...(line.trip.inspection?{inspection:true}:{})}
 }
 if(line.had!==undefined)next.had=restoreIntake(next,line.had)
 if(manifest({...s,bLine:next}).free<0)throw Error('跨舱签收超出 M02 入柜量')
 return next
}
export function launch(s){
 const {trip,free,loads}=manifest(s)
 if(dockBusy(s.bLine))throw Error('侧取机构工作中 · 请等密封门复位')
 if(trip||s.order||free<1||loads.length>=limit)throw Error('请检查库存与接收座')
 return {...s.bLine,loads,trip:{t:0,kg:Math.min(4,free),paused:false}}
}
// One atomic inventory snapshot at the handoff. Signed loads include
// the last parcel during the empty trip, so reload cannot post it twice.
export function inspect09(line,t,hold){
 const trip=line?.trip
 if(!trip||!Number.isFinite(t)||t<trip.t||t>=end||!!trip.inspection===hold||
   t>=seal&&trip.t<seal)return null
 const next={...trip,t,paused:hold}
 if(hold)next.inspection=true
 else delete next.inspection
 return {...line,trip:next}
}
export function advance(line,t){
 const {trip,loads}=line
 if(!trip||trip.paused||trip.inspection||!Number.isFinite(t)||t<=trip.t)return line
 const next={loads:trip.t<seal&&t>=seal?[...loads,trip.kg]:loads}
 if(line.had)next.had=next.loads!==loads?receipt(line):line.had
 if(t<end)next.trip={...trip,t}
 return next
}
export function pose(t,i){
 const ramp=(a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 const travel=[ramp(2,5)-ramp(61,64),ramp(5,14)-ramp(53,61),ramp(14,18)-ramp(49,53),ramp(18,30)-ramp(40,49)]
 const car=cab.slice()
 let metres=0
 travel.forEach((u,k)=>{
  for(let j=0;j<3;j++)car[j]+=(points[k+1][j]-points[k][j])*u
  metres+=distance(points.slice(k,k+2))*u
 })
 const [x,y,z]=slot(i),side=ramp(33,36)-ramp(43,46)
 const grip=ramp(30,31)-ramp(40,41)
 const hoist=ramp(31,33)-ramp(36,39)+ramp(41,43)-ramp(46,48)
 const hook=[312+(x-312)*side,-9+.54*hoist+(y+9)*side,9.65+(z-9.65)*side]
 return {t,i,car,hook,grip,box:t<31?car:t<seal?hook:[x,y,z],metres,
  phase:phases.findLast(([since])=>t>=since)[1],
  door:ramp(25,26)-ramp(29,30)+ramp(39,40)-ramp(43,44),
  unlock:ramp(1,2)-ramp(3.4,4.4)+ramp(61,62)-ramp(63.8,64)}
}
