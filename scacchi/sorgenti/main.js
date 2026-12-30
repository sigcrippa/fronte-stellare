import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {Chess} from 'chess.js';
import {pezzi,oggetti,REGNI} from './models.js';
import {materiale,U} from './mat.js';
import {mondo,M} from './mondi.js';
import {FX} from './fx.js';
import {CAT,E,NOMI} from './catture.js';
import {caricaReale} from './reale.js';
import {epico,apocalisse,fineCinema} from './epico.js';
import {Stanza,nuovoCodice,pulisci} from './rete.js';
import {audio,suona} from './suoni.js';
const $=s=>document.querySelector(s),V=(x,y,z)=>new T.Vector3(x,y,z),{PI,sin,cos,random}=Math,aspetta=ms=>new Promise(r=>setTimeout(r,ms));
/* ───── memoria del telefono ───── */
const CH='scacchi-regni-1';let D={nome:'',tema:'oscuro',suono:true,graf:'bella',cine:true,id:random().toString(36).slice(2,12)};
try{Object.assign(D,JSON.parse(localStorage.getItem(CH)||'{}'))}catch{}if(!M[D.tema])D.tema='oscuro';
const salva=()=>{try{localStorage.setItem(CH,JSON.stringify(D))}catch{}};salva();audio.on=D.suono;
/* ───── grafica ───── */
let ren;try{ren=new T.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'})}catch(e){$('#velo').textContent='Questo dispositivo non riesce a mostrare la grafica 3D. Prova con un altro telefono o con un browser aggiornato.';throw e}ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;let om=0;
const sc=new T.Scene,cam=new T.PerspectiveCamera(32,2,.3,200);
const sole=new T.DirectionalLight('#fff',3);sole.castShadow=true;sole.shadow.mapSize.set(2048,2048);const o=sole.shadow.camera;o.left=o.bottom=-8.2;o.right=o.top=8.2;o.near=1;o.far=32;sole.shadow.bias=-.0006;sole.shadow.normalBias=.025;sole.shadow.radius=2.5;
const riemp=new T.DirectionalLight('#fff',1);sc.add(sole,sole.target,riemp);const fx=new FX(sc);
let comp,bloom,finale;const DPR=Math.min(devicePixelRatio||1,2.5);let dpr=Math.min(DPR,2);
function componi(){comp?.dispose();const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});comp=new EffectComposer(ren,rt);comp.addPass(new RenderPass(sc,cam));bloom=new UnrealBloomPass(new T.Vector2(4,4),.5,.5,.9);comp.addPass(bloom);comp.addPass(new OutputPass);
  finale=new ShaderPass({uniforms:{tDiffuse:{value:null},uO:{value:[new T.Vector4,new T.Vector4]},uA:{value:2},uP:{value:new T.Vector2(.001,.001)},uL:{value:new T.Vector4},uS:{value:new T.Vector3}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform vec4 uO[2],uL;uniform vec3 uS;uniform float uA;uniform vec2 uP;varying vec2 u;void main(){vec2 k=u;float ab=0.;for(int i=0;i<2;i++){vec2 d=(u-uO[i].xy)*vec2(uA,1.);float r=length(d)+1e-4,w=smoothstep(.16,0.,abs(r-uO[i].z))*uO[i].w;k-=d/r*w/vec2(uA,1.);ab+=w;}
vec4 c=texture2D(tDiffuse,k);{vec3 m=(texture2D(tDiffuse,k+vec2(uP.x,0.)).rgb+texture2D(tDiffuse,k-vec2(uP.x,0.)).rgb+texture2D(tDiffuse,k+vec2(0.,uP.y)).rgb+texture2D(tDiffuse,k-vec2(0.,uP.y)).rgb)*.25;c.rgb+=clamp((c.rgb-m)*.38,-.05,.05);}if(ab>.001){vec2 o=(k-.5)*ab*.5;c.r=texture2D(tDiffuse,k+o).r;c.b=texture2D(tDiffuse,k-o).b;}
float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(vec3(l),c.rgb,1.12);c.rgb=mix(c.rgb,c.rgb*c.rgb*(3.-2.*c.rgb),.32);vec2 q=u-.5;c.rgb*=1.-dot(q,q)*.62;float sd=length((u-uS.xy)*vec2(uA,1.));c.rgb*=mix(1.,mix(1.,.36,smoothstep(.32,1.15,sd)),uS.z);c.rgb+=uL.rgb*uL.w*(1.2-length(q));gl_FragColor=c;}`});comp.addPass(finale)}
componi();
let W=1,H=1;function misura(){U.fine.value=D.graf==='bella'?1:0;W=innerWidth;H=innerHeight;const d=D.graf==='bella'?dpr:Math.min(dpr,1.25);ren.setPixelRatio(d);ren.setSize(W,H,false);comp.setPixelRatio(d);comp.setSize(W,H);bloom.setSize(W*d/2,H*d/2);cam.aspect=W/H;finale.uniforms.uA.value=W/H;finale.uniforms.uP.value.set(1/(W*d),1/(H*d));fx.m.uniforms.h.value=H*d/(2*Math.tan(16*PI/180));inquadra();$('#gira').hidden=W>=H||giraOk}
/* ───── telecamera: da dietro, circa 45 gradi ───── */
let giraOk=false;const POL=50*PI/180,cr={az:0,pol:POL,zoom:1,d:14,az0:0},cn={k:0,on:0,t:V(0,0,0),az:0,d:null,pol:null,kd:6.6,kp:1.12};let cAz=0,cPol=POL,cZ=1;
function inquadra(){const pt=[];for(const x of[-4.35,4.35])for(const z of[-4.35,4.35])pt.push(V(x,z<0?1.2:0,z),V(x,-.1,z));let a=6,b=45;for(let i=0;i<18;i++){const m=(a+b)/2;metti(cam,0,POL,m,V(0,0,.12));cam.updateMatrixWorld();cam.updateProjectionMatrix();pt.every(p=>{const q=p.clone().project(cam);return Math.abs(q.x)<.97&&q.y<.95&&q.y>-.97})?b=m:a=m}cr.d=b}
function metti(c,az,pol,d,t){c.position.set(t.x+sin(az)*sin(pol)*d,t.y+cos(pol)*d,t.z+cos(az)*sin(pol)*d);c.lookAt(t)}
const vicino=(a,b)=>b-Math.round((b-a)/(2*PI))*2*PI;
/* ───── mondo e pezzi ───── */
let mo,temaOra,geoP={},geoO={};const gp=new T.Group;sc.add(gp);let pz={},tolti=[];
const stile=c=>{const d=M[temaOra],r=c==='w'?d.rimW:d.rimB;return{ns:6,ao:1,glo:.62,stile:{oscuro:0,elfico:1,abissi:2,robot:3,reale:4}[temaOra],rim:r[0],rimF:r[1]}};
const matP=c=>{const m=materiale(stile(c));m.clone0=()=>{const n=matP(c);for(const k in m.u){const s=m.u[k].value;n.u[k].value=s?.clone?s.clone():s}return n};return m};
async function vaiMondo(t){if(t===temaOra)return;$('#velo').classList.add('on');await aspetta(260);if(t==='reale')try{await caricaReale()}catch(e){console.error(e);t=temaOra||'oscuro';if(t===temaOra){$('#velo').classList.remove('on');return}}const v=mo;temaOra=t;fx.p.forEach(q=>q.l=0);D.tema=t;salva();document.body.dataset.t=t;
  geoP[t]??=pezzi(t);geoO[t]??=oggetti(t);if(v){sc.remove(v.g);v.dispose()}mo=mondo(t,ren);sc.add(mo.g);const d=mo.d;sc.environment=mo.env;sc.environmentIntensity=d.env;sc.fog=new T.FogExp2(d.fog[0],d.fog[1]);ren.toneMappingExposure=d.esp;U.caus.value=t==='abissi'?.42:0;
  sole.color.set(d.luce[0]);sole.intensity=d.luce[1];sole.position.set(...d.luce[2]).normalize().multiplyScalar(16);riemp.color.set(d.riemp[0]);riemp.intensity=d.riemp[1];riemp.position.set(...d.riemp[2]);bloom.strength=d.bloom[0];bloom.radius=d.bloom[1];bloom.threshold=d.bloom[2];
  sistema();segna();const pv=Object.values(geoO[t]).map(g=>{const m=new T.Mesh(g,g===geoO[t].bolla?mBolla:materiale());m.scale.setScalar(.001);sc.add(m);return m});fx.raggio(V(0,-3,0),V(0,-3.1,0),'#000',.001,.01);fx.anello(V(0,-3,0),'#000',.01,.01);try{await ren.compileAsync(sc,cam)}catch{}disegna(.016);pv.forEach(m=>{sc.remove(m);if(m.material!==mBolla)m.material.dispose()});$('#velo').classList.remove('on')}
const mBolla=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-max(dot(n,v),0.),2.2);vec3 c=.5+.5*cos(vec3(0.,2.1,4.2)+f*7.+n.y*3.);float h=pow(max(dot(reflect(-normalize(vec3(.4,.8,.5)),n),v),0.),50.);gl_FragColor=vec4(mix(vec3(.75,1.,1.),c,.4)*(.4+f*1.5)+h*2.,f*.75+.07+h);}'});
const px=s=>V(s.charCodeAt(0)-100.5,0,4.5-s[1]);const rotB=c=>c==='w'?PI:0;
function crea(c,t){const m=new T.Mesh(geoP[temaOra][c+t],matP(c));m.castShadow=m.receiveShadow=true;m.rotation.order='YXZ';m.rotation.y=rotB(c);m.userData={c,t};return m}
function butta(m){gp.remove(m);m.material.dispose()}
function posaTolto(m){const{c}=m.userData,n=tolti.filter(x=>x!==m&&x.userData.c===c).length;m.visible=true;m.scale.setScalar(.52);m.material.dispose();m.material=matP(c);const k=c==='b'?1:-1;m.rotation.set(0,-k*PI/2,0);m.position.set(k*(5.22+Math.floor(n/8)*.52),-.6,k*(3.7-(n%8)*.62));tolti.push(m)}
function sistema(){for(const k in pz)butta(pz[k]);tolti.forEach(butta);pz={};tolti=[];gp.rotation.y=0;if(!temaOra)return;const ch=P.ch;ch.board().flat().forEach(q=>{if(q){const m=crea(q.color,q.type);m.position.copy(px(q.square));gp.add(m);pz[q.square]=m}});
  for(const h of ch.history({verbose:true}))if(h.captured){const m=crea(h.color==='w'?'b':'w',h.captured);gp.add(m);posaTolto(m)}}
/* ombra di contatto: ogni pezzo poggia davvero sulla scacchiera */
const omb=new T.InstancedMesh(new T.PlaneGeometry(1.12,1.12).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;varying float k;void main(){u=uv*2.-1.;k=instanceMatrix[1][1];gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying float k;void main(){float r=length(u);gl_FragColor=vec4(0.,0.,0.,smoothstep(1.,.48,r)*.62*k);}'}),34),ombO=new T.Object3D;omb.frustumCulled=false;omb.renderOrder=1;sc.add(omb);
const ombre=()=>{let i=0;for(const m of gp.children){if(i>=34)break;const y=m.position.y;if(!m.visible||m.scale.x<.6||y<-.2||y>1.3||Math.abs(m.position.x)>4.4)continue;ombO.position.set(m.position.x,.006,m.position.z);ombO.scale.set(m.scale.x,Math.max(.01,1-y*.9),m.scale.z);ombO.updateMatrix();omb.setMatrixAt(i++,ombO.matrix)}omb.count=i;omb.instanceMatrix.needsUpdate=true};
/* ───── segni sulle caselle ───── */
const mk=(tipo)=>new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color},k:{value:tipo},uT:U.t},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform vec3 c;uniform float k,uT;void main(){float r=length(u),q=max(abs(u.x),abs(u.y)),p=.85+.15*sin(uT*4.),a;
if(k<.5)a=smoothstep(.34,.3,r)*.85+smoothstep(.62,.3,r)*.3*p;else if(k<1.5)a=smoothstep(.1,.02,abs(r-.82))*1.+smoothstep(1.,.5,r)*.3*p;else if(k<2.5)a=smoothstep(.98,.95,q)*(.2+.55*smoothstep(.7,.96,q));else if(k<3.5)a=smoothstep(.98,.95,q)*(.35+.6*smoothstep(.55,.96,q))*p;else a=smoothstep(1.,.1,r)*.95*(.7+.3*sin(uT*7.));gl_FragColor=vec4(c*1.05,a*.85);
#include <colorspace_fragment>
}`}));
const seg={m:[],c:[],u:[mk(2),mk(2)],s:mk(3),k:mk(4)};for(const m of[...seg.u,seg.s,seg.k]){m.visible=false;sc.add(m)}
const metS=(m,sq,c,y=.012)=>{m.visible=true;m.position.copy(px(sq)).setY(y);m.material.uniforms.c.value.set(c);m.renderOrder=2};
let sel=null,mosse=[];
function segna(){const d=M[temaOra];if(!d)return;[...seg.m,...seg.c,...seg.u,seg.s,seg.k].forEach(m=>m.visible=false);const u=P.ch.history({verbose:true}).at(-1);if(u&&P.modo){metS(seg.u[0],u.from,d.ultima,.01);metS(seg.u[1],u.to,d.ultima,.01)}
  if(P.modo&&P.ch.inCheck()){const t=P.ch.turn();for(const s in pz)if(pz[s].userData.t==='k'&&pz[s].userData.c===t)metS(seg.k,s,'#ff2a1a',.016)}
  if(sel){metS(seg.s,sel,d.mossa,.014);let a=0,b=0;for(const m of new Map(mosse.map(m=>[m.to,m])).values()){const L=m.captured?seg.c:seg.m,i=m.captured?b++:a++;if(!L[i]){L[i]=mk(m.captured?1:0);sc.add(L[i])}metS(L[i],m.to,m.captured?d.presa:d.mossa,.02)}}}
