import {T,box,tube,pane,group,pack,ball} from '../../olympus/parts/model/primitives.js'
import {person} from '../../olympus/gaiaPerson.js'
import {buildWay} from '../../olympus/crewWay.js'
import {allowance,path} from './model.js'
const pi=Math.PI, mint=0x48f7cd,blue=0x6bd3ff,amber=0xffba46,red=0xff445d,
 white=0xc5d6e3,steel=0x52728b,slate=0x304a63,ink=0x0d2134
const light=(c,alpha=1)=>new T.MeshBasicMaterial({color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1})
function ring(root,r,w,col){
 const m=new T.Mesh(new T.RingGeometry(r-w,r,64),light(col))
 m.rotation.x=-pi/2;root.add(m);return m
}
function frame(root,x,y,z,w,h,d,color,alpha=.78){
 const m=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,h,d)),new T.LineBasicMaterial({color,transparent:true,opacity:alpha}))
 m.position.set(x,y,z);root.add(m);return m
}
function shell(scene){
 const hull=group(scene)
 const colors={ring:0x62869c,drive:0x879aaa,truss:0x86b1c4,skin:0x6391ac,inside:0x7090aa,bay:0x638094,port:0xa2baca}
 function geometry(bytes){
  const arr=Uint8Array.from(atob(bytes),s=>s.charCodeAt(0))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(arr.buffer),n=>n/40),3))
  return g
 }
 for(const [key,[tri,line]] of Object.entries(MODEL)){
  const geo=geometry(tri);geo.computeVertexNormals()
  const body=new T.Mesh(geo,new T.MeshPhongMaterial({color:colors[key],flatShading:true,side:T.DoubleSide,shininess:15}))
  const edges=new T.LineSegments(geometry(line),new T.LineBasicMaterial({color:0xb5d8f3,transparent:true,opacity:.21,depthWrite:false}))
  hull.add(body,edges)
 }
 const wire=frame(hull,316,0,-9.25,156,9,23,amber,1)
 wire.material.depthTest=false;wire.renderOrder=8
 return hull
}
function gallery(p,data){
 const way=buildWay(true),root=way.root
 p.add(root);root.position.y=1.69
 // Architectural cutaway only. Keep the jambs and dynamic doors intact,
 // clipping the roof and long side cladding above the handrail.
 const mat=new T.Matrix4(),widths=[]
 for(const o of root.children){
  if(!o.isInstancedMesh){if(o.isMesh)o.visible=false;continue}
  let n=0
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,mat)
   const a=mat.elements,x=a[12],y=a[13],z=a[14],w=a[0],h=a[5],d=a[10]
   const jamb=data.gates.some(k=>Math.abs(z-k)<.001)&&Math.abs(w-.67)<.001
   if(jamb) widths.push(2*Math.min(...data.links.map(t=>Math.abs(x-t)))-w)
   const portal=(data.gates.some(k=>Math.abs(z-k)<.001)&&w<1)||(data.seams.includes(x)&&d<.5)
   if(!portal&&y-h/2>-.93)continue
   if(!portal&&y+h/2>-.93){
    const low=y-h/2;a[5]=-.93-low;a[13]=low+a[5]/2
   }
   if(a[5]>.001)o.setMatrixAt(n++,mat)
  }
  o.count=n;o.instanceMatrix.needsUpdate=true
 }
 if(widths.length!==12||widths.some(w=>Math.abs(w-data.clear)>.001))throw Error('G01 门框几何有变，暂停评审')
 return way
}
function axis(p,d){
 const g=group(p)
 for(let x=238;x<528;x+=4){
  box(g,ink,x,-.34,0,3.985,.56,4.6)
  box(g,slate,x,-.05,0,3.965,.1,2.8)
  box(g,0x293e54,x,-.52,0,3.68,.4,4.8)
  for(const s of [-1,1]){
   box(g,steel,x,-.02,s*1.73,3.96,.07,.68)
   box(g,0xe9a948,x,.009,s*1.17,3.95,.012,.05,true)
   if(s<0&&d.links.some(v=>Math.abs(x-v)<4)||s>0&&x>=520)continue
   box(g,ink,x,.24,s*2.17,3.98,.58,.2)
   box(g,steel,x,.56,s*2.17,3.96,.095,.23)
   box(g,blue,x,.614,s*2.17,3.19,.025,.075,true)
   for(const a of [-1.8,1.8])box(g,slate,x+a,.27,s*2.22,.24,.9,.24)
  }
 }
 box(g,slate,524,-.31,6,4,.62,8)
 box(g,ink,524,-.42,8,9,.72,5)
 for(const v of [-1,1]){
  box(g,steel,524+v*1.88,.22,4,.18,.45,4)
  box(g,blue,524+v*1.88,.46,4,.08,.04,4,true)
  box(g,steel,524+v*3,.94,8,1.6,2,3.6)
  box(g,ink,524+v*3,1.99,8,1.2,.11,3.3)
  box(g,mint,524+v*3,2.05,8,.3,.03,2.7,true)
 }
 for(const x of [...d.ax,...d.seams]){
  const z=d.seams.includes(x)?-18.5:0
  if(z)continue
  for(const j of [-1,1]){
   box(g,ink,x,1.08,j*1.76,.56,2.25,.34)
   box(g,steel,x,1.08,j*1.76,.61,2.14,.31)
   box(g,blue,x,2.16,j*1.76,.47,.12,.31,true)
  }
  box(g,steel,x,.024,0,.33,.042,3.18)
 }
 for(const m of d.muster){
  const z=m.postZ
  box(g,white,m.x,.7,z,1.38,1.42,.55)
  box(g,ink,m.x,1.16,z,1.41,.57,.59)
  box(g,mint,m.x,1.34,z,1.19,.11,.61,true)
 }
 for(const m of d.reserve)frame(p,m.x,.9,m.z,m.size[0],1.8,m.size[2],blue,.32)
 for(const [j,x] of d.links.entries()){
  const a=group(g,x,0,0)
  for(const s of [-1,1]){
   box(a,ink,s*1.77,-.36,-9.25,.19,.66,14.55)
   box(a,steel,s*1.77,.776,-9.25,.19,.068,14.55)
   box(a,blue,s*1.77,.816,-9.25,.07,.024,14.38,true)
   for(let i=0;i<7;i++){
    box(a,slate,s*1.82,.08,-3.3-i*2,.21,1.52,.25)
    box(a,white,s*1.82,.85,-3.3-i*2,.22,.055,.24)
   }
  }
  box(a,ink,0,-.38,-9.25,3.6,.6,14.4)
  for(let i=0;i<12;i++)box(a,slate,0,-.016,-2.83-i*1.14,1.79,.048,1.12)
  for(const z of [-2.64,-16.15]){
   box(a,white,0,.04,z,2.25,.015,.12,true)
   for(let k=-4;k<=4;k++)box(a,amber,k*.26,.05,z+.18,.16,.018,.1,true)
  }
 }
 box(g,steel,316,.77,-20.43,156,.084,.1)
 for(const [a,b] of [[238,243.2],[246.8,311.2],[314.8,385.2],[388.8,394]])
  box(g,steel,(a+b)/2,.77,-16.57,b-a,.084,.1)
 box(g,ink,316,-.42,-18.5,156,.62,4)
 for(let i=0;i<39;i++){
  const x=240+i*4
  box(g,slate,x,-.73,-18.5,3.68,.36,4.28)
  if(!d.links.some(a=>Math.abs(a-x)<4))box(g,blue,x,.827,-16.57,3.51,.024,.08,true)
 }
 for(let i=0;i<8;i++)box(g,amber,384.18,.033,-.96+i*.27,.17,.03,.16,true)
 pack(g)
}
function hazard(p,data){
 const danger=group(p),block=group(p),closed=group(p),markers=[]
 for(const x of data.links)for(const z of data.gates){
  const a=group(danger,x,0,z)
  box(a,pane(red,.13),0,1.25,0,data.clear,2.5,.65)
  frame(a,0,1.25,0,data.clear,2.5,.65,red)
  for(const k of [-1,1]){
   box(a,red,k*1.14,1.4,0,.08,2.79,.76,true)
   box(a,red,k*1.14,2.86,0,.47,.14,.81,true)
  }
  for(let i=-4;i<=4;i++)box(a,red,i*.24,.054,0,.1,.02,1.1,true).rotation.y=-.33
  markers.push([x,z])
 }
 for(const x of data.ax){
  box(block,ink,x,1.36,0,.26,2.72,3.18)
  for(const d of [-1,1])box(block,red,x,1.38,0,.31,.13,3.98,true).rotation.x=d*.59
  box(block,red,x,2.82,0,.49,.14,3.58,true)
 }
 function sealed(g,x,z,w,b){
  box(g,pane(red,.19),x,1.42,z,w,2.86,b)
  frame(g,x,1.42,z,w,2.86,b,red)
  const a=group(g,x,.077,z)
  if(w<b)a.rotation.y=pi/2
  for(let i=-Math.max(w,b)/2+1;i<Math.max(w,b)/2-.6;i+=1.38)
   box(a,red,i,0,0,.23,.01,Math.min(w,b)*.89,true).rotation.y=-.45
  pack(a)
 }
 sealed(block,350,0,18,4.08)
 for(const x of data.links)sealed(closed,x,-10.55,3.26,11.9)
 sealed(closed,316,-18.5,156,3.7)
 pack(danger);pack(block)
 return {block,closed,danger,markers}
}
function trolley(p){
 const root=group(p)
 box(root,ink,0,.27,0,1.1,.25,1.64)
 box(root,amber,0,.44,0,1.24,.16,1.64)
 for(const s of [-1,1]){
  for(const j of [-1,1]){
   const m=ball(root,ink,[s*.47,.155,j*.56],.155);m.scale.x=.11
   box(root,steel,s*.536,.75,j*.7,.09,.6,.09)
  }
  box(root,0x9c5d27,0,.79,s*.348,1.06,.59,.65)
  box(root,0xffad45,0,1.104,s*.348,1.06,.058,.65)
  box(root,ink,s*.284,.795,0,.083,.706,1.42)
  box(root,white,s*.376,.266,.827,.25,.046,.015,true)
  box(root,amber,s*.56,1.1,0,.059,.05,1.58,true)
 }
 pack(root);return root
}
function stripe(p,route,color){
 const g=group(p),beams=group(g),progress=[]
 for(const l of route.legs){
  const arm=group(beams,l.x,.108,l.z)
  arm.rotation.y=Math.atan2(l.dx,l.dz)
  const len=l.end-l.start
  box(arm,color,0,0,len/2,.21,.024,len,true)
  box(arm,pane(color,.17),0,-.016,len/2,.66,.015,len)
  for(let i=2;i<len-1;i+=5)for(const s of [-1,1])
   box(arm,color,s*.245,.02,i,.13,.046,.73,true).rotation.y=-s*.76
 }
 pack(beams)
 const dash=group(g)
 for(let i=0;i<=route.length/9;i++)progress.push(box(dash,0xf0ffff,0,.164,0,.23,.048,.84,true))
 return {g,update(t){
  progress.forEach((m,i)=>{
   const {x,z,yaw}=route.pose((i*9+t*3.6)%route.length)
   m.position.set(x,.165,z);m.rotation.y=yaw
  })
 }}
}
export function construct(scene,data){
 const deck=group(scene),hull=shell(scene)
 const way=gallery(deck,data);axis(deck,data)
 const hazardLayer=hazard(deck,data)
 const crew=[person(deck,3,0,true),person(deck,7,1,true)],truck=trolley(deck)
 const tags=[mint,mint,amber].map((c,i)=>{
  const g=group(deck)
  ring(g,i===2?1.12:.73,.083,c)
  const ripple=ring(g,.96,.062,c)
  return {g,ripple}
 })
 const ground=new T.GridHelper(640,160,0x26495f,0x234259)
 ground.position.set(360,-1.58,-8)
 ground.material.transparent=true;ground.material.opacity=.31;deck.add(ground)
 const main=group(scene)
 const lines={}
 for(const id of ['primary','alt','front','refuge']){
  const r=path(data[id]),c=id==='refuge'?amber:mint
  const trace=stripe(deck,r,c),whole=group(main)
  for(const l of r.legs){
   const a=[l.x,1,l.z],b=[...r.at(l.end)];b.splice(1,0,1)
   const m=tube(whole,light(c),a,b,1.86,false,10)
   m.material.depthTest=false;m.renderOrder=10
  }
  lines[id]={trace,whole}
 }
 const cartRoute=stripe(deck,path(data.cart),amber)
 const dims=group(deck)
 box(dims,white,0,0,0,data.clear,.042,.035,true)
 for(const sign of [-1,1])box(dims,white,sign*data.clear/2,0,0,.034,.22,.15,true)
 box(dims,mint,-data.clear/2+.55,.27,0,.9,.14,.12,true)
 const cargo=box(dims,amber,0,.27,0,1,.14,.12,true)
 const lack=box(dims,red,0,.48,0,1,.13,.12,true)
 const shipPoint=ball(main,light(white),[316,0,0],4)
 shipPoint.material.depthTest=false;shipPoint.renderOrder=11
 function dimension(x,width,show){
  dims.visible=show
  dims.position.set(x,3.2,-4.6)
  cargo.position.x=-data.clear/2+1.1+width/2
  cargo.scale.x=width
  const diff=width+1.2-data.clear
  lack.visible=diff>.00001
  lack.position.x=data.clear/2+diff/2;lack.scale.x=Math.max(diff,.001)
 }
 function levels(ship){
  deck.visible=!ship;hull.visible=main.visible=ship
 }
 function apply(sc,s,width,redZone){
  way.sync(s.leaves,s.shutters)
  hazardLayer.block.visible=!sc.direct
  hazardLayer.closed.visible=sc.lost
  hazardLayer.danger.visible=redZone&&!sc.lost
  truck.visible=tags[2].g.visible=sc.bypass
  truck.scale.x=width/allowance.cart
  cartRoute.g.visible=s.released&&s.truck.s<sc.cart.length
  if(cartRoute.g.visible)cartRoute.update(s.t)
  for(const [id,{trace,whole}] of Object.entries(lines)){
   trace.g.visible=whole.visible=id===sc.id
   if(trace.g.visible)trace.update(sc.lost&&s.t>=8?8:s.t)
  }
  ;[s.lead,s.tail,s.truck].forEach((a,i)=>{
   const o=i===2?truck:crew[i].root
   o.position.set(a.x,.051,a.z);o.rotation.y=a.yaw
   if(i<2)crew[i].pose(s.moving?'walk':'stand',a.s*4.7)
   tags[i].g.position.set(a.x,.135,a.z)
   tags[i].ripple.scale.setScalar(1+(s.t*.78%1)*.7)
   tags[i].ripple.material.transparent=true
   tags[i].ripple.material.opacity=1-s.t*.78%1
  })
  shipPoint.position.set(s.lead.x,1,s.lead.z)
 }
 return {apply,levels,dimension}
}
