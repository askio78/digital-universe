import * as T from 'three'
import {person} from './gaiaPerson.js'
import {port} from './port.js'
import {PORT,INNER,OUTER} from './eva.js'
import {limits03 as G} from './evaSeal.js'
import {colors as C,group,box,outline,type,platform,ring} from './passageRig.js'
function orbit(root,r,color,alpha){
 const path=Array.from({length:161},(_,i)=>new T.Vector3(PORT,Math.sin(i*Math.PI/160)*r,Math.cos(i*Math.PI/160)*r))
 const geo=new T.TubeGeometry(new T.CatmullRomCurve3(path),160,.079,10,false)
 const rail=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:alpha}))
 root.add(rail);return rail
}
export function evaRig(root){
 const central=group(root,0,-1.70)
 platform(central,PORT,0,6.4,4)
 type(central,'X 161',PORT,0,2.81,.72)
 const arc=orbit(root,G.turn,C.teal,.77),edge=orbit(root,36,C.yellow,.41)
 const sides=[1,-1].map(d=>{
  const rig=port(root,d,true),wall=group(root,PORT,0,30.3*d)
  for(let j=-1;j<=1;j+=2){
   box(wall,C.teal,j*.25,-1.646,0,.024,.016,5.32,.83,true)
   for(const gate of [INNER,OUTER]){
    const z=gate+j*G.threshold
    box(root,C.yellow,PORT,-1.665,z*d,1.58,.018,.047,.9,true)
   }
  }
  ring(wall,0,-1.66,0,.41,.047,C.ice)
  const frame=outline(wall,C.red,0,-.38,0,2.95,2.8,8.18,.046)
  const proof=outline(wall,C.yellow,0,-.54,0,1.14,2.27,1.48,.044)
  const lines=[]
  for(let i=0;i<12;i++){
   const z=(27.28+.54*i)*d
   lines.push(box(root,C.teal,PORT-1.67,.16,z,.064,.25,.34,1,true))
  }
  return {d,rig,frame,proof,lines}
 })
 const actor=person(root,1,2,true)
 const mark=outline(root,C.gold,PORT,0,0,1.1,2.12,1.31,.025)
 const outside=outline(root,C.teal,PORT,0,0,2*G.clear,2*G.clear,2*G.clear,.03)
 return function draw(m,view){
  const {p,lock}=m,{s,chambers}=lock
  const d=s.side,z=p.z,y=s.flight?s.height:0
  const near=lock.near()&&Math.abs(z)>=1.2
  actor.root.visible=near||s.flight
  actor.root.position.set(p.x,y-1.679,z)
  const heading=s.flight?s.target===1?-1:1:s.ticket?.returned||m.a?.done?-d:d
  actor.root.rotation.y=heading>0?0:Math.PI
  const walk=!s.flight&&(s.mode==='entry'||s.mode==='vacuum')&&(!m.a||!m.a.pause)
  actor.pose(walk?'walk':'stand',s.t*6)
  mark.visible=near&&!s.flight
  mark.position.set(p.x,y-.64,z)
  outside.visible=s.flight
  outside.position.set(p.x,y,z)
  const pins=[]
  for(const row of sides){
   const {d,rig,frame,proof,lines}=row,c=chambers[d]
   rig.update(c)
   frame.visible=!!c.fault
   proof.visible=c.mode==='verify'
   for(const [i,b]of lines.entries())b.material.color.setHex(c.fault?C.red:c.pressure>i*101/12?C.teal:0x284453)
  }
  const whole=view==='all'||view==='follow'&&s.flight&&Math.hypot(z,y)<=50
  arc.visible=edge.visible=whole
  if(whole){
   for(const i of [1,-1])pins.push([(i>0?'P01':'S01')+' · '+Math.round(chambers[i].pressure)+' kPa',PORT,4,i*30.3,chambers[i].fault?'bad':''])
   if(s.flight)pins.push(['舱外服 · '+Math.hypot(z,y).toFixed(1)+' m',PORT,y+3,z,'gold'])
   pins.push(['手动区 36.08 m',PORT,0,36.08,'gold'],['换舷 39.00 m',PORT,37.8,0])
   return {aim:[PORT,17.7,0],width:98,height:66,eye:[1,.22,.08],pins}
  }
  if(view==='suit'&&actor.root.visible)return {aim:[p.x,y-.64,z],width:4.9,height:4.75,eye:[1,.46,.48]}
  const a=view==='port'?1:view==='starboard'?-1:d,c=chambers[a]
  pins.push(['内门 · 26.00 m',PORT,1.5,INNER*a,c.inner?'':'gold'],
   ['外门 · 34.60 m',PORT,1.5,OUTER*a,c.outer?'':'gold'],
   [(a>0?'P01  ':'S01  ')+c.pressure.toFixed(1)+' kPa',PORT,2.12,30.3*a,c.fault?'bad':''])
  return {aim:[PORT,-.1,29.65*a],width:17.1,height:11.3,eye:[1,1.08,.45],pins}
 }
}
