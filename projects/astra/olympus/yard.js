import * as T from 'three'

export function yard(base,box,sign,add,shellRoot){
 const dark=0x172532,steel=0x526475,white=0xcbd1cc,amber=0xf27532,ice=0x89ebff
 let owner=shellRoot
 const b=(...args)=>box(owner,...args)
 // Hollow chamfered sections. Keep the launch bore and the longitudinal keel clear.
 function shell(color,...sections){
  const vertices=[]
  let last
  for(const [z,x,h,c] of sections){
   const loop=[[x-c,h],[-x+c,h],[-x,h-c],[-x,c-h],[c-x,-h],[x-c,-h],[x,c-h],[x,h-c]].map(([u,v])=>[u,v,z])
   if(last)for(let i=0;i<8;i++){
    const j=(i+1)%8
    // Keep both shoulders of the upper shell around the sealed skylight.
    if(i===0&&Math.min(z,last[0][2])>=34){
     for(const a of [0,1]){
      const left=[a?-7:7,...last[a].slice(1)],right=[a?-7:7,...loop[a].slice(1)]
      vertices.push(...last[a],...left,...loop[a],...loop[a],...left,...right)
     }
     continue
    }
    vertices.push(...last[i],...last[j],...loop[i],...loop[i],...last[j],...loop[j])
   }
   last=loop
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.computeVertexNormals();add(shellRoot,color,geo,0,0,0)
 }
 shell(steel,[8,9,6.6,2],[20,17,8,3],[29,23,9.4,3],[38,23,9.4,3],[51,23,9.4,3],[57,13,8,2])
 shell(white,[15,14,7.6,2.4],[27,22,9.3,3],[30,23.4,9.7,3])
 for(const [a,z] of [[30.6,37.5],[40,50.6]]){
  shell(white,[a,23,9.4,3],[a+.5,23.6,10,3],[z-.5,23.6,10,3],[z,23,9.4,3])
 }
 shell(dark,[51,23,9.4,3],[52,22,9.3,3],[57.5,13,8,2],[59,13,8,2],[59,9,5.8,1],[57,9,5.8,1])
 shell(white,[56,15.6,8.6,2.3],[58.8,14,8.6,2.3],[60,12.8,7.9,2],[60,10.4,6.2,1.35])
 shell(steel,[60,10.4,6.2,1.35],[59,9,5.8,1])
 shell(ice,[59.4,9.61,6.01,1.15],[59.5,9.75,6.05,1.18])
 for(const k of [-1,1]){
  b(dark,14*k,10,37,5,.24,24)
  b(steel,14*k,10.25,37,4.4,.42,22)
  b(amber,14*k,10.49,46,4.4,.08,2)
  for(let z=29;z<41;z+=1.2)b(dark,k*14,10.49,z,3.4,.14,.72)
  b(dark,23.55*k,0,40,.4,4.1,20)
  b(ice,23.8*k,1.45,40,.1,.16,18)
  b(amber,23.82*k,-.55,47,.12,1.65,3)
  b(amber,11.6*k,0,60.02,2.2,5,.09)
  b(ice,11.6*k,4,60.08,.28,1.25,.1)
  for(let i=0;i<3;i++)b(ice,k*(16+i*1.8),0,56.1-i*1.1,.25,5,.27)
 }
 sign(shellRoot,'D01',8,7.02,60.08,1.55,0)
 owner=base
 // Protected walkway. The common deck ends at the TK-01 interface.
 b(steel,5,-5.78,28.1,10,.34,27.8)
 b(dark,6.57,-2.05,28.1,6.84,.21,27.8)
 for(const z of [14.24,42])b(steel,6.6,-3.85,z,6.8,3.6,.22)
 for(const [a,z] of [[14.25,31],[34,36],[40,42]])b(dark,9.98,-3.85,(a+z)/2,.2,3.6,z-a)
 const pane=new T.Mesh(new T.BoxGeometry(.055,3.5,27.7),new T.MeshStandardMaterial({color:0x88cfee,transparent:true,opacity:.065,depthWrite:false}))
 pane.position.set(3.2,-3.85,28.1);base.add(pane)
 for(const y of [-5.46,-2.28]){
  b(dark,3.2,y,28.1,.22,.29,27.8)
  b(ice,3.34,y,28.1,.05,.04,27.8)
 }
 for(let i=0;i<=7;i++){
  const z=14.22+i*3.95
  b(steel,3.2,-3.84,z,.13,3.45,.11)
  b(amber,3.28,-3.08,z,.05,.42,.13)
  if(i===7)break
  b(dark,6.57,-5.607,z,6.6,.014,.044)
  b(steel,6.6,-2.19,z,6.6,.15,.2)
  if(i!==6)b(steel,9.8,-3.9,z,.24,3.4,.32)
  if(i!==6)b(white,9.81,-3.7,z,.26,1.49,.34)
  for(const x of [4.36,8.6]){
   b(ice,x,-2.2,z+2,.19,.1,3.27)
   b(amber,x,-5.589,z+2,.062,.022,3.9)
  }
 }
 sign(base,'TK-01    /    低温接收',6.6,-3.82,14.38,4,0)
 sign(base,'EX-01    /    艇腹卸货',6.6,-3.82,41.85,4)
 sign(base,'货运升降机   /   LC-01',9.84,1.38,32.5,2.85,-Math.PI/2)
 sign(base,'返回观景廊   /   LC-01',9.84,-2.61,32.5,2.85,-Math.PI/2)
 // Elevator, two landing shutters and a travelling cabin.
 const car=new T.Group(),doors=[]
 base.add(car);car.name='LC-01 / 货运升降机'
 b(dark,13,-1.94,32.5,.23,8,3.1)
 for(const y of [-1.7,-5.61]){
  b(steel,10.03,y-.13,32.5,.34,.26,3)
  b(dark,10,y+3.17,32.5,.18,.94,3)
  for(const k of [-1,1]){
   const leaf=new T.Group();base.add(leaf);doors.push({leaf,k,y})
   box(leaf,steel,0,0,0,.1,2.7,1.5)
   box(leaf,amber,0,0,-k*.68,.12,2.7,.08)
  }
 }
 for(const k of [-1,1]){
  b(steel,11.55,-1.94,32.5+k*1.5,3.1,8,.18)
  box(car,dark,11.55,-.2+1.62*k,32.5,2.74,.24,2.87)
  box(car,white,11.55,-.1,32.5+k*1.37,2.75,3.14,.09)
  box(car,ice,12.68,-.09,32.5+k*1.2,.13,2.75,.05)
 }
 box(car,steel,12.81,-.1,32.5,.13,3.14,2.8)
 sign(car,'LC-01   /   乘梯 R',12.72,-.14,32.5,2.16,-Math.PI/2)
 // Starboard wall of the gallery opens into a double-height service hall.
 b(steel,16,-5.78,40,12,.34,20)
 b(steel,17.6,4,40,9,.32,20)
 b(dark,22,-.8,40,.25,9.6,20)
 for(const z of [30,50])b(steel,17.6,-.8,z,9,9.6,.24)
 for(const [a,z] of [[30,36],[40,50]])b(dark,13.1,-.8,(a+z)/2,.2,9.6,z-a)
 b(steel,13.1,1,38,.22,6,4)
 b(steel,11.53,-2,38,3.1,.18,4)
 for(const z of [36,40])b(steel,11.53,-3.8,z,3.1,3.6,.18)
 sign(base,'H02   /   重装设备间',9.84,-2.65,38,3.35,-Math.PI/2)
 for(const k of [-1,1]){
  b(ice,11.5,-2.17,38+k*1.44,3,.08,.1)
  b(amber,11.58,-5.59,38+k*1.44,5,.02,.07)
  b(amber,18+k*3,-5.58,45,.12,.04,7)
  b(amber,18,-5.58,45+k*3.5,6,.04,.12)
  b(steel,17.5+k*3.77,2.7,40,.44,.67,20)
  b(ice,17.5+k*3.77,2.34,40,.14,.07,19)
 }
 sign(base,'H02    /    重装预留    06 × 07',18,-3,49.84,5.8)
 sign(base,'H01    /    卷扬机组',18,.48,30.16,4.7,0)
 b(amber,17.5,2,35,8,.7,.86)
 for(let i=0;i<9;i++)b(dark,17.5,-5.607,31+i*2,8.8,.014,.036)
 for(const x of [15,21])for(const z of [41.5,48.5]){
  b(dark,x,-5.564,z,.6,.06,.6)
  b(ice,x,-5.524,z,.23,.028,.23)
 }
 sign(base,'H01     /     01',18,1.94,35.45,2.6,0)
 b(dark,18,1.36,35,2,.76,1.12)
 for(const k of [-1,1]){
  b(dark,18+k*2.1,-5.45,34,1.38,.34,5)
  b(steel,18+k*2.1,-4.19,34,1.06,2.84,4.6)
  b(dark,18+k*2.1,-4.28,36.31,.76,1.58,.06)
  for(let i=0;i<5;i++)b(steel,18+k*2.1,-4.9+i*.18,36.36,.6,.08,.08)
  b(ice,18+k*2.1,-3.76,36.36,.46,.085,.085)
  for(const [r,c,d] of [[1.08,dark,1.48],[.91,steel,1.57],[.69,amber,1.62],[.5,dark,1.68],[.31,steel,1.74]])
   add(base,c,new T.CylinderGeometry(r,r,d,32),18+k*2.16,-2.66,34,Math.PI/2)
  for(const z of [31,38,44,49]){
   b(steel,17.6+4.22*k,-.8,z,.32,9.44,.5)
   b(amber,17.6+4.22*k,-3.6,z,.36,.52,.56)
  }
  b(white,18+k*2.1,-2.86,34,1.14,.5,4.6)
 }
 for(const [x,r,d,c] of [[18,1.72,3.3,dark],[18,.65,5.8,amber],[16.38,2.05,.3,white],[19.62,2.05,.3,white]])
  add(base,c,new T.CylinderGeometry(r,r,d,40),x,-2.66,34,Math.PI/2)
 for(let i=0;i<15;i++)add(base,steel,new T.CylinderGeometry(1.79,1.79,.145,40),16.6+.2*i,-2.66,34,Math.PI/2)
 return {sync(s){
  car.position.y=-s.depth
  for(const {leaf,k,y} of doors){
   const gap=Math.abs(y+1.7+s.depth)<.001?s.gate:0
   leaf.position.set(10.07,y+1.35,32.5+k*(.75+gap*1.45))
  }
 }}
}
