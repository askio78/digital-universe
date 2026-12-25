import {C,P,U,group,disc,tube,box,ann,hoop,shaft,flange,pack,title,line,pane} from './flowKit.js'
import {flange as D} from './flowSpec.js'
const offset=D.pitch/2
const pos=(x,a,r)=>[x,r*Math.cos(a),r*Math.sin(a)]
export function barrel(p,cut){
 const a=cut?1.88:0, span=cut?U-1.94:U
 ann(p,C.ink,0,5.82,6.14,10.8,a,span)
 for(const s of [-1,1]){
  for(const [x,w,r,c] of [[5.4,.3,6.25,C.steel],[5.14,.18,6.2,C.ink],[4.94,.12,6.2,C.orange],
    [3,.21,6.25,C.steel],[1.8,.21,6.24,C.edge],[1.5,.16,6.29,C.ink],[1.3,.08,6.24,C.white]]){
    ann(p,c,x*s,5.68,r,w,a,span)
  }
  for(let j=0;j<32;j++){
   const u=j*U/32
   if(cut&&j<10)continue
   const b=group(p);b.rotation.x=u+U/64
   box(b,C.navy,s*3.46,6.134,0,2.58,.14,1.16)
   box(b,j%8===0?C.orange:j%4===0?C.white:C.steel,s*3.98,6.19,0,1.66,.125,1.07)
   box(b,C.ink,s*3.9,6.258,-.35,1.16,.026,.068)
   box(b,j%4===1?C.clean:C.edge,s*2.4,6.21,0,.76,.11,.88,j%4===1)
   box(b,C.steel,s*5.56,5.69,0,.15,.8,1)
   disc(b,C.ink,s*5.655,5.68,0,.135,.04,false,8)
   disc(b,C.edge,s*5.695,5.68,0,.078,.08,false,6)
   if(j%2===0)box(b,C.ink,s*3.7,5.13,0,3.36,1.27,.3)
  }
 }
 // A walkable opening through the fixed shaft, represented by its 4.6 × 3.7 m envelope.
 box(p,C.ink,0,-1.98,0,13.1,.23,4.9)
 for(let i=-6;i<=6;i++)box(p,C.steel,i,-1.858,0,.95,.014,4.22)
 for(const z of [-2.3,2.3]){
  box(p,C.mint,0,-1.82,z*.76,12.98,.035,.055,true)
  box(p,C.edge,0,-.65,z,13.05,.07,.08)
  for(let i=-3;i<=3;i++)box(p,C.edge,i*2,-1.24,z,.055,1.24,.055)
  if(cut&&z>0)continue
  box(p,C.navy,0,0,z,12.6,3.72,.12)
  box(p,C.ink,0,1.6,z*.96,12.54,.35,.21)
  for(let i=-3;i<=3;i++){
   box(p,C.steel,i*1.82,0,z, .17,3.7,.34)
   box(p,C.mint,i*1.82,1.38,z*.93,1.25,.065,.08,true)
  }
 }
 if(!cut)box(p,C.navy,0,2,0,12.64,.2,4.78)
 for(let i=-4;i<=4;i++){
  if(!cut||i<0){
   const a=i*U/10+3
   for(const s of [-1,1])tube(p,C.steel,pos(-5.27,a+.029*s,5.03),pos(5.27,a+.029*s,5.03),.106)
  }
 }
 for(const [s,c] of [[1,C.drain],[-1,C.clean]]){
  const x=s*offset,y=s>0?-3.22:3.8,z=s*1.8
  line(p,[[x,-s*7,0],[x,y,0],[x,y,z],[-6.8,y,z]],c,.153)
  for(const i of [-5.72,-4,-2])flange(p,[i,y,z],[1,0,0],.185,c)
 }
 for(const s of [-1,1]){
  const end=group(p,s*5.1)
  for(let j=0;j<8;j++){
   if(cut&&j<3)continue
   const g=group(end);g.rotation.x=j*P/4
   box(g,C.steel,0,4.26,0,.31,2.31,.32)
   box(g,C.edge,0,3.51,0,.36,.21,1.14)
  }
  ann(end,C.steel,0,3.31,3.58,.44,a,span)
  hoop(end,C.mint,.236*s,3.45,.052,true,a,span)
 }
 title(p,'R02    /    AXIAL  •  431', [6.565,-2.04,0],3.94,.31,'#0b2230','#9dfff1',[0,P/2,0])
 pack(p)
}
export function cassette(node,color,sign,cut){
 const fixed=group(node), rotor=group(node)
 const a=cut?1.77:0, span=cut?U-1.80:U
 const shell=group(fixed)
 ann(shell,C.ink,0,D.inner,6.93,.44,a,span)
 for(const s of [-1,1]){
  ann(shell,C.edge,s*.185,6.58,7.10,.074,a,span)
  hoop(shell,C.dark,s*.113,7.12,.061,false,a,span)
  hoop(shell,color,s*.046,7.105,.048,true)
  hoop(shell,C.white,s*.157,6.825,.044,false,a,span)
 }
 ann(shell,color,0,6.944,7.082,.18,0,U,true)
 for(let i=0;i<28;i++){
  let t=i*U/28
  if(cut&&i<8)continue
  const b=group(shell);b.rotation.x=t
  box(b,C.steel,0,6.38,0,.43,.45,.21)
  box(b,C.dark,0,6.24,0,.4,.12,.48)
 }
 // Fixed contact stays in the axis, upper and lower inlets never exchange positions.
 const s=-sign
 shaft(fixed,C.steel,[0,s*6.35,0],[0,1,0],.74,.205)
 shaft(fixed,color,[0,s*6.54,0],[0,1,0],.06,.234,true)
 pack(fixed)

 for(let j=0;j<16;j++){
  const g=group(rotor);g.rotation.x=j*U/16
  const detail=group(g)
  const base=j%4===0?C.white:j%4===3?C.edge:C.steel
  ann(detail,C.ink,0,7.17,7.72,.44,.008,U/16-.016)
  ann(detail,base,0,7.31,D.outer,.46,.019,U/16-.038)
  ann(detail,C.navy,0,7.57,7.81,.462,.053,U/16-.106)
  ann(detail,color,0,7.18,7.335,.464,.009,U/16-.018,true)
  ann(detail,color,0,7.795,7.824,.26,.077,U/16-.154,true)
  for(const t of [.045,U/16-.045]){
   const b=group(detail);b.rotation.x=t
   for(const x of [-.241,.241]){
    disc(b,C.ink,x,7.51,0,.096,.05,false,12)
    disc(b,C.white,x*1.15,7.51,0,.064,.08,false,6)
   }
  }
  const rim=group(detail);rim.rotation.x=U/32
  box(rim,C.ink,0,7.79,0,.44,.09,.19)
  if(j%4===1)box(rim,C.orange,0,7.83,0,.46,.13,.43)

 }
 pack(rotor)
 const nozzle=group(rotor)
 const t=P/2
 nozzle.rotation.x=t
 tube(nozzle,C.steel,[0,7.35,0],[0,8.03,0],.21)
 tube(nozzle,color,[0,7.56,0],[0,10.05,0],.154)
 for(const y of [7.88,8.81,9.77])flange(nozzle,[0,y,0],[0,1,0],.19,color)
 pack(nozzle)
 return rotor
}

