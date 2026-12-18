import assert from 'node:assert/strict'
import {myrmidon,handling} from './myrmidon.js'
import {gesture} from './arm.js'

const bot=myrmidon(),all=name=>bot.root.getObjectsByProperty('name',name)
const wrists=all('腕部快换接口'),elbows=all('肘轴'),shoulders=all('肩关节')
const palms=all('H01 / 三指手'),claws=all('夹爪')
assert.equal(palms.length,2)
assert.equal(all('末节').length,6)
function check(){
 for(const i of [0,1]){
  assert.ok(Math.abs(shoulders[i].position.distanceTo(elbows[i].position)-.125)<1e-7)
  const distance=wrists[i].position.distanceTo(elbows[i].position)
  assert.ok(Math.abs(distance-all('伸缩芯轴')[i].scale.z*.1)<1e-7)
  assert.ok(wrists[i].quaternion.length()>.9999)
 }
}
for(const id of ['W01','B01','T01','L04','L02']){
 bot.configure(id)
 for(let n=0;n<=195;n++){
  const t=n/60
  bot.exhibit(t,false,0,4,{waveTime:t})
  assert.ok(palms.every(p=>p.visible)&&claws.every(p=>!p.visible))
  if(t===1)assert.ok(wrists[0].position.y>.4)
  check()
 }
}
bot.configure('B01')
bot.exhibit(1,false,0,.7)
assert.ok(wrists.every(w=>Math.abs(w.position.x)>.38))
assert.ok(gesture(5,2.9).scratch>.99)
const digits=['食指','中指','拇指'].map(name=>palms[1].getObjectByName(name))
const pose=fingers=>{
 bot.exhibit(0,false,0,4,{fingers})
 return digits.map(d=>d.rotation.y)
}
const zero=pose([0,0,0])
for(let i=0;i<3;i++){
 const angles=pose(digits.map((_,j)=>i===j?1:0))
 angles.forEach((a,j)=>assert.equal(a!==zero[j],j===i))
}
bot.configure('W01')
for(let i=0;i<=780;i++){
 bot.pose(handling(i/60));check()
 assert.ok(palms.every(p=>!p.visible)&&claws.every(p=>p.visible))
}
