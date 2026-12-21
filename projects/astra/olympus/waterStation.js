import * as T from 'three'
import {handling,myrmidon} from './myrmidon.js'
import {destinations,capacity} from './delivery.js'

const navy=0x142633,steel=0x526b81,white=0xb4c5cb,orange=0xff893e,ice=0x77edff
const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,24)
const materials=new Map()
function part(g,c,x,y,z,w,h,d,shape=cube){
 if(!materials.has(c))materials.set(c,c===ice||c===orange?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.21}))
 const m=new T.Mesh(shape,materials.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d)
 return m
}
// Wall-mounted receiving tank. The gauge and terminal use signed quantities.
export function station(root,i){
 const {code,x,z,label}=destinations[i]
 const g=new T.Group();g.position.set(x,0,z);root.add(g);g.name=code+' / 净水接收端'
 const b=(...p)=>part(g,...p)
 b(navy,0,.01,-.065,1,.99,.22)
 // M01 and M02 are bolted to the existing worktops.
 if(i){
  const floor=i===1?-.58:-.645
  for(const side of [-1,1])b(steel,side*.38,(floor-.48)/2,0,.094,-.48-floor,.25)
  b(navy,0,floor+.017,0,1.05,.034,.37)
 }
 for(const s of [-1,1]){
  b(steel,s*.474,.01,.071,.047,.99,.11)
  b(white,0,.01+s*.488,.035,1.03,.078,.28)
  b(steel,-.241,.01+s*.321,.14,.339,.09,.339,drum)
 }
 b(orange,0,-.419,.079,.88,.024,.03)
 b(navy,-.241,0,.14,.296,.57,.296,drum)
 const level=b(0x268ed4,-.241,0,.14,.303,1,.303,drum)
 b(steel,-.241,.99,0,.071,1.09,.071,drum)
 const lamp=b(ice,.192,-.27,.073,.384,.023,.03)
 const cv=document.createElement('canvas');cv.width=448;cv.height=380
 const c=cv.getContext('2d'),map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(.49,.416),new T.MeshBasicMaterial({map}))
 m.position.set(.18,.07,.09);g.add(m)
 let last=''
 return state=>{
  const n=state?.levels[i]||0,p=state?.pose,active=p?.to===i&&p.flow>0&&p.flow<1
  const line=active?'接收中':state?.demo?'演练':'净水'
  const id=n+line
  if(id===last)return
  last=id
  lamp.visible=!!active||n>0
  level.visible=n>0;level.scale.y=.54*n/capacity;level.position.y=-.27+level.scale.y/2
  c.fillStyle='#061d2b';c.fillRect(0,0,448,380)
  c.fillStyle='#a4f4ff';c.font='bold 46px sans-serif';c.fillText(code+'   '+label,20,72)
  c.fillStyle='white';c.font='bold 87px sans-serif';c.fillText(n+' kg',20,181)
  c.fillStyle='#375569';c.fillRect(20,220,408,21);c.fillStyle='#60e5ff';c.fillRect(20,220,408*n/capacity,21)
  c.fillStyle='#ffbc76';c.font='42px sans-serif';c.fillText(line+' / '+capacity+' kg',20,320)
  map.needsUpdate=true
 }
}
export function picker(hall,b,sign){
 // The rail carries the tray. W05 has no wheel travel relative to it.
 const parkedZ=handling(0).z
 const bot=myrmidon(),g=new T.Group()
 g.name='W05 / 取罐工蚁';hall.add(g);g.add(bot.root)
 b(navy,0,1.324,108.68,30.67,.149,.295)
 b(orange,0,1.31,108.526,30.6,.022,.008,true)
 part(g,steel,0,1.258,108.68,.54,.172,.379)
 part(g,ice,0,1.24,108.48,.3,.024,.018)
 const rail=part(g,steel,0,0,108.423,.113,1,.122)
 const tray=part(g,white,0,0,108.63,.54,.052,.54)
 const fork=part(hall,steel,0,0,0,.26,.038,.61)
 // The pump draws from above, leaving two floor patrol lanes clear.
 b(navy,0,1.11,109.09,.68,.42,.49)
 sign('W05  /  泵站',0,1.092,108.835,.56)
 const valve=part(hall,white,0,0,109.09,.105,1,.105,drum)
 const tip=part(hall,orange,0,0,109.09,.172,.06,.172,drum)
 const tank=new T.Group();hall.add(tank)
 const fluid=part(tank,0x248bca,0,0,0,.308,1,.308,drum)
 part(tank,navy,0,0,0,.3,.33,.3,drum)
 for(const s of [-1,1]){
  part(tank,white,0,s*.158,0,.34,.049,.34,drum)
  part(tank,orange,s*.171,0,0,.024,.155,.152)
 }
 const gauge=part(tank,ice,0,.1,0,.315,.021,.315,drum)
 return p=>{
  const x=p?.x??0,y=(p?.y??.27)-.57
  g.position.x=x
  bot.root.position.set(0,y,108.71)
  bot.pose({reach:p?.reach||0,grip:p?.grip||0,lift:p?.lift||0,inset:p?.inset||0,scan:0,travel:0,carrying:p?.grip===1,z:parkedZ})
  tray.position.y=y-.026;rail.position.y=(y+1.28)/2;rail.scale.y=1.28-y
  const end=.825-.278*(p?.sealValve||0)
  valve.scale.y=1-end;valve.position.y=(1+end)/2;tip.position.y=end
  tank.visible=fork.visible=!!p
  if(!p)return
  const a=p.source.slot
  fork.position.set(a.x,a.y-.203,109.98-.65*p.fork)
  tank.position.set(p.grip===1?x:a.x,p.grip===1?p.y+.095*p.lift:a.y,p.z)
  gauge.position.y=-.12+.214*p.level;gauge.visible=p.level>0
  fluid.visible=p.level>0;fluid.scale.y=.294*p.level;fluid.position.y=-.147+fluid.scale.y/2
 }
}
