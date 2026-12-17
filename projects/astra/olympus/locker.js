import * as T from 'three'
// Dimensions in metres, relative to each mirrored cabin's centre line.
export const locker={x:.94,width:1,front:5.38,depth:.94,top:.72,bottom:-1.58}
export function advanceDoors(state,dt){
 let moving=false
 state.travel.forEach((value,i)=>{
  const target=Number(state.lockers[i])
  state.travel[i]=value+Math.sign(target-value)*Math.min(Math.abs(target-value),dt/1.05)
  moving ||= state.travel[i]!==target
 })
 return moving
}
const slat=new T.BoxGeometry(.886,.094,.036)
export function shutter(parent,x,d){
 const panel=new T.InstancedMesh(slat,new T.MeshBasicMaterial({color:0x98adb4}),24)
 const rail=new T.Group()
 const {front,top,bottom}=locker
 const pitch=(top-bottom)/24
 const bar=new T.Mesh(new T.BoxGeometry(.89,.085,.055),new T.MeshBasicMaterial({color:0x283a47}))
 const grip=new T.Mesh(new T.BoxGeometry(.38,.047,.046),new T.MeshBasicMaterial({color:0xff883c}))
 grip.position.z=-d*.05
 rail.add(bar,grip)
 rail.position.set(x,bottom,d*front)
 panel.position.set(x,0,d*front)
 parent.add(panel,rail)
 // Keep a fixed culling bound even when the shutter is fully retracted.
 panel.boundingSphere=new T.Sphere(new T.Vector3(0,(top+bottom)/2,0),1.4)
 const matrix=new T.Matrix4()
 let last
 return t=>{
  if(last===t)return
  last=t
  const y=bottom+(top-bottom)*t*t*(3-2*t)
  rail.position.y=y
  // Slats above the opening are hidden in the overhead cassette.
  panel.count=Math.ceil((top-y)/pitch)
  for(let i=0;i<panel.count;i++)panel.setMatrixAt(i,matrix.makeTranslation(0,y+(i+.5)*pitch,0))
  panel.instanceMatrix.needsUpdate=true
 }
}
