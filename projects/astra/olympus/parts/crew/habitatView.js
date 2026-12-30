// Active components adopted from reviews/gaia-048/scenes.js (e34c121).
import {C,group,box,ball,tube,title,pack,pane,pin,cam,volume,mark} from '../model/primitives.js'
import {fitted} from '../model/section.js'
import {routePoints} from '../model/pipeLayout.js'
import {points} from '../../crossLine.js'
import {pilot} from '../../pilotSpec.js'
import {roster,palette,budget} from './habitat.js'
import {emergency,track,at} from './transfer.js'
import {person} from './workers.js'
const {ink,steel,white,edge,clean:b,lab:a,mint:m,drain:d,violet:v}=C, P=Math.PI
const tag=(s,q,x,y,c=m)=>pin(s,q,x,y,c,true)
function floor(p,x,z,w,l,c){
 box(p,ink,x,-.15,z,w,.28,l)
 for(let i=0;i<Math.round(w/2);i++){
  const step=w/Math.round(w/2)
  box(p,steel,x-w/2+(i+.5)*step,-.035,z,step-.035,.065,l-.03)
 }
 for(const j of [-1,1])box(p,c,x,.012,z+j*(l/2-.07),w,.018,.071,true)
}
function chair(g,x,z){
 box(g,ink,x,.44,z,.51,.105,.48);box(g,steel,x,.668,z-.22,.52,.48,.074)
 for(let s of [-1,1])box(g,edge,x+s*.2,.21,z,.053,.41,.35)
}
function display(g,id,mode){
 const team=id==='crew',figs=[],loc=team?[-1.65,-.55,.55,1.65]:[-.63,.63],tags=[]
 for(const [i,x] of loc.entries()){
  const index=team?mode*4+i:i,c=palette[roster[index].dept]
  const s=person(g,index,team?0:mode)
  s.root.position.set(x,0,0);figs.push(s)
  tube(g,ink,[x,-.108,0],[x,-.025,0],.49)
  tube(g,c,[x,-.032,0],[x,-.009,0],.472,true)
  tube(g,0x1d3546,[x,-.015,0],[x,0,0],.446)
  title(g,roster[index].id+'  '+roster[index].name,[x,-.017,.506],.756,.152,'#14293d','#e8f6ff')
  tags.push(tag(roster[index].name+' · '+['舰桥','工程','机务','物流','生态','损管'][roster[index].dept],[x,1.58,0],i%2?38:-38,i%2?-54:-74,c))
  if(!team&&mode===3)chair(g,x,0)
  if(!team&&mode===1){
   box(g,steel,x,.93,.492,.76,.063,.28)
   box(g,ink,x,1.04,.56,.52,.15,.12)
   for(let j=0;j<4;j++)box(g,j?b:a,x-.14+.082*j,1.129,.54,.05,.02,.077,true)
   for(let k of [-1,1])box(g,edge,x+.29*k,.46,.5,.055,.92,.18)
  }
 }
 return {view:cam([0,.922,0],[.25,.24,1],team?5.06:3.34,team?2.84:2.54,tags),frame:s=>{
  figs.forEach((f,i)=>{
   f.root.rotation.y=s.extra&&!team?1.87:team?-.09:(i?-.34:.12)
   f.pose(team?'stand':['walk','use','stand','sit'][mode],s.time*4.4)
  })
 }}
}
function home(g,mode){
 const strips=group(g)
 floor(g,0,0,76,3.6,m)
 floor(g,0,0,15,5.7,b)
 for(const s of [-1,1]){
  const c=s<0?b:v
  for(const side of [-1,1]){
   const z=4.3*side
   floor(g,18*s,z,12,5,c)
   box(g,0x34516a,18*s,1.12,6.78*side,12,2.24,.096)
   box(g,c,18*s,2.25,6.78*side,12,.057,.1,true)
   volume(strips,[18*s,1.13,7.4*side,12,2.26,1.12],v,.2,true)
   for(let j=0;j<4;j++){
    const x=(13.5+j*3)*s
    const n=(side<0?1:5)+j
    const room=group(g,x,0,side*1.8)
    box(room,steel,-1.473,1.01,side*2.5,.06,2.02,5)
    for(const k of [-1,1])box(room,edge,k*1.047,.698,0,.902,1.396,.096)
    box(room,ink,-.787,.236,side*3.27,1.08,.45,2.24)
    box(room,s>0&&n>5?steel:white,-.787,.5,side*3.27,1.05,.16,2.19)
    box(room,c,-.787,.59,side*2.83,1.06,.05,1.23)
    box(room,0xf3f6eb,-.787,.64,side*4.02,.77,.11,.431)
    box(room,ink,1.07,1.06,side*4.25,.68,2.12,1.26)
    box(room,c,.718,1.09,side*4.25,.036,.137,1.05)
    box(room,white,1.04,.78,side*2.47,.765,.078,1.45)
    box(room,ink,1.2,1.049,side*2.47,.087,.477,.85)
    title(room,s<0&&!j&&side<0?'舰长':(s<0?'A01':'A02')+'–0'+n,[0,.024,.82*side],1.13,.382,'#162635','#e6f7ff',[-P/2,0,0])
   }
   box(g,steel,24*s,1.01,z,.07,2.02,5)
   floor(g,31*s,z,12,5,v)
   box(g,steel,31*s,1,6.73*side,12,2,.12)
   volume(strips,[31*s,1.13,7.4*side,12,2.26,1.12],v,.22,true)
   if(s===1&&side<0){
    for(let i=0;i<2;i++){
     const x=28+i*5.35
     box(g,white,x,.76,z,2.34,.14,1.15)
     box(g,ink,x,.37,z,.84,.74,.59)
     for(const k of [-1,1])for(const h of [-1,1]){
      let ch=group(g,x+h*.57,0,z+k*.968);if(k>0)ch.rotation.y=P
      chair(ch,0,0)
      tube(g,edge,[x+h*.56,.842,z+k*.26],[x+h*.56,.885,z+k*.26],.186)
     }
    }
   }else if(s===1){
    for(let j=0;j<5;j++){
     const x=25.77+j*1.31
     box(g,steel,x,.45,5.9,1.25,.9,1.31);box(g,white,x,.94,5.9,1.27,.08,1.33)
     for(let k=0;k<2;k++)tube(g,j===4?a:ink,[x-.3+.58*k,.99,5.9],[x-.3+.58*k,1.05,5.9],.227)
    }
    for(let j=0;j<4;j++)chair(g,33.2+j*.79,5.55)
   }else for(let j=0;j<6;j++){
    const x=-26-j*2
    box(g,edge,x+1,1.03,z,.09,2.06,4.92)
    box(g,j%2?v:steel,x,.49,side*5.54,1.57,.977,1.51)
    if(side>0)tube(g,ink,[x,.57,4.77],[x,.57,4.68],.34)
    else box(g,white,x,1.04,side*5.54,1.31,.091,1.03)
   }
  }
 }
 for(let x=-7;x<8;x+=2){box(g,ink,x,.26,-1.94,1.67,.51,.81);box(g,C.orange,x,.51,-1.94,1.56,.12,.82)}
 title(g,'R01    /    接驳大厅',[0,.04,0],8,1.7,'#17354b','#92eafb',[-P/2,0,0])
 for(let i=0;i<4;i++){
  const q=person(g,i,3,false);q.root.position.set([-16.5,-19.5,26.2,34][i],0,i===3?-3.315:.2);if(i===3){q.root.position.x=33.92;q.root.rotation.y=P;q.pose('sit')}
 }
 pack(g)
 const focus=[0,-18,18,31][mode]
 let tags=mode===0?[tag('A01 · 8 床',[-18,0,1.6],15,72,b),tag('A02 · 待审',[18,0,-1.5],-10,-77,v),tag('湿区',[-31,0,-4],28,-63,v),tag('餐厅',[31,0,4],-15,59,a),tag('R01 · 接驳',[0,0,0],0,-81,m)]:mode===3?[tag('8 席 · 分批就餐',[30,.85,-4.5],48,-60,a),tag('独立备餐线',[28,.97,5.5],35,69,b),tag('休息',[34,.6,5.5],-31,55,m)]:[tag('单间 3 × 5 m',[focus-2,1,-4],46,-45,b),tag('走道 3.6 m',[focus,0,0],78,52,m),tag('柜体与床分开',[focus+3,.6,4.7],44,61,v)]
 return {view:cam([focus,.45,0],mode?[.28,1.44,1]:[.09,1.66,1],mode?20:81,mode?16.8:25,tags),frame:s=>strips.visible=s.extra}
}
function life(g,mode){
 const pools=[],plant=group(g),n=[5,8,13][mode]
 floor(g,0,0,14,8,b)
 for(let i=0;i<4;i++){
  const x=-4.5+3*i,c=[b,m,a,v][i]
  tube(g,ink,[x,.04,0],[x,.52,0],1.167)
  for(const y of [.5,3.8])tube(g,edge,[x,y,0],[x,y+.18,0],1.143)
  for(let j=0;j<8;j++){
   const u=x+1.08*Math.sin(j*P/4),z=1.08*Math.cos(j*P/4)
   tube(g,edge,[u,.57,z],[u,3.9,z],.036)
  }
  tube(g,pane(c,.127),[x,.63,0],[x,3.8,0],1.066)
  const p=group(g,x,.65,0)
  tube(p,c,[0,0,0],[0,3.14,0],.972)
  pools.push(p)
  title(g,['净水','氧气','干粮','固废余容'][i],[x,.334,1.147],1.67,.5)
  track(g,[[x,.32,-1],[x,.32,-2.48],[x+1.42,.32,-2.48]],c,.081)
 }
 for(let i=0;i<14;i++){
  const x=-5.87+i*.9
  box(plant,white,x,.328,2.88,.86,.47,.81)
  for(let j=-1;j<=1;j++){
   const t=ball(plant,0x67af7c,[x+j*.183,.75,2.88],.161);t.scale.y=1.95;t.rotation.z=-j*.55
  }
 }
 pack(plant)
 return {view:cam([0,1.76,0],[.26,.613,1],16,9.5,['水 240 kg','氧 90 kg','干粮 80 kg','封存 48 kg'].map((k,i)=>tag(k,[-4.5+i*3,3.9,0],18,-58,[b,m,a,v][i]))),frame:s=>{
  const q=budget(n,s.time,s.extra?.6:.8)
  pools.forEach((p,i)=>p.scale.y=Math.max(.001,q.reserve[i]/[240,90,80,48][i]))
  plant.scale.y=.72+s.time*.04
 }}
}
function map(g,id,mode){
 const ship=id==='map',whole=ship&&!mode
 const hull=group(g),t=group(g),paths=group(g)
 fitted(hull,null,['body','ring','rail','plate','lab','port','hades'],whole?.93:.28)
 track(t,points,C.track,1.12);track(t,pilot,b,1.08)
 const r=routePoints(...[['room3','forgeDuty'],['forgeWatch','room3'],['room3','P01-out']][ship?0:mode])
 const dest=r.pts.at(-1)
 track(paths,r.pts,m,1.33);mark(paths,a,r.pts[0],3.5);mark(paths,a,dest,3.5)
 const dot=ball(g,white,[0,0,0],3.09,true)
 const view=whole?cam([333,0,0],[.39,.83,-1],708,345,[tag('R01 · 居住',[201,6,98],36,-65),tag('R02 · 生态',[431,5,98],10,-58),tag('M02 / O2',[347,0,-25],38,71,a),tag('上置双舷',[315,43,-56],-23,-93,b)]):cam(ship?[335,0,-14]:[265,0,38],[.28,1.62,-1],ship?207:292,ship?146:175,[tag('M02 · 右舷',[347,.5,-24],-47,70,a),...(ship?[tag('B1 保留',[312,-6,-24],54,-64,C.track)]:[tag('A01–03',mode===1?dest:r.pts[0],26,-60),tag('实体接驳',[201,0,26],-57,62,b)])])
 return {view,frame:s=>{t.visible=s.extra;dot.visible=!ship;dot.position.set(...at(r.pts,s.time/100).q)}}
}
export function make(world,id){
 const root=group(world),scenes=[]
 let active
 return {root,set(s){
  const k=s.mode
  if(!scenes[k]){
   const p=group(root)
   let data=id==='rescue'||id==='joint'?emergency(p,id==='joint'?0:k,id==='joint'&&k===0,id==='joint'&&k===2):id==='crew'||id==='suits'?display(p,id,k):id==='home'?home(p,k):id==='gaia'?life(p,k):map(p,id,k)
   if(id==='joint'&&k===2)volume(p,[335.35,4.5,-16.5,3.2,3.7,4.8],d,.59,true)
   scenes[k]={p,...data}
  }
  active=scenes[k];scenes.forEach(v=>v.p.visible=v===active)
  return active.view
 },frame:s=>active?.frame(s)}
}
