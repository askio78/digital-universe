import assert from 'node:assert/strict'
import {propulsion} from './propulsion.js'
import {engineering,inTunnel} from './engineering.js'
const motor=propulsion(),s=motor.s,eng=engineering(),p={x:524,y:0,z:8}
const wait=n=>{while(n--)motor.tick(.1)}
eng.step(p,120,0)
assert.ok(inTunnel(p)&&p.x>611&&p.x<613.1)
motor.toggle(inTunnel(p));assert.equal(s.phase,'待机')
eng.step(p,524-p.x,0);assert.ok(!inTunnel(p))
motor.toggle(false);wait(16)
assert.equal(s.phase,'预热');assert.equal(s.output,0)
motor.toggle(false);wait(35);assert.equal(s.phase,'待机')
motor.toggle(false);wait(32);assert.equal(s.phase,'点火')
wait(22);assert.equal(s.output,45)
s.target=100;wait(20);assert.equal(s.output,100)
eng.step(p,120,0,true);assert.ok(!inTunnel(p))
motor.toggle(false);wait(23)
assert.ok(s.output===0&&s.heat>0)
motor.toggle(false);assert.equal(s.phase,'冷却')
wait(40);assert.equal(s.phase,'待机')
eng.step(p,20,0);assert.ok(inTunnel(p))
console.log('P3 entry, ignition, throttle, shutdown, afterglow and lockouts OK')
