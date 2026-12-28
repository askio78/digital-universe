import {T,C,group,box,line,tube,pack,pane,ball,title,css} from '../reviews/flow-045/kit.js'
import {tech,pi,stencil,color} from '../reviews/zeus-050/model.js'
import {airlock,rescue,clamp} from '../reviews/rescue-201/design.js'
import {fore,partitions} from './foreStructure.js'
const {mint,clean:blue,lab:gold,drain:red,white:ice,steel,edge,navy,ink}=C
const floor=-1.7
// Production short locks. Geometry and transfer poses use the approved 2.01 dimensions.
function skin(p,x,z,w,d,c){
 box(p,navy,x,floor-.12,z,w,.22,d)
 const n=Math.ceil(w/1.62)
 for(let j=0;j<n;j++)box(p,steel,x-w/2+w*(j+.5)/n,floor,z,w/n-.032,.041,d-.03)
 for(const k of [-1,1])box(p,c,x,floor+.024,z+k*(d/2-.085),w-.07,.022,.044,true)
}
function gate(g,x,z){
 const p=group(g,x,floor,z),slides=[]
 for(const s of [-1,1]){
  box(p,ink,1.017*s,1.24,0,.35,2.51,.35)
  box(p,edge,.9*s,1.17,0,.155,2.36,.43)
  box(p,mint,.812*s,1.15,0,.023,2.31,.44,true)
  for(let j=0;j<3;j++){
   const v=group(p,0,0,(j-1)*.07)
   box(v,steel,0,1.14,0,.266,2.28,.046)
   for(const d of [-1,1]){
    box(v,ink,0,1.14,d*.025,.19,1.91,.005)
    box(v,0x268699,0,1.65,d*.031,.175,.42,.005)
    box(v,mint,0,.96,d*.032,.197,.04,.005,true)
   }
   slides.push(t=>{v.position.x=s*((1-t)*(j+.5)*.26667+t*.95)})
  }
 }
 box(p,navy,0,2.45,0,2.43,.24,.45)
 box(p,mint,0,2.58,0,2.36,.044,.32,true)
 return t=>slides.forEach(f=>f(t))
}
function pod(g,b){
 const p=group(g),{xr:x,d}=b
 skin(p,x,6.5*d,2.5,2.5,mint);skin(p,x,3.86*d,2.4,3.31,mint)
 const first=gate(g,x,4.9*d),second=gate(g,x,2.5*d)
 for(const s of [-1,1]){
  box(p,navy,x+1.15*s,-1.27,d*3.7,.11,.83,2.48)
  box(p,pane(0x70e4ff,.23),x+1.15*s,-.04,d*3.7,.08,1.65,2.35)
  box(p,mint,x+1.15*s,.79,d*3.7,.09,.048,2.35,true)
  box(p,ink,x+1.15*s,-.38,d*5.18,.14,2.66,.15)
  box(p,mint,x+.71*s,-1.65,d*3.7,.046,.026,2.24,true)
 }
 for(const z of [5.5,7.56])box(p,edge,x-1.24*d,-.4,d*z,.12,2.65,.12)
 box(p,navy,x-1.23*d,-1.22,d*6.5,.12,.94,2.5)
 box(p,mint,x-1.23*d,-.75,d*6.5,.121,.055,2.5,true)
 box(p,steel,x,-1.35,7.75*d,2.56,.7,.12)
 const v=group(p,x-.5*d,floor,9.15*d)
 box(v,ink,0,.2,0,1.1,.38,2.38)
 for(const j of [-1,0,1]){
  const z=j*.74
  tube(v,ice,[0,.35,z],[0,1.97,z],.3)
  for(const y of [.44,1.47,1.9])tube(v,y===1.9?mint:steel,[0,y,z],[0,y+.12,z],.314,true)
  tube(v,navy,[0,2,z],[0,2.3,z],.124)
 }
 line(v,[[0,2.25,.8],[0,2.25,-.8],[0,2.25,-1.25*d],[0,1.2,-1.25*d],[0,1.2,-1.44*d]],blue,.066)
 stencil(p,b.id,x,-1.65,d*6.5,1.27,.69,mint)
 pack(p)
 return u=>{first(u?.inner??0);second(u?.outer??0)}
}
function vault(g,b){
 const p=group(g,b.x,0,12.65*b.d),col=color(b.i)
 if(b.i)p.rotation.y=pi
 skin(p,0,0,5.4,2.6,col)
 for(const s of [-1,1])for(const z of [-1,1])box(p,steel,s*2.6,-.42,z*1.19,.16,2.64,.15)
 box(p,navy,0,-.47,0,.15,2.5,2.4);box(p,red,0,.8,0,.17,.053,2.41,true)
 const cell=group(p,-1.24,floor,0),tank=group(p,1.3,floor,0)
 for(let j=0;j<3;j++){
  const y=.46+j*.72
  box(cell,ink,0,y,0,2.07,.66,2)
  box(cell,ice,0,y,.029,1.83,.53,2)
  for(const s of [-1,1]){
   box(cell,steel,.79*s,y,0,.117,.564,2.08)
   box(cell,navy,0,y,s*1.04,1.15,.28,.06)
   for(let i=0;i<6;i++)box(cell,i===5?gold:mint,-.39+i*.15,y,s*1.078,.106,.08,.016,true)
  }
 }
 for(const j of [-1,1]){
  const x=j*.5
  tube(tank,edge,[x,.08,0],[x,2.08,0],.44)
  for(const y of [.31,1.65,2])tube(tank,y===2?blue:navy,[x,y,0],[x,y+.14,0],.475)
  for(let a=0;a<7;a++)box(tank,ice,x-.31+.1*a,1,.45,.037,1,.13)
  tube(tank,steel,[x,2,0],[x,2.42,0],.12)
  line(tank,[[x,2.41,0],[x,2.41,-1.96],[x,1.9,-1.96]],j<0?red:blue,.067)
 }
 line(p,[[-1.83,.68,.35],[-1.83,.89,.35],[-2.3,.89,.35],[-2.3,.12,-1.95]],gold,.05)
 pack(cell);pack(tank)
 return open=>{cell.position.y=floor+(open?1.35:0);tank.position.y=floor+(open?2.25:0)}
}
// Retain the original B racks, cutting only the downstage end lining.
export function openEnd(h){
  h.root.updateWorldMatrix(true,true)
  const inv=h.root.matrixWorld.clone().invert(),m=new T.Matrix4(),v=new T.Vector3()
  h.root.traverse(o=>{
   if(!o.isInstancedMesh)return
   const before=o.count
   for(let j=before-1;j>=0;j--){
    o.getMatrixAt(j,m)
    v.setFromMatrixPosition(m.clone().premultiply(o.matrixWorld).premultiply(inv))
    if(v.x< -6.84&&v.z>5.17&&v.z<7.88&&v.y<1.03){
     // Remove cut panels outright. Singular matrices corrupt GLB rotations.
     o.getMatrixAt(--o.count,m)
     if(j!==o.count)o.setMatrixAt(j,m)
    }
   }
   if(o.count!==before){
    o.instanceMatrix.needsUpdate=true
    o.boundingBox=o.boundingSphere=null
    if(!o.count)o.visible=false
   }
  })

}
function shapes(g,b){
 const {xr:x,d}=b
 const people=Array.from({length:6},(_,i)=>tech(g,[3,6,2,4,5,9][i],0,floor,0,d===1?pi:0))
 const cart=group(g)
 box(cart,edge,0,.61,0,.65,.13,2);box(cart,ice,0,.732,0,.59,.14,1.91)
 box(cart,navy,0,.97,.06,.49,.37,1.33);ball(cart,ice,[0,1,-.737],.187)
 for(const s of [-1,1]){
  box(cart,mint,0,.94,.38*s,.55,.054,.089,true)
  tube(cart,steel,[s*.237,.58,-.71],[s*.237,.58,.71],.058)
  for(const t of [-1,1]){box(cart,ink,s*.239,.34,t*.72,.07,.54,.08);tube(cart,steel,[s*.196,.12,t*.72],[s*.28,.12,t*.72],.12)}
 }
 return (r)=>{
  const k=Number(r.cart)
 function place(obj,j,t){
  const q=rescue(t,k),h=q.failed?-20:t-q.prep-j*q.interval,a=airlock(clamp(h,0,28))
  const start=.33+j*1.03+(k===1&&j>0?1.05:0)
  const final=k===1?(j===0?5.6:j===1?3.25:1.4):1.03*(6-j)
  obj.position.set(x+d*(h<0?start*(1-clamp((h+(k===1?14:8))/(obj===cart?8:k===1?14:8))):h<26?0:-final*clamp((h-(obj===cart?33:26))/(q.interval-(obj===cart?33:26)))),floor,d*a.z)
  if(obj===cart)obj.rotation.y=pi*.5*(1-clamp((h+5)/4)+clamp((h-27)/5))
 }

  cart.visible=!!k
  people.forEach((p,i)=>{
   p.root.visible=!k||i<2
   if(p.root.visible)place(p.root,k?i*2:i,r.time)
  })
  if(k)place(cart,1,r.time)
 }
}

