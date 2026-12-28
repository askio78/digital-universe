import {T,C,group,box,ball,tube,line,ann,hoop,pack,volume,cam,pane,title,label,tech,stencil,ink,navy,steel,edge,white,light,orange,blue,mint,gold,violet,red,dark,pi,rad,sg,deck,house,commons} from './model.js'
import {full} from '../apollo-205/model.js'
import {fitted} from '../expansion-046/section.js'
import {points} from '../../olympus/crossLine.js'
import {fore} from '../../olympus/foreStructure.js'
import {category,allocation,fit} from './design.js'
import {people,read} from './pages.js'
function map(g,k){
 const add=group(g),sel=group(g)
 if(k===2)fitted(g,null,['body','ring','lab','plate','rail','hades','port'],.105)
 else full(g)
 const pins=[label('R01  /  前环',[201,97,0],-62,-54,mint),label('R02  /  后环',[431,97,0],55,-48,blue),label('舰首指挥',[89,30,0],-12,-82,gold),label('母港 C',[350,-72,0],-50,61,white)]
 for(const x of [201,431]){
  hoop(add,violet,x,114,1.25,true)
  if(k===1)continue
  for(let j=0;j<4;j++){
   const c=x===201?[mint,0x40bad7,0x4cb0af,0x93e3ce][j]:[0x46b6ee,0x5078bb,0x409acc,0x6aa5ea][j]
   ann(sel,c,x,107,110,18,j*pi/2+.035,pi/2-.07,true)
   for(let h=0;h<12;h++)ann(sel,c,x,100,106,22,(j*12+h)*rad+.01,rad-.02)
  }
 }
 if(k!==1){
  volume(sel,[89,25,0,30,29,25],gold,.29,true)
  if(k===2){
   line(sel,[[98,0,0],[524,0,0]],mint,1.9,true)
   for(const x of [201,431])line(sel,[[x,0,0],[x,0,98]],mint,2.15,true)
   volume(sel,[566,13,0,46,18,45],violet,.17,true)
   pins.push(label('能源候选 · 未建',[566,13,0],20,-67,violet))
  }
 }
 line(add,points,0xfa86ad,1.34,true)
 return {view:cam([330,0,0],[.51,.53,1],719,393,pins),frame:s=>add.visible=s.extra}
}
function ring(g,k){
 const aft=k===1,sets=[],extra=group(g),colors=[mint,blue,gold,violet]
 for(let j=0;j<2;j++){
  const r=97+4*j,area=group(g);sets.push(area)
  for(let i=0;i<48;i++){
   const type=allocation(aft,j,i),code=k===2&&type==='Q'?'F':type
   const c=category[code][1],a=(i-.5)*rad
   ann(area,c,0,r-2.94,r,16,a+.006,rad-.012)
   for(const d of sg)ann(area,c,8.15*d,r-2.82,r-.53,.24,a+.012,rad-.024,true)
   ann(area,steel,0,r+.06,r+.39,16,a+.005,rad-.01)
   if(!aft&&code==='H'){
    for(const d of sg)for(let z=0;z<4;z++){
     const b=a+.021+z*.029
     const el=box(area,white,d*4.8,(r-3.04)*Math.cos(b),(r-3.04)*Math.sin(b),4.65,.3,2.4)
     el.rotation.x=b
    }
   }
   if(code==='Q')ann(area,gold,0,r-3.99,r-3,15.5,a+.004,rad-.008,true)
  }
  for(const d of sg)hoop(area,edge,d*8.15,r,.33)
  pack(area)
 }
 for(let i=0;i<8;i++){
  const a=group(extra);a.rotation.x=i*pi/4
  box(a,steel,0,56,0,10,67,5)
  line(a,[[0,21,0],[0,92,0]],mint,.8,true)
  box(a,edge,0,90,0,12,6,11)
 }
 tube(extra,navy,[-15,0,0],[15,0,0],24,false,48)
 for(const d of sg)hoop(extra,orange,15*d,19,1.3)
 const pins=aft?[label('种植 · 36 段',[5,74,67],52,-32,mint),label('食品与水气',[0,-71,71],42,43,gold),label('生产与预留',[0,75,-65],-53,-45,violet)]:
 ['A  /  80 人','B  /  80 人','C  /  80 人','D  /  80 人'].map((t,i)=>{const a=i*pi/2+pi/4,y=Math.cos(a),z=Math.sin(a);return label(t,[0,98*y,98*z],-62*Math.sign(z),-48*Math.sign(y),colors[i])})
 return {view:cam([0,0,0],[1,.29,.62],340,244,pins),frame:s=>{
  extra.visible=s.extra
  sets.forEach((a,i)=>a.position.x=(i?1:-1)*s.time*.67)
 }}
}
function hall(g,k,id){
 const isHome=id==='home',extra=group(g)
 if(isHome)house(g,k);else commons(g,k)
 volume(extra,[0,.65,0,11.98,1.3,4.5],mint,.14,true)
 for(const d of sg){
  if(isHome){
   volume(extra,[0,.75,d*7.62,12,1.5,.75],violet,.19,true)
   const n=k===1?3:4
   for(let i=0;i<n;i++)volume(extra,[-6+(i+.5)*12/n,1.15,d*2.32,1.2,2.3,.22],blue,.19,true)
  }else volume(extra,[0,.64,d*2.83,10.7,1.25,.93],gold,.12,true)
 }
 const pins=isHome?[label(k===1?'4 × 5 m':'3 × 5 m',[-4.5,.51,-5.4],-44,-41,gold),label('4.5 m 主廊',[-4.8,0,0],-75,33,mint),label('设备带',[3,.5,7.5],65,44,violet)]:
 [label(k===1?'交班席':'四人桌',[-4.45,.86,-4.9],-38,-65,gold),label('担架直行带',[4.9,0,0],75,-34,mint),label('侧向候位',[-3,.4,2.87],-67,44,blue)]
 return {view:cam([0,.72,0],[.48,1.16,.67],23.1,18.7,pins),frame:s=>extra.visible=s.extra}
}
function shafts(g){
 for(const d of sg){
  const z=d>0?4.5:-4.55
  box(g,navy,100,15,z,3.98,33.5,4)
  for(const a of sg)box(g,d>0?gold:blue,100+1.82*a,15,z+2.05,.17,33.52,.13,true)
  for(let j=0;j<11;j++)box(g,edge,100,1.5+j*3,z+2.04,4,.17,.11)
 }
}
function section(g,k){
 const shell=group(g)
 fitted(shell,[91,18,0,46,49,72],['body'],.145)
 const setup=group(g),b=fit[[2,0,1][k]],hot=k?red:mint
 for(const h of fore){
  line(setup,h.wire,h.i?violet:gold,.235,true)
  box(setup,red,h.terminal,26,7.7*h.d,.66,4.8,.66)
 }
 shafts(setup)
 box(setup,navy,90.5,28,0,23,.24,18)
 for(const d of sg){
  box(setup,edge,90.5,30,9*d,23,3.9,.16)
  box(setup,orange,90.5,31.72,9.13*d,23,.18,.12)
 }
 for(let j=-3;j<=3;j++)box(setup,steel,79,30,j*2.95,.26,3.9,.14)
 volume(setup,[90.5,30,0,23,3.8,18],blue,.13)
 box(setup,steel,b[0],b[1]-1.95,0,b[3],.16,b[5])
 for(const d of sg)for(let i=0;i<4;i++){
  const x=b[0]-4+i*2.3
  box(setup,navy,x,b[1]-1,d*4.9,1.7,1,.88)
  box(setup,hot,x,b[1]-.47,d*4.9,1.46,.66,.18,true)
 }
 for(const d of sg)box(setup,hot,b[0],b[1]-1.7,d*(b[5]/2-.09),b[3],.16,.16,true)
 box(setup,steel,101,0,0,28,3.5,3.66)
 const probe=volume(g,b,hot,.123,true)
 const pins=[label('02 · 舰桥',[84,31,4],-78,-52,blue),label(k?'冲突区':'01 · 任务层',[b[0]-3,b[1],6],-83,43,hot),label('主梯与应急井',[100,9,4],78,49,white),label('Z / A 线束',[94,22,-12.5],122,-50,violet)]
 return {view:cam([92,16,0],[-.54,.49,1],69,53,pins),frame:s=>{
  probe.scale.set(...b.slice(3).map(x=>x+2*s.time));shell.visible=s.extra
  const c=s.time>=3?red:s.time>2.5?gold:hot
  probe.children.forEach(o=>o.material.color.setHex(c))
 }}
}
function command(g,k){
 deck(g,k)
 const extra=group(g),small=k===1,old=k===2,y=old?28.4:0,x=old?90.5:0
 if(old)g.children[0].position.x-=90.5
 const r=small?2.34:3.05
 for(const d of sg){
  volume(extra,[0,y+.53,d*r,small?11.9:18,1.06,1.26],mint,.14,true)
  volume(extra,[0,y+.7,d*(small?4.5:5.4),small?10:16,1.4,1.7],gold,.10,true)
 }
 const pins=small?[label('任务桌',[-1,1.6,0],-55,-54,blue),label('两班交接',[1,1,4.73],26,54,mint),label('候选前室',[6.42,1,-3.2],58,-37,gold)]:
 [label('舰首视窗',[-11,y+2,0],-45,-58,blue),label('舰长席',[1,y+.95,0],46,50,gold),label('指挥投影',[-4.5,y+1.54,0],-6,-73,mint)]
 return {view:cam([0,y+1,0],[.73,1.07,1],small?24:34,small?17.3:23,pins),frame:s=>extra.visible=s.extra}
}
function passage(g,k){
 const extra=group(g),moving=group(g)
 for(const b of [[90.5,30,0,23,3.8,18],fit[2],[108,0,0,26,3.7,4.6]]){
  volume(g,b,steel,.17)
  box(g,steel,b[0],b[1]-1.89,0,b[3],.16,b[5])
  for(const d of sg)box(g,edge,b[0],b[1]-1.78,d*(b[5]/2-.07),b[3],.15,.15)
 }
 for(const d of sg){
  const z=d>0?4.5:-4.55
  volume(g,[100,15,z,4,33.6,4.05],d===1&&k?red:edge,.09)
  for(const y of [0,17,30])box(g,navy,100,y-1.77,z,4,.15,4)
  volume(g,[97.5,17,z,5,3.1,2.42],gold,.21)
  for(const y of [0,30])line(g,[[100,y,z],[100,y,0]],steel,.22)
 }
 const v=4.5,w=-4.55
 const a=[[114,0,0],[100,0,0],[100,0,v],[100,17,v],[94,17,v],[100,17,v],[100,30,v],[100,30,0],[90,30,0]]
 const b=[[90,30,0],[100,30,0],[100,30,w],[100,17,w],[94,17,w],[100,17,w],[100,0,w],[100,0,0],[114,0,0]]
 const path=k?b:a,color=k?blue:mint
 if(k!==2)line(g,path,color,.24,true)
 else{
  volume(g,[100,0,0,7,4.8,15],red,.34,true)
  for(const y of [17,30])ball(g,gold,[90,y,0],.62,true)
 }
 volume(extra,[100,0,0,6,4,14],red,.16,true)
 box(extra,orange,87,29.1,2.65,1.37,1.8,.82)
 if(k)volume(g,[100,15,4.5,4.2,4.1,4.24],red,.29,true)
 const dot=ball(moving,white,[0,0,0],.58,true)
 const curve=new T.CurvePath()
 for(let i=1;i<path.length;i++)curve.add(new T.LineCurve3(new T.Vector3(...path[i-1]),new T.Vector3(...path[i])))
 const pins=[label('02 指挥',[86,30,2],-52,-49,white),label('01 任务',[84,17,2],-68,37,gold),label('X100 汇合点',[100,0,0],65,56,red),label('L01-B',[100,23,w],62,-45,blue)]
 return {view:cam([97,14,0],[.62,.43,1],68,56,pins),frame:s=>{extra.visible=s.extra;dot.visible=k!==2;dot.position.copy(curve.getPoint(s.time/100))}}
}
function support(g,k){
 const boxes=[],extra=group(g)
 for(let i=0;i<48;i++){
  const t=allocation(true,0,i)
  ann(g,category[t][1],-9,9,10,1.68,i*rad,rad-.017)
  if(t==='F')ann(extra,violet,-9,10.2,10.8,1.9,i*rad,rad-.016,true)
 }
 for(let i=0;i<8;i++){
  const a=i*pi/4
  tube(g,steel,[-9,0,0],[-9,9*Math.cos(a),9*Math.sin(a)],.17)
 }
 tube(g,edge,[-10,0,0],[-7.8,0,0],1.81)
 const colors=[blue,mint,gold,red],pins=[]
 for(let i=0;i<4;i++){
  const x=4.6*i-2.65
  tube(g,navy,[x,-6.6,0],[x,-5.8,0],1.91,false,32)
  tube(g,pane(colors[i],.14),[x,-5.8,0],[x,5.2,0],1.71)
  for(let j=0;j<6;j++)tube(g,edge,[x,-5.72+j*2.16,0],[x,-5.62+j*2.16,0],1.73,false,32)
  tube(g,steel,[x,5.23,0],[x,5.58,0],1.83,false,32)
  const f=group(g,x,-5.7,0)
  tube(f,colors[i],[0,0,0],[0,10.82,0],1.53,true,32);boxes.push(f)
  const pct=['净补水','供氧','干粮','固废'][i]
  pins.push(label(pct,[x,5.44,0],6,i%2?-47:-65,colors[i]))
  volume(extra,[x,-.23,0,3.94,12.83,3.95],violet,.07)
 }
 return {view:cam([0,0,0],[.53,.29,1],38,23.8,pins),frame:s=>{extra.visible=s.extra;let q=read(s);boxes.forEach((e,i)=>e.scale.y=i?q.n/320:q.net/3840)}}
}
export function make(world,id){
 const root=group(world),cache=[]
 let active
 return {root,set(s){
  if(!cache[s.mode]){
   const g=group(root),obj=({map,ring,home:hall,mess:hall,fit:section,deck:command,route:passage,life:support})[id](g,s.mode,id)
   cache[s.mode]={g,...obj}
  }
  active=cache[s.mode];cache.forEach(q=>q.g.visible=q===active)
  return active.view
 },frame:s=>active.frame(s)}
}
