// Isolated studies. Never call the live navigation controller or a storage writer.
import {ease,roster} from '../../olympus/gaiaSpec.js'
export {roster,ease}
export const ward={a:40,b:60,door:42.6,z:3.65,triage:45.6,iso:56.4,lock:[48,52.4],clear:1.6}
export const sled={length:2,width:.65,handle:1.42,side:.74,margin:.08}
export const lerp=(a,b,t)=>a+(b-a)*t
export const f=(t,a,b)=>ease((t-a)/(b-a))
export const narrow=1.36,guard=1.40
// Bounding rectangle, including folded grips. Camera scale is unrelated.
export const cross=(a,L=2,W=.65)=>Math.abs(Math.cos(a))*W+Math.abs(Math.sin(a))*L
export const sweep=(L=2,W=.65)=>Math.hypot(L,W)+2*sled.margin
// Both operators enter fore/aft, move to side detents before rotation or vertical travel.
export const alarm=(mode,t)=>{
 const jam=mode===1,hold=mode===2
 const damper=t>=1&&!hold,outer=!jam&&damper?f(t,2,3)-f(t,7.5,8.5):0
 const inner=!jam&&damper?f(t,12,13)-f(t,17.5,18.5):0
 const x=5.6+4.6*(jam||hold?0:f(t,3,7.5)+f(t,13,17.5))+1.6*(jam||hold?0:f(t,13,17.5))
 const status=hold?'专排失效 · 双门关闭':jam?'前门闭锁未证 · 禁止开后门':
  t<2?'隔离床预留 · 校验专排':t<8.5?'前门开闭 · 队伍进入缓冲':t<12?'双门锁止 · 等待压差确认':t<18.5?'后门接车 · 前门保持闭锁':'隔离位锁定 · 待床旁签收'
 return {outer,inner,x,status,damper}
}
// Transport controls for a single mock patient. One consumable issue per episode.
// Pause, retry and duplicated confirmations must not duplicate a patient or stock.
export function ticket(){
 const q={id:'AS–01',owner:'护送组',stock:4,sealed:0,bed:null,stage:0,relief:false}
 function event(name,ok=true){
  if(!ok)return false
  switch(name){
   case 'reserve':if(q.stage||!q.stock)return false;q.bed='AS-I';break
   case 'arrive':if(q.stage!==1)return false;break
   case 'match':if(q.stage!==2)return false;break
   case 'accept':if(q.stage!==3||!q.stock)return false;q.owner='G08';q.stock--;q.sealed++;break
   case 'relieve':if(q.stage!==4)return false;q.owner='G04';q.relief=true;break
   case 'release':if(q.stage!==5)return false;q.owner='本人随护';break
   case 'close':if(q.stage!==6)return false;q.owner='归舱';q.bed=null;break
   default:return false
  }
  q.stage++;return true
 }
 return {q,event}
}
export function receipt(mode,t){
 const {q,event}=ticket()
 if(mode===2)q.stock=0
 const states=['接收待命','已预留 · 护送组负责','到床待核 · 尚未接收','腕带与工单相符','双签完成 · 床位在用','接班双签 · 监护延续','解除隔离 · 随护返舱','A01–07 到舱 · 床位复核后释放']
 for(const [k,e] of ['reserve','arrive','match','accept','relieve','release','close'].entries()){
  if(t<[1,4,7,9,12,15,18][k])break
  event(e,!(mode===1&&k===2))
 }
 return {...q,status:mode===2?'缺包 · 叫援补给，暂停发车':mode===1&&t>=7?'腕带不符 · 保留原责任人':states[q.stage]}
}
export const watches=[
 {ids:[3,5,6,7],title:'09:00　乙班演练',hint:'G04、G07 护送 · G08 接收 · G05 留桥'},
 {ids:[7,3,8,9],title:'18:00　延时交班',hint:'G04 睡满八小时方可接班 · G10 留桥'},
 {ids:[8,9,10,11],title:'16:00　丙班缺口',hint:'无第三名独立接收员 · 先叫援'}]
export function fatigue(mins,rest,qualified=true){
 const owed=Math.max(0,mins-rest)
 return {owed,ok:qualified&&owed===0}
}
export const ledger=(kits=4,used=1,perDay=1,delay=2)=>({balance:kits-used,
 days:(kits-used)/perDay,order:kits-used<=perDay*delay+1})
export function liftPlan(mode){
 const depth=[3.54,3.54*.85,3.02][mode],w=[2.34,2.34,2.7][mode]
 return {depth,w,end:depth-(2*sled.handle+.60+.16),side:w-(2*sled.side+.56+.16)}
}
export function throat(t,mode){
 const blocked=mode!==0
 const z=-3.68+3.68*f(t,0,4),a=Math.PI*.5*(1-f(t,4,9))
 return {z,a,x:blocked?0:5.85*f(t,10,18),side:f(t,2,4)-f(t,9,10),
  status:t<4?'清空收纳带 · 折回端把':t<9?'定点回转 · 护送员沿外缘换位':blocked?
   mode===1?'1.40 m 保护带超宽 · 停车':'共桥中断 · 就地供氧待援':'窄段前后串列 · 两端掌控'}
}
