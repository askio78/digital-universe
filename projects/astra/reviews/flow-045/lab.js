import {C,P,group,V,box,disc,tube,line,ball,flange,wheel,pack,pin,cam,volume,mark,title} from './kit.js'
import {fitted,trace} from './overview.js'
import * as p from './plan.js'

function intake(g){
 const c=group(g,288.1,-3.05,-24.72)
 // Isolating valves stay attached. The internal cassette alone comes out.
 box(c,C.navy,0,.275,0,2.36,.124,.77)
 for(const s of [-1,1]){
  box(c,C.steel,s*1.13,0,0,.094,.63,.78)
  for(const z of [-.32,.32])box(c,C.edge,s*1.13,.66,z,.08,.68,.081)
  disc(c,C.dark,s*.98,0,0,.24,.14)
  disc(c,C.edge,s*.92,0,0,.207,.06)
  for(const z of [-.3,.3])box(c,C.edge,s*.94,0,z,.05,.59,.05)
 }
 const skid=group(c)
 disc(skid,C.dark,-.41,0,0,.279,.92)
 for(let i=0;i<13;i++)disc(skid,C.steel,-.794+i*.055,0,0,.297,.031)
 disc(skid,C.lab,-.34,0,0,.304,.109)
 disc(skid,C.edge,.015,0,0,.215,.25)
 disc(skid,C.white,.563,0,0,.31,.646)
 disc(skid,C.steel,.54,0,0,.32,.29)
 box(skid,C.navy,.39,0,-.327,.7,.28,.08)
 box(skid,C.mint,.15,.05,-.377,.106,.038,.014,true)
 box(skid,C.orange,.48,-.042,-.374,.39,.031,.014)
 for(const z of [-.35,.35])box(skid,C.edge,0,-.30,z,1.71,.064,.065)
 for(const x of [-.81,.81])box(skid,C.white,x,-.23,0,.096,.068,.72)
 title(skid,'M01   /   PUMP',[.44,.046,-.373],.36,.065,'#101d25','#ddfaff',[0,P,0])
 pack(skid);return skid
}
export function drawLab(scene){
 const root=group(scene),near=group(root),total=group(root),skidArea=group(root),guide=group(root)
 const source=group(root)
 const skid=intake(root)
 line(source,[...p.branch.slice(0,3),[287.11,-3.05,-24.72]],C.steel,.125)
 line(source,[[289.09,-3.05,-24.72],...p.branch.slice(3)],C.steel,.125)
 for(let i=1;i<p.branch.length;i++){
  const a=V(...p.branch[i-1]),d=V(...p.branch[i]).sub(a),l=d.length()
  d.normalize()
  for(let k=.22;k<l-.04;k+=2.06){
   const pos=a.clone().addScaledVector(d,k).toArray()
   if(i===3&&pos[0]>286.8&&pos[0]<289.36)continue
   flange(source,pos,d.toArray(),.102,C.lab)
   if(i===3){
    box(source,C.steel,pos[0],-2.97,-24.72,.08,.42,.39)
    box(source,C.ink,pos[0],-2.74,-24.72,.14,.047,.51)
   }
  }
 }
 // Two block valves and a sample point on the branch. The lateral boss ends at the tee.
 for(const y of [-4.12,-5.15,-6.24]){
  tube(source,C.navy,[326.6,y-.231,-24.72],[326.6,y+.231,-24.72],.177)
  for(const s of [-1,1])flange(source,[326.6,y+.225*s,-24.72],[0,1,0],.108,C.lab)
  box(source,C.lab,326.6,y,-24.82,.205,.29,.093)
  box(source,C.dark,326.6,y,-24.874,.139,.19,.025)
  box(source,C.mint,326.6,y,-24.892,.108,.052,.015,true)
 }
 for(const x of [325.97,327.23]){
  disc(source,C.white,x,-6.9,-23.6,.265,.13)
  disc(source,C.ink,x+.062,-6.9,-23.6,.244,.16)
  disc(source,C.lab,x+.045,-6.9,-23.6,.251,.03)
 }
 box(source,C.orange,326.6,-6.9,-23.6,.55,.48,.49)
 box(source,C.steel,326.6,-6.62,-23.6,.4,.076,.4)
 for(const z of [-24.42,-24.06])flange(source,[326.6,-6.9,z],[0,0,1],.126,C.orange)
 pack(source)
 const all=[308.5,-4.2,-23.4,65,12,18]
 fitted(total,all,['lab','rail','plate','hades'],.63)
 trace(total,p.branch,C.lab,.146,8);trace(total,p.points.slice(0,4),C.track,.122,8)
 trace(total,p.pilot.slice(0,6),C.pilot,.126,8)
 trace(total,[p.takeoff[0],[322.5,-8.08,-23.6],...p.takeoff.slice(1)],C.violet,.11,7,.7,true)
 const former=trace(total,p.former,C.violet,.148,8,.92,true)
 const cross=mark(total,C.warning,p.takeoff[0],.46)
 for(const x of [304.5,317.12])volume(guide,[x,-4.5,-22,3.4,12.6,3],C.pass,.11,true)
 volume(guide,p.junction,C.lab,.07,true)
 volume(guide,[319.2,-4.25,-26.2,22.6,1.6,1.6],C.track,.054,true)
 volume(guide,p.skidOut,C.violet,.1,true)
 fitted(near,[325.4,-5,-24,14.7,7.8,9],['rail','plate'])
 fitted(skidArea,[287.8,-2.2,-25,10,5.6,5.5],['lab'],.49)
 const tracks=group(skidArea)
 for(const x of [287.19,289.01])for(const z of [-25.055,-24.385])
  tube(tracks,C.violet,[x,-3.25,z],[x,-4.58,z],.021,true)
 volume(tracks,p.skidOut,C.violet,.1)
 return {root,set(s){
   total.visible=s.mode<2;near.visible=s.mode===2;skidArea.visible=s.mode===3;guide.visible=s.extra
   skid.position.y=skidArea.visible?-1.2:0
   former.visible=cross.visible=s.mode===1
   source.visible=true
   if(near.visible)return cam([325.1,-5.68,-24.07],[.34,.18,1],13.8,9.5,[
    pin('B1 · 原箱轨',[324.6,-4.25,-26.2],62,-55,C.track,1),pin('P-01 · 原管路',[329.2,-6.90,-23.6],-39,54,C.pilot),
    pin('新增三通',p.joint,-27,76,C.lab,1),pin('X02 · 保留盲板',[322.5,-7.7,-23.6],75,30,C.violet),
    pin('先隔离再切换',[326.6,-4.12,-24.72],-70,-76,C.mint)])
   if(skidArea.visible)return cam([287.6,-2.7,-24.98],[-.39,-.32,-1],9.6,6.8,[
    pin('下抽 1.20 m',[288.1,-4.25,-24.72],-57,64,C.lab,1),
    pin('W06 · 隔离柜',p.branch[0],51,-48,C.mint),
    pin('固定阀座',[289.2,-3.03,-24.72],-68,-53,C.white)])
   return cam([307.5,-4.63,-24.1],[.32,.61,.89],62,30,[
    pin('M01 · 柜后引出',p.branch[0],-28,-78,C.lab,1),pin('B1 · 原线',[320.4,-4.25,-26.2],54,-96,C.track,1),
    pin('新增三通',p.joint,57,53,C.lab),
    pin(s.mode?'旧终点与盲板重叠':'X02 · 保持断开',p.takeoff[0],-45,100,C.violet),
    pin('避开 HX 双井',[304.5,-4.5,-22],-56,71,C.pass)])
 }}
}
