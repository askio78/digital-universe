// Active components adopted from reviews/zeus-050/design.js (e34c121).
export const decks=[
 {id:'Z',label:'宙斯',x:118,d:1,kw:42,hold:6,battery:4,buffer:12,cool:50,tons:4.8},
 {id:'A',label:'雅典娜',x:146,d:-1,kw:24,hold:4,battery:3,buffer:9,cool:30,tons:3.6}
]
export const study={
 length:14,breadth:6,height:3.6,floor:-1.7,lo:5,hi:11,centre:8,axis:1.2,
 hatch:1.6,door:2.32,lock:2.6,portal:2.2,wall:2.4,pitch:4,radius:.32,
 inner:4.88,outer:2.48,deckway:6.5,bank:9.5,depth:1.2,stroke:1.1,aisle:1.6,
 backup:.8,force:1.5,uneven:1.25
}
export const gates=b=>[b.x-study.pitch,b.x+study.pitch]
