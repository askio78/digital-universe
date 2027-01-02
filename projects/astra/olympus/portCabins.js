import * as T from 'three'
import {berthDisplay} from './berthDisplay.js'
import {neck} from './harbour.js'
import {berthNames,exits} from './portTransit.js'

// Each room lives in hull metres. Local +Z follows the passage, +Y is up.
// Share geometry between fixtures, and batch the fixed details of each moving car.
const blue=0x24394c,steel=0x4b6277,light=0xa7b7bc,ivory=0xd2d8d5,ink=0x101d2a,black=0x07131d,
 orange=0xe86928,amber=0xffa34e,ice=0x7ee8ff,white=0xd6f5ff,green=0x86f4b3
const cube=new T.BoxGeometry(),paints=new Map(),half=Math.PI/2,both=[-1,1]
function mat(color){
 if(!paints.has(color))paints.set(color,[white,ice,amber,green].includes(color)?new T.MeshBasicMaterial({color,toneMapped:false}):
 new T.MeshStandardMaterial({color,roughness:.6,metalness:.25,emissive:color,emissiveIntensity:.13}))
 return paints.get(color)
}
function group(parent,name,x=0,y=0,z=0,a=0){
 const g=new T.Group();g.name=name;parent.add(g)
 g.position.set(x,y,z);g.rotation.y=a;return g
}
function build(g,fill){
 const list=new Map(),dummy=new T.Object3D()
 const box=(c,x,y,z,w,h,d)=>{
  if(!list.has(c))list.set(c,[])
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix()
  list.get(c).push(dummy.matrix.clone())
 }
 fill(box)
 for(const [color,parts] of list){
  const m=new T.InstancedMesh(cube,mat(color),parts.length)
  parts.forEach((mx,j)=>m.setMatrixAt(j,mx));g.add(m)
 }
}
function label(g,x,y,z,w,text,angle=Math.PI,highlight=false){
 const page=document.createElement('canvas');page.width=768;page.height=120
 const ctx=page.getContext('2d')
 ctx.fillStyle=highlight?'#aa4117':'#0a1e30';ctx.fillRect(0,0,768,120)
 ctx.fillStyle=highlight?'#ffc77e':'#81ebff';ctx.fillRect(0,0,12,120)
 ctx.fillStyle='#ebf9ff';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='600 71px "Noto Sans CJK SC", sans-serif';ctx.fillText(text,389,59,718)
 const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,w*120/768),new T.MeshBasicMaterial({map,toneMapped:false}))
 m.position.set(x,y,z);m.rotation.y=angle;g.add(m)
}
function departure(g,pos,angle,title,stop){
 const end=group(g,'舱门框',...pos,angle)
 build(end,b=>{
  for(const s of both){
   // Split the jamb around the two real sliding pockets.
   for(const d of both){
    b(steel,1.47*s,-.04,.202*d,.91,3.58,.096)
    b(orange,1.06*s,-.52,.211*d,.137,2.36,.118)
   }
   for(const d of both){
    b(ice,1.04*s,-.52,d*.279,.042,2.24,.028)
    b(ink,1.44*s,-.16,d*.26,.37,.85,.085)
    for(let k=0;k<4;k++)b(k===0?amber:ice,1.44*s,.1-.086*k,d*.31,.26-.03*k,.03,.016)
   }
  }
  b(ink,0,1.22,0,3.8,1.1,.52);b(white,0,.711,0,1.98,.038,.57)
  b(blue,0,-1.78,0,3.78,.17,.64);b(amber,0,-1.682,0,1.94,.018,.17)
 })
 // A second pair of leaves seals the station when its car is away.
 end.userData.platform=stop
 for(const side of both)for(let i=0;i<2;i++){
  const gate=group(end,'站台联锁门',0,0,i?.068:-.068)
  gate.userData.side=side;gate.userData.panel=i
  build(gate,b=>{
   b(blue,0,-.477,0,.494,2.262,.062)
   b(steel,0,-.42,0,.43,1.97,.076)
   b(orange,-side*.211,-.486,0,.064,2.241,.088)
   b(ink,0,.02,0,.35,.59,.096)
   b(amber,0,.02,0,.25,.057,.106)
  })
 }
 label(end,0,1.18,.269,3.19,title,0)
 label(end,0,1.18,-.269,3.19,title)
 return end
}
function car(parent,i){
 const g=group(parent,i?'登舰梯 0'+(i+1):'L03 环轨接驳舱'),controls=[]
 build(g,b=>{
  b(blue,0,-1.8,0,3.55,.19,3.55);b(steel,0,-1.705,0,2.83,.025,2.83)
  b(black,0,1.57,0,3.57,.18,3.57)
  for(const s of both){
   b(ice,s*1.21,-1.682,0,.043,.012,2.47);b(amber,0,-1.682,s*1.21,2.47,.012,.043)
   b(white,s*.66,1.459,0,.19,.031,2.62);b(light,0,1.45,s*1.32,2.9,.04,.14)
   for(const k of both)b(steel,1.593*s,-.17,1.59*k,.25,3.35,.25)
  }
  for(let k=-3;k<=3;k++)b(ink,0,-1.685,.31*k,1.85,.01,.028)
 })
 for(let j=0;j<4;j++){
  const frame=group(g,'接驳舱窗',0,0,0,j*half)
  build(frame,b=>{
   b(blue,0,1.08,1.646,3.3,.78,.16)
   for(const d of both){
    b(light,d*1.26,-1.04,1.49,.61,1.46,.082)
    b(orange,d*1.475,-.42,1.409,.12,2.53,.074)
    b(steel,d*1.004,-.48,1.485,.088,2.49,.106)
    b(ice,d*1.004,.12,1.423,.038,.81,.018)
    b(steel,d*1.251,-.29,1.467,.51,.056,.134)
   }
   b(white,0,.7,1.526,1.92,.033,.041)
  })
  label(frame,0,1.04,1.54,2.72,i?'0'+(i+1)+'   /   '+berthNames[i]+'接驳':'L03   /   舰腹母港')
  for(const d of both)for(let k=0;k<2;k++){
   const door=group(frame,'联锁移门',0,0,k?1.702:1.596)
   build(door,b=>{
    b(blue,0,-.992,0,.476,1.346,.056)
    b(steel,0,-.84,0,.353,.65,.064)
    b(ink,0,-.82,0,.287,.51,.074)
    b(steel,0,.61,0,.477,.105,.074)
    for(const h of both)b(light,h*.194,.15,0,.061,.949,.059)
    b(orange,-.202*d,-.53,0,.056,2.27,.063)
    for(let n=0;n<4;n++)b(steel,0,-.7-.084*n,-.038,.184,.02,.012)
    b(amber,0,-.408,-.036,.319,.027,.017)
   })
   controls.push({door,d,j,k})
  }
 }
 return {g,update({at,stop,open}){
  g.position.set(...at)
  const face=exits[stop]===0?1:exits[stop]<0?2:0
  for(const {door,d,j,k} of controls)door.position.x=d*(.24+.48*k+(face===j?open:0)*(.951-.48*k))
 }}
}
function floor(b,halfW,start,end,count,accent){
 const span=end-start,len=span/count,mid=(start+end)/2
 b(ink,0,-1.825,mid,halfW*2,.245,span)
 b(ink,0,1.68,mid,halfW*2,.17,span)
 for(let k=0;k<count;k++){
  const z=start+len*(k+.5)
  b(steel,0,-1.71,z,halfW*2-.18,.04,len-.042)
  b(blue,0,-1.68,z,1.62,.024,len-.045)
  b(light,0,1.524,z,halfW*1.65,.125,len-.06)
  b(blue,0,1.426,z,.58,.09,len-.1)
  for(const d of both){
   b(white,d*.686,1.441,z,.171,.064,len-.37)
   b(accent,d*.914,-1.666,z,.053,.021,len-.11)
   b(ink,d*(halfW-.35),-1.666,z,.36,.037,len-.12)
   for(let n=-3;n<=3;n++)b(steel,d*(halfW-.35),-1.636,z+n*.172,.31,.016,.037)
  }
 }
}
function rack(b,d,w,z,color){
 const x=(w-.37)*d
 b(steel,x,-.084,z,.68,3.07,1.77)
 b(blue,x-d*.351,-.17,z,.08,2.56,1.51)
 b(light,x-d*.41,.45,z,.042,1.08,1.37)
 b(ink,x-d*.44,.36,z,.033,.43,1.09)
 b(color,x-d*.47,.44,z,.03,.053,.85)
 for(let j=0;j<8;j++)b(ink,x-d*.41,-.5-.085*j,z,.05,.028,1.04)
}
function service(parent){
 const g=group(parent,'短颈检修层',316,neck.shopY,0)
 departure(g,[2,0,-2.21],0,'L03   /   主轴与弧顶','service')
 const deck=group(g,'检修走道',0,0,0,half)
 build(deck,b=>{
  floor(b,2.47,-12.82,12.82,12,ice)
  for(const d of both){
   for(const [l,r] of d>0?[[-13,.10],[3.90,13]]:[[-13,13]]){
    const n=r-l,m=(r+l)/2
    b(ink,d*2.61,0,m,.165,3.47,n)
    for(let u=l+.41;u<r-.26;u+=1.32){
     b(steel,d*2.47,-.06,u,.18,2.88,.28)
     b(orange,d*2.33,-.19,u,.13,1.53,.13)
     b(ice,d*2.341,1.06,u,.11,.19,.16)
    }
    for(const a of [-.91,-.62,.78])b(a>0?steel:light,d*2.32,a,m,.11,.086,n)
    b(amber,d*2.266,-1.31,m,.086,.034,n)
   }
   b(blue,0,-.05,d*12.87,5.26,3.61,.21)
   b(steel,0,-.04,d*12.72,3.85,3.3,.17)
   b(black,0,.04,d*12.57,2.96,2.39,.21)
   for(let k=-2;k<=2;k++){
    b(steel,k*.42,-.36,d*12.42,.32,1.22,.16)
    b(amber,k*.42,-.11,d*12.32,.14,.55,.043)
   }
  }
 })
 for(const d of both){
  label(g,d*12.42,.776,0,2.77,(d<0?'前':'后')+'承力架  /  '+(d<0?'01':'02'),-d*half,true)
  label(g,6*d,.31,2.21,3.42,'预留接口  /  '+(d<0?'A':'B'))
 }
 label(g,2,.215,2.20,3.6,'← 前架    检修层    后架 →')
 return g
}
function gallery(parent,i){
 const side=i===1?1:-1
 const g=group(parent,berthNames[i]+'密封登舰廊',316,-47,side*37,side===1?0:Math.PI)
 const accent=i===1?ice:green
 departure(g,[0,0,2.25],0,'L03   /   环轨接驳舱',i===1?'port':'starboard')
 departure(g,[0,0,22.75],Math.PI,'0'+(i+1)+'   /   '+(i===1?'行星登陆舰':'工程资源舰'),'dock'+i)
 build(g,b=>{
  floor(b,2.53,1.93,23.07,8,accent)
  for(const d of both){
   b(steel,d*2.54,-1.21,12.5,.17,1.05,21.27)
   b(light,d*2.54,1.27,12.5,.17,.76,21.27)
   b(ink,d*2.26,-.59,12.5,.12,.088,21.23)
   b(accent,d*2.165,-.57,12.5,.055,.046,21.23)
   for(let j=0;j<=8;j++){
    const z=2.10+j*2.60
    b(steel,2.46*d,0,z,.36,3.24,.202)
    b(ivory,2.24*d,0,z,.11,3.25,.29)
    b(orange,2.158*d,.45,z,.095,.93,.21)
    b(white,2.1*d,.715,z,.044,.15,.148)
    b(steel,0,1.38,z,4.51,.17,.27)
   }
   for(const z of [2.14,22.86])b(steel,d*2.18,0,z,.65,3.35,.32)
  }
 })
 return g
}
function board(g,z,width,title,code,accent){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=420
 const ctx=cv.getContext('2d')
 ctx.fillStyle='#091928';ctx.fillRect(0,0,1024,420)
 for(let x=0;x<1024;x+=32)for(let y=0;y<420;y+=32){
  ctx.fillStyle='#224157';ctx.fillRect(x,y,2,2)
 }
 ctx.fillStyle='#86e5f8';ctx.font='500 30px monospace';ctx.fillText('OLYMPUS   /   '+code,48,76)
 ctx.font='bold 65px sans-serif';ctx.fillStyle='#f4f6f5';ctx.fillText(title,45,195,507)
 const accentText='#'+accent.toString(16).padStart(6,'0')
 ctx.fillStyle=accentText;ctx.fillRect(48,244,146,7)
 ctx.font='500 31px sans-serif';ctx.fillText('舰腹母港    /    环轨接驳',48,343)
 ctx.strokeStyle='#59829b';ctx.lineWidth=4
 for(let r=80;r<=186;r+=36){
  ctx.beginPath();ctx.arc(807,210,r,0,2*Math.PI);ctx.stroke()
 }
 ctx.lineWidth=15;ctx.strokeStyle=accentText;ctx.beginPath()
 ctx.moveTo(810,123);ctx.bezierCurveTo(596,106,665,274,810,274)
 ctx.bezierCurveTo(955,274,1024,106,810,123);ctx.stroke()
 ctx.fillStyle='#e9f8ff'
 for(const [x,y] of [[638,207],[982,207],[810,309]])ctx.fillRect(x-23,y,46,21)
 ctx.fillRect(802,64,16,58)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const screen=new T.Mesh(new T.PlaneGeometry(width,width*420/1024),new T.MeshBasicMaterial({map,toneMapped:false}))
 screen.position.set(0,.075,z);screen.rotation.y=Math.PI;g.add(screen)
}
function salon(parent,code,title,accent,stop){
 const cabin=stop.startsWith('ship')
 const g=group(parent,title,0,0,0,half)
 const l=cabin?14.57:18.9,w=cabin?3.64:4.57
 const frame=departure(g,[0,0,cabin?2.25:1.988],0,cabin?'返回母港  /  登舰梯':'L03   /   环轨接驳舱',stop)
 if(!cabin)frame.scale.z=.375
 build(g,b=>{
  floor(b,w,1.93,l,cabin?6:8,accent)
  b(blue,0,0,l,w*2,3.56,.25)
  b(ink,0,-.02,l-.16,5.86,3.35,.21)
  b(steel,0,.085,l-.32,5.54,2.39,.27)
  b(black,0,.085,l-.53,5.32,2.29,.19)
  for(const d of both){
   b(blue,d*w,0,(l+1.93)/2,.24,3.52,l-1.93)
   b(blue,d*(w+1.8)/2,0,cabin?2.22:2.015,w-1.74,3.46,cabin?.54:.16)
   b(orange,d*(w-.37),-1.23,(l+1.93)/2,.31,.64,l-1.93)
   b(white,d*(w-.45),1.29,(l+2.06)/2,.18,.115,l-2.06)
   b(accent,d*2.77,-.03,l-.4,.08,2.34,.22)
   if(!cabin){
    // Keep the rear load braces and both keel ribs behind the handrail.
    const upper=stop==='hall',left=upper?9.98:7.02,right=l-1.06
    const rail=(upper?2.45:3.04)*d
    for(let j=0;j<5;j++)b(steel,rail,-1.19,left+j*(right-left)/4,.095,.99,.093)
    b(ink,rail,-.73,(right+left)/2,.108,.147,right-left+.1)
    b(amber,rail,-.642,(right+left)/2,.104,.03,right-left+.11)
    b(orange,rail*.88,-1.669,(right+left)/2,.06,.017,right-left+.14)
   }
   for(let k=0;k<(cabin?6:8);k++){
    const a=3+k*2
    b(steel,d*(w-.23),0,a,.28,3.37,.277)
    b(accent,d*(w-.42),.91,a,.14,.58,.115)
    if(k===0||k===3||k===5||k===7)rack(b,d,w,a,accent)
    else{
     b(black,d*(w-.12),.18,a,.31,1.65,1.7)
     for(let k=0;k<3;k++)b(k===1?accent:blue,d*(w-.29),.35-.22*k,a,.038,.089,1.42)
     b(steel,d*(w-.43),-1.28,a,.83,.49,1.74)
     b(light,d*(w-.43),-1,a,.83,.11,1.7)
    }
   }
  }
  for(const d of both)for(let i=0;i<6;i++)b(steel,d*1.61,-1.39+i*.05,l-.47,1.76,.022,.145)
 })
 if(stop!=='lower')board(g,l-.635,5.1,title,code,accent)
 return g
}
function guide(g,line){
 // Guide lights on both edges leave every landing and crew doorway accessible.
 const object=group(g,'环轨导向灯',316)
 build(object,b=>{
  for(let i=0;i<104;i++){
   const p=line.getPointAt(i/104)
   if(Math.abs(p.z)<7||Math.abs(p.y+47)<3.7)continue
   for(const d of both){
    b(steel,d*2.16,p.y,p.z,.18,.43,.46)
    b(i%7===0?amber:ice,d*2.043,p.y,p.z,.081,.175,.18)
   }
  }
 })
 // The forward rail stays continuous. On the aft side keep the hall,
 // lower landing and sloping shaft clear of the horizontal guide.
 const mount=(curve,x,closed)=>{
  const rail=new T.Mesh(new T.TubeGeometry(curve,closed?176:88,.115,6,closed),mat(steel))
  rail.name='环轨导轨';rail.position.x=x;object.add(rail)
 }
 mount(line,-2.34,true)
 for(const sign of both){
  const flank=line.getSpacedPoints(256).filter(p=>p.z*sign>5.1)
  mount(new T.CatmullRomCurve3(flank),2.34,false)
 }
 return object
}
export function portCabins(scene,ops){
 const root=group(scene,'舰腹母港 / 接驳内舱'),guides=new Map()
 const portal=departure(root,[318,0,-2.24],0,'L03    /    舰腹母港','axis')
 service(root)
 const hall=salon(root,'C  /  HUB','弧顶接驳厅',ice,'hall')
 const lower=salon(root,'C  /  01','中央泊位',amber,'lower')
 const display=berthDisplay(lower,18.9-.635,ops)
 const cars=[0,1,2].map(i=>car(root,i))
 const rooms=ops.s.fit.fleet.map(f=>salon(root,'C  /  0'+(f.i+1),f.name,f.color,'ship'+f.i))
 gallery(root,1);gallery(root,2)
 const track=group(root,'竖井导轨')
 build(track,b=>{
  for(const d of both){
   b(steel,318+1.90*d,-9.19,-4.4,.079,18.48,.19)
   for(let j=1;j<16;j++)b(j%4?ice:amber,318+1.86*d,-j,-4.4,.09,.068,.5)
  }
 })
 const gates=[]
 root.traverse(o=>{
  if(o.userData.side)gates.push({leaf:o,stop:o.parent.userData.platform,side:o.userData.side})
 })
 const layer=g=>g.traverse(o=>o.layers.set(17))
 layer(root);portal.traverse(o=>o.layers.enable(1))
 let old=null
 function sync(){
  display()
  const {fit}=ops.s
  if(fit!==old){
   if(!guides.has(fit.rise)){
    const guideway=guide(root,fit.rail);guideway.userData.rise=fit.rise;layer(guideway)
    guides.set(fit.rise,guideway)
   }
   for(const [n,r] of guides)r.visible=n===fit.rise
   hall.position.set(...fit.sites.hall);lower.position.set(...fit.sites.lower)
   old=fit
  }
  const at=cars.map((car,i)=>{
   const info=ops.carAt(i);car.update(info);return info
  })
  for(const {leaf,stop,side} of gates){
   const opening=at.find(s=>s.stop===stop)?.open||0
   const k=leaf.userData.panel
   leaf.position.x=side*(.249+.501*k+opening*(1.01-.501*k))
   leaf.visible=opening<1
  }
  rooms.forEach((room,i)=>{
   room.position.set(...fit.sites['ship'+i]);room.position.y-=ops.stroke(i).drop
  })
 }
 sync()
 return {sync,root}
}
