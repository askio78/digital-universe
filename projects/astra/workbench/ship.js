import * as AP from '../olympus/armourPlates.js'
import * as T from 'three'
const P=Math.PI,H=P/2,steel=0x707d89,pale=0xa8b2b9,dark=0x394655,black=0x162333,orange=0xeb6928,bronze=0xb56f42,ice=0xffd597
let unit
function module(name){unit=new T.Group;unit.name=name;ship.add(unit)}
const mats=new Map()
function add(g,c,x,y=0,z=0,a=0){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.45,metalness:.36,side:T.DoubleSide,emissive:c===ice?0xf0b76e:0}))
 let m=new T.Mesh(g,mats.get(c));unit.add(m);m.position.set(x,y,z);m.rotation.x=a;return m
}
function box(c,x,y,z,l,h,w,a=0){return add(new T.BoxGeometry(l,h,w),c,x,y,z,a)}
function cyl(c,x,r,l,y=0,z=0,r2=r){let m=add(new T.CylinderGeometry(r2,r,l,32),c,x,y,z);m.rotation.z=-H;return m}
function hull(c,X,U,h,w,j=h,k=w){
 let pts=[],ids=[]
 for(const [x,b,d] of [[X,h,w],[U,j,k]])for(const [y,z] of [[1,.62],[.57,1],[-.57,1],[-1,.62],[-1,-.62],[-.57,-1],[.57,-1],[1,-.62]])pts.push(x,y*b,z*d)
 for(let i=0;i<8;i++){let n=(i+1)%8;ids.push(i,n,i+8,n,n+8,i+8)}
 if(unit.name==="动力舱") AP.course(unit,"PM",X,pts,ids)
 for(let i=1;i<7;i++)ids.push(0,i+1,i,8,i+8,i+9)
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ids);g=g.toNonIndexed();g.computeVertexNormals();add(g,c,0)
}
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const ship=new T.Group, rings=[],jets=[]
// Ship coordinates in metres, +X aft, +Y dorsal. Bake static parts per material.
function batch(group){
 const batches=new Map()
 for(const m of group.children){
  m.updateMatrix()
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry
  g.applyMatrix4(m.matrix);g.deleteAttribute('uv')
  if(!batches.has(m.material))batches.set(m.material,[])
  batches.get(m.material).push(g)
 }
 group.clear()
 for(const [mat,gs] of batches)group.add(new T.Mesh(mergeGeometries(gs),mat))
}
const sides=[-1,1]
function beam(c,a,b,w){
 const d=new T.Vector3(...b).sub(new T.Vector3(...a))
 const m=box(c,...a,d.length(),w,w)
 m.position.addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize())
}
function rim(c,x,r,width,t){
 const ring=add(new T.TorusGeometry(r,t,6,96),c,x)
 ring.rotation.y=H;ring.scale.z=width
}
module('指挥舰首')
hull(dark,16,76,4,5,21,27)
for(let [x,b,h,k] of [[18,36,6,11],[37,53,11,16],[54,76,16,23]])hull(steel,x,b,h,h*1.33,k,k*1.33)
hull(black,76,178,22,29)
for(let [x,b,c] of [[76,111,pale],[112,120,orange],[121,146,steel],[147,172,pale]]){
 hull(c,x,b,23,31)
 for(let s of sides){
  box(black,(x+b)/2,0,s*31,b-x,6,.5)
  for(let i=x+2;i<b-1;i+=3.6)box(ice,i,0,s*31.4,1.5,2,.35)
  box(dark,x+1,15,s*28.45,1,11,1,-s*.86)
 }
}
for(let s of sides){
 for(let i=0;i<6;i++)box(dark,127+i*2,8,s*31,1,6,.4)
 box(steel,106,32,s*7,1.1,21,1).rotation.z=-.3
 cyl(steel,18,1,29,0,s*8);cyl(orange,4,1.15,2,0,s*8)
 for(let j=0;j<3;j++)cyl(bronze,139,1,64,-15-j*1.5,s*(29-j*1.6))
}
cyl(steel,11,.9,22)
box(dark,92,24,0,31,4,26);box(black,92,27,0,27,3,23);box(pale,92,29,0,28,2,24)
for(let i=0;i<9;i++)for(let s of sides)box(ice,81+2.7*i,27,11.6*s,1.7,1,.4)
for(let x of [126,154])box(dark,x,23,0,13,2,22)
for(const s of sides){
 for(const x of [79,108,124,144,151,169]){
  for(const y of [-11,11])box(dark,x,y,31.15*s,1,1,.4)
 }
 for(const x of [91,134,159]){
  box(dark,x,-8,31.1*s,16,5,.3)
  box(steel,x,-8,31.4*s,15,4,.3)
 }
 for(let x=72;x<170;x+=8)box(black,x,23.3,15*s,4,.7,1)
 for(let x=0;x<10;x++)box(black,53,15.4,s*(1+x),7,.5,.56).rotation.z=.29
}
module('中央龙骨')
function lattice(links,harbour=false){
 if(!links.length)cyl(dark,316,5,288)
 for(let j=0;j<4;j++){
  let a=j*H
  function pos(x,r,z){return [x,r*Math.cos(a)-z*Math.sin(a),r*Math.sin(a)+z*Math.cos(a)]}
  if(harbour&&(j===1||j===2)){
   // Carry both lower chords under B1 and the D01 receiving cell. Route
   // the thinner stringer inboard, clear of the starboard passenger shaft.
   const s=j===1?1:-1
   for(const [c,y,z,y2,z2,w] of [[steel,-12,12*s,-14,12*s,2.6],[bronze,j===1?-8:-11,j===1?11:-8,-13.75,9.85*s,1.6]]){
    const p=[[190,y,z],[292,y,z],[300,y2,z2],[324,y2,z2],[336,y,z],[442,y,z]]
    for(let n=1;n<p.length;n++)beam(c,p[n-1],p[n],w)
   }
  }else{
   box(steel,...pos(316,12,12),252,2.6,2.6,a)
   box(bronze,...pos(316,11,8),252,1.6,1.6,a)
  }
  for(let i=0;i<20;i++){
   let x=196+i*12
   if(harbour&&(x===304||x===316)&&j>0){
    // Split the two affected bays. Carry side loads above the G01 doorway
    // and B1 transverse track. The replacement floor ties sit at the saddles.
    if(j===2){
     const station=x===304?303.75:328
     box(dark,station,-11.8,0,1.8,1.65,23.9)
     for(const s of sides)beam(steel,[station,-11.75,s*5.3],[station+(x===304?5:-5),-14,s*10.25],1.25)
    }else{
     const z=j===1?12:-12
     beam(steel,[x,5,z],[x+6,11.6,z],1.5)
     beam(steel,[x+6,11.6,z],[x+12,5,z],1.5)
     if(x===316)box(dark,x,8.4,z,2,7.4,3)
    }
    continue
   }
   // Route the diagonal round the jamb when the starboard gallery crosses it.
   const crossing=j===3&&links.find(a=>Math.abs(a-x-6)<4)
   if(links.length&&j===0&&x===304){
    beam(steel,pos(304,12,11),pos(306,12,1),1.6)
    beam(steel,pos(306,12,1),pos(316,12,-11),1.6)
   }else if(crossing){
    const y=i%2?11:-11
    beam(steel,pos(x,12,y),pos(x+6,12,-y*.36),1.6)
    beam(steel,pos(x+6,12,-y*.36),pos(x+12,12,-y),1.6)
   }else beam(i%4?steel:pale,pos(x,12,i%2?11:-11),pos(x+12,12,i%2?-11:11),1.6)
   if(j===3&&i%2===0&&links.some(a=>Math.abs(x-a)<2.9)){
    for(const k of [-1,1])box(dark,...pos(x,12,7.1*k),2,3,9.8,a)
   }else if(i%2===0)box(dark,...pos(x,12,0),2,3,24,a)
  }
 }
}
lattice([])
// Olympus supplies its own pressure tube. Leave the original K1 workbench intact.
export function refitLattice(links,harbour=false){
 const previous=unit
 unit=ship.getObjectByName('中央龙骨')
 unit.clear()
 lattice(links,harbour)
 batch(unit)
 unit=previous
}
for(let x of [201,431]){
 module('重力环 '+x);rings.push(unit)
 cyl(dark,x,24,46);cyl(steel,x,26,24)
 for(let s of sides){cyl(orange,x+s*13,26,2);rim(black,x+s*9,26,1,1);rim(dark,x+s*9,93,1,1.6)}
 for(let i=0;i<8;i++){
  let a=i*P/4
  for(let [c,r,h,w,l] of [[steel,59,70,9,11],[dark,59,56,4,12],[orange,90,4,13,15],[dark,30,6,13,16]])box(c,x,r*Math.cos(a),r*Math.sin(a),l,h,w,a)
 }
 for(let i=0;i<48;i++){
  const a=i*P/24,shape=new T.Shape(),b=a+P/24-.004
  shape.absarc(0,0,105,a,b,false);shape.absarc(0,0,93,b,a,true)
  const m=add(new T.ExtrudeGeometry(shape,{depth:20,bevelEnabled:false,curveSegments:4}),i%6===0?orange:i%2?steel:pale,x-10)
  m.rotation.y=H;AP.ring(unit,x,i,m)
  const t=a+P/48
  function tile(c,dx,r,l,h,w){box(c,x+dx,r*Math.cos(t),r*Math.sin(t),l,h,w,t)}
  tile(dark,0,104.6,12,.45,8)
  for(const dx of [-3,0,3])tile(steel,dx,104.89,.8,.12,6)
  for(const side of [-1,1]){
   tile(dark,10.2*side,102,1,2,8)
   tile(steel,10.8*side,102,.5,1.3,7)
  }
  for(let s of sides){
   tile(black,s*10,97,1,3,12)
   for(let k=-1;k<=1;k++){let q=t+k*.032;box(ice,x+10.52*s,97*Math.cos(q),97*Math.sin(q),.3,1,1.35,q)}
  }
 }
}
module('动力舱')
hull(dark,450,616,22,27,34,38)
for(let [a,b,h,k,c] of [[454,477,24,26,steel],[478,486,26,27,orange],[487,539,27,32,steel],[540,593,32,35,dark],[594,620,36,37,steel]])hull(c,a,b,h,h*1.15,k,k*1.15)
for(let s of sides){
 box(black,553,18,s*36,78,17,8)
 for(let j=0;j<15;j++)box(steel,520+j*5,19,s*38,2,20,8).rotation.z=-.32
 for(let y of [-2,-8]){
  cyl(bronze,557,1.8,97,y,s*41)
  for(let x=518;x<604;x+=22)cyl(dark,x,2.4,2,y,s*41)
  beam(bronze,[509,y,s*41],[500,y,s*28],3)
 }
 for(let i=0;i<5;i++){
  box(dark,511+i*19,-17,43*s,1,9,.6)
  box(black,514+i*19,-20,43*s,2,1,.6)
 }
 box(steel,560,-18,s*37,92,11,12)
 box(orange,596,-18,s*37,5,12,13)
}
for(let i=0;i<12;i++)box(dark,530+5*i,35,0,2,10,34).rotation.z=-.24
for(let i=0;i<3;i++){
 module('推进器 '+(i+1))
 let a=i*2*P/3,y=26*Math.cos(a),z=26*Math.sin(a)
 for(let [c,x,r,l,r2] of [[dark,625,21,46],[orange,614,22,4],[steel,643,20,20],[black,656,17,12],[bronze,663,18,3],[dark,671,17,16,21],[steel,678.91,21,1.8],[black,679.6,18,.6],[0x50cfff,679.96,14,.08]])cyl(c,x,r,l,y,z,r2)
 for(let j=0;j<12;j++)box(steel,630,y+21*Math.cos(j*P/6),z+21*Math.sin(j*P/6),19,2,4,j*P/6)
 jets.push({y,z})
}
for(let g of ship.children)batch(g)
// Material variation in part-local coordinates stays attached during rotation.
for(const [color,mat] of mats){
 if(color===ice)continue
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 metalPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmetalPos=position;')
  shader.fragmentShader='varying vec3 metalPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 cell=floor(metalPos*vec3(.11,.23,.21));
   float tone=fract(sin(dot(cell,vec3(2.65,7.12,5.13)))*1024.);
   float grain=fract(sin(dot(floor(metalPos*4.),vec3(9.13,4.2,7.2)))*2048.);
   diffuseColor.rgb*=.82+.16*tone+.12*grain;
   diffuseColor.rgb*=.68+.32*smoothstep(0.,26.,min(abs(metalPos.x-201.),abs(metalPos.x-431.)));
  `)
 }
}
const label=document.createElement('canvas');label.width=512;label.height=144
const ctx=label.getContext('2d');ctx.fillStyle='#122032';ctx.font='bold 96px sans-serif';ctx.fillText('ASTRA-07',12,110,490)
const m=new T.Mesh(new T.PlaneGeometry(30,8),new T.MeshBasicMaterial({map:new T.CanvasTexture(label),transparent:true}))
m.position.set(94,8,31.2);ship.add(m)
// K1 mount face is local Y=0. +Y is the outward normal.
export const ports=[['A1',268,1],['A2',364,1],['B1',268,-1],['B2',364,-1]].map(([id,x,s])=>{
 module(id)
 box(dark,x,14*s,0,42,3,29)
 for(let dx of [-17,17])box(orange,x+dx,16*s,0,5,2,28)
 return {id,x,s,type:'K1',at:new T.Vector3(x,17*s,0)}
})
export const library=[]
function part(id,title,mass,desc,build){
 unit=new T.Group;unit.name=id
 box(dark,0,1,0,42,2,26)
 for(let i of [-17,17])box(orange,i,2,0,5,2,27)
 build();batch(unit)
 const bounds=new T.Box3().setFromObject(unit)
 if(bounds.min.y<-.01||bounds.max.y>65||Math.max(-bounds.min.x,bounds.max.x)>40)throw Error(id)
 library.push({id,title,mass,desc,type:'K1',model:unit})
}
part('TK-01','低温储罐',38,'双联储罐与独立固定箍，用于远航补给。',()=>{
 for(let s of sides){
  cyl(pale,0,10,42,13,11*s)
  for(let j of sides){
   add(new T.SphereGeometry(10,24,16),steel,j*21,13,11*s).scale.x=.69
   cyl(orange,16*j,10.3,3,13,11*s);cyl(dark,12*j,10.4,2,13,11*s)
   cyl(dark,28*j,3,3,13,11*s)
  }
 }
})
part('FR-02','集装货架',64,'六个独立货箱，装载工程备件与远征物资。',()=>{
 box(steel,0,3,0,65,2,34)
 for(let x of [-21,0,21])for(let s of sides){
  box(x===0?steel:orange,x,13,s*8,20,18,15)
  for(let i=-8;i<=8;i+=4)box(dark,x+i,13,s*15.6,1,15,1)
  for(let j of [-8,8])box(dark,x+j,22,s*8,1,1,15)
 }
})
part('RX-03','深空天线',16,'抛物面反射器与三脚馈源支架，用于远程通信。',()=>{
 box(steel,0,10,0,9,17,9);box(orange,0,15,0,10,4,10)
 const points=Array.from({length:16},(_,i)=>new T.Vector2(i*1.85,i*i*.052))
 add(new T.LatheGeometry(points,48),pale,0,18)
 for(let j=0;j<3;j++)beam(dark,[24*Math.cos(j*2*P/3),27,24*Math.sin(j*2*P/3)],[0,43,0],1.2)
 box(orange,0,43,0,5,6,5)
})
part('DK-04','对接平台',52,'伸出式接驳栈桥，为小型探索艇预留泊位。',()=>{
 for(let s of sides)beam(steel,[18*s,2,0],[5*s,32,0],6)
 box(dark,0,32,0,66,5,42)
 for(let s of sides){
  box(orange,0,35,s*19,66,1,2)
  for(let x=-28;x<=28;x+=8)box(ice,x,35,s*21,3,1,1)
 }
 add(new T.TorusGeometry(14,1,5,40),pale,0,35,0,H)
})
