import * as T from 'three'
import {person} from './gaiaPerson.js'
import {buildPilot} from './pilotRig.js'
import {pilot} from './pilotSpec.js'
import {crossRig} from './crossRig.js'
import {points,seal} from './crossLine.js'
import {processWing} from './processWing.js'
import {steps09,anchor09,route09,y09,near09} from './fold09.js'
import {box,colors,group,outline,ring,type} from './passageRig.js'

// Copies of the commissioned rooms for this instrument only. Show the
// structural floors in section, including the crossover above the landing.
export function inspectionRig(root,map){
 const {red,gold,teal,ice,yellow}=colors
 const wing=group(root,316),hall=group(wing)
 const upper=[]
 processWing(wing,(g,c,x,y,z,w,h,d)=>{
  if(y>1.5||x>0||h>1&&x<=-9.7||d<.25&&h>1||h>2&&x> -4||h<.4&&
    (Math.abs(y+2)<.3||Math.abs(y+7.62)<.15))return
  const o=box(x> -3?hall:g,c,x,y,z,w,h,d,h>1?.4:1)
  if(z>16&&z<19.1&&y> -1.95)upper.push(o)
 },()=>{})
 box(wing,0x385367,-1.15,-1.83,18,5.87,.26,4.12)
 for(const u of [-1,1])box(wing,gold,-1,-1.67,18+1.16*u,4.9,.018,.045)
 type(wing,'LC-01',.4,19.56,1.51,.24,'#ffeeae',-1.65)
 const cargo=crossRig(root,true),pipe=buildPilot(root)
 const work=new T.Matrix4()
 for(const obj of [cargo.rig,pipe.root])obj.traverse(o=>{
  if(o.isLight)o.visible=false
  else o.layers.set(0)
  if(!o.isInstancedMesh||obj!==cargo.rig)return
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,work)
   const [,y,z]=new T.Vector3().setFromMatrixPosition(work).toArray()
   if(z>6.5&&y>-7.72) o.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0))
  }
 })
 const path=group(root)
 function stroke(list,color,r,alpha=.79){
  const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,depthTest:false,depthWrite:false})
  for(let i=1;i<list.length;i++){
   const a=new T.Vector3(...list[i-1]),b=new T.Vector3(...list[i]),d=b.clone().sub(a)
   const m=new T.Mesh(new T.CylinderGeometry(r,r,d.length,6),mat)
   m.position.lerpVectors(a,b,.5)
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
   m.renderOrder=4;path.add(m)
  }
 }
 const route=[]
 for(const id of route09){
  const p=anchor09(map.nodes.get(id))
  route.push([p.x,y09(p)-1.63,p.z])
  if(id==='landing'||id==='ramp'){
   const s=steps09[id==='landing'?0:1]
   route.push([s.x,-s.top-1.63,s.start],[s.x,-s.top-s.rise-1.63,s.end])
  }
 }
 stroke(route,teal,.043)
 stroke(points,gold,.066,.55)
 stroke(pilot,ice,.056,.58)
 const cue=outline(root,teal,0,0,0,.58,.47,.52,.025)
 const alarm=outline(root,red,0,0,0,.74,.62,.65)
 const guarded=outline(root,red,341.63,-6.90,-23.6,4.33,1.53,1.47)
 const wait=outline(root,yellow,314.15,-.81,18,.08,1.92,2.03)
 const actors=new Map()
 function body(i,place,moving,t){
  if(!actors.has(i))actors.set(i,person(root,i,1,true))
  const f=actors.get(i)
  f.root.visible=true
  f.root.position.set(place.x,y09(place)-1.7,place.z)
  f.root.rotation.y=place.angle??-Math.PI/2
  f.pose(moving?'walk':'stand',t*(moving?6:1.3))
 }
 const focus=ring(root,0,0,0,.57,.065,teal)
 const names=[['LC-01 · 上口',316,.28,18],['Q01 · 检疫窗',309,-3.42,21],['B1 · 人止步',305.35,-8.07,9.42,'gold']]
 const tags=[['M02 · 封箱',341.14,-1,-26.2,'gold'],['P-01 · 管输',318.64,-8.2,4.8],['B1 · 四座',310,-8,9.65,'gold']]
 return (s,view,t)=>{
  const {p,id,frame:r,m,fold,show,moving,pilot:b,waiting}=s
  const armed=!!m.trip?.inspection||!!m.trip?.paused||!s.power
  const held=!!b.j?.hold
  cargo.sync({line:r,receipts:s.receipts,cabinet:m.free,nextSeat:m.seat})
  pipe.sync(b)
  const item=r&&r.t<seal?r.box:r?.car||[310,-9.18,9.65]
  for(const f of actors.values())f.root.visible=false
  if(show)body(id,p,moving,t)
  if(id&&near09(waiting))body(0,waiting,false,t)
  if(!id&&!show&&near09(p))body(0,p,false,t)
  focus.visible=!!show
  if(show)focus.position.set(p.x,y09(p)-1.666,p.z)
  wait.visible=!!fold.who&&fold.who!=='舰长'
  for(const o of upper)o.visible=!(show&&y09(p)<-3.6||view==='top')
  const fleet=view==='all'||view==='top'
  const follow=view==='follow'
  const goods=follow&&(!show||!moving&&!!r)&&!!r
  const crew=follow&&!goods&&show
  hall.visible=!goods
  wing.visible=!goods&&view!=='gate'&&view!=='pipe'
  path.visible=!goods&&view!=='gate'
  cue.visible=!!r&&!armed;alarm.visible=!!r&&armed;guarded.visible=held
  cue.position.set(...item);alarm.position.copy(cue.position)
  const pin=[armed?'B1 · 锁车':r?.t>=seal?'空车':'封箱',item[0],item[1]+.5,item[2],armed?'bad':'gold']
  if(view==='pipe')return {aim:[341.4,-6.8,-23.6],width:7.8,height:5.8,eye:[-.66,.6,1],
    pins:[[held?'停泵 · 双端隔离':'P-01 · 入口泵组',342,-6.02,-23.65,held?'bad':'']]}
  if(view==='gate')return {aim:[311.27,-9,9.61],width:10.3,height:8,eye:[-.91,1.3,.55],
   pins:[['观察玻璃',308,-8.04,9.65],['吊具',311.47,-7.8,9.02],...(r?[pin]:[])]}
  if(fleet)return {aim:[323,-5,-1.6],width:61,height:68,eye:[1,1.55,.49],pins:[...tags,...names.slice(0,2),...(r?[pin]:[])]}
  if(goods)return {aim:item,width:6.1,height:5.3,eye:[-.95,.96,1.22],pins:[pin]}
  if(crew)return {aim:[p.x,y09(p)-.86,p.z],width:9.95,height:8.6,eye:[-1.03,1.11,.63],
   pins:[[s.actor+' · '+(fold.direction||'到位'),p.x,y09(p)+.48,p.z],...names]}
  return {aim:[309.5,-4.86,18.5],width:26.7,height:23.3,eye:[-1.05,1.28,.58],pins:names}
 }
}