/* ───── animazioni ───── */
let vel=1;const AN=new Set;const an=(dur,f,e=E.io)=>new Promise(r=>AN.add({t:0,dur,f,e,r})),w=s=>an(s,()=>{},E.lin);
const passoAn=dt=>{for(const a of[...AN]){a.t+=dt*vel;const t=Math.min(1,a.t/a.dur);try{a.f(a.e(t))}catch(x){console.error(x)}if(t>=1){AN.delete(a);a.r()}}};
let coda=Promise.resolve(),occ=0;const inCoda=f=>{occ++;return coda=coda.then(f).catch(x=>{console.error(x);sistema()}).finally(()=>{occ--;if(!occ)vel=1;segna();hud()})};
const fermo=async()=>{vel=80;await coda;vel=1};
async function anima(m){const a=pz[m.from],A=px(m.from),B=px(m.to);if(!a)return sistema();delete pz[m.from];sel=null;segna();const c=m.color,vs=m.isEnPassant()?m.to[0]+m.from[1]:m.to;
  if(m.captured&&pz[vs]){const v=pz[vs];delete pz[vs];const DV=px(vs),dir=B.clone().sub(A).normalize(),ry0=a.rotation.y,ry=vicino(ry0,Math.atan2(dir.x,dir.z)),tmp=[],gl=k=>REGNI[temaOra].pal[k].glow[0];
    const EP='nbqk'.includes(a.userData.t);if(D.cine){cn.on=1;cn.d=EP?null:9.2;cn.t.copy(A).lerp(DV,EP?.3:.72).setY(.55);const az=Math.atan2(dir.x,dir.z)+PI/2;let q=vicino(cAz,az);const q2=vicino(cAz,az+PI);if(Math.abs(q2-cAz)<Math.abs(q-cAz))q=q2;cn.az=cAz+(q-cAz)*.6}
    await an(.24,t=>{a.rotation.y=ry0+(ry-ry0)*t});const p=REGNI[temaOra].pal[v.userData.c];
    const x={az:D.cine?cn.az:cAz,a,v,S:A.clone(),D:DV,dir,lato:V(dir.z,0,-dir.x),ry,an,w,fx,su:suona,ca:gl(c),cv:gl(v.userData.c),pezzi:[p.body[0],p.trim[0],p.base[0]],tmp:o=>tmp.push(o),sc,cn,og:n=>{const g=geoO[temaOra][n],o=new T.Mesh(g,n==='bolla'?mBolla:materiale());o.castShadow=n!=='bolla';o.scale.setScalar(n==='bolla'?.01:1);if(n==='palla')o.visible=false;if(['radice','albero','cervo','farfalla','freccia'].includes(n)){o.scale.setScalar(.001);if(n==='radice')o.scale.setScalar(1.05)}if(n==='spada')o.position.y=9;if(n==='squalo'||n==='tentacolo')o.position.y=-5;if(n==='missile'||n==='teschio'||n==='lama')o.scale.setScalar(.001);sc.add(o);tmp.push(o);return o}};
    try{const tp=a.userData.t,f=()=>CAT[temaOra][tp](x);EP&&D.cine?await epico(x,temaOra,tp,NOMI[temaOra][tp],f):await f()}finally{tmp.forEach(o=>{o.parent?.remove(o);if(o.material!==mBolla)o.material.dispose()});a.scale.setScalar(1);a.position.copy(DV);a.rotation.x=a.rotation.z=0;a.rotation.y=ry;a.material.u.uFlash.value=0;posaTolto(v);cn.on=0;cn.d=cn.pol=null;fx.scuro=0;fineCinema()}
    if(vs!==m.to)await an(.3,t=>a.position.lerpVectors(DV,B,t));await an(.3,t=>{a.rotation.y=ry+(ry0-ry)*t});a.rotation.y=rotB(c)}
  else{const L=A.distanceTo(B),alt=m.piece==='n'?1.15:.16+L*.03,ab=temaOra==='abissi';if(m.piece==='n')suona(temaOra==='reale'?'galoppo':'soffio');if(temaOra==='reale'&&m.piece!=='r'){const g=rotB(c),q=vicino(g,Math.atan2(B.x-A.x,B.z-A.z));await an(.16,t=>{a.rotation.y=g+(q-g)*t});an(.34+L*.055,()=>{},E.lin).then(()=>an(.25,t=>{a.rotation.y=q+(g-q)*t}))}await an(.34+L*.055,t=>{a.position.lerpVectors(A,B,t);a.position.y=sin(t*PI)*alt;a.rotation.x=(m.piece==='n'?.35:.16)*sin(t*PI);if(temaOra==='reale'){a.position.y=m.piece==='n'?sin(t*PI)*.75:'rkq'.includes(m.piece)?.05*sin(t*PI):.03*Math.abs(sin(t*L*7));a.rotation.x=m.piece==='n'?-.3*sin(t*PI*2):.05*sin(t*PI);a.material.u.uPasso.value=t*L*(m.piece==='n'?5:9);a.material.u.uAmp.value=Math.min(1,t*6,(1-t)*6)*(m.piece==='n'?1:.6)}if(ab&&random()<.35)fx.em(1,{p:a.position.clone().setY(a.position.y+.2),sp:.2,c:'#e8ffff',s:.08,l:.9,k:1,g:-1,vr:.2})});a.rotation.x=0;a.material.u.uAmp.value=0}
  a.position.copy(B);pz[m.to]=a;suona('passo');fx.em(7,{p:B.clone().setY(.05),sp:.28,c:temaOra==='robot'?'#d8b48c':temaOra==='abissi'?'#dffcff':'#9a90b8',s:.16,s2:.34,l:.5,k:2,add:0,a:.45,vr:.8});
  const tr=m.isKingsideCastle()?['h','f']:m.isQueensideCastle()?['a','d']:null;if(tr){const r=m.from[1],t=pz[tr[0]+r],s0=px(tr[0]+r),s1=px(tr[1]+r);delete pz[tr[0]+r];pz[tr[1]+r]=t;await an(.5,k=>{t.position.lerpVectors(s0,s1,k);t.position.y=sin(k*PI)*.7});t.position.copy(s1);suona('passo')}
  if(m.promotion){const col=REGNI[temaOra].pal[c].glow[0];suona('magia');fx.anello(B,col,2,.8);await an(.4,t=>{a.scale.set(1-.6*t,1+t,1-.6*t);a.material.u.uFlash.value=t*2;fx.em(3,{p:B.clone().setY(.4),sp:.3,c:col,s:.2,l:.7,v:[0,2,0],vr:.4})});butta(a);const n=crea(c,m.promotion);n.position.copy(B);gp.add(n);pz[m.to]=n;fx.lampo(B.clone().setY(1),col,40);await an(.4,t=>{n.scale.setScalar(t);n.material.u.uFlash.value=1.4*(1-t)},E.back);n.material.u.uFlash.value=0}}
