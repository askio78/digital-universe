import * as D from './design.js'
import {T,group,box,pack,line,volume,cam,disc,mark,tech,label,stencil,blue,mint,orange,gold,white,ink,navy,steel,edge,violet,red,dark,track,pi,tau,sides,stern,full,machinery,conduit,moduleBay,partition,p3,hatch,thermal,watch,sail} from './model.js'
import {make as previous} from '../apollo-204/scenes.js'
import {points} from '../../olympus/crossLine.js'
const show=(g,x,c=gold,a=.095)=>volume(g,x,c,a,true)
function retrofit(g,extra){
 for(const d of sides)show(extra,D.pod(d),d===1?gold:blue)
 show(extra,[566,13,0,46,20,4.95],violet)
}
function ship(g,k,id){
 const all=id==='map',extra=group(g),cut=!all&&k===0
 const aim=all?cam([332,0,0],[.33,.77,1],728,354):cam([567,5,0],[.54,1.56,1.16],259,168)
 let move,clip,legacy
 if(k===2){
  legacy=previous(g,all?'map':'array')
  legacy.set({mode:0})
  legacy.root.traverse(o=>{if(o.isMesh&&o.material.opacity===.94){o.material=o.material.clone();o.material.opacity=1;o.material.transparent=false;o.material.depthWrite=true;if(!all)o.material.clippingPlanes=[new T.Plane(new T.Vector3(1,0,0),-449)]}})
  if(!all){aim.target=[551,9,0];aim.width=333;aim.height=245}
 }else{
  if(all)full(g);else clip=stern(g,cut)
  if(cut){
   partition(g)
   for(const d of sides)moduleBay(g,d)
   p3(g);watch(g)
  }
  for(const d of sides)hatch(g,d)
  thermal(g)
  move=sail(g)
 }
 if(all){
  line(extra,points,track,1.43,true)
  points.forEach(p=>mark(extra,track,p,2.87))
  if(k!==2)retrofit(g,extra)
  aim.tags=[label('R01　生活环',[201,42,91],-52,60,mint),label('R02　后环',[431,84,50],-49,-56,white),label('母港 C',[316,-82,0],58,57,violet),
   label(k===2?'2.04 · 外挂':'舰尾动力段',[567,-4,32],48,64,gold)]
 }else if(k===2){
  aim.tags=[label('原Ⅰ舱',[479,1,59],-56,56,gold),label('原Ⅱ舱',[479,1,-59],52,-58,blue),label('现役动力舱',[570,28,0],56,52,white)]
 }else{
  retrofit(g,extra)
  aim.tags=cut?[label('Ⅰ 舱　+Z',[562,19,13],-41,82,gold),label('Ⅱ 舱　−Z',[571,19,-13],57,-77,blue),label('采能座 · 收拢',[516,38,0],-42,-58,white),label('三联推进器',[635,30,1],60,62,white)]
    :[label('采能座',[516,35,0],-46,-57,blue),label('检修盖',[590.5,36,12.5],48,-65,gold),label('原散热阵列',[555,12,41],-28,65,white)]
 }
 return {view:aim,frame(s){
  extra.visible=s.extra
  if(legacy){legacy.frame({...s,mode:0,extra:s.extra});return}
  move(cut?0:s.time);clip?.(cut?44-.411*s.time:52)
 }}
}
function fit(g,k){
 const extra=group(g),machines=group(g),ghost=group(g)
 const q=D.candidate(1,k),x=q[0]-23
 for(const [func,color]of [[D.outer,white],[D.inside,edge]]){
  const pts=D.outline(x,func)
  for(let i=0;i<8;i++){
   const a=pts[i],b=pts[(i+1)%8]
   line(g,[a,b],color,func===D.outer?.45:.22,true)
   line(g,[[x-14,a[1],a[2]],a],steel,.21)
  }
  const rear=pts.map(p=>[p[0]-14,p[1],p[2]])
  line(g,[...rear,rear[0]],steel,.23)
 }
 for(const d of sides){
  const c=k?red:d>0?gold:blue,z=q[2]*d
  box(g,navy,x-7,q[1],z,13.5,18,20)
  for(let j=-3;j<=3;j++)box(g,steel,x-.24,q[1]+j*2.49,z,.4,2.15,19.8)
  disc(g,ink,x,q[1],z,8.17,.52)
  disc(g,c,x+.29,q[1],z,7.17,.4,true)
  disc(g,navy,x+.55,q[1],z,6.7,.4)
  for(let j=0;j<14;j++){
   const a=j*tau/14
   box(g,j%3===0?orange:white,x+.94,q[1]+5.53*Math.cos(a),z+5.53*Math.sin(a),.62,1.73,1.52).rotation.x=a
  }
  disc(g,ink,x+1,q[1],z,4,.53)
  disc(g,c,x+1.25,q[1],z,2.68,.58,true)
  volume(g,[x-6.75,q[1],z,13.5,18,20],c,.06,true)
  box(machines,navy,x-6,-9,11*d,11,10,10)
  disc(machines,steel,x,-9,11*d,4.5,1)
  disc(machines,blue,x+.46,-9,11*d,3.22,.42,true)
  disc(machines,navy,x+.92,-9,11*d,2.86,.61)
  box(machines,steel,x-6,-9,d*22,11,8,6)
  for(let j=-2;j<=2;j++)box(machines,orange,x-.45,-9+j*1.45,d*22,.42,.36,5.8)
 }
 const margins=sides.map(d=>volume(ghost,[x-6,q[1],q[2]*d,15,18,20],k?red:violet,.09,true))
 const hall=[x-6,0,8,12,3.7,3.6]
 volume(g,hall,mint,.37,true);box(g,edge,x-6,-1.69,8,12,.28,3.55)
 const view=cam([x-3,k===2?5:0,0],[1,.061,.063],k===1?123:111,k===2?95:85,
  [label('Ⅰ 舱',[x,q[1],q[2]],-57,-41,k?red:gold),label('Ⅱ 舱',[x,q[1],-q[2]],55,-41,k?red:blue),label('P3 检修廊',[x,0,8],-80,56,mint),label('原壳轮廓',[x,-18,-29],49,56,white)])
 return {view,frame(s){extra.visible=s.extra;machines.visible=s.extra;margins.forEach(m=>m.scale.set(15+s.time*2,18+s.time*2,20+s.time*2))}}
}
function collector(g,k){
 const extra=group(g),move=sail(g,k)
 volume(extra,D.rising,violet,.11);volume(extra,D.swept,blue,.065)
 const view=cam([516,54,0],[.38,1.39,.97],162,129,[
  label('升降与收纳座',[516,32,0],-66,49,white),label('十二分区',[512,64,-27],-50,-53,blue),
  label(k===2?'卡滞停送':k===1?'配对停送':'独立电路',[k===2?543:565,64,0],32,-57,k?red:gold)])
 return {view,frame(s){extra.visible=s.extra;move(s.time)}}
}
function solar(g,k){
 const extra=group(g),old=group(g,-81,64,0),next=group(g,-473,0,0),move=sail(next),arrows=group(g)
 move(100)
 const b=group(old)
 for(const d of sides){
  for(let j=0;j<8;j++)for(let m=0;m<4;m++){
   const z=(4+j*6.8)*d,x=(m-1.5)*10.75
   box(b,steel,x,0,z,10.65,.34,6.55)
   box(b,0x75522f,x,.23,z,10,.16,6,true)
   for(let i=-4;i<=4;i++)box(b,gold,x+i,.34,z,.06,.025,6,true)
   for(let i=-2;i<=2;i++)box(b,gold,x,.34,z+i,10,.03,.052,true)
  }
 }
 box(b,white,0,0,0,45,1.26,1.25)
 pack(b)
 for(const x of [-81,43]){
  volume(extra,[x,64,0,x<0?44:120,.7,x<0?110:120],violet,.048)
  for(const z of [-27,0,27]){
   const q=group(arrows,x,64,z)
   line(q,[[0,2,0],[0,43,0]],gold,.31,true)
   for(const d of sides)line(q,[[0,2,0],[d*2,7,0]],gold,.33,true)
  }
 }
 const shadow=group(g)
 const covers=[[-81,44,112],[43,120,120]].map(([x,w,h])=>({x,w,m:volume(shadow,[x,66,0,w,.55,h],dark,.81,true)}))
 const view=cam([-2,64,0],[.012,2.44,1],253,164,[label('旧双翼 · 3,840 m²',[-81,64,-33],0,-61,gold),label('分瓣帆 · 9,772 m²',[43,64,-45],0,-43,blue)])
 return {view,frame(s){
  extra.visible=s.extra;arrows.visible=s.extra||k===1;shadow.visible=k===2&&s.time>0
  for(const h of arrows.children){h.rotation.z=k===1?-s.time*pi/180:0;h.scale.y=k===0?1/s.time:1}
  for(const {x,w,m}of covers){m.position.x=x-w*(1-s.time/100)/2;m.scale.x=w*s.time/100}
 }}
}
function heat(g,k){
 const extra=group(g)
 stern(g);thermal(g,k,extra)
 const plumes=[]
 for(const d of sides)if(!k||d<0)for(let j=0;j<6;j++){
  const [x,y,z]=D.panel(d,j*2+1)
  plumes.push(conduit(g,[[x,y-.92,z],[x,y-13,z]],gold,.63))
 }
 const view=cam([565,-12,0],[.36,-1.8,1],260,170,[
  label(k?'Ⅰ 侧隔离':'Ⅰ 侧辐射带',[522,-32,10],-53,-53,k?red:gold),
  label('Ⅱ 侧辐射带',[574,-36,-11],57,59,gold),label('保留旧热管',[587,-8,41],42,-58,white)])
 return {view,frame(s){extra.visible=s.extra;plumes.forEach((fn,i)=>fn(((s.time-345)/1.2+i*19)%100))}}
}
function access(g,k){
 const extra=group(g),people=[]
 watch(g,k)
 const wall=group(g)
 for(const x of [539,540])box(wall,navy,x,12,0,.34,12,44)
 for(const d of sides){
  for(const block of D.paths(d))volume(extra,block,violet,.06)
  volume(g,[545,13,d*12.5,4,18,20],gold,.125)
  const road=D.walk(d,k),walk=conduit(g,road,k===2?red:k?blue:mint,.37),p=tech(g,d>0?2:11,534,10.46,12.5*d)
  people.push(t=>{
   const u=walk(t),v=walk(t+.16)
   p.root.position.set(u.x,u.y-1.43,u.z)
   p.root.rotation.y=Math.atan2(v.x-u.x,v.z-u.z)
   p.pose(k===2||Math.abs(v.y-u.y)>.002?'stand':'walk',t*.28)
  })
 }
 const view=cam([524,7,0],[-.46,1.5,1],73,54,[
  label('X510 · 备梯',[510,11,0],-47,-46,k===2?red:blue),label('X524 · 主梯',[524,12,0],-15,-76,k?red:mint),
  label('Ⅰ 侧值守室',[534,12,13],51,54,mint),label('现役主轴',[509,0,0],-45,46,white)])
 return {view,frame(s){extra.visible=s.extra;people.forEach(f=>f(s.time))}}
}
function service(g,k){
 const extra=group(g)
 if(k===2){
  const b=machinery(g);p3(g)
  for(const d of sides){
   show(g,[593,-9,11*d,9,8,8],violet,.23)
   show(extra,D.pod(d),gold,.062)
  }
  const view=cam([562,-6,0],[.29,1.18,1],119,71,[label('G1 / G2',[549,-9,-11],-57,-52,gold),label('PM-X1',[593,-9,11],47,47,violet),label('PM-X2',[593,-9,-11],45,-59,violet)])
  return {view,frame(s){extra.visible=s.extra; b.rotation.x=(s.time-55)*.004}}
 }
 if(k===1){
  watch(g);p3(g)
  for(const x of [539,540]){volume(g,[x,13,0,.55,26,52],edge,.27);line(g,[[x,0,26],[x,26,26],[x,26,-26],[x,0,-26]],edge,.38)}
  const dots=[]
  for(const d of sides){
   const z=12.5*d
   moduleBay(g,d)
   show(extra,[540,12,z,7,1,1],red,.28)
   dots.push(conduit(g,[[536,12,z],[544,12,z]],mint,.55,true))
  }
  const view=cam([542,12,0],[-.58,1.5,1],100,66,[label('前置值守',[534,12,12.5],-46,52,mint),label('密封穿线',[540,12,-12.5],-54,-46,red),label('双舱隔离',[558,14,0],49,38,gold)])
  return {view,frame(s){extra.visible=s.extra;dots.forEach(f=>f(s.time))}}
 }
 const goods=group(g)
 for(const d of sides){
  moduleBay(g,d);hatch(g,d,true)
  const z=12.5*d
  volume(g,[590.5,25,z,4,24,5],blue,.09)
  show(extra,D.cutout(d),violet,.16)
  box(goods,white,590.5,13,z,2.4,3,2.4)
  box(goods,orange,590.5,13.6,z,2.42,.58,2.42)
  for(const i of sides)line(goods,[[590.5+i,14.5,z],[590.5,18.5,z],[590.5,53,z]],gold,.087,true)
 }
 for(const func of [D.inside,D.outer]){
  for(const x of [584,593])line(g,D.outline(x,func).slice(0,2),edge,.14)
  for(const x of [584,593]){
   const h=func(x)[0]
   line(g,[[x,h,-22],[x,h,22]],edge,.32)
  }
  for(const d of sides)line(g,[[584,func(584)[0],d*22],[593,func(593)[0],d*22]],edge,.32)
 }
 for(let i=0;i<4;i++)box(g,steel,570+5*i,35,0,2,10,34).rotation.z=-.24
 partition(g)
 const view=cam([575,23,0],[1.14,.78,1],93,73,[label('舰背原肋板',[576,38,0],-47,-55,white),label('检修盖',[590.5,35,12.5],54,-53,gold),label('后端转运位',[590.5,13,-12.5],50,51,blue)])
 return {view,frame(s){extra.visible=s.extra;goods.position.y=s.time*.39}}
}
export function make(world,id){
 const root=group(world),cache=[]
 let active
 return {root,set(s){
  if(!cache[s.mode]){
   const g=group(root),obj=({stern:ship,fit,sail:collector,sun:solar,heat,access,service,map:ship})[id](g,s.mode,id)
   cache[s.mode]={g,...obj}
  }
  active=cache[s.mode];cache.forEach(q=>q.g.visible=q===active)
  return active.view
 },frame:s=>active.frame(s)}
}
