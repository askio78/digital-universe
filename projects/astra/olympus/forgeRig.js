import {C,group,box,tube,shaft,line,title,pane,pack,mat} from './flowKit.js'
import {cell} from './forgeSpec.js'
import {pose} from './forgeMotion.js'
import {myrmidon,handling} from './myrmidon.js'
const clamp=x=>Math.max(0,Math.min(1,x))
const [X,,Z]=cell,F=-37.78
const Y=[0,1,0],H=[1,0,0],W=[0,0,1]
const steel=C.steel,ink=C.ink,white=C.white,gold=C.lab
function label(g,s,p,w,h,fg='#fff2d1'){
 title(g,s,p,w,h,'#122537',fg)
}
function cover(g,c,used=false){
 const p=group(g)
 box(p,c,0,0,0,.3,.02,.2)
 for(const k of [-1,1]){
  box(p,ink,.114*k,.011,0,.02,.005,.19)
  box(p,c,.069*k,.015,0,.028,.011,.17)
  for(const z of [-.076,.076]){
   shaft(p,C.edge,[k*.115,.014,z],Y,.008,.014)
   shaft(p,ink,[k*.115,.019,z],Y,.003,.008,false,6)
  }
  box(p,C.brass,.052*k,-.013,0,.023,.006,.18)
 }
 box(p,ink,0,.012,0,.063,.005,.128)
 for(let i=0;i<5;i++)box(p,white,-.012,.015,i*.014-.044,.024+.005*(i%3),.001,.006)
 box(p,used?C.warning:C.pass,0,.015,.039,.045,.001,.012,true)
 if(used)line(p,[[-.148,.013,-.054],[-.131,.014,-.018],[-.14,.015,.021],[-.108,.015,.05]],C.warning,.003,true)
 pack(p);return p
}
export function buildForge(root){
 const p=group(root),base=group(p),hood=group(p),port=group(p)
 p.name="HF-02 / M02 · 赫菲斯托斯"
 const u=group(base,X,-.06,Z)
 box(u,ink,0,-.544,0,1.06,.082,.78)
 box(u,white,0,-.366,0,1.038,.278,.769)
 box(u,C.orange,0,-.238,0,1.04,.025,.772)
 for(let j=0;j<11;j++)box(u,steel,.206+.023*j,-.363,.388,.011,.105,.008)
 label(u,'HF   /   M02   •   01',[-.161,-.347,.389],.514,.097)
 for(const k of [-1,1]){
  for(const j of [-1,1]){
   box(u,steel,k*.49,.155,j*.35,.07,.896,.065)
   box(u,gold,k*.49,.38,j*.385,.049,.176,.01)
  }
  box(u,C.edge,.486*k,.536,0,.06,.078,.76)
  box(hood,pane(C.clean,.2),X+.494*k,.092,Z,.024,.713,.663)
  shaft(u,C.edge,[.398*k,.437,0],W,.653,.021)
  box(u,ink,.418*k,-.14,0,.173,.158,.68)
  for(let j=0;j<9;j++)box(u,steel,.418*k,-.054,-.29+.072*j,.126,.016,.03)
  box(u,C.navy,0,-.16,.2*k,.58,.12,.048)
  box(u,gold,0,-.094,.192*k,.32,.012,.023)
 }
 box(hood,pane(C.clean,.18),X,.081,Z+.358,.895,.7,.02)
 box(hood,white,X,.546,Z,1.06,.057,.78)
 box(u,white,0,.555,.352,1.053,.143,.076)
 for(const [x,c] of [[.409,C.mint],[.335,gold],[.261,C.edge]])shaft(u,c,[x,.55,.395],W,.016,.022,true)
 label(u,'HEPHAESTUS',[-.119,.555,.393],.556,.085)
 const head=group(p,X,.355,Z)
 box(head,steel,0,.023,0,.966,.096,.084)
 box(head,white,0,.023,.053,.966,.055,.022)
 const spindle=group(head)
 for(const [y,r,h,c] of [[.004,.089,.152,ink],[-.098,.066,.071,C.orange],[-.17,.053,.077,steel],[-.237,.022,.065,C.edge],[-.29,.012,.055,gold]])
  shaft(spindle,c,[0,y,0],Y,h,r)
 for(const [a,b,c,d] of [[-.39,.11,.05,.1],[.39,.11,.05,.1],[-.39,-.1,.05,.08]])box(u,steel,a,b,.34,c,d,.068)
 // Material shuttle chamber. Vertical shutters never open together.
 for(const k of [-1,1]){
  box(port,steel,X+k*.322,-.06,-27.87,.07,.61,1.44)
  box(port,gold,X+k*.287,-.065,-27.87,.012,.041,1.44)
  if(k<0)box(port,ink,X,-.31,-27.87,.648,.096,1.44)
  else box(port,ink,X,.19,-27.87,.648,.096,.972)
  for(const z of [-27.28,-28.45]){
   box(port,white,X+.322*k,-.06,z,.076,.62,.124)
   box(port,C.orange,X+.324*k,-.06,z+.073,.066,.36,.029)
   box(port,white,X,k<0?-.305:.56,z,.631,.108,.125)
   if(k>0)box(port,pane(steel,.4),X,.319,z,.612,.407,.106)
  }
 }
 const gates=[-27.28,-28.45].map(z=>{
  const d=group(p,X,-.06,z)
  box(d,ink,0,0,0,.555,.363,.05)
  for(let i=-3;i<=3;i++)box(d,i%2?gold:steel,i*.071,0,0,.053,.284,.064)
  return d
 })
 const cap=group(p)
 box(cap,pane(C.clean,.2),X,.19,-27.87,.59,.076,.95)
 // Two fixed rails on the outside of the observation window.
 for(const k of [-1,1]){
  const x=X+.52*k
  box(base,C.navy,x,-.613,-33.1,.161,.27,11.14)
  box(base,C.edge,x,-.445,-33.1,.143,.083,11.14)
  box(base,gold,x,-.398,-33.1,.057,.014,11.14,true)
  box(base,white,x,-.608,-27.67,.314,.91,.176)
  for(let i=0;i<11;i++)box(base,C.orange,x,-.598,-28.27-i,.177,.161,.166)
 }
 for(let i=0;i<12;i++)box(base,steel,X,-.628,-27.65-i*.983,1.1,.118,.153)
 for(const z of [-36.86,-38.5]){
  box(base,C.navy,354.39,-2.131,z,2.95,.36,.32)
  for(const x of [354.56,355.6]){
   box(base,steel,x,-1.39,z,.164,1.45,.137)
   tube(base,white,[353.03,-2.08,z],[x,-.69,z],.062)
  }
 }
 // Outboard stringer closes the load path from the bridge foot to BOTH outriggers.
 box(base,C.navy,355.81,-2.13,F,.43,.346,1.8)
 for(const z of [-36.86,-38.50])box(base,C.orange,355.85,-2.129,z,.446,.2,.112)
 const sled=group(p,X,0,0)
 box(sled,C.navy,0,-.307,-.204,1.342,.155,1.115)
 box(sled,C.orange,0,-.326,-.206,1.351,.05,1.134)
 for(const k of [-1,1]){
  box(sled,white,.33*k,-.19,0,.575,.08,.464)
  box(sled,ink,.33*k,-.143,0,.483,.021,.401)
  box(sled,k>0?C.drain:C.mint,.33*k,-.138,.222,.46,.013,.022,true)
  for(const h of [-1,1])shaft(sled,C.edge,[.52*k,-.332,-.15+.344*h],H,.136,.062)
 }
 // Brake shoes and hard stops. The bot remains captive on the same moving deck.
 for(const k of [-1,1]){
  box(sled,steel,.599*k,-.468,-.26,.062,.16,.42)
  box(sled,gold,.62*k,-.46,-.26,.031,.046,.34)
  box(base,C.orange,X+.52*k,-.33,-38.63,.189,.24,.093)
 }
 const bot=myrmidon();bot.pose(handling(13));sled.add(bot.root);bot.root.position.set(0,-.229,-.538)
 // Twin lifting posts and beam. Left leg sits in the gap between panels.
 for(const x of [347,355.96]){
  if(x>355)box(base,steel,x,-1.406,F,.22,1.414,.329)
  box(base,ink,x,-.36,F,.146,3.18,.202)
  box(base,white,x,-.38,F-.106,.114,3.12,.022)
  box(base,C.orange,x,.378,F,.156,.422,.239)
  for(const y of [-1.85,1.12])box(base,steel,x,y,F,.232,.203,.376)
 }
 box(base,ink,351.48,1.128,F,9.178,.256,.257)
 for(const k of [-1,1]){
  box(base,gold,351.48,1.141,F+.136*k,9.123,.14,.019)
  box(base,C.edge,351.48,.983,F+.11*k,9.058,.043,.05)
 }
 for(let j=0;j<23;j++)box(base,C.white,347.15+.4*j,1.264,F,.05,.022,.226)
 const hoist=group(p,0,0,F),struts=[]
 box(hoist,white,0,1.092,0,.59,.427,.411)
 box(hoist,ink,0,1.117,0,.426,.453,.433)
 box(hoist,C.orange,0,1.114,0,.282,.466,.448)
 box(hoist,steel,0,.854,0,.39,.137,.338)
 for(const k of [-1,1])struts.push(box(hoist,C.edge,k*.086,.48,0,.047,.4,.056))
 const jaw=group(hoist),fingers=[]
 box(jaw,ink,0,.112,0,.409,.077,.245)
 box(jaw,white,0,.147,0,.367,.044,.196)
 for(const k of [-1,1]){
  const claw=group(jaw)
  box(claw,gold,0,.06,0,.034,.141,.167)
  box(claw,C.navy,0,.007,0,.038,.036,.154)
  fingers.push(claw)
 }
 // Electrical cartridge stays with the plate.
 const seat=group(base,348.6,-1.69,F)
 box(seat,C.dark,0,.008,0,.44,.016,.306)
 for(const k of [-1,1]){
  box(seat,C.brass,k*.052,.013,0,.031,.008,.24)
  line(seat,[[.052*k,.013,.119],[.052*k,.028,.216],[.282*k,.027,.287],[.792*k,.027,.287],[.82*k,.01,.421]],k>0?C.orange:C.dark,.019)
  box(seat,C.navy,.43*k,.032,.286,.084,.064,.123)
  box(seat,C.white,.82*k,.033,.472,.235,.073,.163)
 }
 const fasteners=[]
 for(const x of [-.115,.115])for(const z of [-.076,.076]){
  const screw=group(seat,x,.056,z)
  shaft(screw,C.light,[0,0,0],Y,.013,.012,false,6)
  box(screw,C.ink,0,.007,0,.015,.001,.003)
  fasteners.push(screw)
 }
 const lamp=box(seat,C.warning,.008,.03,-.134,.16,.013,.015,true)
 const fresh=cover(p,C.mint),old=cover(p,C.drain,true)
 const blank=group(p,X,-.06,Z)
 box(blank,C.edge,0,0,0,.314,.023,.21)
 const carriers=[0,1].map(i=>{
  const d=group(p)
  box(d,C.steel,0,-.055,0,.42,.04,.32)
  for(const k of [-1,1])box(d,i?C.drain:C.mint,.205*k,-.013,0,.010,.093,.314)
  return d
 })
 const lids=carriers.map((d,i)=>{
  const lid=group(d)
  box(lid,steel,0,.047,0,.419,.029,.32)
  for(const k of [-1,1])box(lid,i?C.drain:C.mint,.147*k,.063,0,.033,.005,.314)
  label(lid,i?'R / 02':'Q / 01',[0,.012,.161],.18,.044)
  return lid
 })
 const press=group(p,X,.08,Z)
 box(press,steel,0,0,0,.367,.065,.226)
 box(press,C.orange,0,-.036,0,.316,.012,.206)
 const chip=box(p,C.brass,X-.302,-.41,Z+.394,.164,.065,.022)
 pack(base)
 for(const [o,name] of [[fresh,'HF-02 / 新盖'],[old,'HF-02 / 旧盖'],[sled,'HF-02 / 工蚁双格'],[hoist,'HF-02 / 保持夹具'],[port,'HF-02 / 双闸筒']])o.name=name
 p.traverse(o=>o.layers.enable(1))
 const update=(q,job)=>{

  const {arm,t,grip}=q
  gates[0].position.y=-.06+.39*q.inner;gates[1].position.y=-.06+.39*q.outer
  fresh.position.set(...q.fresh);old.position.set(...q.old)
  const fed=(job?.step??0)>=4
  blank.visible=fed&&t<51;fresh.visible=t>=51
  press.visible=fed&&t<35;press.position.y=.116-.118*Math.sin(Math.PI*clamp((t-31)/4))
  chip.visible=t>=51
  lamp.material=mat(t>=163&&job?.after?C.mint:t>=31&&t<132?C.lab:job?C.warning:C.clean,true)
  const release=clamp((t-83.7)/.3)-clamp((t-103)/.3)
  for(const screw of fasteners){
   screw.rotation.y=release*Math.PI*6;screw.position.y=.056-.053*release
  }
  const cutting=t>36&&t<50
  head.position.z=Z+(cutting?.082*Math.sin((t-36)*Math.PI/3.5):0)
  spindle.position.x=cutting?.117*Math.sin((t-36)*Math.PI):0
  spindle.position.y=cutting?-.088:.022
  spindle.rotation.y=t*19
  carriers[0].position.set(...q.clean)
  carriers[0].visible=fed
  carriers[1].position.set(...q.dirty)
  for(const [i,opening] of [q.cleanLid,q.dirtyLid].entries()){
   lids[i].visible=opening>0
   lids[i].scale.x=Math.max(.001,opening);lids[i].position.x=(i?1:-1)*(1-opening)*.21
  }
  sled.position.z=q.sled
  hoist.position.x=arm[0];jaw.position.y=arm[1]
  for(const [i,b] of struts.entries()){
   b.scale.y=.8-arm[1]-.15;b.position.y=.8-b.scale.y/2
   fingers[i].position.x=(2*i-1)*(.18-.011*grip)
  }
 }
 update(pose(0),null)
 return {root:p,hood,port,base,hoist,cap,sled,bot,old,fresh,gates,carriers,update}
}
