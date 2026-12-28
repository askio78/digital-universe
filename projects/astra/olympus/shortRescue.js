import {cleanAir,matched} from './forePressure.js'
import {fore} from './foreStructure.js'
import {airlock} from '../reviews/rescue-201/design.js'

export const shortLock=i=>({...cleanAir(),...fore[i],x:fore[i].xr,short:true,outer:0,inner:0,want:'',
 failed:false,cycles:0,receiver:false,armed:false,spare:3600,external:0,
 cell:.8,heat:0,online:true,breaker:true,clock:0,waiting:[],arrived:[],received:[],drill:null,queue:'',hold:5,report:'待接应'})
export const stopId=b=>'ax'+b.short.stop
export const readyLock=l=>l.online&&l.cell>1e-7&&l.heat<4
export function shortRescue(bays,front,changed){
 const open=b=>{
  const l=b.short
  return l.armed&&l.receiver&&!l.failed&&readyLock(l)&&matched(b.atmo,front.outside[b.i])&&matched(l,b.atmo)
 }
 function enabled(b){return open(b)&&!b.short.drill}
 function remember(b,ids){
  const l=b.short
  for(const id of ids)if(!l.waiting.includes(id)&&!l.received.includes(id))l.waiting.push(id)
 }
 function count(b,points){
  const l=b.short
  const hit=points.filter(({p})=>p?.plane==='axis'&&Math.hypot(p.x-l.stop,p.z)<.82)
  const arrived=l.waiting.filter(id=>hit.some(a=>a.id===id))
  if(arrived.join()!==l.arrived.join()){l.arrived=arrived;changed()}
  if(l.queue&&!points.some(a=>a.id===l.queue&&Math.abs(a.p.x-l.x)<.98&&Math.abs(a.p.z)>.02&&Math.abs(a.p.z)<6.49))l.queue=''
 }
 const target=id=>{
  const b=bays.find(b=>b.short.waiting.includes(id))
  return b?stopId(b):null
 }
 function command(b,k,occupied,normal){
  const l=b.short
  const ok=msg=>{l.report=msg;changed();return true}
  const no=msg=>{l.report=msg;return false}
  if(k==='oxygen'){
   if(!l.spare||l.drill)return no('外接储瓶不可用')
   l.external=l.spare;b.air+=l.spare;l.spare=0
   return ok('验气签收 · 外接 3,600 人秒')
  }
  if(k==='receipt'){
   if(!l.receiver||!l.arrived.length||!open(b))return no('接收员须在安全端核实到达')
   l.received.push(...l.arrived)
   l.waiting=l.waiting.filter(id=>!l.arrived.includes(id));l.arrived=[]
   return ok(l.waiting.length?'分批接收 · 仍有人在途':'安全端已签收 · 核对全舱')
  }
  if(k==='abort'&&l.drill){
   l.drill=null;l.inner=l.outer=0;l.hold=0
   return ok('训练中止 · 无实员撤出回执')
  }
  if(occupied||l.inner||l.outer||l.queue||l.drill)return no('门区占用 · 先清空或停止训练')
  if(k==='fail'){
   l.failed=!l.failed
   if(l.failed){l.armed=l.receiver=false}
   return ok(l.failed?'落点不安全 · 禁止通过':'落点恢复 · 重新接应')
  }
  if(k==='receiver'){
   if(l.failed||!readyLock(l)||!matched(b.atmo,front.outside[b.i]))return no('接应端环境或电热不合格')
   if(l.waiting.length&&l.receiver)return no('接收员不得擅离')
   l.receiver=!l.receiver;l.armed=false
   return ok(l.receiver?'安全端有人接应 · 待授权':'解除接应')
  }
  if(k==='arm'){
   if(!l.armed&&(!l.receiver||l.spare||l.failed||!readyLock(l)||!matched(l,b.atmo)||
    !matched(b.atmo,front.outside[b.i])))return no('先验气接氧并确认安全端有人')
   if(l.armed&&l.waiting.length)return no('请先签收人员')
   l.armed=!l.armed
   if(l.armed&&!normal)remember(b,b.occupants)
   return ok(l.armed?'授权单列通过 · 双门仍互锁':'救援闸解除授权')
  }
  if(k==='six'||k==='cart'){
   if(!enabled(b)||b.persons||l.waiting.length)return no('须在空舱、确认接应和授权后演练')
   const cart=k==='cart'
   l.drill={time:0,prep:cart?66:30,period:cart?48:36,n:cart?3:6,cart,done:0,
    manifest:cart?['前护送','担架','后护送']:Array.from({length:6},(_,i)=>'单列 '+(i+1))}
   return ok('空舱联动演练 · 不写人员签收')
  }
  return false
 }
 // Empty-room proof cycle drives the installed doors, interlocks and power.
 // Its training silhouettes are never entered in the live medical register.
 function run(b,dt){
  const l=b.short,r=l.drill
  if(!r)return false
  if(!open(b)||b.persons||!matched(l,front.outside[b.i])){
   l.drill=null;l.inner=l.outer=0;l.hold=0;l.report='联锁中止 · 不得签收';changed();return false
  }
  const end=r.prep+r.n*r.period+24
  r.time=Math.min(end,r.time+dt)
  const n=Math.floor((r.time-r.prep)/r.period),t=r.time-r.prep-n*r.period
  const a=airlock(n>=0&&n<r.n?Math.min(28,t):0)
  const passed=Math.max(0,Math.min(r.n,n+Number(t>=28)))
  l.cycles+=passed-r.done;r.done=passed
  l.inner=a.inner;l.outer=a.outer
  l.report=n<0?'准备 · 接应与止动':n>=r.n?'安全端清点':r.manifest[n]+' · '+a.message
  if(end-r.time<1e-7){
   l.report=(r.cart?'双护送':'六人')+'演练 '+end+' s · '+r.done+' 轮 · 无实员回执'
   l.drill=null;changed()
  }
  return true
 }
 return {enabled,command,count,remember,target,run}
}
