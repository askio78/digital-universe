// Adapted from the approved 2.23 section. Only the live plant owns motion.
import {T,box,pane,group,pack} from './parts/model/primitives.js'
import {person} from './gaiaPerson.js'
import {buildWay} from './crewWay.js'
import {trolley05} from './bypassCart.js'
import {links,gates,seams} from './crewWay.js'
import {limits,van} from './bypassLimits.js'
import {muster,reserve} from './pressureSpec.js'

const data={links,gates,seams,muster,reserve,clear:limits.clear,ax:[341,344.1,355.9,359]}
const mint=0x48f7cd,blue=0x6bd3ff,amber=0xffba46,red=0xff445d,
 white=0xc5d6e3,steel=0x52728b,slate=0x304a63,ink=0x0d2134
const light=(c,alpha=1)=>new T.MeshBasicMaterial({color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1})
function ring(root,r,w,col){
 const m=new T.Mesh(new T.RingGeometry(r-w,r,64),light(col))
 m.rotation.x=-Math.PI/2;root.add(m);return m
}
function frame(root,x,y,z,w,h,d,color,alpha=.78){
 const m=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,h,d)),new T.LineBasicMaterial({color,transparent:true,opacity:alpha}))
 m.position.set(x,y,z);root.add(m);return m
}
function gallery(p,data){
 const way=buildWay(true,false,true),root=way.root
 p.add(root);root.position.y=1.69
 // Architectural cutaway only. Keep the jambs and dynamic doors intact,
 // clipping the roof and long side cladding above the handrail.
 const mat=new T.Matrix4(),widths=[]
 for(const o of root.children){
  if(!o.isInstancedMesh){if(o.isMesh)o.visible=false;continue}
  let n=0
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,mat)
   const a=mat.elements,x=a[12],y=a[13],z=a[14],w=a[0],h=a[5],d=a[10]
   const jamb=data.gates.some(k=>Math.abs(z-k)<.001)&&Math.abs(w-.67)<.001
   if(jamb) widths.push(2*Math.min(...data.links.map(t=>Math.abs(x-t)))-w)
   const portal=(data.gates.some(k=>Math.abs(z-k)<.001)&&w<1)||(data.seams.includes(x)&&d<.5)
   if(!portal&&y-h/2>-.93)continue
   if(!portal&&y+h/2>-.93){
    const low=y-h/2;a[5]=-.93-low;a[13]=low+a[5]/2
   }
   if(a[5]>.001)o.setMatrixAt(n++,mat)
  }
  o.count=n;o.instanceMatrix.needsUpdate=true
 }
 if(widths.length!==12||widths.some(w=>Math.abs(w-data.clear)>.001))throw Error('G01 门框几何有变，暂停放行')
 return way
}
function axis(p,d){
 const g=group(p)
 for(let x=238;x<528;x+=4){
  box(g,ink,x,-.34,0,3.985,.56,4.6)
  box(g,slate,x,-.05,0,3.965,.1,2.8)
  box(g,0x293e54,x,-.52,0,3.68,.4,4.8)
  for(const s of [-1,1]){
   box(g,steel,x,-.02,s*1.73,3.96,.07,.68)
   box(g,0xe9a948,x,.009,s*1.17,3.95,.012,.05,true)
   if(s<0&&d.links.some(v=>Math.abs(x-v)<4)||s>0&&x>=520)continue
   box(g,ink,x,.24,s*2.17,3.98,.58,.2)
   box(g,steel,x,.56,s*2.17,3.96,.095,.23)
   box(g,blue,x,.614,s*2.17,3.19,.025,.075,true)
   for(const a of [-1.8,1.8])box(g,slate,x+a,.27,s*2.22,.24,.9,.24)
  }
 }
 box(g,slate,524,-.31,6,4,.62,8)
 box(g,ink,524,-.42,8,9,.72,5)
 for(const v of [-1,1]){
  box(g,steel,524+v*1.88,.22,4,.18,.45,4)
  box(g,blue,524+v*1.88,.46,4,.08,.04,4,true)
  box(g,steel,524+v*3,.94,8,1.6,2,3.6)
  box(g,ink,524+v*3,1.99,8,1.2,.11,3.3)
  box(g,mint,524+v*3,2.05,8,.3,.03,2.7,true)
 }
 for(const x of [...d.ax,...d.seams]){
  const z=d.seams.includes(x)?-18.5:0
  if(z)continue
  for(const j of [-1,1]){
   box(g,ink,x,1.08,j*1.76,.56,2.25,.34)
   box(g,steel,x,1.08,j*1.76,.61,2.14,.31)
   box(g,blue,x,2.16,j*1.76,.47,.12,.31,true)
  }
  box(g,steel,x,.024,0,.33,.042,3.18)
 }
 for(const m of d.muster){
  const z=m.postZ
  box(g,white,m.x,.7,z,1.38,1.42,.55)
  box(g,ink,m.x,1.16,z,1.41,.57,.59)
  box(g,mint,m.x,1.34,z,1.19,.11,.61,true)
 }
 for(const m of d.reserve)frame(p,m.x,.9,m.z,m.size[0],1.8,m.size[2],blue,.32)
 for(const x of d.links){
  const a=group(g,x,0,0)
  for(const s of [-1,1]){
   box(a,ink,s*1.77,-.36,-9.25,.19,.66,14.55)
   box(a,steel,s*1.77,.776,-9.25,.19,.068,14.55)
   box(a,blue,s*1.77,.816,-9.25,.07,.024,14.38,true)
   for(let i=0;i<7;i++){
    box(a,slate,s*1.82,.08,-3.3-i*2,.21,1.52,.25)
    box(a,white,s*1.82,.85,-3.3-i*2,.22,.055,.24)
   }
  }
  box(a,ink,0,-.38,-9.25,3.6,.6,14.4)
  for(let i=0;i<12;i++)box(a,slate,0,-.016,-2.83-i*1.14,1.79,.048,1.12)
  for(const z of [-2.64,-16.15]){
   box(a,white,0,.04,z,2.25,.015,.12,true)
   for(let k=-4;k<=4;k++)box(a,amber,k*.26,.05,z+.18,.16,.018,.1,true)
  }
 }
 box(g,steel,316,.77,-20.43,156,.084,.1)
 for(const [a,b] of [[238,243.2],[246.8,311.2],[314.8,385.2],[388.8,394]])
  box(g,steel,(a+b)/2,.77,-16.57,b-a,.084,.1)
 box(g,ink,316,-.42,-18.5,156,.62,4)
 for(let i=0;i<39;i++){
  const x=240+i*4
  box(g,slate,x,-.73,-18.5,3.68,.36,4.28)
  if(!d.links.some(a=>Math.abs(a-x)<4))box(g,blue,x,.827,-16.57,3.51,.024,.08,true)
 }
 for(let i=0;i<8;i++)box(g,amber,384.18,.033,-.96+i*.27,.17,.03,.16,true)
 pack(g)
}
function hazard(p,data){
 const danger=group(p),block=group(p),closed=group(p)
 for(const x of data.links)for(const z of data.gates){
  const a=group(danger,x,0,z)
  box(a,pane(red,.13),0,1.25,0,data.clear,2.5,.65)
  frame(a,0,1.25,0,data.clear,2.5,.65,red)
  for(const k of [-1,1]){
   box(a,red,k*1.14,1.4,0,.08,2.79,.76,true)
   box(a,red,k*1.14,2.86,0,.47,.14,.81,true)
  }
  for(let i=-4;i<=4;i++)box(a,red,i*.24,.054,0,.1,.02,1.1,true).rotation.y=-.33
 }
 for(const x of data.ax){
  box(block,ink,x,1.36,0,.26,2.72,3.18)
  for(const d of [-1,1])box(block,red,x,1.38,0,.31,.13,3.98,true).rotation.x=d*.59
  box(block,red,x,2.82,0,.49,.14,3.58,true)
 }
 function sealed(g,x,z,w,b){
  box(g,pane(red,.19),x,1.42,z,w,2.86,b)
  frame(g,x,1.42,z,w,2.86,b,red)
  const a=group(g,x,.077,z)
  if(w<b)a.rotation.y=Math.PI/2
  for(let i=-Math.max(w,b)/2+1;i<Math.max(w,b)/2-.6;i+=1.38)
   box(a,red,i,0,0,.23,.01,Math.min(w,b)*.89,true).rotation.y=-.45
  pack(a)
 }
 sealed(block,350,0,18,4.08)
 for(const x of data.links)sealed(closed,x,-10.55,3.26,11.9)
 sealed(closed,316,-18.5,156,3.7)
 pack(danger);pack(block)
 return {block,closed,danger}
}

