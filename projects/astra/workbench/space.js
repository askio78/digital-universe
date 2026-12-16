const $=id=>document.getElementById(id),pi=Math.PI
let seed=710
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function sky(){
 const cv=$('sky'),ctx=cv.getContext('2d'),w=cv.width=1600,h=cv.height=1000
 const noise=Float32Array.from({length:65536},random)
 function n(x,y){
 const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,k=(i+j*256)&65535
 return (noise[k]*(1-a)+noise[k+1&65535]*a)*(1-b)+(noise[k+256&65535]*(1-a)+noise[k+257&65535]*a)*b}
 const data=ctx.createImageData(w,h),A=data.data
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=i/w,y=j/h,k=(j*w+i)*4
 let m=n(x*6,y*5)*.48+n(x*14,y*13)*.26+n(x*45,y*35)*.14+n(x*87,y*80)*.07+n(x*230,y*195)*.05
 let q=Math.exp(-((y-.87+x*.72+(m-.5)*.53)**2)*17)*m*m*1.95
 let light=random()*2.6, r=3+q*22+light,g=7+q*47+light,b=15+q*77+light
 let dx=x+.26,dy=(y-2.19)*.625,dist=Math.hypot(dx,dy)-.932
 let shine=Math.exp(-Math.abs(dist)*65)*Math.exp(-x*3.3)
 if(dist<0){let f=Math.exp(14*dist)*(.14+.85*m*m);r=2+f*31;g=4+f*65;b=11+f*99}
 let edge=Math.exp(-Math.abs(dist)*610)*Math.exp(-x*2)
 A[k]=r+shine*52+edge*158;A[k+1]=g+shine*125+edge*201;A[k+2]=b+shine*195+edge*243;A[k+3]=255
 }
 ctx.putImageData(data,0,0)
 for(let i=0;i<3280;i++){let x=random()*w,y=random()*h,r=.15+random()**5*1.08
 if(Math.hypot(x/w+.26,(y/h-2.19)*.625)<.932)continue
 ctx.fillStyle=random()<.07?'#ffe2bf':'#c3deff';ctx.globalAlpha=.2+.69*random()
 ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fill()
 if(r>1.16){ctx.globalAlpha=.17;ctx.fillRect(x-4,y-.4,8,.8);ctx.fillRect(x-.4,y-4,.8,8)}}
}
sky()
