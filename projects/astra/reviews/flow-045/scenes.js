import {drawSafety} from './safety.js'
import {drawCrew,drawCargo} from './deck.js'
import {drawLab} from './lab.js'
import {drawMap,drawRing} from './overview.js'
export const make=(p,id)=>({map:drawMap,lab:drawLab,cargo:drawCargo,crew:drawCrew,ring:drawRing,safety:drawSafety})[id](p)
