import * as T from 'three'
import {ease} from './terrain.js'

const radius=.12,up=new T.Vector3(0,1,0)
const V=(...args)=>new T.Vector3(...args)
// Integrate the rolling constraint in floor coordinates, so dragging the
// timeline backwards produces exactly the same orientation at any time.
function path(t){
 const m=ease((t-1.4)/9.8)*Math.PI*2
 return V(.29*Math.sin(m),0,.128*Math.sin(2*m))
}
const rotations=[new T.Quaternion()]
for(let i=1;i<=13*60;i++){
 const delta=path(i/60).sub(path((i-1)/60))
 const axis=up.clone().cross(delta).normalize()
 rotations.push(new T.Quaternion().setFromAxisAngle(axis,delta.length()/radius).multiply(rotations[i-1]))
}
export function roll(t){
 const i=Math.min(779,Math.floor(60*t))
 const foot=1-ease((t-.2)/.96)+ease((t-11.42)/1.28)
 const lean=path(t+.12).add(path(t-.12)).addScaledVector(path(t),-2).multiplyScalar(11)
 return {foot,lean,offset:path(t),spin:rotations[i].clone().slerp(rotations[i+1],60*t-i),
  phase:t<1.4?'收起支脚':t<11.3?'全向绕行':t<12.7?'展开支脚':'停稳'}
}
export function ballDrive({group,box,mesh,white,orange,metal,dark,black,chrome,ice}){
 const root=new T.Group();root.name='B01 / 滚珠底盘'
 const legs=[]
 const tyre=group(root,'全向球轮',0,radius,0)
 mesh(tyre,'rubber',()=>new T.SphereGeometry(radius,56,36),0x263341,0,0,0)
 for(const j of [-1,1]){
  const ring=(c,r,w,y)=>mesh(tyre,'o'+r+','+w,()=>new T.TorusGeometry(r,w,7,56).rotateX(Math.PI/2),c,0,y,0)
  ring(metal,.1158,.002,j*.032)
  ring(black,.099,.002,j*.069)
  ring(orange,.097,.0019,j*.072)
 }
 for(let n=0;n<12;n++){
  const a=n*Math.PI/6
  const line=mesh(tyre,'tread',()=>new T.TorusGeometry(.119,.002,6,16,1.08).rotateZ(-.54),black,0,0,0)
  line.rotation.y=a
  const mark=box(tyre,n%3?metal:orange,.119*Math.cos(a),0,-.119*Math.sin(a),.003,.038,.012,.001)
  mark.rotation.y=a
 }
 const band=(r,y,h,c)=>mesh(root,'band'+r+','+h,()=>new T.CylinderGeometry(r*.97,r,h,48),c,0,y,0)
 band(.13,.254,.024,dark);band(.153,.266,.018,orange);band(.158,.284,.022,white)
 band(.105,.301,.014,metal)
 for(let i=0;i<3;i++){
  const a=i*2*Math.PI/3
  const joint=group(root,'外展支脚',0,0,0);joint.rotation.y=a
  box(joint,white,0,.214,.111,.097,.086,.076,.021)
  box(joint,dark,0,.211,.148,.07,.05,.014,.006)
  box(joint,ice,0,.215,.157,.041,.009,.004)
  const mount=V(0,.193,.131)
  const leg=group(joint,'伸缩杆',...mount.toArray())
  box(leg,metal,0,.05,0,.039,.104,.043)
  box(leg,orange,0,.028,0,.046,.041,.048)
  const rod=box(leg,chrome,0,0,0,.021,.1,.024)
  const pad=group(joint,'防滑垫',0,0,0)
  box(pad,black,0,.008,0,.064,.016,.072)
  box(pad,white,0,.02,0,.053,.014,.056)
  legs.push(f=>{
   pad.position.set(0,.088*(1-f),.157+.067*f)
   const d=pad.position.clone().add(V(0,.022,0)).sub(mount)
   leg.quaternion.setFromUnitVectors(up,d.clone().normalize())
   rod.position.y=d.length()*.5;rod.scale.y=d.length()*10
  })
 }
 function pose(q){
  tyre.quaternion.copy(q.spin)
  legs.forEach(set=>set(q.foot))
 }
 pose(roll(0))
 return {root,pose}
}
