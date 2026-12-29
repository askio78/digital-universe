import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ratings as R,bankNames} from './powerSpec.js'

// Installed in the existing stern casing. The deck below P3 has no crew
// access. Boxes include the cradle, except the explicitly empty fit envelopes.
export const plantLayer=24
const sides=[1,-1],Y=-9,axis=new T.Vector3(0,1,0)
export const equipment=[
 ...sides.flatMap((d,i)=>[
  ['PM-G'+(i+1),[553,Y,11*d,24,10,10]],
  ['PM-F'+(i+1),[534,Y,11*d,9,8,8]],
  ['PM-B'+(i+1),[577,Y,11*d,16,9,10]],
  ['PM-'+bankNames[i],[555,Y,22*d,40,8,6]],
  ['PM-X'+(i+1)+' 底座',[593,-14.2,11*d,12,1,11]],
  ['PM-X'+(i+1)+' 预留',[593,-9,11*d,9,8,8],true]
 ]),
 ['PM-E',[538,Y,0,15,6,5]],
 ['PM-UPS',[577,Y,0,13,6,5]],
 ['PM-01',[521.65,0,8,.5,1.5,2.6]],
 ['PM-E 舰桥',[94.551,29.62,3.42,.054,.9,1.22]]
]
export function loopLamp(grid,i){
 const s=grid.s
 if(i!==2&&!s.coolers[i])return 0xf64b35
 if(s.banks[i]>.0001)return [0x56e8ff,0x66f7b4,0xffaa41][i]
 return 0x324b59
}
export function powerDeck(){
 const root=new T.Group()
 root.name='PM · 普罗米修斯动力舱'
 const mats=new Map(),byName={},rotors=[]
 const steel=0x6a8195,night=0x162334,iron=0x354458,silver=0xb6c4ce,
  porcelain=0xd0d6d7,rust=0xdc571c,copper=0xb57545,black=0x0a121d
 const lamp=color=>new T.MeshBasicMaterial({color,toneMapped:false})
 const white=lamp(0xc2e7f0),standard=lamp(0xff883a),trip=lamp(0x354456)
 const loops=[0,1,2].map(()=>lamp(0x324b59)),sets=sides.map(()=>lamp(0x70e9ff))
 const stores=[lamp(0x60dbe7),lamp(0x50ceaa)],aux=lamp(0x39495a),bus=lamp(0x42e4ff)
 const vec=(...args)=>new T.Vector3(...args),pi=Math.PI
 function metal(color){
  if(typeof color!=='number')return color
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,metalness:.38,roughness:.46}))
  return mats.get(color)
 }
 // Bake static detail within each named part. Keep only rotating assemblies
 // and telemetry materials live. GLB snapshots retain the same hierarchy.
 let buffers
 const cube=new T.BoxGeometry(),shaft=new T.CylinderGeometry(1,1,1,24),pin=new T.CylinderGeometry(1,1,1,8)
 function batch(name,build){
  const group=new T.Group()
  group.name=name;root.add(group);byName[name]=group
  buffers=new Map()
  build()
  for(const [mat,list] of buffers){
   const mesh=new T.Mesh(mergeGeometries(list),mat)
   group.add(mesh)
   for(const g of list)g.dispose()
  }
  return group
 }
 function part(geo,c,x,y,z,l,h,w,rotation){
  const g=geo.clone(),m=metal(c)
  if(!buffers.has(m))buffers.set(m,[])
  g.deleteAttribute('uv')
  g.applyMatrix4(new T.Matrix4().compose(vec(x,y,z),rotation||new T.Quaternion(),vec(l,h,w)))
  buffers.get(m).push(g)
 }
 const roll=a=>new T.Quaternion().setFromAxisAngle(vec(1,0,0),a)
 const upright=new T.Quaternion().setFromAxisAngle(vec(0,0,1),-pi/2)
 const box=(c,x,y,z,l,h,w,a)=>part(cube,c,x,y,z,l,h,w,a?roll(a):null)
 const cyl=(c,x,y,z,r,l)=>part(shaft,c,x,y,z,r,l,r,upright)
 function link(c,a,b,r){
  const u=vec(...a),v=vec(...b).sub(u)
  u.addScaledVector(v,.5)
  part(pin,c,...u.toArray(),r,v.length(),r,new T.Quaternion().setFromUnitVectors(axis,v.normalize()))
 }
 function run(c,r,...points){
  for(let i=1;i<points.length;i++)link(c,points[i-1],points[i],r)
 }
 function radial(x,y,z,count,r,fn){
  for(let i=0;i<count;i++){
   const a=i*2*pi/count
   fn(x,y+r*Math.cos(a),z+r*Math.sin(a),a,i)
  }
 }
 batch('PM · 双层承力梁',()=>{
  for(const d of sides){
   for(const z of [2.8,7.5,14.5,21.5]){
    box(iron,564,-15.2,z*d,70,1.24,.72)
    box(steel,564,-14.58,z*d,70,.15,1)
   }
   for(let i=0;i<14;i++){
    const x=531.5+5*i
    box(night,x,-15.85,d*11.8,4.88,.38,23.57)
    for(const a of [-1,1])link(steel,[x-2.26,-14.89,16.6*d],[x+2.26,-14.89,(16.6+4*a)*d],.16)
    box(iron,x,-15.35,d*11.9,.56,.66,24)
    box(i%4===0?rust:steel,x,-15.4,d*24.12,4.87,1.14,.58)
    box(i%3===0?white:black,x,-15.25,d*24.43,2.7,.16,.08)
   }
   for(const x of [534,544,560,577]){
    box(iron,x,-13.82,11*d,4.36,1.28,10.8)
    for(const s of [-1,1]){
     box(rust,x,-12.85,11*d+s*3.35,3,1.22,1.87)
     box(steel,x,-12,11*d+s*3.35,2.82,.5,1.62)
    }
   }
  }
  for(const x of [534,542,573,581])box(iron,x,-13,0,2.23,3.06,4.1)
 })
 batch('PM · 纵向汇流与分配',()=>{
  for(const d of sides){
   for(const z of [3.28,4.35]){
    cyl(iron,558,Y,d*z,.42,58)
    cyl(z>4?bus:copper,558,Y+.30,d*z,.16,58)
    for(let i=0;i<10;i++)cyl(steel,530+6*i,Y,d*z,.56,.61)
   }
   // Sealed trunk sockets at the keel end, below the occupied decks.
   run(iron,.5,[530,Y,d*3.81],[527,Y,d*3.81],[524,-4,d*2.7],[524,-4,d*.72],[520,-4,d*.72])
   run(bus,.13,[530,Y+.4,d*3.81],[527,Y+.4,d*3.81],[524,-3.6,d*2.7],[524,-3.6,d*.72],[520,-3.6,d*.72])
   for(const x of [538,544,560,572,582,586]){
    box(night,x,Y,d*3.8,1.52,1.42,2.7)
    box(bus,x,Y+.75,d*3.8,.38,.07,2.08)
    link(copper,[x,Y,d*4.9],[x,Y,d*8],.4)
   }
   for(const x of [537,575])link(iron,[x,Y,d*2],[x,Y,d*4.5],.65)
   cyl(steel,540,Y,11*d,.99,4.2)
   cyl(copper,567,Y,11*d,1.6,5.6)
   cyl(iron,567.7,Y,11*d,1.98,.72)
   cyl(sets[d===1?0:1],566.61,Y,11*d,1.76,.32)
  }
  // Bulkhead sockets mate with the ship distribution trunks. LED strips
  // remain visible in the equipment cutaway with the outer skin hidden.
  box(iron,521.34,-4,0,2.6,2.34,4.4)
  for(const d of sides){
   box(steel,520.31,-4,1.05*d,.62,2.12,1.96)
   box(bus,521.25,-2.78,1.05*d,1.67,.12,.26)
  }
  for(const x of [549,557,565]){
   box(iron,x,Y,0,6,3.54,4.46)
   for(let i=0;i<4;i++)box(steel,x-2.1+i*1.38,Y+1.85,0,1.26,.21,3.7)
   for(const d of sides)box(bus,x,Y+1.98,d*1.22,4.36,.08,.17)
  }
  cyl(copper,559,Y,0,1.24,27)
 })
 for(const [i,d] of sides.entries()){
  const z=11*d,g=sets[i],bank=loops[i]
  batch('PM-G'+(i+1),()=>{
   cyl(iron,553,Y,z,3.82,23.5)
   for(const x of [542,545,550,556,561,564]){
    cyl(black,x,Y,z,4.55,1.54)
    cyl(x===542||x===564?rust:steel,x,Y,z,4.78,.96)
    for(const dir of sides)cyl(g,x+.64*dir,Y,z,4.64,.19)
    radial(x,Y,z,12,4.74,(x,y,z,a)=>box(iron,x,y,z,1.1,.34,.55,a))
   }
   for(const x of [543.5,547.5,558.5,562.5]){
    radial(x,Y,z,12,4.23,(x,y,z,a,j)=>{
     const w=x===543.5||x===562.5?1.24:3.23
     box(j%3===0?steel:porcelain,x,y,z,w,.59,2.09,a)
     if(j%3===0)box(rust,x,y+.306*Math.cos(a),z+.306*Math.sin(a),w,.045,.74,a)
     else if(j%2===0)for(const n of [-1,0,1])box(iron,x+.23*n,y+.31*Math.cos(a),z+.31*Math.sin(a),.13,.038,1.25,a)
    })
   }
   for(const x of [551.27,554.73])cyl(copper,x,Y,z,4.12,.76)
   for(const dx of [-1,1]){
    cyl(silver,553+dx*11.6,Y,z,3,.58)
    cyl(iron,553+dx*11.8,Y,z,2.25,.38)
   }
  })
  const rotor=batch('PM-G'+(i+1)+' 转子',()=>{
   cyl(black,0,0,0,3.96,2.7)
   radial(0,0,0,24,4.12,(x,y,z,a,j)=>box(j%4===0?g:copper,x,y,z,2.63,.39,.76,a))
  })
  rotor.position.set(553,Y,z);rotors.push(rotor)
  batch('PM-F'+(i+1),()=>{
   cyl(steel,534,Y,z,3.62,7.22)
   for(const a of sides){
    cyl(iron,534+3.95*a,Y,z,2.98,.92)
    cyl(rust,534+3.05*a,Y,z,3.8,.82)
    cyl(black,534+1.97*a,Y,z,3.71,.27)
   }
   radial(534,Y,z,8,3.74,(x,y,z,a,j)=>box(j%2===0?porcelain:iron,x,y,z,5.18,.31,.92,a))
  })
  batch('PM-B'+(i+1),()=>{
   box(night,577,Y,z,15.7,7.8,9.8)
   for(let j=0;j<6;j++){
    const x=570.61+j*2.56
    for(const k of sides){
     box(porcelain,x,Y+4.12,z+2.53*k,2.36,.57,4.51)
     box(iron,x,Y+4.42,z+2.53*k,1.42,.09,3.82)
     box(stores[0],x,Y+4.465,z+2.53*k,.5,.04,3.23)
     for(let n=0;n<4;n++)box(steel,x,Y-2.75+1.86*n,z+4.9*k,2.35,1.57,.2)
    }
   }
   box(rust,577,Y+4.17,z,15.85,.48,.34)
  })
  // Service rails and capped ports. Leave the entire inner 9 × 8 × 8 m free.
  batch('PM-X'+(i+1),()=>{
   box(night,593,-14.35,z,12,.63,11)
   for(const a of sides){
    box(rust,593,-13.87,z+a*4.84,12,.36,.62)
    box(steel,593+a*5.45,-13.87,z,.86,.36,8.87)
    box(iron,593+a*5.46,-11.52,z,1.02,4.62,2.8)
    for(const k of sides){
     box(steel,593+a*5.45,-11.71,z+k*4.85,.96,4.28,.71)
     box(standard,593+a*5.45,-9.49,z+k*4.85,1.04,.22,.8)
     cyl(copper,593+a*5.37,-10.6,z+k*.66,.54,1.22)
     cyl(black,593+a*5.37,-10.6,z+k*.66,.46,1.32)
    }
   }
   for(let n=0;n<8;n++)box(steel,588.8+1.2*n,-14,z,.67,.1,7.6)
   box(trip,587.6,-9.18,z,.74,.09,2.12)
  })
  batch('PM-'+bankNames[i],()=>{
   const u=22*d
   box(night,555,Y,u,39.86,6.58,5.59)
   for(let j=0;j<10;j++){
    const x=537+j*4
    box(j===0||j===9?rust:steel,x,Y,u,3.85,7.36,5.87)
    box(iron,x,-5.32,u,3.2,.2,4.62)
    for(let k=0;k<5;k++)box(silver,x-1.26+k*.63,-5.18,u,.28,.31,3.8)
    box(black,x,Y,24.90*d,3.24,6.06,.09)
    for(let k=0;k<5;k++)box(k===0?bank:copper,x,-6.8-k*1.08,24.965*d,2.8,.43,.05)
   }
   cyl(bank,555,-5.23,19.45*d,.21,39.6)
  })
  batch('PM-'+bankNames[i]+' · 换热总管',()=>{
   // Two branches per plate, terminating exactly at the existing exterior
   // header axes. Only the sealed connections cross the casing.
   for(const [x,y] of [[540,-2],[571,-8]]){
    const k=x===540?545:561
    run(copper,.7,[k,-9,14.6*d],[k,-9,17.6*d],[x,-9,19.3*d])
    run(iron,1.04,[x,-9,24*d],[x,-9,27*d],[x,y,31*d],[x,y,41*d])
    // Only the real socket circumference is visible in the cutaway.
    // The header itself belongs to the original port/starboard radiator.
    for(const [z,m,r] of [[38.72,copper,1.57],[39.12,steel,1.98],[39.51,night,1.71]])
     link(m,[x,y,(z-.21)*d],[x,y,(z+.21)*d],r)
    for(const z of [32,34,38])link(z===34?bank:steel,[x,y,(z-.29)*d],[x,y,(z+.29)*d],1.22)
   }
   // Emergency loop on dedicated low rails tied into both ventral arrays.
   run(copper,.53,[534,-10,d],[534,-13.7,3*d],[530,-14,6*d],[530,-14,22*d],[534,-11.8,29*d],[534,-14.1,37*d])
   box(iron,534,-13.91,36.65*d,4.8,2.02,3.26)
   box(steel,534,-12.83,36.65*d,4.3,.2,2.84)
   box(loops[2],534,-12.7,36.65*d,2.91,.08,.52)
   link(loops[2],[534,-11.8,29*d],[534,-13,33*d],.6)
  })
 }
 batch('PM-E',()=>{
  cyl(iron,538,Y,0,2.25,14.76)
  for(let j=0;j<6;j++){
   const x=532.15+j*2.34
   cyl(j===0||j===5?rust:steel,x,Y,0,2.47,1.42)
   cyl(aux,x+.91,Y,0,2.4,.33)
  }
  box(black,538,Y+2.4,0,9.6,.84,2.58)
  box(aux,538,Y+2.85,0,8.32,.12,1.2)
 })
 batch('PM-UPS',()=>{
  box(iron,577,Y,0,12.92,5.26,4.85)
  for(let j=0;j<5;j++){
   const x=572+j*2.5
   box(rust,x,Y+2.57,0,2.35,.64,4.85)
   box(night,x,Y+2.91,0,1.5,.09,4)
   box(stores[1],x,Y+2.96,0,.42,.06,3.5)
  }
 })
 root.traverse(o=>o.layers.set(plantLayer))
 function sync(grid,dt=0){
  const s=grid.s
  sets.forEach((m,i)=>{
   m.color.setHex(s.online[i]?0x67eaff:0x344152)
   if(s.online[i])rotors[i].rotation.x=(rotors[i].rotation.x+dt*(.24+s.generated/grid.main()*.06))%(2*pi)
  })
  loops.forEach((m,i)=>m.color.setHex(loopLamp(grid,i)))
  aux.color.setHex(s.aux>0||s.starting?0xffad48:0x364460)
  bus.color.setHex(grid.main()?0x53d9f8:s.feeds.life?.block?0xaf392e:0xffa653)
  stores[0].color.setHex(s.low?0xff754b:s.battery<R.batteryMJ*.55?0xffb650:0x5dd9e8)
  stores[1].color.setHex(s.ups<=R.upsMJ*.2?0xff7358:0x5af5bf)
  trip.color.setHex(s.spare?0xffba56:0x354456)
 }
 return {root,sync,rotors,sets,loops,byName}
}
