import {C,T,group,box,tube,line,ball,pane,pack,cam,title,volume,mark,disc,hoop} from '../flow-045/kit.js'
import {tag,floor,textFloor,pad,ant} from '../crew-048/equipment.js'
import {fitted} from '../expansion-046/section.js'
import {person} from '../../olympus/gaiaPerson.js'
import {points} from '../../olympus/crossLine.js'
import {pilot} from '../../olympus/pilotSpec.js'
import {at,track} from '../gaia-048/rescue.js'
import {emergency} from '../gaia-048/rescue.js'
import {roster,liftPlan,watches,ward,f,ease,alarm,receipt,throat,sled,lerp} from './design.js'
import study from './survey.json' with {type:'json'}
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
 box(base,steel,0,.238,0,1.67,.093,.482)
 box(base,ink,0,.688,0,2,.12,.65);box(base,white,0,.778,0,1.96,.092,.558)
 box(base,m,0,.686,.326,1.49,.021,.009,true)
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
function party(g){
 const root=group(g),{cart,patient}=trolley(root)
 const team=[human(root,3,1.42,0),human(root,6,-1.42,0)]
 function pose(t,side=0,moving=false,away=0){
  for(const [i,h] of team.entries()){
   const k=i?-1:1,u=Math.sin(side*P/2),ax=Math.cos(side*P/2)
   h.root.position.set(k*(1.42*ax+away),.01,k*(.74*u+.22*Math.sin(P*side)))
   h.root.rotation.y=k===1?-P/2-side*P/2:P/2-side*P/2
   h.pose(moving?'walk':'stand',t*4*k)
   for(const j of h.joints){j.shoulder.rotation.x=-.469;j.elbow.rotation.x=-.63}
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
 for(const [x,w] of [[.865,1.73],[11.72,16.56]]){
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
 const party1=party(g),q=party1.root
 const fault=group(g)
 for(const k of [-1,1])box(fault,red,10.22,1.46,-3.61,3.69,.069,.082,true).rotation.z=k*.452
 lamp.material=lamp.material.clone()
 pack(fixed)
 const view=whole?cam([10,.61,0],[.25,1.65,1],22.46,13.9,[
  tag('接收与急救',[4.9,1,-3.7],-37,-55),tag('互锁缓冲',[10.4,1.51,-3.58],-32,-64,a),
  tag('单床隔离',[16.08,.86,-3.74],47,-74,v),tag('人员旁通',[8,.01,.03],-61,58,b),tag('清洁保障',[14.6,.97,3.4],58,48,v)]):
  iso?cam([11,1.05,-3.38],[.414,1,1],16.79,7.67,[tag('接收端',[6.3,.79,-3.65],-35,61),tag('A · 外门',[8,2.67,-3.53],-52,-50,a),tag('B · 内门',[12.4,2.67,-3.62],28,-56,v),tag('隔离床锁',[16.4,.14,-3.65],32,53,v)]):
  cam([4.88,1.06,-3.414],[.493,.786,1],9.75,5.26,[tag('G08 · 埃莱娜',[4.74,1.37,-2.48],-24,78),tag('床旁监护',[5.6,1.77,-5.16],-19,-59,b),tag('A · 缓冲前门',[8,2.58,-3.73],37,-51,a)])
 return {view,frame(s){
  const t=s.time,j=iso?alarm(mode,t):null,r=receipt(mode,t)
  const x=iso?j.x:whole?5.6:receiptOnly?5.6:2.62+2.98*f(t,1,7)
  q.position.set(x,.01,-3.65);party1.pose(t,0,iso?x>5.6&&x<16.4:!receiptOnly&&!whole&&t<7)
  med.pose('use',t);med.head.rotation.y=.29*Math.sin(t)
  fault.visible=iso&&mode>0
  lamp.material.color.setHex((receiptOnly&&mode>0||iso&&mode>0)?red:m)
  extras.visible=s.extra;fx.visible=whole
  doors.forEach((d,i)=>d(iso?(i?j.inner:j.outer):0))
  if(receiptOnly){q.visible=r.stage>0&&r.stage<7;party1.team.forEach(k=>k.root.visible=r.stage<4||r.stage===6)}
  if(!iso&&!receiptOnly&&mode===2){q.visible=false;med.root.visible=false;extras.visible=true}
 }}
}
function corner(g,k){
 const carrier=party(g),aux=group(g)
 floor(g,0,-3.69,2.7,4.5,b);floor(g,0,0,2.88,2.88,a)
 floor(g,4.04,0,5.2,1.4,k?red:m)
 for(const j of [-1,1]){
  rail(g,4.1,.69*j,5.23,k?red:m)
  for(const z of [-3.48,-.62])for(const x of [-1.42,1.42]){
   box(g,ink,x,1.28,z,.085,2.56,.19)
   box(g,b,x,1.339,z,.096,2.305,.073,true)
  }
  for(const x of [2,4.86]){
   box(g,steel,x,1.243,.81*j,.243,2.48,.26)
   box(g,k?red:m,x,1.173,.707*j,.27,2.292,.052,true)
   box(g,white,x,2.433,0,.3,.177,1.86)
  }
 }
 const rot=group(g);rot.rotation.z=P/2;hoop(rot,a,.04,1.132,.025,true)
 const guard=box(aux,pane(k?red:m,.24),4,.03,0,5.34,.05,k?1.4:.81)
 for(const x of [1.48,6.33])box(g,red,x,.047,0,.067,.01,1.35)
 textFloor(g,'321.45',-.18,-2.79,1.82,.449)
 title(g,'1.36  m',[1.998,2.461,.002],1.27,.26,'#142634','#aaffe5',[0,-P/2,0])
 const error=group(g)
 for(const s of [-1,1])box(error,red,1.48,1,0,.081,.087,1.496,true).rotation.x=s*.69
 error.visible=!!k
 const tags=[tag('回转扫掠 Ø 2.263 m',[.04,.09,.99],-35,56,a),tag('双闸间距 2.86 m',[3.44,.01,0],46,66,b),tag(k?'禁止进入':'窄段 1.36 m',[4.86,2.5,0],34,-46,k?red:m)]
 return {view:cam([1.73,.5,-.91],[.38,1.6,1],10.92,6.69,tags),frame:s=>{
  const q=throat(s.time,k)
  carrier.root.position.set(q.x,.025,q.z);carrier.root.rotation.y=-q.a
  carrier.pose(s.time,q.side,!k||s.time<9);aux.visible=s.extra
 }}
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
 return {view:cam([-.74,.99,0],[.62,.985,1],7.12,4.86,tags),frame:s=>{
  const u=f(s.time,.7,6.5)
  party1.root.position.x=-3.116*(1-u)
  party1.pose(s.time,f(s.time,5.75,8.5),s.time<8.4)
  extras.visible=s.extra;lever.visible=s.time<8.5
 }}
}
function shift(g,k){
 const actors=[],r=watches[k]
 floor(g,0,0,7.43,3.497,b);panel(g,0,-1.747,7.4,b)
 const desc=[['护送 A','伤员','护送 B','接收'],['延时交班','接班候选','动力留岗','舰桥留岗'],['机电','舰桥','物流','生态']][k]
 const tags=[]
 for(let i=0;i<4;i++){
  const x=(i-1.5)*1.637,id=r.ids[i]
  const c=k===2?red:k===1&&i<2?a:i===1?o:m
  pad(g,x,0,.562,c)
  const h=human(g,id,x,0,0,k===0&&i===1?1:0);actors.push(h)
  title(g,roster[id].id+'  '+roster[id].name.split('·')[0],[x,.18,.787],1.345,.29,'#132333','#c7f9ff',[-.451,0,0])
  title(g,desc[i],[x,2.321,-1.552],1.26,.359,'#0b2332',k===2?'#ff9556':'#8bffe1')
  tags.push(tag(desc[i],[x,1.2,.15],i%2?31:-32,i%2?-72:-51,c))
 }
 const board=group(g)
 for(let i=0;i<12;i++){
  const r=roster[i],x=(i%4-1.5)*1.758,z=1.154+Math.floor(i/4)*.299
  title(board,r.id+' '+r.name.split('·')[0],[x,.063,z],1.676,.27,'#112339','#ebfdff',[-1.18,0,0])
 }
 return {view:cam([0,1.225,0],[.06,.54,1],8.39,4.438,tags),frame:s=>{
  board.visible=s.extra
  actors.forEach((h,i)=>{h.head.rotation.y=Math.sin(s.time*.42+i)*.32;h.pose(i===0&&k===1?'use':'stand',s.time)})
 }}
}
function route(g,k,overview){
 const whole=overview&&k===0
 const r=study.cases[overview?[1,3,5][k]:k]
 const body=group(g),util=group(g),overlay=group(g)
 fitted(body,null,['body','ring','rail','plate','lab','port','hades'],whole?.83:.209)
 track(util,points,pink,whole?1.62:1.11);track(util,pilot,b,whole?1.21:.674)
 const c=k===3||k===4||overview&&k===1?a:m
 const points49=r.pts,dest=points49.at(-1)
 track(overlay,points49,c,whole?1.98:1.206)
 for(const p of [points49[0],dest])mark(g,c,p,whole?5.5:2.74)
 const arc=[]
 for(let i=40;i<=60;i++)arc.push([201,-100*Math.sin(i/100),100*Math.cos(i/100)])
 track(g,arc,v,whole?4.66:3)
 const dot=ball(g,white,dest,whole?4.83:2.68,true)
 const tags=whole?[tag('R01 · 医务段',arc[10],-37,66,v),tag('双舷机库',[318,41,-54],-21,-72,b),tag('R02 · 生态',[431,0,99],48,52,m),tag('母港 C',[339,-60,0],18,67,a)]:
  [tag(k===3||k===4||overview&&k===1?'两道短井':overview?'隔离解除':k===0?'主梯 324.5':'备用梯 303.4',points49[overview&&k===2?0:Math.min(3,points49.length-1)],52,-55,c),tag(overview&&k===2?'A01–07':'AS · 医务段',dest,53,62,v),tag('R01 轴端',[201,0,4.5],-59,-61,b)]
 const view=whole?cam([332,0,0],[.31,.696,1],756,361,tags):
  overview&&k===2?cam([201,-18,93],[1,.234,.36],88,74,tags.slice(0,2)):
   cam([270,-6,24],[.327,1.06,1],286,201,tags)
 return {view,frame:s=>{dot.position.set(...at(points49,s.time/100).q);util.visible=s.extra}}
}
export function make(world,id){
 const root=group(world),cache=[]
 let active
 return {root,set(s){
  const k=s.mode
  if(!cache[k]){
   const g=group(root)
   const q=({intake:()=>clinic(g,k),path:()=>route(g,k,false),lift:()=>cabin(g,k),
    joint:()=>k===2?emergency(g,0,false,true):corner(g,k),iso:()=>clinic(g,k,'iso'),
    sign:()=>clinic(g,k,'sign'),crew:()=>shift(g,k),map:()=>route(g,k,true)})[id]()
   cache[k]={g,...q}
  }
  active=cache[k];cache.forEach(q=>q.g.visible=q===active)
  return active.view
 },frame:s=>active.frame(s)}
}
