import {liveLock} from './flagRig.js'
import * as T from 'three'
import {damageKit,dcLayer,ink,rail,alloy,ceramic,copper,amber,ice,mint,red} from './damageKit.js'
import {muster,reserve,banks,capacity,gatePoint} from './pressureSpec.js'

const pi=Math.PI
export const inspectionLayer=26
export const gateAngle=g=>g.axis==='x'?g.d*pi/2:g.d===1?0:pi
export function pressureRig(dc,emergencyRail){
 const kit=damageKit(),{group,batch,label,part,lamp,install}=kit
 const root=group('DC · 分区损管与双向集结'),entries=[],posts=[]
 const liner=new T.MeshStandardMaterial({color:0x5687a4,opacity:.19,transparent:true,depthWrite:false})
 function build(zone,g,j,primary=false){
  const parent=group('DC / '+zone.id+' / '+(primary?'主梯截断闸':'双闸 '+(j+1)),root)
  const fixed=group('气密框架',parent),{box,flush}=batch(fixed)
  const L=g.length,w=g.width,h=w/2
  const reuse=j===0&&!primary&&['M01','M02'].includes(zone.id)
  function door(q,side){
   const glow=lamp(ice)
   const gate=group('闸 '+side,parent)
   const paint=side==='A'?mint:amber
   // Telescopic leaves retract into the edge casings. The A leaf at the
   // two workshops is the existing G01 automatic door, driven by the lock.
   const leaves=[]
   for(const d of [-1,1]){
    box(ink,d*(h+.044),-.17,q,.18,3.12,.41)
    box(alloy,d*(h+.038),-.16,q,.19,2.09,.46)
    box(rail,d*(h+.041),-1.36,q,.24,.68,.55)
    box(ink,d*(h-.038),0,q,.09,2.63,.34)
    box(amber,d*(h+.04),.66,q,.2,.07,.48)
    box(amber,d*(h+.04),.52,q,.2,.07,.48)
    for(const s of [-1,1]){
     box(ink,d*(h-.02),.07,q+s*.236,.14,.62,.028)
     part(gate,glow,d*(h-.02),.1,q+s*.257,.055,.36,.019)
     box(alloy,d*(h-.24),1.26,q+s*.19,.4,.64,.12)
     box(rail,d*(h-.24),1.41,q+s*.25,.33,.13,.036)
    }
    const leaf=group('叠合闸板',gate)
    const a=batch(leaf)
    a.box(rail,-d*h/2,-.32,0,h,2.76,.11)
    for(const sign of [-1,1]){
     a.box(ceramic,-d*h/2,-.24,.061*sign,h*.84,2.28,.035)
     a.box(ink,-d*h/2,.12,.084*sign,h*.79,.47,.018)
     a.box(alloy,-d*h/2,.12,.101*sign,h*.64,.28,.018)
     a.box(paint,-d*h/2,-.8,.086*sign,h*.86,.075,.03)
     a.box(ink,-d*(h-.057),-.32,.1*sign,.081,2.7,.04)
     for(const y of [-1.19,-1.06,.72])a.box(rail,-d*h/2,y,.092*sign,h*.45,.035,.018)
    }
    a.flush()
    if(reuse&&side==='A'||zone.id==='G01')leaf.userData.existing=true
    leaf.position.set(h*d,0,q);leaves.push(leaf)
   }
   box(rail,0,1.34,q,w,.59,.46)
   box(ink,0,1.64,q,w+.22,.13,.56)
   box(alloy,0,1.73,q,w-.12,.056,.42)
   box(rail,0,-1.695,q,w,.045,.37)
   box(paint,0,-1.664,q,w,.023,.05)
   for(const s of [-1,1]){
    part(gate,glow,0,1.067,q+s*.242,w-.6,.048,.022)
    const title=primary?'主梯  /  隔离':side==='A'?'A  /  安全侧':'B  /  '+zone.id
    label(gate,title,0,1.34,q+s*.254,Math.min(w-.98,2.3),.39,s<0?pi:0)
   }
   for(let i=-1;i<=1;i++){
    box(ink,i*(h-.38),1.8,q,.42,.13,.33)
    box(paint,i*(h-.38),1.87,q,.26,.013,.09)
   }
   let last=-1,lit=0
   return (opening,active)=>{
    if(last!==opening){
     last=opening
     for(const leaf of leaves){
      leaf.visible=opening<1
      leaf.scale.x=Math.max(.0001,1-opening)
     }
    }
    const color=active?opening===1?mint:opening?amber:red:ice
    if(color!==lit){glow.color.setHex(color);lit=color}
   }
  }
  const a=door(0,primary?'M':'A')
  const b=primary?null:door(L,'B')
  let plates
  if(!primary){
   // Emergency partitions line the lock only during a seal. Outside the
   // drill even the wide bridge and ring landings retain their clear floor.
   plates=group('侧向密封隔板',parent)
   for(const d of [-1,1]){
    for(const y of [-1.53,1.42])box(rail,d*(h+.023),y,L/2,.1,.18,L)
    box(ink,d*(h+.044),1.6,L/2,.18,.12,L)
    box(copper,d*(h+.045),1.71,L/2,.069,.071,L)
    box(ice,d*(h-.046),1.37,L/2,.036,.04,L*.82)
    part(plates,liner,d*(h+.08),-.11,L/2,.045,2.92,L)
    part(plates,rail,d*(h+.08),-.68,L/2,.1,.18,L-.3)
    part(plates,amber,d*(h+.08),-.56,L/2,.08,.038,L-.32)
    box(rail,d*(h+.04),-.04,L/2,.095,3.058,.123)
    box(alloy,d*(h+.04),-.82,L/2,.116,.82,.163)
    box(ink,d*(h+.025),.125,L/2,.21,.93,.52)
    box(ceramic,d*(h+.025),.13,L/2,.25,.76,.44)
    box(rail,d*(h-.12),.13,L/2,.065,.62,.37)
    box(mint,d*(h-.154),.28,L/2,.02,.19,.22)
    box(amber,d*(h-.154),.06,L/2,.02,.07,.17)
    for(const z of [.36,L-.36]){
     box(rail,d*(h+.09),1.56,z,.18,.37,.12)
     box(ceramic,d*(h+.1),1.65,z,.22,.12,.05)
    }
   }
  }
  flush();install(fixed)
  parent.traverse(o=>{o.layers.set(1);o.layers.enable(dcLayer);if(g.plane.startsWith('port-'))o.layers.enable(17)})
  if(g.plane.startsWith('port-'))parent.traverse(o=>o.layers.disable(1))
  if(reuse||zone.id==='G01')parent.traverse(leaf=>{if(leaf.userData.existing)leaf.traverse(o=>o.layers.disable(1))})
  const update=()=>{
   const z=dc.zone(zone.id),m=primary?z.primary:z.gates[j]
   parent.position.set(...gatePoint(m));parent.rotation.y=gateAngle(m)
   const active=dc.s.id===zone.id
   if(primary){a(dc.state(zone.id).primary,active);return}
   const c=dc.state(zone.id).gates[j]
   plates.visible=active;a(c.a,active);b(c.b,active)
  }
  update()
  const item={parent,update,j,primary,id:zone.id,g}
  entries.push(item)
  return item
 }
 for(const z of dc.zones){
  if(z.id==='BR'&&dc.flag){
   dc.flag.lanes.forEach((l,j)=>{
    const parent=group('DC / BR / '+l.name,root),update=liveLock(parent,l,j)
    parent.traverse(o=>{o.layers.set(1);o.layers.enable(dcLayer);o.layers.enable(27)})
    update();entries.push({parent,update,id:z.id,j,primary:false,g:z.gates[j]})
   })
  }else z.gates.forEach((g,j)=>build(z,g,j))
  if(z.primary)build(z,z.primary,0,true)
 }
 for(const [i,p] of muster.entries()){
  const d=i?1:-1
  const post=group(p.name,root)
  post.position.set(p.x,0,p.postZ);post.rotation.y=d>0?pi:0
  const {box,flush}=batch(post),lamp=kit.lamp(mint)
  box(ink,0,-.18,-.069,2.15,2.96,.27)
  box(alloy,0,.13,.054,1.77,1.58,.16)
  box(ink,0,.2,.158,1.6,1.04,.073)
  box(rail,0,-1.04,.026,1.7,1.02,.24)
  box(amber,0,-.48,.173,1.84,.13,.081)
  for(let j=0;j<6;j++)box(ink,0,-.89-.072*j,.162,1.1,.048,.038)
  for(const s of [-1,1]){
   box(ceramic,.96*s,-.03,.09,.16,2.48,.19)
   box(amber,s*.96,.7,.19,.17,.16,.042)
   box(mint,s*.96,-.72,.19,.17,.08,.042)
  }
  label(post,'DC-0'+(i+1)+'    集结',0,1.097,.12,1.48,.291)
  label(post,'舱压   /   隔离',0,.41,.202,1.27,.248)
  label(post,'E   操作损管台',0,-.08,.208,1.185,.22)
  for(let j=-4;j<=4;j++)part(post,lamp,j*.131,.151,.2,.086,.061,.024)
  flush()
  const bank=supplyBank(kit,post,banks[i])
  install(post)
  posts.push({parent:post,update(){lamp.color.setHex(dc.busy()?amber:mint);bank(dc.s.gas/capacity)}})
 }
 function sync(){
  for(const e of entries)e.update()
  for(const e of posts)e.update()
 }
 const inspection=inspectionDeck(kit)
 function study(id,which,index){
  const zone=dc.zone(id),item=entries.find(e=>e.id===id&&!e.primary&&e.j===index)
  const selected=which===1?emergencyRail.root:which===2?posts[index].parent:item.parent
  for(const o of [...entries,...posts,emergencyRail]){const owner=o.parent||o.root
   owner.traverse(m=>owner===selected?m.layers.enable(inspectionLayer):m.layers.disable(inspectionLayer))
  }
  inspection.setup(selected,zone.gates[index]||zone.gates[0],which,index)
  return selected
 }
 return {root,sync,posts,entries,study,inspection}
}

