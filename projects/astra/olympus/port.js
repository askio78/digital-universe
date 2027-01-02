import * as T from 'three'
import {PORT,INNER,OUTER} from './eva.js'
export function port(scene,side=1,cut=false){
 const group=new T.Group()
 group.rotation.y=side<0?Math.PI:0;group.position.x=PORT;scene.add(group)
 const grey=0x607580,dark=0x192839,ink=0x0a1621,orange=side>0?0xff802a:0x38ccb9,ice=0x9ddfff
 const cube=new T.BoxGeometry(),cache=new Map()
 function box(c,x,y,z,w,h,l){
  if(!cache.has(c))cache.set(c,c===orange||c===ice?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}))
  const m=new T.Mesh(cube,cache.get(c));m.position.set(x,y,z);m.scale.set(w,h,l);group.add(m);return m
 }
 function sign(text,y,z,w,front=false){
  const c=document.createElement('canvas');c.width=1024;c.height=160
  const g=c.getContext('2d');g.fillStyle='#0a1928';g.fillRect(0,0,1024,160)
  g.font='bold 104px sans-serif';g.fillStyle='#e0f5ff';g.textAlign='center';g.fillText(text,512,117,985)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,w/6.4),new T.MeshBasicMaterial({map}))
  m.position.set(0,y,z);m.rotation.y=front?0:Math.PI;group.add(m)
 }
 box(dark,0,-1.79,18.35,4,.18,32.7)
 if(!cut)box(ink,0,1.76,18.35,4,.2,32.7)
 box(dark,0,1.36,1.96,4,.74,.56)
 sign(side>0?'P01   左舷气闸':'S01   右舷气闸',1.26,1.65,2.42)
 sign('轴向通道',1.31,2.26,2.6,true)
 for(const d of [-1,1]){
  if(!cut||side*d<0)box(grey,d*1.9,0,18.35,.23,3.68,32.5)
  box(orange,d*1.14,-1.68,18.6,.08,.018,32.8)
  box(orange,d*1.62,-.6,18.35,.045,.045,32)
  box(ice,d*.88,1.64,18.6,.12,.045,32.4)
  for(let z=3;z<35;z+=3){
   box(dark,d*1.78,0,z,.16,3.5,.26)
   if(!cut||side*d<0)box(ink,d*1.78,.15,z+1.35,.06,1.08,2.25)
   box(z>25?orange:ice,d*1.71,.38,z+1.35,.03,.07,1.71)
   box(grey,d*.79,-1.695,z,.3,.02,.09)
  }
 }
 const gates=[INNER,OUTER].map((z,i)=>{
  box(ink,0,1.15,z,3.72,1.1,.5)
  sign(i?'02   外门':'01   内门',1.02,z-.27,2.08)
  sign(i?(side>0?'P01   左舷入口':'S01   右舷入口'):'01   返回舰内',1.12,z+(i?.43:.29),i?1.91:2.08,true)
  return [-1,1].map(d=>{
   box(ink,d*1.32,-.55,z,1.04,2.3,.5)
   box(orange,d*.84,-.55,z,.07,2.3,.55)
   const door=new T.Group();group.add(door)
   for(const m of [box(grey,0,-.55,z,.8,2.3,.16),box(dark,0,-.55,z,.68,1.95,.19),
    box(orange,0,-.55,z,.68,.09,.22),box(ice,-d*.36,-.55,z,.027,2.12,.2)])door.add(m)
   return door
  })
 })
 const lamps=Array.from({length:10},(_,i)=>box(ice,0,1.56,26.9+i*.73,1.25,.08,.17))
 group.traverse(o=>o.layers.enable(1))
 return {group,gates,update(s){
  gates.forEach((pair,i)=>pair.forEach((m,k)=>{
   m.position.x=(k?1:-1)*(.4+(i?s.outer:s.inner)*.81)
   m.visible=Math.abs(m.position.x)<1.2
  }))
  lamps.forEach((m,i)=>m.material=cache.get(s.pressure>i*10.1?ice:orange))
 }}
}
