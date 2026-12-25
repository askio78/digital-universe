import test from 'node:test'
import assert from 'node:assert/strict'
import {flowPlant} from './flowPlant.js'
import {initial,decode,encode} from './water.js'
const rows=[[0,15,0],[15,0,0],[0,0,10]].map((sent,i)=>({sent,id:'w'+i,sector:i+2,lane:-1,product:150,...(i?{}:{retired:3})}))
const source=()=>decode(encode({...initial(),ice:12,total:60,r02:rows,loops:[1,8,4],recovered:[0,0,4,0,4,0]}))
function fixture(){
 const noop=()=>{},grid={powered:()=>true,s:{}},pressure={s:{}},drive=[true,true]
 const live={rows:()=>live.state.r02,state:source(),refresh:noop,unchanged:noop,write(){decode(encode(live.state))}}
 const orders={training:{state:source(),rows:()=>orders.training.state.r02},state:{demo:false,jobs:[]},crossing:()=>false,refreshFlow:noop,connectFlow:noop}
 const p=flowPlant(live,orders,grid,pressure,drive,[{},{rotation:{x:0}}],{active:()=>false,duty:()=>false},noop)
 return {p,grid,live,orders,pressure,drive}
}
test('M01 · 停电和读档保位，复电不自签，原批复验',()=>{
 const {p,grid,live}=fixture()
 assert.ok(p.start('proof'));p.advance(12)
 assert.ok(p.start('lab',{kg:4}));p.advance(32)
 grid.powered=()=>false;p.advance(4)
 const bytes=encode(live.state)
 grid.powered=()=>true;p.advance(80)
 assert.equal(encode(live.state),bytes)
 live.state=decode(bytes);assert.equal(p.snapshot().j.hold,'restart')
 assert.ok(!p.resume()&&p.checkAgain());p.advance(12)
 assert.ok(p.resume());p.advance(200)
 assert.equal(p.snapshot().book.stored,3750)
 assert.ok(!p.start('lab'))
})
test('R02 · 演练检漏双关、隔离、转动与复通',()=>{
 const {p,orders,live,drive,pressure}=fixture()
 const s=encode(live.state)
 assert.ok(!p.inject('leak'))
 orders.state.demo=true
 assert.ok(p.start('grey'));p.advance(8);p.inject('leak')
 assert.ok(!p.snapshot().m.valve&&p.checkClean()==='leak')
 assert.ok(!p.checkAgain());p.inject('')
 drive[1]=false;assert.ok(!p.checkAgain())
 drive[1]=true;assert.ok(p.checkAgain())
 pressure.s.id='R02';p.advance(12);assert.ok(!p.resume())
 pressure.s.id='';p.checkAgain();p.advance(12);assert.ok(p.resume())
 p.advance(24);assert.equal(p.snapshot().f.grey.length,1)
 assert.equal(encode(live.state),s)
})
test('独占货轨、工蚁与 E02 互锁',()=>{
 const {p,live,orders}=fixture()
 orders.state.jobs[0]={};assert.ok(!p.start('grey'))
 live.returning=true;assert.ok(!p.start('can'))
 live.returning=false;assert.ok(p.start('can')&&live.flowCargo)
 p.advance(20);p.hold();p.advance(100);assert.equal(p.snapshot().t,20)
 p.checkAgain();p.advance(12);p.resume();p.advance(47)
 assert.equal(live.flowCargo,false)
 assert.equal(p.snapshot().f.moves.length,1)
})
