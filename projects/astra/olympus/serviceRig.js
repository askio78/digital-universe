import {service} from './service.js'
import {powerScreen} from './powerScreen.js'
import {engineering,turnout12} from './engineering.js'
import {person} from './gaiaPerson.js'
import {rail12 as r} from './service12.js'
import {group,outline,ring,colors,type,batch} from './passageRig.js'

// Cutaway of the installed bay. The near-side hull and ceiling are
// excluded only from this view, never from the walk or the clearance test.
export function serviceRig(root){
 const {teal,red,yellow}=colors,deck=group(root),parts=batch(root)
 const grid=powerScreen(),bay=engineering(),catalog=new Map()
 const sync=service(deck,(c,x,y,z,w,h,l)=>{
  if(x<519||y>1.1||x>526.35&&x<613.39&&z>9.24&&y>-1.66)return
  if(x<526.35&&z>10&&y>-.8&&x>524.88)return
  parts.add(c,x,y,z,w,h,l)
 },()=>{})
 for(const a of deck.children)if(a.isMesh&&(a.position.x<519||a.position.z>12.3))a.visible=false
 grid.root.traverse(o=>o.layers.set(0));deck.add(grid.root)
 for(let i=0;i<22;i++){
  const x=528.6+i*4
  parts.add(0x4fead0,x,-1.671,7.28,3.36,.021,.04)
  if(i%2===0)type(root,String(88-4*i)+' m',x,8.37,1.04,.32,'#ddffff',-1.664)
 }
 const shutter=deck.getObjectByName('PM-01 / P3 · 卷门')
 const cover=shutter.children.filter(o=>o.name==='卷门护罩'||o.name.startsWith('检修门片'))
 for(const a of cover){a.material.transparent=true;a.material.depthWrite=false}
 parts.finish()
 type(root,'PM-01  /  入口',524,6.5,2.64,.51,'#e1fcfc',-1.65)
 type(root,'P3   /   检修端',611.8,8.32,2.54,.45,'#fff3d5',-1.649)
 const team=new Map()
 const captain=person(root,2,1,true),at=ring(root,0,-1.652,8,.399,.043,teal)
 const gate=outline(root,red,r.gate,-.39,8,.184,2.59,2.85)
 const alert=outline(root,red,0,-1.245,r.z,.52,.47,.52)
 const latch=outline(root,yellow,0,-1.278,r.z,1.18,.917,.72,.03)
 let x0,until=0,way=1,prev
 return ({d,api:m},v,t)=>{
  const s=m.s,q=s.order,p=d.position(),u=m.unit()
  sync(bay.s,catalog,!q,d.grid,m);grid.sync(d.grid)
  for(const o of cover)o.material.opacity=(o.rotation.z<-1.14||o.name==='卷门护罩')?.17:.9
  const hot=!!m.problem(false),held=!!s.alarm,lost=q?.dropped&&q.withdraw
  const present=d.panel()==='舰内'&&p.plane==='axis'&&p.x>=521.4&&p.x<613&&p.z>=1.2&&p.z<13
  captain.root.visible=at.visible=present
  const pins=[],aim=present?p.x:r.post
  for(const a of team.values())a.root.visible=false
  for(const a of d.crew.list){
   const y=d.crew.location(a)
   if(y.plane!=='axis'||y.x<521||y.z<3||y.z>13)continue
   const key=a.i*4+a.suit
   if(!team.has(key))team.set(key,person(root,a.i,a.suit,true))
   const b=team.get(key)
   b.root.position.set(y.x,-1.68,y.z);b.root.rotation.y=y.angle||0
   b.root.visible=true;b.pose(a.leg||y.moving?'walk':'stand',t*5)
   pins.push([a.r.id,y.x,.45,y.z])
  }
  if(d.bypass.active())pins.push(['05 · 让行位',turnout12.x,-1.52,turnout12.z,'gold'])
  if(prev!==m){prev=m;until=0;x0=aim;way=1}
  if(present){
   if(Math.abs(x0-aim)>.0001){until=t+.11;way=Math.sign(aim-x0)}
   at.position.set(aim,-1.652,p.z)
   captain.root.position.set(aim,-1.68,p.z)
   captain.root.rotation.y=Math.PI/2*way
   captain.pose(t<until?'walk':'stand',t*(t<until?6:1.3))
   pins.push(['舰长'+(held?' · 撤离优先':''),aim,.39,p.z,held?'fault04':''])
  }
  x0=aim
  gate.visible=!s.gate&&(held||hot)
  alert.visible=!!(q?.equipped&&(lost||held||q.dropped))
  latch.visible=!!(q?.equipped&&(held||q.recover))
  if(u){
   const x=m.toolX(q)
   alert.position.x=x;latch.position.x=q.car-.18
   if(q.dropped)pins.push([lost?'工具未回 · 闭锁':'PM-T01 · 固定座',x,-.46,r.z,'fault04'])
   pins.push([u.core+(held?' · 已制动':q.recover?' · 回收中':''),q.car-.31,-.55,r.z])
  }
  pins.push([hot?'PM-01 · 禁入':s.gate===1?'检修门 · 全开':'PM-01 · 登记端',r.gate,1.35,8,hot?'fault04':''],
   ['P3  /  01—03',613.73,1.13,8])
  if(v==='all'||v==='top')return {aim:[568,-.6,8],width:105,height:31,eye:[.18,1.36,1],pins}
  if(v==='follow'&&held&&u&&present&&Math.abs(aim-q.car)<15){
   return {aim:[(aim+q.car)/2,-.69,8.35],width:Math.abs(aim-q.car)+4.5,height:7.33,eye:[.22,.99,1.38],pins}
  }
  if(v==='gate'||v==='follow'&&aim<525.8&&!q?.recover)return {aim:[525,-.5,8],width:10.7,height:8.6,eye:[-.25,1.19,1.34],pins}
  if(v==='P3'||v==='follow'&&aim>607)return {aim:[611,-.58,8],width:9.34,height:6.93,eye:[-.63,.94,1.39],pins}
  const truck=v==='tool'||q?.recover
  const x=truck&&u?(lost&&v==='tool'?r.end+.66:q.car):aim
  return {aim:[x,truck?-1.06:-.6,truck?8.74:8.05],width:truck?5.87:9.21,height:truck?4.23:6.4,
   eye:[-.38,.86,1.32],pins}
 }
}
