import {fore} from './foreStructure.js'
import {cuts} from './zeusBays.js'
import {hoists} from './hangars.js'
import {activeSides} from './hangarCrew.js'
import {service} from './service.js'
import {radial} from './radial.js'
import {X,Z,TOP} from './lift.js'
import * as T from 'three'
export const stops=[
 [X,'舰桥升降口','上行至指挥甲板与观测台'],
 [201,'前环转接舱','固定轴承座 · 转接至前重力环'],
 [268,'前部挂载舱','上下锁座连接 A1 和 B1'],
 [364,'后部挂载舱','上下锁座连接 A2 和 B2'],
 [431,'后环转接舱','固定轴承座 · 转接至后重力环'],
 [524,'动力检修区','冷却总管通向三联动力舱'],
 [316,'LC-01 物流','低温接收与资源处理 · 货运梯及密封观察廊']
]
// Independent interior layer in hull coordinates, x measured from nose, in metres.
export function corridor(){
 const scene=new T.Group(),cam=new T.PerspectiveCamera(74,1,.035,100)
 cam.layers.set(1)
 // Approximate repeated ceiling lights without hundreds of point lights.
 function panel(color){
  const mat=new T.MeshBasicMaterial({color})
  if(color===light||color===blue)return mat
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 pDeck;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    pDeck=(instanceMatrix*vec4(position,1.)).xyz;
   `)
   shader.fragmentShader='varying vec3 pDeck;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=pDeck;
    float beam=0.5-0.5*cos(p.x*1.5707963);
    float falloff=1./(1.+1.7*pow(abs(abs(p.z)-.66),2.)+0.45*pow(abs(1.62-p.y),2.));
    float wash=(.32+.68*beam)*falloff;
    diffuseColor.rgb*=vec3(.17,.21,.26)+wash*2.1;
    diffuseColor.rgb+=vec3(.09,.16,.22)*wash;
    diffuseColor.rgb+=vec3(.012,.072,.13)*exp(-5.*length(vec2(p.y+1.47,abs(p.z)-1.65)));
   `)
  }
  return mat
 }
 const batch=new Map(),obj=new T.Object3D(),cube=new T.BoxGeometry()
 const dark=0x111b25,edge=0x344352,grey=0x697482,white=0xaab5bc,light=0xe4fbff,orange=0xf87a36,blue=0x6dd8ff
 function box(c,x,y,z,l,h,w,a=0){
  obj.position.set(x,y,z);obj.scale.set(l,h,w);obj.rotation.x=a;obj.updateMatrix()
  if(!batch.has(c))batch.set(c,[])
  batch.get(c).push(obj.matrix.clone())
 }
 function label(txt,x,y,z,w,h,angle,bg='#142233'){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=bg;ctx.fillRect(0,0,1024,192)
  ctx.fillStyle='#f1f8ff';ctx.font='bold 116px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';ctx.textAlign='center';ctx.fillText(txt,512,138,980)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  m.rotation.y=angle;m.position.set(x,y,z);scene.add(m)
 }
 for(const s of [-1,1]){
  const ports=[...cuts(s),fore[s<0?1:0].xr,s>0?154:158].sort((a,b)=>a-b)
  box(dark,312,1.84*s,0,432,.12,4.6)
  for(const [a,b] of s<0?[[96,159],[163,243.2],[246.8,264],[272,311.2],[314.8,316.1],[319.9,320.59],[322.31,360],[368,385.2],[388.8,528]]:[[96,98],[102,159],[163,199],[203,264],[272,307.7],[311.3,312],[320,360],[368,429],[433,520]]){
   let pieces=[[a,b]]
   for(const x of ports)pieces=pieces.flatMap(([lo,hi])=>lo<x&&x<hi?[[lo,x-1.1],[x+1.1,hi]]:[[lo,hi]])
   if(activeSides.includes(s))for(const x of hoists)pieces=pieces.flatMap(([lo,hi])=>lo<x&&x<hi?[[lo,x-1.17],[x+1.17,hi]]:[[lo,hi]])
   for(const [lo,hi] of pieces){
    box(dark,(lo+hi)/2,0,2.26*s,hi-lo,3.7,.12)
    box(edge,(lo+hi)/2,0,2.15*s,hi-lo,.055,.07)
   }
  }
  box(orange,312,-1.69,1.17*s,432,.012,.055)
  let last=s<0?96:102
  for(const x of [...ports,529.1]){
   const end=x-1.1
   if(s<0&&last<320.59&&end>322.31){
    for(const [a,b] of [[last,320.59],[322.31,end]])box(edge,(a+b)/2,-1.68,-1.54,b-a,.09,.5)
   }else box(edge,(last+end)/2,-1.68,1.54*s,end-last,.09,.5)
   last=x+1.1
  }
 }
 for(let x=98;x<528;x+=4){
  box(edge,x,-1.75,0,3.96,.1,2.8)
  box(dark,x,1.7,0,3.95,.17,1.6)
  for(const s of [-1,1]){
   if((activeSides.includes(s)&&hoists.some(u=>Math.abs(x-u)<3.5))||(s<0&&[242,246,310,314,318,386,390].includes(x))||(s===1&&Math.abs(x-316)<4||s===1&&[306,310].includes(x))||Math.abs(x-268)<4||Math.abs(x-364)<4||(s===1&&x>=520)){
    box(white,x,1.72,s*1.04,3.92,.15,.92)
    box(light,x,1.62,s*.66,3.31,.07,.18)
    continue
   }
   if(x===(s>0?154:158)){
    // The sealed carrier turns into this docking pocket only after matching pressure.
    for(const j of [-1,1]){
     box(grey,x+j*1.51,0,1.92*s,.98,3.55,.24)
     box(edge,x+j*1.04,-.32,2.85*s,.16,2.78,2.28)
     box(blue,x+j*.94,-.34,1.78*s,.05,2.70,.05)
    }
    box(edge,x,1.39,2.82*s,2.22,.74,2.64)
    box(grey,x,-1.79,2.83*s,2.22,.16,2.66)
    box(dark,x,-.25,4.44*s,2.24,3.12,.16)
    label('BR    /    X'+x,x,1.31,s*1.41,1.59,.31,s>0?Math.PI:0)
    continue
   }
   if(Math.abs(x-fore[s<0?1:0].xr)<1){
    const xr=fore[s<0?1:0].xr
    for(const [a,b] of [[x-2,xr-1.1],[xr+1.1,x+2]])box(grey,(a+b)/2,0,1.92*s,b-a,3.55,.24)
    box(light,x,1.62,.66*s,3.31,.06,.11)
    continue
   }
   if(cuts(s).includes(x)){
    const c=s>0?orange:blue
    for(const d of [-1,1]){
     box(grey,x+d*1.52,0,1.99*s,.92,3.56,.55)
     box(edge,x+d*.99,-.55,1.92*s,.2,2.32,.94)
     box(c,x+d*.89,-.53,1.68*s,.038,2.28,.38)
    }
    box(edge,x,1.24,s*1.98,2.2,1.2,.8)
    box(edge,x,-1.76,s*1.92,2.2,.12,1.1)
    box(light,x,1.6,s*.66,3.31,.06,.11)
    label((s>0?'Z':'A')+(1+cuts(s).indexOf(x))+'    '+(s>0?'ZEUS':'ATHENA'),x,1,s*1.565,1.68,.34,s>0?Math.PI:0)
    continue
   }
   if(s<0&&x===322){
    for(const [a,b] of [[320,320.59],[322.31,324]])box(grey,(a+b)/2,0,-1.92,b-a,3.55,.16)
    box(light,x,1.61,-.66,3.31,.07,.18)
    continue
   }
   if(s===1&&x===430){
    box(grey,428.5,0,2.19,1,3.56,.13)
    box(white,x,1.72,1.04,3.92,.15,.92)
    continue
   }
   if(s===1&&x===434){
    box(grey,434.5,0,2.19,3,3.56,.13)
    box(white,x,1.72,1.04,3.92,.15,.92)
    continue
   }
   if(s===1&&(x===198||x===202)){
    if(x===198)box(grey,197.5,0,2.19,3,3.56,.13)
    else box(grey,203.5,0,2.19,1,3.56,.13)
    box(white,x,1.72,1.04,3.92,.15,.92)
    box(light,x,1.62,.66*s,3.31,.07,.18)
    continue
   }
   if(x===158||x===162){
    if(x===158)box(grey,157.5,0,2.22*s,3,3.56,.13)
    else box(grey,163.5,0,2.22*s,1,3.56,.13)
    box(white,x,1.72,1.04*s,3.92,.15,.92)
    continue
   }
   if(Math.abs(x-X)<3){
    box(grey,x+Math.sign(x-X),0,2.22*s,1.98,3.5,.13)
    box(white,x,1.72,1.04*s,3.92,.15,.92)
    box(light,x,1.62,.66*s,3.31,.07,.18)
    continue
   }
   box(grey,x,0,1.9*s,3.94,2.56,.2)
   box(edge,x,.86,1.78*s,3.96,.55,.12)
   box(white,x,1.43,1.68*s,3.94,.15,.84,s*.76)
   box(edge,x,-1.39,1.68*s,3.95,.13,.86,-s*.82)
   box(white,x,1.72,1.04*s,3.92,.15,.92)
   box(light,x,1.62,.66*s,3.31,.05,.11)
   box(blue,x,-1.47,1.65*s,3.34,.045,.06)
   box(dark,x,-.6,1.79*s,3.97,.11,.12)
   for(const d of [-1,1])box(grey,x+d*1.8,-.6,1.88*s,.06,.07,.54)
   box(orange,x,-.6,1.62*s,3.72,.044,.044)
   box(edge,x-2,0,1.86*s,.16,2.5,.2)
   box(grey,x-2,-1.68,.95*s,.12,.035,.18)
  }
 }
 for(const [i,[x,name]] of stops.entries()){
  const title='0'+(i+1)+' / '+name
  for(const s of [-1,1]){
   if((i===6&&s===1)||i===2||i===3||(i===5&&s===1))continue
   if((i===1||i===4)&&s===1)continue
   if(!i){
    box(edge,x+3.4,0,1.85*s,.38,3.3,.5)
    continue
   }
   if(i===6)continue
   box(dark,x,-.18,1.94*s,3.8,3,.26)
   box(i===1||i===4?0x19688a:0xb84a1c,x,.36,1.79*s,3.76,1.65,.07)
   for(const d of [-1,1]){
    box(edge,x+d*.45,-.55,1.7*s,.88,2.3,.14)
    box(grey,x+d*.45,-.55,1.61*s,.72,1.96,.05)
    box(dark,x+d*.45,.08,1.57*s,.58,.43,.05)
    box(blue,x+d*.45,.18,1.53*s,.58,.025,.03)
    box(white,x+d*.96,-.55,1.65*s,.09,2.3,.2)
   }
   box(dark,x+1.53,-.24,1.71*s,.42,.74,.12)
   for(let n=0;n<5;n++)box(n?blue:orange,x+1.53,-.05-n*.075,1.64*s,.28-n*.03,.028,.03)
   label(title,x,1,1.55*s,2.43,.44,s>0?Math.PI:0)
   box(edge,x+3.4,0,1.85*s,.38,3.3,.5)
   box(orange,x+3.4,0,1.57*s,.4,2.32,.06)
   box(light,x+3.4,.28,1.53*s,.19,1.32,.04)
  }
  box(edge,x+3.4,1.43,0,.4,.51,3.5)
  label(title,x+3.19,1.42,0,2.1,.39,-Math.PI/2)
  label(title,x+3.61,1.42,0,2.1,.39,Math.PI/2)
 }
 for(const s of [-1,1]){
  box(edge,312+215.9*s,0,0,.2,3.7,4.5)
  label('奥林匹斯号 · 01',312+215.78*s,0,0,2.6,.49,-s*Math.PI/2)
 }
 // Landing and sill. The frame stays on deck 01 while the car moves.
 box(dark,X,1.17,2,4,1.14,1.3)
 box(edge,X,-1.75,2,4,.1,1.3)
 box(orange,X,-1.69,1.58,2.36,.018,.085)
 label('01 / 舰桥升降舱',X,1.12,1.34,2.95,.46,Math.PI)
 for(const d of [-1,1]){
  box(edge,X+d*1.45,-.55,2,1.1,2.3,1.32)
  box(orange,X+d*1,-.55,1.32,.18,2.3,.09)
  box(light,X+d*1,-.55,1.26,.025,1.88,.04)
  box(white,X+d*.92,-.55,2,.04,2.3,1.22)
 }
 const cab=new T.Group(),doors=[],meters=[],arrows=[]
 scene.add(cab)
 function part(parent,c,x,y,z,l,h,w){
  const m=new T.Mesh(cube,new T.MeshBasicMaterial({color:c}))
  m.position.set(x,y,z);m.scale.set(l,h,w);parent.add(m);return m
 }
 function sign(txt,x,y,z,w,h,a){
  label(txt,x,y,z,w,h,a)
  cab.add(scene.children.at(-1))
 }
 part(cab,edge,X,-1.78,Z,3.8,.16,3.8)
 part(cab,dark,X,-1.69,Z,2.9,.014,2.86)
 part(cab,edge,X,0,6.24,3.72,3.4,.12)
 part(cab,dark,X,.1,6.15,2.8,2.78,.08)
 sign('奥林匹斯号 · L01',X,.93,6.09,2.36,.4,Math.PI)
 sign('指挥甲板',X,-.33,6.09,1.9,.32,Math.PI)
 for(let j=0;j<3;j++)for(const d of [-1,1]){
  const m=part(cab,j?orange:light,X+.14*d,.44-j*.15,6.08,.35,.046,.04)
  m.rotation.z=-d*.52;arrows.push(m)
 }
 for(const d of [-1,1]){
  const g=new T.Group();doors.push(g);scene.add(g)
  for(let i=0;i<=10;i++){
   const bar=part(cab,edge,X+d*1.18,-.96+i*.194,6.085,.14,.12,.028)
   meters.push({bar,i})
  }
  part(g,grey,0,-.55,1.63,.9,2.3,.14)
  part(g,edge,0,-.55,1.55,.76,2.04,.04)
  part(g,dark,0,.08,1.52,.72,.31,.04)
  part(g,blue,0,.1,1.49,.58,.025,.02)
  part(g,orange,-d*.41,-.55,1.54,.04,2.22,.04)
  part(cab,grey,X+d*1.8,0,Z,.12,3.4,3.5)
  part(cab,edge,X+d*1.71,0,Z,.08,2.92,2.6)
  part(cab,orange,X+d*1.59,-.66,Z,.07,.074,3.2)
  part(cab,orange,X+d*1.47,-1.68,Z,.054,.015,3)
  part(cab,light,X+d*1.42,1.58,Z,.12,.07,3.4)
  part(cab,dark,X+d*1.375,-.55,2.76,.95,2.3,.13)
  part(cab,edge,X,1.55,Z+d*1.69,3.65,.32,.22)
  for(const k of [-1,1])part(cab,light,X+d*1.53,0,Z+k*1.52,.06,3.05,.06)
 }
 part(cab,edge,X,1.11,2.76,3.7,1.02,.13)
 part(cab,orange,X,-1.69,2.82,2.4,.018,.08)
 // Inner gate protects the moving cab from the landing shaft.
 const gates=doors.map(()=>part(cab,edge,X,-.55,2.77,.9,2.3,.07))
 const syncEngineering=service(scene,box,label)
 for(const [color,list] of batch){
  const mesh=new T.InstancedMesh(cube,panel(color),list.length)
  list.forEach((m,i)=>mesh.setMatrixAt(i,m));scene.add(mesh)
 }
 const front=radial(scene,label),aft=radial(scene,label,true)
 const syncRadial=(s,dt)=>{front(s,dt);aft(s,dt)}
 scene.traverse(o=>o.layers.set(1))
 function sync({y,open,target}){
  cab.position.y=y
  doors.forEach((m,i)=>m.position.x=X+(i?1:-1)*(.45+(y===0?open:0)*.9))
  gates.forEach((m,i)=>m.position.x=X+(i?1:-1)*(.45+open*.9))
  for(const {bar,i} of meters)bar.material.color.setHex(i<=10*y/TOP?blue:edge)
  for(const arrow of arrows)arrow.rotation.z=Math.sign(arrow.position.x-X)*(target===TOP&&y<TOP||!target&&!y?-.52:.52)
 }
 return {scene,cam,sync,syncRadial,syncEngineering}
}
