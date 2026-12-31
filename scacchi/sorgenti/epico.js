import * as T from 'three';
import {U,materiale} from './mat.js';
import {dragoGrande,FORMA,PELLI,NOMEDRAGO} from './draghi.js';
import {E} from './catture.js';
import {scenaReale} from './reale.js';
const {sin,cos,PI,random}=Math,V=(x,y,z)=>new T.Vector3(x,y,z);
export const COLPI={
 reale:{n:'Furia dello Stallone',b:'Pioggia di Frecce',q:'L\'Aquila Reale',k:'La Lama del Re'},
 oscuro:{n:'Fuoco d\'Ombra',b:'Ladro di Anime',q:'Danza delle Nove Lame',k:'Spada del Giudizio'},
 elfico:{n:'Respiro di Smeraldo',b:'Carica del Cervo Astrale',q:'Tempesta di Farfalle',k:'Albero della Vita'},
 abissi:{n:'Prigione d\'Aria',b:'Mille Fulmini',q:'Abbraccio della Piovra',k:'Richiamo dello Squalo'},
 robot:{n:'Calcio Stellare',b:'Taglio Laser',q:'Sciame di Missili',k:'Raggio Orbitale'}};
// colori del fuoco di ogni regno: chiaro, scuro, fumo
export const FUOCO={reale:['#ffc46a','#ff4a12','#2c241d'],oscuro:['#ffb648','#ff2a0a','#1a1016'],elfico:['#d8ff7a','#18c060','#0e2418'],abissi:['#6fdcff','#1a9cff','#0a2038'],robot:['#ffe28a','#ff5a12','#1c1816']};
const cT=document.querySelector('#titolo');let tt;
export function titolo(a,b='',ms=1700){cT.innerHTML='';const h=document.createElement('b'),p=document.createElement('span');h.textContent=a;p.textContent=b;cT.append(h,p);cT.className='';void cT.offsetWidth;cT.style.setProperty('--d',ms+'ms');cT.className='on';document.body.classList.add('cinema');clearTimeout(tt);tt=setTimeout(()=>cT.className='',ms)}
export function fineCinema(){clearTimeout(tt);cT.className='';document.body.classList.remove('cinema')}
/* cerchio di rune e colonna di luce */
let ru,co;function attrezzi(sc){if(ru)return;
 ru=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color},k:{value:0},uT:U.t},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform vec3 c;uniform float k,uT;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float an(float r,float R,float w){return smoothstep(w,0.,abs(r-R));}