// Each cross-wall retracts into two side pockets. The public deck and
// command cutaway read the same leaf positions.
function barrier(g,x){
 const wall=group(g,x,0,0),pair=group(wall)
 wall.name='F / X'+x
 for(const d of [-1,1]){
  box(wall,navy,0,-.21,d*1.48,.3,2.99,.28)
  box(wall,steel,0,-.21,d*1.37,.31,2.88,.1)
  for(let i=0;i<3;i++){
   box(pair,i===1?navy:edge,0,-.24,d*(.22+.44*i),.16,2.95,.438)
   for(const f of [-1,1]){
    box(pair,steel,f*.095,-.23,d*(.22+.44*i),.03,2.2,.32)
    box(pair,red,f*.113,-.22,d*(.22+.44*i),.015,.084,.38,true)
   }
  }
 }
 box(wall,navy,0,1.445,0,.30,.36,3.14)
 const lamp=box(wall,mint,0,1.29,0,.325,.068,2.77,true)
 lamp.material=lamp.material.clone()
 return sealed=>{pair.visible=sealed;lamp.material.color.setHex(sealed?red:mint)}
}
export function installFore(root,c){
 const entire=group(root),pressure=group(entire),service=group(entire),model=group(entire)
 entire.name='FZ + FA / 前轴分段救援'
 const cableSync=cablePlant(entire,c)
 const walls=partitions.map(x=>barrier(pressure,x))
 skin(model,130.5,0,63,3.64,blue)
 const marks=partitions.slice(0,2).map((x,i)=>{
  const light=box(pressure,mint,x+10,-1.655,0,19.42,.016,.052,true)
  light.material=light.material.clone()
  stencil(model,i?'FA    132–152':'FZ    112–132',x+10,-1.61,0,4.8,.88,ice)
  return light
 })
 const list=fore.map(h=>{
  const l=c.bays[h.i].short,x=h.xr,d=h.d
  const node=group(entire),structure=group(node)
  node.name=h.id+' / 短闸与独立接应'
  const motion=pod(node,h)
  for(const k of [-1,1]){
   box(structure,edge,x+1.012*k,-.27,1.85*d,.16,2.84,.91)
   box(structure,mint,x+.91*k,-.27,1.41*d,.04,2.74,.05,true)
   box(structure,steel,x+1.1*k,-1.81,d*3.68,.22,.15,5.18)
   for(const z of [2.17,5.25])box(structure,edge,x+1.06*k,-1.93,d*z,.49,.17,.56)
   box(structure,steel,x+.53*d,-.31,d*(6.5+1.21*k),.33,2.73,.14)
  }
  box(structure,navy,x,1.42,d*1.95,2.32,.52,.84)
  box(structure,edge,x,-1.77,d*1.9,2.41,.12,1.37)
  box(structure,steel,x+.53*d,1.15,d*6.5,.4,.34,2.62)
  title(structure,l.id+'    ⇄    X'+l.stop,[x,1.395,d*1.512],1.94,.31,'#0b2537',css(mint),[0,d>0?pi:0,0])
  for(let j=0;j<4;j++)box(structure,mint,x+d*(j+1)*1.2,-1.665,d*6.5,.73,.017,.055,true)
  const lamp=box(node,mint,x,1.076,d*1.64,1.61,.062,.18,true)
  lamp.material=lamp.material.clone()
  pack(structure)
  const cap=group(node)
  box(cap,navy,x,1.42,d*4.96,2.54,.17,5.72)
  box(cap,edge,x-1.2*d,.19,d*6.50,.11,2.52,2.53)
  box(cap,edge,x,.17,d*7.76,2.47,2.61,.12)
  const cabinet=group(service)
  cabinet.name=l.id+' / 保安柜与检修带'
  vault(cabinet,h)
  skin(cabinet,h.x,d*14.8,5.4,1.6,mint)
  stencil(cabinet,'SERVICE   1.60 m',h.x,-1.62,d*14.8,4,.55,ice)
  for(const s of [-1,1]){
   box(cabinet,steel,h.x+s*2.45,-1.9,d*12.65,.26,.3,6.2)
   line(cabinet,[[h.x+s*2.45,-1.94,d*10.32],[h.x+s*2.45,-2.9,d*10.32],[h.x+s*2.45,-1.94,d*13.87]],edge,.11)
  }
  let show,actors
  const update=()=>{
   motion(l);lamp.material.color.setHex(c.available(l)?mint:l.failed||!l.online?red:gold)
   if(l.drill&&!show){
    actors=group(node);actors.name=l.id+' / 演练'
    show=shapes(actors,h)
    actors.traverse(o=>{o.layers.set(1);o.layers.enable(10+h.i)})
   }
   if(actors)actors.visible=!!l.drill
   if(l.drill)show(l.drill)
  }
  for(const p of [node,cabinet])p.traverse(o=>{o.layers.set(1);o.layers.enable(10+h.i)})
  cap.traverse(o=>o.layers.set(1))
  return update
 })
 pressure.traverse(o=>{o.layers.set(1);o.layers.enable(10);o.layers.enable(11)})
 model.traverse(o=>{o.layers.set(10);o.layers.enable(11)})
 return ()=>{
  cableSync()
  walls.forEach((update,i)=>update(c.front.closed(partitions[i])))
  marks.forEach((m,i)=>m.material.color.setHex(c.front.blocked(c.front.zones[i])?red:mint))
  for(const update of list)update()
 }
}

