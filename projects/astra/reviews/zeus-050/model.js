import {C,T,box,ball,tube,line,group,title,pack,volume,pane,css,cam,pin} from '../flow-045/kit.js'
import {person} from '../../olympus/gaiaPerson.js'
import {bridge} from '../../olympus/bridge.js'
import {study as spec,decks,cycle,factor} from './design.js'
export const {mint:m,drain:r,orange:o,clean:b,lab:a,violet:v,steel,edge,white,ink,navy,light}=C
export const zc=0xffa951,ac=0x79caff,green=0x56e8be,dark=0x091521,pale=0xd1dfe7
export const pi=Math.PI
export const label=(str,pt,x,y,c)=>pin(str,pt,x,y,c,true)
export const color=k=>k?ac:zc
export function tech(g,id,x,y,z,yaw=0,pose='stand'){
 const h=person(g,id)
 h.root.position.set(x,y,z);h.root.rotation.y=yaw;h.pose(pose,.9)
 return h
}
export function stencil(g,str,x,y,z,l,d,col=white,yaw=0){
 const u=group(g,x,y,z);u.rotation.y=yaw
 title(u,str,[0,0,0],l,d,'#122439',css(col),[-pi/2,0,0])
}
function floor(g,x,y,z,l,d,col){
 box(g,navy,x,y-.072,z,l,.14,d)
 const a=Math.ceil(l/1.98),b=Math.ceil(d/1.96)
 for(let j=0;j<a;j++)for(let i=0;i<b;i++)
  box(g,steel,x+l*((j+.5)/a-.5),y-.013,z+d*((i+.5)/b-.5),l/a-.024,.026,d/b-.023)
 for(const s of [-1,1])box(g,col,x,y+.006,z+s*(d/2-.08),l,.01,.075,true)
}
// A named sled is animated separately. All other slots are instanced per room.
function rack(g,x,c,i,spare,drawer){
 const u=group(g,x,0,9.5)
 for(const s of [-1,1]){
  box(u,edge,s*.49,1.22,0,.078,2.44,1.2)
  box(u,light,s*.49,1.23,-.585,.06,2.42,.048)
  box(u,navy,0,.1,s*.49,.96,.2,.15)
 }
 box(u,ink,0,2.4,0,1.05,.13,1.2)
 for(const s of [-1,1]){
  box(u,dark,0,2.48,.26*s,.75,.03,.37)
  for(let j=-3;j<=3;j++)box(u,steel,.096*j,2.502,.26*s,.042,.02,.34)
 }
 if(spare){
  for(const y of [.4,1.13,1.89]){
   box(u,navy,0,y,0,.93,.048,1.1)
   box(u,m,0,y,-.572,.84,.045,.015,true)
  }
  box(u,pane(m,.16),0,1.27,-.55,.88,2.08,.015)
  title(u,'RESERVE',[0,1.28,-.587],.87,.22,'#083a40','#96ffdb',[0,pi,0])
  return
 }
 box(u,ink,0,1.24,.11,.95,2.32,.87)
 for(let j=0;j<9;j++){
  const y=.294+.216*j
  const move=i===3&&j===4&&drawer
  const car=move?group(drawer,x,0,9.5):u
  box(car,navy,0,y,-.03,.885,.193,1.05)
  box(car,j%3===2?edge:steel,0,y,-.571,.86,.159,.034)
  box(car,dark,.04,y,-.593,.47,.085,.01)
  box(car,c,-.306,y,-.594,.107,.048,.012,true)
  for(let n=0;n<3;n++)box(car,n?green:light,.233+n*.055,y,-.594,.027,.025,.012,true)
  if(move){
   box(car,0x146051,0,y+.104,0,.79,.015,.94)
   for(let x of [-.215,.215])for(let z of [-.24,0,.24]){
    box(car,ink,x,y+.129,z,.28,.044,.171)
    for(let k=-2;k<=2;k++)box(car,edge,x+k*.043,y+.16,z,.021,.04,.158)
   }
   for(const d of [-1,1]){
    box(car,light,d*.443,y,0,.016,.115,1.15)
    box(drawer.userData.rail,edge,x+d*.459,y,9.5,.015,.091,1.15)
   }
  }
 }
 for(let j=0;j<8;j++)box(u,steel,0,.27+j*.248,.576,.81,.122,.042)
 box(u,c,0,2.24,-.598,.92,.105,.025,true)
 box(u,c,0,2.26,.59,.92,.134,.03,true)
 title(u,(c===zc?'ZE • ':'AT • ')+String(i+1).padStart(2,'0'),[0,2.23,-.623],.79,.16,'#112438',css(c),[0,pi,0])
}
// The emergency cells and passive heat store are separate from the rack row.
function thermal(g,c){
 for(const d of [-1,1]){
  const x=d*5.48
  box(g,ink,x,.137,9.4,1.84,.274,1.9)
  if(d<0){
   for(const n of [-1,1]){
    const z=9.4+n*.4
    tube(g,pale,[x,.245,z],[x,2.02,z],.359)
    for(const y of [.48,1.56,1.88])tube(g,y===1.88?c:steel,[x,y,z],[x,y+.1,z],.37)
    tube(g,steel,[x,2.01,z],[x,2.22,z],.118)
    line(g,[[x,2.2,z],[x,2.67,z],[x+.58,2.67,z],[x+.58,2.67,10.57]],n>0?b:o,.047)
   }
   for(let i=0;i<7;i++)box(g,edge,x-.63+i*.044,1.28,9.4,.027,1.91,1.7)
  }else{
   for(let j=0;j<3;j++){
    const y=.53+j*.594
    box(g,pale,x,y,9.45,1.52,.527,1.35)
    for(const k of [-1,1]){
     box(g,navy,x+k*.589,y,9.45,.098,.553,1.4)
     box(g,edge,x+k*.47,y,8.752,.17,.16,.06)
    }
    box(g,ink,x,y,8.75,.54,.156,.038)
    for(let t=0;t<5;t++)box(g,green,x-.16+t*.08,y,8.72,.04,.078,.02,true)
   }
   line(g,[[x,2,9.4],[x,2.37,9.4],[x,2.37,10.48],[x,1.2,10.48]],c,.06)
  }
 }
 for(const k of [0,1]){
  line(g,[[-5.4,2.67,10.49+k*.14],[5.95,2.67,10.49+k*.14],[5.95,.35,10.49+k*.14]],k?b:o,.05)
  for(let i=-3;i<=3;i++)tube(g,k?b:o,[i*1.1,2.67,10.49+k*.14],[i*1.1,2.08,10.11],.024)
 }
}
function gate(g,x,q,c,moving){
 const p=group(g,x,0,q)
 box(p,ink,0,2.38,0,2.18,.22,.22)
 box(p,c,0,2.374,-.121,1.75,.052,.025,true)
 for(const d of [-1,1]){
  for(const sign of [-1,1])box(p,pale,.953*d,1.13,sign*.103,.29,2.26,.034)
  box(p,steel,.927*d,1.1,-.135,.133,2.2,.092)
  box(p,c,.817*d,1.05,-.14,.032,2.1,.052,true)
  box(p,ink,.92*d,.99,-.156,.192,.28,.07)
  for(let i=0;i<3;i++)box(p,i===1?c:light,d*.92,.925+i*.064,-.2,.108,.027,.024,true)
 }
 const l=group(moving,x,0,q)
 // Three narrow, staggered leaves behind each jamb. One pocket per side.
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const leaf=group(l,side*(j+.5)*.26666,0,(j-1)*.053)
  box(leaf,edge,0,1.13,0,.265,2.26,.032)
  for(const sign of [-1,1]){
   box(leaf,ink,0,1.23,sign*.017,.227,1.84,.006)
   box(leaf,steel,0,.82,sign*.021,.196,.79,.002)
   box(leaf,0x34788d,0,1.69,sign*.021,.194,.355,.002)
   box(leaf,c,0,1.01,sign*.023,.172,.047,.002,true)
  }
 }
 return u=>l.children.forEach((f,i)=>f.position.x=(i<3?-1:1)*((1-u)*((i%3)+.5)*.26666+u*.949))
}
export function deck(g,k,{detail=false,people=true}={}){
 const {x,d,label:name,id}=decks[k],c=color(k)
 const root=group(g,x,spec.floor,0);if(k)root.rotation.y=pi
 const base=group(root),doors=group(root),draw=group(root),top=group(root),hint=group(root)
 const locks=[]
 draw.userData.rail=group(root)
 floor(base,0,0,8,14,6,c)
 for(const e of [-1,1]){
  floor(base,4*e,0,3.7,2.2,2.6,c)
  const h0=gate(base,4*e,2.48,c,doors),h1=gate(base,4*e,4.88,c,doors)
  locks.push((u,t)=>{h0(u);h1(t)})
  for(const s of [-1,1]){
   box(base,navy,4*e+s*1.033,.29,3.71,.118,.58,2.16)
   box(base,pane(c,.135),4*e+s*1.033,1.365,3.71,.083,1.65,2.16)
   box(base,c,4*e+s*1.033,2.202,3.71,.103,.043,2.16,true)
  }
  for(const x of [6.84,2.22]){
   box(base,navy,x*e,1.24,10.83,.238,2.48,.244)
   box(base,c,x*e,2.32,10.83,.265,.138,.27,true)
  }
  for(let t=0;t<6;t++){
   box(base,pale,e*6.96,.485,5.5+t,.075,.97,.94)
   box(base,steel,e*6.96,.879,5.5+t,.089,.13,.7)
  }
  line(base,[[e*6.89,.98,5.11],[e*6.89,.98,10.83],[e*6.89,2.74,10.83]],c,.041)
  for(const s of [-1,1])box(base,edge,5.9*e,.324,5.1+s*.04,1.92,.648,.08)
  // Keep the full 1.6 m central aisle clear of the rack stroke.
  for(let t=0;t<12;t++)box(base,green,-5.5+t,.018,6.5+e*.775,.77,.015,.044,true)
 }
 box(base,navy,0,.29,5.13,5.9,.58,.2)
 box(base,steel,0,.34,10.86,13.95,.68,.23)
 box(base,pane(c,.095),0,1.58,10.91,13.95,1.85,.095)
 box(base,c,0,2.55,10.87,13.94,.084,.1,true)
 for(let n=0;n<8;n++)rack(base,(n-3.5)*1.124,c,n,n===7,detail?draw:null)
 thermal(base,c)
 stencil(base,id+'    /    '+(k?'ATHENA':'ZEUS'),0,.022,6.52,4.25,.696,c,pi)
 for(const i of [-1,1]){
  const q=group(base,5.52*i,.02,6.5)
  for(let j=-2;j<=2;j++)box(q,i<0?m:c,j*.18,0,0,.072,.021,.32,true)
 }
 volume(hint,[0,1.7,8,14,3.6,6],c,.078)
 volume(hint,[0,1.04,6.5,13.2,2.1,1.6],m,.14)
 box(top,pane(c,.17),0,3.35,8,14,.24,6)
 for(let x of [-6.8,-3.2,0,3.2,6.8])box(top,edge,x,3.385,8,.23,.24,6)
 for(const e of [-1,1])box(top,c,0,3.246,8+e*2.82,13.85,.05,.083,true)
 const busy=people?tech(root,k?4:1,-1.98,0,7.68,0,'use'):null
 top.visible=hint.visible=false
 pack(base)
 return {root,locks,draw,top,hint,busy,reset(){
  locks.forEach(l=>l(0,0));draw.position.z=draw.userData.rail.position.z=0
 }}
}
export function axis(g,start=105,end=159){
 const p=group(g,0,-1.7,0),w=end-start,x=(start+end)/2
 floor(p,x,0,0,w,4.66,edge)
 for(const d of [-1,1]){
  box(p,m,x,.023,1.15*d,w,.02,.056,true)
  for(let j=start+1;j<end;j+=2){
   const isGate=decks.some(b=>b.d===d&&Math.abs(Math.abs(b.x-j)-4)<1.6)
   if(isGate)continue
   box(p,navy,j,.245,2.19*d,1.93,.49,.22)
   box(p,edge,j,.47,2.19*d,1.85,.14,.28)
  }
 }
 for(let j=start+2;j<end;j+=4)box(p,white,j,.021,0,1.28,.024,.067,true)
 pack(p)
}
export function command(g){
 const obj=bridge(g).room
 for(const node of [...obj.children]){
  if(node.isMesh&&node.position.y>1.32&&node.scale.x>2.5)node.removeFromParent()
  if(node.isMesh&&node.position.y>1.25&&node.scale.z>14)node.removeFromParent()
  if(node.isMesh&&Math.abs(node.position.z)>8.4&&node.scale.y>1){node.position.y=-1.13;node.scale.y=1.1}
  if(node.isMesh&&node.position.x>101.75&&node.scale.z>16)node.removeFromParent()
 }
 for(const d of [-1,1]){
  const c=d===1?zc:ac
  for(const z of [7.55])box(obj,light,90.3,-1.657,d*z,16.4,.009,.029,true)
  for(let x=80;x<=100;x+=4)box(obj,ac,x,-.584,8.83*d,3.73,.037,.13,true)
  const pos=group(obj,92,.634,5*d)
  box(pos,ink,0,0,0,3,.612,.22)
  for(const z of [-1,1]){
   title(pos,d===1?'ZEUS   /   调度请求':'ATHENA   /   独立直报',[0,.01,z*.121],2.79,.434,'#0e2336',css(c),[0,z<0?pi:0,0])
   box(pos,c,0,-.265,z*.132,2.96,.044,.025,true)
  }
  for(const x of [-1.36,1.36])box(pos,edge,x,-.404,0,.08,.224,.15)
  const h=tech(obj,d>0?0:4,92,-1.7,3.48*d,d<0?pi:0,'use')
  h.root.scale.setScalar(.993)
 }
 return obj
}
export function path(g,pts,c,width=.04){
 line(g,pts,c,width,true)
 const stone=ball(g,white,pts[0],width*2.8,true)
 const curve=new T.CurvePath()
 for(let i=0;i<pts.length-1;i++)curve.add(new T.LineCurve3(new T.Vector3(...pts[i]),new T.Vector3(...pts[i+1])))
 return t=>stone.position.copy(curve.getPointAt(factor(t,0,1)))
}
