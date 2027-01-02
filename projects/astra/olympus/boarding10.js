import {testLimits} from './berthSpec.js'
import {cabinKPa} from './pressureSpec.js'
import {brake10,return10,still10} from './shuttle10.js'

// Read-only contact inputs in flight. The fore and aft contacts of a
// side ship witness one mechanical stroke. Never copy the central load
// or trial rating onto a flanking ship.
export function boarding10(s,unit,stroke,berthed,guard){
 const contacts=Array.from({length:3},()=>({fore:true,aft:true,ready:true,free:true,meter:true,seal:true,receiver:cabinKPa}))
 const records=[],supports=[true,true]
 let sources={crew:()=>true,life:()=>true,stop:()=>{},pressure:()=>cabinKPa}
 const connect=checks=>{sources={...sources,...checks}}
 const permit=()=>!sources.crew()?'交通保安电源失效':!sources.life()?'生命保障失电':''
 const neck=()=>supports.every(b=>b===true)?'':'短颈支承未确认'
 const crew=()=>permit()||neck()
 const id=i=>'0'+(i+1)
 const committed=i=>s.stop==='ship'+i||s.trip?.ship===i||s.trip?.claim===i
 function log(i,event){
  records.unshift({i,event,stop:s.stop,travel:s.trip?.distance??0})
  if(records.length>20)records.pop()
 }
 function read(i){
  const c=contacts[i],a=stroke(i),p=sources.pressure(i)
  const fore=c.fore===true&&(i?a.lock:a.fore)===1
  const aft=c.aft===true&&(i?a.lock:a.aft)===1
  const sleeve=a.sleeve===1&&!a.drop&&c.seal===true
  const local=!!sources.evac?.(i)
  const target=i?(local?p:c.receiver):unit.pressure
  const delta=c.meter===true&&Number.isFinite(p)&&Number.isFinite(target)?Math.abs(p-target):Infinity
  const clear=delta<=(i?.3:testLimits.match)&&Math.abs(p-cabinKPa)<=.3
  const hard=!fore||!aft?'双锁失证':!sleeve?'廊桥未密封':!berthed(i)?'泊位未锁':''
  const supply=s.pressureBlock?.(i)||(!clear?'未均压':'')
  const busy=committed(i)
  const fault=crew()||hard||supply||guard()||(c.ready!==true?'接收端未确认':c.free!==true?'接收舱已满':'')
  return {i,fore,aft,p,target,delta,clear,sleeve,busy,fault,hard,supply}
 }
 function reason(i){
  const r=read(i)
  return r.fault?'泊位 '+id(i)+' · '+r.fault:''
 }
 function leave(i){
  const r=read(i)
  // C2 / C3 each include the complete side lift and its gallery.
  // During isolation keep both ends in that one protected zone. Exit
  // through the real two-door purge, never across an unequal interface.
  const local=sources.evac?.(i)&&Number.isFinite(r.p)&&r.p>=0&&r.p<=cabinKPa+.3&&r.delta<=.3
  return crew()||r.hard||(!local&&(!r.clear||r.supply)?'原车出口未均压':'')
 }
 function retreat(t){
  if(!t)return '无接驳任务'
  if(crew())return crew()
  if(t.ship==null)return ''
  if(t.leaving)return leave(t.ship)
  const r=read(t.ship)
  // The cabin need not unload into an unavailable receiver. The guide,
  // both couplings, return end and the mother ship remain mandatory.
  return (t.distance?r.hard:'')||r.supply
 }
 function interrupt(why='人工中止'){
  const t=s.trip
  if(!t||!brake10(t,why))return false
  log(t.ship??t.aim,why)
  sources.stop(why+' · 等候原车接回')
  return true
 }
 function watch(t,passenger,feed){
  if(t.alarm)return
  const fault=!passenger?'交通保安电源失效':t.retreat?retreat(t):
   t.leaving?leave(t.ship):crew()||(t.aim==null?'':feed?'母港支路失电':reason(t.aim))
  if(fault)interrupt(fault)
 }
 function launch(indices){
  const t=s.trip
  if(t?.aim!=null&&indices.includes(t.aim)){
   interrupt('离泊申请 · 中止登舰')
   return '乘员在途'
  }
  return ''
 }
 function review(){
  const t=s.trip
  return !t?.alarm?'未请求救援':!still10(t)?'制动或复闭中':retreat(t)
 }
 function rescue(){
  const t=s.trip
  if(review()||!return10(t))return false
  log(t.ship,'复核退路 · 原车撤回')
  sources.stop('救援中 · 暂停导航')
  return true
 }
 function arrived(t){
  const place=t.home||t.end
  if(t.retreat)log(t.ship,'已接回 · '+place)
  else if(t.ship!=null)log(t.ship,t.leaving?'返回母港':'接收舱交人')
 }
 const service=()=>crew()||contacts.map((_,i)=>read(i)).find(r=>r.hard||r.supply)?.fault||''
 const reserved=()=>!!s.trip&&(s.trip.claim!=null||s.trip.ship!=null||!!s.trip.alarm||s.trip.retreat)||s.stop.startsWith('ship')
 return {contacts,records,supports,connect,read,crew,reason,leave,committed,service,reserved,interrupt,watch,launch,review,rescue,arrived}
}
