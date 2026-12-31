import {strict as assert} from 'node:assert'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {capture} from './survey.mjs'
import {scenario,allowance,measure} from './model.js'
import {gateTolerance} from '../../olympus/pressureSpec.js'

const d=capture(),metrics={}
const step=.005
const round=x=>Math.round(x*1e4)/1e4
assert.deepEqual(d.ax,[341,344.1,355.9,359])
assert.deepEqual(d.links,[313,245,387])
assert.deepEqual(d.gates,[-4.6,-14.2])
assert.deepEqual(d.seams,[290,342])
assert.equal(d.through,false)
assert.deepEqual(d.reserve.map(o=>o.id),['DC-X1','DC-X2'])
assert.deepEqual(d.refuge.at(-1),[334,.53])
assert.equal(d.clear,2*(1.4-.67/2))
const mm=w=>Math.round(1000*measure(w,d.clear).slack)
assert.deepEqual([.8,.93,.94,1.24,1.60].map(mm),[130,0,-10,-310,-670])
for(let w=80;w<=160;w++)assert(measure(w/100,d.clear).single>=.32999)
let samples=0
for(const [id,length] of Object.entries({primary:216,alt:259,front:395,refuge:18.53})){
 const sc=scenario(d,id)
 assert.equal(sc.track.length,length)
 assert.deepEqual(sc.track.at(0),[316,0])
 const last=sc.sample(sc.dur)
 assert.equal(last.done,!sc.lost)
 assert.deepEqual([last.lead.x,round(last.lead.z)],sc.lost?[334,.53]:[524,8])
 const open=[],previous=new Set()
 let minSpace=Infinity,tailRelease=null,smooth=null
 const n=Math.round(sc.dur/step)
 for(let i=0;i<=n;i++){
  const t=i*step,s=sc.sample(t)
  samples++
  const all=[s.lead,s.tail]
  if(sc.bypass)all.push(s.truck)
  if(smooth)for(let k=0;k<all.length;k++){
   const a=all[k],p=smooth[k]
   assert(a.s>=p.s&&Math.hypot(p.x-a.x,p.z-a.z)<.19,'discontinuous')
  }
  smooth=all
  for(const o of all){
   if(!sc.direct)assert(o.x<340||o.x>360||o.z< -16)
   if(sc.lost)assert(o.x<=334&&o.z>=0&&!s.done&&!s.released)
   for(const r of d.reserve){
    const dx=Math.max(0,Math.abs(r.x-o.x)-r.size[0]/2)
    const dz=Math.max(0,Math.abs(r.z-o.z)-r.size[2]/2)
    assert(Math.hypot(dx,dz)>(o===s.truck?1.16:.56))
   }
   const rad=o===s.truck?allowance.length/2:.55
   for(const [k,x] of d.seams.entries())
    if(Math.abs(o.x-x)<rad+.3&&Math.abs(o.z+18.5)<1.7)assert.equal(s.shutters[k],1)
   for(const [j,x] of d.links.entries()){
    assert.equal(s.leaves[2*j]*s.leaves[2*j+1],0)
    for(const [k,z] of d.gates.entries()){
     const active=s.leaves[2*j+k],key=x+(k?'B':'A')
     if(active>0&&!previous.has(key)){open.push(key);previous.add(key)}
     if(!active)previous.delete(key)
     if(Math.abs(o.x-x)<1.7&&Math.abs(o.z-z)<rad+gateTolerance){
      assert.equal(active,1);assert.equal(o.x,x)
      assert(o===s.truck?s.released:!s.released)
     }
    }
   }
  }
  if(sc.bypass){
   if(t<sc.green){assert(s.truck.x+allowance.length/2<384.18);assert.equal(s.truck.z,0)}
   if(t===sc.green){tailRelease=round(s.tail.x-387);assert(tailRelease>3)}
   for(const o of [s.lead,s.tail]){
    const clear=Math.hypot(s.truck.x-o.x,s.truck.z-o.z)-Math.hypot(.8,.82)-.56
    assert(clear>0);minSpace=Math.min(minSpace,clear)
   }
  }
 }
 const entry=sc.front?245:313
 assert.deepEqual(open,sc.bypass?[entry+'A',entry+'B','387B','387A','387A','387B','313B','313A']:[])
 metrics[id]={m:length,arrives:last.done,samples:n+1,doors:open,tailBeyondBranchAtRelease_m:tailRelease,
  minCartCrewEnvelopeSeparation_m:Number.isFinite(minSpace)?round(minSpace):null}
}
const result={review:'2.23',runtime:'v0.52.0',graphNodes:d.nodes,combinedClosedEdges:d.cutCount,dualPass:d.through,
 stepInPresentationSeconds:step,samples,dimensions_m:{nominal:d.nominal,jamb:d.clear,...allowance,
  pair:round(measure(1.24,d.clear).pair),pairGap:round(measure(1.24,d.clear).slack),singleGap:round(measure(1.24,d.clear).single)},metrics,
 limits:'Independent diagram. Cart and safety margins assumed. No physical or full interlock certification.'}
const text=JSON.stringify(result,null,2)+'\n'
if(process.argv.includes('--write'))write(fileURLToPath(new URL('../../../../docs/olympus/bypass-223/checks.json',import.meta.url)),text)
else if(!process.argv.includes('--print'))assert.equal(text,read(new URL('../../../../docs/olympus/bypass-223/checks.json',import.meta.url),'utf8'))
console.log(text.trimEnd())
