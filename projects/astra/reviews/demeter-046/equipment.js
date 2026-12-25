import {T,C,V,P,group,box,tube,line,hoop,shaft,pack,pane,pin,cam,volume,title,ann,disc} from '../flow-045/kit.js'
import {trace} from '../flow-045/overview.js'
import {surface} from '../hades-043/surface.js'
import {idleHall} from '../flow-045/hall.js'
import {buildRack} from '../../olympus/flowRig.js'
import {handling,portals} from '../../olympus/flowSpec.js'
import {bayX} from '../../olympus/stockWalk.js'
import {socket,paths,replay,site} from './plan.js'
const up=[0,1,0],zAxis=[0,0,1]
const gold=0xf2ad53
function block(p,x,y,z,ore){
 const g=group(p,x,y,z),c=ore?gold:C.drain
 box(g,C.ink,0,0,0,.378,.305,.32)
 for(const k of [-1,1]){
  box(g,C.steel,0,k*.143,0,.4,.037,.36)
  box(g,c,0,0,.16*k,.355,.231,.015)
  box(g,C.white,.145*k,0,0,.03,.303,.347)
  box(g,C.edge,k*.198,0,0,.026,.242,.23)
  box(g,C.dark,0,-.031,.174*k,.194,.061,.009)
  box(g,ore?C.lab:C.orange,0,.14,.182*k,.3,.02,.004,true)
 }
 for(let i=-2;i<=2;i++)box(g,C.edge,i*.064,.165,0,.032,.009,.32)
 return g
}
function move(path,u){
 const points=path.map(v=>V(...v)),curve=new T.CurvePath()
 for(let i=1;i<points.length;i++)if(points[i].distanceTo(points[i-1])>1e-6)curve.add(new T.LineCurve3(points[i-1],points[i]))
 return curve.getPoint(Math.min(1,Math.max(0,u)))
}
export function drawRack(scene){
 const root=group(scene),hall=surface([idleHall(new T.Group())])
 root.add(hall)
 hall.material=hall.material.clone()
 hall.material.clippingPlanes=[new T.Plane(V(1,0,0),1.85),new T.Plane(V(-1,0,0),5.65),
  new T.Plane(V(0,0,1),-108.7),new T.Plane(V(0,0,-1),112.75),new T.Plane(V(0,-1,0),1.29)]
 const dock=group(root),rig=buildRack(dock),fixed=group(root),extras=group(root)
 const hatch=rig.g.children.find(o=>o.isMesh&&Math.abs(o.position.x-1.386)<.01&&Math.abs(o.position.y-1.82)<.01)
 const pathG=paths.map((path,i)=>{
  const a=group(root);trace(a,path,i?C.lab:C.drain,.024,.72);return a
 })
 const loads=[block(root,0,0,0,false),block(root,0,0,0,true)],end=group(root)
 for(let kind=1;kind<=2;kind++)for(let i=1;i<6;i++){
  const at=socket(4,kind,i)
  block(i>=2?end:fixed,...at.toArray(),kind===1)
 }
 for(let i=0;i<5;i++){
  const at=socket(4,0,i),g=group(fixed,...at.toArray())
  for(const [y,c,r,l] of [[0,C.clean,.146,.36],[-.17,C.white,.157,.06],[.17,C.white,.157,.06],[.22,C.edge,.071,.04]])shaft(g,c,[0,y,0],up,l,r)
 }
 title(fixed,'S04    /    DEMETER',[bayX(4),1.18,109.53],3.12,.32,'#132533','#e5effc',[0,P,0])
 pack(fixed);pack(end)
 for(const k of ['lane','shift'])volume(extras,handling[k],C.pass,.13,true)
 volume(extras,portals.residue,C.violet,.17,true)
 const alert=group(root)
 title(alert,'HOLD    /    M  06  ·  06',[1.87,1.18,109.48],3.08,.32,'#71221a','#ffead1',[0,P,0])
 function frame(s){
  const i=s.mode-1
  loads.forEach((o,j)=>o.position.copy(move(paths[j],i===j?(s.time-2)/12:0)))
  if(hatch)hatch.position.x=1.386+(i>=0&&i<2&&s.time>=1&&s.time<14?.68:0)
 }
 return {root,frame,set(s){
  const pick=s.mode===1||s.mode===2,ore=s.mode===2
  end.visible=alert.visible=s.mode===3;extras.visible=s.extra
  pathG.forEach((g,i)=>g.visible=s.mode===i+1)
  dock.visible=pick
  if(pick)return cam([2.37,.82,111.13],[-.58,.55,1],8.6,5.99,[
   pin('S04 · 货侧顶口',portals.residue, -65,-60,C.violet,1),pin('独立封存座',[4.46,2.66,113.1],46,-37,C.drain),
   pin(ore?'M-01 · 领料':'R-01 · 后抽',paths[+ore][0],ore?54:-64,77,ore?C.lab:C.drain,1),pin('巡检侧保持畅通',[1.85,-1.42,109],50,53,C.pass)])
  return cam([1.875,-.18,109.82],s.mode===3?[.075,.13,-1]:[.38,.38,-1],5.9,4,[
   pin('净水位 · 保留',socket(4,0,0).toArray(),-58,-55,C.clean,1),
   pin(s.mode===3?'矿架已满':'M-01 · 精矿',paths[1][0],-34,75,s.mode===3?C.warning:C.lab,1),
   pin('R-01 · 尾料',paths[0][0],54,-47,C.drain,1)])
 }}
}

