import * as T from 'three'
import {length} from './loop.js'
export function promenade(shell,box,aft){
 const plants=[]
 const dark=0x142535,steel=0x405768,trim=aft?0x46d4a3:0xff9853
 const b=(c,x,y,z,w,h,l)=>box(shell,c,x,y,100+z,w,h,l)
 // Extend both halves beyond the wrap by more than the camera's far plane.
 const step=(length/2-8)/38
 for(const side of [-1,1]){
  for(let i=0;i<48;i++){
   let start=8+i*step,end=start+step
   if(!aft)start=Math.max(side<0?60:37,start)
   if(end<=start)continue
   const w=end-start,x=side*(start+end)/2
   b(steel,x,-1.77,0,w,.14,4.2)
   b(dark,x,1.76,0,w,.12,4.2)
   for(const d of [-1,1]){
    b(dark,x,0,d*2.04,w,3.5,.1)
    b(trim,x,-1.685,d*1.23,w,.016,.04)
    b(0x91eafa,x,1.64,d*.83,w*.83,.07,.105)
    b(steel,x,0,d*1.85,.28,3.4,.32)
    b(trim,x,.12,d*1.67,.16,1.48,.045)
    if(!aft){
     b(0x627887,x,0,d*1.97,w-.38,2.58,.12)
     b(dark,x,-.64,d*1.88,w-.38,.16,.09)
    }else{
     for(const y of [-1.02,-.13,.76]){
      if(y<.7)for(let j=-4;j<=4;j++){
       for(let leaf=-2;leaf<=2;leaf++){
        const plant=new T.Object3D()
        const angle=leaf*.49+.13*Math.sin(i+j+y)
        const size=.15+.033*Math.cos(j*3+leaf+i)
        plant.position.set(x+j*.78-Math.sin(angle)*size,y+.09+Math.cos(angle)*size,100+d*(1.84+.046*leaf))
        plant.scale.set(.075,size*1.15,.052)
        plant.rotation.z=angle
        plant.updateMatrix()
        plants.push(plant.matrix)
       }
      }
      b(0x24645b,x,y,d*1.83,w-.45,.19,.32)
      b(0xa5ffd7,x,y-.12,d*1.84,w-.48,.025,.15)
     }
    }
   }
  }
 }
 if(aft){
  const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial(),plants.length)
  plants.forEach((m,i)=>{
   leaves.setMatrixAt(i,m)
   leaves.setColorAt(i,new T.Color([0x42a663,0x69c87c,0x378650,0x91cb67][i%4]))
  })
  shell.add(leaves)
 }
}

// Render the unrolled walking coordinates in the observer's local tangent frame.
// Keep the lift and its shaft straight while crossing the central landing.
export function curveDeck(shell){
 const seen=new Set()
 shell.traverse(o=>{
  const mat=o.material
  if(!mat||seen.has(mat))return
  seen.add(mat)
  const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'-ring'+shell.position.x
  mat.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   const project=T.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;',`
    vec4 worldDeck=modelMatrix*mvPosition;
    float distanceToHub=abs(cameraPosition.x-${shell.position.x.toFixed(1)});
    float bend=smoothstep(20.,42.,distanceToHub)*smoothstep(87.,94.,cameraPosition.z);
    if(bend>0. && worldDeck.z>89.){
     float dx=worldDeck.x-cameraPosition.x;
     float angle=dx/100.;
     float radius=98.3-worldDeck.y;
     worldDeck.x+=bend*(radius*sin(angle)-dx);
     worldDeck.y+=bend*radius*(1.-cos(angle));
    }
    mvPosition=viewMatrix*worldDeck;
   `)
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',project)
  }
 })
}
