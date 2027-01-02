// Clear the real R02 staff before reserving the doorway. The vehicle has
// no passengers. A cancelled dispatch walks the same people back in reverse
// order. Standing positions are outside the gate sweep and replenishment lane.
export const centre11=431
export const in11=p=>p?.plane==='R02'&&p.z>99.03&&p.z<108.4&&
 (p.z>=102.3||p.x>centre11-1.46&&p.x<centre11+4.10)
export const checkpoint11={x:centre11-2.68,z:98.50}
export const escape11=99.49
export const post11=p=>p?.plane==='R02'&&Math.abs(p.z-checkpoint11.z)<=.26&&Math.abs(p.x-checkpoint11.x)<.24
const ok=a=>['E02','rack4'].includes(a.id)&&!a.leg&&!a.transport&&!a.retreat&&!a.dutyOverride&&
 !a.order05&&!a.order02&&!a.order08&&!a.order09&&!a.leave02&&!a.yield07&&!a.yield04
const corridor=a=>[a.id,a.leg?.id].some(k=>k&&/^(R02|depot|E02|rack[1-8])$/.test(k))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const at=(x,z)=>({x:x+centre11,z,plane:'R02'})
const offset={G03:-6.87,G12:-5.24,G11:-3.65}
function path(a,crew){
 const line=[crew.location(a)]
 if(a.id==='rack4')line.push(at(0,106))
 line.push(at(0,100.34),at(offset[a.r.id],100.34))
 return line
}
function segment(line){
 const ends=[0]
 for(let i=1;i<line.length;i++)ends.push(ends[i-1]+dist(line[i-1],line[i]))
 function point(t,reverse){
  const i=ends.findIndex((v,j)=>j&&v>=t)
  const a=line[i-1],b=line[i],q=(t-ends[i-1])/(ends[i]-ends[i-1])
  return {x:a.x+(b.x-a.x)*q,z:a.z+(b.z-a.z)*q,plane:'R02',
   angle:Math.atan2(b.x-a.x,b.z-a.z)+(reverse?Math.PI:0)}
 }
 return {length:ends.at(-1),point}
}
export function queue11(crew){
 let slots=[],leaving=false
 function check(){
  for(const a of crew.list){
   if(a.yield11||!corridor(a))continue
   if(!ok(a)||!Object.hasOwn(offset,a.r.id))return '等待后环人员过闸或其他勤务结束'
  }
  return ''
 }
 function prepare(cold=false){
  if(slots.length||check())return false
  for(const a of crew.list.filter(corridor).sort((a,b)=>offset[a.r.id]-offset[b.r.id])){
   const lane=segment(path(a,crew))
   const u=cold?lane.length:0
   a.yield11={...lane.point(u,false),moving:false}
   slots.push({a,lane,u})
  }
  leaving=false
  return true
 }
 const clear=()=>!leaving&&slots.every(v=>v.u===v.lane.length)
 function through(){
  return slots.some(({a})=>Math.abs(a.yield11.x-centre11)<1.01&&Math.abs(a.yield11.z-103)<2.46)
 }
 function step(dt,door,evac=false){
  for(const {a} of slots)a.yield11.moving=false
  if(!slots.length)return
  if(evac&&!leaving&&clear()){
   leaving=true
   for(const v of slots){
    const a=v.a
    v.exit=true
    v.lane=segment([at(0,escape11),at(offset[a.r.id],escape11),a.yield11])
    v.u=v.lane.length
   }
  }
  const v=leaving?slots.at(-1):slots.find(h=>h.u<h.lane.length)
  if(!v)return
  const {a,lane,u}=v
  const next=leaving?Math.max(0,u-dt*1.1):Math.min(lane.length,u+dt*1.1)
  const p=lane.point(next,leaving)
  if(Math.abs(p.z-103)<1.06&&door<1-1e-9)return
  a.metres+=Math.abs(next-u)
  a.yield11={...p,moving:next!==u}
  v.u=next
  if(leaving&&!next){
   if(v.exit){a.id='R02';a.exit11=true}
   delete a.yield11;slots.pop()
   if(!slots.length)leaving=false
  }
 }
 return {prepare,check,clear,through,step,slots,active:()=>!!slots.length,release(){if(slots.length)leaving=true}}
}
