import * as T from 'three'
import {ease} from './terrain.js'

const radius=.12,up=new T.Vector3(0,1,0)
const V=(...args)=>new T.Vector3(...args)
// Integrate the rolling constraint in floor coordinates, so dragging the
// timeline backwards produces exactly the same orientation at any time.
// Small-angle inverted pendulum. IMU estimates tilt and angular rate.
// Wheel position/velocity feedback also brings the contact point home.
const response=[{x:0,angle:0}]
{
 const dt=1/240,h=.3,g=9.81
 let x=0,v=0,angle=0,omega=1.15
 for(let i=0;i<4/dt;i++){
  const a=96*angle+12*omega+36*x+23*v
  omega+=(g*angle-a)/h*dt
  v+=a*dt
  angle+=omega*dt
  x+=v*dt
  response.push({x,angle})
 }
}
export function balance(t){
 if(t<=0||t>=4)return {x:0,angle:0}
 const f=240*t,i=Math.floor(f),a=response[i],b=response[i+1]
 return {x:a.x+(b.x-a.x)*(f-i),angle:a.angle+(b.angle-a.angle)*(f-i)}
}
function path(t){
 const m=ease((t-1)/9)*Math.PI*2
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
 const lean=path(t+.12).add(path(t-.12)).addScaledVector(path(t),-2).multiplyScalar(7)
 return {lean,offset:path(t),spin:rotations[i].clone().slerp(rotations[i+1],60*t-i),
  phase:t<1?'姿态校准':t<10?'全向绕行':'平衡驻停'}
}
export function disturb(q,t){
 const {x,angle}=balance(t)
 q.lean.z+=angle
 q.offset.z+=x
 q.spin.premultiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),x/radius))
 return q
}
export function ballDrive({group,box,mesh,white,orange,metal,dark,black,chrome,ice}){
 const root=new T.Group();root.name='B01 / 滚珠底盘'
 const frame=group(root,'IMU / 陀螺仪与球轮驱动座',0,radius,0)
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
 const band=(r,y,h,c)=>mesh(frame,'band'+r+','+h,()=>new T.CylinderGeometry(r*.97,r,h,48),c,0,y-radius,0)
 band(.13,.254,.024,dark);band(.153,.266,.018,orange);band(.158,.284,.022,white)
 band(.105,.301,.014,metal)
 band(.124,.249,.005,ice)
 for(let i=0;i<3;i++){
  const drive=group(frame,'驱动滚轮',0,0,0)
  drive.rotation.y=i*2*Math.PI/3
  box(drive,dark,0,.108,.098,.074,.052,.043,.012)
  const wheel=mesh(drive,'roller',()=>new T.CylinderGeometry(.022,.022,.052,24),metal,0,.099,.101)
  wheel.rotation.z=Math.PI/2
  box(drive,white,0,.113,.121,.081,.045,.018,.008)
  box(drive,ice,0,.113,.131,.042,.006,.003,.001)
 }
 function pose(q){
  tyre.quaternion.copy(q.spin)
  frame.rotation.set(q.lean.z,0,-q.lean.x)
 }
 pose(roll(0))
 return {root,pose}
}
