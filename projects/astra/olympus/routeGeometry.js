// Distances use a single unrolled deck plane. Never infer a connection across decks.
import {prefix} from './hangars.js'

export const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const deckId=(d,y)=>prefix(d)+y
export const cabinPlane=stop=>stop==='axis'?'axis':'port-'+stop