function filter(p,split){
 const g=group(p),stroke=split?.45:0
 for(const s of [-1,1]){
  const y=s*(.395+stroke*1.55)
  for(const [off,c,r,h] of [[0,C.navy,.345,.09],[.05,C.edge,.322,.046],[.088,C.dark,.22,.042],[.15,C.steel,.09,.104],[.219,C.orange,.121,.04]])
   shaft(g,c,[0,y+s*off,0],up,h,r,false,48)
  for(let j=0;j<12;j++){
   const a=j*P/6
   shaft(g,C.light,[.286*Math.sin(a),y+s*.082,.286*Math.cos(a)],up,.036,.022,false,6)
  }
 }
 for(const s of [-1,1]){
  const h=group(g,s*stroke*1.53,0,0);h.rotation.z=P/2
  ann(h,C.steel,0,.268,.319,.684,s>0?P/2:-P/2,P)
  for(let k=-2;k<=2;k++)ann(h,k?C.edge:C.orange,k*.146,.319,.341,.032,s>0?P/2:-P/2,P)
 }
 const core=group(g,0,0,stroke*.55)
 shaft(core,C.dark,[0,0,0],up,.661,.165)
 for(let i=0;i<38;i++){
  const p=group(core);p.rotation.y=i*P/19
  box(p,i%3?0xe9b871:0xffda9d,0,0,.192,.019,.593,.078)
 }
 for(const i of [-1,1])shaft(core,C.orange,[0,i*.315,0],up,.055,.232)
 if(split){
  for(const s of [-1,1]){
   line(g,[[0,s*.36,0],[0,s*1.08,0]],C.violet,.007,true)
   line(g,[[s*.2,0,0],[s*.82,0,0]],C.violet,.007,true)
  }
 }
 return pack(g)
}
function carcass(p,halt){
 const color=halt?C.warning:C.mint
 for(const s of [-1,1]){
  box(p,C.navy,0,s*1.05,0,3.35,.24,1.97)
  box(p,C.white,0,s*1.094,0,3.28,.123,2)
  box(p,C.steel,0,s*.984,.981,3.34,.069,.033)
  box(p,C.orange,0,s*1.087,.999,3.33,.024,.002)
  box(p,C.steel,s*1.595,0,0,.157,2.09,1.99)
  for(let j=0;j<5;j++)box(p,C.white,s*1.651,0,-.766+j*.384,.048,1.63,.352)
  box(p,C.dark,s*1.609,0,.958,.122,1.96,.072)
  for(let j=-6;j<=6;j++)box(p,j%2?C.orange:C.edge,s*1.604,j*.123,.995,.073,.052,.008).rotation.z=.35
  for(let k=-1;k<=1;k++){
   box(p,C.ink,s*.818,0,k*.8,.053,1.81,.09)
   box(p,C.steel,s*.814,.91,k*.76,1.38,.056,.088)
  }
  for(let k=-1;k<=1;k+=2){
   box(p,C.ink,k*.79,s*.877,.93,1.446,.136,.126)
   for(let j=0;j<5;j++)box(p,j?C.edge:color,k*.79+(j-2)*.19,s*.878,.997,.127,.042,.005,true)
  }
 }
 box(p,C.navy,0,0,-.892,3.14,1.94,.211)
 box(p,C.ink,0,0,0,.128,2.01,1.98)
 box(p,C.white,0,0,.94,.07,1.82,.109)
 for(let j=0;j<15;j++)box(p,C.steel,-1.42+j*.202,0,-.74,.069,1.78,.13)
 for(const s of [-1,1]){
  const x=s*.79
  for(const k of [-1,1]){
   const a=x+k*.51
   shaft(p,C.edge,[a,0,.244],up,1.72,.052)
   for(const y of [-.723,-.32,.32,.7])shaft(p,C.navy,[a,y,.244],up,.098,.085)
   line(p,[[a,.68,.239],[a,.68,.48],[a-.18*k,.68,.48]],s<0?C.lab:C.drain,.024)
  }
  box(p,C.steel,x,-.665,.09,1.21,.11,1.38)
  for(let j=-4;j<=4;j++)shaft(p,C.ink,[x+j*.128,-.576,.23],zAxis,.95,.053)
  for(let j=-1;j<=1;j+=2){
   box(p,C.white,x+j*.504,-.09,.58,.092,.28,.32)
   box(p,C.orange,x+j*.456,-.095,.565,.038,.212,.276)
  }
  const window=box(p,pane(halt?C.warning:C.clean,halt?.18:.067),x,0,.904,1.414,1.567,.027)
  for(let j=0;j<(halt?14:1);j++)box(p,halt?C.steel:color,x,.75-j*.113,.924,1.4,halt?.099:.017,.028,!halt)
 }
 title(p,'D  /  01     MASS',[-.785,1.083,1.003],1.26,.155,'#152736','#ffce80')
 title(p,'D  /  02     FILTER',[.785,1.083,1.003],1.26,.155,'#152736','#ff9883')
 // Opposed weigh plates and a replaceable liner.
 for(const [y,c,r,h] of [[.675,C.steel,.147,.34],[.511,C.orange,.29,.083],[.414,C.ink,.321,.099],[-.477,C.steel,.356,.161],[-.367,C.lab,.316,.051]])
  shaft(p,c,[-.79,y,.23],up,h,r,false,36)
 const carrier=block(p,-.79,-.17,.23,true);carrier.scale.setScalar(1.04)
 for(let j=0;j<7;j++)box(p,j<5?C.lab:C.steel,-1.003+j*.068,.154,.767,.044,.024,.018,true)
 const cart=filter(p,false);cart.position.set(.79,.026,.24)
 for(let j=-1;j<=1;j+=2){
  for(let k=-1;k<=1;k++){
   box(p,C.edge,j*.79,-.988,.29+k*.48,1.32,.065,.17)
   box(p,C.navy,j*.79,-.778,.91,1.25,.13,.075)
  }
  for(let i=-2;i<=2;i++)box(p,C.edge,j*.79+i*.113,-.767,.958,.064,.037,.02)
 }
 pack(p)
}
export function drawCell(scene){
 const root=group(scene),normal=group(root),stop=group(root),detail=group(root),extra=group(root)
 carcass(normal,false);carcass(stop,true);filter(detail,true)
 for(const key of ['access','spare']){
  const b=site[key].map((v,i)=>i<3?v-site.frame[i]:v)
  volume(extra,b,C.violet,.104,true)
 }
 const alignment=group(root);volume(alignment,[0,0,0,2.69,3.12,1.32],C.violet,.063,true)
 const service=group(root)
 for(const x of [-1.28,-.3,.3,1.28])box(service,C.edge,x,-.68,1.409,.055,.066,.787)
 const spare=block(service,-.79,-.5,1.535,true)
 box(service,C.steel,-.79,-.688,1.407,1.21,.07,.787)
 return {root,set(s){
  const split=s.mode===1,side=s.mode===3
  normal.visible=s.mode===0||side;stop.visible=s.mode===2;detail.visible=split
  extra.visible=(s.extra||side)&&!split;alignment.visible=split&&s.extra;service.visible=side
  if(split)return cam([0,0,0],[.42,.48,1],3.93,3.4,[
   pin('端盖与封签',[0,1.16,0],55,-35,C.white,1),pin('可检外壳',[-.96,.14,0],-33,-51,C.white),
   pin('污染芯 · 单独封装',[0,0,.41],65,55,C.drain,1),pin('底部集液',[0,-1.16,0],-68,35,C.lab)])
  return cam([s.extra||side?.94:0,0,side?.42:0],side?[.76,1,1]:s.mode===2?[-.35,.25,1]:[.46,.35,1],s.extra||side?7.8:5.24,side?4.9:3.55,[
   pin('复秤 · 单批',[-.81,.18,.58],-64,-74,C.lab,1),
   pin(s.mode===2?'双闸闭锁':'滤芯隔离舱',[.83,.13,.58],70,-57,s.mode===2?C.warning:C.drain,1),
   pin('独立隔壁',[0,-.42,.96],-45,95,C.white),
   ...(side||s.extra?[pin('抽换 0.85 m',[-.79,-.6,1.78],48,67,C.violet,1),pin('扩建留空',[3.22,1,.75],21,-58,C.violet)]:[])])
 }}
}

