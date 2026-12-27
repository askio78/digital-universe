import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sections,portSections} from './atlas.js'
import {passages} from './passages.js'
import {sectionStops,worldPoint,passageLines} from './passagePlot.js'
import {fittings} from './portTransit.js'
import {riseOptions} from './harbour.js'
import {bayAt} from './hangars.js'

const html=readFileSync(new URL('index.html',import.meta.url),'utf8')
const travel=html.split('<section id="travel"')[1].split('</section>')[0]
assert.match(travel,/id="walkDestinations"/)
assert.match(travel,/id="allowJump"/)
assert.doesNotMatch(travel,/id="routeChoices"/)
assert.match(html,/id="walkReturn">返程/)
assert.match(html,/id="routeBack">全舰规划/)
assert.match(html,/id="routeChoices"><button data-value="A"/)
for(const rise of riseOptions){
 const fit=fittings(rise),map=passages(fit,bayAt('HL-08'),true,true)
 for(const [name] of [...sections,...portSections(fit)]){
  const id=sectionStops[name]
  assert.ok(map.nodes.get(id)?.name,name+' 未登记人员入口')
 }
 const lines=passageLines(map)
 assert.equal(lines.length,Array.from(map.nodes.values()).reduce((sum,n)=>sum+n.edges.length,0)/2)
 for(const {points,a,b} of lines){
  assert.ok(points.flat().every(Number.isFinite))
  for(const [i,n] of [[0,a],[-1,b]]){
   const expected=worldPoint(n,fit)
   assert.ok(points.at(i).every((x,j)=>Math.abs(expected[j]-x)<1e-4),a.id+' / '+b.id)
  }
 }
 assert.deepEqual(worldPoint(map.nodes.get('EX-01'),fit),[358.5,41.5,60])
 assert.equal(worldPoint(map.nodes.get('ship0'),fit)[1],fit.sites.ship0[1])
}
console.log('Crew passage plan · all sections, rig datums, overlays and controls OK')
