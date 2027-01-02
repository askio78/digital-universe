import {qAt,crossAt,gateTolerance,sealZ,activeGate,hangarZone} from './pressureSpec.js'
import {hoists,prefix} from './hangars.js'
import {lockNames} from './pressure.js'

// Both steering modes supply a displacement, never a destination. Restrict
// only its component through a shut leaf. The deck still resolves walls,
// machinery and all other collisions at its normal 4–5 cm resolution.
export function clipMotion(dc,p,dx,dz){
 if(dc?.flag&&dc.s.id==='BR')return {dx,dz}
 const z=dc?.zone()
 if(!z||(!dx&&!dz))return {dx,dz}
 const t=dc.state()
 function barrier(g,c){
  if(p.plane!==g.plane)return
  const R=g.tolerance??gateTolerance
  const along=g.axis==='x',w=g.width/2+.18
  const v=crossAt(g,p),lateral=along?dz:dx
  const q=qAt(g,p),step=(along?dx:dz)*g.d,L=g.length
  const span=Math.abs(v)<=w
  const entering=Math.abs(v+lateral)<=w||v*(v+lateral)<0
  if(!span&&!entering)return
  const slide=value=>{if(along)dz=value;else dx=value}
  const limit=value=>{if(along)dx=g.d*value;else dz=g.d*value}
  // Deployable sides prevent walking round a cycling lock in a wide lobby.
  if(Math.min(q,q+step)<L+R&&Math.max(q,q+step)>-R){
   if(!span){slide(0);return}
   if(Math.abs(v+lateral)>w)slide(0)
  }
  if(!span)return
  if(q<=-R+1e-9||!c||!dc.s.masked||t.phase==='seal'||t.phase==='opening'){
   if(q<0&&step>0)limit(Math.min(step,Math.max(0,-R-q)))
   if(q>=0&&step<0)limit(Math.max(step,Math.min(0,L+R-q)))
   return
  }
  // Emergency direction is decreasing q. Enter through B, seal, purge,
  // then leave through A. A single long frame cannot cross both leaves.
  if(step<0){
   if(q>=L&&!(c.mode==='enter'&&c.b===1))limit(Math.max(step,Math.min(0,L+R-q)))
   else if(c.mode!=='exit'||c.a!==1)limit(Math.max(step,Math.min(0,R-q)))
  }else if(q<L&&c.mode!=='enter')limit(Math.min(step,Math.max(0,L-R-q)))
 }
 z.gates.forEach((g,i)=>barrier(g,t.gates[i]))
 if(z.primary)barrier(z.primary)
 return {dx,dz}
}
export function chamberHint(dc,p){
 if(dc?.flag&&p?.plane==='bridge')return dc.flag.hint(p)
 if(!dc?.s.masked)return ''
 const z=dc.zone(),g=activeGate(z,p)
 if(p.plane!==g.plane||Math.abs(crossAt(g,p))>g.width/2+.18)return ''
 const q=qAt(g,p)
 if(q< -(g.tolerance??gateTolerance)||q>g.length+2.54)return ''
 const c=dc.state().gates[z.gates.indexOf(g)]
 const open=c.mode==='enter'&&c.b===1||c.mode==='exit'&&c.a===1
 return (open?'沿标线前进':'等待')+' · '+(dc.s.powered?lockNames[c.mode]:'保安电源')+' · '+c.pressure.toFixed(1)+' kPa'
}

export function edgeOpen(dc,from,to,kind='walk'){
 if(dc?.bypass?.locked&&!dc.bypass.allowed(from,to))return false
 if(dc?.flag&&!dc.flag.allowed(from,to))return false
 if((kind==='rescue'||kind==='lift')&&dc?.flag?.sealed?.())return false
 if(dc?.cores&&!dc.cores.allowed(from,to))return false
 if(dc?.escape&&!dc.escape.allowed(from,to))return false
 if(!dc?.busy())return true
 if(kind==='hades'&&(dc.s.id==='G01'||from.id?.startsWith('HX-A')&&dc.failed('HAD')))return false
 if(kind==='rescue'&&dc.failed('L01B'))return false
 if(kind==='lift'&&dc.failed('L01'))return false
 if(kind==='hangar'&&from.x===hoists[1]&&dc.failed(prefix(Math.sign(from.z))+'B'))return false
 if(kind==='hangar'&&from.x===hoists[0]&&dc.failed(prefix(Math.sign(from.z))))
  return to.plane==='axis'&&from.plane===dc.zone()?.primary?.plane
 const z=dc.zone()
 if(!z)return true
 if(z.primary&&from.plane===z.primary.plane&&to.plane===from.plane&&
   Math.abs(from.x-hoists[0])<2&&Math.abs(to.x-hoists[0])<2&&
   (Math.abs(from.z)-sealZ)*(Math.abs(to.z)-sealZ)<0)return false
 if(z.primary&&kind==='hangar'&&from.x===hoists[0]&&to.plane===z.primary.plane)return false
 return !z.contains(to)||z.contains(from)
}
export function closedStop(dc,node){
 if(dc?.bypass?.locked&&dc.bypass.inside(node))return '05 · 外廊已停派'
 if(dc?.cores?.front?.unsafe(node))return '前轴损管隔离 · 禁止穿越'
 if(!dc?.busy()||!node)return ''
 if(dc.s.id==='G01'&&node.plane==='hades'&&node.id!=='shelter')return 'G01 共用井口隔离 · 请到避难位'
 if(dc.s.id==='BR'&&dc.flag&&/^br[PS]hold$/.test(node.id))return ''
 if(dc.zone()?.contains(node))return dc.s.id+' 隔离 · 只可撤出'
 if(/^H[LR]lift[01]$/.test(node.id)&&dc.failed(node.id.slice(0,2))&&dc.failed(node.id.slice(0,2)+'B'))return '双梯中断 · 就地监护呼援'
 if(/^H[LR]lift1$/.test(node.id)&&dc.failed(node.id.slice(0,2)+'B'))return '备用梯停运 · 等待复测'
 if(/^H[LR]lift0$/.test(node.id)&&dc.failed(node.id.slice(0,2)))return '主梯停运 · 请乘同舷备用梯'
 return ''
}
export function hangarBlock(dc,b){
 return dc?.s.id===hangarZone(b.d,b.y)?dc.s.id+' 人员廊隔离':''
}
