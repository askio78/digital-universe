import * as T from 'three'
import {servicePoints,ratings as R} from './powerSpec.js'

// Recessed into the front bulkhead, flush behind the crew collision plane.
// One texture for the local readout. The remote desk reads the same grid.
export function powerScreen(){
 const root=new T.Group(),cube=new T.BoxGeometry()
 root.name='PM-01 · 动力配电台'
 const box=(color,x,y,z,w,h,l)=>{
  const m=new T.Mesh(cube,new T.MeshBasicMaterial({color}))
  m.position.set(x,y,z);m.scale.set(w,h,l);root.add(m)
 }
 const z=servicePoints.grid.z
 box(0x142433,521.56,-.08,z,.34,1.51,2.54)
 box(0x4e6072,521.74,-.08,z,.12,1.35,2.38)
 for(const d of [-1,1]){
  box(0xfb8741,521.77,-.08,z+d*1.21,.11,1.36,.08)
  box(0x161f2d,521.75,-.08+.616*d,z,.13,.106,2.33)
 }
 const canvas=document.createElement('canvas')
 canvas.width=960;canvas.height=480
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const screen=new T.Mesh(new T.PlaneGeometry(2.19,1.095),new T.MeshBasicMaterial({map,toneMapped:false}))
 screen.position.set(521.82,-.08,z);screen.rotation.y=Math.PI/2
 root.add(screen)
 root.traverse(o=>o.layers.set(1))
 let lastKey
 function sync(grid){
  if(!grid)return
  const s=grid.s,name=grid.bus(),watts=s.draw.toFixed(2),kelvin=Math.round(s.temperature)
  const pct=Math.floor(100*(grid.main()?s.battery/R.batteryMJ:s.ups/R.upsMJ))
  const key=[name,watts,kelvin,pct,s.online,s.coolers].join()
  if(key===lastKey)return
  lastKey=key
  const line=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const text=(t,x,y,size,c='#d4eaf2')=>{
   ctx.fillStyle=c;ctx.font='600 '+size+'px sans-serif';ctx.fillText(t,x,y)
  }
  const cyan='#70e5ff',amber='#ff9c4f',muted='#8baabd'
  line(0,0,960,480,'#081521')
  line(0,0,14,480,amber)
  text('PM–01     /     普罗米修斯',48,68,38,amber)
  text(name,658,68,39,grid.main()?cyan:amber)
  line(48,99,866,3,'#2c4357')
  for(const [i,[name,value,unit]] of [['全舰用电',watts,'MW'],['总管温度',kelvin,'K'],[grid.main()?'主储能':'应急储能',pct,'%']].entries()){
   const x=52+302*i
   text(name,x,161,34,muted);text(value+' '+unit,x,250,54,i===1&&kelvin>=R.warnK?amber:cyan)
  }
  for(const [i,on] of [...s.online,...s.coolers].entries()){
   const x=52+225*i
   line(x,299,22,22,on?cyan:'#f96356')
   text(['G1','G2','泵 A','泵 B'][i]+(on?'  在线':'  隔离'),x+36,323,30)
  }
  line(48,377,866,71,'#153047')
  text('[ E ]    配电台      ·      能源    /    支路    /    热控',79,426,36,amber)
  map.needsUpdate=true
 }
 return {root,sync}
}
