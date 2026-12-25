import {T,C,P,group,box,disc,tube,line,ball,hoop,ann,shaft,pack,pane,pin,cam,volume,mark,title} from './kit.js'
import {trace,fitted,crewLines} from './overview.js'
import {handling as H,spaces,portals,reserveHome} from './plan.js'
import {worker,habitat} from '../hades-043/workshop.js'
import {part} from '../hades-043/structure.js'
import {idleHall} from './hall.js'
import {surface} from '../hades-043/surface.js'
import {socket} from '../../olympus/receiving.js'
import {bayX} from '../../olympus/stockWalk.js'

function silhouette(p,x,y,z,c){
 const g=part(p,'1.78 m 基准',b=>worker(b,0,0,0,c))
 g.position.set(x,y,z);return g
}
function tank(g,x,y,z,s=1){
 const p=group(g,x,y,z);p.scale.setScalar(s)
 for(const [r,h,m,c] of [[.162,.33,0,C.white],[.169,.162,0,C.clean],[.176,.042,.161,C.navy],[.176,.043,-.161,C.edge],[.077,.043,.19,C.steel],[.054,.044,.226,C.clean]]){
  shaft(p,c,[0,m,0],[0,1,0],h,r)
 }
 for(const s of [-1,1])box(p,C.orange,s*.175,0,0,.019,.163,.113)
}
function waste(g,x,y,z){
 const p=group(g,x,y,z)
 box(p,C.steel,0,0,0,.378,.318,.36)
 for(const y of [-.14,.14])box(p,C.edge,0,y,0,.396,.048,.39)
 for(const x of [-.112,.112])box(p,C.orange,x,0,0,.056,.328,.401)
 box(p,C.ink,0,.032,-.192,.152,.073,.025)
}
let racks
function localHall(p,limits){
 if(!racks){
  const g=new T.Group()
  racks=surface([idleHall(g)])
 }
 const copy=racks.clone()
 copy.material=copy.material.clone()
 const [l,r,near,far,h]=limits
 copy.material.clippingPlanes=[
  new T.Plane(new T.Vector3(1,0,0),-l),new T.Plane(new T.Vector3(-1,0,0),r),
  new T.Plane(new T.Vector3(0,0,1),-near),new T.Plane(new T.Vector3(0,0,-1),far),
  new T.Plane(new T.Vector3(0,-1,0),h)]
 p.add(copy)
 const racksView=group(p)
 for(let id=3;id<=6;id++){
  const cx=bayX(id)
  title(racksView,'R02    /    S0'+id,[cx,1.205,109.539],2.92,.334,'#112739','#e2f4ff',[0,P,0])
  for(const i of [0,1,3]){
   const a=socket(id,0,i),b=socket(id,2,i)
   tank(racksView,a.x,a.y,a.z)
   if(id===4&&i===0)continue
   waste(racksView,b.x,b.y,b.z)
  }
 }
 pack(racksView)
}
function chain(p,path,c){
 trace(p,path,c,.042,1.48)
 for(const v of path)mark(p,c,v,.057)
}
function cell(root,x,z,sign){
 const c=sign<0?C.clean:C.drain
 const p=group(root,x,2.66,z)
 box(p,C.steel,0,-.43,0,2.76,.18,1.04)
 box(p,C.navy,0,-.329,0,2.53,.11,.96)
 for(const i of [-1,0,1])for(const j of [-1,1])box(p,C.steel,i*1.23,.074,j*.43,.07,1,.075)
 for(const h of [.555,-.36]){
  box(p,C.white,0,h,0,2.64,.094,1.02)
  box(p,c,0,h,-.515,2.62,.036,.013,true)
 }
 for(let i=0;i<2;i++){
  const x=i*1.13-.565
  box(p,C.edge,x,-.244,0,.74,.086,.7)
  for(const d of [-1,1])box(p,c,x+.34*d,-.185,0,.052,.132,.72)
  if(!i)(sign<0?tank:waste)(p,x,.012,0)
  for(const d of [-1,1])box(p,c,x+.14*d,.423,-.433,.18,.046,.04,true)
 }
 box(p,pane(c,.12),0,.075,-.473,2.44,.82,.026)
 const text=sign<0?'W05    /    CLEAN   02':'W05    /    SEALED  02'
 title(p,text,[0,.57,-.526],2.13,.16,'#142731',sign<0?'#aee7ff':'#ffac7a',[0,P,0])
}
function buffer(p){
 const g=group(p)
 cell(g,-2.53,108.165,-1);cell(g,3.87,111.53,1)
 for(const [x,z,c] of [[-.82,108.165,C.clean],[1.386,111.53,C.drain]]){
  for(const d of [-1,1])for(const k of [-1,1]){
   box(g,d<0?C.steel:C.edge,x+d*.265,2.34,z+k*.259,.052,1.24,.052)
  }
  for(const y of [1.89,2.96]){
   for(const s of [-1,1])box(g,C.navy,x,y,z+s*.264,.592,.068,.063)
   box(g,c,x,y,z-.301,.54,.031,.034,true)
  }
  box(g,pane(c,.075),x,1.62,z,.488,2.26,.488)
 }
 for(const [x,z,c] of [[-3.12,108.165,C.clean],[4.46,111.53,C.drain]]){
  for(const i of [-1,1]){
   box(g,C.steel,x+i*.38,2.23,(z+113.1)/2,.1,.13,113.1-z)
   box(g,c,x+i*.38,2.31,(z+113.1)/2,.055,.033,113.1-z,true)
  }
  for(let t=z+.4;t<113.16;t+=.26)disc(g,C.edge,x,2.22,t,.048,.72)
 }
 for(const x of [-.32,.32])box(g,C.steel,x,1.12,109.09,.04,.49,.57)
 tank(g,-.82,1.49,108.165)
 waste(g,1.386,.623,110.85)
 pack(g)
}
function reverse(p){
 // This small cutaway is a movement diagram. No shared storage, no release of live pallets.
 const t=group(p)
 for(const [x,y,z,w,tag] of [[-9,.58,-1,4,'R02   /   OUT'],[-3.2,0,0,4.8,'R02   /   SYNC'],[3,0,0,5.64,'K01   /   115 m'],[9,.58,1,4.6,'LC-01    /    IN']]){
  box(t,C.navy,x,y-.84,z,w,.69,5.7);box(t,C.edge,x,y-.462,z,w,.08,5.6)
  for(let j=-2;j<=2;j++){
   box(t,C.steel,x+j*w/5,y-.408,z,w/5-.048,.076,5.3)
  }
  for(const s of [-1,1]){
   box(t,C.steel,x+s*(w/2-.21),y+.8,z+2.47,.18,2.56,.26)
   box(t,C.clean,x+s*(w/2-.21),y+1.01,z+2.31,.072,1.58,.032,true)
  }
  title(t,tag,[x,y+2.07,z+2.45],w-.22,.6,'#0e2539','#b7e9ff',[0,P,0])
 }
 for(const d of [-1,1]){
  tube(t,C.edge,[-10.8,-.07,d*.67],[10.4,-.07,d*.67],.11)
  for(let i=-10;i<=10;i++)box(t,C.ink,i,-.23,d*.67,.26,.3,.47)
  for(const x of [-2.15,-4.3])hoop(t,C.edge,x,1.89,.132)
 }
 for(const [x,c] of [[-8.9,C.clean],[-3.2,C.lab],[2.7,C.lab],[8.6,C.drain]]){
  box(t,C.navy,x,.195,0,2.1,.36,1.59)
  for(const j of [-1,1])box(t,c,x,.35,j*.73,2.09,.16,.166,true)
  if(c===C.clean)tank(t,x,.984,0,3.2)
  else if(c===C.drain)box(t,C.orange,x,.83,0,1.08,.94,.96)
  else box(t,C.white,x,.72,0,1.3,.62,1.03)
 }
 trace(t,[[-9,1.91,0],[-3,1.91,0],[3,1.91,0],[9,1.91,0]],C.lab,.069,2.6)
 pack(t)
}