/* ───── partita ───── */
const P={ch:new Chess,modo:null,io:'w',fine:null};let stz=null,R=null,ai=null,aiId=0;
const uci=m=>m.from+m.to+(m.promotion||''),lista=()=>P.ch.history({verbose:true}).map(uci);
const mioTurno=()=>P.modo&&P.modo!=='demo'&&!P.fine&&(P.modo==='due'||P.ch.turn()===P.io)&&(P.modo!=='rete'||(R.lui&&R.lato!=='s'));
function gioca(u,daMe){let m;try{m=P.ch.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{return false}
  sel=null;if(P.modo==='rete'){if(daMe){R.patta=0;trasmetti()}memRete()}else memSolo();const matto=P.ch.isCheckmate(),sca=P.ch.inCheck();
  inCoda(async()=>{await anima(m);if(sca&&!matto){suona('scacco');avviso('Scacco!',1300)}});controlla();hud();return true}
function controlla(){if(P.fine||!P.modo)return;const c=P.ch;let f=null;if(c.isCheckmate())f={v:c.turn()==='w'?'b':'w',p:'Scacco matto'};else if(c.isStalemate())f={v:null,p:'Stallo: nessuna mossa possibile'};else if(c.isInsufficientMaterial())f={v:null,p:'Pezzi insufficienti per il matto'};else if(c.isThreefoldRepetition())f={v:null,p:'Stessa posizione per tre volte'};else if(c.isDrawByFiftyMoves())f={v:null,p:'50 mosse senza catture'};if(f)finita(f);else if(P.modo==='solo'&&c.turn()!==P.io)pensa()}
function finita(f){if(P.fine)return;P.fine=f;if(P.modo!=='rete')memSolo();inCoda(async()=>{if(P.fine!==f)return;const k=f.v&&Object.values(pz).find(m=>m.userData.t==='k'&&m.userData.c!==f.v);
   if(k&&f.p==='Scacco matto'){k.userData.pezzi=['body','trim','base'].map(q=>REGNI[temaOra].pal[k.userData.c][q][0]);vel=1;await apocalisse({sc,re:k,vince:f.v,tema:temaOra,pz,fx,an,w,su:suona,cn,cAz})}
   else if(k){const p=k.position.clone();cn.on=D.cine?1:0;cn.t.copy(p).setY(.6);cn.az=cAz+.5;await an(.5,()=>{});await an(.7,t=>{k.rotation.z=1.45*t},E.i);suona('schianto');fx.scossa=.2;fx.anello(p,M[temaOra].presa,2.4,.8);k.material.u.uDisC.value.set(M[temaOra].presa);await an(.9,t=>{k.material.u.uDis.value=t*.75});cn.on=0;const vi=Object.values(pz).filter(m=>m.userData.c===f.v);for(let i=0;i<vi.length;i++)an(.5+.03*i,t=>{vi[i].position.y=Math.abs(sin(t*PI*2))*.35},E.lin)}
   const neu=P.modo==='due'||P.modo==='demo',bene=neu?f.v:f.v===P.io;suona(f.v&&!bene?'perso':'vinto');if(f.v&&bene)for(let i=0;i<6;i++){const q=V((random()-.5)*8,2+random()*2,(random()-.5)*6);fx.em(40,{p:q,c:['#ffd34a','#59d8ff','#ff6ad5','#7dff8a'][i%4],s:.16,l:1.4,vr:3.4,g:2.4,k:3});await w(.16)}await w(.5);esito()})}
function esito(){const f=P.fine;if(!f||!P.modo)return;const n=c=>P.modo==='due'||P.modo==='demo'?(c==='w'?'il Bianco':'il Nero'):c===P.io?'tu':P.modo==='solo'?'il computer':(R.lui?.n||'l\'avversario');
  $('#eTit').textContent=!f.v?'Patta':P.modo==='due'||P.modo==='demo'?`Vince ${n(f.v)}`:f.v===P.io?'Hai vinto!':'Hai perso';$('#eSot').textContent=f.p+(f.v&&P.modo==='rete'&&f.v!==P.io?`: vince ${n(f.v)}`:'');$('#eRiv').textContent=P.modo==='rete'&&R.riv>R.g?'Aspetto risposta…':P.modo==='demo'?'Rivedi':'Rivincita';$('#eRiv').disabled=P.modo==='rete'&&R.riv>R.g;$('#eRiv').hidden=P.modo==='rete'&&R.lato==='s';apri('#esito')}
let pronto;function pensa(){const id=++aiId;pronto=aspetta(0).then(()=>coda).then(()=>performance.now());if(!ai){ai=new Worker('ai.js?v=1');ai.onmessage=async e=>{if(e.data.id!==aiId||P.modo!=='solo'||P.fine)return;const tf=await pronto;await aspetta(Math.max(0,tf+2000+random()*900-performance.now()));if(e.data.id===aiId&&P.modo==='solo'&&!P.fine&&P.ch.turn()!==P.io)gioca(e.data.m)}}ai.postMessage({mosse:lista(),liv:P.liv,id})}
const memSolo=()=>{if(P.modo==='demo')return;D.solo=P.fine?null:{modo:P.modo,io:P.io,liv:P.liv,m:lista()};salva()};
async function inizia(modo,o={}){await fermo();chiudi();aiId++;P.modo=modo;P.io=o.io||'w';P.liv=o.liv??1;P.fine=null;P.ch=new Chess;for(const m of o.m||[])try{P.ch.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]})}catch{break}
  sel=null;sistema();segna();document.body.classList.add('gioco');cr.az0=P.io==='w'?0:PI;cr.az=vicino(cAz,cr.az0);cr.pol=POL;cr.zoom=1;if(modo!=='rete')memSolo();hud();if(!o.zitto)controlla()}