export function tell(p,alarm){
 const c=alarm?C.warning:C.mint
 ann(p,C.ink,0,6.36,6.72,.29)
 for(const s of [-1,1]){
  ann(p,C.steel,s*.11,6.34,6.91,.055)
  hoop(p,c,s*.055,6.84,.046,true)
 }
 for(let i=0;i<12;i++){
  const b=group(p);b.rotation.x=P*i/6
  box(b,C.ink,0,6.78,0,.38,.49,.64)
  box(b,c,0,7.05,0,.32,.095,.39,true)
 }
 pack(p)
}
export function intake(g){
 const c=group(g,288.1,-3.05,-24.72)
 // Isolating valves stay attached. The internal cassette alone comes out.
 box(c,C.navy,0,.275,0,2.36,.124,.77)
 for(const s of [-1,1]){
  box(c,C.steel,s*1.13,0,0,.094,.63,.78)
  for(const z of [-.32,.32])box(c,C.edge,s*1.13,.66,z,.08,.68,.081)
  disc(c,C.dark,s*.98,0,0,.24,.14)
  disc(c,C.edge,s*.92,0,0,.207,.06)
  for(const z of [-.3,.3])box(c,C.edge,s*.94,0,z,.05,.59,.05)
 }
 const skid=group(c)
 disc(skid,C.dark,-.41,0,0,.279,.92)
 for(let i=0;i<13;i++)disc(skid,C.steel,-.794+i*.055,0,0,.297,.031)
 disc(skid,C.lab,-.34,0,0,.304,.109)
 disc(skid,C.edge,.015,0,0,.215,.25)
 disc(skid,C.white,.563,0,0,.31,.646)
 disc(skid,C.steel,.54,0,0,.32,.29)
 box(skid,C.navy,.39,0,-.327,.7,.28,.08)
 box(skid,C.mint,.15,.05,-.377,.106,.038,.014,true)
 box(skid,C.orange,.48,-.042,-.374,.39,.031,.014)
 for(const z of [-.35,.35])box(skid,C.edge,0,-.30,z,1.71,.064,.065)
 for(const x of [-.81,.81])box(skid,C.white,x,-.23,0,.096,.068,.72)
 title(skid,'M01   /   PUMP',[.44,.046,-.373],.36,.065,'#101d25','#ddfaff',[0,P,0])
 pack(skid);return skid
}
export function tank(g,x,y,z,s=1){
 const p=group(g,x,y,z);p.scale.setScalar(s)
 for(const [r,h,m,c] of [[.162,.33,0,C.white],[.169,.162,0,C.clean],[.176,.042,.161,C.navy],[.176,.043,-.161,C.edge],[.077,.043,.19,C.steel],[.054,.044,.226,C.clean]]){
  shaft(p,c,[0,m,0],[0,1,0],h,r)
 }
 for(const s of [-1,1])box(p,C.orange,s*.175,0,0,.019,.163,.113)
}
export function waste(g,x,y,z){
 const p=group(g,x,y,z)
 box(p,C.steel,0,0,0,.378,.318,.36)
 for(const y of [-.14,.14])box(p,C.edge,0,y,0,.396,.048,.39)
 for(const x of [-.112,.112])box(p,C.orange,x,0,0,.056,.328,.401)
 box(p,C.ink,0,.032,-.192,.152,.073,.025)
}
function cell(root,x,z,sign){
 const c=sign<0?C.clean:C.drain
 const p=group(root,x,2.66,z)
 box(p,C.steel,0,-.43,0,2.76,.18,1.04)
 box(p,C.navy,0,-.329,0,2.53,.11,.96)
 for(const i of [-1,0,1])for(const j of [-1,1])box(p,C.steel,i*1.23,.074,j*.43,.07,1,.075)
 for(const h of [.555,-.36]){
  box(p,C.white,0,h,0,2.64,.094,1.02)
  box(p,c,0,h,-.515,2.62,.036,.013,true)
 }
 for(let i=0;i<2;i++){
  const x=i*1.13-.565
  box(p,C.edge,x,-.244,0,.74,.086,.7)
  for(const d of [-1,1])box(p,c,x+.34*d,-.185,0,.052,.132,.72)
  for(const d of [-1,1])box(p,c,x+.14*d,.423,-.433,.18,.046,.04,true)
 }
 box(p,pane(c,.12),0,.075,-.473,2.44,.82,.026)
 const text=sign<0?'W05    /    CLEAN   02':'W05    /    SEALED  02'
 title(p,text,[0,.57,-.526],2.13,.16,'#142731',sign<0?'#aee7ff':'#ffac7a',[0,P,0])
}
export function buffer(p){
 const g=group(p)
 cell(g,-2.53,108.165,-1);cell(g,3.87,111.53,1)
 for(const [x,z,c] of [[-.82,108.165,C.clean],[1.386,111.53,C.drain]]){
  for(const d of [-1,1])for(const k of [-1,1]){
   box(g,d<0?C.steel:C.edge,x+d*.265,2.34,z+k*.259,.052,1.24,.052)
  }
  for(const y of [1.89,2.96]){
   for(const s of [-1,1])box(g,C.navy,x,y,z+s*.264,.592,.068,.063)
   box(g,c,x,y,z-.301,.54,.031,.034,true)
  }
  box(g,pane(c,.075),x,1.62,z,.488,2.26,.488)
 }
 for(const [x,z,c] of [[-3.12,108.165,C.clean],[4.46,111.53,C.drain]]){
  for(const i of [-1,1]){
   box(g,C.steel,x+i*.38,2.23,(z+113.1)/2,.1,.13,113.1-z)
   box(g,c,x+i*.38,2.31,(z+113.1)/2,.055,.033,113.1-z,true)
  }
  for(let t=z+.4;t<113.16;t+=.26)disc(g,C.edge,x,2.22,t,.048,.72)
 }
 for(const x of [-.32,.32])box(g,C.steel,x,1.12,109.09,.04,.49,.57)
 pack(g)
}
