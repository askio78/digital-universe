// Compose one ship. Event closures resolve later stations when used, never during import.
import {createSession,$} from './runtime/session.js'
import {createAssembly} from './runtime/assembly.js'
import {bindModelExport} from './runtime/modelExport.js'
import {createTransit} from './runtime/transit.js'
import {bindFreight} from './runtime/freight.js'
import {bindInput} from './runtime/input.js'
import {createPortView} from './runtime/portView.js'
import {createStations} from './runtime/stations.js'
import {createMovement} from './runtime/motion.js'
import {createWalk} from './runtime/walking.js'
import {loadScene} from './runtime/links.js'
import {createFrameLoop} from './runtime/loop.js'
import '../workbench/space.js'

const session=createSession()
const late=Object.freeze({
 get transit(){return transit},
 get freight(){return freight},
 get stations(){return stations},
 get bindings(){return bindings},
 get walking(){return walking}
})
const assembly=createAssembly(session,late)
bindModelExport(session,assembly,late)
const transit=createTransit(session,assembly,late)
const freight=bindFreight(session,assembly,transit,late)
const bindings=bindInput(session,assembly,transit,freight,late)
const portView=createPortView(session,assembly,transit,freight)
const stations=createStations(session,assembly,transit,freight)
const motion=createMovement(session,assembly,transit,freight,stations)
const walking=createWalk(session,assembly,transit,freight,bindings,portView,stations,motion)
loadScene(session,assembly,transit,freight,stations)
const {animate:drawFrame,armour}=createFrameLoop(session,assembly,transit,freight,bindings,stations,walking)
const {travelState,cameraState}=session
const {chooseRoute}=transit
const {flagDesk,nav}=stations

function animate(now){
 requestAnimationFrame(animate)
 drawFrame(now)
}
requestAnimationFrame(animate)
armour.start(location.hash)
if(location.hash.startsWith('#flagship'))flagDesk.show(location.hash.split('/')[1]||'capt')
if(location.hash==='#jet'){$('antVisit').click();$('jetBase').click()}
if(location.hash==='#legs'){$('antVisit').click();$('legBase').click()}
if(location.hash==='#biped'){$('antVisit').click();$('twoBase').click()}
if(location.hash==='#face'){$('antVisit').click();$('portrait').click()}
if(location.hash==='#forge'){$('antVisit').click();$('forgeOpen').click()}
if(location.hash==='#arms'){$('antVisit').click();$('wave').click();document.querySelector('[data-group=gestures]').click()}
if(location.hash==='#cargo'){$('supplyVisit').click();$('supplyNav').lastElementChild.click()}
$('returnDemo').onclick=()=>{
 $('supplyVisit').click();$('supplyNav').lastElementChild.click()
 $('qcNext').dataset.route='#backhaul';$('qcNext').click()
}
if(['#backhaul','#returnCar','#backhaulOre','#qc','#isolate','#ice','#ore','#waterRun','#oreRun','#keel','#keelOre','#sync','#syncOre','#warehouse','#warehouseOre'].includes(location.hash)){
 $('supplyVisit').click();$('supplyNav').lastElementChild.click()
 $('qcNext').dataset.route=location.hash;$('qcNext').click()
}

travelState.loadingEntry=false
if(travelState.inside&&location.hash&&!location.hash.startsWith('#walk/')&&location.hash!=='#aboard')nav.markQuick()
if(['#aboard','#stations'].includes(location.hash)||location.hash.startsWith('#walk/')){
 $('enter').click()
 if(location.hash==='#stations'){cameraState.yaw=.08;cameraState.pitch=0;$('travelKey').click();$('padsAll').click()}
 else if(location.hash==='#aboard')$('travelKey').click()
 else chooseRoute(location.hash.slice(6))
}
