import {travel01} from './berthSpec.js'
// Coordinates in ship metres, x increases aft, +z is the old D01 side.
import {gap,sweeps} from './hades.js'
export const layouts={
 A:{title:'水平双舷',y:0,plant:33,info:'登艇廊与主轴同层。右舷机库须复核 O2 外望视野。'},
 B:{title:'上置双舷',y:33,plant:-25,info:'下侧舷留给工业设施，需复核 O1 上方和垂直转运。'},
 C:{title:'下沉双舷',y:-33,plant:30,info:'腾出舰背。重点核对舰腹分离区和低位机库间距。'}
}
export const fleets=[
 ['单座远征','一座长泊位，测试整舰级子舰的维护跨度。',[[0,0,92]]],
 ['纵列双舰','沿中轴分设前后接驳厅，横向占用较小。',[[-34,0,58],[34,0,58]]],
 ['并列双舰','左右共用主厅，可分别沿舰腹法向脱离。',[[0,-16,58],[0,16,58]]],
 ['错列双舰','前后错开登舰口，分散人员交接位置。',[[-20,-16,58],[20,16,58]]],
 ['一前三角','前方一艘长舰，后方两艘短舰，保留前舷空间。',[[-31,0,64],[33,-16,46],[33,16,46]]],
 ['双排四舰','两组横向接驳桥，比较满编时的船间间隙。',[[-34,-16,54],[-34,16,54],[34,-16,54],[34,16,54]]],
 ['中央母座','中央远征舰配两侧短舰。复核最外侧的分离通道。',[[0,0,92],[12,-32,46],[12,32,46]]]
]
export const belly=-55
export const clearance=2
export function ships(n){
 return fleets[n][2].map(([dx,z,l])=>[316+dx,belly,z,l,16,l>80?30:22])
}
export function bays(mode,capacity){
 const cols=capacity===36?9:6,levels=capacity===12?1:2,y=layouts[mode].y
 return [1,-1].map(s=>{
  const seats=[]
  for(let row=0;row<levels;row++)for(let j=0;j<cols;j++){
   seats.push([(j-(cols-1)/2)*15,(row-(levels-1)/2)*11,0])
  }
  return {box:[316,y,s*58,cols*15+6,levels*11+3,32],seats,s,cols,levels}
 })
}
export function plant(mode,shift=0){
 return [316+shift,layouts[mode].plant,-62,40,22,36]
}
export function swept(box){
 const [x,y,z,l,h,w]=box
 return [x,y-23,z,l,h+46,w]
}
export function audit(mode,capacity,n,items,installed,shift=0){
 const hangars=bays(mode,capacity).map(h=>h.box),craft=ships(n),factory=plant(mode,shift)
 const fixed=items.filter(o=>!o.hub&&!o.planned&&['G01','M01','M02','O2','O1','坞顶通道','主轴','K01','B1 回运线','外甲板巡检'].includes(o.id))
 const keep=installed.filter(b=>b[1]>0)
 let closest=Infinity,between=Infinity,lane=Infinity
 const boxes=[...hangars,...craft,factory]
 const inspect=(b,others)=>Math.min(...others.map(o=>gap(b,o)))
 for(const [i,b] of boxes.entries()){
  closest=Math.min(closest,inspect(b,[...boxes.slice(i+1),...fixed.map(o=>o.box),...keep,...sweeps]))
 }
 for(const [i,b] of craft.entries()){
  between=Math.min(between,inspect(b,craft.slice(i+1)))
  lane=Math.min(lane,inspect(swept(b),[...hangars,factory,...sweeps,...craft.filter(c=>c!==b)]))
 }
 const width=b=>Math.max(...craft.map(c=>c[b]+c[b+3]/2))-Math.min(...craft.map(c=>c[b]-c[b+3]/2))
 return {closest,between,lane,width:width(2),length:width(0),moved:installed.filter(b=>b[1]<0).length}
}
export function sequence(t){
 const blend=(a,b)=>{const r=Math.min(1,Math.max(0,(t-a)/(b-a)));return r*r*(3-2*r)}
 return {sleeve:1-blend(0,.22),lock:1-blend(.22,.4),drop:travel01*blend(.4,1)}
}
