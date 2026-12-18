import assert from 'node:assert/strict'
import {expression} from './face.js'
import {myrmidon} from './myrmidon.js'
const bot=myrmidon()
const panel=bot.root.getObjectByName('CORE-01 / 表情面屏')
assert.ok(panel.isMesh)
assert.equal(bot.root.getObjectByName('光圈'),undefined)
for(const id of ['B01','T01','L02','L04','W01']){
 bot.configure(id)
 assert.equal(panel,bot.root.getObjectByName(panel.name))
}
assert.equal(expression(.3,{push:.3}).mood,4)
assert.equal(expression(2.8,{push:2.8}).mood,2)
assert.equal(expression(7,{run:true}).mood,3)
assert.equal(expression(13,{run:true}).mood,2)
assert.equal(expression(2.64).blink,1)
for(let choice=1;choice<=5;choice++)assert.equal(expression(2,{choice,run:true}).mood,choice)
