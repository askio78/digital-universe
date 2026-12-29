import {T,box,group,title,css,pack,line} from '../reviews/flow-045/kit.js'
import {deck,color,edge,ink,navy,steel,light,pi} from '../reviews/zeus-050/model.js'
import {installFore,openEnd} from './foreRig.js'
import {structuralProof,hardware} from './foreStructure.js'
import {loadCase} from './zeusBays.js'

// One installation. The cutaway cameras hide the outer skin only.
// Bridge furniture and all rack geometry come from the approved B layout.
export function commandRig(scene,bridge,cores){
 const root=group(scene),terminals=group(bridge),parts=[]
 root.name='ZEUS + ATHENA / B'
 terminals.name='BR / direct channels'
 const syncFore=installFore(root,cores)
 const stop=group(root,118,-.18,-1.658)
 box(stop,ink,0,0,0,2.16,.93,.115)
 title(stop,'LOCAL   /   就地接管   ·   ⇧ Z',[-.13,0,.06],1.68,.35)
 box(stop,0xf45732,.87,0,.074,.26,.26,.097,true)
 stop.traverse(o=>o.layers.set(1))
 for(const b of cores.bays){
  const i=b.i,c=color(i),bay=deck(root,i,{detail:true,people:false})
  openEnd(bay)
  const rail=bay.draw.userData.rail
  delete bay.draw.userData.rail
  bay.hint.removeFromParent()
  const room=bay.root,skin=group(room),lining=group(room)
  room.name=b.id+' / '+b.label
  const pos=group(terminals,92.54,1.01,7.18*b.d)
  box(pos,ink,0,0,0,3,.612,.22)
  for(const z of [-1,1]){
   title(pos,i?'ATHENA   /   独立直报':'ZEUS   /   调度请求',[0,.01,z*.121],2.79,.434,'#0e2336',css(c),[0,z<0?pi:0,0])
   box(pos,c,0,-.265,z*.132,2.96,.044,.025,true)
  }
  for(const x of [-1.36,1.36])box(pos,edge,x,-.404,0,.08,.224,.15)
  for(const side of [-1,1]){
   if(side===1)box(skin,navy,side*6.965,2.14,8,.07,2.4,6)
   else{
    box(skin,navy,-6.965,2.14,9.46,.07,2.4,3.08)
    box(skin,edge,-6.965,3.07,6.5,.18,.55,3.04)
   }
   box(skin,navy,side*(side>0?5.98:5.53),1.68,5.045,side>0?2.02:1.1,3.36,.085)
   box(skin,navy,side*4,2.92,4.96,2.1,.9,.1)
   box(skin,navy,side*4,2.92,2.42,2.18,.9,.1)
   box(skin,edge,side*4,3.34,3.71,2.2,.12,2.61)
   for(const d of [-1,1]){
    box(skin,steel,4*side+d*1.033,2.79,3.71,.118,1.13,2.59)
    for(const q of [2.48,4.88])box(lining,steel,4*side+d*1.06,1.16,q,.079,2.32,.3)
    box(lining,steel,side*5.94,-.19,8+d*2.28,1,.16,1)
   }
   box(lining,edge,side*4,-.16,3.71,2.19,.1,2.6)
   box(lining,steel,side*5.94,-.16,8,.34,.1,5.6)
   box(lining,light,side*3.44,3.12,6.41,6.6,.065,.095,true)
   line(lining,[[side*4,-.16,2.4],[side*5.2,-.16,5.12],[side*5.2,2.88,5.12],[side*4,2.88,10.55]],side<0?c:edge,.045)
   const id=b.id+((side===b.d)?'2':'1')
   title(lining,id+'   /   主轴',[side*4,2.644,5.035],1.45,.264,'#102135',css(c))
  }
  box(skin,navy,0,1.95,5.08,5.93,2.83,.12)
  box(skin,navy,0,2.86,10.96,13.96,1.03,.068)
  box(skin,navy,0,3.31,8,14,.13,6)
  if(i)box(lining,edge,0,-.19,8,3,.128,1.12)
  title(skin,i?'A     /     独立直报':'Z     /     就地保护',[0,1.56,5.15],3.55,.42,'#0b1927',css(c))
  const lamp=box(room,c,0,2.74,8.95,8.88,.085,.105,true)
  lamp.material=lamp.material.clone()
  pack(lining)
  room.traverse(o=>{o.layers.set(1);o.layers.enable(10+i)})
  skin.traverse(o=>o.layers.set(1))
  parts.push({bay,b,rail,lamp})
  const service=new T.PointLight(0xd9eeff,16,10,1.5)
  service.position.set(0,2.87,6.55);service.layers.set(1);room.add(service)
 }
 terminals.traverse(o=>{o.layers.set(1);o.layers.enable(27)})
 const sun=new T.DirectionalLight(0xd9eaff,2.3)
 sun.position.set(3,8,4)
 const ambient=new T.HemisphereLight(0xf1f9ff,0x90b1de,1.86)
 for(const a of [ambient,sun]){a.layers.set(10);a.layers.enable(11);scene.add(a)}
 function sync(){
  syncFore()
  for(const {bay,b,rail,lamp} of parts){
   for(const [i,q] of b.locks.entries())bay.locks[b.i?1-i:i](q.outer,q.inner)
   bay.draw.position.z=-1.1*b.drawer;rail.position.z=-.55*b.drawer
   lamp.material.color.setHex(b.mode==='运行'?color(b.i):b.mode==='保安'?0xff593c:0x273440)
  }
 }
 function addTo(copy){
  const shell=root.clone(),screens=terminals.clone()
  screens.position.y+=bridge.position.y
  copy.add(shell,screens)
  copy.userData.fore={ports:['Z3','A3'],walls:[112,132,152],load:structuralProof(),equipment:hardware()}
  copy.userData.command={variant:'B',authority:'captain',loads:loadCase(),ports:['Z1','Z2','A1','A2'],access:['ax118','zeusCore','athenaCore']}
 }
 return {sync,root,terminals,addTo}
}