/* Partita dimostrativa: tutti gli effetti in fila, fino al matto */
const DEMO='e2e4 e7e5 f1c4 g8f6 c4f7 e8f7 g1f3 f6e4 f3e5 f7e8 e5d7 d8f6 d7f8 f6f2'.split(' ');let demoId=0;
async function demo(){const id=++demoId;$('#casa').hidden=true;await inizia('demo');for(const m of DEMO){await coda;if(id!==demoId||P.modo!=='demo')return;const pr=!!P.ch.get(m.slice(2,4));vel=pr||m===DEMO.at(-1)?1:2.2;await aspetta(pr?350:120);if(id!==demoId||P.modo!=='demo')return;gioca(m)}}
async function aCasa(){demoId++;await fermo();aiId++;if(stz){stz.chiudi();stz=null}clearInterval(R?.tic);R=null;P.modo=null;P.fine=null;P.ch=new Chess;sel=null;chiudi();sistema();segna();document.body.classList.remove('gioco');history.replaceState(null,'',location.pathname+location.search);casa();hud()}
/* ───── 1 contro 1 ───── */
const memRete=()=>{D.stanza={cod:R.cod,lato:R.lato,g:R.g,m:lista(),x:R.x||null,riv:R.riv,gid:R.gid||null,nl:R.lui?.n||R.nl||''};salva()};
const colMio=()=>((R.g%2===0)===(R.lato!=='g'))?'w':'b';
function trasmetti(){if(!stz||!R||R.cambio||R.lato==='s'||(R.lato==='g'&&!R.posso))return;stz.invia({v:1,id:D.id,n:D.nome||'Sfidante',g:R.g,m:lista(),x:R.x||null,pt:R.patta||0,riv:R.riv,gid:R.gid||null,e:R.e||null,te:D.tema,t:Date.now()})}
async function entra(cod,lato,vec){if(stz){stz.chiudi();clearInterval(R?.tic)}R={cod,lato,g:vec?.g||0,riv:vec?.riv||0,x:vec?.x||null,gid:vec?.gid||null,nl:vec?.nl||'',patta:0,visto:0,lui:null,posso:!!vec};
  await inizia('rete',{io:colMio(),m:vec?.m,zitto:true});if(vec?.nl)R.lui={n:vec.nl};history.replaceState(null,'',location.pathname+location.search+'#'+cod);memRete();
  const q=stz=new Stanza(cod,lato,{ricevi:(...a)=>stz===q&&ricevi(...a),stato:()=>{if(stz===q){attesa();hud()}}});q.avvia().catch(()=>avviso('Questo browser non riesce a collegarsi. Aprilo in Safari o Chrome.',5000));R.tic=setInterval(()=>{trasmetti();hud()},8000);if(vec){controllaRete();}attesa();trasmetti()}
