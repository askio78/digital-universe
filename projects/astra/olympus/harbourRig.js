import * as T from 'three'
import {portCabins} from './portCabins.js'
import {transfers,titles} from './portTransit.js'
import {person} from './gaiaPerson.js'
import {group,ring,colors,outline} from './passageRig.js'
const {teal,red,yellow,blue}=colors
const v=a=>new T.Vector3(...a)
const flags=['01 · 探索','02 · 登陆','03 · 资源']
// Only this copy is sectioned. Leave installed doors, contact positions,
// lighting materials and armour plates untouched.
function section(root){
 const matrix=new T.Matrix4(),haze=new Map(),curtains=[]
 root.traverse(o=>{
  o.layers.set(0)
  if(!o.isInstancedMesh||/联锁移门|站台联锁门/.test(o.parent.name))return
  const high=[],low=[]
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,matrix)
   const y=matrix.elements[13],h=Math.abs(matrix.elements[5])
   if(y>.92)continue
   if(y+h/2>.12)high.push(matrix.clone())
   else low.push(matrix.clone())
  }
  low.forEach((a,j)=>o.setMatrixAt(j,a));o.count=low.length;o.instanceMatrix.needsUpdate=true
  if(high.length){
   const c=o.material.color
   if(!haze.has(c))haze.set(c,new T.MeshLambertMaterial({color:c,transparent:true,depthWrite:false,opacity:.23}))
   const see=new T.InstancedMesh(o.geometry,haze.get(c),high.length)
   high.forEach((a,j)=>see.setMatrixAt(j,a))
   curtains.push([o.parent,see])
  }
 })
 for(const [a,b]of curtains)a.add(b)
}
function ghost(root,src,alpha){
 if(!src)return
 const g=src.clone(),inks=new Map()
 g.traverse(o=>{
  o.layers.set(0)
  if(!o.isMesh)return
  const m=o.material
  if(!inks.has(m))inks.set(m,new T.MeshLambertMaterial({color:m.color,transparent:true,opacity:alpha,depthWrite:false}))
  o.material=inks.get(m)
 })
 g.visible=true;root.add(g);return g
}
function tracks(root,fit){
 const all=group(root),runs=[]
 const add=(i,list,link=false)=>{
  const points=list.map(v),g=group(all)
  const rail=new T.CurvePath()
  for(let j=1;j<points.length;j++)rail.add(new T.LineCurve3(points[j-1],points[j]))
  const paint=new T.MeshBasicMaterial({color:blue,transparent:true,opacity:.96,depthWrite:false,depthTest:false})
  const tube=new T.Mesh(new T.TubeGeometry(rail,points.length*2,.25,7,false),paint)
  tube.renderOrder=9;g.add(tube)
  runs.push({i,g,paint,link})
 }
 const a=fit.sites
 add(-1,[[318,0,0],...fit.track('axis','hall').getPoints(1).map(q=>q.toArray())])
 add(-2,[[304.65,a.service[1],0],[327.15,a.service[1],0]])
 for(const i of [1,2]){
  const name=transfers[i]
  for(const [start,end]of [['hall',name],[name,'lower']])
   add(start==='hall'?i:i===1?0:3,fit.track(start,end).getSpacedPoints(96).map(q=>q.toArray()))
  add(i,[a[name],a['dock'+i]])
 }
 for(const i of [0,1,2]){
  const site=a['ship'+i]
  add(i,[i?a['dock'+i]:a.lower,site],true)
  add(i,[site,[site[0]+5,site[1],site[2]]],true)
 }
 return {all,runs}
}
export function harbourRig(root,ops,model){
 let source=ops
 const reader={get central(){return source.central},get s(){return source.s}}
 for(const k of ['carAt','berthed','stroke','status'])reader[k]=i=>source[k](i)
 const deck=portCabins(root,reader)
 section(deck.root)
 const paths=new Map(),bodies=group(root)
 const hull=ops.s.fit.fleet.map(f=>ghost(bodies,model.getObjectByName(f.name),.51))
 const neck=ghost(bodies,model.getObjectByName('母港短颈'),.42)
 const frameBodies=new Map()
 const actor=person(root,1,1,true),here=ring(root,0,0,0,.43,.047,teal)
 const car=outline(root,teal,0,0,0,3.69,3.74,3.69,.04)
 const halt=outline(root,red,0,0,0,3.73,3.79,3.73,.16)
 const light=ring(root,0,0,0,3.4,.7,yellow)
 light.material.depthTest=false;light.renderOrder=33
 const gates=Array.from({length:3},()=>outline(root,red,0,0,0,4.3,4.3,4.3,.085))
 let last,prev,until=0,dir=0
 return (a,view,t)=>{
  const {m,p,w,i,live}=a,{s,gate}=m,{fit,trip}=s,sites=fit.sites
  const overview=view==='all'||view==='shell',focus=view==='follow'||view==='top'
  if(source!==m){prev=null;until=0}
  source=m;deck.sync()
  const present=!live||m.inside()||m.near()
  const at=present?[p.x,p.y,p.z]:m.carAt(0).at
  const occupied=m.aboard()||s.stop
  const carNo=trip?.car??(/^(ship|dock)/.test(occupied)?Number(occupied.at(-1)):0)
  const cab=m.carAt(carNo),problem=gate.read(i).fault
  const warn=!!trip?.alarm||!!problem
  if(last!==fit){
   deck.root.traverse(o=>o.layers.set(0))
   if(!paths.has(fit.rise))paths.set(fit.rise,tracks(root,fit))
   last=fit
  }
  for(const [h,map]of paths)map.all.visible=h===fit.rise&&overview
  for(const r of paths.get(fit.rise).runs){
   const selected=r.i===i||r.i===-1||r.i===1&&i===0||r.i===-2&&w?.mode==='neck'
   r.g.visible=!r.link||m.berthed(r.i)
   r.paint.color.setHex(selected?warn?red:teal:blue);r.paint.opacity=selected?1:.33
  }
  // An uninstalled practice height only shows tracks and passenger spaces.
  const fitted=live||fit.rise===24
  bodies.visible=fitted&&(overview||view==='neck')
  if(fitted&&overview&&!frameBodies.has(fit.rise)){
   const skin=model.getObjectByName('母港 C'+fit.rise)?.getObjectByName('双肩弧形框架')
   if(skin)frameBodies.set(fit.rise,ghost(bodies,skin,.19))
  }
  for(const [h,g]of frameBodies)g.visible=h===fit.rise&&overview
  if(neck)neck.visible=bodies.visible
  const pins=[]
  for(const f of fit.fleet){
   const j=f.i,q=m.stroke(j),room=sites['ship'+j]
   if(hull[j]){
    hull[j].visible=overview
    hull[j].position.set(room[0],room[1]-q.drop,room[2])
   }
   gates[j].position.set(...(j?sites['dock'+j]:sites.lower))
   gates[j].visible=!!gate.read(j).fault&&(overview||focus&&v(at).distanceTo(gates[j].position)<4)
   if(overview)pins.push([flags[j]+' · '+(m.berthed(j)?'接收舱':m.status(j)),room[0],room[1]-q.drop-8,room[2]])
  }
  // The follow camera leaves the top and near-side panels transparent.
  // Only remove *other decks* from its line of sight.
  const target=view==='neck'?sites.service:view==='room'?sites['ship'+i]:at
  const cars=['L03 环轨接驳舱','登舰梯 02','登舰梯 03']
  for(const child of deck.root.children){
   if(child.name==='环轨导向灯'){
    child.visible=child.userData.rise===fit.rise&&(overview||focus&&target[1]< -23)
    continue
   }
   if(child.name.includes('导轨')){child.visible=overview||view==='neck'||focus&&target[1]>-24;continue}
   const j=cars.indexOf(child.name)
   const u=j<0?child.position:v(m.carAt(j).at)
   child.visible=overview||u.y-target[1]<.2&&u.y-target[1]>-4.25&&Math.abs(u.z-target[2])<=29
  }
  const shown=present&&(overview||focus||Math.hypot(at[1]-target[1],at[2]-target[2])<10)
  actor.root.visible=here.visible=shown
  if(shown){
   if(prev&&!trip&&Math.hypot(at[0]-prev[0],at[2]-prev[2])>.0001){
    dir=Math.atan2(at[0]-prev[0],at[2]-prev[2]);until=t+.19
   }
   actor.root.position.set(at[0],at[1]-1.676,at[2]);actor.root.rotation.y=w?.dir??dir
   actor.pose((w?w.walking:t<until)?'walk':'stand',t*6)
   here.position.set(at[0],at[1]-1.636,at[2])
  }
  prev=at
  light.visible=overview;light.position.set(...at)
  car.visible=!warn&&(view==='follow'||view==='all')&&(!present||!!trip||!!m.aboard())
  halt.visible=!!trip?.alarm&&(focus||overview)
  for(const h of [car,halt])h.position.set(...cab.at)
  if(overview){
   pins.push(['L03 · 双端短颈',318,-8,-5],['弧顶厅',316,-20,10])
   return {pins,aim:[316,-49,0],width:198,height:155,eye:view==='shell'?[.54,.39,1]:[1,.18,.16]}
  }
  if(view==='neck')return {aim:[316,sites.service[1],-1.6],width:41,height:19,eye:[.19,1,-.68],
   pins:[['前架 · '+(s.checks[0]?'已核':'待核'),304,-16,0],['后架 · '+(s.checks[1]?'已核':'待核'),328,-16,0],['L03',318,-15,-4.4]]}
  if(view==='room'){
   const [x,y,z]=sites['ship'+i],h=y-m.stroke(i).drop
   return {aim:[x+6,h-.5,z],width:21,height:14,eye:[.17,1.26,1],
    pins:[['登舰梯门',x,h+.39,z],['接收止点 · 内舱封闭',x+12,h+.87,z]]}
  }
  const enroute=trip&&trip.distance>0&&!trip.open
  if(shown)pins.push([trip?.alarm?'制动 · 保位':trip?.retreat?'原车接回':trip?titles[trip.home||trip.end]:m.aboard()?'扶手位':'本人',at[0],at[1]+.92,at[2]])
  else pins.push(['L03 · 等待本人进入',318,.64,-4.4])
  const size=enroute?14:11
  return {aim:[at[0],at[1]-.5,at[2]],width:size,height:size*.72,eye:enroute?[.94,.88,.44]:[-.28,1.26,1],pins}
 }
}
