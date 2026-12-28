import {T,C,group,box,tube,pack,line,ball,mark,volume,pane,cam,title,pin,disc} from '../flow-045/kit.js'
import {buildJoint} from '../flow-045/joint.js'
import {fitted} from '../expansion-046/section.js'
import {tech,label,stencil,path} from '../zeus-050/model.js'
import {publicDeck} from '../../olympus/gaiaDeck.js'
import {points} from '../../olympus/crossLine.js'
import {pilot} from '../../olympus/pilotSpec.js'
import {grey,clean} from '../../olympus/flowSpec.js'
import {clamp,seat,phase,timeline,policies,power,bridge,emergency,backup,budget,living,order} from './design.js'
const {clean:blue,mint,orange,lab:gold,white,ink,navy,steel,edge,violet,drain:red,track,warning,dark}=C
const pi=Math.PI, def=0x98aabc
function upright(g,c,x,y,z,r,h,lit=false){return tube(g,c,[x,y-h/2,z],[x,y+h/2,z],r,lit,28)}
function tank(g,x,y,z,r,h,c,clear=false){
 const b=group(g,x,y,z),wall=group(b)
 upright(wall,clear?pane(c,.15):white,0,h/2,0,r,h)
 for(const s of [0,1]){
  upright(wall,steel,0,s*h,0,r*1.06,h*.06)
  upright(wall,ink,0,s*h+(s?1:-1)*h*.045,0,r*.82,h*.035)
  upright(wall,c,0,s?h*.895:h*.105,0,r*1.033,h*.052)
  upright(wall,edge,0,s?h*1.09:-h*.085,0,r*.28,h*.098)
 }
 for(const d of [-1,1])box(wall,steel,d*r*.93,h/2,0,r*.17,h,r*.23)
 for(let j=0;j<=8;j++)box(wall,white,-r*.56,h*(.21+.58*j/8),r*1.02,r*(j%4?.14:.33),.014,.022)
 pack(wall)
 const water=upright(b,c,0,h/2,0,r*.91,h,true)
 return t=>{water.scale.y=h*clamp(t,.0001);water.position.y=water.scale.y/2}
}
function bench(g,w,z,n=8){
 const p=group(g)
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*w/n
  box(p,i%2?steel:navy,x,-.16,0,w/n-.02,.32,z)
  for(const s of [-1,1]){
   box(p,white,x,-.02,s*(z/2-.15),w/n-.04,.08,.105)
   box(p,edge,x,-.28,s*z/2,w/n-.09,.19,.09)
  }
 }
 for(const s of [-1,1])box(p,ink,0,-.425,s*(z/2-.48),w,.24,.42)
 pack(p)
}
function rack(g,x,col,kind){
 const sub=group(g,x,0,0)
 for(const s of [-1,1]){
  box(sub,steel,s*.71,1.25,0,.13,2.5,1.22)
  for(const j of [0,1,2,3,4,5])box(sub,ink,s*.72,.55+j*.23,.621,.085,.11,.025)
  box(sub,white,s*.62,1.21,.603,.058,2.1,.067)
  box(sub,col,s*.6,2.27,.631,.11,.15,.045,true)
 }
 box(sub,ink,0,1.22,-.51,1.44,2.38,.13)
 for(const y of [.09,2.42])box(sub,navy,0,y,0,1.56,.18,1.27)
 title(sub,kind,[0,2.13,.555],1.08,.23)
 for(let j=0;j<4;j++){
  box(sub,edge,0,.34+j*.412,.035,1.23,.342,.87)
  box(sub,ink,0,.34+j*.412,.49,1.13,.282,.088)
  box(sub,col,-.486,.34+j*.412,.542,.06,.196,.013,true)
  for(let i=0;i<12;i++)box(sub,i<8?steel:col,-.37+i*.071,.34+j*.412,.546,.037,.07,.011,i>=8)
 }
 return sub
}
function bay(g,x,d){
 const clean=d>0,c=clean?blue:red
 const p=group(g,x,-1.7,seat.z)
 box(p,ink,0,seat.h/2,-.392,1.40,seat.h,.075)
 for(const k of [-1,1]){
  box(p,edge,k*.665,1.24,0,.07,2.48,.86)
  box(p,white,k*.61,1.24,.402,.055,2.39,.056)
  box(p,c,k*.655,1.22,.428,.032,1.96,.022,true)
 }
 for(const y of [.07,2.36])box(p,navy,0,y,0,1.35,y>2?.24:.14,.86)
 title(p,clean?'QC  01    /    生活净水':'RW  01    /    洗衣回水',[0,2.36,.436],1.16,.183,'#112436',clean?'#71e4ff':'#ffb079')
 const drawer=group(p)
 if(!clean){
  for(const j of [-1,0,1]){
   tank(drawer,j*.412,.33,0,.19,1.6,j===-1?gold:red,true)(j===-1?.66:.8)
   line(drawer,[[j*.412,2.02,0],[j*.412,2.18,0],[j*.412,2.18,-.26]],edge,.036)
  }
 }else{
  for(const j of [-1,1])tank(drawer,j*.29,.37,-.015,.207,1.12,blue,true)(j<0?.64:.22)
  box(drawer,navy,0,1.91,0,1.22,.51,.59)
  box(drawer,dark,-.174,1.9,.313,.78,.38,.037)
  title(drawer,'✓    04.900   kg',[-.177,1.911,.34],.69,.125,'#0e222b','#85ffce')
  for(let i=0;i<4;i++)box(drawer,i===2?gold:mint,.418,1.76+.087*i,.306,.15,.045,.026,true)
  for(const i of [-1,1])line(drawer,[[i*.29,.24,-.06],[i*.29,.17,.32],[i*.29,.59,.32]],blue,.027)
 }
 const shell=group(drawer)
 for(const i of [-1,1])box(shell,pane(c,.09),i*.286,1.18,.389,.56,2.03,.034)
 box(shell,steel,0,1.10,.409,.035,1.79,.023)
 box(shell,white,0,1.10,.431,.16,.08,.02)
 return drawer
}
function deck(g,d,close=false){
 const x=seat.x*d,c=d>0?blue:red
 const holder=group(g,0,0,-100)
 publicDeck(holder,(p,col,x,y,z,w,h,l)=>{
  if(close&&z>1.78||x*d<0||y>1.45||z>5.25||x*d>36.9||Math.abs(x)===24&&z<0&&close)return
  box(p,col,x,y,z,w,h,l)
 },()=>{})
 // The forward wall and roof are removed for inspection only.
 const option=group(g),desk=bay(g,x,d)
 const run=[[31.5*d,-1.625,0],[x,-1.625,0],[x,-1.625,seat.stand]]
 const extra=group(g)
 volume(extra,[30.5*d,-.56,0,12.84,2.23,3.6],mint,.118)
 volume(extra,[x,-.54,-2.61,seat.clear,2.32,1.62],violet,.21)
 volume(extra,[x,-.46,seat.z+.78,seat.w,seat.h,.70],gold,.16)
 line(option,run,mint,.049,true)
 for(const k of [-1,1])box(option,c,x+k*.548,-1.66,-2.662,.038,.036,1.64,true)
 stencil(option,d===1?'QC  01':'RW  01',x,-1.65,-1.2,1.31,.37,white)
 const worker=tech(g,d===1?2:11,x,-1.68,seat.stand,pi)
 const other=tech(g,d===1?11:8,29.8*d,-1.68,1.01,d*pi/2)
 const sweep=group(g)
 for(const k of [-1,1])box(sweep,red,x+k*.52,-1.465,-1.51,.065,.44,.07,true)
 box(sweep,red,x,-1.31,-1.51,1.12,.052,.06,true)
 return {x,holder,desk,option,worker,other,extra,sweep}
}
function room(g,k,detail=false){
 const d=k===1?-1:1,{x,desk,option,worker,other,extra,sweep}=deck(g,d,detail)
 const before=k===2&&!detail,blocked=k===2&&detail
 const col=d>0?blue:red
 desk.parent.visible=option.visible=!before
 sweep.visible=before||blocked
 const tags=detail?[label(d===1?'生活净水柜':'一验两封',[x,.76,seat.z],54,-57,col),
  label(blocked?'作业带封闭':'新增侧支 · 1.65 m',[x,-1.5,-2.28],84,34,blocked?red:mint),
  label('走廊边界',[x+.9*d,-1.57,-1.77],-61,56,gold)]:
  [label(before?'候选空位':d>0?'QC · 合格净水':'RW · 待验与封存',[x,.66,seat.z],-45,-59,col),
   label(before?'现役边界 · 禁入':'拟开步行支路',[x,-1.36,-1.65],-57,56,before?red:mint),
   label('3.60 m 主廊',[30.54*d,-1.57,-.6],74,66,mint),
   label(d>0?'原八席餐厅':'原洗衣区',[34.72*d,-.68,-3.34],37,-61,white)]
 const view=detail?cam([x,-.43,-3.39],[-d*.38,.56,1],6.7,4.18,tags):cam([30.4*d,-.45,-1.05],[d*.39,.92,1],17.9,11.7,tags)
 return {view,frame(s){
  extra.visible=s.extra
  const u=clamp(s.time/100),a=Math.min(9.51*u,before||blocked?6.46:9.51)
  desk.position.z=detail?seat.stroke*u:0
  worker.root.position.set(d*(31.5-Math.min(6.46,a)),-1.68,-Math.max(0,a-6.46))
  worker.root.rotation.y=a<6.46?-pi/2*d:pi
  worker.root.visible=!detail||!blocked&&u<.1
  if(detail)worker.root.position.set(x,-1.68,-2.91)
  other.root.visible=!detail
  worker.pose(!detail&&a>0&&a<9.5?'walk':'stand',s.time*.15)
 }}
}
function energy(g,k){
 const p=policies[k],extra=group(g),cells=[],bars=[]
 bench(g,20,6.5,10)
 for(const j of [-1,1])for(let i=0;i<9;i++){
  const x=-7.6+1.90*i,z=j*1.35
  const b=group(g,x,0,z),col=j===-1?gold:i<7?blue:mint
  box(b,ink,0,.36,0,1.69,.72,1.63)
  box(b,edge,0,.81,0,1.59,.2,1.59)
  const u=tank(b,0,1.42,0,.625,2.51,col,true)
  title(b,(j<0?'PM  ':'D  ')+String(i+1).padStart(2,'0'),[0,.4,.83],1.34,.36)
  if(j<0)cells.push(u);else bars.push(u)
  line(b,[[0,.46,-.61],[0,.46,-.88],[.84,.46,-.88]],col,.061)
  if(j===1&&i>=7)volume(extra,[x,2.25,z,1.77,4.51,1.77],mint,.145)
 }
 for(let j=0;j<4;j++)box(g,j%2?steel:edge,0,.29+j*.07,0,19.3,.052,.09)
 if(k>1){
  line(g,[[-9.52,.48,2.6],[-9.52,.48,-2.56],[8.62,.48,-2.56]],blue,.098,true)
  for(const i of [-1,1])box(g,blue,i*9.4,.46,0,.31,.91,.85,true)
 }
 const head=mark(g,white,[-8,4.35,1.32],.23)
 const view=cam([0,1.72,0],[.32,.79,1],23,13.7,[
  label('主燃料可发电量',[-7.6,4,-1.35],-53,-49,gold),label('第 7 日',[3.8,3.82,1.35],-40,-66,blue),
  label('两日储备',[7.6,3.78,1.35],48,55,mint),label('逐日用能',[-5.7,1.04,1.35],42,53,white)])
 return {view,frame(s){
  extra.visible=s.extra
  const q=power(k,s.time)
  for(let i=0;i<9;i++){
   cells[i](clamp(q.main/budget*9-i));bars[i](clamp(s.time/24-i))
  }
  head.position.x=-8.55+s.time/216*17.1
 }}
}
function stores(g,k){
 const extra=group(g)
 bench(g,14.4,4.1,6)
 const names=['净水','氧气','干粮','固废余容','回水待验','封存占用'],colors=[blue,white,gold,mint,violet,red],list=[]
 for(let i=0;i<6;i++){
  const x=-5.75+2.30*i,p=group(g,x,0,0)
  box(p,ink,0,.41,0,2,.82,2.6)
  list.push(tank(p,0,1.34,0,.78,3.46,colors[i],true))
  title(p,names[i],[0,.436,1.32],1.84,.48)
  line(p,[[0,5.09,0],[0,5.48,0],[0,5.48,-1.52],[0,.78,-1.52]],colors[i],.082)
  volume(extra,[x,3.01,0,1.92,4.28,1.91],colors[i],.07)
 }
 const view=cam([0,2.5,0],[.21,.44,1],17.6,9,[label('432 kg 起步',[-5.75,4.7,0],-48,-47,blue),label('只记已验回水',[3.45,4.5,0],-48,-67,violet),label('两只封存罐',[5.75,3.2,0],44,61,red)])
 return {view,frame(s){
  extra.visible=s.extra
  const v=living(s.time,[13,13,8,5][k],k?.6:.8)
  ;[v.water/432,v.oxygen/112,v.food/96,v.space/54,v.late/162,v.tail/324].forEach((t,i)=>list[i](t))
 }}
}

