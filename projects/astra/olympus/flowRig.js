import {C,V,T,P,group,disc,tube,box,ball,flange,pack,shaft,title,line,pane,hoop} from './flowKit.js'
import {cassette,tell,intake,barrel,buffer,tank,waste} from './flowAssembly.js'
import {runs,flange as D,pipeWidths,labPath,receiver,returnPort,handling} from './flowSpec.js'
import {freightPath} from './flowJobs.js'
import {clamp,freightKind} from './flowLedger.js'

export function follow(path,u){
 const pts=path.map(p=>V(...p))
 const lengths=pts.slice(1).map((p,i)=>p.distanceTo(pts[i]))
 let d=clamp(u)*lengths.reduce((a,b)=>a+b,0)
 for(let i=0;i<lengths.length;i++){
  if(d<=lengths[i]&&lengths[i])return pts[i].lerp(pts[i+1],d/lengths[i])
  d-=lengths[i]
 }
 return pts.at(-1)
}
function sleeve(g,at,dir,r,c){
 // Two independent lips, reinforced shoulder and a dry telltale between seals.
 shaft(g,C.steel,at,dir,.46,r*1.56)
 for(const d of [-1,1]){
  const center=V(...at).addScaledVector(V(...dir),d*.183)
  shaft(g,C.dark,center.toArray(),dir,.057,r*1.72)
  flange(g,center.toArray(),dir,r,c)
 }
 shaft(g,c,at,dir,.052,r*1.62,true)
}
export function buildFlow(parent,inspection=false){
 const root=group(parent),fixed=group(root),turn=group(root),links=group(root)
 root.name='POSEIDON / M01 · R02 洁污双环与独立待验'
 const mid=(D.clean+D.waste)/2
 const rings=[cassette(group(root,D.clean),C.clean,-1,false),cassette(group(root,D.waste),C.drain,1,false)]
 const ok=group(root,mid),alarm=group(root,mid)
 tell(ok,false);tell(alarm,true)
 if(inspection)barrel(group(root,mid),false)
 for(const [key,pts] of Object.entries(runs)){
  const rotor=key.endsWith('Turn'),mode=key.replace('Turn','')
  const c=mode==='branch'?C.lab:mode==='clean'?C.clean:C.drain
  const g=rotor?turn:mode==='branch'?fixed:links,r=pipeWidths[mode]/2
  // The cassette includes the rotating inlet stub.
  const path=rotor?[[pts[0][0],0,10.05],...pts.slice(1)]:pts
  if(key==='branch'){
   line(g,path.slice(0,3).concat([[287,-3.05,-24.72]]),c,r)
   line(g,[[289.2,-3.05,-24.72],...path.slice(3)],c,r)
  }else line(g,path,c,r)
  for(let i=1;i<pts.length;i++){
   const v=V(...pts[i]).sub(V(...pts[i-1])),n=v.length()
   v.normalize()
   for(let d=4;d<n-.4;d+=8){
    const p=V(...pts[i-1]).addScaledVector(v,d).toArray()
    flange(g,p,v.toArray(),r,c)
    shaft(g,C.light,p,v.toArray(),.065,r*1.72,true)
   }
  }
  if(!rotor&&mode!=='branch')for(const x of [411,399])sleeve(g,[x,...pts[3].slice(1)],[1,0,0],r,c)
  for(const i of (rotor?[1,2,pts.length-1]:mode==='branch'?[0,1,4,5]:[0,pts.length-2,pts.length-1])){
   const dir=V(...pts[i||1]).sub(V(...pts[i?i-1:0])).normalize().toArray()
   sleeve(g,pts[i],dir,r,c)
  }
 }
 for(const x of [290,325.7])sleeve(fixed,[x,-3.05,-24.72],[1,0,0],.16,C.lab)
 for(const [x,c] of [[325.99,C.orange],[327.21,C.lab]])flange(fixed,[x,-6.9,-23.6],[1,0,0],.22,c)
 for(const [dim,c] of [[receiver,C.drain],[returnPort,C.clean]]){
  const [x,y,z,w,h,d]=dim
  if(dim===returnPort){
   // Keep the installed envelope. The lower lock opens onto the solids sleeve.
   for(const s of [-1,1]){
    box(links,C.navy,x+s*.57,y,z,.46,h,d)
    box(links,C.navy,x,y-.55,z+s*.5825,.68,.25,.485)
   }
   box(links,C.navy,x,y+.5575,z,.68,.235,d)
  }else box(links,C.navy,x,y,z,w,h,d)
  for(const dir of [-1,1]){
   box(links,C.steel,x+dir*(w/2-.09),y,z,.12,h+.01,d+.01)
   box(links,c,x,y+.31,z+dir*d/2,w-.33,.07,.04,true)
   for(let n=0;n<6;n++)box(links,C.edge,x-.49+n*.194,y-.19,z+dir*d/2,.1,.36,.048)
  }
 }
 pack(fixed);pack(links);pack(turn)
 const pump=group(root),skid=intake(pump)
 const output=ball(root,C.mint,[0,0,0],.23,true)
 const rotorMark=ball(turn,C.light,[0,0,0],.38,true)
 const cargo=group(root),tray=box(cargo,C.orange,0,0,0,.58,.49,.58)
 tray.material=tray.material.clone()
 const rail=group(root)
 // Same K01 centreline as the freight return. Do not build a second track.
 if(inspection){
  tube(rail,C.steel,[316,-5.61,9.65],[431,-5.61,9.65],.48)
  tube(rail,C.edge,[431,-5.61,9.65],[431,0,7.5],.38)
  line(rail,[[326.6,-6.9,-23.6],...labPath.slice(6)],C.pilot,.17)
  for(const [x,z] of [[312,9.65],[316,9.65]])box(rail,C.track,x,-9,z,3.2,.38,1.32)
  line(rail,[[341,-5.61,-26.2],[316,-5.61,-26.2],[316,-5.61,9.65],[316,-9,9.65]],C.track,.18)
 }
 for(const o of [cargo,output,rotorMark])o.traverse(m=>m.userData.indicator=true)
 root.traverse(m=>m.layers.enable(31))
 function update(q){
  turn.rotation.x=q.a;rings.forEach(o=>o.rotation.x=q.a)
  ok.visible=!q.gate;alarm.visible=!ok.visible
  skid.position.y=-1.2*(q.k==='service'?q.m.stroke:0)
  output.visible=q.k==='lab'&&q.m.valve
  if(output.visible)output.position.copy(follow(labPath,clamp((q.t-4)/(q.m.end-20))))
  rotorMark.visible=q.clean||q.k==='grey'&&q.m.valve
  if(rotorMark.visible)rotorMark.position.copy(follow(q.clean?runs.cleanTurn:runs.greyTurn,q.clean?1-q.cleanProgress:clamp((q.t-4)/20)))
  cargo.visible=freightKind(q.k)&&q.t>=19
  if(cargo.visible){
   tray.material.color.setHex(q.k==='can'?C.clean:C.orange)
   const {radial,angle}=q.m
   if(q.t<38)cargo.position.set(431,-Math.sin(angle)*radial,Math.cos(angle)*radial)
   else if(q.t<40)cargo.position.copy(follow([[431,0,7.5],[431,-5.61,9.65]],(q.t-38)/2))
   else if(q.t<58)cargo.position.set(431-q.m.distance,-5.61,9.65)
   else{
    const x=q.k==='can'?322.6:323.16
    cargo.position.copy(follow([[316,-5.61,9.65],[316,-8.9,9.65],[x,-8.9,9.65],[x,-8.9,3.1]],(q.t-58)/3))
   }
  }
 }
 return {root,turn,skid,ok,alarm,update}
}
export function buildRack(parent){
 const g=group(parent)
 g.name='W05 / 回罐与残料分盘提升'
 buffer(g)
 const trays=['can','residue'].map(k=>{
  const p=group(g),[x,,z]=handling[k][3]
  if(k==='can')tank(p,0,0,0)
  else waste(p,0,0,0)
  for(const d of [-1,1])box(p,C.steel,.201*d,0,0,.018,.29,.2)
  const hatch=box(g,C.steel,x,1.82,z,.58,.044,.58)
  return {p,hatch,k,x}
 })
 function update(q,ore){
  for(const {p,hatch,k,x} of trays){
   p.visible=k===q?.k&&q.t<19
   if(p.visible){
    const path=freightPath(q.rows,q.j)
    p.position.copy(follow(path,q.m.lift))
    p.position.z+=clamp((q.t-16)/3)*4.1
   }
   hatch.position.x=x+(p.visible&&q.t>=1&&q.t<14||k==='residue'&&['metal','tail'].includes(ore?.k)&&ore.t>=1&&ore.t<14?.68:0)
  }
 }
 update()
 return {g,update}
}
