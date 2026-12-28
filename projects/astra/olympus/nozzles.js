import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const tau=2*Math.PI
// Each drive shares a mesh set and has its own mounting transform at x=620.
export function buildDrives(ship,jets){
 const graphite=0x263445,steel=0x798996,ivory=0xb5c0c2,black=0x101822,orange=0xd86b32,bronze=0xae7951
 const pool=new Map()
 function put(geo,c,x=0,y=0,z=0){
  if(!pool.has(c))pool.set(c,[])
  const g=geo.index?geo.toNonIndexed():geo
  g.deleteAttribute('uv');g.translate(x,y,z);pool.get(c).push(g)
 }
 function lathe(c,profile,n=64,start=0,sweep=tau){
  const g=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),n,start,sweep)
  put(g.rotateZ(-Math.PI/2),c)
 }
 function band(c,x,r,w,t){
  lathe(c,[[x,r-t],[x,r-.25],[x+.25,r],[x+w-.25,r],[x+w,r-.25],[x+w,r-t]])
 }
 function brace(c,a,x,r,end,R,size){
  const p=new T.Vector3(x,r*Math.cos(a),r*Math.sin(a))
  const v=new T.Vector3(end,R*Math.cos(a),R*Math.sin(a)).sub(p)
  const g=new T.CylinderGeometry(size,size,v.length(),10)
  p.addScaledVector(v,.5)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  put(g,c,...p)
 }
 // Sealed thrust block, stepped compression neck, recessed bell and throat.
 lathe(graphite,[[-17,0],[-17,18],[0,21],[9,21],[19,17],[23,16],[30,13],[39,12],[40,0]])
 band(orange,-5,21.4,3,2)
 band(steel,1,21.8,3.5,2)
 band(black,8,21.2,2,2)
 band(steel,18,18.8,2,2)
 for(const x of [24,29,34]){
  band(graphite,x,16.4,3.4,5)
  band(bronze,x+.5,16.65,1.8,1)
 }
 lathe(black,[[34,13],[43,14],[59.8,18.5],[59.8,16.3],[52,14.7],[40,8],[39,0]])
 lathe(steel,[[59.7,18.7],[60,18.3],[60,16.5],[59.6,16.2],[58,15.96]])
 lathe(graphite,[[58,15.95],[54,14.92],[53.8,14.3],[51,13.8],[42,8.2],[41,7.5],[41,0]])
 band(graphite,37,16.7,4,4)
 band(orange,38.6,16.9,1.15,1)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  lathe(i%3?steel:ivory,[[4,20],[4.4,21.5],[10,21.5],[17.8,18.5],[17.8,17]],6,a+.018,tau/12-.036)
  brace(graphite,a,6,21.2,34,15.7,1.03)
  brace(steel,a,7,21.65,32,16.4,.46)
  if(i%2===0){
   brace(bronze,a+.17,13,20,23,18,.65)
   brace(bronze,a+.17,23,18,38,16.3,.65)
  }
  lathe(i%3===0?steel:0x445365,[[41,13.1],[41,16.1],[49,17.5],[58.9,19.4],[59.6,18.75],[59.6,17]],6,a+.009,tau/12-.018)
  lathe(i%3===0?orange:steel,[[55,18.72],[56.4,19.04]],5,a+.04,tau/12-.08)
 }
 const prototype=new T.Group()
 for(const [color,list] of pool){
  const mat=new T.MeshStandardMaterial({color,metalness:.44,roughness:.46,side:T.DoubleSide})
  prototype.add(new T.Mesh(mergeGeometries(list),mat))
 }
 const core=new T.MeshStandardMaterial({color:0x234056,emissive:0x51dfff,emissiveIntensity:.18})
 const coil=new T.MeshStandardMaterial({color:0x335464,emissive:0x6ae4ff,emissiveIntensity:.25})
 const disc=new T.Mesh(new T.CircleGeometry(7.45,56).rotateY(Math.PI/2),core)
 disc.position.x=41.2;prototype.add(disc)
 for(const [x,r,w] of [[41.5,7.7,.35],[48.8,12.2,.36],[53.8,14.5,.24],[58.7,16,.14],[42,16.38,.2]]){
  const m=new T.Mesh(new T.TorusGeometry(r,w,8,64).rotateY(Math.PI/2),coil)
  m.position.x=x;prototype.add(m)
 }
 for(const [i,{y,z}] of jets.entries()){
  const mount=ship.getObjectByName('推进器 '+(i+1))
  mount.clear();mount.position.set(620,y,z)
  const unit=prototype.clone();unit.name='P3 / 0'+(i+1);mount.add(unit)
 }
 return {core,coil}
}

// The transient exhaust is kept out of exported GLBs.
export function exhaust(scene,jets,materials){
 const group=new T.Group();scene.add(group)
 const uniforms={time:{value:0},power:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`varying vec2 st;varying float facing;
   void main(){
    st=uv;
    vec4 pos=modelViewMatrix*vec4(position,1.);
    facing=dot(normalize(normalMatrix*normal),normalize(-pos.xyz));
    gl_Position=projectionMatrix*pos;
   }`,
  fragmentShader:`varying vec2 st;varying float facing;uniform float time,power;
   void main(){
    float t=st.y;
    float strands=.92+.08*sin(st.x*75.398+sin(t*19.-time*5.));
    float pulse=.93+.07*sin(t*35.-time*17.);
    float edge=pow(abs(facing),1.45);
    vec3 c=mix(vec3(.68,.97,1.),vec3(.045,.34,1.),smoothstep(.04,.47,t));
    float falloff=pow(max(0.,1.-t),2.15)*smoothstep(.0,.095,t);
    gl_FragColor=vec4(c,power*strands*pulse*falloff*edge*.86);
   }`})
 const halo=document.createElement('canvas');halo.width=halo.height=128
 const ctx=halo.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#efffff');g.addColorStop(.23,'#68deff9a');g.addColorStop(1,'#137bff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const glow=new T.SpriteMaterial({map:new T.CanvasTexture(halo),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 for(const [index,{y,z}] of jets.entries()){
  for(const r of [13,9,5]){
   const jet=new T.Mesh(new T.CylinderGeometry(1,r,1,48,1,true).rotateZ(-Math.PI/2).translate(.5,0,0),mat)
   jet.position.set(665,y,z);jet.userData.drive=index;jet.userData.factor=r===13?1:r===9?.84:.68;group.add(jet)
  }
  const sprite=new T.Sprite(glow);sprite.position.set(679,y,z);sprite.scale.setScalar(50);group.add(sprite)
 }
 return (dt,s,visible,mix)=>{
  const p=s.output/100,h=s.heat
  const flash=s.phase==='点火'?Math.sin(Math.PI*s.time):0
  group.visible=visible&&h>0
  materials.core.emissiveIntensity=.18+h*1.4+p*5
  materials.coil.emissiveIntensity=.25+h*1.2+p*3
  glow.opacity=h*.17+p*.83+flash*.32
  uniforms.time.value+=dt;uniforms.power.value=Math.sqrt(p)+flash*.18
  for(const m of group.children)if(m.isMesh)m.scale.x=(42+111*p*(mix?.[m.userData.drive]??1))*m.userData.factor
 }
}
