import {depotHall} from './depotHall.js'
import {promenade,curveDeck} from './promenade.js'
import {medicalDeck} from './medicalDeck.js'
import {publicDeck} from './gaiaDeck.js'
import {quarters} from './quarters.js'
import * as T from 'three'
import {HUB as X,TRAVEL} from './transfer.js'
export function radial(scene,label,aft=false){
 const hub=aft?431:X,code=aft?'R02':'R01'
 const shell=new T.Group(),car=new T.Group(),cube=new T.BoxGeometry()
 scene.add(shell);shell.position.x=hub;shell.add(car)
 const ink=0x101e2a,metal=0x384b5a,steel=0x728795,amber=0xff853d,ice=0x91eafa
 const groups=new Map()
 function box(g,c,x,y,z,w,h,l){
  if(!groups.has(g))groups.set(g,new Map())
  const batch=groups.get(g)
  if(!batch.has(c))batch.set(c,[])
  batch.get(c).push(new T.Matrix4().makeScale(w,h,l).setPosition(x,y,z))
 }
 function sign(g,t,x,y,z,w,angle=Math.PI,bg){
  label(t,x,y,z,w,w*.17,angle,bg);g.add(scene.children.at(-1))
 }
 // Shaft, guide rails and a pass-through car with windows on both sides.
 box(shell,ink,0,-1.94,49.5,5,.12,94)
 box(shell,ink,0,1.96,49.5,5,.12,94)
 for(const d of [-1,1]){
  box(shell,ink,d*2.48,0,49.5,.1,4,94)
  for(let k=0;k<31;k++){
   box(shell,metal,d*2.31,0,4.5+k*3,.17,3.8,.24)
   box(shell,k%5?ice:amber,d*2.2,0,4.5+k*3,.05,1.3,.09)
  }
  box(shell,steel,d*2.2,-.55,49.5,.1,.06,94)
  for(const [y,h] of [[-1.17,1.08],[1.11,1.12]])box(car,metal,d*1.82,y,4.5,.12,h,3.84)
  for(const z of [3,6])box(car,steel,d*1.8,0,z,.2,3.3,.85)
  box(car,amber,d*1.62,-.69,4.5,.08,.08,3.6)
  box(car,ice,d*1.24,1.55,4.5,.14,.06,3.65)
  box(car,amber,d*.85,-1.685,4.5,.04,.01,3.8)
 }
 box(car,ink,0,-1.76,4.5,3.8,.12,4)
 box(car,metal,0,1.68,4.5,3.8,.16,4)
 const leaves=[]
 for(const d of [-1,1]){
  const z=4.5+d*2
  box(car,ink,0,1.12,z,3.8,1.04,.12)
  sign(car,d>0?(aft?'R02  /  后环生态区':'R01  /  前环居住区'):'01  /  轴向通道',0,1,z-d*.08,2.65,d>0?Math.PI:0)
  for(const k of [-1,1]){
   box(car,metal,k*1.4,-.55,z,1,2.3,.2)
   box(car,ice,k*.96,-.55,z-d*.12,.04,2.2,.03)
   const leaf=new T.Group();car.add(leaf);leaves.push({leaf,d,k})
   box(leaf,steel,0,-.55,z,.9,2.3,.08)
   for(const face of [-1,1]){
    box(leaf,metal,0,-.57,z+face*.05,.76,1.98,.015)
    box(leaf,amber,-k*.39,-.55,z+face*.07,.035,2.16,.01)
    box(leaf,ink,0,0,z+face*.07,.58,.5,.016)
    box(leaf,ice,0,.16,z+face*.09,.47,.02,.01)
   }
  }
 }
 // Two landings and the forward ring concourse.
 for(const [z,d] of [[2,1],[96.9,-1]]){
  box(shell,metal,0,-1.75,z,4,.1,1.2)
  box(shell,ink,0,1.17,z,4,1.14,1.2)
  sign(shell,d>0?(aft?'R02  /  后环接驳':'R01  /  前环接驳'):code+'  /  返回龙骨',0,1,z-d*.64,2.74,d>0?Math.PI:0)
  for(const k of [-1,1]){
   box(shell,metal,k*1.45,-.55,z,1.1,2.3,1.15)
   box(shell,amber,k*.98,-.55,z-d*.6,.1,2.3,.05)
  }
 }
 for(const d of [-1,1]){
  box(shell,ink,d*5,0,97.1,6,3.6,.16)
  for(const side of [-1,1])box(shell,metal,7.95*d,0,100+side*2.1,.18,3.6,1.83)
  box(shell,ink,7.95*d,1.15,100,.21,1.1,2.4)
  sign(shell,aft?'E02  /  生态环廊':d<0?'A01  /  八人住舱':'A02  /  公共餐厅',7.81*d,1,100,2.4,-d*Math.PI/2)
 }
 if(!aft){
 box(shell,ink,0,0,103,16,3.6,.16)
 box(shell,metal,0,0,102.88,6,2.9,.08)
 sign(shell,aft?'后重力环   /   R02':'前重力环   /   R01',0,.34,102.8,4.5)
 sign(shell,aft?'‹  生态环廊   /   育苗区  ›':'‹  环廊     居住甲板     A 区  ›',0,-.45,102.8,3.4,Math.PI,'#94421f')
 }
 for(let i=-7;i<=7;i+=2){
  box(shell,metal,i,-1.76,100,1.98,.12,6)
  box(shell,ink,i,1.77,100,2,.14,6)
  for(const z of [98,102]){
   box(shell,ice,i,1.64,z,1.85,.05,.15)
   box(shell,amber,i,aft?-1.699:-1.69,z,2,aft?.004:.01,.06)
  }
  if(!aft&&Math.abs(i)>=3)box(shell,steel,i,0,102.78,.11,3.4,.23)
 }
 promenade(shell,box,aft)
 const syncMedical=!aft&&medicalDeck(shell,box,sign)
 if(!aft)publicDeck(shell,box,sign)
 const syncAnnex=!aft&&quarters(shell,box,sign,true)
 const syncRooms=aft?depotHall(shell,sign):quarters(shell,box,sign)
 for(const [g,batch] of groups)for(const [color,list] of batch){
  const mat=new T.MeshBasicMaterial({color})
  if(color!==ice&&color!==amber)mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    localP=(instanceMatrix*vec4(position,1.)).xyz;
   `)
   shader.fragmentShader='varying vec3 localP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=localP;
    float lamp=.5+.5*cos(3.14159*(p.x-1.));
    float edge=exp(-2.*abs(abs(p.x)-.96));
    float pool=(.35+.65*lamp)*exp(-.55*abs(p.y-1.45));
    diffuseColor.rgb*=vec3(.26,.35,.46)+pool*1.85+.43*edge;
    diffuseColor.rgb+=vec3(.055,.12,.16)*pool+vec3(.16,.045,.009)*edge*exp(-5.*abs(p.y+1.7));
   `)
  }
  const m=new T.InstancedMesh(cube,mat,list.length)
  list.forEach((a,i)=>m.setMatrixAt(i,a));g.add(m)
 }
 curveDeck(shell)
 return (s,dt)=>{
  const here=s.hub===hub
  shell.visible=here||!s.offset
  if(!shell.visible)return
  syncRooms(s,dt)
  if(syncMedical)syncMedical(s)
  if(syncAnnex)syncAnnex(s)
  const ride=!aft&&s.car04,offset=ride?ride.offset:here?s.offset:0
  const open=ride?ride.leaf:here?s.open:0
  car.position.z=offset
  for(const {leaf,d,k} of leaves)leaf.position.x=k*(.45+((d>0?offset===TRAVEL:!offset)?open*.9:0))
 }
}
