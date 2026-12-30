// Active components adopted from reviews/gaia-048/rescue.js (e34c121).
import {C,group,box,tube,ball,title,cam,pin,pack,pane,volume} from '../model/primitives.js'
import {maintenance,surveyPose} from '../../maintenance.js'
import {buildForge} from '../../forgeRig.js'
import {pose} from '../../forgeMotion.js'
import {points} from '../../crossLine.js'
import {pilot} from '../../pilotSpec.js'
import {S,N,X,Y,boxes,aft,heads,distance,length,pathFor} from './habitat.js'
import {person} from './workers.js'
const {steel,ink,lab:gold,drain:red,white,mint:green,track:rose,clean:blue,edge,violet}=C
const P=Math.PI, F=-1.65, tag=(text,p,x,y,c=gold)=>pin(text,p,x,y,c,true)
export function track(g,pts,c,r=.078){
 for(let i=0;i<pts.length;i++){
  const q=pts[i]
  if(i&&distance(pts[i-1],q)>.0001)tube(g,c,pts[i-1],q,r,true,9)
  ball(g,c,q,r*1.18,true)
 }
}
export function at(pts,t){
 let d=Math.max(0,Math.min(1,t))*length(pts)
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],l=distance(a,b)
  if(l>0&&(d<=l||i===pts.length-1))return {q:a.map((v,j)=>v+(b[j]-v)*Math.min(1,d/l)),a:Math.atan2(b[0]-a[0],b[2]-a[2])}
  d-=l
 }
 return {q:pts.at(-1),a:0}
}
function hatch(g,x,z,rot=false,c=gold,w=1.62){
 const p=group(g,x,F,z);if(rot)p.rotation.y=P/2
 for(const s of [-1,1]){
  box(p,steel,s*(w/2+.11),1.17,0,.2,2.36,.33)
  box(p,c,s*(w/2+.012),1.16,0,.045,2.31,.38,true)
  for(let i=0;i<5;i++)box(p,ink,s*(w/2+.11),.27+i*.41,.17,.108,.085,.04)
 }
 box(p,ink,0,2.43,0,w+.48,.23,.38)
 box(p,c,0,2.45,0,w-.22,.052,.43,true)
 box(p,c,0,.011,0,w,.02,.1)
}
function block(g,x,z,c=red){
 box(g,pane(c,.28),x,-.38,z,2.67,2.56,.14)
 for(const s of [-1,1])tube(g,c,[x-1,-.42+s,z-.12],[x+1,-.42-s,z-.12],.094,true)
}
function tunnel(g,b,c,vertical=false){
 const [x,y,z,w,h,d]=b,p=group(g,x,y,z)
 box(p,pane(c,.082),0,0,0,w,h,d)
 const l=w>d,L=Math.max(w,d),D=Math.min(w,d)
 if(l)p.rotation.y=P/2
 box(p,0x254557,0,-h/2+.054,0,D,.108,L)
 for(let s of [-1,1]){
  box(p,c,s*(D/2-.145),-h/2+.114,0,.07,.026,L,true)
  for(const dy of [h/2,-h/2+.45])box(p,c,s*(D/2-.04),dy,0,.096,.083,L)
 }
 for(let j=0;j<=Math.ceil(L/2.68);j++){
  const v=(j/Math.ceil(L/2.68)-.5)*(L-.09)
  for(const s of [-1,1])box(p,edge,s*(D/2-.04),0,v,.085,h,.09)
  box(p,steel,0,h/2,v,D,.09,.09)
 }
 if(vertical){
  for(let a of [-1,1])for(let s of [-1,1])box(p,gold,s*1.49,0,1.49*a,.14,h,.14)
  for(const s of [-1,1])box(p,green,s*1.12,.77,0,.053,1.66,.065,true)
  box(p,gold,0,-.32,0,D-.18,.12,D-.18)
 }
}
function shop(g,kind){
 const p=group(g),cut=kind===0||kind===3
 const fixed=group(p)
 const wall=(c,x,y,z,w,h,d)=>{
  if(x<330||y>=1.37)return
  if(cut&&x<337.3&&x>336&&h>3&&d>6){
   for(const a of [-1,1])box(fixed,c,x,y,-24+a*2.25,w,h,2.5)
   box(fixed,c,x,1.31,-24,w,.98,2.01);return
  }
  if(cut&&x<341.3&&x>340.5&&z< -28&&d>4){
   if(h>1)for(const a of [-1,1])box(fixed,c,x,y,z+a*1.96,w,h,1.91)
   else if(y<-.5)for(const a of [-1,1])box(fixed,c,x,y,z+a*1.96,w,h,1.77)
   else box(fixed,c,x,y,z,w,h,d)
   return
  }
  if(kind===1&&z>=-20.75&&z< -20&&w>2.5&&x+w/2>355){
   if(x>353)return
   let a=x-w/2,b=353.94
   box(fixed,c,(a+b)/2,y,z,b-a,h,d);return
  }
  box(fixed,c,x,y,z,w,h,d)
 }
 const sync=maintenance(p,wall,(s,x,y,z,w,a=0)=>{
  if(x<337.3||s.includes('预留')||x<330)return
  title(fixed,s,[x,y,z],w,w*.116,'#112737','#f4f7ff',[0,a,0])
 },pane(blue,.12),true)
 sync([0,1,0],surveyPose(0))
 const rig=buildForge(p);rig.update(pose(0),null)
 block(p,339.5,-20.49)
 if(cut){hatch(p,337,-23.95,true);hatch(p,341,-30.5,true);hatch(p,347,-27.5,false,violet,2.6)}
 if(kind===1){tunnel(p,aft,gold);hatch(p,354.9,-20.06);hatch(p,354.9,-22.53)}
 const floor=group(p)
 box(floor,0x293e55,345,-1.81,-18.5,35,.28,4)
 for(let j=328;j<=362;j++){
  box(floor,steel,j,-1.657,-18.5,.964,.038,3.55)
  for(const s of [-1,1])box(floor,blue,j,-1.616,-18.5+s*1.68,.962,.025,.058,true)
 }
 box(floor,pane(blue,.085),345,-.36,-16.6,35,2.64,.1)
 for(let j=329;j<363;j+=3)box(floor,edge,j,-.32,-16.65,.083,2.7,.115)
 if(cut)box(floor,pane(red,.13),345,-1.54,-18.5,35,.067,3.85)
 title(floor,'G01   /   387 m    →',[354,-1.47,-18.39],5,.86,'#132739','#b4daee',[-P/2,0,0])
 pack(fixed);pack(floor)
}
function pipes(g){
 track(g,points.slice(0,3),rose,.235)
 track(g,pilot.slice(0,5),blue,.16)
 box(g,C.orange,342.66,-1.34,-25.06,3.98,.65,.79)
}
function cart(g){
 const p=group(g)
 for(const s of [-1,1]){
  box(p,gold,s*.305,.65,0,.04,.05,2)
  for(const j of [-1,1]){
   box(p,steel,s*.26,.34,.74*j,.046,.62,.066)
   tube(p,ink,[s*.23,.089,.74*j],[s*.31,.089,.74*j],.092)
  }
 }
 box(p,white,0,.67,0,.58,.09,1.85)
 box(p,C.navy,0,.854,-.15,.46,.31,1.34)
 ball(p,white,[0,.86,.67],.184)
 for(let j of [-.4,.23])box(p,trim,0,1.017,j,.472,.04,.067)
 return p
}
const trim=C.orange
export function emergency(g,mode,zoom,failed=false){
 const cut=mode===0||mode===3
 const local=group(g),outer=group(g),utilities=group(g),frames=group(g)
 shop(local,mode);pipes(utilities)
 if(cut){
  for(const [id,b] of Object.entries(boxes))tunnel(outer,b,id==='near'||id==='far'?gold:green,id==='near'||id==='far')
  for(const [x,z] of [[334,-23.95],[338,-30.50]])hatch(outer,x,z,true)
  for(const z of [-2.32,-5.18])hatch(outer,N,z,false,gold,1.36)
  for(const [x,z,w,c] of [[324.5,-4.4,3.95,blue],[318,-4.4,4.8,violet]]){
   volume(frames,[x,0,z,w,6,4.3],c,.134,true)
  }
  volume(frames,[331,0,-3.8,2.6,2.9,2.4],violet,.18,true)
  const deck=group(outer)
  box(deck,steel,329,-1.78,0,23,.24,4.56)
  for(let s of [-1,1])box(deck,blue,329,-1.636,s*1.42,23,.046,.08,true)
  box(deck,green,334,-1.61,.53,2.9,.06,2.42)
  title(deck,'DC–01',[334,-1.56,.53],2.8,.83,'#163c44','#abffee',[-P/2,0,0])
  pack(outer)
 }
 const lead=mode===3?'M02':'O2'
 const path=cut?pathFor(lead):mode===1?[[347,0,-31],[347,0,-23.95],[354.9,0,-23.95],[354.9,0,-18.5],[360,0,-18.5]]:[[347,0,-31],[347,0,-23.95],[339.5,0,-23.95],[339.5,0,-21.2]]
 const floor=q=>q.map(([x,y,z])=>[x,y-1.34,z])
 track(g,floor(path),mode===2||failed?red:green,.115)
 if(cut)track(g,floor(heads[lead==='O2'?'M02':'O2'].concat([basePoint()])),gold,.1)
 const actor=cart(g),medic=person(g,3,1,false),standby=person(g,1,1,false)
 standby.root.position.set(350,F,-22.95);standby.root.rotation.y=P
 const short=cam([345.3,-.4,-25.5],[.11,2.42,-1],30,21,[
  tag('堵塞 · 339.5 m',[339.5,0,-20.5],49,-60,red),
  tag('O2 · 监护位',[347,-1,-31],39,54,blue),
  tag(mode===1?'B · 后门双闸':cut?'M02 · 独立前闸':'后壁实墙',mode===1||!cut?[354.9,0,-20.5]:[337,0,-23.95],-40,-79,cut?green:gold),
  ...(cut?[tag('O2 · 换窗框',[341,0,-30.5],58,57,green)]:[])])
 const long=cam([338,1,-16.4],[.64,1.95,-1],47,41,[
  tag('DC–01 · 清点',[334,0,.53],39,-46,green),tag(failed?'桥损 · 禁入':'跨过 G01',[X,Y,-18.5],75,-51,failed?red:gold),
  tag('原门堵塞',[339.5,.2,-20.5],-60,-61,red),tag('M02 前闸',[337,0,-23.95],60,58),
  tag('O2 侧闸',[341,0,-30.5],59,51,green),tag('AX 321.45 m',[N,0,-3],-42,58,blue)])
 const close=cam([328.5,1,-11],[.51,.85,-1],27,18.5,[tag('独立越廊桥',[X,4.8,-18.5],25,56,green),tag('受限喉口 · 1.72 m',[N,0,-5.2],55,-67),tag('右舷主梯',[324.5,1,-4.4],-42,62,blue),tag('L03',[318,1,-4.4],45,61,violet)])
 return {view:zoom?close:cut?long:short,frame:s=>{
  utilities.visible=s.extra;frames.visible=zoom||s.extra
  const v=at(path,s.time/100)
  actor.position.set(v.q[0],v.q[1]+F,v.q[2]);actor.rotation.y=v.a
  const escort=at(path,Math.max(0,s.time/100-1.57/length(path)))
  medic.root.position.set(escort.q[0],escort.q[1]+F,escort.q[2]);medic.root.rotation.y=escort.a;medic.pose('walk',s.time*.71)
  actor.visible=!failed&&s.time>0&&mode!==2;medic.root.visible=actor.visible&&v.q[1]===0&&v.q[2]<-28.4&&s.time>6
 }}
}
function basePoint(){return [S,0,-23.95]}