function markings(root){
 const g=group(root)
 for(const x of links){
  for(const z of [-2.7,-16.09]){
   box(g,white,x,.038,z,2.16,.012,.093,true)
   for(let i=-4;i<=4;i++)box(g,amber,x+i*.254,.044,z+.19,.15,.014,.075,true)
  }
  for(const z of gates)box(g,mint,x,.042,z,2.13,.015,.05,true)
 }
 for(let i=-4;i<=4;i++)box(g,amber,van.line,.046,i*.249,.13,.017,.15,true)
 for(const x of [308,van.home])for(const d of [-1,1])
  box(g,blue,x,.044,(x===308?0:-18.5)+d*.88,2.14,.012,.052,true)
 pack(g)
}
function cartPose(root,q,floor){
 root.position.set(q.x,floor,q.z);root.rotation.y=q.angle
}
// Mounted under the walking scene, never under the export-only hull layers.
export function mount05(scene,plant){
 const g=group(scene),cart=trolley05(g)
 g.name='05 / G01 分时通行'
 const floor=group(g,0,-1.7);markings(floor)
 const lights=links.flatMap(x=>gates.map(z=>{
  const pair=group(g,x,-.12,z)
  for(const d of [-1,1])box(pair,light(blue),d*1.135,0,0,.078,.27,.66)
  return pair
 }))
 g.traverse(o=>o.layers.set(1))
 return inside=>{
  g.visible=inside
  if(!inside)return
  cartPose(cart,plant.s.cart,-1.665)
  lights.forEach((pair,i)=>{
   const col=plant.s.stop||plant.control.locked||plant.dc.s.id==='G01'?red:plant.way.open[i]===1?mint:plant.active()?amber:blue
   for(const lamp of pair.children)lamp.material.color.setHex(col)
  })
 }
}
export function section05(scene){
 const ctx=group(scene),way=gallery(ctx,data)
 axis(ctx,data)
 const hazards=hazard(ctx,data),cart=trolley05(ctx),crew=[person(ctx,3,0,false),person(ctx,1,1,false)]
 const halos=[mint,mint,amber].map((color,i)=>{
  const g=group(ctx)
  ring(g,i===2?1.17:.73,.084,color)
  return g
 })
 const grid=new T.GridHelper(620,155,0x42658a,0x2b485e)
 grid.position.set(360,-1.5,-8)
 grid.material.transparent=true;grid.material.opacity=.33;ctx.add(grid)
 const stripes=Array.from({length:46},()=>box(ctx,mint,0,.084,0,.235,.02,1,true))
 const streak=Array.from({length:32},()=>box(ctx,white,0,.115,0,.25,.05,.78,true))
 const arrow=group(ctx)
 const bars=[white,mint,amber,red].map((c,i)=>box(arrow,c,0,i*.19,0,1,.095,.12,true))
 bars[0].scale.x=2.13;bars[1].scale.x=.90;bars[1].position.x=-.515
 bars[2].scale.x=1.24;bars[2].position.x=.655
 bars[3].scale.x=.31;bars[3].position.x=1.22
 const cartLine=Array.from({length:21},()=>box(ctx,amber,0,.14,0,.36,.06,1.3,true))
 function update(plant,route,gate){
  const {s,dc,crew:watch}=plant
  way.sync(plant.way.open,plant.way.bulk)
  hazards.block.visible=dc.s.id==='AX'
  hazards.closed.visible=plant.control.locked||dc.s.id==='G01'
  hazards.danger.visible=!hazards.closed.visible
  arrow.visible=!!gate;arrow.position.set(gate||313,3.15,gates[0])
  const display=route?.track
  for(const [i,o] of stripes.entries()){
   const l=display?.legs[i];o.visible=!!l
   if(!l)continue
   o.scale.z=l.d;o.rotation.y=l.angle
   o.position.set((l.a.x+l.b.x)/2,.084,(l.a.z+l.b.z)/2)
  }
  for(const [i,m] of streak.entries()){
   m.visible=!!display&&i*9<display.length&&s.phase!=='hold'
   if(!m.visible)continue
   const pt=display.at((i*9+s.clock*2.4)%display.length)
   m.position.set(pt.x,.115,pt.z);m.rotation.y=pt.angle
  }
  cartPose(cart,s.cart,.04)
  halos[2].position.set(s.cart.x,.14,s.cart.z)
  const track=plant.cartTrack()
  for(const [i,o] of cartLine.entries()){
   o.visible=!!track&&s.cart.s+2+i*4.2<track.length
   if(o.visible){
    const p=track.at(s.cart.s+2+i*4.2)
    o.position.set(p.x,.14,p.z);o.rotation.y=p.angle
   }
  }
  const points=[]
  for(const [k,i] of [3,1].entries()){
   const a=watch.list[i],q=a&&watch.location(a),f=crew[k]
   const visible=!!q&&q.plane==='axis'&&q.x>=236&&q.x<531&&q.z>=-20.5&&q.z<12
   f.root.visible=halos[k].visible=visible
   if(!visible)continue
   points.push(q);f.root.position.set(q.x,.06,q.z);f.root.rotation.y=q.angle||0
   f.pose(a.route05?.moving||a.leg?'walk':'stand',a.route05?a.route05.s*4.7:s.clock*6)
   halos[k].position.set(q.x,.125,q.z)
  }
  return points
 }
 return update
}
