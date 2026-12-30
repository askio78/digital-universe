// Only transient input, camera and presentation state. Device, inventory and crew
// state belongs to the live ship and is never re-created when a view is opened.
import {Vector3,MathUtils} from 'three'

export const $=id=>document.getElementById(id)
export const v=(...args)=>new Vector3(...args)
export const clamp=MathUtils.clamp

export function createSession(){
 const keys=new Set()
 const controls={held:0,slide:0,vertical:0,drag:undefined,touchStart:undefined}
 const travelState={
  loadingEntry:true,inside:false,seated:false,deck:undefined,
  circuit:null,arrivalLook:null,onFloor:false,nearWater:-1
 }
 const cameraState={
  yaw:undefined,pitch:undefined,cockpit:false,panorama:false,tailCam:false,
  tailYaw:0,tailPitch:0,tailZoom:1
 }
 const screenState={
  stage:4,mode:'all',turn:true,awake:0,frameDue:true,exportView:null,
  labDetail:false,checked:0,showMap:true
 }
 function release(){
  controls.slide=0
  controls.vertical=0
  keys.clear()
  controls.held=0
  controls.drag=null
 }
 return {controls,keys,release,travelState,cameraState,screenState}
}
