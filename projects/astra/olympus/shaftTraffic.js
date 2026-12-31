import {doors07,axis07 as X,elbow07 as Z} from './shaftLimits.js'
const axis=p=>p&&(!p.plane||p.plane==='axis')&&!p.y
const throat=p=>axis(p)&&Math.abs(p.x-X)<1.25&&p.z< -1.25&&p.z>=Z-1.32
const axisBay=p=>axis(p)&&Math.abs(p.x-X)<3.58&&Math.abs(p.z)<=1.35
const landing=p=>axis(p)&&p.x>=X&&p.x<=336.95&&Math.abs(p.z-Z)<1.28
export const conflict07=p=>throat(p)||axisBay(p)||landing(p)
const lin=(x,y,t)=>x+(y-x)*t
// One local reservation. The player stays in control. Already present
// pedestrians may leave the protected area before the bed is admitted.
export function traffic07(person,gate){
 const s={active:false,admitted:false,seconds:0,frozen:false,hold:'',ant:1.24,unit:'',slots:[],returning:false}
 let unit=null
 function claim(fleet,crew){
  if(s.active||s.returning)return
  unit=fleet.s.units.find(v=>v.active&&v.type==='B01'&&v.j===2)
  if(unit)unit.yield07=true
  Object.assign(s,{active:true,admitted:false,seconds:0,unit:unit?.core||'',hold:'清场 · 两侧退让',slots:[]})
  for(const a of crew.list){
   if(a.transport||a.leg&&a.leg.kind!=='walk')continue
   const p=crew.location(a)
   if(!axisBay(p))continue
   const sign=p.x<=X?-1:1
   const lane=sign<0?1.10:-1.10
   const x=X+sign*(2.85+s.slots.filter(k=>k.sign===sign).length*.82)
   const item={i:a.i,sign,x,z:lane,from:{x:p.x,z:p.z},t:0}
   s.slots.push(item);a.yield07=item
  }
 }
 function release(){
  Object.assign(s,{active:false,admitted:false,frozen:false,seconds:0,hold:'',returning:!!unit})
  if(!unit)s.unit=''
  gate.convoy=null
 }
 function ready(crew){
  if(conflict07(person))return '请退到主轴或短井待位线外'
  if(gate.trip)return '短井尚在使用'
  if(crew.list.some(a=>!a.transport&&!a.yield07&&conflict07(crew.location(a))))return '等待通道人员退出'
  if(s.slots.some(v=>v.t<1))return '等待人员到达黄框'
  if(unit&&s.ant<2.85)return '等待 B01 退至待位'
  if(!s.admitted&&gate.doors.some(Boolean))return '复核双门闭锁'
  if(s.seconds<5)return '核对两端清场与驻车'
  return ''
 }
 function advance(dt,crew,powered){
  if(!s.active&&!s.returning)return
  if(powered&&!s.frozen&&unit&&!unit.job&&unit.wh>0){
   const target=s.returning?1.24:2.85,perMetre=3.5*60/3600/1.61
   const delta=Math.min(Math.abs(target-s.ant),dt/3.5*1.61,unit.wh/perMetre)
   unit.wh=Math.max(0,unit.wh-delta*perMetre)
   s.ant+=delta*Math.sign(target-s.ant)
   if(Math.abs(target-s.ant)<1e-8)s.ant=target
   if(s.returning&&s.ant===target){
    unit.yield07=false;unit=null;s.returning=false;s.unit=''
   }
  }
  if(!s.active)return
  if(powered&&!s.frozen)s.seconds+=dt
  s.hold=ready(crew)
  if(!s.hold&&!s.frozen&&powered)s.admitted=true
 }
 // Keep a diverted crew member on the same scheduled leg. Undo the sidestep
 // before resuming the original progress, never replace a crew ID or station.
 function divert(a,dt){
  const item=a.yield07
  if(!item)return false
  if(!s.frozen)item.t=Math.min(1,Math.max(0,item.t+(s.active?1:-1)*dt/3.5))
  if(!item.t&&!s.active){a.yield07=null;s.slots=s.slots.filter(k=>k!==item)}
  return true
 }
 function at(item){
  const {from,x,z,t}=item
  return {plane:'axis',x:lin(from.x,x,t),z:lin(from.z,z,t),angle:Math.atan2(x-from.x,z-from.z)+(s.active?0:Math.PI)}
 }
 function clip(p,dx,dz){
  if(!s.active||!axis(p))return {dx,dz}
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08))
  if(conflict07(p)&&!s.admitted)return {dx,dz}
  for(let i=1;i<=n;i++)if(conflict07({...p,x:p.x+dx*i/n,z:p.z+dz*i/n})){
   return {dx:dx*(i-1)/n,dz:dz*(i-1)/n}
  }
  return {dx,dz}
 }
 const bodies=new Map()
 function walk(a,p,to,dt){
  if(!axis(p)||to.plane!=='axis'||!a.leg)return dt
  const e=a.leg
  const x=lin(p.x,to.x,Math.min(1,dt/(e.total-e.t))),z=lin(p.z,to.z,Math.min(1,dt/(e.total-e.t)))
  if(s.active&&!conflict07(p)){
   const result=clip(p,x-p.x,z-p.z)
   if(Math.abs(result.dx-(x-p.x))>.0001||Math.abs(result.dz-(z-p.z))>.0001)return 0
  }
  if(s.admitted&&conflict07(p))return 0
  if(!throat(p)&&!throat({x,z}))return dt
  bodies.set(a.i,p)
  for(const [i,v] of doors07.entries()){
   if(Math.min(p.z,z)<=v+.42&&Math.max(p.z,z)>=v-.42&&gate.doors[i]<.999){
    const speed=e.cost/e.total
    return Math.min(dt,Math.max(0,Math.abs(p.z-v)-.65)/speed)
   }
  }
  return dt
 }
 function request(i){
  const z=doors07[i]
  return [...bodies.values()].some(p=>Math.abs(p.z-z)<1.38)
 }
 const onLeaf=i=>[person,...bodies.values()].some(p=>axis(p)&&Math.abs(p.x-X)<.88&&Math.abs(p.z-doors07[i])<.44)
 return {s,claim,release,advance,ready,divert,at,clip,walk,request,onLeaf,beginFrame:()=>bodies.clear()}
}
