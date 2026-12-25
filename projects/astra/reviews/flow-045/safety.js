// Detached state diagrams. No live valve, pressure or inventory code.
import {C,group,box,disc,ball,tube,pin,cam,pack,title,flange,volume} from './kit.js'
const lanes=[
 [4.05,C.clean,'W05   净水','供水总管'],
 [1.25,C.drain,'E02   废水','密闭预处理'],
 [-1.55,C.pilot,'M01   浓液','P-01  计量端'],
 [-4.35,C.track,'B1   原箱轨','LC-01  原收箱位']
]
function gate(p,x,y,c){
 const g=group(p,x,y)
 ball(g,C.steel,[0,0,0],.53)
 for(const s of [-1,1])flange(g,[s*.59,0,0],[1,0,0],.315,c)
 tube(g,C.edge,[0,.15,0],[0,.64,0],.153)
 box(g,C.ink,0,.8,0,.95,.51,.65)
 box(g,C.edge,0,1.08,0,.97,.075,.66)
 box(g,C.white,0,.84,.339,.73,.24,.028)
 tube(g,C.ink,[0,0,.42],[0,0,.66],.361)
}
function chevron(p,x,y,c){
 for(const sign of [-1,1]){
  tube(p,c,[x-.14,y+.21*sign,.39],[x+.12,y,.39],.05,true)
 }
}
export function drawSafety(scene){
 const root=group(scene),panel=group(root),paths=group(root)
 const states=lanes.map(([y,c,left,right],i)=>{
  const plate=group(panel,0,y),on=group(root,0,y),off=group(root,0,y)
  box(plate,C.ink,0,.24,-.91,21.28,2.67,.33)
  for(const s of [-1,1]){
   box(plate,C.steel,s*9.92,.26,-.52,.27,2.62,.93)
   box(plate,C.navy,s*8.16,.2,-.005,3.66,1.59,.6)
   box(plate,c,s*9.86,.2,.34,.096,1.49,.086,true)
   title(plate,s<0?left:right,[s*8.08,.2,.32],3.29,.64,'#152938','#e6f1fd')
   for(const n of [-1,1])ball(plate,C.edge,[s*9.64,.18+.57*n,.31],.052)
  }
  box(plate,C.steel,0,-.85,-.78,20,.063,.5)
  if(i<3){
   disc(plate,C.steel,0,0,0,.291,12.92)
   disc(plate,c,0,0,0,.309,12.81)
   for(const x of [-4.43,4.43]){
    gate(plate,x,0,c)
    box(on,C.mint,x,0,.673,.488,.105,.025,true)
    box(off,C.warning,x,0,.673,.105,.488,.025,true)
    box(on,C.mint,x,.84,.36,.66,.158,.042,true)
    box(off,C.warning,x,.84,.36,.66,.158,.042,true)
   }
   for(const x of [-1.07,1.07])flange(plate,[x,0,0],[1,0,0],.35,c)
   for(let j=-2;j<=2;j++)disc(plate,j===0?C.ink:C.edge,j*.342,0,0,.49,.275)
   for(const x of [-.7,.7])disc(plate,c,x,0,0,.507,.105,true)
   for(const x of [-3,-2.45,-1.9,1.9,2.45,3])chevron(on,x,0,C.white)
  }else{
   for(const sign of [-1,1]){
    box(plate,C.edge,0,sign*.37,0,12.85,.18,.67)
    box(plate,c,0,sign*.37,.33,12.85,.07,.083,true)
    for(const x of [-2.85,-2.38,2.38,2.85])chevron(on,x,0,c)
    box(off,C.warning,sign*1.02,0,.56,.21,1.27,.31,true)
   }
   box(plate,C.steel,0,.05,.23,1.64,1.12,.87);box(plate,C.track,0,.05,.68,1.38,.78,.055)
   title(plate,'B1   /   04',[0,.05,.73],1.24,.36)
  }
  if(i<3)box(plate,C.dark,0,0,.69,1.54,.6,.052)
  if(i<3){
   title(on,'通   ·   OPEN',[0,0,.726],1.48,.54,'#0c2c28','#70efcc')
   title(off,'闭   ·   HOLD',[0,0,.726],1.48,.54,'#3a1c1d','#ff9582')
  }
  return {on:pack(on),off:pack(off)}
 })
 pack(panel)
 volume(paths,[0,-6.15,1.1,21,.8,2.4],C.mint,.15)
 for(const k of [-1,1])box(paths,C.mint,0,-6.32,1.08+k*1.17,21,.047,.072,true)
 for(const x of [-9,-5,5,9])chevron(paths,x,-6.25,C.mint)
 title(paths,'人员独立通道     /     CREW',[0,-6.13,2.35],5.11,.59,'#0c2c28','#70efcc')
 return {root,set(s){
  const blocked=s.mode>1,leak=s.mode===1
  paths.visible=s.extra
  for(const [i,o] of states.entries()){
   o.off.visible=blocked||leak&&i<2
   o.on.visible=!o.off.visible
  }
  const t=blocked?'失电锁止':'独立箱轨'
  return cam([0,-.12,0],[.19,.25,1],25,15.9,[
   pin(['定转两端阀组','两路关断 · 复检','液路关闭 · 保位','检漏合格后人工复通'][s.mode],[-4.43,4.8,0],-27,-54,s.mode?C.drain:C.clean,true),
   pin(blocked?'待复核 · 禁止自启':leak?'独立计量 · 互锁':'单源占用',[4.43,-1.55,.7],59,38,blocked?C.lab:C.pilot),
   ...(!s.extra?[pin(s.mode===3?'核对在途箱号':t,[0,-4.35,0],-66,55,C.track,true)]:[])])
 }}
}
