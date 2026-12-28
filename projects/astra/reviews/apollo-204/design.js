// Review only. Numbers below are comparison points, not active ship ratings.
import {service,budget,need,minFeed} from '../life-203/design.js'
export {service,budget,need,minFeed}
export const X=479,F=458.5,A=499.5,Z=51,root=62,H=34,pitch=6.8,leaves=8,skin=44
export const sides=[1,-1],area=4*10*6*leaves,net=.28,eachMW=3.2,stock=1200
export const pod=d=>[X,0,Z*d,46,18,20]
export const sleeve=(x,d)=>[x,0,23*d,3.2,3.7,42]
export const sweep=d=>[X,37.5,89*d,45,9,56]
export const pedestal=d=>[X,21.5,56*d,18,26,14]
export const solar=(au=1,theta=0,shade=0,n=2)=>area*1361*net*n*Math.max(0,Math.cos(theta*Math.PI/180))*(1-shade)/au**2/1e6
export function folds(d,p){
 const a=(1-p/100)*78*Math.PI/180,dy=pitch*Math.sin(a),dz=d*pitch*Math.cos(a)
 return Array.from({length:leaves},(_,i)=>({x:X,y:H+dy/2,z:d*root+(i+.5)*dz,rotation:(i%2?1:-1)*d*a,tip:[X,H+(i%2?0:dy),d*root+(i+1)*dz]}))
}
// Metered net GJe. Keep the last 48 h exclusively on the old ordinary stock.
// No battery, emergency plant or shore credit. No overlap with G1/G2 fuel.
export const scenarios=['现役','单翼','双翼','单舱','双舱']
export function ledger(k,h=216){
 const first=Math.min(h,168)*3.6,total=h*3.6*service,n=Math.max(0,k-2)
 const light=k===1||k===2?solar(1,0,0,k):0
 const aux=Math.min(first*Math.min(service,light+n*eachMW),light?Infinity:n*stock)
 const old=budget/1000,used=Math.min(old,total-aux)
 return {total,aux,used,left:old-used,apLeft:n?n*stock-aux:0,missing:Math.max(0,total-aux-old)}
}
export const fmt=(x,p=2)=>x.toFixed(p)
export function route(k,d){
 const exit=k===1?A:F
 const pts=[[479,0,44*d],[exit,0,44*d],[exit,0,0],[524,0,0]]
 return k===2?pts.slice(0,1).concat([[475,0,44*d]]):pts
}
