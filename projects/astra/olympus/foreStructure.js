// Ship coordinates, metres, tonnes and kN. The ratings below are simulator
// design inputs. Do not copy the HAD cantilever or K1 proof as a hull mass.
import {decks,study} from '../reviews/zeus-050/design.js'
import {cabinKPa as P} from './pressureSpec.js'
import {footprint} from './medicalRoute.js'

export const partitions=[112,132,152]
export const pressureVolume=20*2.4*2.7
export const fore=decks.map(({x,d,id},i)=>{
 const xr=i?153.5:110.5,stop=i?161:100,u=i?94:90
 const wire=[[x,.7,13.9*d],[x,1.75,13.9*d],[x,1.75,16.5*d],[u,1.75,16.5*d],
  [u,22,16.5*d],[u,22,7.7*d],[u,30.65,7.7*d],[u,30.65,5*d],[92,30.65,5*d]]
 return {id:id+'3',i,x,d,xr,stop,wire,terminal:u,lip:i?152:112,inner:4.9,outer:2.5,
  turn:[xr,0,d*6.5,2.5,3,2.5],reserve:[x+4.15*d,0,d*12.65,2.2,2.8,2.6],
  service:[x,0,d*14.8,5.4,2.8,1.6],penetrations:i?[127,128,135,136]:[]}
})
export const segmentLength=(p,q)=>Math.hypot(...p.map((x,i)=>x-q[i]))
export function conduit(h){
 return h.wire.slice(1).map((q,i)=>{
  const p=h.wire[i]
  return {m:segmentLength(p,q),at:q.map((v,k)=>(v+p[k])/2),size:q.map((v,k)=>.14+Math.abs(v-p[k]))}
 })
}
// Keep ledger rows distinct. Provision for a spare rack carries no mass.
export function hardware(){
 const rows=[]
 const row=(id,t,at,size,source='设计预算')=>rows.push({id,t,at,size,source})
 for(const h of fore){
  const {x,d,id,i,xr}=h
  row(decks[i].id,decks[i].tons,[x,0,d*8],[14,3.6,6],'计算舱台账')
  if(i)row('A-shoe',1.2,[x,-1.85,-8],[3,.13,1.12],'原可卸配重')
  row(id,.85,[xr,0,4.5*d],[2.5,3,5.5])
  row(id+'-frame',.12,[xr,0,1.6*d],[2.55,3,.42])
  row(id+'-power',i?.60:.25,[x,0,12.65*d],[5.4,2.8,2.6])
  for(const [j,v] of conduit(h).entries())row(id+'-line'+j,v.m*.0012,v.at,v.size,'双管及夹具 1.2 kg/m')
  for(const a of h.penetrations)row(id+'-collar'+a,.008,[a,1.75,-16.5],[.2,.5,.5])
  row(id+'-firestop',.024,[h.terminal,26,7.7*d],[.5,4.8,.5])
 }
 for(const x of partitions)row('F'+x,.18,[x,0,0],[.32,3.5,3.5])
 return rows
}
// Four supports share the worst axial proof and factored dead load.
// Independent frames, so never credit an adjacent computer rack as a support.
export function structuralProof({pressure=P,g=study.force,skew=study.uneven,pads=4,extra=0,stroke=study.stroke}={}){
 if(![pressure,g,skew,pads,extra,stroke].every(Number.isFinite)||pressure<0||g<0||skew<1||
    !Number.isInteger(pads)||pads<1||pads>4||extra<0||stroke<0)throw RangeError('支座试载参数无效')
 const loads=[]
 function add(id,m,width,height,rating,arm=.1){
  const thrust=1.5*pressure*width*height/pads
  const weight=(m+extra)*9.81*g*skew/pads
  const reaction=Math.hypot(thrust,weight),bend=weight*arm
  const ratio=Math.max(reaction/rating,bend/6)
  loads.push({id,m,thrust,weight,reaction,bend,rating,ratio,safe:pads===4&&ratio<=1})
 }
 for(const h of fore){
  add(h.id,.97,1.6,2.32,180)
  add(h.id+'-pack',h.i?.6:.25,0,0,12,1.55)
 }
 for(const x of partitions)add('F'+x,.18,2.4,2.7,270)
 const gap={axial:2.4-footprint.swing,turn:2.5-footprint.swing,
  chamber:2.4-footprint.fold,width:1.6-footprint.width,drawer:study.aisle-stroke,
  frame:Math.min(...fore.map(h=>Math.abs(h.xr-h.lip)-1.25-.16)),
  spare:4.15-1.1-2.7,wire:16.5-.12-14.8-.8}
 const added=hardware().filter(r=>!['Z','A','A-shoe'].includes(r.id)).reduce((s,r)=>s+r.t,0)
 return {loads,gap,added,peak:Math.max(...loads.map(r=>r.ratio)),
  safe:loads.every(r=>r.safe)&&Object.values(gap).every(v=>v>0)&&stroke<=study.stroke}
}

// Read the actual workbench catalogue and installation centres. K1 mounts
// are on ±Y, not the walking atlas's mirrored Z maintenance access points.
export function mounted(slots,ports,library){
 if(!Array.isArray(slots)||slots.length!==4||ports.length!==4)throw Error('缺少四座 K1 清单')
 return slots.flatMap((id,i)=>{
  if(id===null)return []
  const m=library.find(q=>q.id===id),p=ports[i],at=p.at.toArray()
  if(!m||m.type!=='K1'||!Number.isFinite(m.mass)||m.mass<=0||!at.every(Number.isFinite))throw Error('K1 未登记载荷')
  return [{id:p.id+' '+id,t:m.mass,at,source:'K1 目录 · 锁座基准'}]
 })
}
