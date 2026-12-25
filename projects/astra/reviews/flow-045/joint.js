import {C,P,U,group,disc,tube,box,ann,hoop,shaft,ball,flange,pack,cam,pin,title,line,volume,route,pane} from './kit.js'
import {flange as D,spareSeats} from './plan.js'
const offset=D.pitch/2
const pos=(x,a,r)=>[x,r*Math.cos(a),r*Math.sin(a)]
function barrel(p,cut){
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
function cassette(node,color,sign,cut){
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

function tell(p,alarm){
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
export function buildJoint(scene){
 const root=group(scene),axis=group(root),cut=group(root)
 barrel(axis,false);barrel(cut,true)
 const units=[]
 for(const s of [-1,1]){
  const u=group(root,s*offset),body=group(u),section=group(u)
  const color=s===1?C.drain:C.clean
  units.push({u,body,section,s,one:cassette(body,color,s,false),two:cassette(section,color,s,true)})
 }
 const observe=group(root),alert=group(root)
 tell(observe,false);tell(alert,true)
 const ref=group(root)
 hoop(ref,C.violet,6.71,5.80,.045,true)
 hoop(ref,C.edge,6.71,6.20,.05,true)
 for(const {x} of spareSeats)hoop(ref,pane(C.violet,.65),x-D.clean-offset,D.seal,.062,true)
 const keep=group(root)
 volume(keep,[0,0,0,14,3.7,4.6],C.pass,.075,true)
 route(keep,[[-6.8,-1.3,0],[6.8,-1.3,0]],C.pass,.083,{spacing:1.3,period:4})
 const pull=group(root)
 const a=.83
 ann(pull,pane(C.violet,.28),offset,7.2,7.78+D.stroke,.55,a,.39)
 for(const t of [a,a+.39])line(pull,[pos(offset,t,7.2),pos(offset,t,7.78+D.stroke)],C.violet,.036,true)
 return {
  root,
  frame(s){for(const u of units){u.one.rotation.x=u.two.rotation.x=s.angle}},
  set(s){
   const m=s.mode,open=m===1,apart=m===2,alarm=m===3
   axis.visible=!open;cut.visible=open
   observe.visible=!alarm;alert.visible=alarm
   keep.visible=s.extra||open;ref.visible=s.extra;pull.visible=s.extra
   const split=apart?4.34:offset
   for(const {u,s:sign,body,section} of units){
    body.visible=!open;section.visible=open;u.position.x=sign*split
   }
   const v=open?[.58,.52,1]:apart?[.42,.41,1]:[.98,.48,1]
   const tags=[
    pin('净水环 · W05',[-split,6.4,4.29],-72,-39,C.clean,1),
    pin('废水环 · E02',[split,-3.96,6.38],66,62,C.drain,1),
    pin(alarm?'检漏异常 · 双路隔离':'中间检漏带',[0,6.81,0],93,-34,alarm?C.warning:C.mint),
    pin(open?'主轴人行净空':'主轴 · 固定侧',[5.89,-1.72,0],90,40,C.white),
    pin(apart?'分解示意 · 非实距':'固定轴壳',[4.89,3.84,-4.39],67,-61,C.muted)]
   if(s.extra&&!apart)tags.push(pin('远期轴位 × 2',[3.1,7.15,0],69,-71,C.violet))
   if(s.extra)tags.splice(2,0,pin('原示意 R 5.80 m',[6.71,1,5.71],78,-44,C.violet))
   return cam([0,0,0],v,apart?28:25,21.1,tags)
  }
 }
}
