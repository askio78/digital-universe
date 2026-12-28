import {T,C,group,box,tube,pack,line,ball,volume,disc,hoop,mark,ann,css,cam,title} from '../flow-045/kit.js'
import {fitted} from '../expansion-046/section.js'
import {tech,label,stencil} from '../zeus-050/model.js'
import {powerDeck} from '../../olympus/powerDeck.js'
import * as D from './design.js'
export {T,C,group,box,tube,pack,line,ball,volume,disc,hoop,mark,ann,css,cam,title,tech,label,stencil}
export const {clean:blue,mint,orange,lab:gold,white,ink,navy,steel,edge,violet,drain:red,track,warning,dark}=C
export const {sides}=D
export const pi=Math.PI,tau=pi*2
const rim=0xd0d9df
export const cyl=(g,c,x,y,z,r,h,l=false,num=48)=>tube(g,c,[x,y-h/2,z],[x,y+h/2,z],r,l,num)
export function fillet(g,c,x,y,z,r,w,lit=true){
 const a=group(g,x,y,z);a.rotation.z=pi/2;hoop(a,c,0,r,w,lit)
}
let shell,whole,windows
export function stern(g,opening=false){
 if(!shell){
  shell=new T.Group()
  fitted(shell,[565,0,0,232,150,158],['body'])
 }
 if(!opening){g.add(shell.clone(true));return ()=>{}}
 if(!windows){
  windows=new T.Group()
  for(const [a,b]of [[449,538],[538,594],[594,681]]){
   const sub=fitted(windows,[(a+b)/2,0,0,b-a,150,158],['body'])
   sub.name=a===538?'expose':'fixed'
  }
 }
 const frame=windows.clone(true);g.add(frame)
 const plane=new T.Plane(new T.Vector3(0,-1,0),50)
 frame.getObjectByName('expose').traverse(o=>{
  if(!o.isMesh)return
  o.material=o.material.clone()
  o.material.clippingPlanes=[...o.material.clippingPlanes,plane]
  o.material.side=T.DoubleSide
 })
 return y=>plane.constant=y
}
export function full(g){
 if(!whole){
  whole=new T.Group()
  fitted(whole,null,['body','ring','rail','plate','lab','port','hades'],1)
 }
 g.add(whole.clone(true))
}
export function machinery(g){
 const q=powerDeck().root;g.add(q);return q
}
export function conduit(g,pts,c,r,above=false){
 line(g,pts,c,r*.37,true)
 const a=new T.CurvePath()
 for(let i=1;i<pts.length;i++)a.add(new T.LineCurve3(new T.Vector3(...pts[i-1]),new T.Vector3(...pts[i])))
 const h=above?mark(g,c,pts[0],r):ball(g,c,pts[0],r,true)
 return t=>h.position.copy(a.getPoint(D.clamp(t/100))).clone()
}
// Cylindrical outlines only, no reactor component or construction model.
export function moduleBay(g,d,detail=true){
 const b=group(g,566,13,d*12.5),c=d>0?gold:0x65d9ff
 box(b,ink,0,-8.56,0,46,.86,20)
 for(const j of sides){
  box(b,navy,0,-.98,j*9.53,46,15.7,.88)
  box(b,rim,0,6.95,j*9.54,45.92,.5,.88)
  box(b,c,0,7.24,j*9.54,45,.1,.74,true)
  box(b,navy,j*22.45,-.5,0,1,16.8,19.8)
  box(b,steel,j*22.45,7.9,0,1,.42,19.82)
  for(let k=0;k<5;k++){
   const x=-17.9+8.95*k
   box(b,steel,x,-1,9.84*j,8.52,12.4,.22)
   box(b,edge,x,3.8,j*9.84,8.35,1.1,.23)
   box(b,orange,x,5.43,j*9.84,8.48,.39,.27)
  }
  for(const x of [-20.4,-12,-4,4,12,20.4])box(b,rim,x,0,j*9.14,.78,15,.62)
 }
 disc(b,ink,0,0,0,6.1,34)
 for(let i=-3;i<=3;i++){
  const x=i*4.33
  disc(b,steel,x,0,0,6.5,3.84)
  disc(b,navy,x,0,0,6.82,2.68)
  hoop(b,c,x-1.69,6.66,.245,true)
  for(let j=0;j<14;j++){
   const a=tau*j/14
   box(b,j%4===0?orange:j%3===0?edge:white,x,6.91*Math.cos(a),6.91*Math.sin(a),2.4,.62,2.6).rotation.x=a
  }
 }
 for(const j of sides){
  disc(b,white,j*15.64,0,0,6.58,1.82)
  disc(b,navy,j*16.42,0,0,6.69,.57)
  hoop(b,orange,j*16.7,5.88,.35)
  for(let n=-1;n<=1;n++){
   box(b,steel,j*19.25,0,5.83*n,4.75,13.84,5.33)
   box(b,white,j*19.25,7,5.83*n,4.7,.69,5.15)
   box(b,c,j*19.25,7.36,5.83*n,3.16,.12,.46,true)
  }
  for(const y of [-5.3,4.68]){
   tube(b,orange,[-20,y,j*8.17],[20,y,j*8.17],.38)
   for(const n of [-14,-6,6,14])disc(b,white,n,y,j*8.17,.55,.68)
  }
 }
 if(detail)stencil(b,d>0?'AP–I01':'AP–I02',0,7.8,.2,11,3.05,c)
 pack(b)
}
export function partition(g){
 const a=group(g)
 for(const j of sides){
  box(a,navy,566,13,j*1.72,46,20,.74)
  box(a,white,566,23.3,j*1.72,46,.52,.9)
 }
 for(let x=544;x<=588;x+=2)box(a,steel,x,13,0,.59,20,3.1)
 box(a,orange,566,22.93,0,46,.36,.46)
 pack(a)
}
export function p3(g){
 const a=group(g)
 box(a,navy,570.6,0,8,88.1,3.7,3.6)
 for(let i=0;i<=21;i++){
  const x=528.6+i*4
  box(a,steel,x,1.84,8,3.66,.16,3.48)
  box(a,gold,x,1.94,8,3.6,.035,.32,true)
 }
 pack(a)
}
export function hatch(g,d,clear=false){
 const q=group(g,590.5,35.21,d*12.5)
 q.rotation.z=Math.atan(3/53)
 box(q,dark,0,.08,0,4.45,.45,5.7)
 for(const j of sides){
  box(q,white,2.17*j,.4,0,.15,.36,5.42)
  box(q,orange,0,.4,2.64*j,4.43,.36,.25)
 }
 if(!clear){
  box(q,steel,0,.53,0,3.9,.52,4.83)
  for(let i=-1;i<=1;i++)box(q,i===0?orange:edge,i*1.22,.84,0,1,.12,4.3)
 }else q.children[0].visible=false
 return q
}
export function thermal(g,k=0,extra){
 const a=group(g)
 for(const d of sides){
  const c=k&&d===1?steel:gold
  for(let j=0;j<12;j++){
   const [x,y,z]=D.panel(d,j)
   const h=group(a,x,y,z)
   h.rotation.z=-Math.atan(x<540?5/52:3/53)
   box(h,steel,0,0,0,7.93,.79,15)
   for(const s of sides)box(h,navy,0,.94,s*5.35,6.97,1.53,.65)
   for(const i of sides)box(h,edge,0,-.43,7.23*i,7.9,.18,.39)
   for(let i=-3;i<=3;i++){
    box(h,ink,i*1.04,-.43,0,.95,.14,13.97)
    box(h,c,i*1.04,-.525,0,.078,.04,13.8,true)
   }
   if(j%4===0)box(h,orange,-3.7,-.52,0,.38,.16,15)
   if(extra&&j%2===0&&c!==steel)line(extra,[[x,y-.6,z],[x,y-12,z]],c,.11,true)
  }
  if(extra)volume(extra,[544,-34,d*8.5,96,10,15],violet,.055)
 }
 pack(a)
}
export function passage(g,pts,c){
 for(let i=1;i<pts.length;i++){
  const [x,y,z]=pts[i-1],[X,Y,Z]=pts[i]
  if(y!==Y)continue
  const dx=Math.abs(x-X),dz=Math.abs(z-Z)
  const cx=(x+X)/2,cz=(z+Z)/2
  box(g,steel,cx,y-1.69,cz,dx||3,.26,dz||3)
  box(g,navy,cx,y-1.52,cz,dx||2.62,.14,dz||2.62)
  for(const j of sides){
   const sx=dx?0:j,sz=dx?j:0
   box(g,edge,cx+1.42*sx,y-.79,cz+1.42*sz,dx||.17,1.47,dz||.17)
   box(g,c,cx+1.42*sx,y-.01,cz+1.42*sz,dx||.17,.085,dz||.17,true)
  }
 }
}
export function watch(g,mode=0){
 const a=group(g)
 passage(a,[[499,0,0],[527,0,0]],mint)
 for(const [i,x] of D.shafts.entries()){
  const shut=mode>i
  const c=shut?red:i?blue:mint
  for(const d of sides)for(const s of sides)box(a,white,x+d*1.65,6,s*1.65,.26,15,.26)
  for(const y of [-1.47,1.4,5.8,10.5,13.55]){
   for(const v of sides){
    box(a,c,x+1.63*v,y,0,.33,.25,3.52,true)
    box(a,c,x,y,1.63*v,3.52,.25,.33,true)
   }
  }
  for(let j=0;j<31;j++)box(a,edge,x-1.36,j*.4-.57,0,.11,.1,1.23)
  if(shut)box(a,red,x,10.66,0,3.32,.34,3.3)
 }
 for(const d of sides){
  for(let i=0;i<2;i++)passage(a,D.walk(d,i).slice(1,4),i?blue:mint)
  const z=12.5*d
  box(a,steel,534,10.11,z,7,.22,13)
  box(a,navy,534,10.34,z,6.8,.22,12.45)
  box(a,ink,537.2,12,z,.55,4.3,12.92)
  for(let i=-1;i<=1;i++){
   box(a,blue,536.86,12.83,z+3.7*i,.21,1.22,3.43,true)
   box(a,white,536.35,10.92,z+3.7*i,1.44,1.27,3.15)
   box(a,ink,536.2,11.61,z+3.7*i,1.24,.13,3.01)
  }
  for(const j of sides){
   box(a,edge,534,11.4,z+j*6.31,7,2.4,.33)
   box(a,orange,534,12.7,z+j*6.31,7,.22,.35)
  }
 }
 pack(a)
}
// Reusable preview of a segmented roll-out membrane. Only projected area
// and swept volumes are measured. The folded material stack is unresolved.
export function dais(g){
 const b=group(g,516,0,0)
 for(const [y,r,h,c]of [[30.24,11.94,3.47,steel],[31.83,11.97,1.51,ink],[32.62,11.74,.8,white],[33.1,11.65,.48,orange]])cyl(b,c,0,y,0,r,h)
 for(let j=0;j<12;j++){
  const a=group(b);a.rotation.y=j*pi/6
  box(a,edge,10.65,31.73,0,2.3,2.33,1.45)
  box(a,orange,11.79,31.7,0,.12,1.41,1.01)
 }
 pack(b)
}
function membrane(g,i,k){
 const p=group(g),off=k===1&&D.pair.includes(i),bad=k===2&&i===0
 p.rotation.y=i*pi/6
 const film=group(p)
 const n=20,m=24,du=D.width*pi/180
 const pos=[],uv=[],idx=[],vcol=[]
 for(let a=0;a<=n;a++)for(let b=0;b<=m;b++){
  const f=a/n,t=(b/m-.5)*du
  pos.push(0,0,0);uv.push(f,b/m)
  const base=new T.Color(off?0x54343c:bad?0x925343:(i%2?0x15548e:0x173d7b))
  base.lerp(new T.Color(0x5ac9ec),.13+.22*Math.sin((t+.25)*6+f*2.7)+.11*Math.cos(f*13+i*.84))
  vcol.push(base.r,base.g,base.b)
  const h=a*(m+1)+b
  if(a&&b)idx.push(h-m-2,h-1,h,h-m-2,h,h-m-1)
 }
 const geo=new T.BufferGeometry()
 const at=new T.Float32BufferAttribute(pos,3)
 geo.setAttribute('position',at)
 geo.setAttribute('color',new T.Float32BufferAttribute(vcol,3))
 geo.setIndex(idx)
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const face=new T.Mesh(geo,material);face.frustumCulled=false;film.add(face)
 const parts=[]
 for(let a=0;a<=n;a++)for(let b=0;b<=m;b++){
  const h=a*(m+1)+b
  if(b<m)parts.push(h,h+1)
  if(b%3===0&&a<n)parts.push(h,h+m+1)
 }
 const weave=new T.BufferGeometry();weave.setAttribute('position',at);weave.setIndex(parts)
 const pattern=new T.LineSegments(weave,new T.LineBasicMaterial({color:off?red:0x89d3ff,transparent:true,opacity:.36,depthWrite:false}))
 pattern.position.y=.04;pattern.frustumCulled=false;film.add(pattern)
 const edgeParts=[]
 for(const u of [-1,0,1]){
  const f=group(film);f.rotation.y=u*du/2
  const beam=box(f,u?edge:navy,0,.19,0,1,.26,u?.25:.47)
  const live=box(f,off||bad?red:u?0x66d9ff:gold,0,.348,0,1,.049,u?.074:.106,true)
  const end=box(f,off||bad?red:orange,0,.19,0,1.2,.5,.62,true)
  edgeParts.push([beam,live,end])
 }
 const tip=group(film)
 for(let j=0;j<12;j++){
  const a=(j/12-.5)*du,b=((j+1)/12-.5)*du
  tube(tip,off||bad?red:0xb6efff,[Math.cos(a)*60,.03,Math.sin(a)*60],[Math.cos(b)*60,.03,Math.sin(b)*60],.129,true,6)
 }
 box(p,steel,10.72,0,0,2.02,1.78,4.55)
 box(p,i%3===0?orange:white,10.69,1,0,1.71,.34,4.28)
 box(p,off||bad?red:blue,11.67,.98,0,.19,.36,3.8,true)
 let past
 return r=>{
  if(r===past)return
  past=r;film.visible=r>12.09
  for(let j=0;j<uv.length;j+=2){
   const f=uv[j],t=(uv[j+1]-.5)*du,l=12+(r-12)*f
   at.setXYZ(j/2,l*Math.cos(t),0,l*Math.sin(t))
  }
  at.needsUpdate=true
  tip.scale.set(r/60,1,r/60)
  for(const [a,b,end]of edgeParts){
   for(const beam of [a,b]){beam.position.x=(r+12)/2;beam.scale.x=r-12}
   end.position.x=r
  }
 }
}
export function sail(g,k=0){
 dais(g)
 const b=group(g,516,35,0),head=group(b)
 const petals=Array.from({length:12},(_,i)=>membrane(b,i,k))
 for(const [r,y,h,c]of [[10.12,-.4,1.98,ink],[9.19,1,1.08,white],[7.36,1.43,1.09,navy],[4.7,1.9,.98,steel],[2.65,2.38,.87,ink],[1.46,2.82,.27,blue]])cyl(head,c,0,y,0,r,h,c===blue)
 for(const [r,y,c]of [[8.85,1.59,orange],[6.93,2.04,blue],[3.24,2.51,white]])fillet(head,c,0,y,0,r,.17)
 for(let j=0;j<12;j++){
  const h=group(head);h.rotation.y=j*pi/6
  box(h,steel,6.1,2.21,0,2.7,.48,1.32)
  box(h,gold,6.42,2.5,0,1.5,.16,.52,true)
 }
 pack(head)
 const lift=group(g,516,32,0)
 cyl(lift,steel,0,15,0,2.25,30)
 for(let i=0;i<6;i++){
  const q=group(lift);q.rotation.y=i*pi/3
  cyl(q,ink,3.4,15,0,.44,30,false,10)
  for(let j=0;j<5;j++)tube(q,edge,[3.4,6*j,0],[1.7,6*j+6,2.93],.23)
 }
 for(let j=0;j<5;j++)cyl(lift,j%2?orange:navy,0,6*j+1,0,4.12,1)
 pack(lift)
 return t=>{
  const s=D.deploy(t,k)
  lift.scale.y=(s.y-32)/30;b.position.y=s.y
  petals.forEach(fn=>fn(s.r))
 }
}
