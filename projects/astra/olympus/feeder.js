import * as T from 'three'
import {origin} from './keel.js'
import {DOCK} from './sortie.js'
import {ease} from './terrain.js'

// Rotate the K01 -Z axis down the ship's +X keel. Its two stations are at
// hull x=316 and 431. C01 sits forward of TK-01, below the crew passage.
export const keelFrame=new T.Matrix4().makeRotationY(-Math.PI/2).setPosition(DOCK+origin,-5.61,9.65)
export function feeder(root){
 const g=new T.Group();root.add(g);g.name='TK-01 / 冰料封闭输送管'
 const box=new T.BoxGeometry()
 function part(color,x,y,z,a,b,c,lit=false){
  const m=new T.Mesh(box,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color}))
  g.add(m);m.position.set(x,y,z);m.scale.set(a,b,c);m.layers.set(8);return m
 }
 const steel=0x597286,dark=0x172b3c,orange=0xff882d
 // TK-01 port at hull (314.62, -4.81, 15).
 part(steel,1.435,.8,-4.46,7.85,.21,.23)
 part(steel,-2.46,.8,-2.23,.23,.21,4.52)
 part(dark,-2.46,.68,0,.31,.49,.31)
 part(steel,-2.14,.57,0,.48,.185,.18)
 part(orange,-1.905,.57,0,.06,.21,.21)
 const piston=part(0xcadce1,-1.9,.57,0,.1,.11,.11)
 const lamps=[]
 for(let i=0;i<22;i++){
  const x=i<14?5.15-i*.55:-2.46,z=i<14?-4.46:-4.23+(i-14)*.56
  part(dark,x,.8,z,.247,.236,.246)
  lamps.push(part(0x67eeff,x,.93,z,.108,.022,.103,true))
 }
 const meter=part(0x73e9ff,-1.24,.56,.187,.01,.037,.014,true)
 return (t,active)=>{
  g.visible=active
  if(!active)return
  const stroke=.495*(ease((t-1.7)/1.4)-ease((t-6.9)/1.1))
  piston.scale.x=.015+stroke;piston.position.x=-1.915+stroke/2
  lamps.forEach((m,i)=>m.visible=t>3&&t<6.9&&((t-3)*9-i+32)%16<4)
  meter.scale.x=.24*ease((t-3.1)/3.8);meter.visible=t<8
 }
}
export function fillCamera(cam,t){
 const v=(x,y,z)=>new T.Vector3(DOCK+x,y,z)
 const pos=cam.position.clone(),rot=cam.quaternion.clone()
 const k=ease(t/4.6)
 cam.position.copy(new T.CatmullRomCurve3([v(4.15,-2.97,19.6),v(2,-2.57,14),v(-2.73,-2.48,10.5),v(-7.6,-3.6,10.3)]).getPoint(k))
 cam.lookAt(v(-.82,-4.27,17).lerp(v(origin,-5.04,8.41),k))
 const end=ease((t-6.4)/1.6)
 cam.position.lerp(pos,end);cam.quaternion.slerp(rot,end)
}