export function drawCargo(scene){
 const root=group(scene),hall=group(root),rail=group(root),clean=group(hall),dirty=group(hall),claim=group(hall)
 localHall(hall,[-7.4,7.4,105,114.95,1.68])
 buffer(hall)
 chain(clean,H.can,C.clean);chain(dirty,H.residue,C.drain)
 for(const [k,c] of [['can',C.clean],['residue',C.drain]]){
  volume(claim,portals[k],C.lab,.24,true)
 }
 volume(claim,H.lane,C.pass,.13,true)
 trace(hall,[[-6,-1.62,106],[6,-1.62,106]],C.mint,.04,2.6)
 reverse(rail)
 const railZone=group(rail)
 volume(railZone,[0,.66,0,22,2.44,2.9],C.lab,.057)
 return {root,set(s){
  rail.visible=s.mode===1;hall.visible=!rail.visible;claim.visible=railZone.visible=s.extra
  clean.visible=s.mode!==2||s.extra;dirty.visible=s.mode===2||s.mode===3||s.extra
  if(s.mode===1)return cam([0,.7,0],[.23,.59,-1],27,12,[
   pin('总仓 · 先封口',[-9,.7,0],44,-63,C.clean,1),pin('货运接驳 · 对位',[-3.2,1.6,0],-31,77,C.lab),
   pin('K01 · 独占时段',[2.8,.3,0],51,-77,C.lab),pin('LC-01 · 分站接收',[9,.7,0],-42,68,C.drain,1)])
  const dirtyShot=s.mode===2
  const tags=[
   pin('洗净罐缓冲 · 2 位',[-2.63,2.66,108.165],42,-63,C.clean,1),
   pin('封闭残料匣',[3.73,2.66,111.53],-44,-61,C.drain,1),
   pin('W05 · 原清洗座',H.can[0],46,57,C.white),
   pin('S04 残料位',H.residue[0],-47,53,C.lab),
   pin('人员巡检廊',[-3.8,-1.67,106],54,42,C.mint)]
  return cam([.45,.76,109.22],dirtyShot?[.68,.69,.98]:[.42,.48,-1],19,10.9,tags)
 }}
}

