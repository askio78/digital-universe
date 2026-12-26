// WO-047-02 • diagram clock, metres in ship axes. No connection to a ship controller.
import {surveyPose} from '../../olympus/maintenance.js'
import {routePoints} from '../poseidon-044/plan.js'
import {points} from '../../olympus/crossLine.js'
import {pilot} from '../../olympus/pilotSpec.js'
export {points,pilot}
export const route=routePoints('room1','O2')
export const exits=['g245','g313','g387'].map(exit=>routePoints('O2',exit))
export const cell=[355.08,-.035,-26.68,1.06,1.22,.78]
export const lock=[355.08,.085,-27.87,.72,.91,1.44]
export const guide=[355.08,-.35,-33.47,1.46,1.98,10.7]
export const bridge=[351.48,-.5,-37.78,9.36,3.9,2.1]
export const reserve=[
 [349.9,-.58,-22.78,1.46,2.14,.56],[352.3,-.58,-22.78,1.46,2.14,.56],
 [350.4,-.58,-25.4,1.86,2.14,1.06],[353.95,-.52,-23.95,2.4,2.3,2.4],
 [345,-.58,-31.18,1.86,2.14,1.2]]
export const bench=[354.98,-.58,-25.54,1.1,2.14,.75]
export const stock={blank:1.5,cover:1.2,swarf:.3}
// Invented instrument readings for a diagnostic exercise. No live telemetry.
export const samples=[
 {feed:24,open:23.98,reference:23.9,load:[21.6,21.5,21.6],lift:1.8},
 {feed:21.7,open:21.68,reference:21.6,load:[21.6,21.5,21.6],lift:1.8},
 {feed:24,open:23.98,reference:23.9,load:[21.6,null,21.6],lift:1.8},
 {feed:24,open:23.98,reference:23.9,load:[23.9,23.8,23.9],lift:.16}]
export function assess({feed,open,reference,load,lift}){
 if(load.length!==3||![feed,open,reference,lift,...load].every(Number.isFinite))return '补采信号'
 if(feed<23.5||feed>24.5||Math.abs(feed-reference)>.3)return '先查上游'
 if(Math.abs(open-feed)>.2)return '复查空载'
 if(load.every(v=>feed-v>1)&&lift>.3)return '隔离后复核'
 if(load.every(v=>Math.abs(feed-v)<=.3)&&lift<=.3)return '复检合格'
 return '保持隔离'
}
export const steps=[
 [0,'接警 · 三板巡检'],[31,'人工核验断电、验零及库存'],[35,'封闭加工 · 留存切屑'],[51,'量规与批号核验'],
 [55,'内闸送入新件'],[60,'两闸闭锁 · 检漏降压'],[63,'外闸交给工蚁'],[69,'锁轨送件 · 巡检臂停靠'],
 [78,'空夹具移至 02'],[82,'解锁并提取旧盖'],[86,'旧盖转入隔离格'],[92,'移向净件格'],[95,'夹起新盖'],
 [97,'新盖移至 02'],[101,'就位、紧固与撤夹'],[105,'空夹具归位'],[109,'旧件封存回程'],
 [118,'外闸回收旧匣'],[124,'两闸闭锁 · 检漏复压'],[127,'内闸回收待称'],[132,'清场复电 · 同载复扫'],[163,'复测通过 · 待旧件签收']]
const [X,Y,Z]=cell, A=348.6,B=X-.33,D=X+.33,F=-37.78,H=-29.18,K=-1.657,L=-.06,T=.49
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
 const f=(a,b)=>ease((t-a)/(b-a)),arm=tween(t,keys)
 const sled=H+(F-H)*(f(69,78)-f(109,118))
 const inner=f(55,56)-f(59,60)+f(127,128)-f(131,132)
 const outer=f(63,64)-f(68,69)+f(118,119)-f(123,124)
 const fresh=t<69?tween(t,[[56,X,L,Z],[59,X,L,-27.95],[64,X,L,-27.95],[67,X,L,H],[68,B,L,H]]):
  t<95.5?[B,L,sled]:t<103?arm:[A,K,F]
 const old=t<84?[A,K,F]:t<91.5?arm:t<118?[D,L,sled]:
  tween(t,[[119,D,L,H],[120,X,L,H],[123,X,L,-27.95],[128,X,L,-27.95],[131,X,L,Z]])
 return {t,inner,outer,arm,fresh,old,sled,grip:f(83.7,84)-f(91.5,91.8)+f(95,95.5)-f(103,103.3),
  scan:surveyPose(t<31?t:t>=132?t-132:0),stage:steps.filter(([u])=>u<=t).at(-1)[1]}
}
