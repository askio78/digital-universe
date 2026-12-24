import * as T from 'three'
import {group} from './structure.js'
export const V=(...v)=>new T.Vector3(...v)
export const colors={
 light:'#c2dcee', arm:'#8bc3ff', B1:'#ff80a4', orange:'#ffa23e', main:'#5de6ff',
 alt:'#54e8af', tube:'#cf93ff', danger:'#ff766c', muted:'#8eaac2', white:'#f0fbff'
}
const up=V(0,1,0)
const tube=new T.CylinderGeometry(1,1,1,10), cone=new T.ConeGeometry(1,1,12)
const dot=new T.SphereGeometry(1,10,8),unit=new T.BoxGeometry(1,1,1),edges=new T.EdgesGeometry(unit)
export function mark(p,c,pos,r,name='',opacity=.96){
 const m=new T.Mesh(dot,new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthTest:false,depthWrite:false}))
 m.position.set(...pos);m.scale.setScalar(r);m.renderOrder=8;m.name=name;p.add(m);return m
}
export function volume(p,box,c,alpha=.12,over=false){
 const g=group(p,'安装包络')
 g.position.set(...box.slice(0,3));g.scale.set(...box.slice(3,6))
 const settings={color:c,transparent:true,depthWrite:false,depthTest:!over}
 if(alpha>0){
  const h=new T.Mesh(unit,new T.MeshBasicMaterial({...settings,opacity:alpha}))
  h.renderOrder=1;g.add(h)
 }
 const e=new T.LineSegments(edges,new T.LineBasicMaterial({...settings,opacity:Math.min(.84,alpha*1.8+.45)}))
 e.renderOrder=3;g.add(e)
 return g
}
export function route(p,coords,color,r=.24,options={}){
 const g=group(p,'路径 · '+color),arrows=group(g,'方向')
 const {dashed=false,spacing=2.1,opacity=.96,period=16}=options
 const mat=new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false,opacity})
 function segment(parent,geo,mid,q,w,l){
  const o=new T.Mesh(geo,mat);o.quaternion.copy(q);o.position.copy(mid)
  o.scale.set(w,l,w);o.renderOrder=parent===arrows?7:6;parent.add(o)
 }
 for(let i=1;i<coords.length;i++){
  const a=V(...coords[i-1]),b=V(...coords[i]),dir=b.clone().sub(a)
  const length=dir.length()
  if(length<.001)continue
  const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
  const at=d=>a.clone().addScaledVector(dir,d)
  const n=dashed?Math.max(1,Math.round(length/spacing)):1
  for(let j=0;j<n;j++)segment(g,tube,at(length*(j+.5)/n),q,r,length*(dashed?.63:1)/n)
  if(length>=r*21){
   const count=Math.max(1,Math.floor(length/period))
   for(let k=0;k<count;k++)segment(arrows,cone,at((k+.54)*length/count),q,3.55*r,9*r)
  }
 }
 for(const p of [coords[0],coords.at(-1)])mark(g,color,p,r*1.75)
 return {g,arrows}
}
// Local star field, rendered once per viewport. No textures or network requests.
export function night(stage){
 const sky=document.createElement('canvas')
 sky.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
 stage.prepend(sky)
 return (w,h)=>{
  const k=Math.min(devicePixelRatio||1,1.8)
  sky.width=w*k;sky.height=h*k
  const ctx=sky.getContext('2d');ctx.scale(k,k)
  let t=671498
  const rnd=()=>((t=(1664525*t+1013904223)>>>0)/4294967296)
  ctx.globalCompositeOperation='lighter'
  const base=Math.min(w,h)
  for(let i=0;i<220;i++){
   const x=rnd()*w,y=(.94-.9*x/w+(rnd()+rnd()+rnd()-1.5)*.39)*h,r=(.02+rnd()*.14)*base
   const fog=ctx.createRadialGradient(x,y,0,x,y,r)
   fog.addColorStop(0,rnd()>.21?'rgba(27,54,106,.027)':'rgba(69,74,128,.021)')
   fog.addColorStop(1,'rgba(15,42,89,0)')
   ctx.fillStyle=fog;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<w*h*.0029;i++){
   const x=rnd()*w,y=rnd()*h,r=.2+.92*rnd()**5
   ctx.globalAlpha=(.25+.7*rnd())*Math.min(r,.83)
   ctx.fillStyle=['#a3c5ed','#d6edff','#ffdbaa','#dcf3ff'][Math.floor(rnd()*4)]
   ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()
   if(r>1.04){
    ctx.globalAlpha=.1;ctx.beginPath();ctx.arc(x,y,2.45,0,7);ctx.fill()
   }
  }
 }
}
export function labels(canvas,leaders,pins){
 let placed=[],tags=[]
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
 return {
  set(list){
   pins.replaceChildren();leaders.replaceChildren()
   tags=list.map(([title,position,dx,dy,color=colors.light,key=false])=>{
    const el=document.createElement('div')
    el.className=key?'pin key':'pin'
    el.style.setProperty('--tag',color);el.textContent=title;pins.appendChild(el)
    function svg(tag,attrs){
     const x=document.createElementNS('http://www.w3.org/2000/svg',tag)
     for(const k in attrs)x.setAttribute(k,attrs[k]);leaders.append(x);return x
    }
    const path=svg('path',{stroke:color,'stroke-width':key?1.6:1.1,fill:'none',opacity:.87})
    const end=svg('circle',{stroke:'#081321','stroke-width':1.4,r:key?4.6:3.45,fill:color})
    return {position:V(...position),dx,dy,el,path,end,key}
   })
  },
  show(camera,enabled){
   const w=canvas.clientWidth,h=canvas.clientHeight,mobile=w<490||h<380
   const s=Math.min(1.28,w/890,h/620),top=document.body.classList.contains('clear')?14:mobile?49:67
   const bottom=document.body.classList.contains('clear')?12:mobile?36:59
   const count=mobile?Math.min(h<292?3:4,tags.length):tags.length
   placed=[]
   for(const [i,{el,position,dx,dy,path,end}] of tags.entries()){
    const point=position.clone().project(camera)
    const x=(1+point.x)*w/2,y=(1-point.y)*h/2
    const hide=!enabled||i>=count||x<0||x>w||y<0||y>h||point.z>1||point.z< -1
    el.hidden=hide;path.style.display=end.style.display=hide?'none':''
    if(hide)continue
    const a=el.offsetWidth,b=el.offsetHeight
    let l=clamp(x+dx*s-(dx<0?a:0),7,w-a-7)
    const guess=clamp(y+dy*s-b/2,top,h-bottom-b)
    let t=guess,min=1e6
    for(const col of [l,clamp(x-dx*s-(dx>0?a:0),7,w-a-7)]){
     for(const f of [0,1,-1,2,-2,3,-3]){
      const v=clamp(guess+f*(b+6),top,h-bottom-b)
      const clashes=placed.reduce((n,[u,z,r,d])=>n+(col<r+4&&col+a>u-4&&v<d+4&&v+b>z-4?1:0),0)
      const over=col-7<x&&col+a+7>x&&v-6<y&&v+b+6>y
      const score=clashes*5000+Math.abs(v-guess)+(col!==l?60:0)+(over?170:0)
      if(score<min){t=v;min=score;el.style.left=col+'px'}
     }
    }
    l=parseFloat(el.style.left);el.style.top=t+'px'
    placed.push([l,t,l+a,t+b])
    const target=x<l+a/2?l:l+a,v=t+b/2
    const elbow=target+Math.sign(x-target)*Math.min(19*s,Math.abs(x-target)*.28)
    path.setAttribute('d','M'+x+' '+y+' L'+elbow+' '+v+' H'+target)
    end.setAttribute('cx',x);end.setAttribute('cy',y)
   }
  }
 }
}