float rn(float a,float r,float N,float R0,float R1,float g){float q=(a+g)/6.2832*N;vec2 id=vec2(floor(q),N),f=vec2(fract(q),(r-R0)/(R1-R0));if(f.y<0.||f.y>1.)return 0.;vec2 g3=f*vec2(4.,5.);vec2 ci=floor(g3);if(ci.x>2.||ci.y<1.||ci.y>3.)return 0.;vec2 fr=abs(fract(g3)-.5);return step(.45,h(ci+id*7.3))*smoothstep(.5,.38,max(fr.x,fr.y));}
float st(vec2 p,float R){float m=0.;for(int i=0;i<3;i++){float a=float(i)*2.0944;vec2 n=vec2(sin(a),cos(a));m=max(m,dot(p,n));}return smoothstep(.022,0.,abs(m-R));}
void main(){float r=length(u),a=atan(u.x,u.y)+3.1416;float g=uT*.7,s=sin(g),q=cos(g);vec2 p=mat2(q,-s,s,q)*u;float v=an(r,.96,.018)+an(r,.74,.014)+an(r,.44,.012)+rn(a,r,18.,.76,.94,g*1.3)+rn(a,r,10.,.46,.58,-g*2.)*.8+(st(p,.31)+st(-p,.31))*step(r,.64);v+=smoothstep(1.,.0,r)*.16;v*=smoothstep(k*1.25,k*1.25-.2,r);gl_FragColor=vec4(c*v*1.9*min(1.,k*3.),1.);
#include <colorspace_fragment>
}`}));ru.position.y=.03;ru.renderOrder=3;
 co=new T.Mesh(new T.CylinderGeometry(.62,.5,3.4,28,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color},k:{value:0},uT:U.t},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 c;uniform float k,uT;void main(){float s=.5+.5*sin(u.x*50.27+sin(u.y*5.-uT*6.)*1.4);s*=.5+.5*sin(u.x*25.13-uT*3.);gl_FragColor=vec4(c*pow(1.-u.y,2.)*(.18+s*.9)*k,1.);}'}));co.position.y=1.7;co.renderOrder=4;ru.visible=co.visible=false;sc.add(ru,co)}
/* Cavallo, Alfiere, Regina e Re: carica, colpo al rallentatore, onda d'urto */
export async function epico(x,tema,tipo,nomePezzo,corsa){const{a,v,S,D,fx,an,w,su,cn}=x,[c1,c2,fum]=FUOCO[tema];const RE=tema==='reale';attrezzi(x.sc);titolo(COLPI[tema][tipo],nomePezzo,1750);fx.scuro=RE?.55:1;fx.fuocoP=S;RE||su('carica');cn.t.copy(S).setY(.7);
  for(const m of[ru,co]){m.visible=!RE;m.position.x=S.x;m.position.z=S.z;m.material.uniforms.c.value.set(x.ca)}ru.scale.setScalar(3);const y0=a.position.y;
  if(!RE)await an(.85,t=>{ru.material.uniforms.k.value=t;co.material.uniforms.k.value=t*.9;a.material.u.uFlashC.value.set(x.ca);a.material.u.uFlash.value=.22*t;a.position.y=y0+.16*E.o(t);for(let i=0;i<2;i++){const g=random()*6.28,r=1.3+random()*.5,y=random()*1.5;fx.em(1,{p:V(S.x+sin(g)*r,y,S.z+cos(g)*r),c:x.ca,s:.11,l:.5,v:[-sin(g)*r*2,(.7-y)*2,-cos(g)*r*2],vr:.1,drag:.1})}fx.em(1,{p:S.clone().setY(.1),sp:.7,c:tema==='abissi'?'#dffcff':'#8a80a0',s:.3,s2:.7,l:1,k:2,add:0,a:.35,v:[0,.35,0],vr:.5})},E.lin);
  if(!RE)fx.anello(S,x.ca,2.4,.45);if(!RE)fx.lampo(S.clone().setY(.8),x.ca,45);an(.3,t=>{ru.material.uniforms.k.value=1-t;co.material.uniforms.k.value=.9*(1-t);a.material.u.uFlash.value=.22*(1-t)}).then(()=>ru.visible=co.visible=false);
  const t0=cn.t.clone(),t1=S.clone().lerp(D,.8).setY(.75);an(.55,t=>cn.t.lerpVectors(t0,t1,t));await an(RE?.45:.14,t=>{if(!RE)a.position.y=y0+.16*(1-t)});fx.fuocoP=D;
  let fatto=0;fx.guarda=()=>{if(fatto||v.visible)return;fatto=1;const p=D.clone().setY(.7);if(RE){fx.lento(.25,.32);fx.botta(p,'#ffe8c0',.55);su('botto');fx.schegge(D,x.pezzi,22,4.5);fx.em(26,{p:D.clone().setY(.2),sp:.4,c:'#c2b08c',c2:'#8a7a60',s:.5,s2:1.7,l:1.7,k:2,add:0,a:.6,vr:2.3,v:[0,.55,0]});fx.em(26,{p,sp:.3,c:'#ffe2a0',c2:'#ff8a30',s:.06,l:.8,k:3,g:6,vr:5});return}fx.botta(p,x.ca,1);fx.lento(.22,.38);su('botto');fx.fuoco(p,tipo==='q'||tipo==='k'?1.35:1.05,.95,c1,c2,fum);fx.anello(D,c1,3.4,.7);fx.anello(D,x.ca,5,1,.1);fx.lampo(p,c1,42);fx.schegge(D,x.pezzi,34,6);fx.em(46,{p,sp:.7,c:c1,c2,s:.07,l:.9,k:3,g:4,vr:6});fx.em(18,{p:D.clone().setY(.15),sp:.4,c:tema==='abissi'?'#bfeaf4':fum,s:.5,s2:1.5,l:1.5,k:2,add:0,a:.6,vr:2.2,v:[0,.5,0]})};
  try{await corsa();fx.guarda?.()}finally{fx.guarda=null;fx.scuro=0;ru.visible=co.visible=false;fineCinema()}await w(.12)}
/* ───── SCACCO MATTO: arriva il drago del regno ───── */
const geo={};
/* ogni drago ha il suo soffio: fuoco, vento di foglie, getto d'acqua e fulmini, raggio al plasma */
function fiato(fx,tema,p,b,c1,c2,cg,su,t){const d=b.clone().sub(p),L=d.length();d.normalize();const v=L/.45,V3=[d.x*v,d.y*v,d.z*v];
 if(tema==='oscuro')return fx.soffio(p,b,c1,c2,14);
 if(tema==='elfico'){fx.soffio(p,b,c1,c2,6);const f=['#8be36a','#d8ff7a','#ffd86b','#ffb0dc'];for(let i=0;i<9;i++){const a=t*40+i*2.1,l=V(cos(a),sin(a),0).multiplyScalar(.25+.1*(i%3));fx.em(1,{p:p.clone().add(l),c:f[i%4],s:.17,s2:.13,l:.55,k:3,add:.35,v:V3,vr:1.5,drag:.25})}if(random()<.4)fx.anello(b.clone().setY(.1),c2,1.8,.5);return}
 if(tema==='abissi'){for(let i=0;i<7;i++){const a=t*46+i*.9,l=V(cos(a),sin(a),0).multiplyScalar(.16);fx.em(1,{p:p.clone().add(l),c:'#4ac4f0',c2,s:.24,s2:.65,l:.5,k:4,a:.38,v:V3,vr:.6,drag:.2})}fx.em(6,{p,sp:.12,c:'#eaffff',s:.13,l:.6,k:1,v:V3,vr:1.6,drag:.3});if(random()<.5){fx.fulmine(p,b.clone().add(V((random()-.5)*.8,random()*.8,(random()-.5)*.8)),'#8af0ff',.03,.1);su('scossa',.7+random()*.6)}return}
 fx.raggio(p,b,cg,.075+.03*random(),.05);fx.raggio(p,b,c2,.15+.04*random(),.04,false);for(let i=0;i<3;i++){const q=p.clone().lerp(b,random());fx.em(1,{p:q,sp:.2,c:cg,s:.12,l:.35,k:3,vr:1.6})}fx.em(9,{p:b,sp:.1,c:'#fff0c0',c2,s:.08,l:.7,k:3,g:7,v:[0,3,0],vr:4.2})}
async function boom({K,re,vince,pz,fx,an,su,cn,c1,c2,fum,cg}){
  // silenzio, tutto viene risucchiato…
  su('risucchio');await an(.42,t=>{const s=1-.75*t;re.scale.setScalar(s);for(let i=0;i<7;i++){const u=random()*6.28,r=2.6*(1.1-t),y=random()*1.6;fx.em(1,{p:V(K.x+sin(u)*r,.2+y,K.z+cos(u)*r),c:c1,s:.12,l:.22,v:[-sin(u)*r*4,(.7-y)*3,-cos(u)*r*4],vr:.1,drag:.1})}fx.scossa=.05},E.i);
  // …BOOM
  re.visible=false;const C=K.clone().setY(.9);cn.d=15.5;cn.t.copy(K).lerp(V(0,0,0),.35).setY(1.1);su('apocalisse');fx.lento(.16,.75);fx.botta(C,c1,2.6);fx.scuro=.25;ru.visible=co.visible=false;fx.lampo(C.clone().setY(3),c1,60);
  fx.fuoco(C,3.3,1.9,c1,c2,fum);for(let i=0;i<7;i++){const u=i/7*6.28+random(),r=1.5+random()*1.2;an(.05+i*.045,()=>{},E.lin).then(()=>fx.fuoco(C.clone().add(V(sin(u)*r,.2+random()*1.6,cos(u)*r)),.9+random()*.9,1.1+random()*.5,c1,c2,fum))}
  fx.anello(K,'#ffffff',6,.55);fx.anello(K,c1,10,1.1,.12);an(.18,()=>{},E.lin).then(()=>fx.anello(K,cg,13,1.4,.08));
  fx.em(170,{p:C,sp:1.4,c:c1,c2,s:.13,s2:.05,l:1.7,k:3,g:5,vr:11,drag:.8});fx.em(60,{p:C,sp:1.6,c:c2,c2:fum,s:.7,s2:1.6,l:1.1,k:4,vr:8,drag:3,a:.6});fx.em(60,{p:K.clone().setY(.2),sp:.6,c:fum,s:.9,s2:2.4,l:2.6,k:2,add:0,a:.8,vr:6,drag:2.2,v:[0,.7,0]});
  const mo=re.userData.pezzi;fx.schegge(K,mo,110,11,1.3);
  // tutta l'armata sconfitta vola via
  for(const s in pz){const m=pz[s];if(m===re||m.userData.c===vince)continue;const d=m.position.clone().sub(K).setY(0),L=d.length()||1;d.normalize();const f=(8.5-L*.55)*(.75+random()*.5),vx=d.x*f,vz=d.z*f,vy=4.2+random()*4,p0=m.position.clone(),rx=(random()-.5)*14,rz=(random()-.5)*14;m.rotation.order='XYZ';
    an(.03+L*.035,()=>{},E.lin).then(()=>an(1.7,t=>{const q=t*1.7;m.position.set(p0.x+vx*q,p0.y+vy*q-5.2*q*q,p0.z+vz*q);m.rotation.set(rx*q,rz*q*.5,rz*q);m.material.u.uDisC.value.set(c1);m.material.u.uDis.value=Math.max(0,t-.45)*1.8;m.material.u.uFlash.value=.5*(1-t);m.material.u.uFlashC.value.set(c2);if(random()<.4)fx.em(1,{p:m.position,sp:.1,c:c1,c2,s:.3,l:.5,k:4,vr:.3})},E.lin).then(()=>m.visible=false))}
  // colonna di fumo a fungo
  an(1.9,t=>{fx.em(2,{p:C.clone().setY(.4+t*3.4),sp:.35+.5*t,c:c2,c2:fum,s:.7,s2:1.7,l:1.2,k:2,add:.25*(1-t),a:.75,v:[0,1.6,0],vr:.7+1.8*t})},E.lin);
}
/* ───── SCACCO MATTO del regno reale: l'assedio ───── */
async function assedio({sc,re,vince,pz,fx,an,w,su,cn,cAz}){const[c1,c2,fum]=FUOCO.reale,K=re.position.clone(),o={},Y=V(0,1,0);scenaReale(o);const cg='#ffc46a',A=cAz+.32,lat=V(cos(A),0,-sin(A)),av=V(sin(A),0,cos(A));if(lat.dot(K)>0)lat.negate();const tmp=[],nuovo=q=>{const m=new T.Mesh(q,materiale({stile:4}));m.castShadow=true;m.visible=false;sc.add(m);tmp.push(m);return m};
  cn.az=A;cn.on=1;cn.d=11;cn.pol=1.2;cn.t.copy(K).setY(.8);fx.fuocoP=K;titolo('Scacco matto','Assedio al castello',3600);su('campana');fx.lento(.35,.5);an(.8,t=>{fx.scuro=.6*t});await w(.7);su('corno');
  const vi=Object.values(pz).filter(m=>m.userData.c===vince);vi.filter(m=>m.userData.t==='n').forEach(m=>{su('nitrito');an(1.3,t=>{const k=sin(t*PI);m.rotation.x=-.2*k;m.position.y=.3*k;m.material.u.uPasso.value=t*16;m.material.u.uAmp.value=.8*k},E.lin)});await w(.7);cn.t.copy(K).addScaledVector(lat,.8).setY(1.5);cn.d=13;
  // il cielo si riempie di frecce
  su('fischio');const N=70,or=K.clone().addScaledVector(lat,15).addScaledVector(av,-9).setY(9),L=[];for(let i=0;i<N;i++){const f=nuovo(o.dardo),g=random()*6.28,r=.45+2.6*Math.sqrt(random()),e=K.clone().add(V(sin(g)*r,.2,cos(g)*r)),p=or.clone().add(V((random()-.5)*6,random()*3,(random()-.5)*6)),q=V(0,0,0),pr=V(0,0,0),dl=random()*1.1;f.scale.setScalar(1.7);const pos=(t,v)=>{v.lerpVectors(p,e,t);v.y+=7*t*(1-t);return v};L.push(an(dl+.01,()=>{},E.lin).then(()=>{f.visible=true;return an(.95,t=>{pos(t,f.position);pos(Math.min(1,t+.02),q);pos(Math.min(1,t+.02)-.02,pr);f.quaternion.setFromUnitVectors(Y,q.sub(pr).normalize());fx.em(1,{p:f.position,sp:.03,c:'#ffd080',c2:'#ff4a10',s:.2,s2:.05,l:.26,k:4,vr:.2})},E.lin)}).then(()=>{if(i%4===0)su('taglio',.5+random()*.5);fx.em(2,{p:e,c:'#c2b08c',s:.14,l:.5,k:2,add:0,a:.6,vr:.8})}))}
  await w(1.15);an(1,t=>{re.position.x=K.x+(random()-.5)*.03;re.rotation.z=(random()-.5)*.05},E.lin);await Promise.all(L);
  // tre massi infuocati: due vicini, il terzo e' quello giusto
  const M0=K.clone().addScaledVector(lat,17).addScaledVector(av,-12).setY(5);const masso=async(e,s,dur)=>{const m=nuovo(o.masso);m.visible=true;m.scale.setScalar(s);su('fischio');await an(dur,t=>{m.position.lerpVectors(M0,e,t);m.position.y+=9*t*(1-t);m.rotation.set(t*8,t*5,0);fx.em(9,{p:m.position,sp:.13*s,c:c1,c2,s:.42*s,s2:.15,l:.55,k:4,vr:.6});fx.em(1,{p:m.position,sp:.1,c:'#4a423a',s:.35*s,s2:.9*s,l:1.5,k:2,add:0,a:.6,vr:.3});fx.lampo(m.position,c1,20)},E.lin);m.visible=false};
  const lato=async(k,dl)=>{await an(dl,()=>{},E.lin);const e=K.clone().addScaledVector(lat,1.5*k).addScaledVector(av,-1.3*k).setY(.2);await masso(e,1.5,1.05);su('esplosione');su('schianto');fx.scossa=.4;fx.fuoco(e.clone().setY(.6),1.15,.9,c1,c2,fum);fx.schegge(e,['#6d675e','#8a8478','#5a3018'],36,6);fx.em(16,{p:e,sp:.4,c:fum,s:.5,s2:1.6,l:1.6,k:2,add:0,a:.6,vr:2,v:[0,.6,0]})};
  await Promise.all([lato(1,.01),lato(-1,.45)]);cn.d=12;fx.scuro=.8;fx.lento(.5,.9);await masso(K.clone().setY(1),2.6,1.25);
  await boom({K,re,vince,pz,fx,an,su,cn,c1,c2,fum,cg});tmp.forEach(m=>{sc.remove(m);m.material.dispose()});await w(1.1);fx.scuro=0;su('corno');vi.forEach((m,i)=>{const n=m.userData.t==='n';an(1.4+.02*i,t=>{const k=Math.abs(sin(t*PI*(n?1:3)));m.position.y=k*(n?.34:.1);if(n){m.rotation.x=-.2*k;m.material.u.uPasso.value=t*15;m.material.u.uAmp.value=.8*k}},E.lin)});await w(1.3);for(const k in o)o[k].dispose();fineCinema();cn.on=0;cn.d=cn.pol=null}
export async function apocalisse({sc,re,vince,tema,pz,fx,an,w,su,cn,cAz,rim}){if(tema==='reale')return assedio({sc,re,vince,pz,fx,an,w,su,cn,cAz});attrezzi(sc);const pelle=PELLI[tema][vince],[c1,c2,fum]=FUOCO[tema],K=re.position.clone(),key=tema+vince,cg=pelle.glow[0];geo[key]??=dragoGrande(pelle,tema);const F=FORMA[tema],ST={oscuro:0,elfico:1,abissi:2,robot:3}[tema];
  const g=new T.Group,mt=[],mk=q=>{const m=materiale({ns:3,rim:cg,rimF:.4,sq:q===geo[key].corpo?F.sq:0,stile:ST,glo:.8});mt.push(m);const o=new T.Mesh(q,m);o.castShadow=true;g.add(o);return o},corpo=mk(geo[key].corpo),as=mk(geo[key].as),ad=mk(geo[key].ad);as.position.set(-F.piv[0],F.piv[1],F.piv[2]);ad.position.set(...F.piv);g.scale.setScalar(.001);sc.add(g);
  let fase=0,batt=5.5,amp=.62;fx.volo=dt=>{fase+=dt*batt*F.batt;const f=sin(fase)*F.amp+(tema==='robot'?.05:.12);ad.rotation.z=f;as.rotation.z=-f;ad.rotation.y=.12*cos(fase);as.rotation.y=-.12*cos(fase);if(tema==='abissi'){g.rotateZ(0);corpo.rotation.z=.12*sin(fase*.7);ad.rotation.x=as.rotation.x=.18*cos(fase)}if(tema==='elfico')corpo.rotation.y=.05*sin(fase*.6);if(tema==='robot'&&g.scale.x>.5)for(const k of[-1,1])fx.em(2,{p:g.localToWorld(V(k*1.75,.2,-.3)),sp:.05,c:cg,c2,s:.2,l:.3,v:[0,-.6,0],vr:.5})};
  // da che lato: di profilo rispetto alla telecamera, dalla parte con più spazio
  const A=cAz+.32,lat=V(cos(A),0,-sin(A)),av=V(sin(A),0,cos(A));if(lat.dot(K)>0)lat.negate();cn.az=A;cn.on=1;cn.d=13.5;cn.pol=1.24;cn.t.copy(K).setY(.8);fx.fuocoP=K;
  titolo('Scacco matto',NOMEDRAGO[tema],3600);su('campana');fx.lento(.35,.5);fx.anello(K,'#ff3a2a',3,1);
  for(const m of[ru,co]){m.visible=true;m.position.x=K.x;m.position.z=K.z;m.material.uniforms.c.value.set(cg)}ru.scale.setScalar(4.4);
  await an(.8,t=>{fx.scuro=t;ru.material.uniforms.k.value=t;co.material.uniforms.k.value=t*.6;re.position.x=K.x+(random()-.5)*.05*t;fx.scossa=Math.max(fx.scossa,.05*t)},E.lin);su('ruggito');
  // entra in picchiata girando attorno alla scacchiera
  const H=K.clone().addScaledVector(lat,4.1).addScaledVector(av,-.5).setY(2.7),cu=new T.CatmullRomCurve3([H.clone().addScaledVector(lat,16).addScaledVector(av,-14).setY(13),H.clone().addScaledVector(lat,3).addScaledVector(av,-9).setY(6.5),K.clone().addScaledVector(lat,-5).addScaledVector(av,-5).setY(4.4),K.clone().addScaledVector(lat,-3.6).addScaledVector(av,1.4).setY(4.3),K.clone().addScaledVector(lat,1.6).addScaledVector(av,2.2).setY(4.2),H]),meta=V(0,0,0),q0=new T.Quaternion,tm=new T.Object3D,t0=cn.t.clone(),t1=K.clone().addScaledVector(lat,1.7).setY(2.35);
  await an(2.5,t=>{cu.getPoint(t,g.position);g.scale.setScalar(F.s);const q=cu.getTangent(Math.min(t,.999));meta.copy(g.position).add(q);if(t>.72){const k=E.io((t-.72)/.28);meta.lerp(K.clone().setY(1.3),k)}g.lookAt(meta);const c=cu.getTangent(Math.min(1,t+.05)).cross(q).y;g.rotateZ(Math.max(-.7,Math.min(.7,c*3.2))*(1-Math.max(0,t-.72)/.28));batt=t>.7?7.5:4.6;cn.t.lerpVectors(t0,t1,E.io(t));fx.em(2,{p:g.localToWorld(V((random()-.5)*5,.3,-1)),c:cg,c2,s:.12,l:.8,vr:.4});fx.em(1,{p:g.localToWorld(V(0,0,-4)),sp:.5,c:fum,s:.6,s2:1.3,l:1.1,k:2,add:0,a:.45,vr:.4})},t=>t<.6?t*1.12:.672+(1-Math.pow(1-(t-.6)/.4,2))*.328);
  // prende fiato
  const boc=()=>corpo.localToWorld(V(...F.boc)),ry=g.quaternion.clone();su('carica');fx.scossa=.15;
  await an(.7,t=>{batt=8;g.position.y=2.7+.25*t;g.position.addScaledVector(lat,.006);const p=boc();for(let i=0;i<3;i++){const u=random()*6.28,r=.9;fx.em(1,{p:p.clone().add(V(sin(u)*r,cos(u)*r,(random()-.5)*r)),c:c1,s:.13,l:.35,v:[-sin(u)*2.4,-cos(u)*2.4,0],vr:.2,drag:.1})}fx.lampo(p,c1,30*t);corpo.material.u.uFlashC.value.set(c2);corpo.material.u.uFlash.value=.14*t},E.lin);
  // SOFFIO
  su('ruggito',{oscuro:.75,elfico:1.35,abissi:.55,robot:.9}[tema]);su(tema==='robot'?'raggio':'soffione');cn.d=12;re.material.u.uFlashC.value.set(c1);re.material.u.uDisC.value.set(c1);
  await an(1.35,t=>{const p=boc(),b=K.clone().setY(.6);g.position.y=2.95+.06*sin(t*30);fiato(fx,tema,p,b,c1,c2,cg,su,t);fx.em(5,{p:b,sp:.35,c:c1,c2,s:.5,s2:1,l:.45,k:4,v:[-lat.x*3,1,-lat.z*3],vr:2});fx.lampo(b,c1,45+20*random());fx.scossa=.14+.12*t;re.material.u.uFlash.value=.2+1.6*t*t;re.position.y=t*.35;re.position.x=K.x+(random()-.5)*.06;re.position.z=K.z+(random()-.5)*.06;corpo.material.u.uFlash.value=.14*(1-t)},E.lin);
  await boom({K,re,vince,pz,fx,an,su,cn,c1,c2,fum,cg});
  await an(1.5,t=>{g.position.addScaledVector(lat,.03*(1-t));g.position.y+=.025},E.lin);
  // il drago ruggisce e se ne va
  su('ruggito');const u0=g.position.clone(),via=new T.CatmullRomCurve3([u0,u0.clone().addScaledVector(lat,-3).addScaledVector(av,-3).setY(5.5),u0.clone().addScaledVector(lat,-10).addScaledVector(av,-12).setY(11),u0.clone().addScaledVector(lat,-24).addScaledVector(av,-26).setY(17)]);fx.scuro=0;const qa=g.quaternion.clone();
  an(2.6,t=>{via.getPoint(t,g.position);batt=8-3*t;tm.position.copy(g.position);tm.lookAt(g.position.clone().add(via.getTangent(t)));g.quaternion.copy(qa).slerp(tm.quaternion,Math.min(1,t*4))},E.q).then(()=>{sc.remove(g);mt.forEach(m=>m.dispose());fx.volo=null});
  const vi=Object.values(pz).filter(m=>m.userData.c===vince);vi.forEach((m,i)=>{const y=m.position.y;an(1.5+.02*i,t=>{m.position.y=y+Math.abs(sin(t*PI*3))*.4},E.lin)});await w(1);fineCinema();cn.on=0;cn.d=cn.pol=null}
