import {C,group,box,title,pack} from './parts/model/primitives.js'
import {S,X,Y,Z,N} from './escape.js'
// Open ends join the pre-cut shop, observation bay and spine. Top and
// bottom landings have no fixed ceiling/floor across the lift aperture.
export function rescueRig(parent,way,p){
 const root=group(parent),frame=group(root)
 root.name='盖亚 C / 跨廊应急双井'
 const b=(...args)=>box(frame,...args)
 const wall=(x,z,w,d,y=0,h=3.2)=>b(C.steel,x,y-.1,z,w,h,d)
 function corridor(x,z,y,w,d,vertical=false,open=false){
  for(const s of [-1,1]){
   b(s>0?C.navy:C.ink,x,y-.1+1.51*s,z,w,.18,d)
   const dx=vertical?s*(w-.16)/2:0,dz=vertical?0:s*(d-.16)/2
   if(!open)wall(x+dx,z+dz,vertical?.16:w,vertical?d:.16,y)
   b(C.mint,x+dx*.72,y-1.51,z+dz*.72,vertical?.04:w,.02,vertical?d:.04,true)
   b(C.light,x+dx*.52,y+1.30,z+dz*.52,vertical?.075:w,.05,vertical?d:.075,true)
  }
 }
 corridor(335.5,-23.95,0,3,2.66)
 corridor(337.5,-30.5,0,7,2.66)
 corridor(S,-28.82,0,3.2,6.56,true,true)
 wall(S-1.52,-28.82,.16,6.56);wall(S,-32.02,3.2,.16)
 wall(S+1.52,-27.36,.16,3.64)
 corridor(X,-23.95,Y,2.7,3.20,false,true)
 wall(X,-25.47,2.7,.16,Y);wall(X+1.27,-23.95,.16,3.2,Y)
 corridor(X,-16.6,Y,2.7,11.50,true)
 corridor(328.40,Z,0,10.70,2.55)
 corridor(N,Z,0,3.2,3.2,false,true)
 wall(N-1.52,Z,.16,3.2);wall(N,Z-1.52,3.2,.16)
 for(const d of [-1,1])wall(N+d*1.23,Z+1.52,.74,.16)
 corridor(N,-4.45,0,1.72,6.4,true)
 const cars=[ [S,-23.95],[X,Z] ].map(([x,z],i)=>{
  for(const d of [-1,1]){
   if(d>0)wall(x,z+d*1.52,3.2,.16,2.3,7.8)
   if(d<0)wall(x,z+d*1.52,3.2,.16,i?0:Y,3.2)
   wall(x+(i?1:-1)*1.52,z,.16,3.2,2.3,7.8)
   b(C.orange,x+d*1.37,2.2,z+1.35,.15,7.65,.15)
  }
  if(i)wall(x-1.52,z,.16,3.2,Y,3.2)
  b(C.navy,x,6,z,3.2,.2,3.2)
  const car=group(root,x,i?Y:0,z)
  box(car,C.edge,0,-1.63,0,3.02,.16,3.02)
  for(const k of [-1,1])box(car,C.lab,0,-1.54,k*1.22,2.94,.015,.07,true)
  for(const y of [0,Y])title(root,(i?'C4':'C3')+'  /  E  短井升降',[x,y,z+1.398],2.14,.43,'#103331','#88ffdb',[0,Math.PI,0])
  return car
 })
 const gates=[-5.18,-2.32].map(z=>box(root,C.orange,N,0,z,1.36,3.18,.12))
 title(root,'C   /   救援通道',[N,1.28,-1.73],1.44,.26)
 pack(frame)
 root.traverse(o=>o.layers.enable(1))
 return ()=>{
  gates.forEach((o,i)=>{o.scale.y=3.18*(1-way.state.doors[i])+.001;o.position.y=1.48-o.scale.y/2})
  cars.forEach((o,i)=>{if(way.local()&&Math.abs(o.position.x-p.x)<2.1&&Math.abs(o.position.z-p.z)<2.1)o.position.y=p.y})
 }
}
