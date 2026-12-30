// Active components adopted from reviews/flow-045/overview.js (e34c121).
import {T,group,V} from './primitives.js'
import {baseline} from './cargo.js'
import {surface} from './surface.js'
import {buildHades} from '../../hadesRig.js'
import {hadesTransit} from '../../hadesTransit.js'
import {buildPilot} from '../../pilotRig.js'
let catalogue
// Independent copy. Merge the opaque surfaces once. Keep the rear rotor,
// B1 and the installed pipe as separate reusable assemblies.
export function hull(){
 if(catalogue)return catalogue
 const b=baseline(true)
 for(const e of b.controls.entries)if(!e.parent.parent)b.dc.add(e.parent)
 const x=buildHades(null,b.transport,hadesTransit({x:100,y:0,z:0},b.lock),b.lock,b.controls)
 x.active.visible=false;for(const box of x.boxes)box.visible=false;x.gallery.sync()
 const tmp=new T.Group()
 buildPilot(tmp,null)
 tmp.traverse(o=>{if(o.userData.indicator)o.visible=false})
 const plate=surface([tmp]),rail=surface([b.line]),ring=surface([b.rings[1]])
 const lab=surface([b.crewHall.root]),hades=surface([x.root]),port=surface([b.homePort.world])
 const truss=surface([b.stages[0][0].clone()])
 const body=surface([b.root])
 catalogue={plate,rail,ring,lab,hades,port,body,truss}
 return catalogue
}
export function fitted(g,mode,parts,opacity=1){
 const out=group(g)
 for(const name of parts){
  const m=hull()[name].clone()
  m.material=m.material.clone()
  if(opacity<1){m.material.opacity=opacity;m.material.transparent=true;m.material.depthWrite=false;m.material.side=T.FrontSide}
  if(mode){
   const [x,y,z,a,h,w]=mode,planes=[]
   for(const [i,b] of [[0,a],[1,h],[2,w]]){
    const v=V(0,0,0);v.setComponent(i,1)
    planes.push(new T.Plane(v,b/2-mode[i]),new T.Plane(v.clone().negate(),b/2+mode[i]))
   }
   m.material.clippingPlanes=planes
  }
  out.add(m)
 }
 return out
}
