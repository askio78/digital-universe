import assert from 'node:assert/strict'
import {clearFloor,stations,surfaceLevel,midStair,aftStair} from './flagFloor.js'
import {walkable,clearLane} from './flagDeck.js'
import {liftState,TOP} from './lift.js'
import {passages} from './passages.js'
import {pathsTo,nextLeg} from './pathfinder.js'

// The full inboard hall before the two movable pressure doors. Do not count
// the spaces below the shutters or the car wells as part of this deck.
const K=50,W=720,H=760,N=W*H,bits=new Uint8Array(N),level=new Float64Array(N)
const flood=new Int32Array(N)
let legal=0,cliff=0,links=0
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const u=(i-W/2)/K,v=j/K,n=i+j*W
 if(!clearFloor(u,v))continue
 bits[n]=1;level[n]=surfaceLevel(u,v);legal++
 for(const k of [n-1,n-W])if(bits[k]){
  cliff=Math.max(cliff,Math.abs(level[n]-level[k]));links++
 }
}
const seed=14.9*K*W+W/2
assert.equal(bits[seed],1)
let tail=1
flood[0]=seed;bits[seed]=0
for(let i=0;i<tail;i++){
 const n=flood[i]
 for(const j of [n-W,n+W,n-1,n+1])if(bits[j]){
  bits[j]=0;flood[tail++]=j
 }
}
assert.equal(tail,legal)
assert.ok(cliff<=.170001&&cliff>.1699)
assert.ok(legal>240000)
console.log('D++ connectivity',{cells:N,legal,links,cliff,area:legal/K/K,regions:1})
for(const t of [midStair,aftStair])for(let j=0;j<t.n;j++){
 const v=t.start+(j+.5)*(t.end-t.start)/t.n
 for(const d of [-1,1])assert.ok(Math.abs(surfaceLevel(t.u*d,v)-t.low-(t.high-t.low)*(j+1)/t.n)<1e-6)
}
for(const s of stations){
 assert.ok(!clearFloor(s.x,s.z),s.code)
 const near=Array.from({length:64},(_,j)=>j*Math.PI/32)
 assert.ok(near.some(t=>clearFloor(s.x+.99*Math.sin(t),s.z+.99*Math.cos(t))),s.code)
}
// Hold the controller against the edge instead of following a route centre.
const lift=liftState(),p=lift.s
lift.deck((x,z)=>walkable(x,z,{valid:()=>false}))
function begin(u,v){Object.assign(p,{x:79+v,z:-u,y:TOP,target:TOP})}
for(const d of [-1,1]){
 begin(4.70*d,14.10)
 lift.step(.1,-5.42,0)
 assert.ok(Math.abs(p.x-87.68)<1e-6)
 lift.step(.1,0,4.70*d)
 assert.ok(Math.abs(p.z)<1e-6)
 lift.step(.1,-5.99,0)
 assert.ok(Math.abs(p.x-81.69)<1e-6)
 lift.step(.1,-4,0);assert.ok(p.x>=81.55)
 begin(4.70*d,13.01);lift.step(.1,0,4*d);assert.ok(Math.abs(p.z)>4.2)
 begin(6.42*d,9);lift.step(.1,0,-5*d);assert.ok(Math.abs(p.z)<6.9)
 begin(0,8.68);lift.step(.1,5,0);assert.ok(p.x<88.14)
}
const graph=passages(undefined,undefined,true,true,true),back=pathsTo(graph,'upper')
for(const {from:a,to:b} of graph.segments){
 if(a.plane!=='bridge'||Math.max(a.x,b.x)>94.24)continue
 assert.ok(clearLane(a,b)&&clearLane(b,a),a.id+' / '+b.id)
}
// Validate rejoining the marked routes from arbitrary off-path positions.
let joins=0
for(let j=7;j<=126;j++)for(let i=-57;i<=57;i++){
 const u=i*.12,v=j*.12
 if(!clearFloor(u,v))continue
 const p={x:v+79,z:-u,plane:'bridge'},move=nextLeg(graph,back,p)
 assert.ok(move?.leg&&clearLane(p,move.leg.to),'no clear return '+[u,v])
 joins++
}
console.log('16 workstations, direct movement, both rails, all marked links and off-path returns',joins)
