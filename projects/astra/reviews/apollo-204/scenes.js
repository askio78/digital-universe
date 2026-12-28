import {T,C,group,box,tube,pack,line,ball,mark,volume,cam,disc,hoop} from '../flow-045/kit.js'
import {fitted} from '../expansion-046/section.js'
import {tech,label,stencil} from '../zeus-050/model.js'
import {powerDeck} from '../../olympus/powerDeck.js'
import {points} from '../../olympus/crossLine.js'
import {X,F,A,Z,H,root,leaves,pitch,sides,pod,sleeve,sweep,folds,ledger,route,service} from './design.js'
const {clean:blue,mint,orange,lab:gold,white,ink,navy,steel,edge,violet,drain:red,track,warning,dark}=C
const pi=Math.PI
let assembly
function hull(g){
 if(!assembly){
  assembly=new T.Group()
  fitted(assembly,null,['body','ring','rail','plate','lab','port','hades'],.94)
 }
 g.add(assembly.clone(true))
}
function dance(g,points,c,r,over=true){
 const curve=new T.CurvePath()
 for(let i=1;i<points.length;i++)curve.add(new T.LineCurve3(new T.Vector3(...points[i-1]),new T.Vector3(...points[i])))
 const dot=over?mark(g,c,points[0],r):ball(g,c,points[0],r,true)
 return t=>dot.position.copy(curve.getPoint(t/100))
}
// One folding rig per side. Per-leaf rotation maintains coincident hinge lines.
function wing(g,d,stuck=false){
 const frame=group(g),c=stuck?red:blue
 for(const dx of [-7,7]){
  for(const j of [51,59])tube(frame,edge,[X+dx,8.8,j*d],[X+dx,H,root*d],.72)
  for(let i=0;i<5;i++)tube(frame,steel,[X+dx,9+i*5,d*(51+i*2.2)],[X+dx,14+i*5,d*(59+(i+1)*.6)],.26)
  tube(frame,orange,[X+dx,9,d*55],[X-dx,H,d*62],.32)
  box(frame,orange,X+dx,10,55*d,3,2.3,9)
 }
 tube(frame,white,[X-22,H,root*d],[X+22,H,root*d],.47)
 for(const x of [X-17,X-7,X+7,X+17])disc(frame,c,x,H,d*root,.75,2,true)
 pack(frame)
 const arr=[]
 for(let j=0;j<leaves;j++){
  const a=group(g)
  box(a,ink,0,0,0,44,.11,6.52)
  for(let m=0;m<4;m++){
   const x=(m-1.5)*10.75
   box(a,stuck?0x483748:j%2?0x2857a5:0x21458c,x,.07,0,10,.045,6,true)
   for(let i=-4;i<=4;i++)box(a,i===0?edge:0x6194cf,x+i,.101,0,.035,.015,6,true)
   for(let i=-2;i<=2;i++)box(a,0x639cdd,x,.102,i,10,.018,.04,true)
   for(const i of [-1,1])box(a,c,x,.095,3.08*i,10.1,.03,.075,true)
  }
  for(const i of [-1,1]){
   box(a,white,i*21.78,0,0,.42,.22,6.67)
   tube(a,edge,[-22,0,3.4*i],[22,0,3.4*i],.095)
   for(const x of [-20,-11,0,11,20])disc(a,gold,x,0,i*3.4,.16,1.25,true)
  }
  if(j===7)box(a,c,0,0,d*3.31,44,.29,.24,true)
  pack(a);arr.push(a)
 }
 return t=>folds(d,stuck?35:t).forEach(({x,y,z,rotation},i)=>{arr[i].position.set(x,y,z);arr[i].rotation.x=rotation})
}
function passage(g,x,d,shut=false,open=false){
 const c=shut?warning:mint
 box(g,steel,x,-1.71,23*d,3.2,.26,42)
 for(const j of [-1,1]){
  box(g,navy,x+j*1.48,open?-.88:0,23*d,.21,open?1.6:3.62,42)
  box(g,c,x+j*1.23,-1.55,23*d,.12,.06,41,true)
 }
 if(!open)box(g,edge,x,1.67,23*d,3.2,.34,42)
 for(const z of [4,11,18,25,32,40]){
  for(const j of [-1,1])box(g,white,x+j*1.46,0,z*d,.26,3.7,.46)
  box(g,z===4||z===40?c:steel,x,1.67,z*d,3.2,.36,.48,true)
  if(shut&&(z===4||z===40))box(g,red,x,0,z*d,2.8,3.22,.34)
 }
}
function deck(g,d){
 const z=44*d
 box(g,steel,X,-1.73,z,45,.3,4.7)
 for(let i=-10;i<=10;i++)box(g,ink,X+i*2,-1.54,z,1.94,.08,3.92)
 for(const j of [-1,1]){
  box(g,mint,X,-1.48,z+j*1.42,44,.04,.13,true)
  for(let i=-4;i<=4;i++)box(g,edge,X+i*4.3,-1.18,z+j*2.1,3.94,.76,.16)
 }
 for(const x of [470,479,488]){
  box(g,white,x,-.75,z+1.79*d,2,1.48,.66)
  box(g,blue,x,.05,z+1.58*d,1.75,.82,.11,true)
 }
}
function unit(g,d,cut=false,fault=false){
 const mount=group(g),cover=group(g),core=group(g),z=54*d,col=fault?red:gold
 box(mount,ink,X,-7.93,51*d,45.8,2,19.8)
 for(let i=-9;i<=9;i++){
  box(mount,steel,X+i*2.26,-8.83,52*d,2.08,.32,16)
  box(mount,orange,X+i*2.26,-8.98,52*d,.12,.035,15.85,true)
 }
 for(const j of [-1,1]){
  box(mount,navy,X+j*21.9,0,53*d,2,16,15)
  for(let i=-1;i<=2;i++)box(mount,white,X+j*21.96,0,(51+i*3.7)*d,2.06,15.5,3.45)
  box(mount,orange,X+j*21.95,3.85,51*d,2.1,1,19)
  for(let i=-2;i<=2;i++)box(mount,steel,X+j*21.99,-1+i*1.36,53*d,2.02,.86,8)
  box(mount,steel,X,7.7,(51+j*9.5)*d,44.5,1.25,.9)
 }
 box(mount,navy,X,-.45,46.55*d,41.6,13,.65)
 box(mount,mint,X,6.21,46.55*d,41,.18,.8,true)
 deck(mount,d)
 for(let i=-4;i<=4;i++){
  const x=X+i*4.92
  box(cover,white,x,8.32,d*51,4.77,1.26,18.32)
  box(cover,navy,x,8.98,52*d,4.6,.03,8.8)
  for(let j=-3;j<=3;j++)box(cover,steel,x,8.99,(52+j)*d,4,.02,.52)
  box(cover,gold,x,8.98,44*d,4.8,.03,1.1,true)
  box(cover,edge,x,0,60*d,4.71,15.2,1.45)
  box(cover,ink,x,.46,60.79*d,4.53,10.8,.23)
  for(let j=-3;j<=3;j++)box(cover,j===0?col:steel,x,.4+j*1.37,60.94*d,3.87,.72,.1,j===0)
  if(i%3===0)box(cover,orange,x-1.84,.32,60.98*d,.62,15.4,.035)
 }
 stencil(cover,d===1?'AP–I01':'AP–I02',X,9.04,d*58,10,2.55,white,d===1?0:pi)
 if(cut){
  disc(core,ink,X,0,z,5.48,28)
  for(let i=-3;i<=3;i++){
   const x=X+i*3.77
   disc(core,steel,x,0,z,5.78,2.97)
   disc(core,navy,x,0,z,5.98,2.04)
   for(const j of [-1,1])hoop(core,col,x+j*1.32,5.89,.235,true)
   for(let h=0;h<12;h++)box(core,h%3===0?orange:white,x,6.08*Math.cos(h*pi/6),z+6.08*Math.sin(h*pi/6),1.84,.43,2.24).rotation.x=h*pi/6
  }
  for(const j of [-1,1]){
   disc(core,white,X+13.15*j,0,z,5.74,1.6)
   disc(core,edge,X+14*j,0,z,4.71,.75)
   for(const y of [-3,2.7])for(const i of [-1,1]){
    disc(mount,white,X+j*17.9,y,z+i*3,2.43,5.6)
    disc(mount,j<0?orange:blue,X+j*17.9,y,z+i*3,2.46,.87,true)
   }
  }
 }
 pack(mount);pack(cover);pack(core)
 return (open,shift=0)=>{cover.position.y=open*.176;cover.visible=open<98;core.position.z=shift*d}
}
function overview(g,k,id){
 const all=id==='map',focus=id==='wings',end=id==='array'&&k===1
 if(!focus)hull(g)
 const extra=group(g),arms=[]
 for(const d of sides){
  const b=group(g)
  for(const x of [F,A])passage(b,x,d)
  pack(b);unit(g,d);arms.push(wing(g,d,focus&&k===1&&d<0))
  if(!all){
   volume(extra,pod(d),gold,.08,true);volume(extra,sweep(d),violet,.08,true)
  }
 }
 const shade=group(g)
 if(focus&&k===2)for(const d of sides)volume(shade,sweep(d),ink,.56,true)
 const pos=[[X,34,62],[X,34,-62],[X,0,60],[X,0,-60]]
 let pins=[label('Ⅰ 翼 · AP-E01',pos[0],-61,-60,blue),label(focus&&k===1?'Ⅱ 翼 · 卡滞':'Ⅱ 翼 · AP-E02',pos[1],66,-63,focus&&k===1?red:blue),
 label('Ⅰ 舱 · AP-I01',pos[2],-52,60,gold),label('Ⅱ 舱 · AP-I02',pos[3],55,65,gold)]
 let view=k===0?cam([481,9,0],[1.47,4.65,.29],281,167,pins):cam([492,6,0],[1.5,1.83,.74],315,195,pins),walk
 if(end)view=cam([X,11,0],[1,.105,.004],297,127,pins)
 if(focus)view=cam([X,20,0],[1,.88,.26],274,129,pins)
 if(all){
  const b=k===2?g:extra
  line(b,points,track,1.38,true)
  points.forEach(p=>mark(b,track,p,2.8))
  const a=k===1?g:extra,road=[[201,0,100],[201,0,0],[431,0,0],[F,0,0],[F,0,44],[479,0,44]]
  line(a,road,mint,1.14,true);walk=dance(a,road,mint,3.35)
  pins=[label('R01 · 生活环',[201,0,100],-60,63,mint),label('R02 · 后环',[431,77,61],-54,-61,white),label('阿波罗 · 拟建',[479,34,96],62,57,gold),label('母港 C',[315,-87,0],54,58,violet)]
  view=cam([330,-5,0],[.28,.73,1],735,344,pins)
 }
 return {view,frame(s){extra.visible=s.extra;arms.forEach(f=>f(focus&&k===2||all?100:s.time));shade.visible=!!s.time;shade.scale.x=s.time/100;shade.position.x=X*(1-s.time/100);walk?.(s.time)}}
}
function pods(g,k){
 const extra=group(g),slide=unit(g,1,true,k===1)
 for(const x of [F,A])passage(g,x,1)
 volume(extra,[X,0,71,31,14,24],violet,.105)
 volume(extra,[X,0,54,30,14,14],red,.09)
 const pins=[label('前闸',[F,0,40],-53,-46,mint),label('后闸',[A,0,40],61,-51,mint),
  label('独立库存',[461,3,57],-50,54,gold),label(k===1?'故障隔离':'机组占位',[479,3,58],30,65,k===1?red:gold),label('受电出口',[497,3,57],61,51,blue)]
 const view=cam([479,1,k===2?60:51],[.36,1.16,1],71,k===2?55:45,pins)
 return {view,frame(s){extra.visible=s.extra;slide(k===2?100:s.time,k===2?.23*s.time:0)}}
}
function access(g,k){
 const mount=group(g),extra=group(g),crew=[]
 box(mount,steel,490,-1.8,0,77,.46,4)
 line(mount,[[452,-1.53,0],[527,-1.53,0]],mint,.1,true)
 for(const d of sides){
  deck(mount,d)
  for(const x of [F,A]){
   passage(mount,x,d,k===2||k===1&&x===F,true)
   volume(extra,[x,0,d*17,3.4,3.9,28],violet,.22,true)
  }
  volume(mount,[X,0,d*54,42,14,14],steel,.16)
  const pts=route(k,d),c=k===2?red:mint
  line(mount,pts,c,.25,true)
  const walk=dance(g,pts,c,.84)
  const person=tech(g,d===1?2:11,479,-1.47,44*d)
  crew.push(t=>{const p=walk(t).clone(),q=walk(Math.min(100,t+.5));person.root.position.set(p.x,-1.46,p.z);person.root.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);person.pose('walk',t*.23)})
 }
 pack(mount)
 const view=cam([482,0,0],[1,1.64,.24],138,78,[label('Ⅰ 舱值守廊',[479,0,44],-52,52,mint),label('Ⅱ 舱值守廊',[479,0,-44],55,-50,mint),label('前闸 · 承力待核',[F,0,8],-57,-49,k?red:violet),label('后闸 · 需穿壳',[A,0,-3],62,48,k===2?red:violet)])
 return {view,frame(s){extra.visible=s.extra;crew.forEach(f=>f(s.time))}}
}
function station(g,x,z,text,c,w=9){
 box(g,ink,x,0,z,w,2.3,4.58)
 box(g,steel,x,1,z,w+.12,.48,4.78)
 box(g,c,x,.52,z+2.34,w*.93,.24,.1,true)
 for(const j of [-1,1])box(g,c,x+j*(w/2-.34),.1,z,.35,2.65,4.2,true)
 stencil(g,text,x,1.29,z,w-.96,3.94,c)
}
function bus(g,k){
 const extra=group(g),flow=[]
 function wire(p,c,live){
  line(g,p,live?c:steel,.24,true)
  if(live)flow.push(dance(g,p,white,.45))
 }
 for(const d of sides){
  const ok=k===0||k===1&&d===-1,z=8*d
  for(const [i,c,name]of [[1,gold,'聚变'],[-1,blue,'采集']]){
   const q=z+i*3.25,txt=name+(d===1?' Ⅰ':' Ⅱ')
   station(g,-20,q,txt,ok?c:steel)
   wire([[-15.5,0,q],[-12,0,q],[-12,0,z],[-10,0,z]],c,ok)
  }
  station(g,-5,z,ok?'计量 ›':'隔离 ×',ok?mint:red)
  wire([[-.5,0,z],[3,0,z],[3,0,0],[6,0,0]],mint,ok)
  station(extra,-5,16*d,'独立排热',orange)
  line(extra,[[-20,0,z+3.25],[-26,0,z+3.25],[-26,0,d*16],[-9,0,d*16]],orange,.15,true)
 }
 station(g,11,0,'PM 受电',white,10)
 station(g,11,-10,'G1 + G2',gold,10)
 wire([[11,0,-7.65],[11,0,-2.35]],gold,k===2)
 station(g,11,10,'保安机',violet,10)
 station(g,23,0,'主母线',mint)
 wire([[16,0,0],[18.5,0,0]],mint,true)
 station(g,23,10,'保安段',violet)
 line(extra,[[16,0,10],[18.5,0,10]],violet,.23,true)
 line(g,[[23,0,2.32],[23,0,7.7]],mint,.23,true)
 const view=cam([0,0,0],[.12,2.2,1],67,44,[label('阿波罗 · 四源分表',[-20,0,-11],-20,-52,blue),label('普罗米修斯',[11,0,-10],45,-52,gold),label('独立保安段',[23,0,10],10,53,violet)])
 return {view,frame(s){extra.visible=s.extra;flow.forEach(f=>f(s.time))}}
}
function budget(g,k){
 const extra=group(g),scale=46/2200,markers=[]
 for(const [i,txt,c]of [[0,'需求',white],[1,'原供',gold],[2,'新增',blue],[3,'缺额',red]]){
  const z=(i-1.5)*7
  station(g,-27,z,txt,c,7.8)
  box(g,navy,.3,-1,z,46.6,.87,4.6)
  for(let j=0;j<=22;j++)box(g,edge,-23+100*j*scale,-.55,z,.042,.06,4.58)
  markers.push(box(g,c,-23,.17,z,1,1.5,3.37,true))
 }
 const a=-23+service*604.8*scale
 volume(extra,[(a+service*777.6*scale-23)/2,0,-10.5,service*172.8*scale,3.38,5.2],violet,.35,true)
 for(let i=0;i<=4;i++)stencil(g,String(500*i),-23+500*i*scale,-.55,15,5,1.84,white)
 const view=cam([-3.4,0,0],[.15,2,1],65,36,[label('168 h',[a,1,-10.5],-44,-48,violet),label('216 h',[service*777.6*scale-23,1,-10.5],46,-45,mint)])
 return {view,frame(s){
  extra.visible=s.extra
  const l=ledger(k,s.time)
  ;[l.total,l.used,l.aux,l.missing].forEach((n,i)=>{const m=markers[i];m.visible=n>.00001;m.scale.x=n*scale;m.position.x=-23+m.scale.x/2})
 }}
}
function refit(g,k){
 const extra=group(g),deck=powerDeck().root
 g.add(deck)
 const b=group(g),c=group(g)
 for(const d of sides){
  volume(b,[593,-9,11*d,9,8,8],violet,.15,true)
  volume(extra,[593,-9,11*d,11,10,10],violet,.18,true)
  if(k){
   unit(g,d)
   if(k===2)volume(c,[479,0,71*d,31,14,24],violet,.15,true)
   if(k===1){
    for(let i=-3;i<=3;i++)line(c,[[479+5*i,-9,51*d],[479+5*i,-21,51*d]],gold,.37,true)
    line(g,[[479,0,44*d],[A,0,44*d],[A,0,11*d],[524,-9,11*d]],blue,.35,true)
   }
  }
 }
 const pins=[label('PM-X1',[593,-9,11],48,56,violet),label('PM-X2',[593,-9,-11],55,-47,violet),
 label('G1 / G2',[553,-9,-11],-49,-49,gold)]
 if(k)pins.push(label(k===1?'独立排热':'舷外换装',[479,-7,54],-60,57,k===1?gold:violet))
 const view=k?cam([536,-4,0],[.51,1.5,1],211,145,pins):cam([561,-9,0],[.29,1.18,1],118,63,pins)
 return {view,frame(s){
  extra.visible=s.extra
  if(!k)deck.position.y=-s.time*.115
  if(k===1){c.scale.y=s.time/100;c.position.y=-9*(1-s.time/100)}
  if(k===2)c.scale.z=.84+.16*s.time/100
 }}
}
export function make(world,id){
 const root=group(world),cache=[]
 let on
 return {root,set(s){
  const k=s.mode
  if(!cache[k]){
   const g=group(root)
   const a=({array:overview,wings:overview,map:overview,pods,bus,access,budget,refit})[id](g,k,id)
   cache[k]={g,...a}
  }
  on=cache[k];cache.forEach(q=>q.g.visible=q===on)
  return on.view
 },frame:s=>on.frame(s)}
}
