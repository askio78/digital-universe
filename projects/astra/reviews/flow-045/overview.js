import {T,C,group,box,disc,tube,line,ball,hoop,ann,flange,shaft,pack,pane,pin,cam,route,volume,mark,V} from './kit.js'
import {baseline} from '../hades-043/baseline.js'
import {surface} from '../hades-043/surface.js'
import {buildHades} from '../../olympus/hadesRig.js'
import {hadesTransit} from '../../olympus/hadesTransit.js'
import {buildPilot} from '../../olympus/pilotRig.js'
import {layout} from '../../olympus/shipPlan.js'
import * as p from './plan.js'

let catalogue
// Independent copy. Merge the opaque surfaces once. Keep the rear rotor,
// B1 and the installed pipe as separate reusable assemblies.
export function hull(){
 if(catalogue)return catalogue
 const b=baseline(true)
 for(const e of b.controls.entries)if(!e.parent.parent)b.dc.add(e.parent)
 const x=buildHades(null,b.transport,hadesTransit({x:100,y:0,z:0},b.lock),b.lock,b.controls)
 x.active.visible=false;for(const box of x.boxes)box.visible=false;x.gallery.sync()
 const tmp=new T.Group()
 buildPilot(tmp,null)
 tmp.traverse(o=>{if(o.userData.indicator)o.visible=false})
 const plate=surface([tmp]),rail=surface([b.line]),ring=surface([b.rings[1]])
 const lab=surface([b.crewHall.root]),hades=surface([x.root]),port=surface([b.homePort.world])
 const truss=surface([b.stages[0][0].clone()])
 const body=surface([b.root])
 catalogue={plate,rail,ring,lab,hades,port,body,truss}
 return catalogue
}
export function fitted(g,mode,parts,opacity=1){
 const out=group(g)
 for(const name of parts){
  const m=hull()[name].clone()
  m.material=m.material.clone()
  if(opacity<1){m.material.opacity=opacity;m.material.transparent=true;m.material.depthWrite=false;m.material.side=T.FrontSide}
  if(mode){
   const [x,y,z,a,h,w]=mode,planes=[]
   for(const [i,b] of [[0,a],[1,h],[2,w]]){
    const v=V(0,0,0);v.setComponent(i,1)
    planes.push(new T.Plane(v,b/2-mode[i]),new T.Plane(v.clone().negate(),b/2+mode[i]))
   }
   m.material.clippingPlanes=planes
  }
  out.add(m)
 }
 return out
}
export function trace(g,points,c,r,period=16,opacity=1,dashed=false){
 return route(g,points,c,r,{spacing:r*11,period,opacity,dashed}).g
}
export function crewLines(g,width){
 for(const w of p.walks.slice(0,7))trace(g,w.pts,C.pass,width,40,.97)
 for(const w of p.walks.slice(0,7)){
  mark(g,C.pass,w.pts[0],width*1.77)
 }
}
export function drawMap(scene){
 const root=group(scene),full=group(root),mid=group(root),keel=group(root),crew=group(root)
 const parts=['body','port','lab','rail','plate','ring','hades']
 fitted(full,null,parts)
 fitted(mid,[355,0,-8,215,76,112],parts,.36)
 fitted(keel,[318,-58,-4,108,124,176],['port','hades','lab','plate','rail'])
 const keep=group(root)
 for(const [g,r] of [[full,1.65],[mid,.64],[keel,.43]]){
  if(g!==keel){
   trace(g,p.clean,C.clean,r,33)
   trace(g,p.grey,C.drain,r,32)
   if(g===full){
    trace(g,p.cleanTurn.slice().reverse(),C.clean,r,32)
    trace(g,p.greyTurn.slice().reverse(),C.drain,r,30)
   }
  }
  trace(g,p.points,C.track,r*.81,26)
  trace(g,p.branch,C.lab,r*.88,27)
  trace(g,p.pilot,C.pilot,r*.79,22)
  trace(g,p.takeoff,C.violet,r*.7,24,.76,true)
 }
 for(const q of layout()){
  if(['G01','M01','M02','L03','B1 观察窗','短颈检修层','径向接驳','接驳厅'].includes(q.id)){
   volume(keep,q.box,C.pass,.12,true)
  }
 }
 crewLines(crew,.79)
 return {root,set(s){
  full.visible=s.mode===0;mid.visible=s.mode===1;keel.visible=s.mode===2
  crew.visible=s.extra&&!keel.visible;keep.visible=s.extra
  if(mid.visible)return cam([357,-1,-8],[.19,1,1.19],244,139,[
   pin('M01 · 新支管',p.branch[0],-36,-32,C.lab,1),pin('M02 · P-01',p.pilot[0],20,-56,C.pilot),
   pin('废水预处理位',p.grey.at(-1),-43,56,C.drain),pin('净水接回点',p.clean.at(-1),49,-52,C.clean),
   pin('R02 · 固定侧',p.clean[0],27,65,C.white),pin('B1 原箱轨',p.points.at(-1),-53,92,C.track)])
  if(keel.visible)return cam([318,-36,0],[-1,-.13,.31],185,145,[
   pin('B1 原轨',p.points[3],-59,-55,C.track,1),pin('X02 封帽',p.takeoff.at(-1),-58,38,C.violet),
   pin('双侧短颈',[316,-15,0],82,-43,C.white),pin('中空母港 C',[316,-39,34],65,50,C.mint)])
  return cam([337,0,0],[.39,.48,1],725,345,[
   pin('R02 · 后环接头',[436,4,0],56,-115,C.clean,1),
   pin('M01 · 固定分管',p.branch[0],-63,-78,C.lab,1),
   pin('R01 · 生活预留',[201,21,96],-110,34,C.violet),
   pin('LC-01 · 接收侧',p.grey.at(-1),-74,116,C.drain),
   pin('舰腹母港 C',[316,-61,0],85,98,C.white),pin('舰首',[35,0,0],-19,-37,C.muted)])
 }}
}
function radial(g,code){
 const col=code==='clean'?C.clean:C.drain
 const pts=code==='clean'?p.cleanTurn:p.greyTurn
 line(g,pts,col,.17)
 trace(g,pts.slice().reverse(),col,.53,23)
 for(const i of [2,3,4])ball(g,col,pts[i],.52)
}
// Viewed at -45° about X. The two old risers pierced a stringer at this phase.
function turnDetail(parent){
 const root=group(parent),keep=group(root)
 fitted(root,[436,10.5,10.5,18.5,17,17],['truss'],.85)
 const angle=-Math.PI/4
 const pt=(x,r)=>p.turn([x,0,r],angle)
 const skin=group(root)
 skin.rotation.x=angle
 ann(skin,C.navy,440,5.78,6.2,17,Math.PI/3,Math.PI/3)
 for(const [path,c] of [[p.cleanTurn,C.clean],[p.greyTurn,C.drain]]){
  const x=path[2][0]
  const run=[...path.slice(0,3),[x,0,23.8]]
  line(skin,run,c,.167)
  trace(root,run.map(v=>p.turn(v,angle)),c,.074,5)
  for(const r of [13.74,19.33,23.4])flange(skin,[x,0,r],[0,0,1],.201,c)
  ann(skin,C.edge,path[0][0],6.55,7.78,.46,Math.PI/3,Math.PI/3)
  ann(skin,c,path[0][0],7.78,7.85,.33,Math.PI/3,Math.PI/3,true)
 }
 pack(skin)
 for(const x of p.rejectedRisers){
  trace(root,[pt(x,12),pt(x,22)],C.violet,.101,120,.96,true)
  mark(root,C.warning,pt(x,Math.hypot(12,12)),.39)
 }
 for(const x of [443.9,445])ann(keep,pane(C.lab,.19),x,10,23.8,.32,Math.PI/4-.28,.56)
 const a=pt(442,19.8),b=pt(443.74,19.8)
 line(root,[a,b],C.mint,.035,true)
 for(const x of [442,443.74])line(root,[pt(x,19.53),pt(x,20.07)],C.mint,.04,true)
 return {root,keep,focus:cam([439,10.65,10.65],[.28,-.76,1],25,19.3,[
  pin('初稿相交 · 45°',pt(439.65,16.97),-70,-60,C.violet,1),
  pin('净水 · X 443.90',pt(443.9,21.4),41,-38,C.clean,1),
  pin('废水 · X 445.00',pt(445,14.13),62,44,C.drain),
  pin('固定桁架 · X 442 止',[442,11.97,12],-58,64,C.white),
  pin('净距 1.74 m',pt(442.85,19.8),85,12,C.mint)])}
}
export function drawRing(scene){
 const root=group(scene),big=group(root),cut=group(root),axis=group(root)
 const ring=group(big),leg=group(cut),elbow=turnDetail(root)
 ring.add(hull().ring.clone())
 const arm=fitted(leg,[434,0,53,32,35,119],['ring'],.44)
 // Cut planes follow the rotor on the radial cross-section.
 const initial=arm.children[0].material.clippingPlanes.map(p=>p.clone())
 const sweep=group(big),holes=group(leg)
 const fixed=group(root)
 for(const g of [ring,leg]){
  radial(g,'clean');radial(g,'grey')
  trace(g,[[431,0,3],[431,0,98]],C.pass,.63,22)
  const car=group(g,431,0,53)
  box(car,C.white,0,0,0,3.8,3.4,4)
  box(car,C.mint,0,0,0,4.2,3.68,.6,true)
  box(car,C.navy,0,1.72,0,2,.06,2)
 }
 for(const [x,c] of [[p.wet,C.clean],[p.dry,C.drain]]){
  hoop(fixed,c,x,p.flange.seal,.47,true)
  hoop(sweep,C.violet,x,97,.4,true)
 }
 ann(sweep,pane(C.violet,.12),444.45,10,96,1.42)
 for(const pt of [[443.9,0,25],[445,0,25],[441,0,94.8],[441,-5.32,94.8]]){
  mark(holes,C.lab,pt,1.27)
 }
 const hub=group(fixed)
 ann(hub,C.steel,431,5.82,6.2,33)
 ann(hub,C.ink,431,4.8,5.85,34)
 for(const x of [416,421,428,440,447])hoop(hub,C.edge,x,6.25,.19)
 for(const [key,c] of [['clean',C.clean],['grey',C.drain]]){
  const pts=p[key]
  trace(axis,pts,c,.33,19)
  line(axis,pts,c,.16)
  trace(fixed,pts.slice(0,3),c,.32,16)
 }
 fitted(axis,[378,0,-3,137,32,56],['body','rail','plate','port'],.24)
 const penetrations=group(axis)
 for(const pt of [[392.6,3.8,-4.9],[405,3.8,-1.8],[405,-3.22,1.8],[320.6,-4.6,4.1],[436.1,6.2,0],[437.34,-6.2,0]]){
  mark(penetrations,C.lab,pt,1)
 }
 volume(axis,p.receiver,C.drain,.52,true)
 volume(axis,p.returnPort,C.violet,.24,true)
 trace(axis,p.pilot,C.pilot,.29,16)
 trace(axis,p.points,C.track,.29,16)
 return {root,frame(s){
  ring.rotation.x=s.angle
  // In the spoke's inspection frame the fixed assembly turns in the opposite direction.
  fixed.rotation.x=cut.visible?-s.angle:0
  leg.rotation.x=0
  const m=new T.Matrix4().makeRotationX(leg.rotation.x)
  arm.children[0].material.clippingPlanes.forEach((p,i)=>p.copy(initial[i]).applyMatrix4(m))
 },set(s){
  big.visible=s.mode===0;cut.visible=s.mode===1;axis.visible=s.mode===2
  elbow.root.visible=s.mode===3;elbow.keep.visible=s.extra
  fixed.visible=big.visible||cut.visible;sweep.visible=holes.visible=penetrations.visible=s.extra
  if(elbow.root.visible)return elbow.focus
  if(axis.visible)return cam([379,0,-3],[.32,.86,1],163,69,[
   pin('净水接回 · X 392.6',p.clean.at(-1),44,-51,C.clean,1),
   pin('LC-01 废水预留',p.grey.at(-1),-32,74,C.drain,1),
   pin('轴壳穿接区',[405,0,0],48,58,C.lab),pin('后环固定端',[436.1,5,0],38,-66,C.white)])
  if(cut.visible)return cam([435,0,51],[.78,.7,.076],142,77,[
   pin('总仓 · W05 顶管',p.upperPort,-32,-79,C.clean,1),
   pin('E02 · 独立回收',[428.46,-4,97],36,69,C.drain,1),
   pin('独立客运接驳',[431,0,53],-44,72,C.mint),
   pin('随动观察 · 轴壳相对转动',[436,0,10],-32,-68,C.white),
   pin('双管绕过桁架末端',[445,0,37],-57,-50,C.lab)])
  return cam([431,0,0],[1,.22,.45],301,237,[pin('R02 转接舱',[436,0,0],54,-43,C.white,1)])
 }}
}
