import {place04,occupants04} from './frontPose.js'
import {place06,liftView} from './liftView.js'
import {shaftView} from './shaftView.js'
import {ant} from './parts/crew/equipment.js'
import {floor07,endGrip,spec07} from './shaftLimits.js'
import {C,T,group,box,tube,line,ball,pane,pack,cam,title,volume} from './parts/model/primitives.js'
import {tag,floor,textFloor,pad} from './parts/crew/equipment.js'
import {person} from './gaiaPerson.js'
import {roster} from './gaiaSpec.js'
import {worldPoint} from './passagePlot.js'
const liftPlan=k=>({depth:[3.54,3.54*.85,3.02][k],w:k===2?2.7:2.34})
// AS review hardware, now driven by the actual transfer and bed records.
const {mint:m,drain:red,lab:a,clean:b,orange:o,steel,edge,white,light,ink,navy,violet:v,track:pink}=C
const P=Math.PI,cyan=0x40d8cc,blue=0x176778,deep=0x082433
function human(g,id,x,z,heading=0,style=0){
 const h=person(g,id,style);h.root.position.set(x,.012,z);h.root.rotation.y=heading;return h
}
function cross(g,x,y,z,c=m,size=.48){
 box(g,c,x,y,z,size*.35,size,.018,true);box(g,c,x,y,z+.001,size,size*.35,.018,true)
}
function stripe(p,c,x,y,z,w,h=.04){box(p,c,x,y,z,w,h,.019,true)}
function rail(p,x,z,w,c){
 box(p,steel,x,.099,z,w,.198,.09)
 for(const d of [-1,1])box(p,edge,x+d*(w/2-.05),.43,z,.075,.84,.085)
 box(p,pane(c,.15),x,.53,z,w,.62,.05);stripe(p,c,x,.835,z,w,.044)
}
function tablet(g,x,y,z,w=1.38){
 const p=group(g,x,y,z)
 box(p,ink,0,0,0,w,.73,.11);box(p,deep,0,0,.059,w-.07,.65,.02)
 for(let i=-2;i<=2;i++)stripe(p,blue,0,i*.106,.077,w-.16,.007)
 line(p,[[-.41,0],[-.31,0],[-.26,.043],[-.16,0],[-.09,0],[-.034,-.118],[.017,.202],[.066,-.078],[.13,.034],[.23,.014],[.29,.094],[.35,.031],[.41,.031]].map(([x,y])=>[x*w,y,.098]),m,.011,true)
 stripe(p,a,-.26*w,.246,.095,.33*w,.016)
}
function locker(g,x,z,c=white,code='AS'){
 const p=group(g,x,0,z)
 box(p,navy,0,1.09,0,1.03,2.18,.66)
 for(let i=0;i<5;i++){
  const y=.239+i*.408
  box(p,i===4?c:white,0,y,.352,.956,.368,.055)
  box(p,ink,0,y+.04,.391,.32,.07,.038)
  box(p,i<4?cyan:o,-.355,y,.389,.049,.23,.028,true)
 }
 title(p,code,[0,2.032,.401],.78,.183)
}
function panel(g,x,z,w,c){
 box(g,navy,x,1.48,z,w,2.96,.12)
 for(let i=0;i<w-.3;i+=1.62){
  const u=x-w/2+.82+i
  if(u+.71>x+w/2)break
  box(g,0x35566d,u,1.46,z+.074,1.55,2.68,.061)
  box(g,0x7894a8,u,2.4,z+.116,1.55,.48,.022)
  stripe(g,c,u,2.692,z+.15,1.396,.034)
  for(let j=0;j<4;j++)stripe(g,edge,u,.27+j*.058,z+.118,.91,.022)
 }
 box(g,ink,x,.127,z+.146,w,.25,.154)
 stripe(g,c,x,.705,z+.146,w,.039)
}
function trolley(g,other=5){
 const cart=group(g),base=group(cart)
 for(let d of [-1,1]){
  for(let j of [-1,1]){
   const x=.752*d,z=.223*j
   tube(base,edge,[x,.106,z],[x,.238,z],.035)
   tube(base,ink,[x,.106,z-.041],[x,.106,z+.041],.103)
   tube(base,steel,[x,.106,z-.046],[x,.106,z+.046],.052)
   box(base,a,x,.236,z,.162,.035,.115)
  }
  tube(base,edge,[.596*d,.232,-.15],[-.41*d,.66,-.15],.041)
  tube(base,edge,[.596*d,.232,.15],[-.41*d,.66,.15],.041)
  for(const k of [-1,1])box(base,ink,.806*k,.848,.301*d,.04,.235,.042)
  box(base,edge,0,.956,.3*d,1.69,.04,.04)
  box(base,o,0,.917,.306*d,1.54,.028,.021)
  for(const k of [-1,1])box(base,ink,k*.955,.748,.28*d,.09,.16,.085)
 }
 for(const k of [-1,1]){
  const x=k*spec07.handle,y=spec07.height
  tube(base,ink,[x,y,-.28],[x,y,.28],.017)
  for(const d of [-1,1]){
   tube(base,o,[x,y,d*.202],[x,y,d*.278],.018)
   tube(base,steel,[x,.786,d*.274],[x,y,d*.274],.014)
  }
 }
 for(const k of [-1,1]){
  const z=k*spec07.sideBar,y=spec07.height
  tube(base,ink,[-.28,y,z],[.28,y,z],.017)
  for(const d of [-1,1]){
   tube(base,o,[d*.202,y,z],[d*.278,y,z],.018)
   tube(base,steel,[d*.274,.786,z],[d*.274,y,z],.014)
  }
 }
 box(base,steel,0,.238,0,1.67,.093,.482)
 box(base,ink,0,.688,0,2,.12,.65);box(base,white,0,.778,0,1.96,.092,.558)
 box(base,m,0,.686,.320,1.49,.021,.009,true)
 box(base,white,.696,.87,0,.39,.102,.391)
 const patient=group(cart),h=person(patient,other,0,false)

 h.root.position.set(-.91,.965,0)
 // Local Y runs headward, local Z points up. The cover is independent of the lift frame.
 h.root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(1,0,0),new T.Vector3(0,1,0)))
 for(const j of h.joints){j.shoulder.rotation.z=0;j.shoulder.rotation.x=0;j.elbow.rotation.x=0}
 const blanket=ball(patient,0x208d94,[-.197,1.007,0],1);blanket.scale.set(.735,.156,.291)
 for(let d of [-1,1]){
  box(patient,0x233d56,d*.362-.115,1.14,0,.065,.039,.503)
  box(patient,edge,d*.362-.115,1.163,0,.079,.022,.089)
 }
 box(patient,white,.049,1.159,0,.16,.021,.049)
 box(patient,white,.049,1.16,0,.049,.021,.16)
 pack(base)
 return {cart,patient}
}
export {party as medicalParty}
function party(g){
 const root=group(g),{cart,patient}=trolley(root)
 const team=[human(root,3,1.42,0),human(root,6,-1.42,0)]
 function pose(t,side=0,moving=false,away=0){
  cart.rotation.z=cart.position.y=0
  for(const [i,h] of team.entries()){
   const k=i?-1:1,u=Math.sin(side*P/2),ax=Math.cos(side*P/2)
   h.root.position.set(k*(1.42*ax+away),.01,k*(spec07.sideGrip*u+.22*Math.sin(P*side)))
   h.root.rotation.y=k===1?-P/2-side*P/2:P/2-side*P/2
   h.pose(moving?'walk':'stand',t*4*k)
   if((side===0||side===1)&&!away)endGrip(h,side===1)
   else for(const j of h.joints){j.shoulder.rotation.x=-.469;j.elbow.rotation.x=-.63}
  }
 }
 return {root,cart,patient,team,pose}
}
function door(g,x,c,id){
 const p=group(g,x,0,-3.65)
 for(const k of [-1,1]){
  box(p,steel,0,1.451,k*1.31,.25,2.90,.98)
  box(p,c,0,1.197,k*.825,.31,2.39,.045,true)
  for(const y of [.149,2.272])box(p,edge,0,y,k*.91,.37,.208,.163)
 }
 box(p,ink,0,2.646,0,.34,.5,1.678)
 title(p,id,[.188,2.645,0],1.44,.289,'#113548','#c4fff1',[0,P/2,0])
 const leaves=[-1,1].map(k=>{
  const q=group(p);box(q,white,0,1.181,0,.102,2.362,.81)
  box(q,blue,0,1.384,0,.135,.613,.619)
  box(q,c,0,.43,0,.156,.078,.78,true)
  return q
 })
 return u=>leaves.forEach((q,j)=>q.position.z=(j?1:-1)*(.407+u*.826))
}
function clinic(g,mode=0,type='intake'){
 const iso=type==='iso',receiptOnly=type==='sign',whole=!iso&&mode===1&&!receiptOnly
 const fixed=group(g),extras=group(g),fx=group(g)
 floor(fixed,10,0,20,3.6,b)
 floor(fixed,10,-3.65,20,3.7,m)
 floor(fixed,10,3.65,20,3.7,v)
 panel(fixed,10,-5.49,20,m)
 for(const x of [.12,7.05,13.34,19.84])box(fixed,ink,x,1.51,-5.22,.158,3.02,.34)
 for(let j=0;j<2;j++){
  const x=5.6+10.8*j
  tablet(fixed,x,1.625,-5.192,1.64)
  title(fixed,j?'AS–I   /   隔离观察':'AS–01   /   急救接收',[x,2.4,-5.255],2.52,.375,'#0d3742','#a0ffec')
  for(const k of [-1,1]){
   box(fixed,edge,x+k*.742,.053,-3.65,.135,.082,.765)
   box(fixed,cyan,x+k*.742,.102,-3.65,.081,.012,.617,true)
  }
  box(fixed,ink,x+.4,.355,-4.894,.5,.694,.35)
  box(fixed,white,x+.4,.73,-4.894,.54,.06,.4)
  for(const d of [-1,1])tube(fixed,white,[x+.4+.112*d,.771,-4.89],[x+.4+.112*d,.963,-4.89],.066)
 }
 for(const x of [.64,1.7,18.36,19.42])locker(fixed,x,-5.04,white,x<3?'AS    /    01':'AS   /   I')
 cross(fixed,3.23,1.917,-5.266,m,.834)
 for(const x of [8.52,11.85,14.1,17.75]){
  for(let j=0;j<7;j++)box(fixed,ink,x,1.89+j*.068,-5.32,.745,.042,.084)
 }
 for(const x of [0,20])box(fixed,edge,x,1.23,-3.65,.12,2.46,3.64)
 // Front wall cut away to expose the protected path. An opaque lower sill carries the guides.
 for(const [x,w] of [[.865,1.73],[10.57,14.14]]){
  rail(fixed,x,-1.828,w,m)
  box(fx,pane(0xbef6ff,.12),x,1.849,-1.828,w,2.18,.05)
 }
 for(let i=0;i<3;i++){
  const x=1.37+i*1.12
  locker(fixed,x,2.537,white,'KIT   /   0'+(i+1))
 }
 for(const x of [7,14.83]){
  box(fixed,white,x,.957,3.32,2.88,.151,.955)
  box(fixed,steel,x,.47,3.35,2.712,.91,.82);tablet(fixed,x,1.477,3.297)
 }
 for(let x=4;x<20;x+=2)rail(fixed,x+.83,1.87,1.934,v)
 for(let i=0;i<20;i++)for(const k of [-1,1])box(fixed,i%3?edge:b,i+.5,.014,k*1.42,.761,.015,.037,true)
 textFloor(fixed,'R01    /    −40    →    −60',10,.07,5.8,.747)
 textFloor(fixed,'AS   +',2.6,.66,1.65,.455)
 for(const [x,l,c] of [[5.6,4,m],[10.2,4.38,a],[16.4,6.77,v]])for(const k of [-1,1])
  box(fixed,c,x,.012,-3.65+k*.692,l,.009,.036,true)
 const desk=group(fixed,4.077,0,-2.371)
 box(desk,ink,0,.592,0,.46,1.184,.36);box(desk,white,0,1.175,0,.625,.082,.404)
 const pad=box(desk,blue,0,1.283,0,.394,.08,.277);pad.rotation.x=-.37
 const lamp=box(g,m,4.07,1.369,-2.326,.235,.02,.071,true)
 const doors=[door(g,8,a,'A    /    01'),door(g,12.4,v,'B    /    02')]
 for(const x of [8,12.4])box(fixed,ink,x,1.42,-1.874,.246,2.85,.12)
 for(const x of [3,10.23,17])volume(extras,[x,1.67,-3.65,4.08,3.08,3.259],x<5?m:x<12?a:v,.115,true)
 for(const k of [0,1])line(extras,[[.47,3.24+k*.22,-4.9],[19.6,3.24+k*.22,-4.9],[19.6,1.92,-4.9]],k?red:b,.064,true)
 const med=human(g,7,4.74,-2.482,-2.62,0)
 const party1=party(g),extra04=party(g),q=party1.root
 const fault=group(g)
 for(const k of [-1,1])box(fault,red,10.22,1.46,-3.61,3.69,.069,.082,true).rotation.z=k*.452
 lamp.material=lamp.material.clone()
 pack(fixed)
 const view=whole?cam([10,.61,0],[.25,1.65,1],22.46,13.9,[
  tag('接收与急救',[4.9,1,-3.7],-37,-55),tag('互锁缓冲',[10.4,1.51,-3.58],-32,-64,a),
  tag('单床隔离',[16.08,.86,-3.74],47,-74,v),tag('人员旁通',[8,.01,.03],-61,58,b),tag('清洁保障',[14.6,.97,3.4],58,48,v)]):
  iso?cam([11,1.05,-3.38],[.414,1,1],16.79,7.67,[tag('接收端',[6.3,.79,-3.65],-35,61),tag('A · 外门',[8,2.67,-3.53],-52,-50,a),tag('B · 内门',[12.4,2.67,-3.62],28,-56,v),tag('隔离床锁',[16.4,.14,-3.65],32,53,v)]):
  cam([4.88,1.06,-3.414],[.493,.786,1],9.75,5.26,[tag('G08 · 埃莱娜',[4.74,1.37,-2.48],-24,78),tag('床旁监护',[5.6,1.77,-5.16],-19,-59,b),tag('A · 缓冲前门',[8,2.58,-3.73],37,-51,a)])
 const other=human(g,10,5.94,-2.43,-2.46),backup=human(g,3,4.74,-2.482,-2.62)
 const rescue=door(g,18.5,o,'AS–E')
 const seal=g.children.at(-1);seal.rotation.y=P/2;seal.position.set(18.5,0,-1.8)
 return {view,frame(state,t,extra){
  const {q:ticket,w,run,s}=state,r=run?.pose(),demo=!ticket.bed&&state.drill
  const x=r?.plane==='R01'&&r.x<=158.5?161-r.x:demo?5.6:w.occupied?16.4:0
  q.visible=!!x||!ticket.bed
  q.position.set(x||16.4,.01,r&&x&&r.x<=158.5?r.z-100:-3.65)
  party1.pose(t,0,!!run)
  party1.patient.visible=demo||ticket.bed
  party1.team.forEach(k=>k.root.visible=demo||['going','bed','matched','readback','ready','returning'].includes(ticket.phase))
  extra04.root.visible=false
  q.rotation.y=0;party1.cart.visible=true
  if(!demo){
   q.visible=false
   occupants04(state).forEach((a,i)=>{
    if(a.plane!=='R01'||a.x>159)return
    const p=i?extra04:party1
    p.root.visible=true
    place04(p,a,t,!i&&state.run&&!state.run.s.hold,true)
   })
  }
  med.root.visible=demo||s.staff===7&&state.crew.list[7]?.id==='asRx'
  med.pose('use',t);med.head.rotation.y=.29*Math.sin(t)
  other.root.visible=state.crew.list[10]?.id==='asRx';other.pose('use',t)
  backup.root.visible=s.staff===3
  lamp.material.color.setHex(w.alarm?red:m)
  fault.visible=w.alarm;extras.visible=extra;fx.visible=whole
  doors[0](w.A);doors[1](w.B);rescue(w.outer)
 }}
}
// Project one live pose to either the cutaway or the ship. The escort groups
// remain children of the rig, so transform their independent world anchors back.
export function place07(p,q,t,moving,origin=0,deck=false){
 const ground=(x,z)=>deck?floor07(x,z)+q.y:0
 const floorY=ground(q.x,q.z),c=Math.cos(q.angle),s=Math.sin(q.angle)
 p.root.position.set(q.x-origin,floorY,q.z);p.root.rotation.y=-q.angle
 p.pose(t,q.side,moving)
 // Pitch the cart at the two wheel contacts. Keep the escorts upright on
 // their own treads, re-solving the four palm contacts on the landing ramp.
 const axle=.752
 const end=k=>ground(q.x+k*axle*c,q.z+k*axle*s)-floorY
 const a=end(1),b=end(-1),pitch=Math.atan2(a-b,2*axle)
 p.cart.rotation.z=pitch;p.cart.position.y=(a+b)/2
 if(!q.team||q.grip){
  for(const [i,h] of p.team.entries()){
   // Synchronised short strides keep the shoes in the protected footprint.
   for(const j of h.joints){j.leg.rotation.x*=.44;j.knee.rotation.x*=.44}
   if(q.side!==0||!deck)continue
   const k=i?-1:1
   h.root.position.y+=ground(q.x+k*1.42*c,q.z+k*1.42*s)-floorY
   const height=p.cart.position.y+spec07.height*Math.cos(pitch)+k*spec07.handle*Math.sin(pitch)
   const reach=1.42-spec07.handle*Math.cos(pitch)+k*spec07.height*Math.sin(pitch)
   endGrip(h,false,reach,height)
  }
  return
 }
 for(const [i,h] of p.team.entries()){
  const [x,z]=q.team[i],dx=x-q.x,dz=z-q.z
  h.root.position.set(dx*c+dz*s,.01+ground(x,z)-floorY,dz*c-dx*s)
  const walking=moving&&(q.moving==null?(q.landing||q.approaching):q.moving===2*i)
  const dir=q.landing?x-q.x:0
  const heading=walking?(Math.abs(x-321.45)>.1&&dir?(q.reverse?1:-1)*P/2:q.reverse?P:0):Math.atan2(-dx,-dz)
  h.root.rotation.y=heading+q.angle
  h.pose(walking?'walk':'stand',t*5.2)
  for(const j of h.joints){
   j.shoulder.rotation.z=.075*j.s;j.shoulder.rotation.x*=.45;j.elbow.rotation.x*=.6
   j.leg.rotation.x*=.48;j.knee.rotation.x*=.48
  }
 }
}
function cabin(g,k){
 const {depth:D,w}=liftPlan(k),party1=party(g),extras=group(g)
 const c=[b,a,v][k]
 const cab=group(g)
 const z=w/2
 for(const d of [-1,1]){
  box(cab,steel,0,.357,z*d,D,.714,.093);box(cab,edge,0,.72,z*d,D,.084,.116)
  box(cab,pane(b,.11),0,1.605,z*d,D,1.75,.039);stripe(cab,c,0,2.513,z*d,D,.085)
  for(const a of [-1,1]){
   const x=(D/2-.071)*a
   box(cab,navy,x,1.202,z*d,.14,2.418,.171)
   box(cab,light,x,1.2,(z-.033)*d,.045,2.218,.067,true)
  }
  stripe(cab,c,0,.339,(z+.056)*d,D-.081,.047)
  box(cab,ink,d*(D/2-.065),2.52,0,.146,.182,w+.12)
  box(cab,c,d*(D/2-.065),2.408,0,.07,.038,w*.8,true)
 }
 floor(cab,0,0,D,w,c)
 title(cab,['HL   /   324.5','HL–B   /   303.4','C3   /   C4'][k],[.02,.349,z+.073],2.4,.338)
 for(const j of [-1,1]){
  pad(cab,0,j*.74,.248,m)
  box(g,ink,0,-.36,j*(z+.12),D+.41,.174,.17)
  box(g,edge,0,-.24,j*(z+.12),D+.41,.078,.07)
 }
 volume(extras,[0,.92,0,3.60,1.84,.79],red,.157,true)
 volume(extras,[0,.95,0,2.16,1.9,2.2],m,.104,true)
 floor(g,-D/2-1.83,0,3.64,w,edge)
 const lever=group(g)
 for(const j of [-1,1])box(lever,red,-D/2+.004,.041,j*.152,.052,.052,1.21,true)
 const tags=[tag('换位握把',[0,1.04,-.72],-58,-88,m),tag('侧位净宽 '+w.toFixed(2)+' m',[.65,.39,z],45,69,b),tag('门槛',[-D/2,.1,-.61],-42,-60,a)]
 return {view:cam([-.74,.99,0],[.62,.985,1],7.12,4.86,tags),frame(state,t,extra){
  const active=state.run?.step().index===k
  const u=active?state.run.pose().side:1
  party1.pose(t,u,active&&u<1);extras.visible=extra;lever.visible=u<1
 }}
}
function staff(g){
 const ids=[3,7,10,9],actors=[]
 floor(g,0,0,7.45,3.51,b);panel(g,0,-1.75,7.41,b)
 const lights=[]
 for(const [i,id] of ids.entries()){
  const x=(i-1.5)*1.63
  pad(g,x,0,.56,i===2?o:m)
  actors.push(human(g,id,x,0))
  title(g,roster[id].id+'  '+roster[id].name.split('·')[0],[x,.18,.79],1.37,.29,'#123333','#d4fbff',[-.451,0,0])
  title(g,['甲班 · 救援','乙班 · 带教','丙班 · 备岗','丙班 · 舰桥'][i],[x,2.32,-1.55],1.43,.345,'#0b2332','#a8fbe9')
  const l=box(g,m,x,1.91,-1.55,1.21,.05,.03,true);l.material=l.material.clone();lights.push(l)
 }
 return {view:cam([0,1.2,0],[.11,.45,1],8.4,4.62,[]),frame(state,t){
  actors.forEach((h,i)=>{
   h.head.rotation.y=.26*Math.sin(t+i);h.pose(i===1?'use':'stand',t)
   const available=state.crew.list[ids[i]]&&(i!==2||state.board.s.cert)
   lights[i].material.color.setHex(!available?red:state.board.s.debt[ids[i]]?o:m)
  })
 }}
}
export function model(scene,id){
 if(id==='transfer')return liftView(scene,party)
 if(id==='lock')return shaftView(scene,party,place07)
 const root=group(scene)
 const item=id==='duty'?staff(root):id.startsWith('lift')?cabin(root,+id.at(-1)):
  clinic(root,id==='ward'?1:0,id==='iso'?'iso':'intake')
 return {...item,root}
}
// Local deck projection of the same convoy. The regular crew renderer
// relinquishes these three records while travelling or restrained at bed.
export function clinicalPeople(scene,state,fit){
 let p,second,helper,clean04
 return (inside,here,t)=>{
  const queue=state.traffic.s,fs=state.front04.s
  if(clean04)clean04.root.visible=clean04.spot.visible=false
  if(inside&&here.plane==='R01'&&Math.abs(here.x-158.4)<21&&state.front04.helper()&&!state.front04.helper().job){
   if(!clean04){
    clean04=ant(scene,'B01',158.4,101.27,0,-1.70)
    clean04.root.traverse(o=>o.layers.set(1));clean04.spot.layers.set(1)
   }
   clean04.root.visible=clean04.spot.visible=true
   clean04.set(t,fs.move);clean04.retreat(101.27+(fs.offset||0));clean04.spot.position.y=-1.68
  }
  if(helper)helper.root.visible=helper.spot.visible=false
  if(inside&&here.plane==='axis'&&queue.unit&&Math.abs(here.x-321.45)<22){
   if(!helper){
    helper=ant(scene,'B01',0,0,-P/2)
    helper.root.traverse(o=>o.layers.set(1));helper.spot.layers.set(1)
   }
   helper.root.visible=helper.spot.visible=true
   helper.set(t,!queue.frozen&&(queue.returning||queue.ant<2.85))
   helper.root.rotation.y=queue.returning?-P/2:P/2
   helper.root.position.set(321.45+queue.ant,-1.70,.80)
   helper.spot.position.set(321.45+queue.ant,-1.69,.80)
  }
  if(p)p.root.visible=false
  if(second)second.root.visible=false
  if(!inside||!state.run&&!state.w.occupied)return
  const front=occupants04(state)
  if(front.length){
   front.forEach((pos,i)=>{
    if(pos.plane!==here.plane||Math.hypot(pos.x-here.x,pos.z-here.z)>23)return
    let a=i?second:p
    if(!a){
     a=party(scene);a.root.traverse(o=>o.layers.set(1))
     if(i)second=a
     else p=a
    }
    a.root.visible=true
    place04(a,pos,t,!i&&state.run&&!state.run.s.hold)
   })
   return
  }
  const q=state.run?.pose(),pos=q
  if(!pos)return
  if(pos.plane!==here.plane||Math.hypot(pos.x-here.x,pos.z-here.z)>23)return
  if(!p){p=party(scene);p.root.traverse(o=>o.layers.set(1))}
  p.cart.visible=true
  if(q?.spec06){
   p.root.visible=true
   place06(p,q,state.clock(),!(state.run.s.stopped||state.run.s.hold),0,-1.7)
   return
  }
  if(q&&state.run.folded&&pos.plane==='axis'&&pos.x>=314&&pos.x<=337&&pos.z>=-10.55&&pos.z<=2){
   p.root.visible=true
   for(const h of p.team)h.root.visible=true
   place07(p,q,state.clock(),!(state.run.s.stopped||state.run.s.hold),0,true)
   return
  }
  const [x,,z]=pos.plane==='R01'?[pos.x,0,pos.z]:worldPoint(pos,fit())
  p.root.position.set(x,pos.y-1.67,z);p.root.rotation.y=-pos.angle;p.root.visible=true
  p.pose(t,pos.side,!!q&&!state.run.s.stopped)
  p.team.forEach(h=>{
   h.root.visible=!!q||['bed','matched','readback'].includes(state.q.phase)
  })
 }
}
