import * as T from 'three';
import {B,sph,cone,box,tor,tap,cyl} from './models.js';
const {sin,cos,PI}=Math,V=(x,y,z)=>new T.Vector3(x,y,z);
/* Un drago solo, tante pelli: M ha body, belly, trim (corna), membr (ali), glow */
const lembo=(piv,a,b,tira=.2)=>{ // pezzo di membrana tra due dita, col bordo smerlato
  const nu=7,nv=4,P=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,e=a.clone().lerp(b,u).lerp(piv,tira*sin(u*PI)),q=piv.clone().lerp(e,v);q.y-=.12*sin(u*PI)*sin(v*PI*.8);P.push(q.x,q.y,q.z);if(i<nu&&j<nv){const n=i*(nv+1)+j;I.push(n,n+1,n+nv+1,n+1,n+nv+2,n+nv+1)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const r=g.clone();r.setIndex(I.map((_,i)=>I[i-i%3+2-i%3]));r.computeVertexNormals();return[g,r]};
export function ala(k,M,sw=0){const b=new B,p=(x,y,z)=>V(x*k,y,z),O=p(0,0,0),E=p(1.1,.25,.4),W=p(2.1,.35,.6),T1=p(4.3,.12,.15),T2=p(3.8,0,-1.15),T3=p(2.75,-.05,-1.85),T4=p(1.5,-.05,-1.9),A=p(.05,-.1,-1.5),a=v=>v.toArray();
  for(const[c,x,y,t]of[[W,T1,T2,.22],[W,T2,T3,.22],[W,T3,T4,.2],[E,W,T4,0],[O,E,T4,0],[O,T4,A,.2]])for(const g of lembo(c,x,y,t))b.add(g,M.membr,{sw});
  b.add(tap([a(O),a(E),a(W)],[.15,.09],14,8),M.body);for(const t of[T1,T2,T3,T4]){const m=W.clone().lerp(t,.5);m.y+=.13;b.add(tap([a(W),a(m),a(t)],[.07,.015],14,6),M.body)}
  b.add(cone(.07,.42,6),M.trim,{p:[2.15*k,.52,.8],r:[.7,0,0]});return b.build()}
export function testa(M){const b=new B;
  b.add(sph(.3,20,14),M.body,{s:[.92,.82,1.15]}).add(tap([[0,.05,.1],[0,.03,.4],[0,-.02,.68],[0,-.05,.86]],t=>.25-.12*t+.03*sin(t*PI*2),18,14),M.body,{s:[1,.8,1]}).add(tap([[0,-.16,.0],[0,-.27,.35],[0,-.31,.74]],[.17,.07],14,12),M.belly,{s:[1,.75,1]});
  b.add(sph(.14,14,10),M.glow,{p:[0,-.13,.42],s:[.9,.55,1.9]});
  for(const k of[-1,1]){b.add(sph(.055,10,8),M.trim,{p:[k*.08,.06,.86]}).add(sph(.062,12,8),M.glow,{p:[k*.215,.1,.27],s:[.6,.75,1.2]}).add(box(.07,.06,.3,.02),M.trim,{p:[k*.19,.2,.26],r:[.25,k*.25,k*-.3]});
    b.add(tap([[k*.15,.18,-.08],[k*.27,.42,-.38],[k*.33,.52,-.78],[k*.27,.78,-1.12]],[.095,.012],20,8),M.trim).add(tap([[k*.24,.02,-.1],[k*.42,.08,-.36],[k*.5,.2,-.62]],[.07,.01],12,7),M.trim).add(tap([[k*.22,-.14,-.02],[k*.37,-.2,-.24],[k*.44,-.17,-.42]],[.055,.01],10,6),M.trim);
    for(let i=0;i<5;i++)b.add(cone(.024,.11-.012*i,5),['#fff6e0',0,.3],{p:[k*(.14-.012*i),-.13,.8-i*.1],r:[PI,0,0]});for(let i=0;i<3;i++)b.add(cone(.02,.09,5),['#fff6e0',0,.3],{p:[k*(.075+.02*i),-.24,.7-i*.12]})}
  for(let i=0;i<4;i++)b.add(cone(.04,.2,5),M.trim,{p:[0,.24-.0*i,.12-i*.13],r:[-.5,0,0],s:[.5,1,1]});b.add(cone(.05,.18,5),M.trim,{p:[0,.12,.66],r:[-.35,0,0]});return b.build()}
const punte=(b,M,P,n,h,t0=0,t1=1)=>{const c=new T.CatmullRomCurve3(P.map(p=>V(...p)));for(let i=0;i<n;i++){const t=t0+(t1-t0)*i/(n-1),q=c.getPointAt(t),g=c.getTangentAt(t),nn=V(0,g.z,-g.y).normalize(),R=h.r(t),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),nn.clone().addScaledVector(g,-.55).normalize()));q.addScaledVector(nn,R);b.add(cone(h.w*(1-.4*Math.abs(t-.5)),h.h*(1-.5*t*0-.5*Math.abs(t-.45)),5),M.trim,{p:q.toArray(),r:[e.x,e.y,e.z],s:[.4,1,1]})}};
/* Pezzo da scacchiera: drago accovacciato, ali alzate */
export function dragoPezzo(b,M){
  b.add(tap(Array.from({length:14},(_,i)=>{const t=i/13,a=PI+t*5.2;return[sin(a)*(.2+.06*t),.16+.02*sin(t*9),cos(a)*(.2+.06*t)-.02]}),t=>.085*(1-t)+.014,40,8),M.body).add(cone(.05,.14,4),M.trim,{p:[.23,.2,.13],r:[1.2,.5,0],s:[1,1,.4]});
  const P=[[0,.16,-.13],[0,.34,-.13],[0,.58,-.03],[0,.76,.0],[0,.9,-.04],[0,1.02,.04],[0,1.05,.14]];
  b.add(tap(P,t=>.075+.12*Math.pow(sin(Math.min(1,t*1.35+.12)*PI*.72),1.4)*(1-t*.45),34,14),M.body);
  for(let i=0;i<8;i++){const t=i/7;b.add(sph(.1-.045*t,12,6),M.belly,{p:[0,.32+t*.6,.075+.055*sin(t*PI*.8)-.035*t],s:[1,.36,.62],r:[-.25,0,0]})}
  for(const k of[-1,1]){b.add(sph(.115,14,10),M.body,{p:[k*.15,.25,-.05],s:[.75,1,1.15]}).add(tap([[k*.15,.2,.05],[k*.17,.15,.16],[k*.17,.14,.25]],[.055,.035],8,7),M.body).add(tap([[k*.11,.62,.03],[k*.19,.46,.12],[k*.14,.36,.26]],[.055,.028],12,8),M.body);
    for(let i=-1;i<=1;i++)b.add(cone(.014,.07,5),M.trim,{p:[k*.17+i*.028,.14,.285],r:[PI/2+.3,0,0]}).add(cone(.011,.06,5),M.trim,{p:[k*.14+i*.022,.345,.285],r:[PI/2+.6,0,0]});
    b.unisci(ala(k,M,.35),{p:[k*.09,.7,-.09],r:[.35,k*.5,k*1.02],s:.185})}
  punte(b,M,P,9,{w:.026,h:.12,r:t=>.075+.1*Math.pow(sin(Math.min(1,t*1.35+.12)*PI*.72),1.4)*(1-t*.45)},.12,.95);
  b.unisci(testa(M),{p:[0,1.07,.17],r:[.22,0,0],s:.3})}
