import * as T from 'three'

// Paired exhausts cancel the vertical component of a horizontal command.
// Local +Z points forward, +X points to port.
export function attitude(pod,add,face,z){
 const y=face>0?(z>0?1.32:1.435):-1.725
 for(const [r,h,c] of [[.218,0,0x435362],[.176,.039,0x101a26]]){
  add(pod,c,new T.CylinderGeometry(r,r,.088,16),0,y+face*h,z)
 }
 const pivot=new T.Group()
 pivot.name=face>0?'艇背姿控':'艇腹姿控'
 pivot.position.set(0,y+face*.073,z)
 pod.add(pivot)
 const axis=new T.Vector3(0,1,0),dir=new T.Vector3()
 add(pivot,0x536371,new T.CylinderGeometry(.132,.146,.14,16),0,.016,0)
 add(pivot,0x101d2b,new T.CylinderGeometry(.105,.105,.024,16),0,.09,0)
 const plume=new T.Mesh(new T.ConeGeometry(.089,1,16).translate(0,.5,0),
  new T.MeshBasicMaterial({color:0x50cdff,transparent:true,depthWrite:false}))
 plume.position.y=.103
 plume.name='姿控短焰'
 pivot.add(plume)
 function update(lift,side=0,reverse=0,pulse){
  const normal=.8*Math.hypot(side,reverse)+2*Math.max(0,-face*lift)
  dir.set(side,face*normal,reverse)
  const power=Math.min(1,dir.length()/1.65)
  if(!power)dir.set(0,face,0)
  pivot.quaternion.setFromUnitVectors(axis,dir.normalize())
  const opening=power?(pulse?.open??Math.min(1,power*2)):0
  pivot.scale.x=pivot.scale.z=.76+.39*opening
  plume.visible=power>.0001&&(pulse?.fire??true)
  plume.scale.y=.24+(.23+.4*opening)*power
  plume.material.opacity=.76+.19*power
 }
 update(0)
 return update
}
