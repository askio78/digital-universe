import * as T from 'three'

// No plume in the berth. The hot core remains visible through shutdown.
export function jets(craft,box){
 const bells=[]
 for(const k of [1,-1]){
  const bell=new T.Group()
  bell.name=k>0?'EX-01 / 左喷口':'EX-01 / 右喷口'
  bell.position.set(k*3.32,-.4,-7.06)
  craft.add(bell)
  for(const [r,t,z,color] of [[1.04,.067,.18,0x586578],[.91,.034,-.07,0xb08051],[.74,.067,-.18,0x364253],[.49,.043,-.132,0x1b2b3a]]){
   const rim=new T.Mesh(new T.TorusGeometry(r,t,8,40),new T.MeshStandardMaterial({color,metalness:.65,roughness:.36}))
   rim.position.z=z;bell.add(rim)
  }
  const vanes=new T.Group()
  bell.add(vanes)
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   box(vanes,i%4?0x253443:0x64717a,Math.cos(a)*.894,Math.sin(a)*.894,-.02,.175,.302,.59,a)
  }
  const hot=new T.Mesh(new T.TorusGeometry(.65,.032,8,40),new T.MeshBasicMaterial())
  hot.position.z=-.193;bell.add(hot)
  const jet=new T.Group();bell.add(jet)
  jet.name='喷流'
  for(let j=0;j<3;j++){
   const mat=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,color:[0xb8ffff,0x31c9ff,0x226fff][j]})
   const geo=new T.ConeGeometry([.39,.55,.66][j],[.48,.8,1][j],32,1,true)
   geo.translate(0,[.24,.4,.5][j],0).rotateX(-Math.PI/2)
   const mesh=new T.Mesh(geo,mat);jet.add(mesh)
  }
  bells.push({jet,hot,vanes})
 }
 return (s,heat)=>{
  bells.forEach(({jet,hot,vanes},i)=>{
   const f=s.output[i]
   hot.material.color.setRGB(.015+.16*heat,.04+.68*heat+f,.05+.94*heat)
   vanes.scale.setScalar(1+.09*f)
   jet.visible=f>.005
   jet.scale.z=(.5+f*6.5)*(1+.032*Math.sin(49*s.time+i))
   jet.children.forEach((m,j)=>m.material.opacity=[.69,.28,.12][j]*Math.sqrt(f))
  })
 }
}
