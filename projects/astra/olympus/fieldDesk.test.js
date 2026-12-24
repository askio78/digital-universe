import assert from 'node:assert/strict'
import {fieldLocation} from './fieldDesk.js'
import {faceStop} from './walkGuide.js'
import {sortie} from './sortie.js'
import {passages} from './passages.js'
import {levels} from './hangars.js'
import {drop} from './cargoDeck.js'

const p={x:286,y:levels[0],z:43.5},boat=sortie(p),area=passages()
for(const y of levels)for(const d of [-1,1]){
 p.y=y;p.z=d*43.5
 assert.equal(fieldLocation(p,boat,true,false).shop,d)
 assert.equal(fieldLocation(p,boat,true,true),null)
 assert.equal(fieldLocation(p,boat,false,false),null)
 p.z=d*46.5
 assert.equal(fieldLocation(p,boat,true,false),null)
}
for(const place of area.places.filter(n=>n.id.endsWith('shop'))){
 const [angle]=faceStop(place)
 // Looking through an actual window between the uprights at x=282 and x=290.
 const at=place.x+(Math.sign(place.z)*46.11-place.z)/Math.tan(angle)
 assert.ok(at>282.61&&at<289.39)
}
Object.assign(p,{x:339.5,y:0,z:-23.95})
assert.ok(fieldLocation(p,boat,true,false).line)
Object.assign(p,{x:304.5,z:9.42})
boat.wing.down=true;boat.wing.depth=drop
assert.equal(fieldLocation(p,boat,true,false),null)
boat.wing.sync(p.x-316,p.z)
assert.ok(fieldLocation(p,boat,true,false).line)
console.log('Field terminals · crew clearance, B1 window, M02 and equipment sightlines OK')
