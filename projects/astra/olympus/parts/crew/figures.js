// Active components adopted from reviews/crew-048/people.js (e34c121).
import {T,C,group,box,ball,tube,title} from '../model/primitives.js'
import {roster,palette,depts} from './roster.js'
const dark=0x142335, joint=0x3e5162, seal=0x273440, trim=0xf67b32
function oval(p,c,x,y,z,a,b,d){
 const n=ball(p,c,[x,y,z],1);n.scale.set(a,b,d);return n
}
function segment(p,c,y,w,h,d,r=.045){
 const g=new T.CapsuleGeometry(r,Math.max(.002,h-2*r),4,12)
 const n=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.62,metalness:.12}))
 n.position.y=y;n.scale.set(w/(r*2),1,d/(r*2));p.add(n);return n
}
// Metres. Both fitted cuts share a hip/shoulder/elbow/knee hierarchy.
export function person(g,i=0,style=0,detail=true){
 const r=roster[i],f=r.sex==='女',eva=style===2,civ=style===3,work=style===1
 const cloth=civ?0x506c7d:work?0x374857:0xe2e9ed,dept=palette[r.dept],skin=[0xe4ae89,0xb87b54,0xe5b292,0xb47a55,0xc98c6c,0x814933,0xac6947,0xdca37d,0xf1bc97,0xdba27f,0xbe855a,0xe1ad8d][i]
 const root=group(g),hip=group(root,0,.94),body=group(hip),joints=[]
 const u=eva?1.19:1,sw=(f?.193:.214)*u
 const k=r.cm/176
 root.scale.setScalar(k)
 oval(hip,joint,0,.004,0,.177*u,.131,.127*u)
 segment(body,cloth,.222,(f?.326:.365)*u,.418,.233*u,.081)
 segment(body,cloth,.365,(f?.385:.435)*u,.272,.251*u,.092)
 oval(body,dark,0,.076,0,.185*u,.052,.14*u)
 box(body,trim,0,.076,.139*u,.095,.042,.02)
 box(body,seal,0,.268,.123*u,.017,.32,.015)
 if(!civ)for(const s of [-1,1]){
  const v=box(body,work?trim:joint,s*.132*u,.356,.094*u,.034,.228,.045);v.rotation.z=-s*.19
  box(body,trim,s*.106*u,.175,.111*u,.086,.015,.028)
  box(hip,seal,s*.168*u,.018,0,.043,.08,.09)
 }
 const head=group(body,0,.55)
 tube(head,skin,[0,-.099,0],[0,.012,0],.068)
 tube(head,seal,[0,-.075,0],[0,-.04,0],eva?.158:.093)
 tube(head,trim,[0,-.055,0],[0,-.046,0],eva?.161:.098)
 if(eva){
  oval(head,cloth,0,.105,0,.175,.184,.179)
  oval(head,dark,0,.106,.058,.162,.148,.151)
  oval(head,0x305d79,0,.105,.099,.149,.124,.122)
  for(const s of [-1,1])tube(head,trim,[.153*s,.094,0],[.187*s,.094,0],.062)
  tube(head,0xb9eeff,[-.09,.165,.181],[-.023,.168,.205],.005,true)
  box(body,dark,0,.308,-.214,.356,.46,.219)
  box(body,cloth,0,.289,-.32,.28,.36,.05)
  box(body,trim,0,.344,-.348,.28,.027,.02)
  for(const s of [-1,1])tube(body,joint,[s*.131,.12,-.271],[s*.131,.5,-.271],.056)
 }else{
  const hair=[0x27222c,0x30201c,0x271e22,0x19171a,0x855338,0x1b161a,0x22171b,0x57301e,0xa07242,0x171826,0x492623,0x6c4325][i]
  oval(head,skin,0,.124,0,.099,.126,.106)
  oval(head,skin,0,.076,.021,.085,.08,.089)
  oval(head,hair,0,.169,-.017,.106,.099,.112)
  oval(head,hair,0,.126,-.049,.102,.09,.073)
  if(r.hair==='短卷')for(let j=0;j<11;j++)oval(head,hair,.085*Math.sin(j*.57),.209+.015*(j%2),.078*Math.cos(j*.57)-.014,.034,.039,.034)
  if([3,4,6,11].includes(i))oval(head,hair,0,.037,.035,.082,.048,.073)
  if([4,7,10].includes(i))for(let s of [-1,1]){
   box(head,0x3a474e,s*.041,.111,.108,.076,.035,.006)
   box(head,0x678ba0,s*.041,.111,.114,.066,.026,.006)
  }
  if(r.hair==='束发')oval(head,hair,0,.15,-.149,.062,.064,.064)
  for(const s of [-1,1]){
   oval(head,skin,.095*s,.094,0,.016,.028,.016)
   if(detail){
    oval(head,dark,.039*s,.108,.101,.009,.006,.004)
    tube(head,hair,[.025*s,.126,.105],[.056*s,.125,.09],.004)
    box(head,dark,s*.109,.1,-.002,.013,.036,.026)
   }
  }
  if(detail){
   oval(head,skin,0,.083,.107,.012,.016,.012)
   tube(head,0x79473b,[-.017,.047,.101],[.017,.047,.101],.003)
   if(work){box(head,0x35495a,0,.112,.109,.187,.047,.018);box(head,0x83cfe2,0,.122,.119,.167,.005,.004)}
  }
 }
 for(const s of [-1,1]){
  const shoulder=group(body,s*sw,.405,0),elbow=group(shoulder,0,-.295),leg=group(hip,s*.094,0),knee=group(leg,0,-.429)
  const legC=civ?0x253647:eva?cloth:joint
  segment(shoulder,cloth,-.116,.125*u,.347,.139*u)
  oval(shoulder,dept,0,-.046,0,.074*u,.071,.084*u)
  if(detail)title(shoulder,depts[r.dept].slice(0,2),[0,-.044,.084*u],.082,.033,'#0c1a29','#f2f8ff')
  oval(elbow,seal,0,0,0,.063*u,.065,.064*u)
  segment(elbow,cloth,-.139,.114*u,.237,.12*u)
  tube(elbow,trim,[0,-.25,0],[0,-.222,0],.058*u)
  oval(elbow,work||eva?dark:skin,0,-.302,.012,.048*u,.077,.053*u)
  segment(leg,legC,-.205,.178,.483,.201)
  oval(knee,seal,0,0,.016,.085,.093,.096)
  segment(knee,legC,-.193,.15,.391,.165)
  if(!civ){
   box(leg,work?0x677b86:seal,.075*s,-.24,0,.048,.133,.122)
   tube(knee,trim,[0,-.286,0],[0,-.259,0],.081)
   box(knee,eva?C.white:0x566875,0,.004,.096,.11,.1,.037)
  }
  oval(knee,dark,0,-.435,.037,.079,.073,.136)
  box(knee,0x151c24,0,-.491,.037,.148,.039,.238)
  joints.push({s,shoulder,elbow,leg,knee})
 }
 if(detail){
  const z=.127*u
  title(body,'△',[.058,.365,z+.005],.054,.047,'#172b43','#ffb16a')
  title(body,r.id,[.058,.305,z+.005],.08,.028)
  title(body,r.name.split('·')[0],[-.062,.337,z+.007],.103,.031)
  if(eva)title(body,r.id,[0,.253,-.349],.161,.069,'#152136','#eef5ff',[0,Math.PI,0])
 }
 function pose(move='stand',t=0){
  const sit=move==='sit',walk=move==='walk',use=move==='use',p=Math.sin(t)
  hip.position.y=sit?.526:.94+(walk?.025*Math.abs(p):0)
  body.rotation.x=use?.135:walk?.045:0;head.rotation.y=use?-.17:0
  for(const {s,shoulder,elbow,leg,knee} of joints){
   elbow.rotation.z=0;head.rotation.x=0;shoulder.rotation.z=s*(eva?.215:.152)
   shoulder.rotation.x=use?-.69+s*.11*p:sit?-.51:walk?s*p*.37:-.08
   elbow.rotation.x=use?-1.006+.11*s*p:sit?-.86:walk?-.44:-.145
   leg.rotation.x=sit?-1.568:walk?-.47*s*p:0
   knee.rotation.x=sit?1.568:walk?.53*Math.max(0,-Math.cos(t)*s):0
  }
 }
 pose()
 function greet(t){
  const v=Math.max(0,Math.min(1,t*2,(3.15-t)*2))
  if(!v)return
  const arm=joints[0]
  arm.shoulder.rotation.z-=v*1.09
  arm.elbow.rotation.z=-v*(1.47+.35*Math.sin(t*7.7))
  head.rotation.x=.11*v
 }
 return {root,pose,greet,head,body,joints}
}
