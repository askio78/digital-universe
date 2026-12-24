#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#include <vector>
using namespace std;
struct P{
 double x,y,z;
 P operator+(P a)const{return {x+a.x,y+a.y,z+a.z};}
 P operator-(P a)const{return {x-a.x,y-a.y,z-a.z};}
 P operator*(double k)const{return {x*k,y*k,z*k};}
 double dot(P a)const{return x*a.x+y*a.y+z*a.z;}
 P cross(P a)const{return {y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 double r()const{return dot(*this);}
 double operator[](int i)const{return i==0?x:i==1?y:z;}
};
P low(P a,P b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
P high(P a,P b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct T{P v[3],a,b,c;};
struct node{
 P a,b;
 node *l=0,*r=0;T *s,*e;
 node(T *p,T *q):s(p),e(q){
 a=s->a;b=s->b;
 for(T *t=p+1;t<q;t++){a=low(a,t->a);b=high(b,t->b);}
 if(q-p>5){
 int dim=0;P d=b-a;
 if(d.y>d.x)dim=1;if(d[dim]<d.z)dim=2;
 T *m=p+(q-p)/2;
 nth_element(p,m,q,[&](const T& x,const T&y){return x.c[dim]<y.c[dim];});
 l=new node(p,m);r=new node(m,q);
 }
 }
 ~node(){delete l;delete r;}
};
struct Res{
 double best=1e100;
 P pa{},pb{};
 double gap2(P a,P b,P c,P d){return high({},high(a-d,c-b)).r();}
 void add(P p,P q,bool swap=false){
 double d=(p-q).r();
 if(d<best){best=d;pa=swap?q:p;pb=swap?p:q;}
 }
 bool inside(P p,P a,P b,P c,P n){
  return (b-a).cross(p-a).dot(n)>=-1e-13&&(c-b).cross(p-b).dot(n)>=-1e-13&&(a-c).cross(p-c).dot(n)>=-1e-13;
 }
 void face(T&t,T&u,bool swap){
 P a=u.v[0],b=u.v[1],c=u.v[2],n=(b-a).cross(c-a);
 if(n.r()<1e-23)return;
 for(int i=0;i<3;i++){
  P p=t.v[i],r=t.v[(i+1)%3];
  double d=(p-a).dot(n),e=(r-a).dot(n);
  P q=p-n*(d/n.r());
  if(inside(q,a,b,c,n))add(p,q,swap);
  if(d*e<0){P k=p+(r-p)*(d/(d-e));if(inside(k,a,b,c,n))add(k,k);}
 }
 }
 void edge(P p,P a,P b,bool swap){
 P u=b-a;
 double t=u.r()<1e-23?0:clamp((p-a).dot(u)/u.r(),0.,1.);
 add(p,a+u*t,swap);
 }
 void pair(T&t,T&u){
 if(gap2(t.a,t.b,u.a,u.b)>=best)return;
 face(t,u,false);face(u,t,true);
 for(int i=0;i<3;i++)for(int j=0;j<3;j++){
  P p=t.v[i],q=u.v[j],a=t.v[(i+1)%3],b=u.v[(j+1)%3];
  edge(p,q,b,false);edge(q,p,a,true);
  P x=a-p,y=b-q,d=q-p,n=x.cross(y);
  if(n.r()<1e-23)continue;
  double s=d.cross(y).dot(n)/n.r(),r=d.cross(x).dot(n)/n.r();
  if(s>0&&s<1&&r>0&&r<1)add(p+x*s,q+y*r);
 }
 }
 double dist(node*a,node*b){return gap2(a->a,a->b,b->a,b->b);}
 void go(node*a,node*b){
 if(best<=1e-24||dist(a,b)>=best)return;
 if(!a->l&&!b->l){
 for(T*t=a->s;t<a->e;t++)for(T*u=b->s;u<b->e;u++)pair(*t,*u);
 }else if(!b->l||(a->l&&a->e-a->s>=b->e-b->s)){
 node *l=a->l,*r=a->r;if(dist(l,b)>dist(r,b))swap(l,r);
 go(l,b);go(r,b);
 }else{
 node *l=b->l,*r=b->r;if(dist(a,l)>dist(a,r))swap(l,r);
 go(a,l);go(a,r);
 }
 }
};
struct Obj{
 vector<T>tris;
 node*root;
 Obj(P* p,int n){for(int i=0;i<n;i++){
  P a=p[3*i],b=p[3*i+1],c=p[3*i+2];
  if((a-b).cross(a-c).r()<1e-23)continue;
  tris.push_back({{a,b,c},low(a,low(b,c)),high(a,high(b,c)),(a+b+c)*(1./3)});
 }
 root=tris.empty()?nullptr:new node(&tris[0],&tris[0]+tris.size());
 }
 ~Obj(){delete root;}
};
extern "C" void gap(P*a,int n,P*b,int m,double*out){
 Obj g(a,n),h(b,m);Res res;
 if(g.root&&h.root)res.go(g.root,h.root);
 *out=sqrt(res.best);
 for(int i=0;i<3;i++){out[i+1]=res.pa[i];out[i+4]=res.pb[i];}
}
