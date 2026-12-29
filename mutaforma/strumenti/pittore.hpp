// PITTORE — scolpisce scene con funzioni di distanza, le illumina e le ridipinge come un quadro a olio.
#pragma once
#include <cmath>
#include <vector>
#include <string>
#include <functional>
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <thread>
#include <atomic>
using namespace std;
typedef float F;
struct V{F x=0,y=0,z=0;V(){}V(F a,F b,F c):x(a),y(b),z(c){}explicit V(F a):x(a),y(a),z(a){}};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}static inline V operator*(V a,F b){return{a.x*b,a.y*b,a.z*b};}static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}static inline V operator/(V a,V b){return{a.x/b.x,a.y/b.y,a.z/b.z};}static inline V operator-(V a){return{-a.x,-a.y,-a.z};}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline F len(V a){return sqrtf(dot(a,a));}static inline V norm(V a){F l=len(a);return l>1e-9f?a*(1/l):V(0,1,0);}static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline F clampf(F v,F a,F b){return v<a?a:v>b?b:v;}static inline F mixf(F a,F b,F t){return a+(b-a)*t;}static inline V mix(V a,V b,F t){return a+(b-a)*t;}static inline F sst(F a,F b,F x){x=clampf((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline V hex(int h){auto f=[](int c){return powf(c/255.f,2.2f);};return{f(h>>16&255),f(h>>8&255),f(h&255)};}
struct M3{V x{1,0,0},y{0,1,0},z{0,0,1};V operator*(V v)const{return x*v.x+y*v.y+z*v.z;}V inv(V v)const{return{dot(x,v),dot(y,v),dot(z,v)};}M3 operator*(const M3&b)const{M3 r;r.x=*this*b.x;r.y=*this*b.y;r.z=*this*b.z;return r;}};
static M3 rot(F ax,F ay,F az){auto X=[](F a){M3 m;m.y={0,cosf(a),sinf(a)};m.z={0,-sinf(a),cosf(a)};return m;};auto Y=[](F a){M3 m;m.x={cosf(a),0,-sinf(a)};m.z={sinf(a),0,cosf(a)};return m;};auto Z=[](F a){M3 m;m.x={cosf(a),sinf(a),0};m.y={-sinf(a),cosf(a),0};return m;};return Y(ay)*X(ax)*Z(az);}
static M3 lookY(V d,V hint={0,0,1}){M3 m;m.y=norm(d);V x=cross(m.y,hint);if(len(x)<1e-3f)x=cross(m.y,V(1,0,0));m.x=norm(x);m.z=cross(m.x,m.y);return m;}
static F TAUf(){return 6.2831853f;}
// rumore
static inline F h3(int x,int y,int z){unsigned n=(unsigned)x*73856093u^(unsigned)y*19349663u^(unsigned)z*83492791u;n=(n^(n>>13))*1274126177u;n^=n>>16;return (n&0xffffff)/16777215.f;}
static inline F vn(V p){int i=(int)floorf(p.x),j=(int)floorf(p.y),k=(int)floorf(p.z);F u=p.x-i,v=p.y-j,w=p.z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);auto L=[](F a,F b,F t){return a+(b-a)*t;};return L(L(L(h3(i,j,k),h3(i+1,j,k),u),L(h3(i,j+1,k),h3(i+1,j+1,k),u),v),L(L(h3(i,j,k+1),h3(i+1,j,k+1),u),L(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w);}
static F fbm(V p,int o=4){F s=0,a=.5f,n=0;for(int i=0;i<o;i++){s+=a*vn(p);n+=a;a*=.5f;p=V(p.y*2.03f+7.1f,p.z*2.03f+3.7f,p.x*2.03f+1.3f);}return s/n;}
// materiali: tipo decide rilievo e luce
enum{PELLE,STOFFA,CUOIO,FERRO,OSSO,LEGNO,CAPELLI,PELO,FUOCO,OCCHIO,BOCCA,ROCCIA,TERRA,LUCE,MARCIO,CORTECCIA,FOGLIA,ORO};
struct Mat{int t;V c;F e=0;V c2;};
enum{ELL,CONO,BOX,TORO,LAMA};
struct Prim{int ty;V p,q;F ra=0,rb=0;V r;M3 m;int mat=0,grp=0;bool sub=false;F k=.03f;V bc;F br=0;};
struct Light{V p;V c;F r;};
struct Scene{vector<Mat>mt;vector<Prim>pr;int ng=0;int cg=0;F K=.03f;vector<Light>lt;
  V key{-.55f,.75f,.5f},keyC{1.75f,1.5f,1.15f},rimD{.7f,.35f,-.8f},rimC{1.2f,.8f,.6f},amb{.20f,.23f,.30f},bou{.2f,.13f,.08f},fogC{.3f,.25f,.2f};F fog=.05f;
  V cam{0,.95f,5.2f},at{0,.78f,0};F fov=20;F gy=0;bool gnd=true;F gAmp=.12f;int gmat=-1;function<V(F,F)>bg;int seed=1;F expo=1;F sat=.80f;V tin{1,1,1};function<void(vector<V>&,int,int)>over;vector<F>dep;
  unsigned rs=12345;F R(){rs=rs*1664525u+1013904223u;return (rs>>8)/16777216.f;}F rr(F a,F b){return a+R()*(b-a);}
  int mat(int t,V c,F e=0,V c2=V(0)){mt.push_back({t,c,e,c2});return mt.size()-1;}
  int gr(F k=.03f){cg=ng++;K=k;return cg;}
  Prim&add(Prim p){p.grp=cg;if(p.k<0)p.k=K;pr.push_back(p);return pr.back();}
  Prim&ell(V c,V r,int m,M3 R=M3(),F k=-1){Prim p;p.ty=ELL;p.p=c;p.r=r;p.m=R;p.mat=m;p.k=k;p.bc=c;p.br=max(r.x,max(r.y,r.z));return add(p);}
  Prim&cone(V a,V b,F ra,F rb,int m,F k=-1){Prim p;p.ty=CONO;p.p=a;p.q=b;p.ra=ra;p.rb=rb;p.mat=m;p.k=k;p.bc=(a+b)*.5f;p.br=len(b-a)*.5f+max(ra,rb);return add(p);}
  Prim&box(V c,V r,F rd,int m,M3 R=M3(),F k=-1){Prim p;p.ty=BOX;p.p=c;p.r=r;p.ra=rd;p.m=R;p.mat=m;p.k=k;p.bc=c;p.br=len(r)+rd;return add(p);}
  Prim&toro(V c,F R0,F r,int m,M3 R=M3(),F k=-1){Prim p;p.ty=TORO;p.p=c;p.ra=R0;p.rb=r;p.m=R;p.mat=m;p.k=k;p.bc=c;p.br=R0+r;return add(p);}
  // lama/foglia: da p lungo asse y di m per r.y, larga r.x, spessa r.z; ra = dove è più larga (0..1)
  Prim&lama(V a,M3 R,F L,F w,F th,int m,F pk=.3f,F k=-1){Prim p;p.ty=LAMA;p.p=a;p.r={w,L,th};p.ra=pk;p.m=R;p.mat=m;p.k=k;p.bc=a+R.y*(L*.5f);p.br=L*.5f+w;return add(p);}
};
static F sdRC(V p,V a,V b,F r1,F r2){V ba=b-a;F l2=dot(ba,ba);if(l2<1e-10f)return len(p-a)-max(r1,r2);F rr=r1-r2,a2=l2-rr*rr;if(a2<=0)return min(len(p-a)-r1,len(p-b)-r2);F il2=1/l2;V pa=p-a;F y=dot(pa,ba),z=y-l2;V x=pa*l2-ba*y;F x2=dot(x,x),y2=y*y*l2,z2=z*z*l2;F k=(rr>0?1:rr<0?-1:0)*rr*rr*x2;if((z>0?1:-1)*a2*z2>k)return sqrtf(x2+z2)*il2-r2;if((y>0?1:-1)*a2*y2<k)return sqrtf(x2+y2)*il2-r1;return(sqrtf(x2*a2*il2)+y*rr)*il2-r1;}
static inline F prim(const Prim&s,V p){switch(s.ty){
  case ELL:{V q=s.m.inv(p-s.p);V a=q/s.r;F k0=len(a);V b=a/s.r;F k1=len(b);return k1<1e-6f?-min(s.r.x,min(s.r.y,s.r.z)):k0*(k0-1)/k1;}
  case CONO:return sdRC(p,s.p,s.q,s.ra,s.rb);
  case BOX:{V q=s.m.inv(p-s.p);V d{fabsf(q.x)-s.r.x,fabsf(q.y)-s.r.y,fabsf(q.z)-s.r.z};V e{max(d.x,0.f),max(d.y,0.f),max(d.z,0.f)};return len(e)+min(max(d.x,max(d.y,d.z)),0.f)-s.ra;}
  case TORO:{V q=s.m.inv(p-s.p);F a=sqrtf(q.x*q.x+q.z*q.z)-s.ra;return sqrtf(a*a+q.y*q.y)-s.rb;}
  case LAMA:{V q=s.m.inv(p-s.p);F t=clampf(q.y/s.r.y,0,1);F w=t<s.ra?mixf(.35f,1,sst(0,s.ra,t)):powf(max(0.f,1-(t-s.ra)/(1-s.ra)),.75f);F wx=max(s.r.x*w,.002f),wz=max(s.r.z*(.35f+.65f*w),.002f);F dy=q.y-t*s.r.y;F a=q.x/wx,b=q.z/wz;F k0=sqrtf(a*a+b*b);F g=sqrtf(a*a/(wx*wx)+b*b/(wz*wz));F d=k0<1e-5f?-wz:k0*(k0-1)/g;d=d>0?sqrtf(d*d+dy*dy):max(d,fabsf(dy)>0?fabsf(dy):d);return d*.8f;}}return 1e9f;}
static F ground(const Scene&s,V p){F h=s.gy+(fbm(V(p.x*1.1f+s.seed,3,p.z*1.1f),4)-.5f)*s.gAmp*2;F r=vn(V(p.x*5.f+s.seed*3,1,p.z*5.f));F st=sst(.62f,.95f,r)*.07f*(s.gAmp>.02f);return(p.y-h-st-(fbm(V(p.x*9,2,p.z*9),3)-.5f)*.03f)*.72f;}
// rilievo per materiale
static F rel(const Mat&m,V p){switch(m.t){
  case PELLE:{F a=fbm(p*22,3),w=fabsf(vn(V(p.x*30,p.y*44,p.z*30))*2-1);F v=sst(.8f,.86f,vn(p*31));return a*.007f-w*.0012f+v*.004f;}
  case MARCIO:{F a=fbm(p*17,4);F h=sst(.60f,.66f,fbm(p*9+V(3),3));return a*.013f-h*.014f;}
  case STOFFA:{F a=fbm(V(p.x*17,p.y*3.5f,p.z*17),3);return a*.030f+vn(p*95)*.0012f;}
  case CUOIO:return fbm(p*30,3)*.005f-sst(.55f,.5f,fabsf(vn(p*24)*2-1))*.001f;
  case FERRO:case ORO:{F d=vn(p*17);return -sst(.70f,.9f,d)*.006f+vn(p*70)*.001f;}
  case OSSO:return fbm(p*30,3)*.004f;
  case LEGNO:return fabsf(vn(V(p.x*42,p.y*7,p.z*42))*2-1)*.005f+fbm(p*12,2)*.008f;
  case CORTECCIA:{F a=fabsf(fbm(V(p.x*15,p.y*3.2f,p.z*15),4)*2-1);return sst(0,.34f,a)*.034f+fbm(p*30,2)*.010f;}
  case CAPELLI:return fabsf(vn(V(p.x*75,p.y*8,p.z*75))*2-1)*.009f+vn(V(p.x*24,p.y*4,p.z*24))*.014f;
  case PELO:{V q=p+V(vn(p*9),vn(p*9+V(5)),0)*.09f;F a=1-fabsf(vn(V(q.x*70,q.y*26,q.z*70))*2-1);return a*.009f+fbm(p*14,2)*.012f;}
  case FOGLIA:return fbm(p*24,3)*.008f;
  case ROCCIA:return fbm(p*7,5)*.06f+fabsf(vn(p*13)*2-1)*.012f;
  case FUOCO:return fbm(V(p.x*15,p.y*6,p.z*15),3)*.045f;
  default:return 0;}}
struct Hit{F d;int mat;V col;V loc;};
struct Act{const Prim*v[420];int n=0;};
static F campo(const Scene&s,const Act&a,V p,Hit*h,bool fine){F best=1e9f;int bm=-1;int i=0;V bc;const Prim*bp=nullptr;while(i<a.n){int g=a.v[i]->grp;F d=1e9f;int m=-1;F md=1e9f;V col(0);F ws=0;const Prim*mp=nullptr;for(;i<a.n&&a.v[i]->grp==g;i++){const Prim&q=*a.v[i];F c=prim(q,p);if(q.sub){F k=q.k;F hh=clampf(.5f-.5f*(d+c)/k,0,1);F nd=mixf(d,-c,hh)+k*hh*(1-hh);if(-c>d-.002f&&h){m=q.mat;mp=&q;col=s.mt[m].c;ws=1;}d=nd;}else{F k=q.k;if(d>1e8f)d=c;else{F hh=max(k-fabsf(d-c),0.f)/k;d=min(d,c)-hh*hh*k*.25f;}if(c<md){md=c;m=q.mat;mp=&q;}if(h){F w=expf(-clampf(c,-.1f,1)*70);col=col+s.mt[q.mat].c*w;ws+=w;}}}
    if(d<best+.09f){if(m>=0&&d<.09f&&(fine||s.mt[m].t==PELO||s.mt[m].t==CORTECCIA||s.mt[m].t==ROCCIA||s.mt[m].t==STOFFA||s.mt[m].t==FUOCO||s.mt[m].t==CAPELLI))d-=rel(s.mt[m],p);if(d<best){best=d;bm=m;bp=mp;if(h)bc=ws>0?col*(1/ws):s.mt[m].c;}}}
  if(s.gnd){F g=ground(s,p);if(g<best){best=g;bm=s.gmat;bp=nullptr;if(h)bc=s.mt[s.gmat].c;}}
  if(h){h->mat=bm;h->col=bc;h->d=best;h->loc=bp?bp->m.inv(p-bp->p):p;}return best;}
static void cull(const Scene&s,Act&a,V o,V d,F tm){a.n=0;for(auto&q:s.pr){V v=q.bc-o;F t=clampf(dot(v,d),0,tm);F e=len(v-d*t);if(e<q.br+q.k*.5f+.10f&&a.n<420)a.v[a.n++]=&q;}}
static void cullP(const Scene&s,Act&a,V p,F r){a.n=0;for(auto&q:s.pr)if(len(q.bc-p)<q.br+q.k+r&&a.n<420)a.v[a.n++]=&q;}
static bool trace(const Scene&s,const Act&a,V o,V d,F tm,F&t){t=.5f;for(int i=0;i<170&&t<tm;i++){F h=campo(s,a,o+d*t,nullptr,false);if(h<.0011f*t*.45f)return true;t+=h*.8f;}return false;}
static F shadow(const Scene&s,V o,V d,F tm,F soft){Act a;cull(s,a,o,d,tm);F r=1,t=.02f;for(int i=0;i<46&&t<tm;i++){F h=campo(s,a,o+d*t,nullptr,false);r=min(r,soft*h/t+.02f);if(r<.02f)return 0;t+=clampf(h,.012f,.3f);}return sst(0,1,r);}
static V sky(const Scene&s,V d){return mix(s.bou*1.2f,s.amb,sst(-.4f,.7f,d.y));}
static V shade(const Scene&s,V ro,V rd,F t,const Act&){V p=ro+rd*t;Act a;cullP(s,a,p,.35f);Hit h;campo(s,a,p,&h,true);const F e=.0016f;auto D=[&](V o){return campo(s,a,p+o,nullptr,true);};V n=norm(V(1,-1,-1)*D(V(e,-e,-e))+V(-1,-1,1)*D(V(-e,-e,e))+V(-1,1,-1)*D(V(-e,e,-e))+V(1,1,1)*D(V(e,e,e)));
  const Mat&m=s.mt[h.mat];V al=h.col;F gl=30,ks=.12f,sss=0,met=0;F n1=fbm(p*6,3),n2=fbm(p*24,3);
  switch(m.t){case PELLE:{sss=.45f;ks=.15f*(.3f+1.3f*n2);gl=20;al=al*(.40f+.85f*n1);al=mix(al,al*V(1.4f,.62f,.5f),sst(.55f,.75f,fbm(p*9+V(4),2))*.5f);al=al*(.75f+.5f*n2);break;}
    case MARCIO:{sss=.2f;ks=.17f;gl=30;al=al*(.45f+n1);al=mix(al,hex(0x5a1512),sst(.56f,.67f,fbm(p*9+V(3),3))*.85f);al=mix(al,al*V(.45f,.52f,.35f),sst(.5f,.7f,n2)*.7f);break;}
    case STOFFA:al=al*(.5f+n1);al=al*(.7f+.6f*n2);ks=.03f;gl=8;break;case CUOIO:al=al*(.5f+.95f*n2);ks=.26f;gl=22;break;
    case FERRO:case ORO:met=.8f;ks=.95f;gl=46;if(m.t==FERRO)al=mix(al,hex(0x4a2512),sst(.5f,.72f,n1)*.75f);al=al*(.55f+.8f*n2);break;
    case OSSO:al=al*(.55f+.8f*n2);ks=.22f;gl=24;sss=.2f;break;case LEGNO:al=al*(.4f+1.1f*vn(V(p.x*42,p.y*7,p.z*42)));ks=.07f;break;
    case CORTECCIA:{F c=fabsf(fbm(V(p.x*15,p.y*3.2f,p.z*15),4)*2-1);al=al*(.22f+1.25f*sst(0,.4f,c));al=mix(al,m.c2*(.25f+1.1f*n2),sst(.46f,.72f,n1+n.y*.16f)*.8f*(dot(m.c2,V(1))>0));ks=.05f;break;}
    case CAPELLI:al=al*(.35f+1.25f*vn(V(p.x*75,p.y*8,p.z*75)));ks=.45f;gl=16;break;case PELO:al=al*(.30f+1.5f*fbm(V(p.x*44,p.y*15,p.z*44),2));ks=.09f;gl=10;break;
    case FOGLIA:al=al*(.45f+1.1f*n2);sss=.6f;ks=.14f;break;case ROCCIA:al=al*(.4f+1.1f*n2);ks=.06f;break;
    case TERRA:al=al*(.35f+1.15f*fbm(p*5+V(s.seed),4));al=al*(.65f+.7f*vn(p*31));ks=.05f;break;case BOCCA:al=al*(.5f+n2);ks=.7f;gl=60;break;default:;}
  if(m.t==FUOCO){F k=clampf(dot(n,-rd),0,1);F q=k*.75f+(fbm(V(p.x*13,p.y*7,p.z*13),3)-.5f)*.9f;V c=mix(m.c2*.55f,m.c*.62f,sst(.12f,.62f,q));c=mix(c,(m.c+V(.35f))*V(1.f,1.25f,1.f)*.95f,sst(.55f,1.05f,q));return c*m.e;}
  if(m.t==LUCE)return m.c*m.e*(.55f+.6f*clampf(dot(n,-rd),0,1));
  if(m.t==OCCHIO){V l=norm(h.loc);F r=sqrtf(l.x*l.x+l.y*l.y);V c=l.z>0?(r<.62f?mix(m.c*1.7f,m.c*.6f,r/.62f):V(.55f,.42f,.25f)):V(.4f);if(l.z>0&&fabsf(l.x)<.17f*(1-fabsf(l.y))&&m.c2.x>0)c=V(.002f);V hv=norm(s.key-rd);c=c*(.5f+m.e)+V(1.6f)*powf(max(dot(n,hv),0.f),160);return c;}
  F ao=1;{F sc=1,oc=0;for(int i=1;i<=5;i++){F d=.018f*i*i*.6f+.012f;Act b;b=a;F hh=campo(s,b,p+n*d,nullptr,false);oc+=max(0.f,d-hh)*sc;sc*=.72f;}ao=clampf(1-2.7f*oc,.04f,1);}
  V o=p+n*.012f;F nl=dot(n,s.key);F sh=(nl>-.25f)?shadow(s,o,s.key,5,11):0;F wr=sss>0?max(0.f,(nl+.35f*sss)/(1+.35f*sss)):max(nl,0.f);
  V dif=s.keyC*wr*sh;if(sss>0){F th=clampf(1-ao,0,1);dif=dif+s.keyC*V(1,.32f,.18f)*(sss*.20f*sst(-.4f,.25f,nl)*(1-sst(.05f,.6f,nl)))*mixf(sh,1,.35f)*(1-th*.7f);}
  dif=dif+sky(s,n)*ao;F rl=max(dot(n,s.rimD),0.f);F fr=powf(1-max(dot(n,-rd),0.f),2.2f);dif=dif+s.rimC*(rl*(.35f+1.5f*fr))*mixf(ao,1,.4f);
  V hv=norm(s.key-rd);F sp=powf(max(dot(n,hv),0.f),gl)*ks*(gl+8)*.032f*sh;V spc=s.keyC*sp*(met>0?mix(V(1),al*2.4f,.6f):V(1));V rf=rd-n*(2*dot(n,rd));if(met>0)spc=spc+sky(s,rf)*al*2.2f*ao*(.4f+.6f*fr);hv=norm(s.rimD-rd);spc=spc+s.rimC*powf(max(dot(n,hv),0.f),gl)*ks*.8f;
  for(auto&L:s.lt){V d=L.p-p;F r=len(d);d=d*(1/r);F at=L.r*L.r/(r*r+L.r*L.r*.25f);F nn=max((dot(n,d)+.18f)/1.18f,0.f);dif=dif+L.c*(at*nn*mixf(ao,1,.3f));hv=norm(d-rd);spc=spc+L.c*(powf(max(dot(n,hv),0.f),gl)*ks*at*.9f);}
  V c=al*dif*(met>0?.35f:1)+spc;if(m.e>0)c=c+m.c*m.e;F fg=1-expf(-max(0.f,t-len(s.cam-s.at)-.2f)*s.fog);if(h.mat==s.gmat)fg=1-expf(-max(0.f,t-len(s.cam-s.at)+.4f)*s.fog*2.2f);return mix(c,s.fogC,clampf(fg,0,1));}
// ---- pittura: Kuwahara anisotropo + pennellate lungo le forme
struct Img{int w,h;vector<V>p;Img(int a,int b):w(a),h(b),p(a*b){}V&at(int x,int y){return p[clampf(y,0,h-1)*w+(int)clampf(x,0,w-1)];}};
static inline F lum(V c){return c.x*.3f+c.y*.59f+c.z*.11f;}
template<class T>static void par(int h,T f){atomic<int>k{0};vector<thread>t;int n=max(1,atoi(getenv("FILI")?getenv("FILI"):"4"));for(int i=0;i<n;i++)t.emplace_back([&]{int y;while((y=k++)<h)f(y);});for(auto&q:t)q.join();}
static void blur(Img&a,F r){int k=(int)ceilf(r*2.5f);vector<F>g(k+1);F s=0;for(int i=0;i<=k;i++){g[i]=expf(-i*i/(2*r*r));s+=i?2*g[i]:g[i];}Img b(a.w,a.h);par(a.h,[&](int y){for(int x=0;x<a.w;x++){V c=a.at(x,y)*g[0];for(int i=1;i<=k;i++)c=c+(a.at(x+i,y)+a.at(x-i,y))*g[i];b.p[y*a.w+x]=c*(1/s);}});par(a.h,[&](int y){for(int x=0;x<a.w;x++){V c=b.at(x,y)*g[0];for(int i=1;i<=k;i++)c=c+(b.at(x,y+i)+b.at(x,y-i))*g[i];a.p[y*a.w+x]=c*(1/s);}});}
static Img paint(Img&a,F R){int w=a.w,h=a.h;Img t(w,h);par(h,[&](int y){for(int x=0;x<w;x++){auto L=[&](int i,int j){return lum(a.at(x+i,y+j));};F gx=L(1,-1)+2*L(1,0)+L(1,1)-L(-1,-1)-2*L(-1,0)-L(-1,1),gy=L(-1,1)+2*L(0,1)+L(1,1)-L(-1,-1)-2*L(0,-1)-L(1,-1);t.p[y*w+x]=V(gx*gx,gy*gy,gx*gy);}});blur(t,3.2f);
  Img o(w,h);par(h,[&](int y){for(int x=0;x<w;x++){V g=t.p[y*w+x];F q=sqrtf((g.x-g.y)*(g.x-g.y)+4*g.z*g.z);F l1=(g.x+g.y+q)*.5f,l2=(g.x+g.y-q)*.5f;F an=l1+l2>1e-7f?(l1-l2)/(l1+l2):0;F ang=.5f*atan2f(2*g.z,g.x-g.y)+1.5708f;if(l1+l2<2e-4f)ang=fbm(V(x*.012f,y*.012f,2),2)*6;F ca=cosf(ang),sa=sinf(ang);F ea=R*(1+an*.95f),eb=R/(1+an*.95f);int X=(int)ceilf(max(ea,eb));V mm[8];F sq[8]={0},ws[8]={0};for(int j=-X;j<=X;j++)for(int i=-X;i<=X;i++){F u=(i*ca+j*sa)/ea,v=(-i*sa+j*ca)/eb;F d=u*u+v*v;if(d>1)continue;V c=a.at(x+i,y+j);F wg=expf(-d*2.2f);F th=atan2f(v,u)/(TAUf());th=(th-floorf(th))*8;int k=(int)th&7;F f=th-floorf(th);for(int z=0;z<2;z++){int kk=(k+z)&7;F ww=wg*(z?f:1-f);if(d<1e-6f){for(int e=0;e<8;e++){mm[e]=mm[e]+c*.125f;sq[e]+=.125f*dot(c,c);ws[e]+=.125f;}break;}mm[kk]=mm[kk]+c*ww;sq[kk]+=ww*dot(c,c);ws[kk]+=ww;}}
      V r;F W=0;for(int k=0;k<8;k++){if(ws[k]<1e-5f)continue;V m=mm[k]*(1/ws[k]);F va=max(0.f,sq[k]/ws[k]-dot(m,m));F wk=1/(1+powf(va*900,4));r=r+m*wk;W+=wk;}r=r*(1/W);
      F u=(x*ca+y*sa),v=(-x*sa+y*ca);F st=vn(V(u*.07f,v*.55f,ang*2))*.6f+vn(V(u*.16f,v*1.1f,5+ang))*.4f;r=r*(1+(st-.5f)*.22f);o.p[y*w+x]=r;}});return o;}

static V aces(V x){auto f=[](F v){v=max(v,0.f);return clampf(v*(2.51f*v+.03f)/(v*(2.43f*v+.59f)+.14f),0,1);};return{f(x.x),f(x.y),f(x.z)};}
static void render(Scene&s,const string&out,int W,int H){if(s.gmat<0)s.gmat=s.mat(TERRA,hex(0x7a5a3c));s.key=norm(s.key);s.rimD=norm(s.rimD);
  stable_sort(s.pr.begin(),s.pr.end(),[](const Prim&a,const Prim&b){return a.grp<b.grp;});
  Img a(W,H);s.dep.assign(W*H,99);V f=norm(s.at-s.cam),r=norm(cross(f,V(0,1,0))),up=cross(r,f);F tf=tanf(s.fov*.0174533f*.5f);F base=len(s.cam-s.at);
  par(H,[&](int y){for(int x=0;x<W;x++){F u=(x+.5f-W*.5f)/(H*.5f),v=(H*.5f-y-.5f)/(H*.5f);V d=norm(f+r*(u*tf)+up*(v*tf));Act ac;cull(s,ac,s.cam,d,base+9);F t;V c;if(trace(s,ac,s.cam,d,base+9,t)){s.dep[y*W+x]=t-base;c=shade(s,s.cam,d,t,ac);}else c=s.bg?s.bg(u,v):s.fogC;if(!(c.x==c.x))c=V(0);a.p[y*W+x]=V(min(c.x,14.f),min(c.y,14.f),min(c.z,14.f));}});
  if(s.over)s.over(a.p,W,H);
  Img b=a;for(auto&c:b.p){F l=max(c.x,max(c.y,c.z));c=c*sst(1.3f,3.5f,l);}Img b2=b;blur(b,W*.012f);blur(b2,W*.045f);
  for(size_t i=0;i<a.p.size();i++){V c=(a.p[i]+b.p[i]*.30f+b2.p[i]*.28f)*s.expo;c=aces(c);{F l=lum(c);c=mix(V(l),c,s.sat);c=V(max(c.x,0.f),max(c.y,0.f),max(c.z,0.f));c=mix(c,c*s.tin*(1/max(lum(s.tin),.01f)),.22f);}a.p[i]=V(powf(c.x,1/2.2f),powf(c.y,1/2.2f),powf(c.z,1/2.2f));}
  Img o=paint(a,W/270.f);Img bl=o;blur(bl,W/420.f);FILE*fp=fopen(out.c_str(),"wb");fprintf(fp,"P6\n%d %d\n255\n",W,H);for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;V c=o.p[i]+(o.p[i]-bl.p[i])*.6f;F gx=(F)x/W-.5f,gy=(F)y/H-.5f;c=c*(1.04f-(gx*gx+gy*gy)*.75f);F g=(h3(x,y,7)-.5f)*.022f;F tl=(vn(V(x*.5f,y*.5f,1))-.5f)*.025f;c=c+V(g+tl);unsigned char q[3]={(unsigned char)(clampf(c.x,0,1)*255),(unsigned char)(clampf(c.y,0,1)*255),(unsigned char)(clampf(c.z,0,1)*255)};fwrite(q,1,3,fp);}fclose(fp);}