function waitDeck(p,extra){
 localHall(p,[-10.3,10.3,96,111.25,1.57])
 // Unroll the same deck as the existing pathfinding surface.
 for(let i=-8;i<8;i++)for(let j=0;j<6;j++){
  box(p,j===2||j===3?C.steel:C.navy,i+.5,-1.79,97.52+j,.974,.155,.961)
 }
 for(const k of [-1,1]){
  box(p,C.edge,2*k,-1.81,96.79,2,.14,.73)
  box(p,C.steel,1.48*k,-.11,97.4,.12,3.36,.42)
  box(p,C.clean,1.39*k,-.04,97.25,.04,2.96,.07,true)
  box(p,C.white,1.82*k,-.08,97.38,.56,3.21,.26)
 }
 box(p,C.edge,0,1.63,97.44,4.67,.15,.49)
 box(p,C.navy,0,-1.74,95.75,3.8,.15,3.92)
 title(p,'R02  /  TRANSFER',[0,1.54,97.17],2.9,.34,'#15304c','#ade9ff',[0,P,0])
 const crewLine=[[-.08,-1.58,94.5],[0,-1.58,100],[0,-1.58,106],[1.875,-1.58,106]]
 trace(p,crewLine,C.pass,.045,1.64)
 trace(p,[[0,-1.58,100],[4,-1.58,100]],C.pass,.045,1.55)
 trace(p,[[-8,-1.58,106],[8,-1.58,106]],C.pass,.045,2)
 for(const [k,c] of [['shift',C.clean],['work',C.lab],['wait',C.mint],['lane',C.pass]]){
  const [x,y,z,a,b,d]=H[k]
  volume(p,[x,-1.674,z,a,.036,d],c,.32)
  volume(extra,[x,y,z,a,b,d],c,.08,true)
 }
 for(const [x,z] of [[-2.41,101.48],[3.16,104.4],[4.1,104.4],[-3.57,104.34]]){
  silhouette(p,x,-1.70,z,C.mint)
 }
 for(const k of [1,2]){
  box(p,C.steel,-4.85-k,-1.02,104.2,.78,1.47,.72)
  box(p,C.white,-4.85-k,-.92,104.58,.74,1.25,.06)
  box(p,C.orange,-4.85-k,-.57,104.62,.73,.10,.05)
 }
}
function spare(p,envelope){
 habitat(p)
 for(const [i,[name,s,label,count,c]] of spaces.entries()){
  title(p,name+'   /   '+label,[-s,-.41,8.02],9.3,1.29,'#0e2338','#d9efff')
  if(i>0)volume(envelope,[-s,1.43,0,11.9,2.6,15.68],c,.045,true)
 }
 for(const [x,c] of [[42,C.clean],[54,C.drain]]){
  for(const s of [-1,1]){
   box(p,C.steel,x,1,6.2*s,9.74,1.54,1.56)
   box(p,C.white,x,1.814,6.2*s,9.85,.18,1.72)
   for(let j=-2;j<=2;j++){
    const u=x+1.91*j
    box(p,C.edge,u,1,5.366*s,1.82,1.42,.1)
    if(x===54&&s===1){
     disc(p,C.ink,u,1.04,5.219,.53,.22).rotateY(P/2)
     const m=hoop(p,C.clean,0,.465,.061);m.position.set(u,1.04,5.08);m.rotation.y=P/2
    }else{
     box(p,C.navy,u,1.91,6.2*s,1,.047,.75)
     if(x===54)box(p,C.edge,u,2,6.6*s,.071,.35,.071)
    }
   }
  }
 }
 for(const [z,c] of [[-7,C.clean],[6.7,C.drain],[7.4,C.violet]]){
  const a=[12,-1.04,z],b=[60,-1.04,z]
  line(p,[a,b],c,.111);trace(p,[a,b],c,.065,12,.84)
  for(const x of [30,42,54]){
   line(p,[[x,-1.04,z],[x,.45,z]],c,.076)
   shaft(p,C.edge,[x,.45,z],[0,1,0],.068,.18)
   shaft(p,c,[x,.52,z],[0,1,0],.067,.16,true)
  }
 }
 for(const x of [16,43,55])silhouette(p,x,.15,1.04,C.clean)
 trace(p,[[12,.19,0],[59.8,.19,0]],C.mint,.083,5)
 volume(envelope,[36,1.35,0,47.9,2.37,reserveHome.path],C.mint,.09,true)
 for(const x of [42,54])for(const s of [-1,1])volume(envelope,[x,1.25,4.8*s,9.74,2.2,1.12],C.lab,.16,true)
}
export function drawCrew(scene){
 const root=group(scene),map=group(root),wait=group(root),home=group(root)
 fitted(map,[313,0,0,301,222,222],['ring','body','lab','port','hades'],.25)
 crewLines(map,.91)
 const halo=group(map)
 volume(halo,[431,0,50,5,4,96],C.pass,.13,true)
 volume(halo,[201,0,50,5,4,96],C.pass,.13,true)
 const hand=group(wait),bay=group(home)
 waitDeck(wait,hand);spare(home,bay)
 return {root,set(s){
  map.visible=s.mode===0;wait.visible=s.mode===1;home.visible=s.mode===2
  halo.visible=hand.visible=bay.visible=s.extra
  if(map.visible)return cam([317,0,18],[.26,.81,1],347,231,[
   pin('A01 · 住舱',[198,13,99],-29,65,C.pass,1),pin('E02 / W05',[431,0,100],32,59,C.pass,1),
   pin('M01 · 分析室',[288.66,0,-24.12],-37,-85,C.white),pin('M02 · 维修间',[344.18,0,-23.95],47,-72,C.white),
   pin('B1 · 接收窗',[305.5,-9,9.29],-33,78,C.track)])
  if(wait.visible)return cam([0,-.42,103.24],[.38,1,-.94],26,16,[
   pin('接驳候车位',[-2.15,-.53,101.35],35,84,C.pass,1),
   pin('E02 隔窗岗',[4,0,97.46],-54,-29,C.clean,1),
   pin('交班位',[3.6,0,104.34],-66,-47,C.white),pin('工具与换装',[-5.3,-.35,104.34],62,-42,C.lab),
   pin('总仓巡检廊',[0,-1.56,106],-32,-98,C.mint)])
  return cam([36,.38,0],[.27,1.45,.91],61,33,[
   pin('A01 · 现役八舱',[18,1,4],-38,66,C.white),
   pin('A02 · 八床预留',[30,1,-3],-56,-51,C.violet),
   pin('餐厨 · 洁净封端',[42,0,-7],-42,-61,C.clean,1),
   pin('卫浴 / 洗衣 · 分区排水',[54,0,6.8],42,68,C.drain,1),
   pin('中间通道预留',[36,.3,0],-33,78,C.pass)])
 }}
}
