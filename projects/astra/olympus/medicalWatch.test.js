import test from 'node:test'
import assert from 'node:assert/strict'
import {dutyBoard} from './medicalWatch.js'
import {start} from './gaiaCrew.js'
test('G11 带教、错答重考、禁止自签、休息禁派与丙班接收',()=>{
 let h=9
 const crew={list:Array.from({length:12},(_,i)=>({i,id:'room'+(i+2)}))}
 const d=dutyBoard(crew,()=>h*3600-start)
 assert(!d.qualified(10)&&!d.certify('G11')&&!d.answer(1))
 // G11 sleeps until 14:00. No training while asleep.
 h=15;assert(d.answer(0)&&!d.answer(0)&&!d.s.progress)
 assert(d.answer(0)&&d.answer(1)&&d.answer(0)&&!d.certify('G11')&&d.certify('G08')&&d.qualified(10))
 h=9;d.advance(1800,[3,6,7]);assert(!d.eligible(3))
 h=9.5;d.advance(1800,[]);assert(d.s.rest[3]===1800)
 h=10;d.advance(28800,[]);assert(d.s.sleep[3]===28800&&!d.eligible(3))
 h=16;d.advance(8100,[7]);assert(d.s.debt[7]===8100)
 h=18;assert(d.eligible(3));d.advance(3600,[3])
 h=19;d.advance(4500,[]);assert(d.s.debt[3]===0&&d.s.debt[7]===0)
 assert.equal(d.s.rest[3],5400);assert.equal(d.s.rest[7],8100)
})
