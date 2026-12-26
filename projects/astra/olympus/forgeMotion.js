// Installed servo trajectories, in ship coordinates. No draw-time advancement.
import {surveyPose} from './maintenance.js'
import {cell,plate} from './forgeSpec.js'
export const steps=[
 [0,'接警 · 三板巡检'],[31,'封匣制坯与检验'],[35,'封闭加工 · 留存切屑'],[51,'量规与批号核验'],
 [55,'内闸送入新件'],[60,'两闸闭锁 · 检漏降压'],[63,'外闸交给工蚁'],[69,'锁轨送件 · 巡检臂停靠'],
 [78,'空夹具移至 02'],[82,'解锁并提取旧盖'],[86,'旧盖转入隔离格'],[92,'移向净件格'],[95,'夹起新盖'],
 [97,'新盖移至 02'],[101,'就位、紧固与撤夹'],[105,'空夹具归位'],[109,'旧件封存回程'],
 [118,'外闸回收旧匣'],[124,'两闸闭锁 · 检漏复压'],[127,'内闸回收待称'],[132,'清场复电 · 同载复扫'],[163,'复测通过 · 待旧件签收']]
const [X,,Z]=cell,[A,K,F]=plate,B=X-.33,D=X+.33,H=-29.18,L=-.06,T=.49
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function tween(t,frames){
 let [t0,x0,y0,z0]=frames[0]
 for(const [end,x,y,z] of frames.slice(1)){
  if(t<=end){
   const k=ease((t-t0)/(end-t0))
   return [x0+(x-x0)*k,y0+(y-y0)*k,z0+(z-z0)*k]
  }
  t0=end;x0=x;y0=y;z0=z
 }
 return [x0,y0,z0]
}
const keys=[[78,B,T],[82,A,T],[83.7,A,K],[84.3,A,K],[86,A,T],[90,D,T],[91,D,L],[91.8,D,L],
 [92.5,D,T],[94,B,T],[95,B,L],[95.8,B,L],[97,B,T],[101,A,T],[102.7,A,K],[103.3,A,K],
 [105,A,T],[109,B,T]].map(q=>[...q,F])
export function pose(t){
 if(!Number.isFinite(t)||t<0||t>163)throw Error('工单时钟越界')
 const f=(a,b)=>ease((t-a)/(b-a)),arm=tween(t,keys)
 const sled=H+(F-H)*(f(69,78)-f(109,118))
 const inner=f(55,56)-f(59,60)+f(127,128)-f(131,132)
 const outer=f(63,64)-f(68,69)+f(118,119)-f(123,124)
 const fresh=t<69?tween(t,[[56,X,L,Z],[59,X,L,-27.95],[64,X,L,-27.95],[67,X,L,H],[68,B,L,H]]):
  t<95.5?[B,L,sled]:t<103?arm:[A,K,F]
 const old=t<84?[A,K,F]:t<91.5?arm:t<118?[D,L,sled]:
  tween(t,[[119,D,L,H],[120,X,L,H],[123,X,L,-27.95],[128,X,L,-27.95],[131,X,L,Z]])
 // Side pockets move apart before the central exchanger enters.
 const clean=t<95.5?fresh:[B-.12*f(117,118),L,sled]
 const dirty=t<91.5?[D+.12*(1-f(68,69)),L,sled]:old
 const pressure=101*(1-f(60,63)+f(124,127))
 const cleanLid=f(53,55)-f(75,77),dirtyLid=f(106,108)
 return {t,inner,outer,arm,fresh,old,sled,clean,dirty,cleanLid,dirtyLid,pressure,grip:f(83.7,84)-f(91.5,91.8)+f(95,95.5)-f(103,103.3),
  scan:surveyPose(t<31?t:t>=132?t-132:0),stage:steps.filter(([u])=>u<=t).at(-1)[1]}
}