/* Drago gigante dello scacco matto */
export function dragoGrande(M){const b=new B,P=[[0,.75,2.6],[0,.55,1.9],[0,.12,1.1],[0,0,.2],[0,-.05,-.8],[0,.05,-2],[0,.25,-3.4],[0,.35,-4.8],[0,.6,-6]];
  const rag=t=>t<.16?.24+t*.6:t<.42?.34+.2*sin((t-.16)/.26*PI):.34*(1-(t-.42)/.58)+.02,coda=(y,x,z)=>Math.max(0,-z-.8)*.9;
  b.add(tap(P,rag,70,16),M.body,{sw:coda});for(let i=0;i<17;i++){const t=.03+i*.028,c=new T.CatmullRomCurve3(P.map(p=>V(...p))),q=c.getPointAt(t);b.add(sph(rag(t)*.86,14,6),M.belly,{p:[0,q.y-rag(t)*.32,q.z],s:[1,.82,.34],r:[.25,0,0]})}
  punte(b,M,P,24,{w:.11,h:.55,r:t=>rag(t)*.9},.03,.7);
  for(const k of[-1,1]){for(const[z,g]of[[.9,1],[-.9,1.15]]){b.add(sph(.27*g,14,10),M.body,{p:[k*.36,-.12,z],s:[.8,1,1.2]}).add(tap([[k*.42,-.2,z],[k*.56,-.62*g,z-.2],[k*.5,-.95*g,z+.12]],[.17,.085],12,8),M.body);for(let i=-1;i<=1;i++)b.add(tap([[k*.5+i*.06,-.95*g,z+.12],[k*.5+i*.12,-1.08*g,z+.3],[k*.5+i*.13,-1.22*g,z+.36]],[.045,.008],8,6),M.trim)}
    b.add(sph(.03,6,5),M.glow,{p:[k*.46,.05,.4]})}
  b.add(cone(.34,.95,4),M.trim,{p:[0,.72,-6.4],r:[-PI/2+.25,0,0],s:[1,1,.18],sw:4.7});b.unisci(testa(M),{p:[0,.85,2.75],r:[.12,0,0],s:1.12});
  return{corpo:b.build(),as:ala(-1,M,.5),ad:ala(1,M,.5)}}
