import {reaction} from './reaction.js'
import * as T from 'three'

export const moods=['自动','好奇','开心','专注','惊讶','休眠']
export function expression(t,{choice=0,run=false,push=4,apart=false}={}){
 const response=reaction(push)
 const auto=run?(t>=12.6?2:3):response.mood||(apart?1:[2,1,1,2,1][Math.floor(t/3)%5])
 const mood=choice||auto
 const blink=response.attention>.5?response.blink:Math.max(0,1-Math.abs((t%3.6)-2.64)/.13)
 return {mood,blink:Math.round(blink*6)/6,gaze:Math.round(12*Math.sin(1.53*t)*(1-response.attention)+10*response.scratch),lift:Math.round(3*Math.sin(2*t))}
}

export function facePanel(head){
 const canvas=globalThis.document?.createElement('canvas')
 if(canvas){canvas.width=432;canvas.height=162}
 const ctx=canvas?.getContext('2d')
 const map=ctx?new T.CanvasTexture(canvas):null
 if(map)map.colorSpace=T.SRGBColorSpace
 const glass=new T.Mesh(new T.PlaneGeometry(.272,.102),new T.MeshBasicMaterial({map,alphaTest:.5}))
 glass.name='CORE-01 / 表情面屏'
 glass.position.set(0,.005,.1376)
 head.add(glass)
 let key=''
 function paint({mood,blink=0,gaze=0,lift=0}){
  if(!ctx)return
  const code=[mood,blink,gaze,lift].join('/')
  if(code===key)return
  key=code
  ctx.clearRect(0,0,432,162)
  ctx.save()
  ctx.beginPath();ctx.roundRect(0,0,432,162,27);ctx.clip()
  const sky=ctx.createLinearGradient(0,0,0,162)
  sky.addColorStop(0,'#112536');sky.addColorStop(.54,'#04111c');sky.addColorStop(1,'#081b2b')
  ctx.fillStyle=sky;ctx.fillRect(0,0,432,162)
  ctx.lineCap='round'
  function stroke(color,w,x,y,cx,cy,ex,ey){
   ctx.lineWidth=w;ctx.strokeStyle=color;ctx.shadowColor=color
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(cx,cy,ex,ey);ctx.stroke()
  }
  const tint=['','#80f5ff','#7affed','#50dfff','#ffc465','#84a8db'][mood]
  ctx.shadowBlur=16
  ctx.translate(216+gaze,80+lift)
  for(const k of [-1,1]){
   ctx.save();ctx.translate(91*k,0)
   ctx.scale(1,1-.88*blink)
   if(mood===1){
    const h=k===1?26:19
    stroke(tint,32,0,-h,0,0,0,h)
   }else if(mood===2){
    stroke(tint,16,-34,3,0,-52,34,3)
    for(let j=0;j<3;j++)stroke('#ff9365',6,35*k+j*12-12,32,35*k+j*12-9,26,35*k+j*12-6,20)
   }else if(mood===3)stroke(tint,20,-35,8*k,0,0,35,-8*k)
   else if(mood===4){
    ctx.strokeStyle=tint;ctx.shadowColor=tint;ctx.lineWidth=13
    ctx.beginPath();ctx.ellipse(0,-5,28,39,0,0,2*Math.PI);ctx.stroke()
   }else stroke(tint,10,-32,0,0,21,32,0)
   ctx.restore()
  }
  if(mood===1||mood===2)stroke(tint,8,-19,23,0,mood===2?51:37,19,23)
  if(mood===4)stroke(tint,14,0,25,0,31,0,37)
  if(mood===5){
   ctx.fillStyle=tint;ctx.font='bold 25px monospace';ctx.fillText('z',123,-22);ctx.fillText('Z',143,-39)
  }
  ctx.shadowBlur=0;ctx.setTransform(1,0,0,1,0,0)
  ctx.fillStyle='rgba(0,10,22,.09)'
  for(let y=0;y<162;y+=4)ctx.fillRect(0,y,432,1)
  ctx.restore()
  map.needsUpdate=true
 }
 paint({mood:1})
 return paint
}
