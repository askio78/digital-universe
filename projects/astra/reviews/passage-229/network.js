import {trips,solve,faults,names as modes} from '../transit-219/routes.js'
import {sites} from '../transit-219/sites.js'
import {dispatch,jobs,names,order} from './program.js'
import {along,clamp,model} from './travel.js'
import * as T from 'three'
export const pad=n=>String(n).padStart(2,'0')
export const mapLinks={5:5,6:9,7:6,8:8}
export const href=i=>order.includes(i)?'site/'+pad(i):'route/'+mapLinks[i]+'/fault'
export function atlasFrame(t,data){
 const f=model(0,'map',t,data)
 Object.assign(f,{type:'map',aim:[337,1,0],span:780,ratio:.59,eye:[.49,.52,1],dots:[]})
 const sorted=[1,2,6,7,11,12,3,4,8,9,10,5]
 const pins=sorted.map(i=>data.nodes[sites[i-1].id].p)
 for(const [row,i]of sorted.entries()){
  const p=pins[row],live=!order.includes(i)
  f.labels.push({s:pad(i)+'  '+names[i],row,p,level:live?'blue':'',href:href(i)})
  f.dots.push({p,c:live?'blue':'teal',r:3.1})
 }
 const scenes=[[8,'06 → 04　机库医疗转运','机库主梯停用，改走同舷备用梯。进前环前仍须获 R01、护送组和床位许可。'],
 [2,'01 → 02　双井共断接应','X100 共断后，单人接应舱走原轨至 X154。两端失信则停止发舱。'],
 [4,'05 → 12　主轴隔离绕行','中段隔离时走 G01 右舷外廊。到动力间止步，进入 P3 另需冷态许可。'],
 [12,'03 → 11　外返至后环','先复压回舰，再经主轴、同步车与总仓库口。货物不得占用人员环廊。']]
 f.markers=scenes.map((v,i)=>[i*10,v[1].split('　')[1]])
 const [i,title,note]=scenes[Math.min(3,Math.floor(t/10))],r=mission(data,i,true)
 const p=r.legs.flatMap(e=>e.p)
 f.path(p,'gold',1.83);f.dots.push({p:along(p,clamp((t-Math.min(3,Math.floor(t/10))*10)/9.2)),r:5,c:'white'})
 f.title=title;f.note=note;f.gauge='路径 '+r.m.toFixed(1)+' m';f.level='green'
 return f
}
const memo=new Map()
export function mission(data,i,fail){
 const [a,b,k,,,sp]=trips[i],key=i+'/'+fail
 if(!memo.has(key))memo.set(key,solve(data,a,b,fail?k:'ok',false,sp))
 return memo.get(key)
}
function base(data,a,b,u,r,blocked,heading){
 const f=model(0,'route',u,data),p=r.legs.flatMap(e=>e.p),aa=data.nodes[a].p,bb=data.nodes[b].p
 const bounds=new T.Box3().setFromPoints([aa,bb,...p].map(a=>new T.Vector3(...a)))
 const size=bounds.getSize(new T.Vector3()),aim=bounds.getCenter(new T.Vector3()).toArray()
 const vert=size.x<Math.max(size.z,size.y)
 Object.assign(f,{type:'map',aim,span:Math.max(48,size.length()*1.37,size.y*2.15),ratio:.72,soft:true,eye:vert?[1,.47,.34]:[.24,.57,1],dots:[]})
 f.label('起 · '+data.nodes[a].name,aa)
 f.label((blocked?'封锁 · ':'终 · ')+data.nodes[b].name,bb,blocked?'red':'green')
 f.dots.push({p:aa,c:'blue'},{p:bb,c:blocked?'red':'teal'})
 if(p.length){
  f.path(p,blocked?'ice':'teal',f.span/590)
  const pos=along(p,u)
  f.dots.push({p:pos,c:blocked?'gold':'white',r:5.6})
  const l=r.legs.find(e=>(u-=e.m/r.m)<=0)||r.legs.at(-1)
  f.here=modes[l.k]+' · '+data.nodes[l.to].name
  if(heading)f.label(heading,pos,'yellow')
 }
 return f
}
export function routeFrame(t,data,i,fail){
 const [a,b,k,name,hint]=trips[i],r=mission(data,i,fail),n=mission(data,i,false)
 const refuge=i===7&&!r.pass?solve(data,a,'shelter','g01'):null
 const safe=refuge?.pass
 const u=clamp(t/16),f=base(data,a,b,r.pass||safe?u:0,r.pass?r:safe?refuge:n,!r.pass,safe?'转入避难位':'')
 for(const ix of r.blocked)f.path(data.edges[ix].p,'red',f.span/401)
 if(safe){f.label('只到避难位',data.nodes.shelter.p,'yellow');f.gauge=refuge.m.toFixed(1)+' m · 待援'}
 else f.gauge=r.pass?r.m.toFixed(2)+' m　'+(u>=1?'路径终点':f.here):'拒发 · 原区待援'
 f.title=pad(i+1)+'　'+name
 f.level=!r.pass?safe?'yellow':'red':fail&&k!=='ok'?'yellow':'green'
 f.note=(fail&&k!=='ok'?faults[k]+'。':'正常对照。')+(fail||k==='ok'?hint:'仅显示几何路径，现场授权、气密和资源检查仍须独立满足。')
 f.markers=r.pass||safe?[[0,'出发点'],[4,'四分之一'],[8,'路径中段'],[12,'接近终点'],[16,safe?'避难待援':'终点核验']]:[[0,'留在原区']]
 return f
}
export function jointFrame(t,data,i,state){
 const [slug,id,title,a,b]=jobs[i],{blocked,owner,aboard,ack}=state
 const [go,reason]=dispatch(i,blocked,owner,aboard,ack)
 const k=i===4?'x100':i===1?'ax':'ok',key='job'+i
 if(!memo.has(key))memo.set(key,solve(data,a,b,k,false,i===4?'pod':''))
 const r=memo.get(key)
 const pass=go&&r.pass
 const u=!pass?aboard?.47:0:aboard?.47+.53*clamp(t/16):clamp(t/16)
 const f=base(data,a,b,u,r,!pass,!pass?aboard?'在途锁定':'起点留置':'')
 f.title=id+'　'+title+' · '+(pass?u>=1?'待签收':'条件满足':aboard?'留置':'拦截')
 f.level=pass?'green':aboard&&!blocked.length?'yellow':'red'
 f.note=reason+'。'+(pass?'路径用于验证任务衔接。终点须有人接收并单独签收。':aboard?'只撤除故障仍禁止自动复通。':'现有工单与资源归属不变。')
 f.gauge=pass?r.m.toFixed(1)+' m · '+Math.round(u*100)+'%':aboard?'保留占用 · 47%':'未派发'
 f.markers=pass?[[0,aboard?'接应复通':'许可'],[8,'在途'],[16,'交接']]:[[0,'安全保持']]
 return f
}
