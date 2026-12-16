import * as T from 'three'
export const stops=[
 [100,'舰桥升降口','01   /   BRIDGE','上行至指挥甲板与观测台'],
 [201,'前环转接舱','02   /   RING A','固定轴承座 · 转接至前重力环'],
 [268,'前部挂载舱','03   /   K1 A1 · B1','上下锁座连接 A1 和 B1'],
 [364,'后部挂载舱','04   /   K1 A2 · B2','上下锁座连接 A2 和 B2'],
 [431,'后环转接舱','05   /   RING B','固定轴承座 · 转接至后重力环'],
 [524,'动力检修区','06   /   DRIVE','冷却总管通向三联动力舱']
]
// Independent interior layer in hull coordinates, x measured from nose, in metres.
export function corridor(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(74,1,.035,100)
 scene.fog=new T.FogExp2(0x0a1422,.036)
 scene.background=new T.Color(0x0a1422)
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
  ctx.fillStyle='#f1f8ff';ctx.font='bold 109px sans-serif';ctx.textAlign='center';ctx.fillText(txt,512,134,980)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  m.rotation.y=angle;m.position.set(x,y,z);scene.add(m)
 }
 for(const s of [-1,1]){
  box(dark,312,1.84*s,0,432,.12,4.6)
  box(dark,312,0,2.26*s,432,3.7,.12)
  box(edge,312,0,2.15*s,432,.055,.07)
  box(orange,312,-1.69,1.17*s,432,.012,.055)
  box(edge,312,-1.68,1.54*s,432,.09,.5)
 }
 for(let x=98;x<528;x+=4){
  box(edge,x,-1.75,0,3.96,.1,2.8)
  box(dark,x,1.7,0,3.95,.17,1.6)
  for(const s of [-1,1]){
   box(grey,x,0,2.22*s,3.94,2.56,.13)
   box(edge,x,.86,2.14*s,3.96,.55,.12)
   box(white,x,1.43,1.88*s,3.94,.15,.84,s*.76)
   box(edge,x,-1.39,1.9*s,3.95,.13,.86,-s*.82)
   box(white,x,1.72,1.04*s,3.92,.15,.92)
   box(light,x,1.62,.66*s,3.31,.07,.18)
   box(blue,x,-1.47,1.65*s,3.34,.045,.06)
   box(dark,x,-.68,2.1*s,3.97,.11,.12)
   for(const d of [-1,1])box(grey,x+d*1.8,-.68,2.03*s,.07,.11,.23)
   box(orange,x,-.68,1.94*s,3.72,.05,.05)
   box(edge,x-2,0,2.1*s,.16,2.5,.2)
   box(grey,x-2,-1.68,.95*s,.12,.035,.18)
  }
 }
 for(const [i,[x,,title]] of stops.entries()){
  for(const s of [-1,1]){
   box(dark,x,-.18,1.94*s,3.8,3,.26)
   box(i===1||i===4?0x19688a:0xb84a1c,x,.36,1.79*s,3.76,1.65,.07)
   for(const d of [-1,1]){
    box(edge,x+d*.59,-.43,1.7*s,1.14,2.5,.14)
    box(grey,x+d*.59,-.36,1.61*s,.94,2.12,.05)
    box(dark,x+d*.59,.08,1.57*s,.77,.43,.05)
    box(blue,x+d*.59,.18,1.53*s,.58,.025,.03)
    box(white,x+d*1.22,-.27,1.65*s,.09,2.84,.2)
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
  label('OLYMPUS  /  01',312+215.78*s,0,0,2.6,.49,-s*Math.PI/2)
 }
 for(const [color,list] of batch){
  const mesh=new T.InstancedMesh(cube,panel(color),list.length)
  list.forEach((m,i)=>mesh.setMatrixAt(i,m));scene.add(mesh)
 }
 return {scene,cam}
}
