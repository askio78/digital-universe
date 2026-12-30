// Active components adopted from reviews/panorama-210/protection.js (e34c121).
export const bays=[
 {id:'port',code:'P',name:'左窗',x:-6,w:2.40,h:2.57,y:1.635},
 {id:'center',code:'C',name:'中窗',x:0,w:9,h:2.98,y:1.665},
 {id:'star',code:'S',name:'右窗',x:6,w:2.40,h:2.57,y:1.635}
]
export const dtClose=3.6
export const halfDepth=.036
export const lash=.04
export const step=p=>p*p*(3-2*p)
export const slide=(b,sign,i,f)=>{
 const pitch=b.h/6,h=pitch+.044
 const park=b.h/2+lash+h/2
 const closed=(2.5-i)*pitch
 return {x:b.x,y:b.y+sign*(park+(closed-park)*f),z:-.245-.093*i-(i===2&&sign<0?.093:0),w:b.w+.092,h,d:2*halfDepth}
}
export const sheets=b=>[1,-1].flatMap(d=>[0,1,2].map(i=>[d,i]))
