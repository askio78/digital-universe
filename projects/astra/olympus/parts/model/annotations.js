// Active components adopted from reviews/hades-043/illustration.js (e34c121).
import * as T from 'three'
import {group} from './structure.js'
const dot=new T.SphereGeometry(1,10,8), unit=new T.BoxGeometry(1,1,1), edges=new T.EdgesGeometry(unit)
export function mark(p,c,pos,r,name='',opacity=.96){
 const m=new T.Mesh(dot,new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthTest:false,depthWrite:false}))
 m.position.set(...pos);m.scale.setScalar(r);m.renderOrder=8;m.name=name;p.add(m);return m
}
export function volume(p,box,c,alpha=.12,over=false){
 const g=group(p,'安装包络')
 g.position.set(...box.slice(0,3));g.scale.set(...box.slice(3,6))
 const settings={color:c,transparent:true,depthWrite:false,depthTest:!over}
 if(alpha>0){
  const h=new T.Mesh(unit,new T.MeshBasicMaterial({...settings,opacity:alpha}))
  h.renderOrder=1;g.add(h)
 }
 const e=new T.LineSegments(edges,new T.LineBasicMaterial({...settings,opacity:Math.min(.84,alpha*1.8+.45)}))
 e.renderOrder=3;g.add(e)
 return g
}
