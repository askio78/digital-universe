import test from 'node:test'
import assert from 'node:assert/strict'
import {duration,remaining} from './forePower.js'
import {bayControl} from './zeusBays.js'
import {prometheus} from './prometheus.js'
import {pressure} from './pressure.js'
import {fittings} from './portTransit.js'
function rig(){
 const grid=prometheus(),dc=pressure(fittings(),true),c=dc.cores=bayControl(dc,grid)
 return {grid,c,p:c.power,z:c.bays[0],a:c.bays[1]}
}
test('New independent island vs the two main pumps, pump stall and blackout',()=>{
 const {grid,c,p,a,z}=rig()
 assert.deepEqual([duration(z),duration(a),remaining(a.short)],[1920,3600,3510])
 grid.fault(0);grid.fault(1);assert.equal(grid.pumps(),0)
 c.advance(1921)
 assert.equal(a.mode,'保安');assert.equal(z.mode,'断电')
 assert.equal(duration(a),1679)
 assert(p.command(1,'loop'));c.advance(.1);assert.equal(a.mode,'断电')
 const left=a.cell;assert(p.command(1,'loop'));c.advance(1);assert(a.cell<left)
 assert(!c.recover(a));assert(p.low())
})
test('State of charge, heat and cycles, never stack the old 2,160 seconds',()=>{
 const {a,z,c,grid}=rig()
 a.cell*=.5;z.cell*=.5
 assert.deepEqual([duration(z),duration(a)],[960,1800])
 a.heat=.65*a.buffer
 assert.equal(duration(a),1312)
 a.cell=.096;assert.equal(duration(a),72)
 c.assist(1,'oxygen');c.assist(1,'receiver');c.assist(1,'arm')
 assert(c.assist(1,'six'))
 c.advance(270);assert.equal(remaining(a.short),3420)
 assert(Math.abs(a.cell-(.096+270*.9/3600))<1e-7)
 const t=duration(a);grid.trip();c.advance(t);c.advance(1);assert.equal(a.mode,'断电')
})
for(const i of [0,1])test('Separate feeder and fibre '+i+', retained trips, no automatic return',()=>{
 const {p,c}=rig(),a=c.bays[i],other=c.bays[1-i]
 assert(p.command(i,'fire'));c.advance(1)
 assert(p.data(1-i)&&!p.data(i)&&p.abnormal())
 assert.equal(c.demand()[a.feed],0);assert.equal(other.mode,'运行')
 assert.equal(a.mode,'保安')
 assert(!p.command(i,'test')&&!p.command(i,'fuse')&&!p.command(i,'optic'))
 assert(p.command(i,'fight'));c.advance(17);assert(!p.command(i,'test'))
 c.advance(2);assert(p.command(i,'test'));assert(!p.data(i))
 assert(p.command(i,'optic')&&p.command(i,'fuse'));c.advance(20)
 assert(a.trip);assert(c.recover(a));c.advance(1)
 assert.equal(a.mode,'运行')
 p.command(0,'optic');p.command(1,'optic')
 assert(!p.data(0)&&!p.data(1)&&p.abnormal())
})
