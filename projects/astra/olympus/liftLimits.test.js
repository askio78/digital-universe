import test from 'node:test'
import assert from 'node:assert/strict'
import {site06,clearance06,motion06,seconds06,rating06 as c,energy06,runout06} from './liftLimits.js'
import {profile} from './shaftLimits.js'
test('06 · 四梯双层，满载、偏心、门叶、平层与制动极限',()=>{
 for(const d of [1,-1])for(const i of [0,1])for(const y of [28.5,41.5]){
  const m=site06(d,i,y),g=clearance06(m)
  assert(g.ok&&g.parallel<0&&g.end<0&&Math.abs(g.stop-.13725)<1e-8&&g.reserve>.14)
  assert.equal(m.center,i?4.08:4.4)
  assert(clearance06(m,{offset:-.04,level:.008,sill:.004}).ok)
  for(const invalid of [{kg:451},{kg:NaN},{offset:.041},{offset:-.07},{level:.009},{sill:.008,level:-.006},
   {speed:.46},{delay:.126},{brake:1.249},{speed:-1},{level:Infinity}])assert(!clearance06(m,invalid).ok)
  assert(!clearance06(m,{}, {...profile,side:2.34}).ok)
  const r=energy06(y);assert(r.ok&&r.wh+c.protected<c.capacity)
  for(const dir of [1,-1]){
   const T=seconds06(y)
   for(let t=0;t<T;t+=.025){
    const a=motion06(0,y*dir,t,T),b=motion06(0,y*dir,t+.025,T)
    assert(Math.abs(a.speed)<=c.travel+1e-8&&Math.abs(b.speed-a.speed)<=.025001)
    assert(runout06(a.speed)<=1.24001)
   }
  }
 }
 assert.throws(()=>site06(-1,2,1))
 assert(!energy06(41.5,451).ok)
 assert(!energy06(41.5,450,{...c,capacity:400,protected:80}).ok)
})
