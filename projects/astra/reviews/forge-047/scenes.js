import {C,group,box,cam,pin,volume,mark,line,ball,pack,shaft} from '../flow-045/kit.js'
import {fitted} from '../expansion-046/section.js'
import {trace} from '../flow-045/overview.js'
import {deck,rig} from './rig.js'
import {cell,guide,lock,bridge,bench,reserve,exits,route,points,pilot,pose,samples,assess} from './plan.js'
const {mint:m,lab:a,violet:v,clean:b,drain:d,track:p,white:w}=C
const work=[355.08,0,-26.68],arm=[348.6,-1.63,-37.78],robot=[355.08,.06,-38.2]
const note=(s,q,x,y,c=a)=>pin(s,q,x,y,c,true)
const part=()=>note('02 号板 · 压线护盖',arm,65,71,d)
const shop=()=>note('M02 · 封闭加工',work,-43,-83)
const win=()=>note('O2 · 隔窗复检',[345,.26,-32.9],64,-54,b)
const rail=()=>note('外置送件轨',[355.08,-.4,-33.5],-76,-28)
const seat=()=>note('原位保留 · 端子座',[348.82,-1.655,-37.79],-56,63,b)
const slide=()=>note('工蚁 · 分格托架',robot,-65,56,m)
const side=()=>note('B1 · 原位保留',points[0],65,-47,p)
function cutaway(g){
 const lines=group(g)
 trace(lines,points,p,.074,8);trace(lines,pilot,b,.062,8)
 mark(lines,p,points[0],.168);mark(lines,b,pilot[0],.168)
 volume(lines,[342.66,-1.34,-25.06,3.98,.65,.79],v,.16,true)
 return lines
}
function approach(g){
 const crew=group(g)
 for(const q of [...reserve,bench])volume(crew,q,v,.146,true)
 trace(crew,[[347,-1.55,-23.95],[354.92,-1.55,-23.95],[354.92,-1.55,-25.54]],m,.059,5)
 trace(crew,[[347,-1.55,-31],[345,-1.55,-31.18]],m,.052,5)
 volume(crew,[355.3,-.28,-20.6,2.55,2.65,.17],d,.21,true)
 for(const k of [-1,1])line(crew,[[354.37,-.28-.96*k,-20.78],[356.23,-.28+.96*k,-20.78]],d,.053,true)
 return crew
}
function link(g){
 const crew=group(g)
 trace(crew,route.pts.slice(-5).map(([x,y,z])=>[x,-1.493,z]),m,.08,8)
 for(const [x,,z] of route.pts.slice(-4))mark(crew,m,[x,-1.49,z],.14)
 return crew
}
function diagnostic(g){
 const q=group(g)
 for(const [i,x] of [345.4,348.6,351.8].entries()){
  const c=i===1?d:b
  for(const k of [-1,1])for(const h of [-1,1]){
   const X=x+1.286*k,Z=-37.78+1.27*h
   line(q,[[X-k*.43,-1.598,Z],[X,-1.598,Z],[X,-1.598,Z-h*.43]],c,.031,true)
  }
 }
 return q
}
function general(g){
 const root=group(g),hull=group(root)
 fitted(hull,null,['body','ring','rail','plate','lab','port','hades'],.64)
 trace(root,route.pts,m,1.44,22)
 for(const pt of [route.pts[0],[347,0,-24],route.pts[5]])mark(root,m,pt,3)
 volume(root,[347,-.12,-30,21,5,20],a,.48,true)
 const lines=group(root);trace(lines,points,p,1.33,18)
 trace(lines,pilot,b,1.11,18)
 const paths=group(root)
 for(const r of exits)trace(paths,r.pts,v,.6,14)
 return {root,lines,paths,hull}
}
const views=[
 [
  cam([347,0,-30.31],[-.45,1.3,-1],26.2,20.7,[shop(),win(),rail(),part(),note('G01 · 来自主轴',[339.5,0,-20.5],-36,-67,m)]),
  cam([326,0,0],[.35,.27,-1],689,281,[note('R01 · 住舱',route.pts[0],-44,-38,m),note('M02 / O2 · 右舷工位',work,59,-65),note('主轴 · 换乘',[201,0,0],-59,62,m)]),
  cam([347,0,-27],[.36,1.37,-1],23.6,12.5,[side(),note('P-01 · 固定管',pilot[0],66,51,b),shop(),note('W06 · 独立回收',[342.7,-1.32,-25.1],-42,-70,v)])
 ],[
  cam([347.87,-.89,-36.91],[-.36,.71,-1],11,5.55,[part(),note('原巡检探头 · 随时间移动',[348.6,-1.37,-37.78],-32,-72,b),note('01 · 对照板',[345.4,-1.64,-37.78],60,-53,b)]),
  cam([347.5,-.8,-36.72],[.1,1,-1],11.6,6.6,[note('01 · 同步压降',[345.4,-1.69,-37.8],38,66,d),part(),note('03 · 同步压降',[351.8,-1.69,-37.8],-32,63,d)]),
  cam([348.6,-1.21,-37.6],[.45,.54,-1],3.64,2.63,[part(),note('探头 · 缺一个采样点',[348.6,-1.37,-37.78],-48,-69,b)])
 ],[
  cam([355.08,-.08,-26.68],[.52,.52,1],1.93,1.54,[note('封闭铣削 · 剖视',[355.08,.263,-26.65],-45,-61),note('量规与新件',[355.08,-.05,-26.6],73,-26,m),note('切屑封存',[354.83,-.42,-26.3],-72,32,v)]),
  cam([348.6,-1.63,-37.78],[.37,.72,-1],1.03,.64,[note('夹紧点 × 4',[348.714,-1.639,-37.856],-58,-47),note('试例 · 边缘变形',[348.46,-1.639,-37.81],53,52,d),seat()]),
  cam([353.28,-.11,-26.51],[-.47,.55,1],6.7,3.1,[shop(),note('原拆装盘 · 保留',[353.92,-.11,-26.7],-56,73,b),note('校准台',[356.49,-.42,-24],-62,28,w)])
 ],[
  cam([355.06,-.2,-27.84],[1.48,1.04,-.41],4.55,2.77,[note('内闸',[355.08,-.06,-27.28],32,-83),note('外闸',[355.08,-.06,-28.45],-46,68),note('工蚁 · 磁吸底盘',[355.08,.1,-29.7],-41,-63,m)]),
  cam([354.42,-.56,-33.26],[-1.17,.73,-.38],13.97,6.97,[shop(),rail(),note('甲板双支座',[353.9,-2.12,-38.5],-35,57,w),note('O2 舷窗',[352.95,.4,-31],44,-47,b)]),
  cam([355.08,-.08,-29.36],[-.9,.74,.34],2.38,1.57,[note('净件格',[354.75,-.07,-29.18],-38,54,m),note('旧件格',[355.41,-.07,-29.18],58,44,d),note('工蚁 · 锁轨监护',[355.08,.275,-29.72],57,-56,w)])
 ],[
  cam([351.65,-.44,-37.57],[-.27,.46,-1],11.62,5.27,[part(),slide(),note('固定桥 · 横移夹具',[351.64,1.17,-37.78],-26,-49),note('03 · 禁止低位越板',[351.8,-1.66,-37.78],32,63,b)]),
  cam([348.6,-1.45,-37.78],[.47,.3,-1],1.76,1.28,[seat(),note('垂直提取 · 旧盖',[348.6,-1.63,-37.78],67,-66,d)]),
  cam([348.6,-1.5,-37.78],[-.38,.49,-1],1.54,1.09,[seat(),note('装回 · 扭矩待核',[348.6,-1.63,-37.78],53,-53,m)])
 ],[
  cam([347,0,-26.44],[.018,2.91,-.62],23.7,15.62,[note('原门 · 唯一出口',[339.5,-.04,-20.5],-42,-43,m),note('交班 / 穿装',[350.73,-.1,-22.76],44,-60,v),note('担架回转',[353.95,-.24,-23.95],-54,-44,v),win(),note('领件 / 回收',[354.98,-.2,-25.54],-33,65,m)]),
  cam([285,0,24],[.18,1.65,-1],290,166,[note('三路共门',[339.5,0,-20.5],40,75,d),note('前环 · R01',route.pts[0],-49,-51,m),note('G01 · 387 m',[387,0,-18.5],-58,-52,v)]),
  cam([353.41,-.38,-23.69],[.71,1.06,-1],9.95,6.7,[note('实墙 · 候选救援口',[355.3,0,-20.61],40,-64,d),note('2.40 m 回转位',[353.95,-.52,-23.95],-62,57,v),note('穿装位',[352.3,-.4,-22.78],65,44,v)])
 ],[
  cam([350.32,-.55,-33.35],[-.58,.84,-1],17.84,13.64,[part(),rail(),shop(),win()]),
  cam([347.67,-.77,-37.22],[.21,.84,-1],10.7,5.76,[note('复测 · 02',[348.6,-1.65,-37.78],-40,68,m),note('对照 · 01',[345.4,-1.65,-37.78],52,50,b)]),
  cam([351.39,-.5,-37.49],[.29,.46,-1],11.23,5.71,[note('失电 · 机械制动',[351.98,.49,-37.78],-36,-94,d),slide(),part()])
 ]]