export function drawSafety(scene){
 const root=group(scene),extra=group(root),modes=[]
 for(const x of [.6,1.55])volume(extra,[x,.42,0,.85,.85,1.05],C.violet,.096,true)
 for(let i=0;i<4;i++){
  const p=group(root),test=replay(i),ok=test.state==='duplicate',c=ok?C.mint:C.warning
  modes.push(p)
  box(p,C.navy,0,-.18,0,4.9,.36,1.49)
  for(const d of [-1,1]){
   box(p,C.edge,0,-.087,d*.697,4.9,.17,.118)
   box(p,C.orange,0,-.268,d*.75,4.9,.044,.012)
   box(p,C.steel,0,.026,d*.407,4.72,.063,.066)
  }
  for(let j=0;j<35;j++)shaft(p,C.steel,[-2.295+j*.135,.02,0],zAxis,.694,.052)
  for(const x of [-.46,.5,1.46]){
   for(const z of [-.49,.49])box(p,C.navy,x,.56,z,.076,1.09,.08)
   box(p,C.steel,x,1.1,0,.102,.139,1.09)
   box(p,c,x,1.177,0,.054,.023,.762,true)
  }
  for(const x of [.07,1.04])box(p,pane(ok?C.mint:C.drain,.15),x,.55,.488,.869,.82,.015)
  if(i===0){
   box(p,C.white,-1.58,.38,0,.664,.62,.636)
   for(const x of [-1.78,-1.38])box(p,C.orange,x,.375,0,.066,.647,.665)
  }
  if(i!==0)for(const k of [0,1]){
   const pack=block(p,(i===1?-1.839:.048)+k*.955,.339,0,!k);pack.scale.setScalar(1.54)
  }
  const text=['HOLD    /    00','LOCK    /    00','D-01    /    01','CHECK    /    00'][i]
  title(p,text,[.517,-.16,.765],1.86,.252,'#182735',ok?'#83fdd6':'#ff9789')
  title(p,'C01    /    IN',[-1.514,-.16,.765],1.18,.217)
  if(!ok)for(const h of [.31,.59,.87])box(p,c,-.456,h,0,.035,.057,.94,true)
  pack(p)
 }
 return {root,set(s){
  modes.forEach((p,i)=>p.visible=i===s.mode);extra.visible=s.extra
  return cam([0,.36,0],[s.mode===1?-.49:.39,.66,1],6.24,3.28,[
   pin(['封箱待位','断电保位','来料位已释放','禁止补记'][s.mode],[-1.51,.47,0],-47,-63,C.lab,1),
   pin(['无成对空位','等待复核','一条回执','短少 0.2 kg'][s.mode],[.56,1.1,0],50,-64,s.mode===2?C.mint:C.warning,1),
   pin(s.mode===2?'净入 16.0 kg':'未入账',[.54,-.12,.762],33,58,C.white)])
 }}
}
