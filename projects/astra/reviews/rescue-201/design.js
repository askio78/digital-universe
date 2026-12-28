// Engineering review 2.01. No dispatch, storage, save or clock binding.
import {decks,study,gates} from '../zeus-050/design.js'
import {cabinKPa as P,oxygen} from '../../olympus/pressureSpec.js'
import {footprint} from '../../olympus/medicalRoute.js'
import {fittings} from '../../olympus/portTransit.js'
export {decks,study,gates,footprint,P}
export const bays=decks.map((b,i)=>({...b,i,xr:i?153.5:110.5,stop:i?161:100,limit:i?152:112,terminal:i?94:90}))
export const walls=[112,132,152],rises=[18,24,30]
export const vols={front:20*2.4*2.7,bay:14*6*2.7*.65,lock:2.4*1.6*2.7,turn:(2.5-.75)*2.5*2.7}
export const clamp=(t,a=0,z=1)=>Math.min(z,Math.max(a,t))
export const fraction=(t,a,z)=>clamp((t-a)/(z-a))
export const rnd=(x,n=2)=>+x.toFixed(n)
export function boxes(){
 const out={}
 for(const b of bays){
  const {x,xr,d,id}=b
  Object.assign(out,{
   [id+'-turn']:[xr,-.2,d*6.5,2.5,3,2.5],
   [id+'-vestibule']:[xr,-.2,d*3.8,2.4,3,2.65],
   [id+'-wall']:[xr,-.47,d*1.93,2.26,2.48,1.06],
   [id+'-oxygen']:[xr-.5*d,-.25,d*9.15,1.1,2.7,2.4],
   [id+'-supply']:[x,-.14,d*12.65,5.4,2.8,2.6],
   [id+'-reserve']:[x+4.15*d,-.14,d*12.65,2.2,2.8,2.6],
   [id+'-service']:[x,-.14,d*14.8,5.4,2.8,1.6]
  })
 }
 return out
}
export function cable(b){
 const d=b.d,x=b.terminal,z=16.5*d
 return [[b.x,.7,13.9*d],[b.x,1.75,13.9*d],[b.x,1.75,z],[x,1.75,z],[x,22,z],[x,22,7.7*d],[x,30.65,7.7*d],[x,30.65,5*d],[92,30.65,5*d]]
}
export const length=ps=>ps.slice(1).reduce((s,p,i)=>s+Math.hypot(...p.map((v,j)=>v-ps[i][j])),0)
export const sweep=(p,q,r=.12)=>p.map((n,i)=>(n+q[i])/2).concat(p.map((n,i)=>Math.abs(n-q[i])+2*r))
export function condition(t,type=0){
 const elapsed=type===2?t:Math.min(t,30),smoke=type===1
 const p=smoke?P:Math.max(4,P*Math.exp(-.098*elapsed))
 const sealed=type!==2&&t>=30
 const pressure=type===2?Math.max(4,P*Math.exp(-.098*t)):sealed?Math.min(P,p+(t-30)*3):p
 const soot=smoke?Math.min(1,t/9)*Math.exp(-Math.max(0,t-30)/5):0
 const healthy=Math.abs(pressure-P)<=.3&&pressure*oxygen>=19.5&&pressure*oxygen<=23.5&&soot<.005
 // Acknowledgements and relief remain separate. No automatic re-opening.
 const canCheck=sealed&&healthy&&t>=(smoke?62:68)
 return {pressure,soot,healthy,canCheck,gas:vols.front*(P-p)/P,
   injected:smoke?vols.front*Math.max(0,Math.min(6,(t-30)/5)):vols.front*(pressure-p)/P}
}
export function release({a=P,b=P,o=P*oxygen,ob=P*oxygen,smoke=0,other=0,mate=false,signal=true,local=true,occupied=false,jammed=false,hold=5,signs=2}={}){
 return [a,b,o,ob,smoke,other,hold,signs].every(Number.isFinite)&&Math.abs(a-b)<=.3+1e-8&&[a,b].every(n=>Math.abs(n-P)<=.3+1e-8)&&
  [o,ob].every(n=>n>=19.5&&n<=23.5)&&[smoke,other].every(n=>n>=0&&n<.005)&&!mate&&signal&&local&&!occupied&&!jammed&&hold>=5&&signs===2
}
export function airlock(t){
 // One person or one braked cart per cycle. No occupant on either sill at closure.
 const f=(a,b)=>fraction(t,a,b)
 return {inner:f(0,2)-f(9,11),outer:f(17,19)-f(26,28),
  z:6.5-2.8*f(2,9)-3.7*f(19,26),message:t<2?'开内门':t<9?'进入前室':t<11?'关闭内门':t<17?'双闭 · 验气保压':t<19?'开外门':t<26?'撤向安全侧':t<28?'关闭外门':'复核回执'}
}
export function rescue(t,k=0){
 const medical=k===1,failed=k===2,persons=medical?3:6,total=medical?3:6
 const prep=medical?66:30,interval=medical?48:36,finish=prep+interval*total+24
 const active=Math.floor((t-prep)/interval),end=failed?Infinity:finish
 const phase=failed?0:clamp(t-prep-active*interval,0,28)
 const pending=failed?persons:persons-clamp(active,0,total)
 const used=failed?persons*t:persons*Math.min(t,prep)+Array.from({length:persons},(_,j)=>clamp(t-prep,0,interval*(j+1))).reduce((a,b)=>a+b,0)
 return {medical,failed,persons,total,active,phase,prep,interval,finish,pending,
  air:Math.max(0,1800-used),credit:!failed&&t>=end,
  state:failed?(t>=300?'主瓶空 · 外接供氧待确认':'出口不可用 · 清点待援'):t<prep?'核验端口与人员':active<total?(medical?['前员','担架','后员'][active]:'第 '+(active+1)+' 人')+' · '+airlock(phase).message:t<end?'核对安全侧名单':'收到清点回执'}
}
export function guard(energy,kW,heat,draw=kW){
 const cell=3600*energy/kW,thermal=1000*heat/draw
 return {cell,thermal,seconds:Math.floor(Math.min(cell,thermal)+1e-7)}
}
// Existing ratings are preserved. The possible independent A island replaces, never adds to, legacy endurance.
export function budget(k=0){
 const a=k===3?.096:null,f=k===1?.5:1,h=k===2?.35:1
 return [...bays.map(b=>guard(a??b.battery*.8*f,b.hold,b.buffer*h)),guard(a??6*.8*f,4.8,18*h),
   guard((a??(1*.8*f))-6*2*6/3600,.8,4*h-6*2*6/1000)]
}
export function alarm(k){
 return [['Z 主路断','A 自治直报','Z 就地保持'],['右舷火区','A 失联明示','本地声光与独立记录'],['双网失联','两端均断','无报告时禁止自动放权']][k]
}
export function ledger(remove=0){
 const parts=bays.flatMap(b=>[
  [b.id,b.i?4.8-remove:4.8,b.x,0,8*b.d],
  [b.id+'-lock',.85,b.xr,0,4.5*b.d],
  [b.id+'-power',b.i?.6:.25,b.x,0,12.65*b.d]
 ])
 const sum=fn=>parts.reduce((v,[id,m,x,y,z])=>v+m*fn(x,y,z),0)
 return {parts,mass:sum(()=>1),long:sum(x=>x-340),cross:sum((x,y,z)=>z),
  pointInertia:[sum((x,y,z)=>y*y+z*z),sum((x,y,z)=>(x-340)**2+z*z),sum((x,y,z)=>(x-340)**2+y*y)]}
}
export const correction=.35*12.65/16
export function fleet(rise){
 const fit=fittings(rise)
 return [0,1,2].map(i=>fit.sites['ship'+i])
}