let cached
export function make(world){
 if(cached)return cached
 const root=group(world),local=group(root),host=group(local),ship=deck(host),plant=group(local),kit=rig(plant),walk=link(local),people=approach(local),wet=cutaway(local),focus=diagnostic(local)
 const space=group(local)
 for(const q of [cell,lock,guide,bridge])volume(space,q,v,.084,true)
 const old=group(local)
 volume(old,[355.13,.04,-27.16,.71,.72,.14],d,.21,true)
 const red=group(local)
 for(const x of [345.4,348.6,351.8])volume(red,[x,-1.64,-37.78,2.74,.035,2.63],d,.22)
 let all
 return cached={root,set(s){
  const {page:i,mode:j,extra:e}=s,map=(i===0||i===5)&&j===1
  if(map&&!all)all=general(root)
  if(all){all.root.visible=map;all.lines.visible=i===0?e:false;all.paths.visible=i===5;all.hull.visible=i===0?!e:e}
  local.visible=!map
  host.visible=!(i===2&&j===0||i===3&&j!==1)
  ship.shell.visible=i!==2
  plant.visible=i!==1||e
  focus.visible=i===1&&j!==1||i===4&&e
  red.visible=i===1&&j===1
  walk.visible=i===5||i===0&&j===0
  people.visible=i===5||i===0&&j===0&&e
  wet.visible=i===0&&j===2||i===5&&e||i===6&&e
  kit.hood.visible=e&&i===2
  kit.port.visible=i!==3||e
  kit.cap.visible=i===3&&!e
  ship.back.visible=old.visible=i===0&&j===2&&e
  space.visible=i===3&&e||i===4&&e
  return views[i][j]
 },frame(s){
  const {page:i,mode:j,time}=s
  const t=i===6&&j===2?88:i===2&&j===1?21:i===2&&j===2?48:i===0?74:i===5?31:time
  const q=pose(t)
  kit.frame(q);ship.sync(q)
  const reading=i===1?samples[j]:samples[3]
  const diag=(i===1||i===6&&j===1)&&q.scan.scanning
  const verdict=i===1&&q.scan.count>=2?assess(reading):q.stage
  const current=i===2&&t<35?'核对批号 Q–01  ·  领料 1.50 kg':diag?(q.scan.count===1?'02  ·  '+reading.load.map(x=>x??'—').join(' / ')+' V':'0'+(q.scan.count+1)+'  ·  '+reading.reference+' V'):verdict
  document.getElementById('readings').textContent=i===6&&j===2?'停机锁定  ·  等待人工复位':t>=55&&t<69||t>=118&&t<132?
   q.stage+'  ·  '+(q.inner?'内闸运动 / 外闸闭':q.outer?'内闸闭 / 外闸运动':'双闸闭合'):current
 }}
}
