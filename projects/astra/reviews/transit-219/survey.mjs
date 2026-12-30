import {passages,groups} from '../../olympus/passages.js'
import {worldPoint,passageLines} from '../../olympus/passagePlot.js'
import {height} from '../../olympus/flagDeck.js'
import {carrierPath} from '../../olympus/flagRescue.js'
import {gate} from '../../olympus/flagSpec.js'
import {footprint as g,clearance} from '../../olympus/medicalRoute.js'
import {ward} from '../../olympus/medicalSpec.js'
import {route} from '../../olympus/returnRoutes.js'
import {pilot} from '../../olympus/pilotSpec.js'
import {pressure} from '../../olympus/pressure.js'
import {edgeOpen} from '../../olympus/pressureBoundary.js'
import {compartments} from '../../olympus/pressureSpec.js'
import {rescueWay} from '../../olympus/escape.js'
import {PORT,clearance as evaLimit} from '../../olympus/eva.js'
export const round=n=>+n.toFixed(5)
export const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
export const len=p=>p.slice(1).reduce((a,v,i)=>a+dist(v,p[i]),0)
export function jam(map,active,span=true){
 const dc=pressure(map.fit,true);dc.escape=rescueWay({x:201,y:0,z:0},dc)
 if(!dc.escape.configure(active,span))throw Error('Bypass case invalid')
 return dc
}
export function survey(map=passages(undefined,undefined,true,true,true)){
 const nodes={},edges=[],places=map.places.map(p=>p.id)
 const location=n=>{
  const p=worldPoint(n,map.fit)
  if(n.plane==='bridge')p[1]+=height(n.x,n.z)
  return p.map(round)
 }
 for(const n of map.nodes.values())nodes[n.id]={p:location(n),name:n.name,group:n.group,tip:n.tip,type:n.type,plane:n.plane}
 const zones=compartments(map.fit,true)
 const cases={jam:jam(map,true),both:jam(map,true,false)}
 for(const [key,id] of [['ax','AX'],['g01','G01']]){
  const z=zones.find(v=>v.id===id)
  const dc={s:{id,revision:0},zone:()=>z,busy:()=>true,failed:()=>false}
  dc.escape=rescueWay({x:201,y:0,z:0},dc);cases[key]=dc
 }
 function add(a,b,k,p,c,off=[]){
  const m=len(p)
  edges.push({a,b,k,p:p.map(q=>q.map(round)),m:round(m),c:round(c??m),off})
 }
 for(const {a,b,points,kind:k} of passageLines(map)){
  let p=points
  if(k==='walk'&&a.plane==='bridge'&&b.plane==='bridge'){
   const n=Math.ceil(dist(p[0],p[1])/.16)
   p=Array.from({length:n+1},(_,i)=>location({plane:'bridge',x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}))
  }
  const off=[]
  for(const [f,dc] of Object.entries(cases))if(!edgeOpen(dc,a,b,k)||!edgeOpen(dc,b,a,k))off.push(f)
  if(k==='lift')off.push('lift')
  if(k==='lift'||k==='rescue')off.push('x100')
  if(k==='hangar'&&[a.id,b.id].some(x=>/^H[LR].*(car0|lift0)$/.test(x)))off.push(a.z>0?'hl':'hr')
  if(k==='ring'&&a.x===201)off.push('r01')
  if([a.id,b.id].includes('P3'))off.push('hot')
  if([a.id,b.id].includes('pc-ship0'))off.push('dock')
  const weight=a.edges.find(v=>v.to===b&&v.kind===k).cost
  add(a.id,b.id,k,p,weight,off)
  // On a rotating ring the unrolled arc is the exact length, unlike a chain of drawing chords.
  if(k==='walk'&&['R01','R02'].includes(a.plane)&&a.plane===b.plane&&a.z===b.z)edges.at(-1).m=round(Math.abs(a.x-b.x))
 }
 for(const d of [1,-1])add(d===1?'brPhold':'brShold',d===1?'ax154':'ax158','pod',carrierPath(d))
 const rad=nodes['P01-out'].p[2]
 if(rad<evaLimit(PORT))throw Error('EVA radius')
 add('P01-out','S01-out','eva',Array.from({length:129},(_,i)=>[PORT,rad*Math.sin(i*Math.PI/128),rad*Math.cos(i*Math.PI/128)]))
 const cargo=[route('B','M02'),pilot]
 return {nodes,edges,groups,places,cargo,meters:{...g,bridge:gate.clear,sideGate:gate.sideGap,medical:ward.clear,buffer:ward.B-ward.A,lift:[0,1,2,3].map(i=>clearance(i)),rad},home:map.home.id,rise:map.fit.rise}
}