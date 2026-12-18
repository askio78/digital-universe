import assert from 'node:assert/strict'
import {walk,heightAt} from './legDrive.js'
import {myrmidon} from './myrmidon.js'

const bot=myrmidon(),find=name=>bot.root.getObjectsByProperty('name',name)
bot.configure(false,false,true)
const pads=find('足垫'),hips=find('髋轴'),knees=find('膝轴')
assert.equal(pads.length,4)
const cross=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x)
let last=walk(0)
for(let i=0;i<=3120;i++){
 const q=bot.exhibit(false,i/240,true,0)
 const support=[]
 q.feet.forEach((p,j)=>{
  const pad=pads[j].position
  assert.ok(pad.clone().add(q.offset).distanceTo(p)<1e-8)
  for(const dz of [-.045,0,.045])assert.ok(p.y>=heightAt(p.z+dz)-1e-8)
  if(Math.abs(p.y-heightAt(p.z))<1e-9){
   support.push(p)
   assert.ok(Math.abs(last.feet[j].z-p.z)<1e-8)
  }
  const k=knees[j].position,ankle=pad.clone()
  ankle.y+=.032
  for(const end of [hips[j].position,ankle])assert.ok(Math.abs(end.distanceTo(k)-.19)<1e-8)
 })
 assert.ok(support.length>=3)
 if(support.length===3){
  const signs=support.map((a,j)=>Math.sign(cross(a,support[(j+1)%3],q.offset)))
  assert.equal(new Set(signs).size,1)
 }
 last=q
}
assert.equal(last.offset.z,5*.18)
assert.deepEqual(walk(3.77),bot.exhibit(false,3.77,true,0))
bot.configure(false)
assert.equal(find('足垫').length,0)
assert.equal(find('磁吸轮').length,4)
