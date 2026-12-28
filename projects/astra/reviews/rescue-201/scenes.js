import {T,C,group,box,line,tube,pack,pane,volume,ball,mark,cam,title,ann} from '../flow-045/kit.js'
import {fitted} from '../expansion-046/section.js'
import {command,deck,tech,label,pi,path,stencil,color} from '../zeus-050/model.js'
import {bays,gates,boxes,cable,airlock,rescue,condition,budget,clamp,fleet,rises,walls} from './design.js'
import {points} from '../../olympus/crossLine.js'
import {pilot} from '../../olympus/pilotSpec.js'
const {mint,clean:blue,lab:gold,drain:red,white:ice,steel,edge,navy,ink,violet,track}=C
const soft=0x88d4ff,floor=-1.7,mask=boxes(),tag=label,area=volume,go=path
function skin(p,x,z,w,d,c){
 box(p,navy,x,floor-.12,z,w,.22,d)
 const n=Math.ceil(w/1.62)
 for(let j=0;j<n;j++)box(p,steel,x-w/2+w*(j+.5)/n,floor,z,w/n-.032,.041,d-.03)
 for(const k of [-1,1])box(p,c,x,floor+.024,z+k*(d/2-.085),w-.07,.022,.044,true)
}
function axis(g,a,b){
 const p=group(g)
 skin(p,(a+b)/2,0,b-a,4.66,edge)
 for(const d of [1,-1]){
  box(p,mint,(a+b)/2,-1.66,d*1.15,b-a,.024,.052,true)
  const bay=bays[d>0?0:1]
  for(let x=a+.5;x<b;x++){
   if([...gates(bay),bay.xr].some(t=>Math.abs(t-x)<1.65))continue
   box(p,navy,x,-1.47,2.23*d,.974,.49,.2)
   box(p,edge,x,-1.2,2.23*d,.945,.069,.23)
  }
 }
 for(let x=a+1;x<b;x+=3)box(p,ice,x,-1.66,0,1.29,.025,.073,true)
 pack(p)
}
function beam(g,x,c,closed=true){
 for(const s of [1,-1]){
  box(g,navy,x,-.32,s*1.94,.63,2.8,.88)
  box(g,edge,x,-.31,s*1.43,.45,2.78,.19)
  box(g,c,x,-.33,s*1.33,.47,2.69,.053,true)
  for(let j=0;j<4;j++)box(g,steel,x,-1.36+j*.61,s*1.96,.68,.32,.58)
  if(closed){
   box(g,ink,x,-.36,s*.65,.23,2.72,1.3)
   for(const d of [-1,1]){
    box(g,steel,x+.13*d,-.35,s*.71,.047,2.42,.88)
    box(g,c,x+.16*d,-.34,s*.091,.05,2.59,.047,true)
   }
  }
 }
 box(g,steel,x,1.19,0,.62,.37,4.63)
 box(g,c,x,1.39,0,.39,.055,4.58,true)
}
function core(g,b,extend=true){
 const h=deck(g,b.i,{detail:true,people:false})
 if(extend){
  h.root.updateWorldMatrix(true,true)
  const inv=h.root.matrixWorld.clone().invert(),m=new T.Matrix4(),v=new T.Vector3()
  h.root.traverse(o=>{
   if(!o.isInstancedMesh)return
   for(let j=0;j<o.count;j++){
    o.getMatrixAt(j,m)
    v.setFromMatrixPosition(m.clone().premultiply(o.matrixWorld).premultiply(inv))
    if(v.x< -6.84&&v.z>5.17&&v.z<7.88&&v.y<1.03)o.setMatrixAt(j,new T.Matrix4().makeScale(0,0,0))
   }
   o.instanceMatrix.needsUpdate=true
  })
 }
 return h
}
function gate(g,x,z){
 const p=group(g,x,floor,z),slides=[]
 for(const s of [-1,1]){
  box(p,ink,1.017*s,1.24,0,.35,2.51,.35)
  box(p,edge,.9*s,1.17,0,.155,2.36,.43)
  box(p,mint,.812*s,1.15,0,.023,2.31,.44,true)
  for(let j=0;j<3;j++){
   const v=group(p,0,0,(j-1)*.07)
   box(v,steel,0,1.14,0,.266,2.28,.046)
   for(const d of [-1,1]){
    box(v,ink,0,1.14,d*.025,.19,1.91,.005)
    box(v,0x268699,0,1.65,d*.031,.175,.42,.005)
    box(v,mint,0,.96,d*.032,.197,.04,.005,true)
   }
   slides.push(t=>{v.position.x=s*((1-t)*(j+.5)*.26667+t*.95)})
  }
 }
 box(p,navy,0,2.45,0,2.43,.24,.45)
 box(p,mint,0,2.58,0,2.36,.044,.32,true)
 return t=>slides.forEach(f=>f(t))
}
function pod(g,b){
 const p=group(g),{xr:x,d}=b
 skin(p,x,6.5*d,2.5,2.5,mint);skin(p,x,3.86*d,2.4,3.31,mint)
 const first=gate(g,x,4.9*d),second=gate(g,x,2.5*d)
 for(const s of [-1,1]){
  box(p,navy,x+1.15*s,-1.27,d*3.7,.11,.83,2.48)
  box(p,pane(0x70e4ff,.23),x+1.15*s,-.04,d*3.7,.08,1.65,2.35)
  box(p,mint,x+1.15*s,.79,d*3.7,.09,.048,2.35,true)
  box(p,ink,x+1.15*s,-.38,d*5.18,.14,2.66,.15)
  box(p,mint,x+.71*s,-1.65,d*3.7,.046,.026,2.24,true)
 }
 for(const z of [5.5,7.56])box(p,edge,x-1.24*d,-.4,d*z,.12,2.65,.12)
 box(p,navy,x-1.23*d,-1.22,d*6.5,.12,.94,2.5)
 box(p,mint,x-1.23*d,-.75,d*6.5,.121,.055,2.5,true)
 box(p,steel,x,-1.35,7.75*d,2.56,.7,.12)
 const v=group(p,x-.5*d,floor,9.15*d)
 box(v,ink,0,.2,0,1.1,.38,2.38)
 for(const j of [-1,0,1]){
  const z=j*.74
  tube(v,ice,[0,.35,z],[0,1.97,z],.3)
  for(const y of [.44,1.47,1.9])tube(v,y===1.9?mint:steel,[0,y,z],[0,y+.12,z],.314,true)
  tube(v,navy,[0,2,z],[0,2.3,z],.124)
 }
 line(v,[[0,2.25,.8],[0,2.25,-.8],[0,2.25,-1.25*d],[0,1.2,-1.25*d],[0,1.2,-1.44*d]],blue,.066)
 stencil(p,b.id+'3',x,-1.65,d*6.5,1.27,.69,mint)
 pack(p)
 return u=>{first(u?.inner??0);second(u?.outer??0)}
}
function vault(g,b){
 const p=group(g,b.x,0,12.65*b.d),col=color(b.i)
 if(b.i)p.rotation.y=pi
 skin(p,0,0,5.4,2.6,col)
 for(const s of [-1,1])for(const z of [-1,1])box(p,steel,s*2.6,-.42,z*1.19,.16,2.64,.15)
 box(p,navy,0,-.47,0,.15,2.5,2.4);box(p,red,0,.8,0,.17,.053,2.41,true)
 const cell=group(p,-1.24,floor,0),tank=group(p,1.3,floor,0)
 for(let j=0;j<3;j++){
  const y=.46+j*.72
  box(cell,ink,0,y,0,2.07,.66,2)
  box(cell,ice,0,y,.029,1.83,.53,2)
  for(const s of [-1,1]){
   box(cell,steel,.79*s,y,0,.117,.564,2.08)
   box(cell,navy,0,y,s*1.04,1.15,.28,.06)
   for(let i=0;i<6;i++)box(cell,i===5?gold:mint,-.39+i*.15,y,s*1.078,.106,.08,.016,true)
  }
 }
 for(const j of [-1,1]){
  const x=j*.5
  tube(tank,edge,[x,.08,0],[x,2.08,0],.44)
  for(const y of [.31,1.65,2])tube(tank,y===2?blue:navy,[x,y,0],[x,y+.14,0],.475)
  for(let a=0;a<7;a++)box(tank,ice,x-.31+.1*a,1,.45,.037,1,.13)
  tube(tank,steel,[x,2,0],[x,2.42,0],.12)
  line(tank,[[x,2.41,0],[x,2.41,-1.96],[x,1.9,-1.96]],j<0?red:blue,.067)
 }
 line(p,[[-1.83,.68,.35],[-1.83,.89,.35],[-2.3,.89,.35],[-2.3,.12,-1.95]],gold,.05)
 pack(cell);pack(tank)
 return open=>{cell.position.y=floor+(open?1.35:0);tank.position.y=floor+(open?2.25:0)}
}
function split(g,k){
 const extra=group(g),moves=[]
 axis(g,98,163)
 for(const b of bays){
  const {x,xr,d,stop}=b
  core(g,b,k!==1)
  if(k!==1){pod(g,b);vault(g,b)}
  if(k===0){
   const path=[[x,-1.49,6.5*d],[xr,-1.49,6.5*d],[xr,-1.49,0],[stop,-1.49,0]]
   moves.push(go(g,path,mint,.136));mark(g,mint,path.at(-1),.41)
  }else if(k===1)for(const z of gates(b))line(g,[[x,-1.36,6.5*d],[z,-1.36,6.5*d],[z,-1.36,0]],red,.09,true)
  if(k!==1)area(extra,mask[b.id+'-wall'],red,.43)
  area(extra,[x,0,8*d,14,3.6,6],color(b.i),.12)
 }
 if(k!==1)for(const x of walls)beam(g,x,red)
 const len=k===2?61:40
 area(g,[k===2?130.5:132,-.21,0,len,2.88,3],red,.2)
 for(const d of [-1,1])line(g,[[(k===2?130.5:132)-len/2,-1.54,d*1.15],[(k===2?130.5:132)+len/2,-1.54,d*1.15]],red,.113,true)
 for(const x of [122,142])stencil(g,'×    '+(x===122?'FZ':'FA'),x,-1.49,0,4.5,1.3,red)
 return {view:cam([131,0,0],[.32,1.42,1],68,37,[
 tag('Z  宙斯 · X118',[118,1,9],-38,67,gold),tag('A  雅典娜 · X146',[146,1,-9],39,-66,blue),
 tag(k===0?'X100 · 前接应':k===1?'原 Z1 / Z2':'前端封闭',[k===1?114:100,.6,k===1?3.7:0],-47,-48,k===0?mint:red),
 tag(k===0?'X161 · 后接应':k===1?'原 A1 / A2':'后端封闭',[k===1?150:161,.6,k===1?-3.7:0],31,51,k===0?mint:red),
 tag(k===1?'共用前轴':'X112–152 · 隔离段',[132,1,0],-32,-75,red)]),frame:s=>{extra.visible=s.extra;moves.forEach(f=>f(s.time/100))}}
}
function pressure(g,k){
 const extra=group(g),x=k===2?132:k?142:122
 axis(g,107,157)
 for(const b of bays){
  core(g,b);pod(g,b)
  for(const x of [...gates(b),b.xr])area(extra,[x,-.35,3.7*b.d,1.6,2.7,2.4],b.xr===x?mint:blue,.24)
 }
 for(const p of walls)beam(g,p,k===2||Math.abs(p-x)<=10?red:mint,!(k===2&&p===132))
 const width=k===2?40:20,vol=area(g,[x,-.2,0,width,2.9,3.75],k===1?gold:red,.24)
 const gauge=box(g,mint,x,1.86,0,width-.4,.25,.32,true)
 for(let i=0;i<5;i++)box(g,ice,x+(i-2)*(width-.4)/4,2.11,0,.052,.25,.59)
 return {view:cam([132,0,0],[-.28,1.14,1],54,27,[
 tag('FZ · 20 m',[122,0,0],-24,-78,k!==1?red:mint),tag('FA · 20 m',[142,0,0],38,67,k!==0?red:mint),
 tag('Z3 · 安全侧',[110.5,0,4],-33,62,mint),tag('A3 · 安全侧',[153.5,0,-4],24,-60,mint)]),frame:s=>{
   extra.visible=s.extra;const a=condition(s.time,k)
   gauge.scale.x=(width-.4)*a.pressure/101;gauge.position.x=x-(width-.4-gauge.scale.x)/2
   vol.children[0].material.opacity=.06+.4*(k===1?a.soot:1-a.pressure/101)
  }}
}
function intake(g,k){
 const b=bays[k===1?1:0],d=b.d,x=b.xr,extra=group(g)
 axis(g,x-7,x+7);core(g,b)
 const move=pod(g,b)
 beam(g,b.limit,red)
 area(extra,[x,-.47,d*6.5,2.5,2.42,2.5],mint,.12)
 area(extra,[x,-.41,3.7*d,1.60,2.48,2.4],blue,.24)
 const ring=ann(extra,ice,0,1.12,1.14,.025);ring.rotation.z=pi/2;ring.position.set(x,-1.58,d*6.5)
 const people=Array.from({length:k===1?2:6},(_,i)=>tech(g,[3,6,2,4,5,9][i],0,floor,0,d===1?pi:0))
 const cart=group(g)
 box(cart,edge,0,.61,0,.65,.13,2);box(cart,ice,0,.732,0,.59,.14,1.91)
 box(cart,navy,0,.97,.06,.49,.37,1.33);ball(cart,ice,[0,1,-.737],.187)
 for(const s of [-1,1]){
  box(cart,mint,0,.94,.38*s,.55,.054,.089,true)
  tube(cart,steel,[s*.237,.58,-.71],[s*.237,.58,.71],.058)
  for(const t of [-1,1]){box(cart,ink,s*.239,.34,t*.72,.07,.54,.08);tube(cart,steel,[s*.196,.12,t*.72],[s*.28,.12,t*.72],.12)}
 }
 cart.visible=k===1
 if(k===2)area(g,[x,-.3,0,10,2.7,3.3],red,.24)
 function place(obj,j,t){
  const q=rescue(t,k),h=q.failed?-20:t-q.prep-j*q.interval,a=airlock(clamp(h,0,28))
  const start=.33+j*1.03+(k===1&&j>0?1.05:0)
  const final=k===1?(j===0?5.6:j===1?3.25:1.4):1.03*(6-j)
  obj.position.set(x+d*(h<0?start*(1-clamp((h+(k===1?14:8))/(obj===cart?8:k===1?14:8))):h<26?0:-final*clamp((h-(obj===cart?33:26))/(q.interval-(obj===cart?33:26)))),floor,d*a.z)
  if(obj===cart)obj.rotation.y=pi*.5*(1-clamp((h+5)/4)+clamp((h-27)/5))
 }
 return {view:cam([x+2.1*d,-.22,d*4.65],[d*.86,1.2,-d*.58],17,14,[
  tag(b.id+'3 · 内门',[x,.8,4.9*d],-64,-65,mint),tag('接应侧 · 外门',[x,.8,2.5*d],70,64,blue),
  tag('独立补氧口',[x-.5*d,.3,9.15*d],-52,60,gold),tag('主轴隔断',[b.limit,.9,0],72,-61,red)
 ]),frame:s=>{
  const q=rescue(s.time,k);extra.visible=s.extra
  move(q.active>=0&&q.active<q.total&&!q.failed?airlock(q.phase):null)
  people.forEach((p,i)=>place(p.root,k===1?i*2:i,s.time))
  if(k===1)place(cart,1,s.time)
 }}
}
function power(g,k){
 const b=bays[1],x=b.x,extra=group(g)
 core(g,b);pod(g,b)
 const open=vault(g,b)
 const vals=budget(k),bars=[]
 for(const i of [0,1,2,3]){
  const y=.4+i*.66,z=-16.35
  box(g,ink,x,y,z,9,.54,.33)
  const bar=box(g,[gold,soft,mint,violet][i],x,y,z-.197,8.78,.34,.075,true)
  bars.push(bar)
  title(g,['Z','A','A+','R'][i],[x+5.18,y,z-.05],1.27,.56,'#102335','#d9f6ff',[0,pi,0])
 }
 area(extra,mask['A-reserve'],violet,.22)
 return {view:cam([x,-.15,-10.3],[-.46,.96,-1],22,17,[
  tag('A · 保安岛',[x+1.4,1,-12.7],-64,-66,mint),
  tag('18 MJ · 热储',[x-1.3,1.02,-12.7],67,-58,blue),
  tag('A3 · 独立闸电',[b.xr,.4,-4.9],-44,59,gold),
  tag('受限保护负载',[x-1,.24,-9.4],62,65,soft)
 ]),frame:s=>{open(s.extra);extra.visible=s.extra
   bars.forEach((bar,i)=>{const width=8.78*clamp((vals[i].seconds-s.time)/3800)
    bar.scale.x=Math.max(.001,width);bar.position.x=x+(8.78-width)/2})
 }}
}
function fire(g,k){
 const extra=group(g),paths=[]
 axis(g,99,161)
 command(g)
 for(const b of bays){
  core(g,b);pod(g,b);vault(g,b)
  const c=color(b.i),p=cable(b),lost=k===2||k===b.i
  const route=group(g)
  line(route,p,steel,.27)
  const offset=p.map(([x,y,z])=>[x,y+.24,z])
  if(!lost)paths.push(go(route,offset,c,.17))
  else line(route,offset,red,.155,true)
  for(const u of [0,3,5,7]){
   const a=p[u]
   box(route,navy,...a,.65,.67,.65)
   box(route,lost?red:mint,a[0],a[1]+.36,a[2],.55,.084,.55,true)
  }
  for(const y of [24,25,26,28,28.33])tube(extra,mint,[b.terminal,y-.14,7.7*b.d],[b.terminal,y+.14,7.7*b.d],.45,true)
  if(b.i)for(const x of [127,128,135,136])tube(extra,mint,[x-.14,1.75,-16.5],[x+.14,1.75,-16.5],.46,true)
  area(extra,[b.x,0,b.d*9,17,5,16],c,.08)
 }
 if(k===2)area(g,[91,30,0,24,4.4,19],red,.25)
 else area(g,[k===0?108:130,1.75,k===0?16.5:-16.5,6.7,4.55,5.9],red,.35)
 return {view:cam([119,13,0],[.43,.85,1],88,54,[
  tag('BR · 共同终点',[91,31,0],-45,-51,k===2?red:ice),tag('左舷 · X90 上桥',[90,15,16.5],-39,57,gold),
  tag('右舷 · X94 上桥',[94,14,-16.5],56,-57,blue),tag('A · 独立直报',[146,.5,-12.65],34,-53,blue),
  tag('Z · 现场保护',[118,1,12.65],42,53,gold)
 ]),frame:s=>{extra.visible=s.extra;paths.forEach(f=>f(s.time/100))}}
}
function service(g,k){
 const b=bays[k?1:0],x=b.x,d=b.d
 const p=core(g,b)
 axis(g,x-11,x+11);pod(g,b);vault(g,b);beam(g,b.limit,red)
 const extra=group(g),key=b.id
 area(extra,mask[key+'-reserve'],violet,.28)
 area(extra,mask[key+'-service'],mint,.12)
 area(extra,[x,-.65,d*6.5,13.2,2.1,1.6],mint,.105)
 if(k===2){
  area(g,[155,-.35,-6.5,4,2.8,2.36],red,.24)
  for(const e of [155,156])area(g,[e,-.06,-5.4,.13,4.9,10.8],red,.394)
 }
 const tags=[tag('备用位',[x+4.1*d,1,12.65*d],-44,-63,violet),
  tag('检修带',[x,1,14.8*d],55,-50,mint),
  tag('1.10 m · 抽盘',[x,0,8.6*d],53,62,gold),
  tag(k===2?'两处交叠':key+'3 · 接应',[k===2?155.5:b.xr,0,6.5*d],-53,59,k===2?red:mint)]
 return {view:cam([x,0,d*8.2],[d*.26,1.32,-d],24.2,19,tags),frame:s=>{
  extra.visible=s.extra;p.draw.position.z=p.draw.userData.rail.position.z=-s.time/100
 }}
}
let assembly
function total(g,k,isTrim){
 const body=group(g),extra=group(g),markers=group(g)
 if(!assembly){
  assembly=new T.Group()
  fitted(assembly,null,['body','ring','rail','plate','lab','port','hades'],.92)
 }
 body.add(assembly.clone(true))
 const dots=[]
 for(const b of bays){
  const here=[b.x,0,b.d*8]
  mark(g,color(b.i),here,4.8)
  dots.push(tag(b.id+' · '+b.label,here,b.i?31:-38,b.i?-71:62,color(b.i)))
 }
 if(!isTrim){
  line(g,points,track,1.75,true);line(g,pilot,blue,1.5,true)
  const ships=fleet(rises[k])
  for(const p of ships)mark(markers,mint,p,5)
  for(const p of ships)line(markers,[[316,-25,0],p],mint,.88,true)
  dots.push(tag('中央 01 · Y'+ships[0][1],ships[0],53,54,mint),tag('上置双机库',[328,42,57],-35,-62,gold),tag('B1',[319,-17,-5],-86,59,track),tag('R02',[431,13,97],67,-54,soft))
 }else{
  const mark0=mark(g,ice,[340,0,0],5.7)
  area(g,[340,0,0,.9,180,192],ice,.088)
  line(g,[[0,0,0],[680,0,0]],ice,.626,true)
  const towards=new T.ArrowHelper(new T.Vector3(-1,0,0),new T.Vector3(340,61,0),k===0?115:156,gold,15,8)
  g.add(towards)
  for(const [x,y,z] of [[324,41,60],[324,41,-60],[316,-88,0],[431,0,0],[599,0,0]]){
   area(extra,[x,y,z,24,20,22],violet,.23)
   mark(extra,violet,[x,y,z],4)
  }
  dots.push(tag('X340 · 参考面',[340,71,0],48,-43,ice),tag('纵矩偏向舰首',[223,61,0],-44,-51,gold),tag('母港 · 变载',[316,-88,0],55,53,violet),
   tag('推进 · 待核推力线',[618,0,0],44,-55,blue))
 }
 const slider=mark(g,mint,[146,0,-8],4.3)
 slider.visible=isTrim&&k===2
 return {view:cam([330,-5,0],[.302,.59,1],739,338,dots),frame:s=>{
  if(isTrim){
   extra.visible=s.extra
   const t=clamp(s.time/600)
   slider.position.set(146-28*t,4+Math.sin(pi*t)*29,-8+t*16)
  }else body.visible=!s.extra
 }}
}
export function make(world,id){
 const root=group(world),cache=[]
 let on
 return {root,set(s){
  const k=s.mode
  if(!cache[k]){
   const g=group(root)
   const scene=({split,pressure,rescue:intake,energy:power,fire,trim:(a,k)=>total(a,k,true),refit:service,map:(a,k)=>total(a,k,false)})[id](g,k)
   cache[k]={g,...scene}
  }
  on=cache[k];cache.forEach(q=>q.g.visible=q===on)
  return on.view
 },frame:s=>on.frame(s)}
}
