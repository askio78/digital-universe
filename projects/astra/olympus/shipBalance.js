import {bridgeManifest} from './flagSpec.js'
import {manifest} from './crossLine.js'
import {hardware,mounted,structuralProof} from './foreStructure.js'
import {layoutOf,defaults,riseOptions} from './harbour.js'
import {cells,positionOf} from './hangars.js'
import {shell,proof} from './hadesSpec.js'
import {speed} from './rotation.js'
import {ratings} from './powerSpec.js'

// A replaceable simulation loading book. Never infer an installed mass from
// a proof force, the HAD test parent's 50,000 t, or the unrolled crew map.
const fixed=[...hardware(),...bridgeManifest()]
const dims=(id,t,at,size,source='设计估算')=>({id,t,at,size,source})
export const trialBook=Object.freeze({
 spine:12500,bow:3600,engines:6900,ring:4800,hangar:930,harbour:1750,propellant:3100,
 hades:proof.mass,ship0:640,ship1:490,ship2:720,boat:18,person:.085,ant:.08,
 acceleration:.35,margin:.20
})
const validPoint=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
const check=(yes,msg)=>{if(!yes)throw Error(msg)}
export function massProperties(rows){
 let total=0
 const first=[0,0,0],I=[0,0,0,0,0,0],seen=new Set()
 for(const {id,t,at,size=[0,0,0],ring} of rows){
  check(typeof id==='string'&&id.length&&!seen.has(id),'重复或缺失载荷编号')
  seen.add(id)
  check(Number.isFinite(t)&&t>=0&&validPoint(at)&&validPoint(size)&&size.every(v=>v>=0),'无效质量或坐标')
  const [x,y,z]=at,[a,b,c]=size,u=x-340
  const d=ring?100**2:(b*b+c*c)/12,e=ring?5000+a*a/12:(a*a+c*c)/12,f=ring?e:(a*a+b*b)/12
  total+=t
  const components=[d+y*y+z*z,e+u*u+z*z,f+u*u+y*y,-u*y,-u*z,-y*z]
  first[0]+=t*u;first[1]+=t*y;first[2]+=t*z
  components.forEach((v,i)=>I[i]+=t*v)
 }
 check(total>0&&[...I,...first,total].every(Number.isFinite),'空表或量程溢出')
 const [x,y,z]=first.map(v=>v/total),shift=[y*y+z*z,x*x+z*z,x*x+y*y,-x*y,-x*z,-y*z]
 const tensor=I.map((v,i)=>v-shift[i]*total)
 return {total,first,cg:[340+x,y,z],tensor}
}
// Three parallel nozzles. Barycentric shares conserve total thrust, cancelling
// transverse pitch and yaw at the measured mounting centres.
export function distribute(jets,cg,thrust,margin=.2){
 check(jets.length===3&&jets.every(q=>Number.isFinite(q.y)&&Number.isFinite(q.z))&&validPoint(cg)&&
  Number.isFinite(thrust)&&thrust>=0&&margin>=0&&margin<1,'推力线输入无效')
 const [a,b,c]=jets,[,y,z]=cg
 const det=(b.z-c.z)*(a.y-c.y)+(c.y-b.y)*(a.z-c.z)
 check(Math.abs(det)>1e-6,'三机安装点共线')
 const u=((b.z-c.z)*(y-c.y)+(c.y-b.y)*(z-c.z))/det
 const v=((c.z-a.z)*(y-c.y)+(a.y-c.y)*(z-c.z))/det
 const shares=[u,v,1-u-v]
 const error=k=>shares.reduce((n,w,i)=>n+w*jets[i][k],0)
 const residual=Math.hypot(error('y')-y,error('z')-z)*thrust
 const peak=Math.max(...shares)*3,headroom=1/peak
 return {shares,headroom,thrust,rawMoment:Math.hypot(y,z)*thrust,residual,
   feasible:residual<1e-5&&shares.every(w=>w>=0)&&headroom>=1-margin}
}
export function balanceCase(input={},book=trialBook){
 for(const k of Object.keys(trialBook))check(Number.isFinite(book[k])&&book[k]>0,'缺少取数 '+k)
 const {rise=24,mask=7,bays=0,k1=[],extra=[],fuel=1,phases=[0,0],jets}=input
 check(riseOptions.includes(rise)&&Number.isInteger(mask)&&mask>=0&&mask<=7&&
  Number.isInteger(bays)&&bays>=0&&bays<=3&&Number.isFinite(fuel)&&fuel>=0&&fuel<=1,'配载工况无效')
 const R=[
  dims('龙骨与通道',book.spine,[340,0,0],[640,22,22]),
  dims('舰首与舰桥',book.bow,[92,5,0],[155,46,48]),
  dims('动力与散热',book.engines,[568,0,0],[200,60,60]),
  dims('主能源储备',book.propellant*fuel,[520,0,0],[82,15,15],'能量余量折算，非实测燃料'),
  dims('母港 C',book.harbour,[316,-46+rise/3,0],[82,67,144]),
  dims('HAD-01',book.hades,shell.slice(0,3),shell.slice(3),'沿用局部试载输入'),
  ...fixed,...k1,...extra.map(r=>({...r}))]
 for(const d of [1,-1])R.push(dims(d===1?'HL':'HR',book.hangar,[316,35,58*d],[108,29,32]))
 for(const [i,hub] of [201,431].entries()){
  R.push({...dims('R0'+(i+1),book.ring,[hub,0,0],[24,0,0]),ring:true})
 }
 for(const f of layoutOf({...defaults(),rise}))if(mask&(1<<f.i))R.push(dims(f.name,book['ship'+f.i],f.at,f.box.slice(3)))
 for(const cell of cells)if(bays&(cell.d>0?1:2))R.push(dims('试装 '+cell.id,book.boat,positionOf(cell),[16,6,12.8]))
 for(const r of R)if(r.rotor!=null){
  const [x,y,z]=r.at,a=phases[r.rotor]
  r.at=[x,y*Math.cos(a)-z*Math.sin(a),z*Math.cos(a)+y*Math.sin(a)]
 }
 const m=massProperties(R)
 const forces=distribute(jets,m.cg,m.total*book.acceleration,book.margin)
 return {...m,forces,rows:R,rise,mask,bays,certified:false,
  angularX:book.ring*10000*speed-book.ring*10000*speed+
   R.filter(r=>r.rotor!=null).reduce((s,r)=>s+(r.rotor?-1:1)*r.t*(r.at[1]**2+r.at[2]**2)*speed,0)}
}
export function survey(jets,k1){
 const cases=[]
 for(const rise of riseOptions)for(let mask=0;mask<8;mask++)for(let bays=0;bays<4;bays++)for(const installed of [false,true]){
  const {rows,...q}=balanceCase({rise,mask,bays,k1:installed?k1:[],jets})
  cases.push({...q,installed})
 }
 return cases
}
export function shipBalance(d,systems,ports,library,jets){
 const state={active:false,rise:null,mask:null,bays:null,omit:false,mix:false}
 const sockets=()=>mounted(systems.slots,ports,library)
 function read(sim=state.active){
  const {portOps:p,grid,crew,boat,gaia,g=gaia.s.stores,rings}=d
  const mask=[0,1,2].reduce((v,i)=>v+(p.berthed(i)?1<<i:0),0)
  const extra=[]
  const place=(id,t,at,k)=>{if(t>0)extra.push({...dims(id,t,at,[0,0,0],'实况位置或库存 · 质量按登记或预算'),rotor:k})}
  const line=manifest(d.mission.live.state)
  place('B1 已收',line.accepted/1000,[316,0,12])
  place('B1 在途',line.transit/1000,[330,0,0])
  const kg=g.water+g.food+g.oxygen+g.solid
  place('盖亚库存',kg/1000,[431,0,100],1)
  place('损管储气',d.pressure.s.gas*.0012,[353,0,0])
  place('五型工蚁',trialBook.ant*(d.ants?.units?.length||0),[316,0,0])
  const person=(id,p)=>{
   if(p?.plane==='R01'||p?.plane==='R02'){
    const i=Number(p.plane==='R02')
    place(id,trialBook.person,[(i?431:201)+p.z-100,-Math.sin(p.x/100)*100,Math.cos(p.x/100)*100],i)
   }else place(id,trialBook.person,p?.plane==='axis'?[p.x,0,p.z]:[316,0,0])
  }
  person('舰长',d.position())
  for(const a of crew.list)person(a.r.id,crew.location(a))
  if(!sim&&boat.desk.s.parked)place('EX-01',trialBook.boat,positionOf(boat.desk.s.home))
  return balanceCase({rise:sim?state.rise:p.s.fit.rise,mask:sim?state.mask:mask,bays:sim?state.bays:0,
   k1:sim&&state.omit?[]:sockets(),fuel:Math.max(0,Math.min(1,grid.s.fuel/ratings.fuelMJ)),jets,extra,
   phases:rings.map(r=>r.rotation.x)})
 }
 const proof=structuralProof()
 function change(k){
  if(k==='live'){state.active=false;return}
  if(k==='mix'){state.mix=!state.mix;return}
  if(!state.active)Object.assign(state,{active:true,rise:d.portOps.s.fit.rise,mask:7,bays:0,omit:false})
  if(k==='rise')state.rise=riseOptions[(riseOptions.indexOf(state.rise)+1)%3]
  if(k==='bays')state.bays=(state.bays+1)%4
  if(k==='mask')state.mask=(state.mask+1)%8
  if(k==='omit')state.omit=!state.omit
 }
 function mix(power){
  if(!state.mix||!power||d.portOps.active()||d.cores.abnormal())return null
  const f=read(false).forces
  return f.feasible&&power/100<=f.headroom?f.shares.map(w=>3*w):null
 }
 return {read,state,change,mix,proof,export:()=>({reference:[340,0,0],unit:'t, m, kN, s',model:'simulation / provisional',book:trialBook,
  live:read(false),selected:read(),proof,cases:survey(jets,sockets())})}
}
