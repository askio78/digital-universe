import * as T from 'three'
import {neck,shaftBends} from './harbour.js'

// A horizontal car changes guides twice. The enclosure has to clear the
// swept corners of a level box, including both dwells. Each rib is an
// annulus, so its exterior and the passage section share the same opening.
const ink=0x152a3a,steel=0x697f8c,blue=0x314963,ice=0x7ee5ff,silver=0x9bafbd,rust=0xcd4e19
const [[x,hi,z],[u,lo,v]]=shaftBends()
const clamp=t=>Math.min(1,Math.max(0,t))
const line=(a,b,t)=>a+(b-a)*t
function profile(y,extra){
 const up=clamp((hi+1.83-y)/(hi-lo)),down=clamp((hi-2.07-y)/(hi-lo))
 const r=1.96+extra
 const x0=line(x,u,up)-r,x1=line(x,u,down)+r,z0=line(z,v,down)-r,z1=line(z,v,up)+r
 return [[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]]
}
function band(b,color,y,h,w,open=false,inner=0){
 const a=profile(y,w),d=profile(y-h,w),j=profile(y,inner),k=profile(y-h,inner)
 const p=[]
 function quad(u,v,s,t){p.push(...u,...v,...s,...u,...s,...t)}
 for(let i=0;i<4;i++){
  if(open&&i===2)continue
  const n=(i+1)%4
  quad(a[i],a[n],d[n],d[i])
  quad(j[i],k[i],k[n],j[n])
  quad(a[i],j[i],j[n],a[n])
  quad(d[i],d[n],k[n],k[i])
  if(open){
   quad(a[i],d[i],k[i],j[i])
   quad(a[n],j[n],k[n],d[n])
  }
 }
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(p,3))
 shell.computeVertexNormals()
 b.put(color,shell,0,0,0)
}
export function housing10(b){
 const start=hi+1.83
 band(b,blue,1.59,3.56,.15,true)
 band(b,blue,-1.97,12.78,.15)
 band(b,blue,-14.75,-14.75-start,.15,true)
 for(const y of [-4.4,-7.9,-11.4,-14.9,-18.36]){
  const open=y< -14.4
  band(b,y===-11.4?rust:steel,y+.21,.42,.345,open,.15)
 }
 for(const s of [-1,1])b.box(ice,x+1.34*s,-10.7,z-2.121,.19,11,.09)
 // Split at every change of slope. The lower guide meets the existing
 // arc at the hall. Keep the sleeve removable from both end collars.
 const seams=[start,lo+1.83,hi-2.07,lo-2.07]
 for(let i=0;i<seams.length-1;i++)band(b,blue,seams[i],seams[i]-seams[i+1],.17)
 for(const y of [-19.6,-20.71,-21.82,-22.99,-24.12,-25.25])
  band(b,y===-21.82?rust:silver,y+.14,.28,.345,false,.17)
 band(b,steel,-23.82,.82,.72,false,.345)
 band(b,ink,-23.45,.37,.55,false,.17)
 for(let k=-2;k<=2;k++)b.box(ice,u+.88*k,-24.15,v+2.718,.52,.22,.16)
}
