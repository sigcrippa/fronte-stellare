/* Reggerà? - fisica. Telaio 2D elastico (nodi che ruotano, travi che si piegano e si rompono), acqua bassa, persone.
   Nessuna dipendenza dalla grafica: si prova anche con node (vedi prove/prova-fisica.mjs). */
(function(G){
const PX=3,PY=2.6,NX=7,NY=5,DT=1/600,g=9.8;
/* m massa t/m, EI rigidezza, EA, T trazione, C compressione, M momento, fr fragilità, du duttilità, ga galleggia, c costo al pezzo */
const MAT={
 le:{n:'Legno',c:20,m:.22,EI:1500,EA:3e4,T:230,C:170,M:62,fr:7,du:.5,ga:1.7,sp:.22},
 ma:{n:'Mattoni',c:30,m:.85,EI:3800,EA:4e4,T:170,C:340,M:122,fr:26,du:0,ga:.45,sp:.34},
 ce:{n:'Cemento',c:60,m:1.15,EI:5600,EA:5e4,T:380,C:520,M:205,fr:7,du:.35,ga:.4,sp:.36},
 ac:{n:'Acciaio',c:75,m:.42,EI:4200,EA:5e4,T:520,C:480,M:255,fr:2.2,du:1,ga:.3,sp:.24}};
/* m muro, p pilastri, s solaio, d diagonale */
const TIPO={m:{c:1,m:1,f:1},p:{c:.7,m:.5,f:.82},s:{c:1,m:1.1,f:1},d:{c:.7,m:.4,f:.1,ea:.3,t:1}};
const costo=p=>Math.round(MAT[p[4]].c*TIPO[p[5]].c/5)*5;
const wrap=a=>a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a;
const WX=.6,WN=134,W0=-32;/* colonne d'acqua */
const letto=x=>x>-9?0:x<-20?-2.6:(x+9)/11*2.6;
class Sim{
 constructor(pezzi,gente,cat,o={}){
  this.t=0;this.gx=this.gy=this.gvx=this.gvy=0;this.no=[];this.tr=[];this.ev=[];this.rotti=0;this.o=o;this.cat=cat||null;this.sem=7;this.fine=0;this.calmo=0;
  const nd=new Map(),N=(i,j)=>{const k=i+','+j;if(!nd.has(k)){const n=this.nodo(i*PX,j*PY);n.i=i;n.j=j;n.an=j==0;nd.set(k,n)}return nd.get(k)};
  const ha=new Set(pezzi.map(p=>p.slice(0,4).join()));
  pezzi.forEach((p,q)=>{const[i,j,i2,j2,m,k]=p,b=this.trave(N(i,j),N(i2,j2),m,k);b.q=q;b.p=p;
   if(k=='d'){const a=Math.min(i,i2),jj=Math.max(j,j2);b.in=ha.has([a,jj,a+1,jj].join())}
   b.x0=(b.a.x+b.b.x)/2;b.y0=(b.a.y+b.b.y)/2});
  this.masse();
  this.ge=(gente||[]).map(e=>({...e,x:(e.i+.5)*PX+(e.dx||0),y:e.j*PY+.45,vx:0,vy:0,an:0,va:0,r:.38,colpo:0,sub:0,stato:0,terra:0}));
  this.ge.forEach(e=>{e.x0=e.x;e.y0=e.y});
  if(cat&&cat.k=='t'){this.hA=new Float32Array(WN);this.hB=new Float32Array(WN);this.uA=new Float32Array(WN+1);this.uB=new Float32Array(WN+1);
   for(let i=0;i<WN;i++){const b=letto(W0+i*WX);this.hA[i]=this.hB[i]=Math.max(0,-.5-b)}}
 }
 ra(){this.sem=(this.sem*16807)%2147483647;return this.sem/2147483647}
 nodo(x,y){const n={x,y,vx:0,vy:0,t:0,w:0,m:0,fx:0,fy:0,tq:0,x0:x,r:.17,id:this.no.length};this.no.push(n);return n}
 trave(a,b,m,k,L){const dx=b.x-a.x,dy=b.y-a.y;const M=MAT[m],T=TIPO[k],l=L||Math.hypot(dx,dy),t={a,b,m,k,L:l,M,f:T.f,ea:T.ea,ft:T.t||T.f,ma:M.m*T.m*l,an:Math.atan2(dy,dx),rot:0,p1:0,p2:0,v1:0,v2:0,N:0,M1:0,M2:0,U:0,dam:0,ql:0,giu:0,id:this.tr.length};this.tr.push(t);return t}
 masse(){for(const n of this.no){n.m=.12;n.g=0}for(const b of this.tr){const h=b.ma/2+(b.k=='s'&&!b.giu?.35:0);b.a.m+=h;b.b.m+=h;b.a.g++;b.b.g++}}
 stacca(b,fine,colpo){/* stacca un capo della trave; i fragili si spezzano anche a metà */
  const n=fine?b.b:b.a;
  if(n.g>1||n.an){const c=this.nodo(n.x,n.y);c.vx=n.vx;c.vy=n.vy;c.t=n.t;c.w=n.w;if(n.an){c.y=Math.max(c.y,.2)}if(fine)b.b=c;else b.a=c}
  if(!b.giu){b.giu=1;this.rotti++}
  b.dam=.15;b.stac=this.t;const mx=(b.a.x+b.b.x)/2,my=(b.a.y+b.b.y)/2;
  this.ev.push({k:'rotto',m:b.m,x:n.x,y:n.y,t:this.t,f:b.L});
  if((b.M.fr>20||(b.m!='ac'&&this.ra()<.45))&&b.L>1.2){
   const B=b.b,m1=this.nodo(mx,my),m2=this.nodo(mx,my);m1.vx=m2.vx=(b.a.vx+B.vx)/2;m1.vy=m2.vy=(b.a.vy+B.vy)/2;
   const ro=b.rot,q=this.trave(m2,B,b.m,b.k,b.L/2);q.giu=1;q.in=b.in;q.q=b.q;q.me=1;q.p1=q.v1=0;q.p2=q.v2=B.t;q.stac=this.t;q.dam=.2;
   b.b=m1;b.L/=2;b.ma/=2;b.an=Math.atan2(m1.y-b.a.y,m1.x-b.a.x);b.rot=0;b.p1=b.v1=b.a.t;b.p2=b.v2=0;b.me=1;b.nuovo=1;
   this.ev.push({k:'pezzi',m:b.m,x:mx,y:my,t:this.t,f:2})}
  this.masse()}
 suolo(){const c=this.cat,t=this.t;if(!c||c.k!='q')return;const d=c.d||7,i=t<1?t*t:t>d?Math.max(0,1-(t-d)/1.2):1,F=c.f;
  const a=c.v=='l'?[.115,.85,.012,2.3]:[.028,2.9,.022,1.3],s=w=>w*2*Math.PI;
  const x=i*F*(a[0]*Math.sin(s(a[1])*t)+a[2]*Math.sin(s(a[3])*t+1)),y=i*F*.004*Math.sin(s(4.3)*t);
  this.gvx=(x-this.gx)/DT;this.gvy=(y-this.gy)/DT;this.gx=x;this.gy=y;this.sc=i*F*(t>d+1.2?0:1)}
 mare(dt){const c=this.cat,t=this.t,H=c.v=='a'?4.3*c.f:3.1*c.f,d=c.v=='a'?4.2:6.5;
  const s=t<.8?0:t<2?(t-.8)/1.2:t<2+d?1:Math.max(0,1-(t-2-d)/2.5),liv=-.5+H*s,vel=(c.v=='a'?1.2:3.4)*s*Math.sqrt(c.f);this.ondaS=s;
  /* muri che chiudono il passaggio */
  const bl=new Float32Array(WN+1);
  for(const b of this.tr){if(b.k!='m'&&b.k!='p')continue;const dx=Math.abs(b.b.x-b.a.x),y0=Math.min(b.a.y,b.b.y),y1=Math.max(b.a.y,b.b.y);if(y1-y0<dx)continue;
   const f=Math.round(((b.a.x+b.b.x)/2-W0)/WX);b._f=f;if(f<1||f>=WN)continue;const h=Math.max(this.hA[f-1],this.hA[f]);if(h<.05)continue;
   bl[f]=Math.min(1,bl[f]+Math.max(0,Math.min(h,y1)-Math.max(0,y0))/h*(b.k=='m'?1:.3))}
  this.bl=bl;
  for(const[h,u,A]of[[this.hA,this.uA,1],[this.hB,this.uB,0]]){
   h[0]=Math.max(.05,liv+2.6);u[0]=vel;
   for(let i=1;i<WN;i++){const a=h[i-1]+letto(W0+(i-1)*WX),b=h[i]+letto(W0+i*WX);let v=u[i]-g*dt*(a-b<0&&h[i]<.02?0:b-a<0&&h[i-1]<.02?0:(b-a))/WX;
    if(i<20)v+=(vel-v)*dt*2;v*=1-dt*.18;v=Math.max(-9,Math.min(9,v));if(A)v*=1-.9*bl[i]*Math.min(1,dt*60);u[i]=v}
   u[WN]=u[WN-1];const fl=this._f||(this._f=new Float32Array(WN+1));
   for(let i=1;i<=WN;i++){const v=u[i],s=v>0?h[i-1]:i<WN?h[i]:0;let q=v*s*dt/WX*(A?1-.96*bl[i]:1);const mx=s*.45;fl[i]=Math.max(-mx,Math.min(mx,q))}
   fl[0]=0;for(let i=1;i<WN;i++)h[i]=Math.max(0,h[i]+fl[i]-fl[i+1]);h[WN-1]*=.97}
  const k=dt*.55;for(let i=1;i<WN;i++){const d=(this.hB[i]-this.hA[i])*k;this.hA[i]+=d;this.hB[i]-=d*.5;if(i<50||i>82){const m=(this.hA[i]+this.hB[i])/2;this.hA[i]+=(m-this.hA[i])*.1;this.hB[i]+=(m-this.hB[i])*.1}}
 }
 acqua(x){const i=Math.max(0,Math.min(WN-1,Math.round((x-W0)/WX)));return this.hA?this.hA[i]:0}
 corr(x){const i=Math.max(0,Math.min(WN-1,Math.round((x-W0)/WX)));return this.uA?this.uA[i]:0}
 passo(){/* un millesimo e mezzo di secondo */
  const no=this.no,tr=this.tr,o=this.o;this.t+=DT;this.n_=(this.n_||0)+1;this.suolo();
  const mare=this.hA;if(mare&&this.n_%4==0)this.mare(DT*4);
  for(const n of no){n.fx=0;n.fy=-g*n.m;n.tq=0;n.I=.05}
  let rot=null;
  for(const b of tr){const A=b.a,B=b.b,M=b.M;let dx=B.x-A.x,dy=B.y-A.y,l=Math.hypot(dx,dy)||1e-4;const ux=dx/l,uy=dy/l,nx=-uy,ny=ux;
   const an=Math.atan2(dy,dx);b.rot+=wrap(an-b.an);b.an=an;
   const vx=B.vx-A.vx,vy=B.vy-A.vy,va=vx*ux+vy*uy,vr=(vx*nx+vy*ny)/l,L=b.L;
   const k=b.giu?.5:1,EI=M.EI*b.f*k/L,N=M.EA*(b.ea||b.f)*(l-L)/L+va*18*b.f;
   const f1=A.t-b.rot-b.p1,f2=B.t-b.rot-b.p2,d1=A.w-vr,d2=B.w-vr,cd=.02*EI;
   let m1=EI*(4*f1+2*f2)+cd*(4*d1+2*d2),m2=EI*(2*f1+4*f2)+cd*(2*d1+4*d2);const V=(m1+m2)/l;
   let Fx=V*nx,Fy=V*ny;
   A.fx+=N*ux-Fx;A.fy+=N*uy-Fy;B.fx+=-N*ux+Fx;B.fy+=-N*uy+Fy;A.tq-=m1;B.tq-=m2;const I=.02*M.EI*b.f*1e-2+.12*b.ma*L*.3;A.I+=I;B.I+=I;
   /* spinta dell'acqua */
   b.ql=0;if(mare){const y0=Math.min(A.y,B.y),y1=Math.max(A.y,B.y);
    if(!b.giu&&(b.k=='m'||b.k=='p')&&b._f>0){const h0=this.hA[b._f-1],h1=this.hA[b._f],D=1.45;
     const P=h=>{const a=Math.max(0,h-y0),c=Math.max(0,h-y1);return(a*a-c*c)/2};const u=this.uB[b._f],ba=Math.max(0,Math.min(y1,Math.max(h0,h1))-y0);
     const F=b.k=='m'?g*D*(P(h0)-P(h1))+ba*D*.35*u*Math.abs(u)*Math.max(0,1-h1/(h0+.3)):ba*.16*u*Math.abs(u);
     b.ql=F/L;A.fx+=F*.55;B.fx+=F*.45;}}
   const s=.03,Mw=Math.abs(b.ql)*L*L/10;b.N+=(N-b.N)*s;b.M1+=(m1-b.M1)*s;b.M2+=(m2-b.M2)*s;
   const Mx=Math.max(Math.abs(b.M1),Math.abs(b.M2)),MM=M.M*b.f;
   b.U=(b.N>0?b.N/M.T:-b.N/M.C)/b.ft+(Mx+Mw*.8)/MM;
   if(!o.statica){if(b.U>.85&&M.du&&Mx>.6*MM){const r=DT*M.du*9*(b.U-.85);b.p1+=f1*r;b.p2+=f2*r}
    if(!b.giu){if(b.U>.72)b.dam+=DT*.22*(b.U-.72)*(M.fr>20?2:1);if(b.U>1)b.dam+=DT*(b.U-1)*M.fr;if(b.dam>=1&&this.t>.25)(rot||(rot=[])).push(b)}
    else if(b.U>2.2&&b.L>1.9&&this.t-b.stac>.15&&this.tr.length<170)(rot||(rot=[])).push(b)}}
  if(mare)for(const n of no){if(n.an)continue;const h=this.acqua(n.x);if(n.y<h){const s=Math.min(1,(h-n.y)/.5),u=this.corr(n.x),lib=n.lib?1:.12;n.fx+=(u-n.vx)*n.m*2.2*s*lib;n.fy+=(n.ga||0)*g*n.m*s*lib-n.vy*n.m*2*s*lib}}
  const sm=o.statica?.994:.9996;
  for(const n of no){if(n.an){n.x=n.x0+this.gx;n.y=this.gy;n.vx=this.gvx;n.vy=this.gvy;n.t=0;n.w=0;continue}
   n.vx=(n.vx+n.fx/n.m*DT)*sm;n.vy=(n.vy+n.fy/n.m*DT)*sm;n.w=(n.w+n.tq/n.I*DT)*sm;const v=Math.hypot(n.vx,n.vy);if(v>22){n.vx*=22/v;n.vy*=22/v}if(Math.abs(n.w)>40)n.w*=.8;
   n.x+=n.vx*DT;n.y+=n.vy*DT;n.t+=n.w*DT;
   if(n.y<n.r+this.gy&&n.x>-20){if(n.vy<-2.5&&!(n.ut>this.t-.25)){n.ut=this.t;this.ev.push({k:'tonfo',x:n.x,y:0,t:this.t,f:-n.vy*Math.min(3,n.m)})}n.y=n.r+this.gy;if(n.vy<0)n.vy*=-.12;n.vx+=(this.gvx-n.vx)*(mare&&this.acqua(n.x)>.5?.004:.03);n.w*=.99}}
  if(rot)for(const b of rot)this.stacca(b,b.giu?this.ra()<.5:Math.abs(b.M2)>Math.abs(b.M1));
  if(this.rotti&&this.n_%3==0)this.urti();
  if(rot||this.n_%60==1)this.liberi();
  if(this.n_%3==0)this.persone(DT*3)}
 liberi(){/* quali nodi non sono più legati a terra */
  for(const n of this.no)n.lib=1;const q=this.no.filter(n=>n.an);q.forEach(n=>n.lib=0);let c=1;while(c){c=0;for(const b of this.tr)if(b.a.lib!=b.b.lib){b.a.lib=b.b.lib=0;c=1}}
  for(const b of this.tr){b.a.ga=b.b.ga=b.M.ga}}
 urti(){const tr=this.tr;
  for(const n of this.no){if(n.an)continue;for(const b of tr){const A=b.a,B=b.b;if(A===n||B===n||(b.in&&!b.giu))continue;const r=.34;
   if(n.x<Math.min(A.x,B.x)-r||n.x>Math.max(A.x,B.x)+r||n.y<Math.min(A.y,B.y)-r||n.y>Math.max(A.y,B.y)+r)continue;
   const dx=B.x-A.x,dy=B.y-A.y,l2=dx*dx+dy*dy;if(l2<.01)continue;const s=((n.x-A.x)*dx+(n.y-A.y)*dy)/l2;if(s<.03||s>.97)continue;
   let px=n.x-A.x-dx*s,py=n.y-A.y-dy*s,d=Math.hypot(px,py);if(d>r)continue;if(d<.01){px=0;py=1;d=1}else{px/=d;py/=d}
   const a=1-s,wA=A.an?0:1/A.m,wB=B.an?0:1/B.m,wn=1/n.m,W=wn+a*a*wA+s*s*wB,vn=(n.vx-a*A.vx-s*B.vx)*px+(n.vy-a*A.vy-s*B.vy)*py,bi=Math.min(1.2,(r-d)*6);
   if(vn>bi)continue;const J=(bi-vn)/W;n.vx+=J*wn*px;n.vy+=J*wn*py;A.vx-=J*a*wA*px;A.vy-=J*a*wA*py;B.vx-=J*s*wB*px;B.vy-=J*s*wB*py;
   const tx=-py,ty=px,vt=(n.vx-a*A.vx-s*B.vx)*tx+(n.vy-a*A.vy-s*B.vy)*ty,Jt=Math.max(-.4*J,Math.min(.4*J,-vt/W));n.vx+=Jt*wn*tx;n.vy+=Jt*wn*ty;
   if(vn<-2&&!b.giu){b.dam+=J*-vn*.05/(b.M.M*b.f);if(!(n.ut>this.t-.2)){n.ut=this.t;this.ev.push({k:'tonfo',x:n.x,y:n.y,t:this.t,f:-vn*Math.min(3,n.m)})}}}}}
 persone(dt){const mare=this.hA;
  for(const e of this.ge){e.vy-=g*dt;let h=0;
   if(mare){h=this.acqua(e.x);const s=Math.max(0,Math.min(1,(h-(e.y-.35))/.7));if(s>.45)e.sub+=dt;if(e.sub>.25&&!e.salv){e.salv=1;if(!e.mob)this.ev.push({k:'salv',x:e.x,y:e.y,t:this.t,f:1})}if(s>0){e.vy+=s*(e.salv?2.1:.6)*g*dt-e.vy*2.4*s*dt;e.vx+=(this.corr(e.x)-e.vx)*1.5*s*dt;e.acqua=s}else e.acqua=0}
   e.x+=e.vx*dt;e.y+=e.vy*dt;const pt=e.terra;e.terra=0;
   const suolo=(x,y,px,py,vx,vy,pe,du)=>{const vn=(e.vx-vx)*px+(e.vy-vy)*py;e.x+=px*pe*.6;e.y+=py*pe*.6;if(vn<0){if(-vn>e.colpo&&this.t>.3)e.colpo=-vn*du;e.vx-=vn*px;e.vy-=vn*py;
     const f=e.acqua>.4?.01:.2,tx=-py,ty=px,vt=(e.vx-vx)*tx+(e.vy-vy)*ty;e.vx-=vt*f*tx;e.vy-=vt*f*ty}if(py>.6){e.terra=1;e.vs=vx}};
   if(e.y<e.r+this.gy&&e.x>-9)suolo(e.x,0,0,1,this.gvx,0,e.r+this.gy-e.y,1);
   for(const b of this.tr){if(b.in||(b.k=='p'&&e.acqua>.3))continue;const A=b.a,B=b.b,r=e.r+(b.k=='s'?.1:.17);
    if(e.x<Math.min(A.x,B.x)-r||e.x>Math.max(A.x,B.x)+r||e.y<Math.min(A.y,B.y)-r||e.y>Math.max(A.y,B.y)+r)continue;
    const dx=B.x-A.x,dy=B.y-A.y,l2=dx*dx+dy*dy;if(l2<.01)continue;let s=((e.x-A.x)*dx+(e.y-A.y)*dy)/l2;s=Math.max(0,Math.min(1,s));
    let px=e.x-A.x-dx*s,py=e.y-A.y-dy*s,d=Math.hypot(px,py);if(d>r)continue;if(d<.01){px=0;py=1;d=1}else{px/=d;py/=d}
    suolo(0,0,px,py,A.vx*(1-s)+B.vx*s,A.vy*(1-s)+B.vy*s,r-d,Math.min(1,.45+b.ma*.3))}
   const v=Math.hypot(e.vx,e.vy);if(v>14){e.vx*=14/v;e.vy*=14/v}
   const st=Math.max(e.stato,e.colpo>5.4?2:e.colpo>2.6?1:0);if(st>e.stato){e.stato=st;if(!e.mob)this.ev.push({k:'ahi',x:e.x,y:e.y,t:this.t,f:st})}}}
 avanza(dt){let n=Math.round(dt/DT);while(n-->0)this.passo();
  let v=0;for(const q of this.no)v=Math.max(v,Math.abs(q.vx-this.gvx)+Math.abs(q.vy));const d=this.durata();
  if(this.t>d){this.calmo=v<.6?this.calmo+dt:0;if(this.calmo>.5||this.t>d+5)this.fine=1}}
 durata(){const c=this.cat;return!c?1.5:c.k=='q'?(c.d||7)+1.6:c.v=='a'?13:14.5}
 inPiedi(){const t=this.tr.filter(b=>!b.me||b.id<1e9),o=new Map();for(const b of t){if(b.giu){o.set(b.q,0);continue}const ok=!b.a.lib&&!b.b.lib&&Math.hypot((b.a.x+b.b.x)/2-b.x0-this.gx,(b.a.y+b.b.y)/2-b.y0)<1.1;if(!o.has(b.q))o.set(b.q,ok?1:.3)}
  let s=0;for(const v of o.values())s+=v;return o.size?s/o.size:0}
 esito(){/* persone 60, casa 40 */
  this.liberi();const ge=this.ge.filter(e=>!e.mob).map(e=>{const via=e.salv&&(e.x<-1.5||e.x>19.5),p=via?.2:e.stato==2?.3:e.stato==1||e.salv?.7:1;return{id:e.id,p,via,st:e.stato,salv:e.salv}});
  const a=ge.length?ge.reduce((s,e)=>s+e.p,0)/ge.length:0,c=this.inPiedi();return{ge,casa:Math.round(c*100),gente:Math.round(a*100),tot:Math.round(a*60+c*40)}}
}
/* controllo mentre si costruisce: quanto lavora ogni pezzo sotto il solo peso */
function sforzi(pz){const s=new Sim(pz,[],null,{statica:1});for(let i=0;i<700;i++)s.passo();return s.tr.map(b=>b.U)}
G.FIS={Sim,MAT,TIPO,costo,sforzi,PX,PY,NX,NY,WX,WN,W0,letto};
})(typeof window=='undefined'?globalThis:window);
