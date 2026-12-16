import * as T from 'three'
const pi=Math.PI,tau=pi*2,V=(...a)=>new T.Vector3(...a),X=V(1,0,0),Z=V(0,0,1),cos=Math.cos,sin=Math.sin
const w=0xd1d9df,s=0x91a3b0,g=0x53647a,b=0x263449,d=0x101826,k=0x050b13,o=0xef5520,c=0x52e5ff,l=0xc6f6ff,a=0xffad53
const shader=new T.ShaderMaterial({uniforms:{boot:{value:0},phase:{value:0},energy:{value:1},thrust:{value:1},t:{value:0}},side:T.DoubleSide,vertexShader:`
attribute vec4 paint;
varying float axis;varying vec4 ink;varying vec3 N,P;
void main(){axis=position.x;ink=paint;vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`
varying float axis;varying vec4 ink;varying vec3 N,P;
uniform float energy,thrust,t,boot,phase;
void main(){
vec3 n=normalize(N),v=normalize(cameraPosition-P);
if(dot(n,v)<0.)n=-n;
vec3 sun=normalize(vec3(-.62,1.,.31)),rim=normalize(vec3(.52,.39,-.93));
float f=pow(1.-max(0.,dot(n,v)),3.);
vec3 h=normalize(sun+v);
vec3 base=ink.rgb;
float ao=.7+.3*smoothstep(.4,1.25,length(P.yz));
vec3 col=base*(vec3(.16,.23,.36)+vec3(1.27,1.16,1.)*max(0.,dot(n,sun))+vec3(.37,.68,1.3)*max(0.,dot(n,rim)) + vec3(.16,.24,.4)*max(0.,-n.y))*ao;
col+=vec3(.38,.42,.5)*pow(max(dot(h,n),0.),42.)+vec3(.43,.66,.93)*pow(max(0.,dot(normalize(rim+v),n)),24.);
float m=abs(P.x-0.27);
float shade=smoothstep(.41,1.05,abs(m-1.89));
col*=mix(.57,1.,max(shade,smoothstep(1.05,2.84,length(P.yz))));
float grain=fract(sin(dot(floor(P*231.),vec3(15.81,51.72,9.16)))*2671.);
col*=.957+.08*grain;
col+=f*vec3(.13,.27,.45)+energy*vec3(.0,.16,.26)*exp(-abs(P.x-.4)*1.45)*max(.0,-dot(n.yz,P.yz));
if(ink.a>.5){
 float r=smoothstep(3.0,3.65,boot-abs(axis)*.105);
 if(ink.a>2.5)r=thrust;else if(ink.a>1.5){
   float dist=abs(axis-.25);
   float pulse=pow(.5+.5*cos(3.6*dist-phase),6.);
   r=smoothstep(.95,1.48,boot-dist*.275)*(.21+1.52*pulse);
 }
 col=base*(.024+r*1.65)+vec3(.0,.08,.11)*r;
 if(ink.a>3.5){
 float u=sin(P.y*13.+3.*sin(7.*P.x+t)+3.*P.z+t*2.)+sin(P.z*14.+P.x*13.+t*1.6);
 col=vec3(.015,.027,.046)+energy*(vec3(.02,.27,.66)+vec3(.54,.78,1.)*(f*3.+pow(.5+.25*u,3.)));
 }
}
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`})
export function buildShip(scene){
const parts=[],spins=[],jets=[],flares=[],rot=new T.Quaternion()
let root,geo
function end(){
 if(!geo)return
 let gb=new T.BufferGeometry()
 for(const [key,arr] of Object.entries(geo))gb.setAttribute(key,new T.Float32BufferAttribute(arr,key==='paint'?4:3))
 root.add(new T.Mesh(gb,shader))
}
function group(layer,title,sub,offset,delay,span,center,size,spin=0){
 end();root=new T.Group();scene.add(root);geo={position:[],normal:[],paint:[]}
 root.userData={layer,title,sub,offset:V(...offset),delay,span,center:V(...center),size,spin}
 parts.push(root);if(spin)spins.push(root)
}
const cache=new Map(),color=new T.Color()
function add(shape,hex,x,y,z,rx=0,ry=0,rz=0,em=0,scale=null){
 let q=rx.isQuaternion?rx:rot.setFromEuler(new T.Euler(rx,ry,rz))
 const {position:p,normal:n}=shape.attributes,idx=shape.index,tmp=V()
 color.setHex(hex)
 for(let j=0;j<(idx?idx.count:p.count);j++){
  let i=idx?idx.getX(j):j
  tmp.fromBufferAttribute(p,i);if(scale)tmp.multiply(scale);tmp.applyQuaternion(q)
  geo.position.push(tmp.x+x,tmp.y+y,tmp.z+z)
  tmp.fromBufferAttribute(n,i).applyQuaternion(q);geo.normal.push(tmp.x,tmp.y,tmp.z)
  geo.paint.push(color.r,color.g,color.b,em)
 }
}
const boxG=new T.BoxGeometry()
function box(col,x,y,z,u,v,h,rx=0,em=0){add(boxG,col,x,y,z,rx,0,0,em,V(u,v,h))}
function pad(col,x,r,ang,u,v,h,em=0){box(col,x,r*cos(ang),r*sin(ang),u,v,h,ang,em)}
function tube(col,x,y,z,r,len,r2=r,em=0,n=24){
 const key=[r,r2,len,n].join('/')
 if(!cache.has(key))cache.set(key,new T.CylinderGeometry(r2,r,len,n,1,false))
 add(cache.get(key),col,x,y,z,0,0,-pi/2,em)
}
function bar(col,p1,p2,h,em=0){
 let m=p1.clone().lerp(p2,.5),dir=p2.clone().sub(p1)
 box(col,m.x,m.y,m.z,dir.length(),h,h,new T.Quaternion().setFromUnitVectors(X,dir.normalize()),em)
}
const polar=(x,r,t)=>V(x,r*cos(t),r*sin(t))
function band(col,x,r,width,height,start=0,len=tau,em=0,seg=64){
 const n=Math.max(2,Math.ceil(seg*len/tau)),pos=[]
 function at(u,v,j){return polar(x+u*width,r+v*height,start+len*j/n)}
 const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]
 function quad(A,B,C,D){for(const p of [A,B,C,A,C,D])pos.push(...p.toArray())}
 for(let j=0;j<n;j++)for(let i=0;i<4;i++){
 let A=corners[i],B=corners[(i+1)%4]
 quad(at(...A,j),at(...B,j),at(...B,j+1),at(...A,j+1))}
 for(const j of [0,n])quad(...corners.map(v=>at(...v,j)))
 let sh=new T.BufferGeometry();sh.setAttribute('position',new T.Float32BufferAttribute(pos,3));sh.computeVertexNormals();add(sh,col,0,0,0,0,0,0,em)
}
// Cross sections define a faceted hull. Each armour tile follows the changing beam.
const outline=[[0,1],[.65,.9],[1,.48],[1,-.46],[.65,-.85],[0,-.94],[-.65,-.85],[-1,-.46],[-1,.48],[-.65,.9]]
function plate(col,x1,x2,r1,r2,i,lo=0,hi=1,h=0,em=0){
 const pt=(x,r,t)=>{let u=outline[i],v=outline[(i+1)%10];return V(x,(r+h)*(u[1]+t*(v[1]-u[1])),1.25*(r+h)*(u[0]+t*(v[0]-u[0])))}
 let A=pt(x1,r1,lo),B=pt(x2,r2,lo),C=pt(x2,r2,hi),D=pt(x1,r1,hi)
 let sh=new T.BufferGeometry().setFromPoints([A,B,C,A,C,D]);sh.computeVertexNormals();add(sh,col,0,0,0,0,0,0,em)
}
function hull(x,y,r,R,col){for(let i=0;i<10;i++)plate(col,x,y,r,R,i)}
const halo=document.createElement('canvas');halo.width=halo.height=96
const ctx=halo.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48)
for(const [u,opacity] of [[0,1],[.08,.75],[.22,.32],[.48,.09],[1,0]])grad.addColorStop(u,'rgba(255,255,255,'+opacity+')')
ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
const map=new T.CanvasTexture(halo)
function glare(x,y,z,r,jet=false,col=0x39beff){
 const sprite=new T.Sprite(new T.SpriteMaterial({map,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 sprite.position.set(x,y,z);sprite.scale.setScalar(r);root.add(sprite);flares.push({sprite,jet})
}
group(4,'中央承力桁架','纵向龙骨串联舰桥、环舱和推进段。三角支撑把载荷分散到沿轴线布置的框架。',[0,0,0],0,1,[0,0,0],8)
tube(b,0,0,0,.16,13.9)
for(let i=0;i<8;i++){
 let t=tau*i/8
 bar(s,polar(-6.7,.49,t),polar(6.65,.49,t),.061)
 for(let j=0;j<18;j++){
 let x=-6.66+j*.74
 bar(j%3?g:o,polar(x,.49,t),polar(x+.74,.49,t+pi/4),.048)
 if(!(i%2))bar(g,polar(x,.49,t+pi/4),polar(x+.74,.49,t),.035)
 }
}
for(let i=0;i<19;i++){const x=-6.66+i*.74;band(i%3?g:s,x,.49,.09,.072,0,tau,0,8)}
for(let i=0;i<6;i++){
 const t=i*tau/6
 group(2,'能源母线','六组并联导管沿船体纵向铺设。流光指向舰尾，断电后管线随之熄灭。',[0,1.15*cos(t),1.15*sin(t)],.45,.36,[0,0,0],7)
 pad(b,0,.63,t,12.6,.115,.15);pad(c,0,.695,t,12.56,.036,.082,2)
 for(let j=-8;j<=8;j++)pad(j%4?s:o,j*.73,.653,t,.084,.16,.21)
}
group(3,'聚变能源核心','磁约束环绕着发光的等离子体旋转。核心为人工重力、舱室照明和主推进器供能。',[0,3.6,0],.68,.32,[.25,0,0],4.2,.52)
add(new T.IcosahedronGeometry(.76,3),c,.25,0,0,0,0,0,4)
for(let j=-2;j<=2;j++){let r=1.07-.06*j*j
 band(g,.25+j*.39,r,.19,.1);band(c,.25+j*.39,r+.052,.048,.05,0,tau,2)
 for(let m=0;m<8;m++)pad(j%2?o:s,.25+j*.39,r+.035,m*pi/4,.26,.16,.16)}
for(let i=0;i<2;i++)add(new T.TorusGeometry(1.16,.044,6,64),w,.25,0,0,0,i?-.65:.65)
glare(.25,0,0,4.3);glare(.28,.18,.76,2.21)
for(let side of [-1,1]){
 const x=side<0?-1.62:2.16,r=side<0?2.94:3.24
 group(1,side<0?'前环 · 居住舱':'后环 · 生态舱','两组环舱反向自转。轮缘布置连续的生活空间，六条辐臂连接中央换乘轴。关闭电源可观察惯性减速。',[side*2.62,0,0],.22,.58,[x,0,0],r*2.64,side*(side<0?.105:.086))
 tube(d,x,0,0,1.06,.92);tube(g,x,0,0,1.11,.57)
 for(let j of [-1,1]){
  band(b,x+j*.274,r,.115,.43);band(s,x+j*.347,r,.052,.425)
  band(c,x+j*.377,r-.11,.025,.032,0,tau,1)
  band(o,x+j*.32,1.1,.1,.056)
 }
 band(d,x,r,.53,.5)
 for(let j=0;j<6;j++){
  const t=j*pi/3
  pad(b,x,(r+1)/2,t,.425,r-1,.36)
  for(let h of [-1,1]){
   pad(s,x+h*.214,(r+1)/2,t,.055,r-1,.225)
   pad(d,x+h*.247,(r+1)/2,t,.025,r-1,.12)
   pad(c,x+h*.265,(r+1)/2,t,.022,r-1,.028,1)
   bar(g,polar(x+h*.16,r-1.01,t),polar(x+h*.16,r-.22,t+h*.184),.105)
  }
  pad(w,x,r-.38,t,.68,.42,.53);pad(o,x,r-.58,t,.72,.09,.54)
 }
 for(let j=0;j<36;j++){
  const m=tau/36,t=m*j,fill=j%9===0?o:j%3?s:w
  band(fill,x,r+.249,.74,.126,t+.01,m-.02)
  band(j%3===0?g:fill,x,r-.23,.735,.092,t+.01,m-.02)
  for(const h of [-1,1]){
   band(fill,x+h*.379,r+.11,.079,.248,t+.009,m-.018)
   band(j%9===0?o:w,x+h*.376,r-.19,.061,.08,t+.009,m-.018)
   band(k,x+h*.42,r+.085,.015,.105,t+.025,m-.05)
   for(let u=0;u<4;u++)if((j*7+u)%6)pad(j%5?l:a,x+h*.435,r+.082,t+.041+u*.029,.02,.042,.046,1)
  }
  band(b,x,r+.322,.32,.02,t+.028,m-.056)
  for(let u=0;u<3;u++)pad(j%4?g:c,x,r+.34,t+.053+u*.032,.245,.017,.032,j%4?0:1)
  if(j%6===1){pad(o,x,r+.35,t,.83,.091,.15);glare(x,r*cos(t)*1.14,r*sin(t)*1.14,.48,false,0xff8439)}
 }
}
const segments=[[-7.4,-6.38,.34,.76],[-6.34,-5,.768,.96],[-4.96,-3.57,.96,.91],[-3.53,-2.2,.91,.77],[-1.07,-.33,.82,.86],[.83,1.58,.86,.78],[2.74,3.91,.8,1.04],[3.95,5.31,1.04,1.16]]
for(let i=0;i<segments.length;i++){
 let [x,y,r,R]=segments[i],mid=(x+y)/2
 group(1,i<2?'前部指挥舱':i<5?'深空实验室':'推进控制舱','独立的加压舱体通过中轴廊桥连接。外侧为隔热面板、舷窗和维护接口。',[(mid<0?-1:1)*2.65,0,0],.2,.57,[mid,0,0],4)
 hull(x,y,r*.91,R*.91,b)
 for(let j=0;j<10;j++){
  plate(j%3?g:s,x+.072,y-.072,r*.93,R*.93,j,.06,.94)
  for(let q=0;q<4;q++){let u=(q+1)/6
   plate(q===0?o:d,x+(y-x)*u,x+(y-x)*(u+.085),.94*(r+(R-r)*u),.94*(r+(R-r)*(u+.085)),j,.13,.84)}
 }
 for(let j=0;j<4;j++){
 const ang=j*pi/2,tx=cos(ang),tz=sin(ang)
 group(0,'分段式外装甲','每块装甲都沿舰体截面独立成形。橙色带标记分离接口，滑动拆解杆可沿径向移开面板。',[(mid<0?-1:1)*2.65,tx*(2.53+i%2*.37),tz*(2.82+i%2*.4)],0,.43,[mid,tx*r,tz*r],4)
 const sectors=[[9,0],[1,2,3],[4,5],[6,7,8]][j]
 for(const f of sectors){
 let side=f===2||f===7
 function stripe(u,U,lo,hi,col,h=.02,em=0){plate(col,x+(y-x)*u,x+(y-x)*U,r+(R-r)*u,r+(R-r)*U,f,lo,hi,h,em)}
 stripe(0,1,0,1,side?d:g,0)
 stripe(.014,.986,.018,.982,side?b:i===3||i===7?s:w,.012)
 if(side){
  stripe(0,1,.23,.68,k,.027);stripe(.03,.97,.11,.157,g,.032)
  stripe(.025,.97,.72,.94,s,.03)
  for(let q=0;q<10;q++)stripe(.03+.095*q,.081+.095*q,.325,.48,q%4?l:c,.048,1)
 }else{
  stripe(.046,.947,.813,.834,g,.026)
  for(let u of [.084,.918])for(let h of [.12,.729])stripe(u,u+.022,h,h+.034,b,.034)
  stripe(.152,.71,.89,.93,s,.029)
  stripe(.026,.053,.12,.69,g,.028)
  if(i===1||i===7||i===4)stripe(.74,.885,.016,.982,o,.032)
  if((f+i)%3===0)for(let q=0;q<6;q++)stripe(.18+q*.063,.212+q*.063,.19,.52,b,.03)
  else{stripe(.22,.46,.35,.61,s,.027);stripe(.23,.45,.37,.59,w,.03)}
 }
 }
}
}
group(1,'导航舰桥','抬高的全景观测窗提供前向视野。两侧传感阵列收集恒星方位与航行数据。',[-2.65,0,0],.2,.57,[-6.07,.58,0],4.5)
tube(b,-7.56,0,0,.145,.34,.35);tube(s,-7.96,0,0,.038,.7)
tube(o,-8.34,0,0,.056,.12);glare(-8.41,0,0,.38)
for(let j=0;j<3;j++){
 let y=.69+j*.165
 box(j===1?k:w,-5.72+j*.058,y,0,1.29-j*.176,.175,1.15-j*.115)
 if(j===1)for(let h of [-1,1])for(let i=0;i<7;i++)box(l,-6.12+i*.153,y,.523*h,.119,.061,.024,0,1)
}
for(let side of [-1,1]){
 box(g,-4.59,1,side*.38,.65,.143,.16)
 bar(s,V(-4.62,1,side*.38),V(-4.34,1.65,side*.38),.044)
 box(o,-4.34,1.65,side*.38,.13,.058,.064)
 for(let j=0;j<2;j++){let z=side*(.64+j*.095)
 tube(g,-6.76,.13,z,.077,1.37);tube(w,-7.59,.13,z,.038,.65+j*.37)}
}
group(1,'主推进器阵列','五座离子推进器共用一套供能系统。调整推力，观察喷口亮度和尾焰长度的变化。',[2.67,0,0],.2,.57,[6.43,0,0],5.4)
tube(g,5.71,0,0,1.16,.94,1.43)
for(let i=0;i<5;i++)tube(i===3?o:b,5.42+i*.145,0,0,1.26+i*.049,.068)
for(let j=0;j<5;j++){
 let t=j*pi/2+pi/4,y=j===4?0:1.11*cos(t),z=j===4?0:1.11*sin(t),r=j===4?.654:.505,ex=j===4?7.65:7.24
 tube(b,6.4,y,z,r*1.15,1.88,r*.81)
 for(let i=0;i<12;i++){let a=i*pi/6
 box(i%4?w:o,6.14,y+r*1.012*cos(a),z+r*1.012*sin(a),1.09,.114,r*.41,a)}
 for(let i=0;i<5;i++)tube(i===2?c:g,ex-.65+i*.107,y,z,r*(1.07-i*.047),.075,undefined,i===2?3:0)
 tube(d,ex-.135,y,z,r*.82,.28,r*1.01)
 tube(s,ex,y,z,r*1.022,.062);tube(k,ex+.044,y,z,r*.91,.04)
 tube(c,ex+.08,y,z,r*.8,.05,undefined,3);tube(l,ex+.11,y,z,r*.53,.05,undefined,3)
 glare(ex+.35,y,z,r*5,true);glare(ex+.82,y,z,r*3.8,true);glare(ex+1.37,y,z,r*3.7,true)
 const plume=new T.Mesh(new T.CylinderGeometry(.012,r*.83,1,24,18,true),new T.ShaderMaterial({
  uniforms:shader.uniforms,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   varying vec2 u;
   uniform float t;
   void main(){
    u=uv;
    vec3 p=position;
    p.xz*=.93+.07*cos(36.*uv.y-4.*t)+.04*sin(75.*uv.y-16.*t);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec2 u;
   uniform float t,thrust;
   void main(){
    float x=u.y;
    float wave=pow(.5+.5*cos(36.*x-4.*t),3.);
    float streak=.5+.5*sin(62.832*u.x+sin(51.*x-17.*t));
    vec3 flame=mix(vec3(.86,1.,1.),vec3(.035,.53,1.),smoothstep(0.,.32,x));
    flame=mix(flame,vec3(.27,.19,1.),smoothstep(.36,.95,x));
    gl_FragColor=vec4(flame,sqrt(thrust)*pow(max(0.,1.-x),1.24)*(.42+.24*wave+.12*streak));
   }`}))
 plume.rotation.z=-pi/2;root.add(plume);jets.push({plume,ex,y,z,r})
}
end()
// Connect the moving terminals in ship coordinates, outside the picking meshes.
const core=parts.find(p=>p.userData.layer===3),engine=root
const links=[]
const linkMat=new T.ShaderMaterial({
 uniforms:shader.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying float along;
 void main(){along=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying float along;uniform float phase,boot;
 void main(){
  float pulse=pow(.5+.5*cos(12.566*along-phase),5.);
  gl_FragColor=vec4(.15, .86,1.,(.18+.82*pulse)*smoothstep(.85,1.5,boot-along*.4));
 }`
})
const pipe=new T.CylinderGeometry(.025,.025,1,8,1,true),up=V(0,1,0)
parts.filter(p=>p.userData.layer===2).forEach(rail=>{
 const radial=rail.userData.offset.clone().normalize()
 for(const inlet of [true,false]){
  const mesh=new T.Mesh(pipe,linkMat)
  scene.add(mesh)
  const terminal=radial.clone().multiplyScalar(.695)
  terminal.x=inlet?.25:6.28
  const socket=radial.clone().multiplyScalar(inlet?.48:1.05)
  socket.x=inlet?.25:5.45
  links.push({mesh,rail,terminal,socket,from:inlet?core:engine,inlet})
 }
})
const start=V(),endPoint=V(),delta=V()
return {parts,update(dt,power,thrust,time,boot,phase,open){
 for(const {mesh,rail,terminal,socket,from,inlet} of links){
  mesh.visible=rail.visible&&from.visible&&open>(inlet?.69:.32)&&boot>(inlet?.85:2.95)
  if(!mesh.visible)continue
  start.copy(from.position).add(socket);endPoint.copy(rail.position).add(terminal)
  mesh.position.lerpVectors(start,endPoint,.5)
  delta.subVectors(endPoint,start)
  mesh.scale.y=delta.length()
  mesh.quaternion.setFromUnitVectors(up,delta.normalize().multiplyScalar(inlet?1:-1))
 }
 shader.uniforms.boot.value=boot;shader.uniforms.phase.value=phase
 let u=shader.uniforms;u.energy.value=power;u.thrust.value=thrust;u.t.value=time
 for(const item of spins)item.rotation.x+=item.userData.spin*dt*(item===core?power:T.MathUtils.smoothstep(boot,3,4.5))
 for(const f of flares)f.sprite.material.opacity=(f.jet?thrust:f.sprite.parent===core?power:T.MathUtils.smoothstep(boot,3.15,4.5))*(.78+.13*sin(time*3.6))
 for(const {plume,ex,y,z,r} of jets){
 let len=r*Math.sqrt(thrust)*(7.4+.21*sin(24*time+y));plume.visible=len>.01;plume.scale.y=len;plume.position.set(ex+.12+len*.5,y,z)}
}}
}
