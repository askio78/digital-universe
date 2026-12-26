import * as T from 'three'
// The two public arcs share the ring's existing tangent coordinates.
// All fit-out stays outside ±1.8. No third rotary union.
export function publicDeck(shell,box,sign){
 const g=new T.Group();g.position.z=100;g.name='盖亚 / 公共段';shell.add(g)
 const b=(...v)=>box(g,...v)
 const ink=0x142838,steel=0x456074,white=0xdfece6,teal=0x247f81,amber=0xf9913e,mint=0x7df6df
 for(const d of [-1,1]){
  const mid=d*31
  for(let i=0;i<13;i++){
   const x=d*(24.5+i)
   b(i%2?steel:0x394e63,x,-1.77,0,.998,.14,11)
   b(ink,x,1.77,0,.999,.14,11)
   for(const k of [-1,1]){
    b(mint,x,-1.686,k*.7,.75,.016,.042)
    b(amber,x,-1.682,k*1.78,.98,.02,.054)
    b(white,x,1.64,k*2.6,.81,.056,.14)
   }
  }
  for(const k of [-1,1]){
   b(ink,d*30.5,0,k*5.51,13,3.55,.16)
   b(teal,d*30.5,.53,k*5.38,13,.34,.07)
   for(const u of [24,37])b(steel,d*u,0,k*3.65,.12,3.44,3.7)
  }
  sign(g,d>0?'R01   /   餐厅   01 – 08':'R01   /   卫浴  ·  洗衣',mid,.95,-5.36,4.54,0)
  for(const c of [27.62,34.72]){
   if(d===1){
    b(white,c,-.92,-3.61,2.42,.12,1.05)
    b(ink,c,-1.35,-3.61,.42,.77,.71)
    for(const l of [-1,1])for(const k of [-1,1]){
     const x=c+k*.567,z=-3.61+l*.99
     b(ink,x,-1.49,z,.29,.41,.25);b(teal,x,-1.25,z,.58,.12,.5)
     b(teal,x,-.968,z+l*.22,.57,.52,.075)
     b(amber,x,-.846,-3.61+l*.26,.49,.026,.37)
     b(white,x+.19,-.744,-3.61+l*.26,.102,.19,.102)
    }
    b(steel,c,-1.2,3.52,3.72,.98,1.24)
    b(white,c,-.69,3.52,3.83,.07,1.3)
    for(const i of [-1,0,1]){
     b(teal,c+i*1.15,.29,4.93,1.12,1.23,.76)
     b(amber,c+i*1.15,.21,4.53,.71,.023,.04)
    }
   }else for(const k of [-1,1]){
    const x=-c+k*.87
    b(teal,x,-1.63,-3.82,1.63,.1,2.45)
    b(steel,x+.84,-.13,-3.82,.073,3,2.55)
    b(white,x,1.16,-4.41,.51,.12,.56)
    b(ink,x,-.23,3.51,1.65,2.92,1.61)
    for(const y of [-.93,.48]){
     b(white,x,y,2.68,1.51,1.35,.071)
     b(teal,x,y,2.622,.91,.91,.08)
     b(mint,x,y+.54,2.59,.62,.07,.034)
    }
   }
  }
 }
 for(const k of [-1,1]){
  b(steel,31.5+.776*k,-1.45,2.55,.045,.45,1.5)
  b(mint,31.5+.716*k,-1.65,2.55,.044,.025,1.45)
 }
 b(ink,31.5,-.84,3.36,1.6,1.66,.12)
 b(amber,31.5,-.86,3.27,.8,.086,.075)
 sign(g,'B01   /   驻车锁止',31.5,.42,3.38,1.59)
 sign(g,'洗衣   /   04',-31.5,.42,4.49,2.68)
}
