// Nominal geometry in hull metres. The proof values below are configurable
// simulator inputs, not a mass estimate or certified hardware ratings.
export const seatOffset=length=>length*.17
export const jetOffset=width=>width/2-3.05
export const outlet=1.55
export const travel01=46
export const testLimits=Object.freeze({
 seat:1000,frame:1200,trial:1600,trim:0, // kN, kN, kN, m aft of ship centre
 reference:101,match:1,vacuum:.5,drift:.2, // kPa, including 1 s hold
 plumeLength:60,halfAngle:8, // m, degrees, swept +X from each exit plane
 capture:.12 // m of transverse centre error
})
