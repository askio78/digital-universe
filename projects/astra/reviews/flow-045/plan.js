// Detached study only. Everything except unfolded deck details is in hull metres.
import {socket} from '../../olympus/receiving.js'
import {speed} from '../../olympus/rotation.js'
import {collarX,radius,labs,pump,lengthOf,pipeNetwork} from '../../olympus/poseidon.js'
import {pilot,volumes,takeoff} from '../../olympus/pilotSpec.js'
import {points} from '../../olympus/crossLine.js'
import {cabinets,ringPoint} from '../../olympus/returnRoutes.js'
import {routePoints} from '../poseidon-044/plan.js'
import {spaces} from '../hades-043/plan.js'
export {pilot,points,takeoff,volumes,labs,pump,lengthOf,speed,spaces,ringPoint}
export const hub=431, wet=collarX(hub,0), dry=collarX(hub,2)
export const flange={clean:wet,waste:dry, pitch:dry-wet,old:radius,axis:6.20,inner:6.55,
 seal:7.15,outer:7.78,width:.46,stroke:1.45,turn:2*Math.PI/speed}
// Keep the old oxygen station free. Move the future reclaimed-water allowance off the leak monitor.
export const spareSeats=[{k:4,x:collarX(hub,4)},{k:1,x:collarX(hub,6)}]
export const joint=[326.6,-6.9,-23.6]
export const branch=[cabinets.M01,[285.2,-3.05,-26.22],[285.2,-3.05,-24.72],
 [326.6,-3.05,-24.72],[326.6,-6.9,-24.72],joint]
export const former=pipeNetwork().find(p=>p.k===3&&p.mode==='plan').pts
export const clean=[[wet,7.15,0],[wet,3.8,0],[wet,3.8,-1.8],[413,3.8,-1.8],[398,3.8,-1.8],
 [392.6,3.8,-1.8],[392.6,3.8,-26.54],[392.6,2.24,-26.54]]
export const grey=[[dry,-7.15,0],[dry,-3.22,0],[dry,-3.22,1.8],[413,-3.22,1.8],[398,-3.22,1.8],
 [320.6,-3.22,1.8],[320.6,-3.22,4.1],[320.6,-8.9,4.1]]
// Axis sleeves and intentional terminals are assessed separately from clear runs.
export const pipeWidths={branch:.36,clean:.30,grey:.32}
export const busy={branch:[0,4],clean:[0,3,5,6],grey:[0,3,6]}
export const junction=[326.6,-6.9,-23.6,1.4,.68,.8]
export const labSkid=[288.1,-3.05,-24.72,2.36,.69,.80]
export const skidOut=[288.1,-3.65,-24.72,2.36,1.89,.80]
export const receiver=[320.6,-8.9,4.1,1.7,1.35,1.65]
export const returnPort=[322.6,-8.9,3.1,1.6,1.35,1.65]
// Stay inside the fixed truss to X 442, then rise outside its aft end.
export const rejectedRisers=[439.65,440.65]
// The installed deck uses local height, not arc, for the 2.24 m ceiling header.
// Lower local height means a larger radius. Tie in at the header, clear of the loading aisle.
export const upperPort=[pump[0],0,100-2.24]
export const cleanTurn=[[wet,0,7.15],[wet,0,11.2],[443.9,0,11.2],[443.9,0,94.8],[440.09,0,94.8],upperPort]
export const greyTurn=[[dry,0,7.15],[dry,0,10],[445,0,10],[445,0,80],
 [445,-5.32,80],[445,-5.32,94.8],[428.46,-5.32,94.8],[428.46,-4,94.8],labs[0]]
export const turn=(p,t)=>[p[0],p[1]*Math.cos(t)-p[2]*Math.sin(t),p[1]*Math.sin(t)+p[2]*Math.cos(t)]
export const runs={branch,clean,grey,cleanTurn,greyTurn}
export const walks=[
 ['room1','P01'],['S01','labWater'],['labWater','shopWater'],['shopWater','B1'],['B1','E02'],
 ['E02','depot'],['depot','rack4'],['E02','labWater'],['labWater','room1']
].map(([a,b])=>({a,b,...routePoints(a,b),reverse:routePoints(b,a)?.cost}))
export const nameOf={room1:'A01',P01:'P01',S01:'S01',labWater:'M01',shopWater:'M02',B1:'LC-01',E02:'E02',depot:'W05',rack4:'S04'}
export const metres=a=>lengthOf(a).toFixed(2)+' m'

// W05 detail uses the installed unfolded deck frame (arc, height, 100 + transverse).
export const handling={
  can:[[0,1.235,109.09],[0,.49,109.09],[-.82,.49,109.09],[-.82,.49,108.165],[-.82,2.66,108.165],[-3.12,2.66,108.165],[-3.12,2.66,113.1]],
  residue:[socket(4,2,0).toArray(),[1.386,.623,109.98],[1.386,.623,111.53],[1.386,2.66,111.53],[4.46,2.66,111.53],[4.46,2.66,113.1]],
  work:[-3.6,-.55,104.34,2.4,2.32,1.32],shift:[3.6,-.55,104.34,2.4,2.32,1.32],
  lane:[0,-.55,106,14,2.32,1.80],
  wait:[-2.15,-.52,101.35,1.65,2.32,1.60]
}
// Vertical travel crosses the deckhead. Fixed hoist structure stays above the robot rail.
export const portals={can:[-.82,1.83,108.165,.60,.54,.60],residue:[1.386,1.83,111.53,.62,.54,.62]}
export const reserveHome={path:3.6,rooms:8,crew:12,owner:1,band:12,front:12,end:60}
