import {turnout12,duty12} from './engineering.js'
import {rail12 as r} from './service12.js'
import {myrmidon} from './myrmidon.js'
import {box,group,ink,steel,light,orange,teal,dark} from './passageRig.js'

export function cradle12(parent){
 const sled=group(parent),tool=group(parent),bot=myrmidon()
 sled.name='12 · MYR-13 约束滑车'
 bot.configure('B01');bot.exhibit(0,false,0)
 bot.root.name=r.core+' / 检修工蚁'
 bot.root.position.set(-.508,-1.624,0)
 bot.root.rotation.y=Math.PI/2
 sled.add(bot.root)
 const ball=bot.root.getObjectByName('全向球轮')
 box(sled,dark,-.201,-1.605,0,.917,.047,.478)
 box(sled,steel,.004,-1.544,0,.39,.09,.41)
 box(sled,ink,0,-1.47,0,.394,.051,.451)
 const lamp=box(sled,teal,.032,-1.521,-.218,.214,.027,.018,1,true)
 for(const k of [-1,1]){
  box(sled,orange,-.231,-1.621,k*.217,.872,.044,.032)
  box(sled,steel,-.48,-1.591,k*.217,.263,.08,.042)
  box(sled,light,.184,-1.42,k*.218,.09,.102,.029)
 }
 tool.name='PM-T01 · 唯一检修箱'
 box(tool,orange,0,.128,0,.34,.25,.344)
 box(tool,ink,0,.114,0,.344,.014,.35)
 box(tool,light,0,.26,0,.342,.024,.352)
 for(const d of [-1,1]){
  box(tool,steel,d*.139,.132,0,.027,.267,.364)
  box(tool,ink,d*.088,.291,0,.021,.051,.036)
 }
 box(tool,ink,0,.317,0,.2,.021,.042)
 box(tool,teal,0,.181,-.181,.131,.03,.016,1,true)
 function sync(api){
  const q=api.s.order
  if(!q?.equipped){tool.visible=sled.visible=false;return}
  tool.visible=sled.visible=true
  const x=api.toolX(q)
  tool.position.set(x,-1.438,r.z);sled.position.set(q.car,0,r.z)
  lamp.material.color.setHex(api.s.alarm?0xff4050:teal)
  ball.rotation.x=(q.car-r.home)/.121
 }
 return {sled,tool,sync,bot}
}

// The rolling shutter never opens by hiding the bulkhead. Blades run
// vertically to the header and turn into a horizontal storage cassette.
export function hardware12(scene){
 const root=group(scene)
 root.name='PM-01 / P3 · 入口与工具回收座'
 for(const [p,c] of [[turnout12,orange],[duty12,teal]]){
  for(const d of [-1,1]){
   box(root,c,p.x+d*.405,-1.667,p.z,.041,.007,.85,1,true)
   box(root,c,p.x,-1.667,p.z+d*.405,.84,.007,.041,1,true)
  }
 }
 const gate=group(root,r.gate,0,8),slats=[]
 gate.name='PM-01 / P3 · 卷门'
 const low=-1.632,high=.813,n=25,pitch=(high-low)/n
 for(let k=0;k<n;k++){
  const m=box(gate,k===0||k===n-1?orange:k%2?0x364d61:0x2c4256,0,0,0,.026,pitch-.011,2.80)
  m.name='检修门片 '+(k+1)
  slats.push(m)
 }
 const left=box(gate,teal,-.133,1.036,0,.074,.064,2.33,1,true)
 box(gate,steel,1.428,1.045,0,2.56,.057,2.57).name='卷门护罩'
 const guide=group(root,0,0,r.z)
 guide.name='PM-01 / P3 · 约束导轨'
 for(const d of [-1,1]){
  box(guide,steel,566.95,-1.659,d*.235,84.32,.031,.049)
  box(guide,d>0?orange:teal,566.95,-1.641,d*.257,84.32,.006,.012)
 }
 for(let x=r.home;x<=r.end;x+=4){
  box(guide,steel,x,-1.657,0,.056,.018,.46)
  box(guide,teal,x,-1.643,-.268,.204,.008,.031,1,true)
 }
 // P3 fixed receiver. A separately retained case stays here when the
 // original ant returns empty. The moving transfer is along X only.
 const seat=group(guide,r.end,0,0)
 seat.name='PM-01 / P3 · 固定座'
 for(const k of [-1,1]){
  box(seat,dark,.675,-1.563,k*.14,.705,.164,.041)
  box(seat,steel,.697,-1.472,k*.137,.754,.062,.08)
  box(seat,orange,.713,-1.373,k*.217,.72,.13,.026)
 }
 box(seat,orange,1.14,-1.52,0,.086,.32,.491)
 const led=box(seat,teal,1.14,-1.348,0,.062,.026,.378,1,true)
 let car=null
 function sync(api,legacyClosed=false){
  const a=api?api.s.gate:Number(!legacyClosed),q=api?.s.order
  const color=api?.s.alarm?0xff4e67:a===1?teal:orange
  left.material.color.setHex(color)
  led.material.color.setHex(q?.dropped?0xff4e67:teal)
  for(const [i,m] of slats.entries()){
   const up=low+pitch*(i+.5)+(high-low+.24)*a
   const arc=Math.min(Math.PI/2,Math.max(0,(up-high)/.15))
   m.rotation.z=-arc
   m.position.set(.15*(1-Math.cos(arc))+Math.max(0,up-high-.15*Math.PI/2),
    Math.min(up,high)+.15*Math.sin(arc),0)
  }
  if(q?.equipped&&!car){
   car=cradle12(root)
   // Spawned after the interior has been assigned to its camera layer.
   for(const node of [car.sled,car.tool])node.traverse(o=>o.layers.mask=root.layers.mask)
  }
  car?.sync(api||{s:{}})
 }
 sync(null,true)
 return {root,sync,gate,slats,seat,guide,cart:()=>car}
}
