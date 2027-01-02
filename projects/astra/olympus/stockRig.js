import * as T from 'three'
import {group,box,outline,colors,ring,type} from './passageRig.js'
import {depotHall} from './depotHall.js'
import {person} from './gaiaPerson.js'
import {bayX,patrol} from './stockWalk.js'
import {select11} from './stockLedger.js'
import {post11,checkpoint11} from './stockCrew.js'

export function stockRig(root){
 const {teal,red,yellow,gold}=colors,model=group(root)
 const sync=depotHall(model,()=>{})
 const matrix=new T.Matrix4(),p=new T.Vector3(),scale=new T.Vector3()
 // Cut away the roof and reduce only the opaque side partitions in the
 // instrument. The physical gate, aisle, staff and warehouse remain intact.
 model.traverse(o=>{
  if(!o.isInstancedMesh||!o.count)return
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,matrix)
   p.setFromMatrixPosition(matrix);scale.setFromMatrixScale(matrix)
   if(p.y>1.42||p.z>111.05||p.z<97.14||scale.z>16||scale.x>20&&p.z>110.1){
    o.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));continue
   }
   if(Math.abs(p.z-103)<.26&&Math.abs(p.x)>2&&scale.y>1.7){
    scale.y=.48;p.y=-1.464
    o.setMatrixAt(i,matrix.makeScale(...scale.toArray()).setPosition(p))
   }
  }
 })
 const floor=group(root)
 for(let i=-7;i<=7;i+=2){
  box(floor,0x26445a,i,-1.76,100,1.99,.12,6)
  box(floor,0x9aa9bf,i,-1.696,102.06,1.97,.006,.05)
 }
 for(let j=1;j<=8;j++)type(floor,'S0'+j,bayX(j),107.75,1.4,.239,'#a1f3ff',-1.675)
 type(floor,'R02',-.43,98.43,1.35,.27,'#c2e3f0',-1.68)
 type(floor,'E02',5.1,100.2,1.36,.24,'#b9e3f0',-1.68)
 const zone=outline(floor,yellow,checkpoint11.x-431,-1.664,checkpoint11.z,.95,.03,.87)
 const clean=outline(floor,teal,-5.24,-1.663,100.34,4.64,.032,1.37,.04)
 const side=box(floor,teal,0,-1.647,106,.1,.024,.056,.92,true)
 box(floor,teal,0,-1.646,103.17,.054,.026,5.66,.92,true)
 box(floor,teal,1.475,-1.646,100.34,3,.026,.054,.92,true)
 const marks=[red,yellow].map(c=>outline(root,c,0,-1.187,0,1.18,1.03,1.18))
 const bar=outline(root,red,0,-.42,103,2.62,2.56,.12)
 const s={hub:431,offset:90,inDepot:true,delivery:{levels:[0,0,0]},patrols:[0,1].map(i=>patrol(i).step(0))}
 const actors=new Map(),at=ring(root,0,-1.656,98.4,.505,.047,teal)
 let prev,prior,portal
 return ({d,api:m,status},view,t)=>{
  const {frame:f}=m.s,stop=!!m.stop(),full=!!status?.report
  const live=d.mission.live,rows=live.rows()
  const row=f?.row||m.s.staged||select11(live.state)||rows[0]
  const x=bayX(row?.sector??4)
  side.scale.x=Math.abs(x);side.position.x=x/2
  bar.visible=full
  const p=d.position(),crew=d.crew
  s.liveStock=live;s.gate=d.rail.gate;s.patrols=d.rail.patrols||s.patrols
  s.delivery.stock11=f;s.delivery.locked11=stop
  s.refreshStock=prev!==rows||prior!==row||portal!==!!f
  // Simulated and real displays share materials only, never inventory.
  prev=rows;prior=row;portal=!!f
  sync(s,0)
  if(f)model.getObjectByName('R02 / B01 · MYR-13 原罐核封').traverse(o=>o.layers.set(0))
  for(const a of actors.values())a.root.visible=false
  const pins=[]
  function body(i,x,z,yaw,walk,label){
   if(!actors.has(i))actors.set(i,person(root,i===14?0:i,1,true))
   const a=actors.get(i)
   a.root.visible=true;a.root.position.set(x,-1.698,z);a.root.rotation.y=yaw
   a.pose(walk?'walk':'stand',t*(walk?6:1.3))
   if(label)pins.push([label,x,.36,z])
  }
  for(const a of crew.list){
   const q=crew.location(a)
   if(q.plane!=='R02'||Math.abs(q.x-431)>15.5||q.z<97.2||q.z>108.22)continue
   body(a.i,q.x-431,q.z,q.angle||0,a.yield11?.moving??!!a.leg,a.yield11?.moving?a.r.id+' · 清场':'')
  }
  if(p.plane==='R02'&&Math.abs(p.x-431)<16&&p.z>=97.26)body(14,p.x-431,p.z,0,false,'舰长')
  at.visible=post11(p)
  if(at.visible)at.position.set(p.x-431,-1.656,p.z)
  zone.visible=clean.visible=!f
  marks.forEach((v,i)=>{
   v.visible=!!f&&i===Number(!stop)
   if(f)v.position.set(f.x-.077,-1.204,f.z)
  })
  if(f)pins.unshift([stop?'MYR-13 · 锁车':f.loaded?'原罐 · 15 kg':'B01 · 空车',f.x,-.46,f.z,stop?'bad':'gold'])
  pins.push(['S0'+(row?.sector??4)+' · 原座',x,1,109.57,full?'bad':''],['人员门',0,1.38,103],
    ['育苗接收',3.43,-.22,99.7],['复点线',checkpoint11.x-431,-.82,checkpoint11.z,'gold'])
  if(view==='follow'&&f)return {aim:[f.x,f.tool?-.54:-1.03,f.z+(f.tool?1:0)],width:f.tool?6.35:4.4,
   height:f.tool?6.37:4.15,eye:[.67,.84,-1.24],pins}
  if(view==='gate')return {aim:[0,-.54,103],width:8.51,height:7.22,eye:[-.38,.99,1.47],pins}
  if(view==='rack')return {aim:[x,-.35,108.69],width:7.89,height:6.58,eye:[.37,.68,-1.47],pins}
  if(view==='hall')return {aim:[.42,-.81,100.17],width:16.3,height:11.17,eye:[.09,1.08,1.08],pins}
  if(view==='all'||view==='top')return {aim:[0,-.31,104.78],width:34.86,height:22.2,eye:[.32,1.81,-1.46],pins}
  return {aim:[.25,-.65,103.7],width:17.4,height:17.55,eye:[.29,1.41,-1.08],pins}
 }
}