// Radial floor cutaway and identification marks for inspection only. Kept
// outside the ship and its exports, with one camera and the actual doors.
function inspectionDeck(kit){
 const {group,batch,label,part}=kit
 const root=group('检视用局部剖面')
 function clear(){
  const geometries=new Set()
  root.traverse(m=>{
   if(m.isInstancedMesh)m.dispose()
   if(m.material?.map){m.material.map.dispose();m.material.dispose();geometries.add(m.geometry)}
   if(m.isLineSegments){m.geometry.dispose();m.material.dispose()}
  })
  geometries.forEach(g=>g.dispose())
  root.clear()
 }
 function setup(selected,g,which,index){
  clear()
  root.position.copy(selected.position);root.rotation.copy(selected.rotation)
  const {box,flush}=batch(root)
  if(which===0){
   const w=g.width,L=g.length,len=L+4.15
   box(ink,0,-1.96,L/2,w+.6,.39,len+.1)
   box(rail,0,-2.21,L/2,w+.48,.18,len-.18)
   const n=Math.ceil(len/.68),m=Math.max(2,Math.round(w/1.45))
   for(let i=0;i<n;i++)for(let k=0;k<m;k++){
    const z=L/2+(i+.5-n/2)*len/n,x=(k+.5-m/2)*w/m
    box(k%2?0x45596d:0x3c5064,x,-1.73,z,w/m-.022,.079,len/n-.03)
   }
   for(const d of [-1,1]){
    const end=d<0?-1.07:L+1.07,c=d<0?mint:amber
    for(const s of [-1,1]){
     box(ink,s*(w/2+.14),-1.72,end,.24,.24,1.92)
     box(c,s*(w/2+.14),-1.586,end,.07,.042,1.76)
     box(c,s*(w/2-.28),-1.672,end,.046,.016,1.83)
     box(alloy,s*(w/2+.094),-2.21,end,.25,.39,1.24)
     box(rail,s*(w/2+.14),-1.93,end,.37,.41,.27)
     box(c,s*(w/2+.33),-1.92,end,.015,.21,.19)
     for(const off of [-.11,.11])for(const a of [-1,1]){
      const part=kit.part(root,c,a*.145,-1.668,end+off,.326,.019,.069)
      part.rotation.y=-a*.53
     }
    }
    for(const s of [-1,1])for(let i=0;i<5;i++){
     box(ink,s*(w/2-.61),-1.677,end-.21+.105*i,.31,.012,.052)
    }
    for(let i=0;i<m;i++)box(rail,(i+.5-m/2)*w/m,-1.95,d<0?-2.106:L+2.106,w/m-.06,.28,.073)
   }
   for(const s of [-1,1]){
    box(mint,s*(w/2-.28),-1.665,L/2,.038,.016,L)
    for(let j=0;j<5;j++){
     const u=(j+.5)/5
     box(rail,s*(w/2+.2),-1.916,u*L,.26,.41,L/5-.055)
     box(alloy,s*(w/2+.34),-1.88,u*L,.048,.07,L/5-.13)
    }
    box(rail,s*(w/2+.13),-.77,L/2,.14,.14,L)
    for(const z of [.28,L/2,L-.28])box(alloy,s*(w/2+.13),-1.3,z,.11,1.1,.1)
    box(amber,s*(w/2+.13),-.688,L/2,.064,.036,L-.08)
   }
  }else if(which===1){
   for(const y of [0,30]){
    box(ink,0,y-1.9,3.44,4.3,.32,2.62)
    for(let j=-2;j<=2;j++)box(alloy,j*.83,y-1.72,3.46,.81,.053,2.4)
    box(mint,0,y-1.669,4.51,4.12,.04,.08)
   }
  }else{
   const r=reserve[index],d=index?1:-1
   const x=(r.x-muster[index].x)*-d
   const z=-Math.abs(r.z)+1.69
   box(ink,0,-1.9,-1.39,9.4,.31,7.6)
   for(let j=-4;j<=4;j++)box(rail,j*1.03,-1.713,1.21,1.01,.053,2.24)
   box(ice,0,-1.67,2.11,9.2,.031,.03)
   const edge=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(...r.size)),new T.LineBasicMaterial({color:amber}))
   edge.position.set(x,r.y,z);root.add(edge)
   box(rail,x,-1.62,z,2.61,.18,2.44)
   for(const sign of [-1,1])box(amber,x+sign*1.02,-1.49,z,.083,.09,2.41)
   label(root,r.id+'   预留',x,-1.24,z+1.26,1.49,.322,0,'#ffb476')
  }
  flush()
  root.traverse(o=>o.layers.set(inspectionLayer))
 }
 return {root,setup}
}

