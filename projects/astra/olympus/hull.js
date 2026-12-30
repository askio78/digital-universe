import * as AP from './armourPlates.js'
import {powerDeck} from './powerDeck.js'
import {hoists} from './hangars.js'
import {buildWay,links} from './crewWay.js'
import {dock} from './dock.js'
import {installedHarbour} from './harbourModel.js'
import {buildDrives} from './nozzles.js'
import {X,Z,TOP} from './lift.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {refitLattice,ship,rings,ports,library,jets} from '../workbench/ship.js'
export {ship,rings,ports,library}
const P=Math.PI,V=(...a)=>new T.Vector3(...a),sides=[-1,1]
const steel=0x818d99,graphite=0x303b49,ink=0x111b26,silver=0xc1beb3,rust=0xdb5822,copper=0xba7952,lit=0xffcc89
const mats=new Map()
function metal(color){
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,metalness:.32,roughness:.52,emissive:color===lit?0xe3994b:0}))
 return mats.get(color)
}
// Keep the proven rotating assemblies, lattice, drives and K1 installation planes.
for(const child of [...ship.children])if(child.isMesh||child.name==='指挥舰首')ship.remove(child)
let group
function section(name,parent=ship){group=new T.Group;group.name=name;parent.add(group)}
function put(g,c,x,y,z){
 const m=new T.Mesh(g,metal(c));m.position.set(x,y,z);group.add(m);return m
}
function box(c,x,y,z,l,h,w,a=0){const m=put(new T.BoxGeometry(l,h,w),c,x,y,z);m.rotation.x=a;return m}
function tube(c,x,r,l,y=0,z=0,r2=r){
 const m=put(new T.CylinderGeometry(r2,r,l,48),c,x,y,z);m.rotation.z=-P/2;return m
}
function strut(c,start,end,r){
 const v=V(...end).sub(V(...start)),m=put(new T.CylinderGeometry(r,r,v.length(),10),c,...start)
 m.position.addScaledVector(v,.5);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
}
function bake(){
 const pool=new Map()
 for(const m of group.children){
  m.updateMatrix()
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry
  g.deleteAttribute('uv');g.applyMatrix4(m.matrix)
  if(!pool.has(m.material))pool.set(m.material,[])
  pool.get(m.material).push(g)
 }
 group.clear()
 for(const [mat,gs] of pool)group.add(new T.Mesh(mergeGeometries(gs),mat))
}
// Eight-sided pressure sections with independent tapered armor bands.
function shell(x,end,h,h2,w,w2,c,y=0){
 const points=[],idx=[]
 for(const [u,a,b] of [[x,h,w],[end,h2,w2]])
  for(const [i,j] of [[1,.55],[.5,1],[-.5,1],[-1,.55],[-1,-.55],[-.5,-1],[.5,-1],[1,-.55]])points.push(u,y+i*a,j*b)
 for(let i=0;i<8;i++){let j=(i+1)%8
  // Clear the port tunnel through both the pressure hull and the armour.
  if((i===1||i===5)&&x<159&&end>163&&w>=30&&w===w2){
   for(const [a,b] of [[x,159],[159,163],[163,end]]){
    for(const [hi,lo] of a===159?[[h/2,2],[-2,-h/2]]:[[h/2,-h/2]]){
     const k=points.length/3
     if(i===1)points.push(a,hi,w,a,lo,w,b,hi,w,b,lo,w)
     else points.push(a,lo,-w,a,hi,-w,b,lo,-w,b,hi,-w)
     idx.push(k,k+1,k+2,k+1,k+3,k+2)
    }
   }
   continue
  }
  // Split the deck faces around the same well on every overlapping shell.
  if(x<X-2&&end>X+2&&(i===7||(i===3&&y>0))){
   const sign=i===7?1:-1
   const f=(a,b,t)=>a+(b-a)*(t-x)/(end-x)
   const spans=sign>0&&x<95.15?[[x,95.15],[95.15,96.91],[96.91,X-2]]:[[x,X-2]]
   for(const [l,r] of [...spans,[X-2,X+2],[X+2,end]]){
    const cuts=l===X-2||l===95.15?[[-1,0],[1,2],[3,4]]:[[-1,4]]
    for(const [lo,hi] of cuts){
     const base=points.length/3
     for(const t of [l,r]){
      const w0=f(w,w2,t)*.55
      const lip=l===95.15?[-w0,-5.07,-3.31,3.31,5.07,w0]:[-w0,-6.45,-2.65,Z-1.9,Z+1.9,w0]
      for(const k of sign>0?[lo,hi]:[hi,lo])points.push(t,y+sign*f(h,h2,t),lip[k+1])
     }
     idx.push(base,base+1,base+2,base+1,base+3,base+2)
    }
   }
   continue
  }
  idx.push(i,j,i+8,j,j+8,i+8)}
 if(!y)AP.course(group,"F",x,points,idx)
 // The external armour courses have closed end faces. Retain each end
 // and cut only the two collar apertures traversed by the sealed carriers.
 for(const [offset,t] of [[0,x],[8,end]]){
  const mask=sides.filter(d=>t>96.9&&t<(d>0?153.1:157.1)&&h>=24&&h2>=24)
  if(!mask.length){
   for(let i=1;i<7;i++)idx.push(offset,offset+i+(offset?0:1),offset+i+(offset?1:0))
   continue
  }
  const edge=Array.from({length:8},(_,j)=>new T.Vector2(points[(j+offset)*3+1],points[(j+offset)*3+2]))
  const ids=Array.from({length:8},(_,j)=>offset+j)
  const ports=mask.map(d=>[[14.12,-.96],[14.12,.96],[16.86,.96],[16.86,-.96]].map(([y,z])=>{
   ids.push(points.length/3);points.push(t,y,10*d+z);return new T.Vector2(y,10*d+z)
  }))
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(edge,ports))idx.push(ids[a],ids[offset?b:c],ids[offset?c:b])
 }
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx)
 const flat=g.toNonIndexed();flat.computeVertexNormals();put(flat,c,0,0,0)
}
section('L01 · 舰桥升降井')
for(const d of sides){
 box(graphite,X+d*1.98,16,Z,.16,36,4)
 box(steel,X+d*2,34.15,Z,.36,.38,4.3)
 box(steel,X,34.15,Z+d*1.9,3.9,.38,.3)
 box(copper,X+d*1.86,16,Z,.12,36,.18)
 for(let y=2;y<TOP+4;y+=3){
  box(steel,X+d*1.84,y,Z,.13,.16,3.7)
  box(lit,X+d*1.75,y,Z,.05,.08,1.9)
 }
}
box(graphite,X,16,Z+1.9,4,36,.12)
box(graphite,X,14.6,Z-1.9,4,27.2,.12)
box(graphite,X,32.45,Z-1.9,4,3.1,.12)
for(const d of sides)box(rust,X+d*1.55,34.4,Z,.26,.1,3)
bake()
export const well=group
well.traverse(o=>o.layers.enable(1))
section('01 · 舰首 / 指挥与导航')
shell(15,79,4,24,6,31,graphite)
for(const [x,b,c] of [[17,35,steel],[36,59,silver],[60,78,steel]]){
 const r=t=>5+(t-15)*.335
 shell(x,b,r(x),r(b),r(x)*1.29,r(b)*1.29,c)
}
shell(76,173,24,24,30,30,ink)
for(const [x,b,c] of [[79,127,silver],[128,135,rust],[136,155,steel],[156,169,graphite]]){
 shell(x,b,25,25,32,32,c)
 for(const s of sides){
  if(x===156)continue
  box(ink,(x+b)/2,-3,32*s,b-x,1.54,.55)
  for(let k=x+2;k<b-1;k+=3.1)box(lit,k,-3,32.35*s,1.08,.78,.25)
  for(let k of [x+1,b-1])for(let h of [11,-11])box(graphite,k,h,32.25*s,.7,.7,.45)
  box(graphite,(x+b)/2,25.2,s*14,b-x-3,.55,2.7)
 }
}
// D++ saddle. The prior continuous deck shell, mullions and blind nose
// wedge penetrated the new lower beam, seats and transverse ramp. Use two
// perimeter girders and a stepped crown, leaving the two lift wells clear.
shell(102.5,119,2,2,14,15,ink,30)
for(const d of sides){
 box(graphite,90.5,29.22,d*9.31,24,8.06,.4)
 box(steel,90.5,26.5,d*10,24,2.86,1)
 box(steel,90.5,33.47,d*7.84,24,.48,3.13)
 box(graphite,90.5,33.17,d*9.30,24,.52,.34)
 box(rust,90.5,31.39,d*9.54,23.8,.22,.1)
 box(ink,90.5,29.13,d*9.54,23.8,2.3,.1)
 for(let j=0;j<8;j++){
  box(steel,79.12+j*3.19,29.24,d*9.72,.29,6.26,.54)
  box(lit,80.66+j*3.19,29.9,d*9.62,1.75,.12,.12)
 }
 box(steel,78.88,29.68,d*8.77,.6,6.9,1.16)
 // Four hardpoints per side. Pad back faces mate at X82.11.
 for(const y of [26.01,32.68]){
  box(graphite,82.23,y,d*6.55,.24,.44,5.26)
  box(steel,82.23,y,d*8.94,.68,.62,.44)
 }
}
for(const [lo,hi] of [[78.3,95.15],[96.91,97.9]])box(graphite,(lo+hi)/2,25.28,0,hi-lo,.46,18.38)
for(const [lo,hi] of [[-9.19,-5.07],[-3.31,3.31],[5.07,9.19]])box(graphite,96.03,25.28,(lo+hi)/2,1.76,.46,hi-lo)
box(steel,78.62,26.36,0,.48,1.7,16.38)
box(steel,78.93,33.26,0,.77,1.16,16.4)
box(steel,90.5,34.38,0,24,.64,13.33)
for(const d of sides)box(graphite,90.5,33.93,d*6.58,24,.44,.34)
shell(102.5,115,1,1,12,16,steel,33)
tube(graphite,12,1.7,22);tube(rust,1,1,2)
for(const s of sides){
 tube(steel,22,1,38,0,9*s);tube(rust,4,1.25,2,0,9*s)
 strut(steel,[111,32,9*s],[119,48,9*s],.85)
 box(rust,119,48,9*s,3,1,2)
 for(let i=6;i<9;i++)box(lit,81+i*3.65,30,(11.5+i*.42)*s,1.6,.72,.8)
 for(let i=0;i<6;i++)box(ink,139+2.5*i,6,s*32,1.2,7,.8)
 for(let i=0;i<2;i++)tube(copper,134,1,70,-15-i*3,(30-i*3)*s)
 for(let i=0;i<3;i++)box(steel,91+i*13,-15,s*30,11,4,.75,-s*.84)
}
// Each cutout has its own coaming above the transfer rail. Neither route
// touches the original Atlas trunk starting at X165 or the X175 bearing.
for(const t of [127,128,135,136,155,156])for(const d of sides){
 if(t>(d>0?153.1:157.1))continue
 for(const side of sides){
  box(graphite,t,15.49+side*1.47,d*10,.20,.20,2.32)
  box(steel,t,15.49,d*10+side*1.06,.20,2.74,.20)
 }
}
// Recessed forward observation deck and paired lateral docking collars.
shell(69,77.94,.55,1.22,7,9,graphite,25.94)
shell(72,77.9,.53,.72,7,8,ink,26.1)
for(let k=-3;k<=3;k++)box(lit,71.9,26,k*1.7,.25,.33,1.24)
for(const s of sides){
 strut(graphite,[102,32,9*s],[119,47,9*s],.65)
 box(steel,119,46,9*s,7,1.3,3)
 tube(ink,116,1.25,3,46,s*9)
 tube(lit,114.4,.7,.3,46,s*9)
  for(const [z,r,h,c] of [[32,3,2,graphite],[33.6,2.86,1.4,silver],[34.4,2.72,.6,ink],[34.8,2.54,.4,steel]]){
   const shape=new T.Shape()
   shape.absarc(0,0,r,0,2*P,false)
   const hole=new T.Path()
   hole.moveTo(-1,-1.76);hole.lineTo(-1,.76);hole.lineTo(1,.76);hole.lineTo(1,-1.76);hole.closePath()
   shape.holes.push(hole)
   put(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),c,161,0,s*z-h/2)
  }
  for(const d of sides){
   box(rust,161+d*1.26,-.52,35.15*s,.055,1.38,.055)
   for(const k of sides)box(steel,161+d*1.26,k*.65-.52,35.06*s,.07,.07,.22)
   box(lit,161,2.03*d,35.05*s,.94,.08,.09)
  }
 for(let j=0;j<4;j++){
  const a=j*P/2
  box(rust,161+2.66*Math.cos(a),2.66*Math.sin(a),34.34*s,.27,.27,.16)
 }
}
for(let k=0;k<8;k++)box(ink,139+k*3,25.3,0,1.7,1,18)
bake()
const fore=group
const decal=document.createElement('canvas');decal.width=1024;decal.height=200
const ctx=decal.getContext('2d');ctx.fillStyle='#14202c';ctx.font='bold 142px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';ctx.textAlign='center';ctx.fillText('奥林匹斯号 · 01',512,151,1000)
for(let s of sides){
 const plate=new T.Mesh(new T.PlaneGeometry(42,9),new T.MeshBasicMaterial({map:new T.CanvasTexture(decal),transparent:true}))
 plate.position.set(103,6,s*32.45);plate.rotation.y=s<0?P:0;fore.add(plate)
}
section('02 · 阿特拉斯 / 轴向通道与承力节点')
refitLattice(links,true)
const passages=[...links].sort((a,b)=>a-b)
function spine(x,r,length){
 const starts=[x-length/2,x+length/2]
 for(const t of [...hoists.flatMap(u=>[u-2.13,u+2.13]),307.6,309.6,311.4,314.4,315.5,320.5,320.59,322.31])if(t>starts[0]&&t<starts[1])starts.push(t)
 for(const a of passages)for(const t of [a-1.9,a+1.9])if(t>starts[0]&&t<starts[1])starts.push(t)
 starts.sort((a,b)=>a-b)
 for(const [i,end] of starts.entries())if(i){
  const begin=starts[i-1],mid=(begin+end)/2
  const gap=mid>320.59&&mid<322.31?Math.asin(1.7/r):passages.some(a=>Math.abs(mid-a)<1.9)?Math.asin(2/r):0
  const well=mid>307.6&&mid<311.4
  // Starboard ventral opening for L03. Leave the O1 and G01 apertures intact.
  const portLift=mid>315.5&&mid<320.5
  const dorsal=hoists.some(x=>Math.abs(mid-x)<2.13)
  const start=dorsal?0:portLift?P+.36:well?-.32:P+gap
  const span=dorsal?P:portLift?P-.36+(r>7?.72:1.83):well?2*P-(P/2-.32):2*(P-gap)
  const recess=mid>309.6&&mid<314.4
  const skin=new T.CylinderGeometry(r,r,end-begin,48,recess?10:1,true,start,span)
  // The web directly above the sealed rail is recessed by 0.24 m. Keep
  // both edges tangent to the regular tube and leave the G01 seam untouched.
  if(recess){
   const a=skin.attributes.position
   for(let k=0;k<a.count;k++)if(a.getX(k)>5.65){
    const t=T.MathUtils.smoothstep(Math.abs(mid+a.getY(k)-312),1.26,2.4)
    a.setX(k,a.getX(k)-(a.getX(k)-5.65)*.45*(1-t))
   }
   skin.computeVertexNormals()
  }
  put(skin,r===6.2?steel:graphite,mid,0,0).rotation.z=-P/2
 }
}
spine(316,6.2,302)
for(const x of hoists){
 box(steel,x,5.97,0,4.26,.48,4.87)
 for(const k of [-1,1])box(graphite,x+2.034*k,3.11,0,.26,6.32,12.45)
}
for(const a of passages)for(const k of sides){
 box(graphite,a,2.56*k,-12,6.2,1,3.7)
 box(rust,a+2.18*k,0,-14,.44,4.2,.68)
}
for(let x of [175,227,405,457]){
 tube(graphite,x,19,12);tube(steel,x,20,6);tube(rust,x,20.1,1)
}
for(let x=232;x<402;x+=12){
 spine(x,7.6,2)
 for(let s of sides){
  if(x===316){
   box(graphite,x,7.55,s*13,2.2,9.9,1.2)
   if(s>0)box(graphite,x,-1.35,13,2.2,7.9,1.2)
   continue
  }
  if(s<0&&passages.some(a=>Math.abs(a-x)<3)){
   for(const d of sides)box(graphite,x,7.3*d,-13,2.2,10.4,1.2)
   continue
  }
  box(graphite,x,0,s*13,2.2,25,1.2)
  box(rust,x,0,s*14,2,3,1)
 }
}
for(const s of sides)for(const j of sides){
 if(j>0){
  tube(steel,316,1.3,180,12,12*s)
  tube(copper,316,.85,180,9,13*s)
 }else{
  // Continuous lower stringers skirt the cargo/inspection bay on both sides.
  for(const [c,r,y,z,outer] of [[copper,.85,-9,13,10.2],[steel,1.3,-12,12,12]]){
   const p=[[226,y,z*s],[292,y,z*s],[300,-14,outer*s],[324,-14,outer*s],[336,y,z*s],[406,y,z*s]]
   for(let n=1;n<p.length;n++)strut(c,p[n-1],p[n],r)
  }
 }
}
bake()
const core=group
// Track the same local seating plane as the K1 library, including empty bays.
for(const p of ports){
 section('K1 / '+p.id+' · 锁座与横梁',ship.getObjectByName(p.id))
 for(const k of sides){
  const x=p.x+k*17
  box(graphite,x,14*p.s,0,6,3,33)
  for(const j of sides){
   strut(steel,[x,5*p.s,j*5],[x,13*p.s,j*14],1.4)
   box(steel,x,15*p.s,j*15.5,5,4,3)
   box(rust,x,15*p.s,j*17,3,2,.5)
  }
 }
 bake()
}
section('固定轴承座 / 前后转接舱')
for(const x of [201,431])for(const s of sides){
 tube(graphite,x+s*21,25,4)
 tube(steel,x+s*23.5,24,1)
 tube(copper,x+s*24.2,21,.6)
 for(let j=0;j<8;j++){
  const a=j*P/4
  box(steel,x+s*21,25*Math.cos(a),25*Math.sin(a),6,3,5,a)
 }
}
bake()
const stators=group
for(const [i,x] of [201,431].entries()){
 section('环舱承力结构',rings[i])
 for(let j=0;j<8;j++){
  let a=j*P/4
  const rad=(r,t)=>[x,r*Math.cos(a)-t*Math.sin(a),r*Math.sin(a)+t*Math.cos(a)]
  if(j%2===0){
   const [,y,z]=rad(59,5)
   box(graphite,x,y,z,7,70,5,a)
   for(const sign of sides){
    const [,u,w]=rad(59,6)
    box(steel,x+sign*3.5,u,w,1,68,2,a)
   }
  }
  for(const s of sides){
   strut(graphite,rad(62,s*3),rad(93,18*s),1.6)
   const [,y,z]=rad(86,s*5)
   box(steel,x,y,z,14,8,2,a)
  }
  for(let r of [37,55,75]){let [,y,z]=rad(r,0);box(graphite,x,y,z,13,2,11,a)}
 }
 for(const s of sides)for(let r of [92,104]){
  const m=put(new T.TorusGeometry(r,.78,6,128),graphite,x+10*s,0,0);m.rotation.y=P/2
 }
 bake()
}
section('05 · 普罗米修斯 / 装甲与散热阵列')
for(let s of sides){
 // Route the radiator headers back to the thrust frame.
 for(const y of [-2,-8]){
  strut(copper,[604,y,41*s],[619,y-5,35*s],1.75)
  strut(graphite,[619,y-5,35*s],[632,y-5,35*s],2.2)
 }
 for(const x of [514,597]){
  box(graphite,x,9,41*s,5,40,5)
  box(steel,x,10,44*s,4,33,1)
 }
 strut(steel,[595,30,35*s],[624,33,19*s],2.7)
 strut(steel,[595,-21,39*s],[625,-26,34*s],2.5)
 box(graphite,551,27,s*35,89,3,15)
 box(steel,554,30,s*35,84,3,13)
 box(graphite,549,-20,s*39,96,12,12)
 for(let i=0;i<4;i++){
  AP.rect(group,"PM","PM-"+AP.side(s)+"-R"+(i+1),"散热阵列护板","radiator"+s,2,s,515+i*23,-20,s*45,22,11,2)
  box(i===3?rust:steel,515+i*23,-20,s*45,22,11,2)
  for(let j of [-8,8])box(ink,515+i*23+j,-23,46*s,.9,.9,.6)
 }
 for(let i=0;i<3;i++){
  box(graphite,466+i*13,0,32*s,11,18,6)
  AP.rect(group,"PM","PM-"+AP.side(s)+"-S"+(i+1),"动力舱侧板","motor"+s,2,s,466+i*13,0,35*s,10,16,2)
  box(i===1?rust:steel,466+i*13,0,35*s,10,16,2)
 }
}
export const driveMaterials=buildDrives(ship,jets)
export {jets}
bake()
const stern=group
export const powerPlant=powerDeck()
stern.add(powerPlant.root)
export const emergencyStrips=new T.MeshBasicMaterial({color:0x324b59,toneMapped:false})
// A/B status strips on the two outer radiator banks.
export const radiator=[1,-1].map(side=>{
 const mat=new T.MeshBasicMaterial({color:0x29404a})
 for(let k=0;k<4;k++){
  const strip=new T.Mesh(new T.BoxGeometry(18,1.35,.28),mat)
  strip.position.set(515+k*23,-18,46.22*side)
  stern.add(strip)
  const backup=new T.Mesh(new T.BoxGeometry(18,.44,.28),emergencyStrips)
  backup.position.set(515+k*23,-19.38,46.22*side)
  stern.add(backup)
 }
 return mat
})
export const crewHall=buildWay(true,true)
ship.add(crewHall.root)
export const berth=dock(ship)
export const stages=[
 [ship.getObjectByName('中央龙骨'),core,...ports.map(p=>ship.getObjectByName(p.id))],
 [fore,well,crewHall.root,berth.base],[stators,...rings],[ship.getObjectByName('动力舱'),stern,...jets.map((_,i)=>ship.getObjectByName('推进器 '+(i+1)))]
]
export const mounts=ports.map(p=>{
 const m=new T.Group;m.position.copy(p.at);m.rotation.x=p.s<0?P:0;m.name='K1 '+p.id;ship.add(m);return m
})
export const homePort=installedHarbour(ship)
stages.push([...mounts,homePort.world,berth.hangars.world,berth.craft])