function controllaRete(){if(!R||P.fine)return;if(R.x)finita(R.x);else controlla()}
async function ricevi(s,da,vecchio){if(!R||R.cambio||s?.v!==1||!Array.isArray(s.m))return;
  if(R.lato==='h'){if(da!=='g')return;if(!R.gid){R.gid=s.id;trasmetti()}if(s.id!==R.gid)return}
  else if(R.lato==='g'){if(da!=='h')return;if(s.gid&&s.gid!==D.id){if(!R.posso||s.g>=0){R.lato='s';R.posso=false;avviso('La sfida è già in due: puoi guardare la partita.',4000)}}else R.posso=true}
  if(!R.lui||!R.lui.t){if(!vecchio||R.lato!=='h'){if(!R.lui?.t)suona('arrivo')}}
  const nuovo=!R.lui;if(da==='h'||R.lato==='h'){R.lui={n:String(s.n).slice(0,14),t:s.t};if(nuovo&&R.lato==='g'&&M[s.te]&&s.te!==temaOra&&!s.m.length)inCoda(()=>vaiMondo(s.te))}
  if(!vecchio)R.visto=Date.now();attesa();if(nuovo){memRete();trasmetti();if(!vecchio)avviso(R.lato==='h'?`${R.lui.n} è arrivato!`:`Sfidi ${R.lui.n}`,2200)}
  if(R.lato!=='s'&&s.riv>s.g&&s.riv===R.riv&&s.g===R.g||s.g>R.g){const g=Math.max(s.g,R.g===s.g?s.riv:0);R.g=g;R.riv=g;R.x=null;R.patta=0;R.pl=0;R.cambio=1;const q=R;await inizia('rete',{io:colMio(),zitto:true});q.cambio=0;if(R!==q)return;avviso(`Si riparte: hai ${P.io==='w'?'i bianchi':'i neri'}`,2400);memRete();trasmetti()}
  if(s.g!==R.g)return hud();
  if(s.riv>R.g&&R.riv===R.g&&!R.avv){R.avv=1;avviso(`${R.lui.n} vuole la rivincita!`,4000)}if(s.riv===s.g)R.avv=0;
  const mie=lista();if(s.m.length>mie.length&&mie.every((m,i)=>m===s.m[i])){for(const u of s.m.slice(mie.length))if(!gioca(String(u)))break}
  if(s.x&&!P.fine){R.x=s.x;memRete();finita(s.x)}
  R.pl=s.pt===lista().length&&s.pt>0;if(R.pl&&!P.fine&&!R.pv){R.pv=1;$('#pTxt').textContent=`${R.lui.n} propone la patta`;apri('#patta')}if(!s.pt)R.pv=0;
  if(s.e&&s.e[0]!==R.eu){const primo=R.eu===undefined&&vecchio;R.eu=s.e[0];if(!primo)faccia(s.e[1],false)}hud()}