// Twelve horizontal vessels in each of two valved racks. Both feed a common
// regulated header. Reading is standard cubic metres at the cabin reference.
function supplyBank(kit,parent,bank){
 const {group,batch,label,material,part}=kit
 const rack=group(bank.id+' · 标准气瓶组',parent)
 rack.position.set(2.39,0,-2.83)
 const {box,flush}=batch(rack)
 const cylinders=new Map()
 function rod(c,x,y,z,r,h){
  if(!cylinders.has(c))cylinders.set(c,[])
  cylinders.get(c).push(new T.Matrix4().makeRotationX(pi/2).scale(new T.Vector3(r,h,r)).setPosition(x,y,z))
 }
 for(const s of [-1,1]){
  box(rail,0,s*1.53,0,4.05,.16,3.8)
  box(ink,0,s*1.51,1.84,4.05,.2,.11)
  for(const d of [-1,1]){
   box(ink,d*1.96,0,s*1.8,.12,3.05,.16)
   box(amber,d*1.96,1.21,s*1.8,.15,.2,.19)
  }
 }
 for(const x of [-1.44,-.48,.48,1.44])for(const y of [-.96,0,.96]){
  rod(alloy,x,y,-.08,.435,3.35)
  rod(copper,x,y,1.62,.405,.073)
  rod(rail,x,y,1.68,.31,.06)
  rod(ice,x,y,1.72,.16,.036)
  rod(ink,x,y,1.76,.128,.06)
  for(const d of [-1,1])rod(rail,x,y,1.12*d,.458,.146)
 }
 for(const [color,ms] of cylinders){
  const m=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,16),material(color),ms.length)
  ms.forEach((a,i)=>m.setMatrixAt(i,a));rack.add(m)
 }
 box(copper,-2.12,.45,1.13,.7,.12,.13)
 box(copper,-2.44,.45,1.58,.13,.12,1.01)
 box(ink,0,1.57,1.85,1.75,.35,.066)
 label(rack,bank.id+'   储气组',0,1.57,1.886,1.54,.287)
 flush()
 const bar=part(rack,mint,0,-1.51,1.905,3.4,.044,.012)
 return q=>{bar.scale.x=Math.max(.001,3.4*q);bar.position.x=1.7*(q-1)}
}
