// Active components adopted from reviews/expansion-046/section.js (e34c121).
import {T} from './primitives.js'
import {fitted as fit} from './flow.js'
export function fitted(...args){
 const group=fit(...args)
 if(!args[1])return group
 for(const mesh of group.children){
  const g=mesh.geometry,p=g.attributes.position,i=g.index.array
  const flags=new Uint8Array(p.count)
  const [x,y,z,w,h,d]=args[1]
  for(let j=0;j<p.count;j++){
   const X=p.getX(j)-x,Y=p.getY(j)-y,Z=p.getZ(j)-z
   flags[j]=(X < -w/2?1:X > w/2?2:0)|(Y < -h/2?4:Y > h/2?8:0)|(Z < -d/2?16:Z > d/2?32:0)
  }
  const faces=[]
  for(let j=0;j<i.length;j+=3){
   if(flags[i[j]] & flags[i[j+1]] & flags[i[j+2]])continue
   faces.push(i[j],i[j+1],i[j+2])
  }
  if(!faces.length){mesh.visible=false;continue}
  if(faces.length===i.length)continue
  const cut=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(g.attributes))cut.setAttribute(name,attr)
  cut.setIndex(faces)
  mesh.geometry=cut
 }
 return group
}