function attesa(){const v=P.modo==='rete'&&!R.lui&&!P.fine;$('#attesa').hidden=!v;if(!v)return;const h=R.lato==='h';$('#aTit').textContent=h?'Sfida pronta':'Entro nella sfida…';$('#aTxt').textContent=h?'Manda il link al tuo avversario. Appena lo apre, la partita comincia.':'Cerco il tuo avversario. Se ha chiuso il gioco, digli di riaprirlo.';$('#aCod').textContent=R.cod.slice(0,4)+' '+R.cod.slice(4);$('#aBot').hidden=!h;$('#aSt').textContent=stz?.ok?'Collegato, aspetto…':'Mi collego…'}
const link=()=>location.origin+location.pathname+'#'+R.cod;
async function manda(){const t=`Ti sfido a scacchi 3D! Apri e giochiamo:`;try{if(navigator.share){await navigator.share({title:'Scacchi dei Regni',text:t,url:link()});return}}catch(e){if(e.name==='AbortError')return}copia()}
async function copia(){try{await navigator.clipboard.writeText(link());avviso('Link copiato',1600)}catch{avviso('Codice: '+R.cod,5000)}}
function faccia(e,mia){const d=document.createElement('div');d.className='vola '+(mia?'mia':'sua');d.textContent=String(e).slice(0,4);document.body.append(d);setTimeout(()=>d.remove(),2400);suona('bolle')}
/* ───── interfaccia ───── */
const PV={p:1,n:3,b:3,r:5,q:9,k:0};
function hud(){const g=!!P.modo;$('#hud').hidden=!g;if(!g)return;const su=P.io==='w'?'b':'w',t=P.ch.turn();let d=0;for(const q of P.ch.board().flat())if(q)d+=(q.color===P.io?1:-1)*PV[q.type];const nome=c=>P.modo==='due'||P.modo==='demo'?(c==='w'?'Bianco':'Nero'):c===P.io?(R?.lato==='s'?'Ospite':D.nome||'Tu'):P.modo==='solo'?'Computer':R.lui?.n||'…';
  for(const[el,c,k]of[['#lui',su,-1],['#me',P.io,1]]){const e=$(el);e.classList.toggle('tocca',!P.fine&&t===c);e.querySelector('b').textContent=nome(c);e.querySelector('i').className='c'+c;e.classList.toggle('pensa',P.modo==='solo'&&!P.fine&&c!==P.io&&t===c);e.querySelector('small').textContent=d*k>0?'+'+d*k:''}
  const st=$('#rete');st.hidden=P.modo!=='rete'||!R.lui;if(!st.hidden){const q=stz?.ok?(Date.now()-R.visto<21000?'si':'via'):'no';st.className=q;st.title=st.textContent=q==='si'?'':q==='via'?'non è nel gioco':'mi ricollego…'}$('#bFacce').hidden=P.modo!=='rete'||!R.lui||R.lato==='s'}
let tA;const avviso=(t,ms=2000)=>{const a=$('#avviso');a.textContent=t;a.classList.add('on');clearTimeout(tA);tA=setTimeout(()=>a.classList.remove('on'),ms)};
const F=['#menu','#esito','#promo','#patta','#comp','#cod','#facce','#nome'];const apri=s=>{F.forEach(f=>$(f).hidden=f!==s)},chiudi=()=>F.forEach(f=>$(f).hidden=true);
function casa(){$('#casa').hidden=false;$('#hNome').textContent=D.nome||'Scegli il tuo nome';const s=D.stanza,q=D.solo;const b=$('#hRip');const r=s&&s.nl||s&&s.lato==='h';b.hidden=!(r||q);b.textContent=r?`Riprendi la sfida${s.nl?' con '+s.nl:''}`:q?.modo==='due'?'Riprendi la partita in due':'Riprendi contro il computer';b.onclick=()=>{$('#casa').hidden=true;r?entra(s.cod,s.lato==='s'?'g':s.lato,s):inizia(q.modo,q)};document.querySelectorAll('[data-tema]').forEach(e=>e.classList.toggle('ora',e.dataset.tema===temaOra))}
let dopoNome;const colNome=f=>{if(D.nome)return f();dopoNome=f;$('#iNome').value='';apri('#nome');$('#iNome').focus()};
const tap=(s,f)=>$(s).addEventListener('click',e=>{audio.sblocca();suona('tocco');f(e)});
addEventListener('pointerdown',()=>audio.sblocca(),{capture:true});addEventListener('touchend',()=>audio.sblocca(),{capture:true});
tap('#hSfida',()=>colNome(()=>{$('#casa').hidden=true;entra(nuovoCodice(),'h')}));tap('#hComp',()=>apri('#comp'));tap('#hDemo',demo);tap('#hDue',()=>{$('#casa').hidden=true;inizia('due')});tap('#hCod',()=>colNome(()=>{$('#iCod').value='';$('#cErr').textContent='';apri('#cod');$('#iCod').focus()}));tap('#hNome',()=>{dopoNome=casa;$('#iNome').value=D.nome;apri('#nome');$('#iNome').focus()});
$('#nome').addEventListener('submit',e=>{e.preventDefault();const n=$('#iNome').value.trim().slice(0,14);if(!n)return;D.nome=n;salva();chiudi();casa0();dopoNome?.();dopoNome=null});const casa0=()=>{if(!P.modo)casa()};
$('#cod').addEventListener('submit',e=>{e.preventDefault();const c=pulisci($('#iCod').value);if(c.length!==8){$('#cErr').textContent='Il codice ha 8 caratteri, tra lettere e numeri.';return}$('#iCod').blur();$('#casa').hidden=true;apriCod(c)});
const apriCod=c=>{const s=D.stanza;s&&s.cod===c?entra(c,s.lato==='s'?'g':s.lato,s):entra(c,'g')};
document.querySelectorAll('[data-liv]').forEach(b=>b.onclick=()=>{suona('tocco');$('#casa').hidden=true;const c=$('#comp input:checked').value;inizia('solo',{liv:+b.dataset.liv,io:c==='x'?(random()<.5?'w':'b'):c})});
document.querySelectorAll('[data-tema]').forEach(b=>b.onclick=async()=>{audio.sblocca();suona('tocco');if(b.closest('#menu'))chiudi();await fermo();await vaiMondo(b.dataset.tema);if(!P.modo)casa()});
document.querySelectorAll('[data-chiudi]').forEach(b=>b.onclick=()=>{suona('tocco');chiudi()});
tap('#bCentro',()=>centra());tap('#bMenu',()=>{$('#mAnn').hidden=P.modo==='rete';$('#mAnn').disabled=!P.ch.history().length||!!P.fine;$('#mPat').hidden=$('#mRes').hidden=P.modo!=='rete'||!!P.fine||!R.lui||R.lato==='s';$('#mLin').hidden=P.modo!=='rete';opz();document.querySelectorAll('[data-tema]').forEach(e=>e.classList.toggle('ora',e.dataset.tema===temaOra));resa=0;$('#mRes').textContent='Mi arrendo';apri('#menu')});
const opz=()=>{$('#oSuo').setAttribute('aria-pressed',D.suono);$('#oGra').setAttribute('aria-pressed',D.graf==='bella');$('#oCin').setAttribute('aria-pressed',D.cine)};
$('#oSuo').onclick=()=>{D.suono=!D.suono;audio.on=D.suono;salva();opz()};$('#oGra').onclick=()=>{D.graf=D.graf==='bella'?'leggera':'bella';dpr=Math.min(DPR,2);lento=0;salva();opz();misura()};$('#oCin').onclick=()=>{D.cine=!D.cine;salva();opz()};
let resa=0;tap('#mCasa',aCasa);tap('#mLin',()=>{chiudi();manda()});tap('#mAnn',async()=>{chiudi();await fermo();aiId++;P.ch.undo();if(P.modo==='solo'&&P.ch.turn()!==P.io&&P.ch.history().length)P.ch.undo();sel=null;memSolo();sistema();segna();hud();controlla()});
tap('#mPat',()=>{chiudi();const n=lista().length;if(!n)return avviso('Prima fate almeno una mossa');R.patta=n;trasmetti();avviso('Patta proposta')});tap('#mRes',()=>{if(!resa){resa=1;$('#mRes').textContent='Sicuro? Tocca ancora';return}chiudi();R.x={v:P.io==='w'?'b':'w',p:'Resa'};memRete();trasmetti();finita(R.x)});
tap('#pSi',()=>{chiudi();if(P.fine)return;R.x={v:null,p:'Patta d\'accordo'};memRete();trasmetti();finita(R.x)});tap('#pNo',chiudi);
tap('#eCasa',aCasa);tap('#eVedi',()=>{chiudi();sistema();segna()});tap('#eRiv',()=>{if(P.modo==='rete'){R.riv=R.g+1;memRete();trasmetti();avviso('Rivincita chiesta: aspetto risposta',2500);chiudi()}else if(P.modo==='demo')demo();else inizia(P.modo,{io:P.modo==='solo'?(P.io==='w'?'b':'w'):'w',liv:P.liv})});
tap('#aMan',manda);tap('#aCop',copia);tap('#aCasa',aCasa);tap('#bFacce',()=>$('#facce').hidden?apri('#facce'):chiudi());tap('#giraOk',()=>{giraOk=true;$('#gira').hidden=true});
$('#facce').querySelectorAll('button').forEach(b=>b.onclick=()=>{chiudi();R.e=[Date.now(),b.textContent];trasmetti();faccia(b.textContent,true)});
/* ───── tocco: scegli e muovi, trascina per girare, due dita per lo zoom ───── */
const ray=new T.Raycaster,pia=new T.Plane(V(0,1,0),0),dita=new Map;let mosso=0,dist0=0,ultT=0,slan=0,tMov=0;const centra=()=>{slan=0;cr.az=vicino(cAz,cr.az0);cr.pol=POL;cr.zoom=1};const cv=$('#c');
const ALT={p:.95,r:1.15,n:1.2,b:1.45,q:1.6,k:1.6};
function sotto(x,y){ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),cam);const p=V(0,0,0),su=ray.ray.intersectPlane(pia,p),c=su&&Math.abs(p.x)<4&&Math.abs(p.z)<4?String.fromCharCode(97+Math.floor(p.x+4))+(8-Math.floor(p.z+4)):null,cd=c?Math.max(Math.abs(p.x-px(c).x),Math.abs(p.z-px(c).z)):1;
  let be=null,bd=1e9;const b=new T.Box3,h=V(0,0,0);for(const s in pz){const q=pz[s].position,r=.27;b.min.set(q.x-r,0,q.z-r);b.max.set(q.x+r,ALT[pz[s].userData.t],q.z+r);if(ray.ray.intersectBox(b,h)){const d=h.distanceTo(cam.position);if(d<bd){bd=d;be=s}}}return{c,cd,p:be}}
