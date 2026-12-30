// UV is measured on the actual skin, in metres. V grows upwards here and on the 3D texture.
import {pixels} from './armourViewer.js'
import {point} from './armourPlates.js'
const tick=n=>{
 const t=10**Math.floor(Math.log10(n))
 return [1,2,5,10].find(v=>v*t>=n)*t
}
export function plot(canvas){
 const c=canvas.getContext('2d'),image=document.createElement('canvas'),g=image.getContext('2d')
 let transform=null,old=null,revision=-1
 function draw(p,f,uv,trace,detail){
  const {width:w,height:h}=canvas.getBoundingClientRect()
  const ratio=Math.min(devicePixelRatio,2)
  if(w<60||h<36)return
  canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio)
  c.scale(ratio,ratio)
  const inset=detail&&f?.bounds
  let [u,v,U,V]=inset||[0,0,p.w,p.h]
  if(inset){
   const d=Math.max(U-u,V-v)*.12
   u=Math.max(0,u-d);v=Math.max(0,v-d);U=Math.min(p.w,U+d);V=Math.min(p.h,V+d)
  }
  const scale=Math.min((w-64)/(U-u),(h-37)/(V-v))
  const left=(w+26-(U-u)*scale)/2,bottom=(h-15+(V-v)*scale)/2
  const x=a=>left+(a-u)*scale,y=b=>bottom-(b-v)*scale
  transform={p,u,v,left,bottom,scale}
  function line(a,b,d,e,col,width=1){
   c.beginPath();c.moveTo(a,b);c.lineTo(d,e)
   c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  c.font='11px ui-monospace,monospace';c.textBaseline='middle'
  c.fillStyle='#89acbe';c.textAlign='center'
  const step=tick(53/scale)
  for(let i=Math.ceil((u-1e-8)/step)*step;i<=U+1e-8;i+=step){
   line(x(i),y(v)+4,x(i),y(V)-3,'#284258')
   c.fillText(+i.toFixed(3),x(i),y(v)+14)
  }
  c.textAlign='right'
  const unit=tick(28/scale)
  for(let j=Math.ceil((v-1e-8)/unit)*unit;j<=V+1e-8;j+=unit){
   line(x(u)-4,y(j),x(U)+4,y(j),'#284258')
   c.fillText(+j.toFixed(3),x(u)-8,y(j))
  }
  c.save();c.beginPath();c.rect(x(u)-1,y(V)-1,x(U)-x(u)+2,y(v)-y(V)+2);c.clip()
  const edges=new Map()
  c.fillStyle='#14506994'
  for(const t of p.faces){
   c.beginPath()
   for(let i=0;i<3;i++){
    const a=t.uv[i],b=t.uv[(i+1)%3],key=[a.join(','),b.join(',')].sort().join('/')
    if(edges.has(key))edges.delete(key);else edges.set(key,[a,b])
    c.lineTo(x(a[0]),y(a[1]))
   }
   c.closePath();c.fill()
  }
  for(const [[a,b],[d,e]] of edges.values())line(x(a),y(b),x(d),y(e),'#6bcbd9',1.3)
  if(f?.area){
   if(old!==f||revision!==f.revision){
    image.width=f.w;image.height=f.h
    g.putImageData(new ImageData(pixels(f),f.w,f.h),0,0)
    old=f;revision=f.revision
   }
   c.save();c.translate(x(0),y(0));c.scale(1,-1);c.imageSmoothingEnabled=false
   c.drawImage(image,0,0,p.w*scale,p.h*scale);c.restore()
   const [a,b,d,e]=f.hole||f.bounds
   c.strokeStyle='#fff0d4';c.setLineDash([4,3]);c.lineWidth=1
   c.strokeRect(x(a),y(e),x(d)-x(a),y(b)-y(e));c.setLineDash([])
  }
  if(trace?.length){
   c.beginPath()
   for(const [a,b] of trace)c.lineTo(x(a),y(b))
   c.strokeStyle='#ffeece';c.lineWidth=1.5;c.stroke();c.closePath()
   c.fillStyle='#ffc28354';c.fill();c.setLineDash([3,4]);c.stroke();c.setLineDash([])
   c.fillStyle='#fff3ba'
   for(const [a,b] of trace)c.fillRect(x(a)-2,y(b)-2,4,4)
  }
  const a=x(uv[0]),b=y(uv[1])
  line(a-10,b,a+10,b,'#fff',1.5);line(a,b-10,a,b+10,'#fff',1.5)
  c.beginPath();c.arc(a,b,5,0,Math.PI*2);c.strokeStyle='#001930';c.stroke()
  c.restore()
 }
 function locate(clientX,clientY){
  if(!transform)return
  const {p,u,v,left,bottom,scale}=transform,r=canvas.getBoundingClientRect()
  const uv=[u+(clientX-r.left-left)/scale,v+(bottom-clientY+r.top)/scale]
  return point(p,...uv)?uv:null
 }
 return {draw,locate}
}
