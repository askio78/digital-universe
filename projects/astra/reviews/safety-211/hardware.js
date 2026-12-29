// New meshes live only in this review. Axes are those of the D++ room, +z points aft.
import {T,box,group,ball,tube,pane,pack,nameplate,texture,face,both,pi,ink,slate,steel,edge,navy,alu} from '../command-207/equipment.js'
import {bays,boxCases,gasket,layers} from './spec.js'
import {assembly} from '../panorama-210/assembly.js'
export {T,box,group,ball,tube,pane,pack,nameplate,texture,face,both,pi,ink,slate,steel,edge,navy,alu}
export const cyan=0x57dffc,orange=0xff9a4c,green=0x56ebbc,red=0xff6350,ice=0xc5e0ee,yellow=0xffcf69,dark=0x0c1723,honey=0xda7330
export const V=(...a)=>new T.Vector3(...a)
export function beam(g,a,b,w,h,c,lit=false){
 const A=V(...a),B=V(...b),d=B.clone().sub(A)
 const o=box(g,c,...A.lerp(B,.5).toArray(),w,h,d.length(),lit)
 o.quaternion.setFromUnitVectors(V(0,0,1),d.normalize())
 return o
}
export function pipe(g,r,c,points,lit=false){
 for(let i=1;i<points.length;i++)tube(g,c,points[i-1],points[i],r,lit,10)
 for(const p of points.slice(1,-1))ball(g,c,p,r*1.15,lit)
}
export function studs(g,x,y,z,w,h,n=4,r=.032){
 for(let i=0;i<n;i++)for(const d of both){
  const a=x+w*(i/(n-1)-.5),b=y+d*h*.5
  tube(g,dark,[a,b,z-.004],[a,b,z+.009],r*1.40,false,10)
  tube(g,ice,[a,b,z+.006],[a,b,z+.028],r,false,6)
 }
}
export function luminous(g,c,x,y,z,w,h){
 box(g,ink,x,y,z,w+.08,h+.055,.069)
 box(g,c,x,y,z+.038,w,h,.012,true)
}
export function rim(g,c,x,y,z,w,h,t,d,lit=false){
 for(const s of both){
  box(g,c,x+s*(w+t)/2,y,z,t,h+2*t,d,lit)
  box(g,c,x,y+s*(h+t)/2,z,w,t,d,lit)
 }
}
function clearFrame(g,b){
 const {x,y,w,h}=b
 rim(g,steel,x,y,0,w,h,.112,.227)
 rim(g,ice,x,y,.125,w,h,.036,.02)
 rim(g,cyan,x,y,.139,w,h,.013,.011,true)
 box(g,pane(0x42add2,.127),x,y,.014,w,h,.023)
 for(const d of both)for(const e of both){
  const a=x+d*(w/2-.126),v=y+e*(h/2-.126)
  beam(g,[a-.15*d,v+.15*e,.155],[a+.15*d,v-.15*e,.155],.072,.076,alu)
 }
}
function boxBeam(g,c,y){
 const {z,h,d,t}=c,L=14.92
 for(const s of both){
  box(g,steel,0,y+s*(h-t)/2,z,L,t,d)
  box(g,0x325676,0,y,z+s*(d-t)/2,L,h-2*t,t)
  for(let j=-10;j<=10;j++){
   const x=j*.714
   box(g,slate,x,y,z+s*(d/2+.023),.637,h-.108,.043)
   box(g,0x132638,x,y,z+s*(d/2+.049),.53,h-.193,.016)
   box(g,steel,x,y,z+s*(d/2+.064),.442,.034,.019)
  }
  box(g,edge,0,y+s*(h/2-.031),z+d/2+.031,L,.064,.075)
  for(const u of both)box(g,cyan,0,y+s*(h/2-.03),z+u*(d/2+.074),14.91,.014,.012,true)
 }
}
export function skeleton(key){
 const g=new T.Group(),c=boxCases[+(key==='deep')],flow=group(g),body=group(g),pads=group(g)
 const rail=(a,b,r=.029,col=orange)=>{
  tube(flow,col,a,b,r,true,10)
  const v=V(...b).sub(V(...a))
  const cone=new T.Mesh(new T.ConeGeometry(r*3.1,r*7,10),new T.MeshBasicMaterial({color:col}))
  cone.position.copy(V(...b).addScaledVector(v.clone().normalize(),-r*2));cone.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());flow.add(cone)
 }
 for(const b of bays){
  clearFrame(body,b)
  const n=b.w>5?9:3
  for(let j=0;j<n;j++){
   const x=b.x+((j+.5)/n-.5)*b.w
   for(const s of both){
    const p=b.y+s*(b.h/2+.14)
    const end=s>0?c.top:c.low
    if(key==='deep'){
     box(body,0x577b90,x,(p+end)/2,.047,b.w/n-.022,Math.abs(end-p),.229)
     box(body,0x1c3748,x,(p+end)/2,.171,b.w/n-.097,Math.abs(end-p)*.85,.03)
     for(const a of both)box(body,steel,x+a*(b.w/n/2-.095),(p+end)/2,.188,.028,Math.abs(end-p),.079)
     beam(body,[x-.34,p,.2],[x+.34,end,.2],.059,.078,alu)
    }
    if(j%2===0)rail([x,b.y+s*.29,.26],[x,end-s*.22,.48],.021,cyan)
   }
  }
 }
 for(const y of [c.low,c.top])boxBeam(body,c,y)
 for(const d of both){
  const hi=c.top,lo=c.low
  for(const x of [4.65,7.31]){
   const j=d*x,w=x<5?.27:.30
   box(body,slate,j,(hi+lo)/2,.104,w,hi-lo,.36)
   box(body,edge,j,(hi+lo)/2,.30,w-.04,hi-lo,.051)
   box(body,ink,j,(hi+lo)/2,.334,w-.09,hi-lo-.1,.027)
   box(body,orange,j,(hi+lo)/2,.355,.034,hi-lo-.1,.023,true)
   for(let k=0;k<7;k++)box(body,alu,j,.2+k*.475,.36,w,.026,.03)
   for(const y of [lo,hi]){
    box(body,honey,j,y,.33,.54,.62,.132)
    box(body,steel,j,y,.399,.453,.493,.05)
    studs(body,j,y,.428,.362,.403,3,.033)
    const s=y>2?1:-1
    rail([d*(x<5?.20:5.05),y,.502],[d*(x-.35),y,.502],.035)
    const y0=s>0?y:-2.29
    const a=[j,y0,.43],b=[d*(x+.20),s>0?y+.26:y0,2.78]
    if(s<0){
     box(body,steel,j,(y+y0)/2,.132,.292,y-y0,.31)
     box(body,edge,j,y0,.271,.325,.34,.396)
     rail([j,y,.48],[j,y0,.48],.029)
    }
    beam(body,a,b,.21,.29,steel)
    beam(body,[j+.008,y0+s*.07,.46],[b[0],b[1]+s*.07,b[2]],.067,.18,edge)
    const q=[j,y0,.525]
    rail(q,b,.033)
    const m=group(pads,...b)
    box(m,navy,0,0,.12,.91,.88,.26)
    box(m,0x437e79,0,0,.265,.77,.74,.055)
    rim(m,green,0,0,.303,.602,.55,.022,.022,true)
    studs(m,0,0,.30,.486,.435,3)
   }
  }
  for(const y of [hi+.26,-2.29]){
   box(body,slate,d*5.94,y,2.98,3.99,.27,.166)
   box(body,edge,d*5.94,y+.124,3.01,4.05,.051,.264)
  }
  // Future splice shoes are capped and never credited as supports.
  for(const y of [lo,hi]){
   box(pads,navy,d*7.82,y,.018,.63,.48,.71)
   box(pads,slate,d*7.82,y,.38,.53,.38,.051)
   studs(pads,d*7.82,y,.41,.46,.30,3)
   nameplate(pads,'SPARE',d*7.82,y,.417,.465,.13,yellow)
  }
 }
 for(const d of both)for(const y of [-2.29,c.top]){
  beam(body,[d*4.65,y,.39],[d*7.51,y+(y>1?.26:0),2.78],.132,.169,0x7798aa)
  beam(body,[d*7.31,y,.39],[d*4.85,y+(y>1?.26:0),2.78],.132,.169,0x476981)
 }
 nameplate(body,'OLYMPUS   /   FWD   01',0,c.top,.445,2.63,.28,ice)
 nameplate(body,key==='deep'?'B   /   DEEP':'A   /   SLIM',0,c.low,.445,1.92,.267,orange)
 pack(body);pack(pads);pack(flow)
 return {g,flow,pads,body,c}
}
export function plateBank(){
 const g=new T.Group()
 const set=assembly(g)
 return {g,set:(close=0,kind='normal',affected=1)=>set({travel:[close,close,close],kind,affected})}
}
// Separate longitudinal layers for the fastener and gas path study. Width and height stay 1:1.
export function cartridge(i){
 const b=bays[i],w=b.w,h=b.h
 const g=new T.Group(),outer=group(g),inner=group(g),middle=group(g)
 const margin=w/2+.22
 const fracture=[]
 for(const [j,f,col] of [[0,inner,cyan],[1,outer,green]]){
  const glass=box(f,pane(col,.17),0,0,0,w,h,.034)
  rim(f,steel,0,0,0,w+.016,h+.016,.175,.132)
  rim(f,edge,0,0,.079,w+.098,h+.098,.077,.036)
  rim(f,col,0,0,.101,w+.008,h+.008,.027,.018,true)
  rim(f,col,0,0,.101,w+.16,h+.16,.015,.021,true)
  for(const d of both){
   if(d===1)studs(f,0,0,.101,w+.23,h+.23,i===1?18:7,.021)
   for(let k=0;k<7;k++){
    const u=d*(w/2+.114),v=(k/6-.5)*(h-.21)
    tube(f,ice,[u,v,.051],[u,v,.14],.021,false,6)
   }
   for(const e of both){
    const a=d*(w/2+.025),y=e*(h/2+.028)
    box(f,slate,a,y,.119,.342,.316,.049);studs(f,a,y,.146,.247,.209,2,.026)
   }
   box(f,navy,d*margin,0,.014,.21,.704,.238)
   luminous(f,col,d*margin,0,.142,.11,.481)
  }
  const cr=group(f)
  for(let n=0;n<13;n++){
   const a=2*pi*n/13,xx=s=>Math.cos(a+s*.161)*s,yy=s=>Math.sin(a-s*.191)*s
   const m=.36+.32*Math.sin(1.43*n)**2
   const pts=[0,.06,.17,.28,m].map((s,k)=>[xx(s)+.055*(k%2),yy(s)+.041*Math.sin(k*1.2),.048])
   pipe(cr,.012,red,pts,true)
   if(n%2===0)pipe(cr,.008,orange,[pts[2],[xx(.315)+.07,yy(.315)-.139,.049]],true)
  }
  ball(cr,red,[0,0,.046],.076,true);pack(cr);fracture.push(cr)
  nameplate(f,j?'02   /   OUTER':'01   /   INNER',0,h/2+.37,.092,2.13,.29,col)
  pack(f)
 }
 rim(middle,0xcb864c,0,0,0,w+.061,h+.061,.066,.052)
 rim(middle,yellow,0,0,.032,w+.067,h+.067,.015,.016,true)
 for(const d of both){
  const x=d*(w/2+.49)
  box(middle,navy,x,-.76,0,.36,.72,.31)
  box(middle,steel,x,-.76,.16,.288,.576,.04)
  pipe(middle,.028,orange,[[d*(w/2+.078),.68,0],[x,.68,0],[x,-.5,0]])
  luminous(middle,yellow,x,-.65,.195,.17,.067)
  for(let k=0;k<3;k++)box(middle,dark,x,-.89+.061*k,.187,.183,.022,.021)
 }
 nameplate(middle,'GAP   /   62 mm',0,-h/2-.36,.16,2.32,.32,yellow)
 pack(middle)
 const gas=box(g,pane(yellow,.064),0,0,0,w,h,.061)
 return {g,b,set:(mode,explode)=>{
  const z=.048+explode*1.72
  inner.position.z=z;outer.position.z=-z
  outer.position.y=explode*.31;inner.position.y=-explode*.31
  gas.scale.z=z*2-.034
  fracture[0].visible=mode==='inner'||mode==='both';fracture[1].visible=mode==='outer'||mode==='both'
  gas.visible=explode>.17&&mode!=='both'
  gas.material.color.setHex(mode==='sound'?yellow:mode==='probe'?0x8a9aab:red)
 }}
}
// Clip only the original triangles for display. ray-intersection tests use their uncut coordinates.
export function shell(){
 const g=new T.Group()
 for(const [p,c,a] of [[SKIN.near,0x76a4c9,.066],[SKIN.hits,red,.13]]){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.add(new T.Mesh(geo,pane(c,a)))
  g.add(new T.LineSegments(new T.WireframeGeometry(geo),new T.LineBasicMaterial({color:c,transparent:true,opacity:a*3.0,depthWrite:false})))
 }
 return g
}
