import * as T from 'three'
import {travel01,testLimits} from './berthSpec.js'

// Visible from the passenger side even with the HUD stowed. The texture
// changes only when a display digit, a lock, or a status has changed.
export function berthDisplay(g,z,ops){
 const cv=document.createElement('canvas')
 cv.width=1280;cv.height=528
 const ctx=cv.getContext('2d'),map=new T.CanvasTexture(cv)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const screen=new T.Mesh(new T.PlaneGeometry(5.1,2.104),new T.MeshBasicMaterial({map,toneMapped:false}))
 screen.name='01 泊位安全台'
 screen.position.set(0,.075,z);screen.rotation.y=Math.PI;g.add(screen)
 const white='#eff9ff',ice='#75e1fa',orange='#ffad61',safe='#67ebc0',fine='#274960',gray='#8fadc2'
 function box(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function text(str,x,y,size,color=white,max=1200,align='left'){
  ctx.fillStyle=color;ctx.textAlign=align
  ctx.font='600 '+size+'px "Noto Sans CJK SC",sans-serif'
  ctx.fillText(str,x,y,max)
 }
 const pct=n=>Math.round(n*100)
 let last
 return ()=>{
  const {s,proof}=ops.central,drop=ops.central.drop(),status=ops.status(0)
  const signature=[status,s.alarm,s.held,pct(s.fore),pct(s.aft),pct(s.sleeve),pct(s.hatch),s.pressure.toFixed(1),drop.toFixed(1),proof.peak,ops.s.fit.rise,s.fault,ops.central.envelope.issue].join('|')
  if(signature===last)return
  last=signature
  const alert=s.alarm||proof.issue||ops.central.envelope.issue
  const tint=alert?'#ff8274':s.held?orange:ops.berthed(0)?safe:ice
  box('#071625',0,0,1280,528)
  box(orange,0,0,13,528)
  text('C  /  01',49,74,44,orange);text('泊位安全台',258,74,48)
  text('远征探索舰   •   '+status,1230,72,38,tint,625,'right')
  box(fine,48,111,1182,3)
  text('登舰廊压力',49,176,29,gray)
  text('冷移行程',389,176,29,gray)
  text(s.pressure.toFixed(1),45,260,73);text('kPa',255,258,30,ice)
  text(drop.toFixed(1),385,260,73);text('/ '+travel01+' m',559,258,30,ice)
  const peak=Math.round(proof.peak*100)
  for(const [i,title,n] of [[0,'前锁',s.fore],[1,'后锁',s.aft],[2,'廊节',s.sleeve],[3,'闸开度',s.hatch]]){
   const x=49+170*i
   text(title,x,324,28,gray);text(pct(n)+'%',x,377,36,n===1?safe:n===0?gray:orange)
   box(fine,x,397,134,10);box(n===1?safe:orange,x,397,134*n,10)
  }
  box(fine,716,148,2,263)
  for(let y=157;y<=413;y+=32)box('#162f43',760,y,468,2)
  for(let x=762;x<=1228;x+=46)box('#162f43',x,158,2,250)
  const y=240+128*drop/travel01
  box('#6d8ca5',825,151,345,18)
  for(const [u,a] of [[930,s.fore],[1066,s.aft]]){
   const dy=18+34*a
   box(gray,u-12,169,24,dy)
   box(a===1?safe:orange,u-21,162+dy,42,9)
  }
  box(ice,982,169,31,16+s.sleeve*36)
  box('#bdcfda',847,y-19,311,38);box('#526d86',809,y-11,62,22);box('#8296a9',778,y-5,43,10)
  box(orange,1090,y-19,18,38);box('#33516b',1121,y-9,87,18)
  box(ice,1201,y-9,7,18)
  text('01',970,y+10,25,'#183042')
  box(fine,48,442,1182,3)
  text(alert||('试载峰值 '+peak+'%     ·     压差 '+Math.abs(s.pressure-testLimits.reference).toFixed(1)+' kPa'),49,500,31,tint,800)
  text('E   现场操作',1224,499,32,orange,292,'right')
  map.needsUpdate=true
 }
}