function island(g,k){
 const extra=group(g)
 bench(g,14,5,7)
 for(const [idx,x] of [-5.59,-3.34,0,3.34,5.59].entries()){
  const c=[gold,violet,mint,k===1?blue:red,k===1?blue:red][idx]
  rack(g,x,c,['PM-E','UPS','LIFE','W • 40','RW 01'][idx])
  line(g,[[x,2.47,0],[x,2.8,0],[x,2.8,-.9],[x,.46,-.9]],c,.065,true)
  volume(extra,[x,1.2,1.3,1.6,2.4,1.24],violet,.16)
 }
 line(g,[[-5.59,2.8,-.9],[-5.59,3.62,-.9],[0,3.62,-.9],[0,2.8,-.9]],mint,.075,true)
 line(g,[[-3.34,2.8,-.9],[-3.34,3.62,-.9]],violet,.075,true)
 const joint=group(g,1.02,3.62,-.9)
 line(joint,[[0,0,0],[1.05,0,0]],k===1?blue:red,.092,true)
 joint.rotation.z=k===1?0:.76
 for(const x of [1.02,2.07])ball(g,white,[x,3.62,-.9],.141)
 line(g,[[0,3.62,-.9],[1.02,3.62,-.9]],mint,.085,true)
 line(g,[[2.07,3.62,-.9],[5.59,3.62,-.9],[5.59,2.8,-.9]],k===1?blue:edge,.085,true)
 line(g,[[3.34,3.62,-.9],[3.34,2.8,-.9]],k===1?blue:edge,.065,true)
 const cap=box(g,gold,0,.24,1.94,12,.18,.27,true)
 tech(g,8,-1.77,.04,.84,.35)
 const view=cam([0,1.66,0],[.21,.52,1],16.9,8.4,[label('PM-E · 4.8 MW',[-5.59,2.8,0],-49,-58,gold),label('生命保障优先',[0,.73,.65],-48,68,mint),
  label(k===1?'拟接 40 kW':'回水闭锁',[1.51,3.63,-.9],45,-54,k===1?blue:red),label('检验与封存',[5.59,1.4,.42],31,56,blue)])
 return {view,frame(s){
  extra.visible=s.extra
  const a=clamp(1-s.time/(k===1?bridge:backup/1.99/3600),.0001)
  cap.scale.x=12*a;cap.position.x=-6+6*a
 }}
}
function ticket(g,k){
 const extra=group(g)
 bench(g,12.8,5.2)
 for(const [i,x] of [-5,0,5].entries()){
  rack(g,x,[blue,gold,mint][i],['W05   /   15','QA   /   01','R01   /   QC'][i])
  for(const d of [-1,1])box(g,edge,x+d*.85,1.05,0,.08,2.25,.82)
 }
 for(const s of [-1,1]){
  box(g,steel,0,.61,1.45+.31*s,11.63,.17,.134)
  box(g,mint,0,.716,1.45+.31*s,11.63,.045,.045,true)
 }
 for(let j=-10;j<=10;j++)disc(g,navy,j*.54,.62,1.45,.154,.14)
 title(g,'01    /    封签     —     02    /    待验     —     03    /    签收',[0,.37,2.32],7.62,.44)
 const cart=group(g)
 box(cart,ink,0,.804,1.45,1.09,.15,.89)
 tank(cart,0,1.037,1.45,.305,.79,k===1?red:blue,true)(.94)
 line(cart,[[-.412,.96,1.45],[-.412,2.09,1.45],[.412,2.09,1.45],[.412,.96,1.45]],edge,.038)
 title(cart,'W05 · 01',[0,1.45,1.793],.558,.165)
 const hold=group(g)
 volume(hold,[0,1.545,1.445,1.25,1.75,1.05],red,.185)
 const tube1=tank(g,-1.59,.36,.31,.134,.94,gold,true)
 const tube2=tank(g,1.55,.36,.31,.134,.94,red,true)
 volume(extra,[-1.59,.85,.31,.65,1.55,.73],gold,.125)
 volume(extra,[1.55,.85,.31,.65,1.55,.73],red,.125)
 tech(g,2,-2.8,.008,-.26,-.38);tech(g,11,3.05,.008,-.19,.23)
 const view=cam([0,1,.1],[-.17,.54,1],15.7,7.8,[label('W05 · 锁 5 kg',[-5,2.27,.05],-40,-54,blue),label('双岗验质',[0,2.39,0],26,-61,gold),
  label('封闭留样',[-1.59,1,.38],-52,72,gold),label('R01 · 接收端',[5,2.33,0],46,-48,mint)])
 return {view,frame(s){
  extra.visible=s.extra
  const a=timeline(k,s.time)
  cart.position.x=k===3?-5:s.time<52?-5+clamp((s.time-10)/17)*5:k===1?0:clamp(((k===2?Math.min(62,s.time):s.time)-52)/38)*5
  tube1(a.retain/50);tube2(a.tail/50)
  hold.visible=a.hold||a.state===5
  hold.position.x=cart.position.x
 }}
}
function joint(g,k){
 const a=buildJoint(g)
 const v=s=>({mode:[1,3,2][k],extra:s.extra,angle:(k===1?0:s.time*.16)})
 const view=a.set(v({time:0}))
 return {view,frame(s){a.set(v(s));a.frame(v(s))}}
}
let assembly
function map(g,k){
 if(!assembly){
  assembly=new T.Group()
  fitted(assembly,null,['body','ring','rail','plate','lab','port','hades'],.94)
 }
 const body=assembly.clone(true);g.add(body)
 const extra=group(g)
 line(extra,points,track,1.5,true);line(extra,pilot,gold,1.18,true)
 const land=[201,-25,97],depot=[431,0,100],grid=[523.3,0,8]
 const road=[depot,[431,0,0],[201,0,0],[201,0,100],land]
 const pins=[label('W05 · R02',depot,56,-59,blue),
  label('R01 · 生活交接',land,-59,65,mint),label('PM-01 · 配电',grid,55,-54,gold),label('母港 C · 保留',[316,-87,0],56,62,violet)]
 const c=k===2?red:mint
 if(k!==1){
  line(g,road,c,1.44,true)
  if(k===2)volume(g,[431,0,52,26,28,24],red,.35)
 }else{
  line(g,grey,red,1.7,true);line(g,clean,blue,1.7,true)
  pins.push(label('LC-01 · 独立待验',grey.at(-1),-50,-75,red))
 }
 for(const [p,t] of [[depot,blue],[land,mint],[grid,gold]])mark(g,t,p,4.52)
 const bead=mark(g,c,depot,3.26)
 const curve=new T.CurvePath();road.slice(1).forEach((v,i)=>curve.add(new T.LineCurve3(new T.Vector3(...road[i]),new T.Vector3(...v))))
 const view=cam([330,-5,0],[.28,.73,1],735,344,pins)
 return {view,frame(s){extra.visible=s.extra;bead.visible=k!==1
  bead.position.copy(curve.getPoint(k===2?.065:clamp(s.time/100))) }}
}
export function make(world,id){
 const root=group(world),cache=[]
 let on
 return {root,set(s){
  const k=s.mode
  if(!cache[k]){
   const g=group(root)
   const a=({deck:room,energy,stores,aux:island,ticket,joint,access:(p,n)=>room(p,n,true),map})[id](g,k)
   cache[k]={g,...a}
  }
  on=cache[k];cache.forEach(q=>q.g.visible=q===on)
  return on.view
 },frame:s=>on.frame(s)}
}