// Optical and power routes have separate sleeves. The optical display
// lights only the live path. The bridge is still a shared endpoint.
function cablePlant(root,c){
 const tracks=fore.map(h=>{
  const space=group(root),optic=group(space),feed=group(space),mark=group(space)
  space.name=h.id+' / 分舷隔火套管'
  const pts=dz=>h.wire.map(([x,y,z])=>[x,y,z+dz*h.d])
  line(mark,h.wire,edge,.052)
  line(optic,pts(.075),color(h.i),.041,true)
  line(feed,pts(-.075),ice,.043,true)
  for(const x of h.penetrations){
   tube(mark,navy,[x-.12,1.75,-16.5],[x+.12,1.75,-16.5],.39)
   for(const s of [-1,1])tube(mark,gold,[x+s*.11,1.75,-16.5],[x+s*.14,1.75,-16.5],.36,true)
  }
  for(const y of [24,25,26,28,28.33]){
   tube(mark,steel,[h.terminal,y-.1,7.7*h.d],[h.terminal,y+.1,7.7*h.d],.39)
   tube(mark,blue,[h.terminal,y,7.7*h.d],[h.terminal,y+.035,7.7*h.d],.4,true)
  }
  for(const a of [0,3,5,7])box(mark,navy,...h.wire[a],.53,.52,.56)
  const fire=group(space)
  for(const u of [0,3,5])box(fire,red,...h.wire[u],1.12,.85,.93,true)
  for(const x of [h.stop]){
   const d=h.i?1:-1
   box(mark,navy,x+.88,-.26,1.43*d,.48,.79,.15)
   box(mark,red,x+.88,-.2,1.34*d,.27,.21,.05,true)
  }
  pack(mark)
  space.traverse(o=>{o.layers.set(1);o.layers.enable(10+h.i)})
  return ()=>{
   const a=c.power.lines[h.i]
   optic.visible=c.power.data(h.i)
   feed.visible=c.power.supply(c.bays[h.i])
   fire.visible=a.fire
  }
 })
 return ()=>tracks.forEach(f=>f())
}