const P=(body,belly,trim,membr,glow)=>({body,belly,trim,membr,glow});
export const PELLI={
 oscuro:{w:P(['#a9c6e6',.35,.42],['#e6eef5',.1,.5],['#f4f0e0',.2,.4],['#3f86c8',.05,.55,.22],['#59d8ff',0,.4,3.6]),b:P(['#2c2130',.45,.38],['#6b1f1c',.2,.5],['#d9a23c',.9,.3],['#8a1d18',.05,.55,.18],['#ff5a1f',0,.4,4])},
 elfico:{w:P(['#2fae72',.35,.34],['#f0e2a4',.2,.4],['#ffd86b',.95,.25],['#8be38a',.05,.5,.16],['#ffe98a',0,.4,3.2]),b:P(['#43246b',.45,.34],['#b04fb8',.2,.4],['#cfd4e6',.95,.25],['#c03fa8',.05,.5,.2],['#ff62e0',0,.4,3.2])},
 abissi:{w:P(['#ff8a5c',.2,.32],['#ffe9cf',.1,.35],['#f0bd4e',.95,.24],['#ffc27a',.05,.35,.15],['#fff0a8',0,.4,2.6]),b:P(['#1f4a8a',.35,.28],['#2fb7b0',.3,.3],['#8af4ff',.6,.25],['#6a3df0',.05,.35,.3],['#22f0ff',0,.4,3.2])},
 robot:{w:P(['#e9ebee',.6,.3],['#59626e',.9,.3],['#ff8a1f',.5,.35],['#35c8ff',.1,.3,.7],['#35c8ff',0,.4,4]),b:P(['#30363f',.85,.3],['#8a8f98',.95,.28],['#e0343a',.6,.3],['#ff3b2a',.1,.3,.6],['#ff2f45',0,.4,4])}};
export const NOMEDRAGO={oscuro:'Drago d\'Ombra',elfico:'Drago di Smeraldo',abissi:'Leviatano',robot:'Drago d\'Acciaio'};
