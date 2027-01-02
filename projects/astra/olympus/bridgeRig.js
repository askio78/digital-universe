import {liveLock} from './flagRig.js'
import {carrierPath} from './flagRescue.js'
import {person} from './gaiaPerson.js'
import {backupZ} from './pressureSpec.js'
import {group,ring,platform,rail,type,box,outline,tick,colors as C,ink,blue,steel,orange,teal} from './passageRig.js'
// Both the installed pressure rig and this section use liveLock. The
// removable roof only affects this inspection layer.
export function bridgeRig(root){
 const deck=group(root,0,28.30),lower=group(root,0,-1.7)
 for(const [x,w] of [[94.11,2.06],[97.864,1.968]])platform(deck,x,0,w,15.6)
 for(const [z,d] of [[-6.42,2.76],[0,6.68],[6.42,2.76]])platform(deck,96.03,z,1.7,d)
 platform(deck,100,0,2.54,4.7)
 platform(lower,155,0,14,2.54)
 platform(lower,100,0,8,2.54)
 rail(lower,155,-1.23,3,.08,.6)
 rail(lower,157,1.23,3,.08,.6)
 type(lower,'X 154    /    P',152,0,1.92,.4)
 type(lower,'S    /    X 158',160.5,0,2.05,.4)
 const rows=[1,-1].map((d,i)=>{
  const p=group(root),path=carrierPath(d),stop=path.at(-1)[0]
  const lock=liveLock(p,{d,path,stop},i,true)
  const z=i?backupZ:4.50,car=group(root,100,-1.7,z),well=group(root)
  platform(car,0,0,2.45,2.68,blue)
  for(const k of [-1,1]){
   box(well,steel,100+k*1.33,13.3,z,.096,31,.19)
   box(well,teal,100+k*1.28,13.3,z,.024,31,.204,.9,true)
   rail(car,k*1.146,0,.07,2.52,.87)
  }
  rail(car,0,d*1.29,2.32,.073,1.3)
  type(car,i?'L 01-B':'L 01',0,0,1.92,.49)
  const alert=outline(well,C.red,100,14,z,2.8,32,3.04)
  const fault=outline(root,C.red,stop,-.68,0,1.74,2.17,2.16)
  const stopLight=ring(lower,stop,.039,0,.76,.047,C.green)
  ring(lower,stop+1.23,.04,-.58*d,.415,.042,C.gold)
  const grade=outline(deck,C.red,94.68,1,.62*d,.72,2,1.44)
  const pin=outline(deck,C.yellow,94.68,1,.62*d,.75,2,1.06)
  tick(deck,94.14,.62*d,.96);tick(deck,97.97,.62*d,.96)
  const relay=group(root)
  const route=path.slice(1).map((b,j)=>{
   const a=path[j],p=a.map((v,k)=>(v+b[k])/2),size=a.map((v,k)=>Math.abs(b[k]-v)+.12)
   const stripe=box(relay,i?C.ice:C.teal,...p,...size,.76,true)
   box(relay,i?C.ice:C.teal,...p,...size.map(v=>v+.44),.094,true)
   return stripe
  })
  const cursor=outline(root,i?C.ice:C.teal,0,0,0,1.6,2.59,1.56,.035)
  const alarm=outline(root,C.red,0,0,0,1.64,2.58,1.58)
  type(deck,i?'S    /    02':'P    /    01',94.04,d*3,1.68,.32)
  return {lock,car,relay,route,alert,grade,pin,cursor,alarm,fault,stopLight}
 })
 const people=new Map()
 function personAt(key,i,p,y,t,walk=false){
  if(!people.has(key)){
   const a=person(root,i,0,false);people.set(key,a)
   ring(a.root,0,.041,0,.345,.022,key==='舰长'?C.gold:C.teal)
  }
  const actor=people.get(key)
  actor.root.visible=true
  actor.root.position.set(p.x,y-1.68,p.z)
  actor.root.rotation.y=p.angle??(p.z>0?1:-1)*Math.PI/2
  actor.pose(walk?'walk':'stand',t*7)
 }
 return (m,view,mode,focus)=>{
  const pins=[],{f,dc}=m,t=m.clock(),l=f.by(focus)
  for(const a of people.values())a.root.visible=false
  const actors=[['舰长',0,m.position()]]
  for(const a of m.crew.list)actors.push([a.r.id,a.i,m.crew.location(a),!!a.leg])
  for(const [id,i,p,walking] of actors){
   if(!p||!Number.isFinite(p.x))continue
   const seat=f.lanes.find(l=>l.ticket?.state!=='return'&&l.ticket?.id===id)
   if(seat){personAt(id,i,p,seat.at[1],t);continue}
   if(p.plane==='bridge'&&p.x>92.96&&p.x<102&&Math.abs(p.z)<7.5)personAt(id,i,p,30,t,walking||mode!=='live'&&!m.s.stopped)
   if(p.plane==='axis'&&p.x>148&&p.x<162&&Math.abs(p.z)<1.25)personAt(id,i,p,0,t,walking)
  }
  const wide=view==='all',end=view==='end'
  for(const [i,row]of rows.entries()){
   const u=f.lanes[i],{d,ticket:a}=u,fault=!f.custody.clean(u)||!!a?.reason||u.overload
   row.lock(u)
   row.relay.visible=wide
   if(wide)for(const [j,line] of row.route.entries()){
    line.material.color.setHex(fault?C.red:i?C.ice:C.teal)
    line.material.opacity=a&&j===(a.state==='return'?a.index:a.index-1)?.88:.52
   }
   row.alert.visible=f.sealed()||dc.failed(i?'L01B':'L01')
   row.car.position.y=(i?m.backup?.s.y??0:m.lift?.cabin().y??0)-1.7
   row.pin.visible=mode==='pin'&&i===0&&!m.s.release
   row.grade.visible=mode==='fit'
   row.fault.visible=fault
   row.stopLight.material.color.setHex(fault?C.red:u.permit||u.post?C.yellow:C.green)
   row.cursor.visible=!!a&&!fault
   row.alarm.visible=!!a&&fault
   for(const marker of [row.cursor,row.alarm])marker.position.set(u.at[0],u.at[1]-.68,u.at[2])
   if(wide||end){
    pins.push(['X'+u.stop+' · '+(fault?'闭锁':u.receipts.length?'已清点':f.custody.ready(u)?'在岗':'接收口'),u.stop,end?1:2,d*1.45,fault?'bad':''])
    if(a)pins.push([(i?'S':'P')+' · '+(a.reason?'停车':a.state==='return'?'空返':a.id),u.at[0],u.at[1]+1,u.at[2]+d*1.25,a.reason?'bad':''])
   }else{
    pins.push([mode==='fit'?'并行 −380 mm':u.name+' · '+(u.owner||'净宽 1.06 m'),94.1,31.05,d*.97,mode==='fit'?'bad':''])
    pins.push([u.name.slice(-1)+'   待援',96.2,30.84,d*5])
   }
  }
  const c=l.at
  if(wide)return {aim:[126,14,0],width:85,height:62,eye:[.27,.79,1.12],pins}
  if(end)return {aim:[156,-.74,0],width:12.6,height:7,eye:[.23,1.12,1],pins}
  if(view==='follow')return {aim:[c[0],c[1]-.56,c[2]],width:6.45,height:5.4,eye:[-.55,.93,1.23],
   pins:[[l.ticket?.reason?'停车待验':l.ticket?.id||'待发',c[0],c[1]+1.12,c[2]]]}
  if(view==='shaft')return {aim:[99.35,14,0],width:25,height:41,eye:[1,.23,.42],pins:[['L01',100,30,4.5],['L01-B',100,30,backupZ]]}
  if(view==='gate')return {aim:[95.92,29.35,0],width:7.8,height:5.9,eye:[-.96,.78,.57],pins}
  return {aim:[96.6,29.3,0],width:20.4,height:14.2,eye:[-.89,1.16,.26],pins}
 }
}