function tocca(x,y){if(occ){vel=P.fine?1:6;return}if(!P.modo)return;const{c,cd,p}=sotto(x,y),leg=s=>s&&mosse.some(m=>m.to===s);if(!mioTurno()){if(p)chi(p);return}
  let s=null;if(sel){if(leg(p))s=p;else if(leg(c)&&(cd<.4||!p||p===sel||pz[p].userData.c!==P.ch.turn()))s=c}
  if(s){const m=mosse.filter(m=>m.to===s);if(m.length>1)return promuovi(m);return gioca(uci(m[0]),true)}
  const q=p||c;if(q&&pz[q]&&pz[q].userData.c===P.ch.turn()&&q!==sel){sel=q;mosse=P.ch.moves({square:q,verbose:true});suona('tocco');const k=pz[q];an(.25,t=>{k.position.y=sin(t*PI)*.14});chi(q);if(!mosse.length)avviso('Questo pezzo adesso non può muoversi',1300)}else{if(q&&pz[q]&&q!==sel)chi(q);sel=null;mosse=[]}segna()}
const CL={p:'Pedone',r:'Torre',n:'Cavallo',b:'Alfiere',q:'Regina',k:'Re'};let tC;function chi(s){const t=pz[s].userData.t;$('#chi').innerHTML='';const b=document.createElement('b');b.textContent=CL[t];$('#chi').append(b,NOMI[temaOra][t]);$('#chi').classList.add('on');clearTimeout(tC);tC=setTimeout(()=>$('#chi').classList.remove('on'),2200)}
function promuovi(ms){const d=$('#promo div');d.innerHTML='';for(const t of'qrbn'){const m=ms.find(m=>m.promotion===t),b=document.createElement('button');b.textContent=CL[t];b.onclick=()=>{chiudi();gioca(uci(m),true)};d.append(b)}apri('#promo')}
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch{}dita.set(e.pointerId,[e.clientX,e.clientY]);slan=0;if(dita.size===1)mosso=0;else{const[a,b]=[...dita.values()];dist0=Math.hypot(a[0]-b[0],a[1]-b[1])/cr.zoom;mosso=99}if(!$('#facce').hidden)chiudi()});
cv.addEventListener('pointermove',e=>{const d=dita.get(e.pointerId);if(!d)return;const dx=e.clientX-d[0],dy=e.clientY-d[1];if(dita.size===1){mosso+=Math.abs(dx)+Math.abs(dy);if(mosso>9){cr.az-=dx*.0075;const n=performance.now();slan=slan*.6-dx*.0075/Math.max(.008,(n-tMov)/1000)*.4;tMov=n;cr.pol=Math.min(1.36,Math.max(.12,cr.pol-dy*.005))}}d[0]=e.clientX;d[1]=e.clientY;if(dita.size===2){const[a,b]=[...dita.values()];cr.zoom=Math.min(2.6,Math.max(.7,Math.hypot(a[0]-b[0],a[1]-b[1])/dist0))}});
const su=e=>{if(!dita.delete(e.pointerId)||e.type==='pointercancel')return;if(performance.now()-tMov>90)slan=0;if(mosso<=9&&!dita.size){const t=performance.now(),{c,p}=sotto(e.clientX,e.clientY);if(!c&&!p&&t-ultT<350)centra();ultT=t;tocca(e.clientX,e.clientY)}};cv.addEventListener('pointerup',su);cv.addEventListener('pointercancel',su);
cv.addEventListener('wheel',e=>{cr.zoom=Math.min(2.6,Math.max(.7,cr.zoom*Math.exp(-e.deltaY*.001)))},{passive:true});
for(const n of['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault());
/* ───── ciclo ───── */
let t0=0,lento=0,fr=0;const tg=V(0,0,0),pc=V(0,0,0);
let kS=0;const pf=V(0,0,0);
function disegna(dt){ombre();fx.flash*=Math.exp(-(7)*dt);if(fx.rl>0&&vel<=1){fx.rl-=dt;dt*=fx.rk}fx.volo?.(dt);fx.guarda?.();if(!dita.size&&Math.abs(slan)>.02){cr.az+=Math.max(-7,Math.min(7,slan))*dt;slan*=Math.exp(-2.6*dt)}
  const fu=finale.uniforms;kS+=(fx.scuro-kS)*(1-Math.exp(-5*dt));if(fx.fuocoP){pf.copy(fx.fuocoP).setY(.7).project(cam);fu.uS.value.set(pf.x*.5+.5,pf.y*.5+.5,kS)}fu.uL.value.set(fx.flashC.r,fx.flashC.g,fx.flashC.b,fx.flash);
  for(let i=0;i<2;i++){const q=fx.onde[i];if(!q){fu.uO.value[i].set(0,0,9,0);continue}q.t+=dt;const t=q.t/q.d;if(t>=1){fx.onde.splice(i,1);fu.uO.value[i].set(0,0,9,0);continue}pf.copy(q.p).project(cam);fu.uO.value[i].set(pf.x*.5+.5,pf.y*.5+.5,t*1.5,q.f*(1-t))}U.t.value=(U.t.value+dt)%3600;passoAn(dt);fx.tick(dt);if(mo){mo.tick(U.t.value);if(random()<dt*22){const a=random()*6.28,r=5+random()*7,p=V(sin(a)*r,random()*3-.5,cos(a)*r);mo.amb==='anime'?fx.em(1,{p,c:random()<.7?'#8f7bff':'#59d8ff',s:.09,s2:.03,l:4,v:[0,.35,0],vr:.25,drag:.1}):mo.amb==='bolle'?fx.em(1,{p,c:'#dffcff',s:.07+random()*.09,s2:.16,l:4.5,k:1,v:[0,.7,0],vr:.12,drag:.05,a:.8}):mo.amb==='prato'?(random()<.35&&fx.em(1,{p,c:'#fff6d8',s:.045,l:4,v:[.25,.06,.05],vr:.2,drag:.1,a:.6})):mo.amb==='lucciole'?fx.em(1,{p,c:random()<.75?'#f4ff9a':'#ffb8ec',s:.1,s2:.03,l:4,v:[0,.18,0],vr:.35,drag:.1}):fx.em(1,{p,c:'#ffd9a0',s:.05,l:4,v:[.9,.08,.2],vr:.2,drag:.05,a:.6})}}
  if(!P.modo){cr.az+=dt*.07;cr.pol+=(1.2-cr.pol)*.03}
  const s=1-Math.exp(-5.5*dt);cAz+=(cr.az-cAz)*s;cPol+=(cr.pol-cPol)*s;cZ+=(cr.zoom-cZ)*s;cn.k+=((cn.on?1:0)-cn.k)*(1-Math.exp(-(vel>3?20:3.6)*dt));const k=cn.k,pr=!P.modo,bk=1-Math.exp(-3*dt);cn.kd+=((cn.d||(W>H?6.6:9.5))-cn.kd)*bk;cn.kp+=((cn.pol||1.12)-cn.kp)*bk;if(cn.on)cn.az+=dt*.07;const ds=pr?Math.max(10.5,cr.d*.78):cr.d/cZ;
  tg.set(0,0,0);if(!pr){tg.x=sin(cAz)*.12;tg.z=cos(cAz)*.12}tg.lerp(cn.t,k*(cn.on||k>.02?1:0));metti(cam,cAz+(cn.az-cAz)*k*.85,cPol+(cn.kp-cPol)*k,ds+(cn.kd*(W>H?1:1.45*(cn.d?1:.7))-ds)*k,tg);
  if(pr&&W>H)cam.setViewOffset(W,H,-W*.17,0,W,H);else if(cam.view)cam.clearViewOffset();
  if(fx.scossa>.005){pc.set(random()-.5,random()-.5,random()-.5).multiplyScalar(fx.scossa*.5);cam.position.add(pc)}
  if(AN.size||occ||++om%4===0)ren.shadowMap.needsUpdate=true;
  if(window.__cieco)return;if(D.graf==='bella')comp.render(dt);else ren.render(sc,cam)}
function giro(t){requestAnimationFrame(giro);const gr=t-t0;t0=t;if(document.hidden||!mo||window.__ferma)return;disegna(Math.min(gr/1000,.05));{const g=((cr.az-cr.az0)%(2*PI)+3*PI)%(2*PI)-PI;$('#bCentro').hidden=!P.modo||!!cn.on||Math.abs(g)<.5}
  if(gr<200){lento+=((gr>25?1:0)-lento)*.012;if(++fr>150&&lento>.55&&D.graf==='bella'){fr=0;lento=0;if(dpr>1.3){dpr=Math.max(1.25,dpr-.35);misura()}else{D.graf='leggera';misura()}}}}
addEventListener('resize',misura);addEventListener('orientationchange',()=>setTimeout(misura,300));
document.addEventListener('visibilitychange',()=>{if(!document.hidden){stz?.sveglia();trasmetti();hud()}});addEventListener('online',()=>stz?.sveglia());
addEventListener('hashchange',()=>{const c=pulisci(location.hash);if(c.length===8&&R?.cod!==c)colNome(()=>{$('#casa').hidden=true;apriCod(c)})});
(async()=>{document.body.dataset.t=D.tema;try{await Promise.all([document.fonts.load('700 40px "Grenze Gotisch"'),document.fonts.load('500 16px "Alegreya Sans"')])}catch{}misura();await vaiMondo(D.tema);requestAnimationFrame(giro);casa();const c=pulisci(location.hash);if(c.length===8)colNome(()=>{$('#casa').hidden=true;apriCod(c)})})();
if(['localhost','127.0.0.1'].includes(location.hostname))window.__p={riordina:()=>{sistema();segna()},P,D,cr,cn,fx,gioca,inizia,vaiMondo,fermo,pz:()=>pz,R:()=>R,sposta:px,cam,get occ(){return occ},ren,set vel(v){vel=v},passo:disegna,T};
