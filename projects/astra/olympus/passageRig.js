import * as T from 'three'
export const colors={red:0xff475e,yellow:0xffd354,green:0x5ef3ba,teal:0x3cf6db,ice:0x9d9bff,gold:0xffae55,blue:0x74ceff,white:0xeaf6ff,base:0x0a1725}
export const ink=0x0d2336,sea=0x197b80,steel=0x648396,dark=0x132d40,light=0xacc6ce,blue=0x406079,orange=0xf19a41,teal=0x53efd0,yellow=0xffd354
const pi=Math.PI
export function group(p,x=0,y=0,z=0){
 const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
}
const cube=new T.BoxGeometry(),frame=new T.EdgesGeometry(cube),circle=new T.CircleGeometry(1,36)
function mat(c,alpha=1,glow=false){
 const opts={color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,side:T.DoubleSide}
 return glow?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial(opts)
}
function mesh(p,geo,m,x,y,z){const a=new T.Mesh(geo,m);a.position.set(x,y,z);p.add(a);return a}
export function box(p,c,x,y,z,w,h,d,a=1,light=false){
 const m=mesh(p,cube,mat(c,a,light),x,y,z);m.scale.set(w,h,d);return m
}
export function outline(p,c,x,y,z,w,h,d,alpha=.085){
 const g=group(p,x,y,z)
 const m=new T.LineSegments(frame,new T.LineBasicMaterial({color:c,transparent:true,opacity:.93,depthTest:false,depthWrite:false}))
 g.add(m);m.scale.set(w,h,d);m.renderOrder=24
 if(alpha){const b=box(g,c,0,0,0,w,h,d,alpha,true);b.material.depthTest=false;b.renderOrder=20}
 return g
}
export function ring(p,x,y,z,r,w,c,a=1){
 const g=mesh(p,new T.RingGeometry(r-w,r,80),mat(c,a,true),x,y,z);g.rotation.x=-pi/2;return g
}
export function shadow(p,x,z,w,d){const m=mesh(p,circle,mat(0x041020,.52,true),x,.027,z);m.scale.set(w,d,1);m.rotation.x=-pi/2;return m}
export function type(p,text,x,z,w,h,c='#caf5fb',y=.035){
 const el=document.createElement('canvas');el.width=560;el.height=96
 const a=el.getContext('2d');a.font='bold 70px sans-serif';a.textBaseline='middle';a.textAlign='center';a.fillStyle=c;a.fillText(text,280,50,535)
 const tx=new T.CanvasTexture(el);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}),x,y,z);o.rotation.x=-pi/2
 return o
}
export function batch(p){
 const parts=[]
 const add=(c,x,y,z,w,h,d)=>parts.push([c,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)])
 function finish(){
  if(!parts.length)return
  const m=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),parts.length)
  for(const [j,[c,v]]of parts.entries()){m.setColorAt(j,new T.Color(c));m.setMatrixAt(j,v)}
  p.add(m)
 }
 return {add,finish}
}
export function platform(p,x,z,w,d,c=blue){
 const b=batch(p)
 b.add(ink,x,-.165,z,w+.075,.26,d+.075)
 const cols=Math.ceil(w/1.3),rows=Math.ceil(d/1.25)
 for(let a=0;a<cols;a++)for(let i=0;i<rows;i++){
  const u=x+((a+.5)/cols-.5)*w,v=z+((i+.5)/rows-.5)*d
  b.add((a+i)%2?c:0x405c70,u,-.032,v,w/cols-.014,.062,d/rows-.014)
  b.add(0x6d8897,u+w/cols*.407,.002,v+d/rows*.39,.024,.006,.024)
 }
 for(const k of [-1,1]){
  b.add(ink,x,-.012,z+k*(d/2-.1),w,.045,.143)
  b.add(teal,x,.012,z+k*(d/2-.1),w,.012,.025)
 }
 b.finish()
}
export function rail(p,x,z,w,d,h=.69){
 const b=batch(p);b.add(dark,x,h/2,z,w,h,d);b.add(steel,x,h,z,w,.042,d);b.add(0x58d9dc,x,h+.023,z,w*.95,.018,d*.8)
 b.finish()
}
export function tick(p,x,z,w=1.6){
 for(let j=-4;j<=4;j++){const s=box(p,orange,x,.025,z+j*w/10,.128,.014,.07);s.rotation.y=.28}
}
