import {levels,centres,hoists,prefix,label,commissioned} from './hangars.js'
import {activeSides,deckName} from './hangarCrew.js'
import {group,part,pane,board} from './hangarModel.js'

const ice=0x81e2f2,ochre=0xf88737,white=0xc0ced4,silver=0x7f96ac,blue=0x2a485b,navy=0x122537,steel=0x41596a,red=0xcd4624
const face=d=>d>0?Math.PI:0
function car(root,x,d,i){
 const id=prefix(d)+(i?' / 备用梯':' / 主梯')
 const shaft=group(root,id),z=4.4*d
 if(i){shaft.scale.z=.85;shaft.position.z=d*.34}
 part(shaft,'压力井 / 固定门座',p=>{
  p.box(steel,x,43.95,z,3.94,.72,4.15)
  // Low-profile side guides. A separate 48 mm sill remains above the
  // uninterrupted roof of K01. No lift pit protrudes into the cargo line.
  p.box(steel,x,-1.806,z,3.94,.048,4.15)
  for(const k of [-1,1]){
   p.box(blue,x+1.86*k,20.75,z,.25,45.08,4.12)
   p.box(silver,x+1.98*k,22,z,.17,42,.9)
   p.box(ochre,x+1.63*k,21.1,z,.12,44.6,.4)
   p.box(white,x+1.49*k,0,2.34*d,1,3.65,.3)
   p.box(i?ice:ochre,x+k*1.07,0,2.12*d,.14,3.48,.14)
   p.box(steel,x+1.68*k,1.16,2.13*d,.38,.76,.19)
   const walls=k===-1?[[1.765,43.9]]:[[-1.79,26.735],[30.265,39.735],[43.265,43.9]]
   for(const [lo,hi] of walls)p.box(blue,x,(lo+hi)/2,(4.4+k*1.99)*d,3.6,hi-lo,.16)
   for(const sign of [-1,1])p.box(blue,x+sign*1.53,21.01,(4.4+k*1.99)*d,.69,45.6,.18)
  }
  p.box(navy,x,1.43,2.14*d,3.32,.64,.24)
  // 06 · stationary flush sill plates. Work in the actual shaft frame, so
  // both edges meet the moving floor without extending into the lift well.
  const local=z=>i?(z-.34)/.85:z
  for(const h of [0,...levels]){
   const a=h?6.17:local(1.2),b=h?local(i?5.74:6.36):2.63
   const mid=d*(a+b)/2
   p.box(steel,x,h-1.736,mid,h?2.37:1.98,.072,b-a)
   for(const k of [-1,1])p.box(ice,x+.225*k,h-1.698,mid,.026,.004,b-a)
  }
 })
 // The shaft is enclosed between landings, with a clear threshold on the
 // inboard side at the keel and on the outboard side at each hangar floor.
 board(shaft,id,x,1.42,d*1.99,3.14,face(d))
 const panels=[]
 for(const h of [0,...levels]){
  const outer=h!==0?1:-1
  const zDoor=(4.4+outer*1.97)*d
  const door=part(shaft,'层门 / '+deckName(h),p=>{
   for(const k of [-1,1]){
    p.box(steel,x+.63*k,h,zDoor,1.245,3.53,.15)
    p.box(white,x+.64*k,h,zDoor,1.14,3.42,.18)
    p.box(ochre,x+.27*k,h,zDoor,.13,3.43,.19)
    p.box(blue,x+.68*k,h+.15,zDoor,.71,.82,.22)
   }
  })
  panels.push({h,door})
 }
 const cabin=part(shaft,'轿厢',p=>{
  for(const k of [-1,1]){
   p.box(steel,x,1.736*k,z,3.24,.072,3.54)
   p.box(ice,x+.225*k,-1.698,z,.026,.004,3.54)
   p.box(ochre,x,-1.698,z+.75*k,1.15,.004,.023)
   p.box(navy,x+1.54*k,0,z,.16,3.42,3.6)
   p.box(white,x+1.42*k,.11,z,.14,2.73,3.54)
   p.box(ice,x+k,1.66,z,.21,.06,3.48)
   p.box(ochre,x+k,-1.68,z,.07,.02,3.48)
   p.box(silver,x+1.34*k,-.58,z,.08,.08,3.34)
   p.box(blue,x+1.3*k,.15,z,.2,1.07,.68)
   for(let j=-1;j<=1;j++)p.box(j===0?ochre:ice,x+1.19*k,.1+j*.27,z,.04,.12,.48)
  }
 })
 return c=>{
  cabin.position.y=c.y
  for(const {h,door} of panels){
   const gate=c.y===h?c.gate:0
   door.visible=gate<1
   door.scale.y=Math.max(.001,1-gate)
   door.position.y=(h+1.765)*gate
  }
 }
}
function branch(hall,d,x,y,i){
 const stripe=i?ice:ochre,z=n=>n*d,end=i?41:33,depth=end-(i?5.74:6.36),middle=end-depth/2
 part(hall,'人员桥 / '+(i?'撤离':'登艇'),p=>{
  for(const k of [-1,1]){
   p.box(steel,x,y+1.84*k,z(middle),4.03,.28,depth)
   p.box(ice,x+.85*k,y+1.68,z(middle),.12,.07,depth)
   p.box(stripe,x+1.08*k,y-1.684,z(middle),.079,.017,depth)
   p.box(blue,x+1.94*k,y-1.39,z(middle),.19,.95,depth)
   p.box(blue,x+1.94*k,y+1.45,z(middle),.19,.87,depth)
   p.box(silver,x+1.78*k,y-.87,z(middle),.12,.12,depth)
   p.box(white,x+1.99*k,y-.03,z(middle),.15,1.92,1.18)
   for(let j=7;j<=end+.1;j+=3){
    p.box(steel,x+k*1.87,y,z(j),.37,3.62,.29)
    p.box(silver,x+1.64*k,y,z(j),.14,3.3,.26)
    p.box(stripe,x+1.54*k,y-.32,z(j),.06,.97,.16)
    if((j-7)%9===0)p.box(white,x,y-1.67,z(j),1.5,.029,.17)
   }
  }
  p.box(navy,x,y+1.3,z(6.73),3.54,.75,.35)
  p.box(navy,x,y+1.31,z(end-.27),3.82,.78,.23)
 })
 for(const k of [-1,1])pane(hall,x+k*1.92,y,z(middle),.08,2,depth)
 board(hall,(i?'备用梯':'主梯')+' · 主轴',x,y+1.33,z(6.94),3.2,face(-d),'#87ecff')
 board(hall,prefix(d)+' / '+deckName(y)+'机库',x,y+1.3,z(end-.47),3.36,face(d))
}
function lobby(hall,d,y){
 const z=n=>n*d,x=hoists[0]
 part(hall,'候船厅 / 独立通风与救护柜',p=>{
  for(const k of [-1,1]){
   p.box(steel,x,y+1.84*k,z(37),11.02,.28,8.1)
   p.box(white,x+5.48*k,y,z(37),.21,3.76,8.15)
   p.box(white,x+3.66*k,y,z(33),3.61,3.7,.22)
   p.box(ice,x+3*k,y+1.64,z(37),.39,.11,7.86)
   p.box(ochre,x+1.08*k,y-1.68,z(37),.1,.018,8.03)
   for(let j=-1;j<=1;j++){
    p.box(blue,x+4.86*k,y-1.3,z(37.8+1.17*j),.85,.44,1.11)
    p.box(silver,x+5.23*k,y-.72,z(37.8+1.17*j),.19,.87,1.08)
    p.box(ochre,x+5.09*k,y-.48,z(37.8+1.17*j),.14,.07,.97)
   }
   p.box(navy,x+3.31*k,y,z(33.42),1.94,3.34,.82)
   p.box(k>0?red:blue,x+3.31*k,y,z(33.9),1.67,2.88,.14)
   p.box(ice,x+3.31*k,y+.55,z(34.01),1.23,.057,.14)
  }
 })
 for(const k of [-1,1])board(hall,k>0?'救护':'消防',x+k*3.31,y+.15,z(34.02),1.39,face(-d))
}
function gallery(hall,d,y){
 const z=n=>d*n,set=commissioned.filter(b=>b.d===d&&b.y===y)
 const portals=[]
 part(hall,'密封观察廊 / '+deckName(y),p=>{
  for(const k of [-1,1]){
   p.box(blue,316,y+1.84*k,z(43.5),101.1,.28,5.1)
   p.box(ice,316,y+1.67,z(43.5+1.21*k),100.7,.065,.16)
   p.box(ice,316,y-1.68,z(43.5+k*1.32),100.7,.018,.06)
   p.box(white,316+50.47*k,y,z(43.5),.29,3.72,4.95)
  }
  for(const [a,b] of [[265.5,301.46],[305.34,319.05],[329.95,366.5]]){
   p.box(silver,(a+b)/2,y,z(41),b-a,3.68,.18)
   p.box(blue,(a+b)/2,y,z(41.11),b-a,.54,.07)
   p.box(ochre,(a+b)/2,y-.64,z(41.12),b-a,.064,.09)
  }
  for(let i=0;i<34;i++){
   const u=266+i*3
   p.box(steel,u,y-1.689,z(43.5),.044,.02,4.72)
   if(!((u>318&&u<331)||(u>300&&u<307)))p.box(blue,u,y,z(41.22),.22,3.7,.32)
  }
  for(const x of centres){
   if(!set.some(b=>b.x===x))p.box(navy,x,y,z(46),16.9,3.7,.27)
   else{
    p.box(navy,x,y+1.27,z(45.85),3.7,.81,.29)
    for(const k of [-1,1]){
     p.box(ochre,x+1.52*k,y-.26,z(45.67),.14,2.83,.2)
     p.box(ochre,x+k*1.07,y-1.669,z(44.63),.08,.02,2.65)
    }
   }
  }
 })
 board(hall,'机务值班台  /  '+label(d),285.5,y+.54,z(41.31),2.43,face(-d),'#87ecff')
 for(const x of hoists)board(hall,x===hoists[0]?'主梯   324.5':'备用梯   303.4',x,y+1.29,z(41.37),3.35,face(-d),'#87ecff')
 for(const b of set){
  board(hall,b.id+'  /  '+deckName(b.y),b.x,y+1.28,z(45.61),3.32,face(d))
  const barrier=part(hall,b.id+' / 隔离屏',p=>{
   p.box(blue,b.x,y,z(46.03),3.18,3.52,.16)
   for(const k of [-1,1]){
    p.box(silver,b.x+k*.83,y,z(45.91),1.51,3.41,.13)
    p.box(ochre,b.x+k*.17,y,z(45.8),.16,3.36,.13)
   }
  })
  const sign=board(hall,'请勿通行',b.x,y,z(45.67),2.58,face(d))
  portals.push({b,barrier,sign})
  for(const k of [-1,1])pane(hall,b.x+k*5.36,y,z(46.26),4.21,3.56,.12)
 }
 return (s,f)=>{for(const {b,barrier,sign} of portals)barrier.visible=sign.visible=!s?.parked||b!==s.home||!f.locked}
}
export function crewModel(parent){
 const root=group(parent,'密封交通 / 主梯与疏散梯'),elevators=[],barriers=[]
 for(const d of activeSides){
  const side=group(root,label(d)+' / 两层人员交通')
  for(const [i,x] of hoists.entries())elevators.push({d,x,sync:car(side,x,d,i)})
  for(const y of levels){
   for(const [i,x] of hoists.entries())branch(side,d,x,y,i)
   lobby(side,d,y)
   barriers.push(gallery(side,d,y))
  }
 }
 root.traverse(o=>o.layers.enable(1))
 return {root,move(cars){for(const e of elevators)e.sync(cars.find(c=>c.d===e.d&&c.x===e.x))},
  sync(desk,f){for(const update of barriers)update(desk?.s,f)}}
}
