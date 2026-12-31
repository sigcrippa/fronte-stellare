// Ultimo Turno: regole del gioco. I numeri da ritoccare stanno tutti qui in alto.
'use strict';
(async()=>{
const T=THREE,M=MONDO,O=OGGETTI,$=i=>document.getElementById(i),{W,H}=M,PI=Math.PI,R=Math.random,cl=(v,a,b)=>v<a?a:v>b?b:v,ri=(a,b)=>a+(b-a)*R();
const DURATA=480; // secondi: poi arriva il boss finale
const ARMI={ // l = valori dei livelli 1-5, evo = forma finale (serve l'oggetto "con")
  cac:{n:'Cacciaviti lanciati',d:['Un cacciavite vola verso il nemico più vicino.','Due cacciaviti alla volta.','Più danno, e ne trapassano due.','Tre cacciaviti alla volta.','Quattro cacciaviti, più affilati.'],con:'caf',evo:['Avvitatore a raffica','Non smette mai di sparare.'],l:[[1,13,1],[2,13,1],[2,18,2],[3,20,2],[4,25,3]]},
  chi:{n:'Chiavi inglesi rotanti',d:['Due chiavi ti girano attorno.','Tre chiavi.','Più danno e più larghe.','Quattro chiavi.','Cinque chiavi pesantissime.'],con:'sca',evo:['Turbina di chiavi','Otto chiavi a tutta velocità.'],l:[[2,11,1.7],[3,12,1.8],[3,18,2.1],[4,21,2.2],[5,27,2.4]]},
  neb:{n:'Aura disinfettante',d:['Una nube attorno a te consuma chi si avvicina.','Aura più larga.','Più danno e rallenta di più.','Aura ancora più larga.','Aura enorme.'],con:'amp',evo:['Camera sterile','Niente sopravvive vicino a te, e recuperi vita.'],l:[[1.9,5],[2.3,7],[2.5,11],[3,14],[3.5,19]]},
  tes:{n:'Tester alta tensione',d:['Una scossa salta tra due nemici.','Salta tra tre nemici.','Salta tra quattro, più forte.','Salta tra sei.','Salta tra otto nemici.'],con:'tar',evo:['Quadro elettrico','Due catene di fulmini insieme.'],l:[[2,20],[3,24],[4,32],[6,38],[8,48]]},
  def:{n:'Defibrillatore',d:["Un'onda d'urto respinge tutti.",'Onda più larga.','Più danno.','Onda ancora più larga.','Carica al massimo.'],con:'cam',evo:['Scarica totale','Onda doppia su mezzo schermo.'],l:[[3.4,26],[4,32],[4.4,48],[5.2,60],[6,80]]},
  pro:{n:'Provette reattive',d:['Lanci una provetta che esplode.','Esplosione più grande.','Due provette alla volta.','Più danno.','Tre provette alla volta.'],con:'cin',evo:['Reazione a catena','Ogni esplosione ne accende altre.'],l:[[1,26,1.7],[1,32,2.1],[2,38,2.1],[2,54,2.3],[3,64,2.6]]},
  dro:{n:'Drone manutentore',d:['Un drone ti segue e spara laser.','Spara più spesso.','Due droni.','Più danno.','Tre droni.'],con:'cal',evo:['Squadriglia','Cinque droni in formazione.'],l:[[1,11,.75],[1,14,.5],[2,16,.5],[2,24,.45],[3,30,.4]]},
  cav:{n:'Cavo di alimentazione',d:['Una frustata elettrica davanti a te.','Più lunga e più forte.','Frusta anche alle spalle.','Più danno.','Frustate lunghissime.'],con:'gua',evo:['Alta tensione','Il cavo ti gira tutto attorno e fulmina.'],l:[[1,24,2.9],[1,32,3.2],[2,34,3.4],[2,46,3.7],[2,60,4.3]]},
  est:{n:'Estintore',d:['Un getto di CO₂ che spinge e rallenta.','Getto più lungo.','Più danno.','Getto ancora più lungo.','Getto potentissimo.'],con:'sco',evo:['Azoto liquido','Il getto non si ferma mai e congela.'],l:[[3.3,6],[3.8,8],[4.1,11],[4.6,14],[5.2,19]]},
  mag:{n:'Magnete della risonanza',d:['Un campo magnetico risucchia i nemici.','Campo più largo.','Più danno.','Campo ancora più largo.','Campo enorme.'],con:'len',evo:['Magnete da 7 tesla','Due campi insieme, che alla fine esplodono.'],l:[[2.6,7],[3,9],[3.3,13],[3.8,16],[4.3,22]]}};
const VAL={cac:['Colpi','Danno','Trapassa'],chi:['Chiavi','Danno','Raggio'],neb:['Raggio','Danno'],tes:['Bersagli','Danno'],def:['Raggio','Danno'],pro:['Provette','Danno','Raggio'],dro:['Droni','Danno','Ricarica'],cav:['Frustate','Danno','Portata'],est:['Portata','Danno'],mag:['Raggio','Danno']};
const MAXA=6,MAXO=6; // armi e oggetti che si possono portare
const DOTI={caf:['Caffè della macchinetta','Attacchi più veloci del 9%.'],sca:['Scarpe antinfortunistiche','Corri più veloce del 8%.'],amp:['Amplificatore','Aree e aura più larghe del 11%.'],tar:['Taratura perfetta','Danno più alto del 13%.'],cam:['Kit di pronto soccorso','25 di vita massima in più, e ti curi.'],cin:['Cassetta degli attrezzi','Un colpo in più per cacciaviti, provette e scosse.'],cal:['Calamita','Raccogli le gocce da più lontano.'],bat:['Batteria tampone','Recuperi vita da solo, piano piano.'],gua:['Guanti isolanti','Subisci meno danni.'],sco:['Bombole di scorta','Getti, campi, pozze e macchine durano di più.'],len:['Lente del microscopio','Più colpi critici, che fanno il doppio.']};
const DV={caf:l=>`Ricarica −${Math.round(100-100*.91**l)}%`,sca:l=>`Corsa +${8*l}%`,amp:l=>`Area +${11*l}%`,tar:l=>`Danno +${13*l}%`,cam:l=>`Vita +${25*l}`,cin:l=>`Colpi +${l}`,cal:l=>`Raccolta +${75*l}%`,bat:l=>`Vita +${(.7*l).toFixed(1).replace('.',',')} al secondo`,gua:l=>`Danni subiti −${8*l}%`,sco:l=>`Durata +${20*l}%`,len:l=>`Critici ${8+6*l}%`};
// a quali armi serve ogni oggetto (T = tutte, vuoto = serve a te)
const SERVE={caf:'cac neb tes def pro dro cav est mag chi',tar:'cac neb tes def pro dro cav est mag chi',len:'cac chi tes def pro dro cav mag',amp:'neb chi def pro cav est mag',cin:'cac pro tes',sco:'pro est mag',sca:'chi',cam:'def',cal:'dro',gua:'cav',bat:''};
const MAXD={cin:2};
const NEM={ // vita, velocita, danno, raggio, esperienza, modello, modo, scala
  bat:{hp:9,v:2.5,d:6,r:.36,x:1,f:'bat',s:.82},tec:{hp:20,v:1.65,d:9,r:.38,x:1,f:'tec',s:1.12},vir:{hp:16,v:3.05,d:7,r:.42,x:2,f:'vir',s:.8,y:.95},ame:{hp:46,v:1.35,d:10,r:.6,x:3,f:'ame',s:.95},am2:{hp:14,v:2.1,d:6,r:.34,x:1,f:'ame',s:.5},paz:{hp:34,v:1.55,d:8,r:.38,x:3,f:'paz',s:1.12},tut:{hp:105,v:1.3,d:15,r:.5,x:6,f:'tut',s:1.22},
  B1:{hp:1150,v:2.2,d:14,r:1.25,x:60,f:'bat',s:2.9,boss:'Superbatterio'},B2:{hp:3600,v:1.9,d:18,r:1.5,x:90,f:'vir',s:2.7,y:2.0,boss:'Virus regina'},B3:{hp:9500,v:2.0,d:24,r:1.3,x:200,f:'mut',s:2.15,boss:'Il primo contagiato'}};
const ONDE=[[0,{bat:3,tec:2}],[45,{bat:3,tec:4}],[80,{tec:3,vir:3,bat:2}],[130,{tec:3,ame:2,vir:2}],[180,{tec:3,paz:2,bat:5}],[240,{vir:4,ame:2,paz:2,tec:2}],[300,{tut:2,tec:4,vir:3}],[360,{tut:2,paz:3,ame:3,bat:4}],[420,{tut:3,vir:5,paz:2,tec:4}]];
const MACN={centri:['Centrifuga','lancia provette tutto attorno'],vapore:['Autoclave','spara getti di vapore bollente'],uv:['Lampada UV','un raggio che gira e sterilizza'],gelo:['Congelatore a −80','rallenta e congela chi si avvicina']};
const OFF={vita:['Camice rinforzato','10 di vita in più','cam'],danno:['Attrezzi buoni','Danno +6%','chi'],corsa:['Suole nuove','Velocità +3%','sca'],esp:['Manuale tecnico','Esperienza +6%','tar'],ripr:['Defibrillatore di riserva','Ti rialzi una volta (dal livello 2, due)','def',2]};

// ---------- salvataggio ----------
let S={soldi:0,off:{},q:0,suono:1,record:0};try{S={...S,...JSON.parse(localStorage.getItem('ultimo-turno-1')||'{}')}}catch{}
const salva=()=>{try{localStorage.setItem('ultimo-turno-1',JSON.stringify(S))}catch{}};
const passoCarica=async(p)=>{document.querySelector('#car i').style.transform=`scaleX(${p})`;await new Promise(r=>setTimeout(r,20))};

// ---------- scena ----------
let ren;try{ren=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'})}catch(e){$('cart').textContent='Questo telefono non riesce ad aprire la grafica 3D.';return}
ren.setClearColor(0x05080a,1);ren.outputColorSpace=T.LinearSRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.autoClear=false;ren.info.autoReset=true;
const sc=new T.Scene();sc.background=new T.Color(0x05080a);sc.fog=new T.FogExp2(0x07161b,0);const cam=new T.PerspectiveCamera(38,1,1.5,90);
await passoCarica(.15);try{await Promise.race([Promise.all([document.fonts.load('800 40px "Barlow Condensed"')]),new Promise(r=>setTimeout(r,1500))])}catch{}
{const e=new T.Scene();e.background=new T.Color(.05,.065,.075);for(const[x,y,z,w,h,c,k]of[[0,6,0,6,1.2,0xe8fbff,9],[0,6,4,6,.8,0xe8fbff,7],[0,6,-4,6,.8,0xe8fbff,7],[-7,2,0,1,3,0x35d8d0,3],[7,2.5,-2,1,2,0xff9a4a,2.5]]){const m=new T.Mesh(new T.BoxGeometry(w,.2,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);e.add(m)}
 const f=new T.Mesh(new T.PlaneGeometry(40,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x1b2326}));f.position.y=-2;e.add(f);const p=new T.PMREMGenerator(ren);sc.environment=p.fromScene(e,.03).texture}
await passoCarica(.3);
const ICO=O.icone(ren,sc.environment);await passoCarica(.45);
const mappa=M.costruisci(sc);await passoCarica(.7);
const sole=new T.DirectionalLight(0xd4e6ff,.95);sole.castShadow=true;sole.shadow.bias=-.0006;sole.shadow.normalBias=.03;sole.shadow.radius=3;sc.add(sole,sole.target);
const torcia=new T.PointLight(0xffdcae,9,9,1.6),botto=new T.PointLight(0x9fe8ff,0,14,1.6);sc.add(torcia,botto);
const FELPA=M.tex(M.tela(1024,1024,g=>{g.textAlign='center';g.textBaseline='middle';
  // davanti: tondino rosso; dietro: scritta grande
  g.fillStyle='#fff';g.beginPath();g.arc(378,176,92,0,7);g.fill();g.fillStyle='#e01b22';g.beginPath();g.arc(378,176,83,0,7);g.fill();g.fillStyle='#fff';g.font='800 92px "Barlow Condensed",sans-serif';g.fillText('ING',378,182,140);
  g.font='800 92px "Barlow Condensed",sans-serif';g.fillText('INGEGNERIA',768,212,350);g.font='800 128px "Barlow Condensed",sans-serif';g.fillText('CLINICA',768,318,350);g.fillStyle='#e01b22';g.fillRect(610,390,316,14);}),true);
const F={eroe:new O.Folla(sc,'eroe',1,1,FELPA),tec:new O.Folla(sc,'tec',1,170),tut:new O.Folla(sc,'tut',1,80),paz:new O.Folla(sc,'paz',1,90),mut:new O.Folla(sc,'mut',1,2),vir:new O.Folla(sc,'vir',2,130),bat:new O.Folla(sc,'bat',3,200),ame:new O.Folla(sc,'ame',4,120)};
const mOg=M.std(),CP={};for(const[k,n,o]of[['cac',90,0],['chi',10,1],['pro',70,0],['dro',6,1],['cam',8,1],['cal',6,1],['bom',6,1]])CP[k]=new O.Copie(sc,O.forma(k),mOg,n,o);
const mBid=(()=>{const b=new M.B();b.cyl(0,0,0,.3,.72,0xf2c21a,{r:.4,s:20});b.cyl(0,.72,0,.32,.09,0xd8322a,{r:.4,s:20});b.cyl(0,.2,0,.306,.05,0x23282b,{s:20});b.box(0,.33,.3,.26,.26,.02,0x23282b);b.tor(0,.46,.315,.055,.014,0xf2c21a,{s:12});b.tor(-.045,.39,.315,.055,.014,0xf2c21a,{s:12});b.tor(.045,.39,.315,.055,.014,0xf2c21a,{s:12});return b.fine()})();
CP.bid=new O.Copie(sc,mBid,mOg,40,1);
CP.goc=new O.Copie(sc,new T.IcosahedronGeometry(.13,2),new T.MeshStandardMaterial({color:0xffffff,roughness:.08,envMapIntensity:1.6}),320);
{const m=CP.goc.m.material;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.7+1.6*pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),1.5));')}}
CP.spu=new O.Copie(sc,new T.IcosahedronGeometry(.17,2),new T.MeshBasicMaterial({color:new T.Color(2.4,.5,1.7)}),90);
const macMsg={centri:O.formaMac('centri'),vapore:O.formaMac('vapore'),uv:O.formaMac('uv'),gelo:O.formaMac('gelo')};
// macchie a terra
const tMac=M.tex(M.tela(256,256,g=>{for(let i=0;i<46;i++){const a=R()*6.28,d=R()**1.7*95,r=(1-d/110)*34*R()+4;g.fillStyle='#fff';g.beginPath();g.arc(128+Math.cos(a)*d,128+Math.sin(a)*d,r,0,7);g.fill()}}));
const mMac=M.cucito(new T.MeshStandardMaterial({alphaMap:null,map:tMac,transparent:true,opacity:.8,roughness:.12,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),{pav:1,id:'pav'});
CP.mac=new O.Copie(sc,new T.PlaneGeometry(1,1).rotateX(-PI/2),mMac,140);CP.mac.m.renderOrder=1;CP.mac.m.receiveShadow=true;
// ombra morbida sotto i piedi
const tOmb=M.tex(M.tela(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}));
CP.omb=new O.Copie(sc,new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:tOmb,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),380);CP.omb.m.renderOrder=2;
const par=new O.Particelle(sc,1100),ful=new O.Fulmini(sc),num=new O.Numeri(sc);
const aura=O.piano(O.matAura());sc.add(aura);
const segno=O.piano(O.matAnello());segno.scale.set(.85,1,.85);segno.material.uniforms.p.value=.95;segno.material.uniforms.a.value=.55;segno.material.uniforms.pieno.value=.5;segno.material.uniforms.c.value.setRGB(.25,1.2,1.05);sc.add(segno);
const anelli=Array.from({length:18},()=>{const m=O.piano(O.matAnello());m.visible=false;sc.add(m);return{m,t:0,d:1,r:1}});
const anello=(x,z,r,c,d=.5,avviso=0,y=.12)=>{const a=anelli.find(a=>a.t<=0);if(!a)return;a.t=a.d=d;a.avv=avviso;a.m.visible=true;a.m.position.set(x,y,z);a.m.scale.set(r,1,r);const u=a.m.material.uniforms;u.c.value.setRGB(...c);u.pieno.value=avviso};
const macchine=M.macchine.map(q=>{const g=new T.Mesh(macMsg[q.t],mOg);g.position.set(q.x,0,q.z);g.castShadow=g.receiveShadow=true;sc.add(g);const giro=O.piano(O.matGiro());giro.position.set(q.x,.05,q.z);giro.scale.set(2.9,1,2.9);sc.add(giro);
  const sp=new T.Mesh(new T.SphereGeometry(.1,12,8),new T.MeshBasicMaterial({color:0xff2a1a}));sp.position.set(q.x+.6,2.2,q.z);sc.add(sp);const m={...q,tipo:q.t,g,giro,sp,stato:0,p:0,t:0,cd:0,volte:0,ang:0};
  if(q.t==='uv'){m.rag=[0,1].map(()=>{const p=new T.Mesh(new T.PlaneGeometry(1.5,8).rotateX(-PI/2).translate(0,0,4),O.matRaggio());p.position.set(q.x,.5,q.z);p.visible=false;p.renderOrder=6;sc.add(p);return p})}
  if(q.t==='gelo'){m.dis=O.piano(O.matAura());m.dis.material.uniforms.c.value.setRGB(.25,.7,1.5);m.dis.position.set(q.x,.09,q.z);m.dis.scale.set(6.5,1,6.5);m.dis.visible=false;sc.add(m.dis)}return m});
const mV=[0,1,2,3].map(()=>{const p=O.piano(O.matVortice());p.visible=false;sc.add(p);return p});
const nebbia=new T.Mesh(new T.PlaneGeometry(W,H).rotateX(-PI/2),O.matNebbia());nebbia.position.y=.42;nebbia.renderOrder=4;sc.add(nebbia);
// soffitto con le plafoniere: si vede solo nella schermata iniziale
const soff=new T.Group(),lamp=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0xdff6ff})),luA=new T.Mesh(new T.BoxGeometry(2.6,.05,.5),lamp.material);
{const c=new T.Mesh(new T.PlaneGeometry(60,50).rotateX(PI/2),new T.MeshBasicMaterial({color:0x101c21}));c.position.set(15,3.35,-14);soff.add(c);const b=new M.B();for(let x=-6;x<38;x+=3)b.box(x,3.28,-14,.06,.05,50,0x2b3a40);for(let z=-38;z<10;z+=3)b.box(15,3.28,z,60,.05,.06,0x2b3a40);soff.add(new T.Mesh(b.fine(),mOg));
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)if((i*3+j*5)%4){const l=new T.Mesh(luA.geometry,lamp.material);l.position.set(1.5+i*6,3.27,-4.5-j*6);soff.add(l)}luA.position.set(7.5,3.27,-7.5);soff.add(luA);soff.visible=false;sc.add(soff)}
const resa=new O.Resa(ren);await passoCarica(.85);

// ---------- qualita e misure ----------
let liv=S.q||0,auto=!S.q,pr=1;if(!liv)liv=/iPhone|iPad|Mac|Windows/.test(navigator.userAgent)?3:2;
const QN=['','Leggera','Media','Altissima'];
let vistaX=6,vistaZ=9,dist=20;
function misura(){const w=innerWidth,h=innerHeight,q=[0,1.05,1.5,2][liv],max=[0,1100,1700,2400][liv];pr=Math.min(devicePixelRatio||1,q,max/Math.max(w,h));ren.setPixelRatio(pr);ren.setSize(w,h,false);const pw=Math.round(w*pr),ph=Math.round(h*pr);resa.misura(pw,ph,[0,0,2,4][liv],liv>1);par.u.h.value=ph/(2*Math.tan(19*PI/180));
  cam.aspect=w/h;const t=Math.tan(19*PI/180);dist=cl(Math.max(24,7/(t*cam.aspect)),24,39);cam.updateProjectionMatrix();vistaX=t*cam.aspect*dist;vistaZ=t*dist*1.2;
  const sm=[0,1024,1024,2048][liv];if(sole.shadow.mapSize.x!==sm){sole.shadow.mapSize.set(sm,sm);sole.shadow.map?.dispose();sole.shadow.map=null}const c=sole.shadow.camera,e=Math.max(vistaX,vistaZ)+3;c.left=c.bottom=-e;c.right=c.top=e;c.near=1;c.far=70;c.updateProjectionMatrix();
  for(const k in F)F[k].m.castShadow=k==='eroe'||k==='mut'||liv>2;$('qual').textContent='Grafica: '+(auto?'automatica':QN[liv])}
addEventListener('resize',misura);misura();

// ---------- suoni ----------
let ac,mast,musT=0,musN=0,rum;const suoniT={};
function audio(){if(ac){ac.resume?.();return}try{ac=new(window.AudioContext||webkitAudioContext)();mast=ac.createGain();mast.gain.value=S.suono?.5:0;const k=ac.createDynamicsCompressor();mast.connect(k);k.connect(ac.destination);rum=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const d=rum.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}catch{ac=null}}
const nota=(f,f2,d,v,tipo='sine',q=0)=>{const t=ac.currentTime+q,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(mast);o.start(t);o.stop(t+d)};
const soffio=(f,d,v,q=0,Q=1)=>{const t=ac.currentTime+q,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=rum;b.type='bandpass';b.frequency.value=f;b.Q.value=Q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(mast);s.start(t);s.stop(t+d)};
const SU={lancio:()=>soffio(2600,.08,.10),colpo:()=>{nota(190,70,.07,.10,'triangle')},morte:()=>{soffio(700,.16,.14);nota(240,60,.13,.07,'sawtooth')},goccia:()=>nota(760+combo*22,1100+combo*30,.09,.09),scossa:()=>{soffio(4200,.14,.18,0,3);nota(900,120,.1,.05,'square')},onda:()=>{nota(130,32,.5,.4);soffio(300,.4,.2)},botto:()=>{soffio(420,.4,.35,0,.6);nota(110,35,.3,.3)},male:()=>nota(160,80,.18,.28,'sawtooth'),livello:()=>[523,659,784,1047].forEach((f,i)=>nota(f,f,.32,.12,'triangle',i*.07)),ripara:()=>{nota(880,900,.05,.05,'square');soffio(3000,.05,.08)},acceso:()=>[392,523,784].forEach((f,i)=>nota(f,f,.4,.13,'triangle',i*.09)),boss:()=>{nota(70,45,1.2,.45,'sawtooth');nota(74,48,1.2,.35,'sawtooth')},laser:()=>nota(1500,500,.07,.045,'sawtooth'),fine:()=>[330,262,196].forEach((f,i)=>nota(f,f*.97,.6,.16,'triangle',i*.22))};
let combo=0,comboT=0;const suona=(k,g=.05)=>{if(!ac||!S.suono||ac.state!=='running')return;const t=ac.currentTime;if(t-(suoniT[k]||-1)<g)return;suoniT[k]=t;SU[k]()};
function musica(){if(!ac||!S.suono||stato!=='gioco'||ac.state!=='running')return;const t=ac.currentTime;if(musT<t)musT=t+.05;const teso=boss?1:cl(tempo/DURATA,0,.8),bpm=88+teso*38,p=60/bpm/4,sc=[55,55,65.4,49][(musN>>4)%4];
  while(musT<t+.25){const q=musT-t,n=musN%16;if(n%8===0)nota(95,36,.18,.32,'sine',q);if(n%4===2||teso>.4&&n%2)soffio(7500,.03,.05,q);if(n===4||n===12)soffio(1700,.11,.12,q);if([0,3,6,10,12,14].includes(n))nota(sc*(n===10?1.5:1),sc*(n===10?1.5:1)*.99,.17,.15,'sawtooth',q);if(teso>.25&&n%4===0)nota(sc*4*[1,1.2,1.5,1.8][(musN>>2)%4],sc*4,.22,.035,'square',q);musT+=p;musN++}}

// ---------- stato della partita ----------
let vort=[],stato='menu',tempo=0,P,E=[],D=[],proi=[],sput=[],gocce=[],premi=[],bidoni=[],bombe=[],pozze=[],macchie=[],droni=[],avvisi=[],boss=null,uccisi=0,livello=1,exp=0,serve=6,armi={},doti={},genT=0,elT=55,bossN=0,scosse=0,male=0,fermo=0,coda=[],finita=false,infinito=false,rialzi=0,presi=0,primo={};
const off=k=>S.off[k]||0,st={danno:1,cd:1,area:1,vel:1,mag:1,num:0,rig:0,dur:1,cri:.08,dif:1};
function ricalcola(){st.danno=(1+.13*(doti.tar||0))*(1+.06*off('danno'));st.cd=Math.pow(.91,doti.caf||0);st.area=1+.11*(doti.amp||0);st.vel=(1+.08*(doti.sca||0))*(1+.03*off('corsa'));st.mag=1+.75*(doti.cal||0);st.num=doti.cin||0;st.dur=1+.2*(doti.sco||0);st.cri=.08+.06*(doti.len||0);st.dif=1-.08*(doti.gua||0);st.rig=.7*(doti.bat||0)+(armi.neb>5?1.5:0);const mv=100+10*off('vita')+25*(doti.cam||0);if(mv>P.mv)P.hp+=mv-P.mv;P.mv=mv}
function nuova(){P={x:-15,z:0,vx:0,vz:0,rot:0,ph:0,amp:0,hp:100,mv:100,inv:1.5,colpo:0,lampo:0};E=[];D=[];proi=[];sput=[];gocce=[];premi=[];bombe=[];pozze=[];macchie=[];avvisi=[];vort=[];boss=null;uccisi=0;livello=1;exp=0;serve=5;armi={cac:1};doti={};cdA={};genT=.5;elT=55;bossN=0;tempo=0;scosse=male=fermo=0;coda=[];finita=infinito=false;rialzi=off('ripr');presi=0;primo={};combo=0;
  bidoni=M.bidoni.map(b=>({...b,t:0}));for(const m of macchine){m.stato=0;m.p=0;m.t=0;m.volte=0}ricalcola();P.hp=P.mv;flusso();hud()}
let cdA={};

// ---------- percorsi: i nemici aggirano banchi e pareti ----------
const GW=mappa.GW,GH=mappa.GH,DI=new Int16Array(GW*GH),CO=new Int32Array(GW*GH);
const cella=(x,z)=>cl(Math.floor(z+H/2),0,GH-1)*GW+cl(Math.floor(x+W/2),0,GW-1);
function flusso(){DI.fill(9999);let a=0,b=0,s=cella(P.x,P.z);DI[s]=0;CO[b++]=s;while(a<b){const i=CO[a++],x=i%GW,z=i/GW|0,d=DI[i]+1;if(d>64)break;
    if(x>0&&(d<4||!mappa.muroG[i-1])&&DI[i-1]>d){DI[i-1]=d;CO[b++]=i-1}if(x<GW-1&&(d<4||!mappa.muroG[i+1])&&DI[i+1]>d){DI[i+1]=d;CO[b++]=i+1}if(z>0&&(d<4||!mappa.muroG[i-GW])&&DI[i-GW]>d){DI[i-GW]=d;CO[b++]=i-GW}if(z<GH-1&&(d<4||!mappa.muroG[i+GW])&&DI[i+GW]>d){DI[i+GW]=d;CO[b++]=i+GW}}}
const dirv=[0,0];function direzione(x,z){const dx=P.x-x,dz=P.z-z,l=Math.hypot(dx,dz)||1;if(l<1.7||vede(x,z,dx,dz,l)){dirv[0]=dx/l;dirv[1]=dz/l;return}
  const i=cella(x,z),cx=i%GW,cz=i/GW|0;let bd=DI[i]>9000?9999:DI[i]+.5,bx=0,bz=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const X=cx+a,Z=cz+b;if(X<0||Z<0||X>=GW||Z>=GH)continue;const j=Z*GW+X;if(DI[j]>9000)continue;if(a&&b&&(mappa.muroG[cz*GW+X]||mappa.muroG[Z*GW+cx]))continue;const d=DI[j]+(a&&b?.4:0);if(d<bd){bd=d;bx=X+.5-W/2-x;bz=Z+.5-H/2-z}}
  if(!bx&&!bz){dirv[0]=dx/l;dirv[1]=dz/l;return}const m=Math.hypot(bx,bz)||1;dirv[0]=bx/m;dirv[1]=bz/m}
function vede(x,z,dx,dz,l){if(l>9)return false;const n=Math.ceil(l*1.6);for(let i=1;i<n;i++)if(mappa.muroG[cella(x+dx*i/n,z+dz*i/n)])return false;return true}
function urta(o,r){o.x=cl(o.x,-W/2+.3+r,W/2-.3-r);o.z=cl(o.z,-H/2+.3+r,H/2-.3-r);const c=mappa.celle[cella(o.x,o.z)];if(!c)return false;let u=false;for(const s of c){const x=cl(o.x,s.x0,s.x1),z=cl(o.z,s.z0,s.z1),dx=o.x-x,dz=o.z-z,d=dx*dx+dz*dz;if(d>=r*r)continue;u=true;
    if(d>1e-6){const l=Math.sqrt(d);o.x=x+dx/l*r;o.z=z+dz/l*r}else{const a=o.x-s.x0,b=s.x1-o.x,e=o.z-s.z0,f=s.z1-o.z,m=Math.min(a,b,e,f);if(m===a)o.x=s.x0-r;else if(m===b)o.x=s.x1+r;else if(m===e)o.z=s.z0-r;else o.z=s.z1+r}}return u}

// ---------- nemici ----------
const griglia=new Map();
function nemico(k,x,z,o={}){const n=NEM[k],t=infinito?tempo*1.2:tempo,m=(n.boss?1+(infinito?tempo/500:0):1+t/60*.34+(t/60)**2*.055)*(o.el?9:1);E.push({k,n,x,z,hp:n.hp*m,mh:n.hp*m,r:n.r*(o.el?1.55:1),s:n.s*(o.el?1.6:1)*(n.boss?1:ri(.92,1.1)),v:n.v*(o.el?.9:1)*ri(.88,1.12),d:n.d*(o.el?1.5:1)*(1+t/900),ph:R()*6,rot:0,lampo:0,lento:0,kx:0,kz:0,cd:ri(.5,2),seme:R(),el:o.el,nasce:.35,orb:0,az:0});return E[E.length-1]}
function posto(r=.5,min=0){for(let i=0;i<26;i++){const a=R()*6.283,q=Math.max(Math.abs(Math.cos(a))/(vistaX+1.3),Math.abs(Math.sin(a))/(vistaZ+1.6)),d=Math.min(1/q,30)+R()*3+min,x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;if(M.libero(x,z,r)&&DI[cella(x,z)]<64)return[x,z]}return null}
function genera(dt){genT-=dt;const lim=Math.min(liv>1?235:165,16+tempo*.46),vivi=E.length;if(genT<=0&&!(boss&&vivi>70)&&!finita){genT=Math.max(.32,1.25-tempo*.0022);let on=ONDE[0][1];for(const o of ONDE)if(tempo>=o[0])on=o[1];const ks=Object.keys(on),tot=ks.reduce((a,k)=>a+on[k],0);
    const g=Math.min(lim-vivi,2+tempo/42|0);for(let i=0;i<g;i++){let q=R()*tot,k=ks[0];for(const j of ks){q-=on[j];if(q<=0){k=j;break}}const p=posto();if(p)nemico(k,...p)}}
  elT-=dt;if(elT<=0&&!boss){elT=48;const p=posto(1);if(p){nemico(tempo<150?'tec':tempo<300?'paz':'tut',...p,{el:1})}}
  const bt=[150,300,DURATA];if(bossN<3&&tempo>=bt[bossN]&&!boss){const k='B'+(bossN+1),p=posto(1.7)||[P.x,cl(P.z-12,-38,38)];bossN++;boss=nemico(k,...p);boss.nasce=1;avviso(NEM[k].boss,['Quando il cerchio rosso si riempie, spostati.','Le spore arrivano da tutti i lati: infilati negli spazi.','È lui che ha portato il contagio. Fermalo.'][bossN-1]);suona('boss');scosse=.5}
  if(infinito&&!boss&&tempo-ultB>110){ultB=tempo;const p=posto(1.7);if(p){boss=nemico('B'+(1+R()*3|0),...p);suona('boss')}}}
let ultB=0;
function colpisci(e,d,o={}){if(e.hp<=0)return;const cr=!o.no&&R()<st.cri;d*=st.danno*(cr?2:1)*ri(.92,1.08);e.hp-=d;e.lampo=1;if(o.k&&!e.n.boss){const f=o.k*(e.el?.35:1)*(e.k==='tut'?.5:1);e.kx+=o.dx*f;e.kz+=o.dz*f}if(!o.zitto){num.metti(e.x,(e.n.y||1)+e.s*.9,e.z,d,cr?1:0);suona('colpo',.06)}if(e.hp<=0)muore(e)}
function muore(e){uccisi++;D.push({...e,t:0,n:e.n});const c=COL[e.n.f];par.scoppio(e.x,.8*e.s,e.z,e.n.boss?70:e.el?26:7,e.n.boss?9:3.6,c,{g:7,v:.55,s:e.n.boss?.35:.15});if(macchie.length>130)macchie.shift();macchie.push({x:e.x,z:e.z,s:e.r*ri(2.4,4),r:R()*6,t:22,c:COLM[e.n.f]});suona('morte',.05);
  const nx=e.n.boss?22:e.el?9:1;for(let i=0;i<nx;i++)goccia(e.x+(nx>1?ri(-1.6,1.6):0),e.z+(nx>1?ri(-1.6,1.6):0),e.n.boss?Math.ceil(e.n.x/22):e.el?3:e.n.x);
  if(e.k==='ame')for(let i=0;i<2;i++){const q=nemico('am2',e.x+ri(-.6,.6),e.z+ri(-.6,.6));q.nasce=.1}
  if(e.el){coda.push('cassa');premio('cam',e.x,e.z)}else if(R()<.006)premio(R()<.6?'cam':R()<.5?'cal':'bom',e.x,e.z);
  if(e===boss){boss=null;scosse=1;male=0;S.soldi+=20*bossN;presi+=20*bossN;coda.push('cassa');premio('cam',e.x+1,e.z);premio('cal',e.x-1,e.z);anello(e.x,e.z,14,[1,.9,.5],1);suona('botto');for(const q of E)if(!q.n.boss)colpisci(q,120,{zitto:1,no:1});if(e.k==='B3'&&!infinito){finita=true;setTimeout(()=>fine(true),1900)}}}
const COL={bat:[.3,1.3,.7],tec:[.6,1,.3],vir:[1.5,.5,.25],ame:[.9,.45,1.6],paz:[1.4,.4,1.1],tut:[1.2,.9,.2],mut:[1.6,.7,.2]},COLM={bat:0x2f9a68,tec:0x5d7a2c,vir:0x9a2f22,ame:0x6a3fb0,paz:0x8a2f70,tut:0x6f7a22,mut:0x7a4a18};
function goccia(x,z,v){if(gocce.length>290){const g=gocce[R()*gocce.length|0];g.v+=v;return}gocce.push({x,z,v,ph:R()*6,t:0,va:0})}
const premio=(k,x,z)=>{if(premi.length<14)premi.push({k,x,z,ph:R()*6})};
function vicini(x,z,r,f){for(let i=0;i<E.length;i++){const e=E[i],dx=e.x-x,dz=e.z-z,q=r+e.r;if(dx*dx+dz*dz<q*q)f(e,dx,dz)}}
function prossimi(n,x,z,max){const l=[];for(const e of E){if(e.hp<=0)continue;const d=(e.x-x)**2+(e.z-z)**2;if(d<max*max)l.push([d,e])}l.sort((a,b)=>a[0]-b[0]);return l.slice(0,n).map(a=>a[1])}
function scoppia(x,z,r,d,c,cat){anello(x,z,r*1.15,c,.4);par.scoppio(x,.4,z,16,r*3,c,{v:.4,s:.22,g:3});for(let i=0;i<5;i++)par.una(x+ri(-.5,.5),.4,z+ri(-.5,.5),ri(-1,1),ri(.6,1.4),ri(-1,1),.8,r*.55,[c[0]*.14,c[1]*.16,c[2]*.14],{f:.22});lampoL(x,z,c,30);suona('botto',.09);vicini(x,z,r,(e,dx,dz)=>{const l=Math.hypot(dx,dz)||1;const viva=e.hp>0;colpisci(e,d,{k:3,dx:dx/l,dz:dz/l});if(cat&&viva&&e.hp<=0&&cat>0&&R()<.4)bombe.push({x:e.x,z:e.z,x0:e.x,z0:e.z,x1:e.x,z1:e.z,t:.18,d:.18,r:r*.8,dm:d*.7,cat:cat-1})})}
const lampoL=(x,z,c,f)=>{if(f<botto.intensity)return;botto.position.set(x,1.6,z);botto.color.setRGB(...c);botto.intensity=f*.45};
function ferisci(d){if(P.inv>0||finita)return;d*=st.dif;P.hp-=d;P.inv=.42;male=.85;scosse=Math.max(scosse,.18);suona('male',.1);num.metti(P.x,2.4,P.z,d,2);if(P.hp<=0){if(rialzi>0){rialzi--;P.hp=P.mv*.6;P.inv=3;anello(P.x,P.z,9,[1,.8,.3],.8);suona('onda');vicini(P.x,P.z,8,(e,dx,dz)=>{const l=Math.hypot(dx,dz)||1;colpisci(e,150,{k:14,dx:dx/l,dz:dz/l})});avviso('Scarica!','Il defibrillatore di riserva ti ha rimesso in piedi.')}else{P.hp=0;finita=true;stato='cade';fermo=0;setTimeout(()=>fine(false),1500);suona('fine')}}}

// ---------- armi ----------
function attacca(dt){for(const k in armi){const L=armi[k],a=ARMI[k],v=a.l[Math.min(L,5)-1],evo=L>5;cdA[k]=(cdA[k]??.4)-dt;
    if(k==='cac'&&cdA[k]<=0){const t=prossimi(1,P.x,P.z,13)[0];if(!t){cdA[k]=.1;continue}cdA[k]=(evo?.17:.82)*st.cd;const n=(evo?2:v[0])+(evo?0:st.num),an=Math.atan2(t.x-P.x,t.z-P.z);for(let i=0;i<n;i++){const q=an+(i-(n-1)/2)*.16+(evo?ri(-.12,.12):0);proi.push({k:'cac',x:P.x+Math.sin(q)*.5,z:P.z+Math.cos(q)*.5,vx:Math.sin(q)*17,vz:Math.cos(q)*17,t:.85,d:evo?30:v[1],p:evo?4:v[2],r:.28,y:1.1,hit:[]})}P.colpo=1;suona('lancio',.09)}
    else if(k==='chi'){const n=evo?8:v[0],R0=(evo?2.8:v[2])*st.area,w=(evo?6.2:3.5);P.giro=(P.giro||0)+w*dt/Math.sqrt(st.cd);P.nChi=n;P.rChi=R0;for(let i=0;i<n;i++){const q=P.giro+i*6.283/n,x=P.x+Math.cos(q)*R0,z=P.z+Math.sin(q)*R0;vicini(x,z,.42,(e,dx,dz)=>{if(e.orb>0)return;e.orb=.3;const l=Math.hypot(e.x-P.x,e.z-P.z)||1;colpisci(e,evo?44:v[1],{k:4.5,dx:(e.x-P.x)/l,dz:(e.z-P.z)/l})})}}
    else if(k==='neb'){P.rAura=(evo?4.6:v[0])*st.area;if(cdA[k]<=0){cdA[k]=.38*st.cd;let tot=0;vicini(P.x,P.z,P.rAura,e=>{e.lento=Math.max(e.lento,.5);e.quanto=L>2?.55:.75;colpisci(e,evo?30:v[1],{zitto:R()>.25,no:1});tot++});if(tot)for(let i=0;i<3;i++){const q=R()*6.28,r=R()*P.rAura;par.una(P.x+Math.cos(q)*r,.2,P.z+Math.sin(q)*r,0,1.2,0,.7,.16,[.15,.9,.7])}}}
    else if(k==='tes'&&cdA[k]<=0){cdA[k]=1.5*st.cd;const via=new Set();let ok=0;for(let c=0;c<(evo?2:1);c++){let x=P.x,z=P.z,y=1.3;const n=(evo?10:v[0])+st.num;for(let i=0;i<n;i++){const t=prossimi(12,x,z,i?5.5:9).find(e=>!via.has(e));if(!t)break;via.add(t);ok=1;ful.arco([x,y,z],[t.x,.9*Math.max(1,t.s*.8),t.z],[.45,.95,2.2],.22,.2);par.scoppio(t.x,1,t.z,4,4,[.6,1.1,2.4],{v:.25,s:.09});colpisci(t,evo?66:v[1],{k:1,dx:0,dz:0});x=t.x;z=t.z;y=.9}}if(ok){suona('scossa');lampoL(P.x,P.z,[.5,.8,1.6],26)}else cdA[k]=.2}
    else if(k==='def'&&cdA[k]<=0){if(!prossimi(1,P.x,P.z,v[0]*st.area)[0]){cdA[k]=.15;continue}cdA[k]=3.4*st.cd;const r=(evo?8:v[0])*st.area,f=()=>{anello(P.x,P.z,r*1.1,[1.6,1.1,.35],.55);lampoL(P.x,P.z,[1.5,1,.4],40);suona('onda');scosse=Math.max(scosse,.14);vicini(P.x,P.z,r,(e,dx,dz)=>{const l=Math.hypot(dx,dz)||1;colpisci(e,evo?110:v[1],{k:11,dx:dx/l,dz:dz/l})})};f();if(evo)avvisi.push({t:.35,f})}
    else if(k==='pro'&&cdA[k]<=0){cdA[k]=2.1*st.cd;const n=(evo?4:v[0])+st.num,l=prossimi(26,P.x,P.z,9);if(!l.length){cdA[k]=.2;continue}for(let i=0;i<n;i++){const e=l[R()*l.length|0];bombe.push({x0:P.x,z0:P.z,x:P.x,z:P.z,x1:e.x+ri(-.3,.3),z1:e.z+ri(-.3,.3),t:.6+i*.07,d:.6+i*.07,r:(evo?2.9:v[2])*st.area,dm:evo?85:v[1],cat:evo?2:0,vola:1,pz:1})}suona('lancio')}
    else if(k==='dro'){const n=evo?5:v[0];while(droni.length<n)droni.push({x:P.x,z:P.z,cd:R(),rot:0});droni.length=n;droni.forEach((d,i)=>{const q=tempo*.7+i*6.283/n,tx=P.x+Math.cos(q)*1.7,tz=P.z+Math.sin(q)*1.7;d.x+=(tx-d.x)*Math.min(1,dt*5);d.z+=(tz-d.z)*Math.min(1,dt*5);d.cd-=dt;const e=prossimi(6,d.x,d.z,10)[i%Math.max(1,Math.min(6,E.length))]||prossimi(1,d.x,d.z,10)[0];if(e){d.rot=Math.atan2(e.x-d.x,e.z-d.z);if(d.cd<=0){d.cd=(evo?.28:v[2])*st.cd;ful.arco([d.x,1.9,d.z],[e.x,.9,e.z],[2.2,.5,.25],.1,.09,1);par.scoppio(e.x,.9,e.z,3,3,[2,.6,.3],{v:.2,s:.09});colpisci(e,evo?38:v[1],{});suona('laser',.07)}}})}}
  if(armi.cav&&cdA.cav<=0){const L=armi.cav,evo=L>5,v=ARMI.cav.l[Math.min(L,5)-1],r=(evo?4.8:v[2])*st.area;if(!prossimi(1,P.x,P.z,r+.8)[0])cdA.cav=.12;else{cdA.cav=(evo?1:1.25)*st.cd;const n=evo?1:v[0];for(let i=0;i<n;i++)avvisi.push({t:.01+i*.16,f:()=>{const t=i?null:prossimi(1,P.x,P.z,r+.8)[0];if(t)P.fru=Math.atan2(t.x-P.x,t.z-P.z);const a0=(P.fru||0)+i*PI,ap=evo?PI:1.15,pt=[];const N=evo?22:11;for(let k=0;k<=N;k++){const q=k/N,a=a0-ap+q*2*ap,l=r*(evo?1:.62+.38*Math.sin(q*PI));pt.push([P.x+Math.sin(a)*l,1.0,P.z+Math.cos(a)*l]);if(k%2)par.scoppio(P.x+Math.sin(a)*l,1,P.z+Math.cos(a)*l,2,3,[2.6,1.3,.3],{v:.3,s:.09,g:6})}
      ful.l.push({p:pt,c:[2.6,1.15,.25],v:.26,t:.26,w:.42},{p:pt,c:[1.2,1.6,2.6],v:.18,t:.18,w:.16});P.colpo=1;suona('scossa');vicini(P.x,P.z,r,(e,dx,dz)=>{const l=Math.hypot(dx,dz)||1;let q=Math.atan2(dx,dz)-a0;q=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));if(l<.8||q<ap)colpisci(e,evo?95:v[1],{k:5,dx:dx/l,dz:dz/l})})}})}}
  if(armi.est){const L=armi.est,evo=L>5,v=ARMI.est.l[Math.min(L,5)-1],r=(evo?6:v[0])*st.area;if(P.get>0||evo){P.get=(P.get||0)-dt;const t=prossimi(1,P.x,P.z,r+3)[0],q0=t?Math.atan2(t.x-P.x,t.z-P.z):P.rot;let q=q0-(P.mira??q0);q=Math.atan2(Math.sin(q),Math.cos(q));P.mira=(P.mira??q0)+q*Math.min(1,dt*6);const sx=Math.sin(P.mira),sz=Math.cos(P.mira);
      if(t||!evo){for(let i=0;i<2;i++){const a=P.mira+ri(-.26,.26),w=r*2.1*ri(.8,1.1);par.una(P.x+sx*.6,1.1,P.z+sz*.6,Math.sin(a)*w,ri(-.4,.5),Math.cos(a)*w,.6,.55,evo?[.16,.24,.30]:[.24,.26,.27],{f:.34,r:1.7,cresce:3})}P.tic=(P.tic||0)-dt;if(P.tic<=0){P.tic=.14;suona('lancio',.13);for(const e of E){const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;if(l<r+e.r&&(dx*sx+dz*sz)/l>.86-(e.r/l)*.3){e.lento=Math.max(e.lento,evo?1.2:.6);e.quanto=evo?.25:.5;colpisci(e,evo?26:v[1],{k:1.3,dx:dx/l,dz:dz/l,zitto:R()>.4})}}}}if(P.get<=0)cdA.est=2.3*st.cd}
    else if(cdA.est<=0){if(prossimi(1,P.x,P.z,r+.5)[0]){P.get=1.3*st.dur;P.mira=null}else cdA.est=.15}}
  if(armi.mag&&cdA.mag<=0){const L=armi.mag,evo=L>5,v=ARMI.mag.l[Math.min(L,5)-1],l=prossimi(30,P.x,P.z,9);if(!l.length)cdA.mag=.2;else{cdA.mag=5.2*st.cd;for(let i=0;i<(evo?2:1);i++){let b=null,bn=-1;for(let k=0;k<6;k++){const e=l[R()*l.length|0];let n=0;for(const o of l)if((o.x-e.x)**2+(o.z-e.z)**2<9)n++;if(n>bn){bn=n;b=e}}vort.push({x:b.x,z:b.z,r:(evo?4.8:v[0])*st.area,t:2.3*st.dur,d:evo?32:v[1],cd:0,evo,n:0})}suona('onda')}}
  vort=vort.filter(q=>{q.t-=dt;q.n+=dt;q.cd-=dt;const c=q.cd<=0;if(c)q.cd=.25;vicini(q.x,q.z,q.r,(e,dx,dz)=>{const l=Math.hypot(dx,dz);if(!e.n.boss&&l>.3){const f=Math.min(l,(e.el?1.5:5)*dt);e.x-=dx/l*f;e.z-=dz/l*f}if(c)colpisci(e,q.d,{zitto:R()>.35})});if(R()<dt*20){const a=R()*6.28;par.una(q.x+Math.cos(a)*q.r,.4,q.z+Math.sin(a)*q.r,-Math.cos(a)*q.r*2,.6,-Math.sin(a)*q.r*2,.5,.12,[.5,1.1,2.2])}if(q.t<=0){if(q.evo)scoppia(q.x,q.z,q.r*.8,120,[.5,1.1,2.2],0);return false}return true});
  if(!armi.chi)P.nChi=0;if(!armi.neb)P.rAura=0;if(!armi.dro)droni.length=0}

// ---------- macchine da riparare ----------
const DUR=45,PAUSA=35;
function lavora(dt){let vicina=null;for(const m of macchine){const d=Math.hypot(P.x-m.x,P.z-m.z);if(m.stato===2){m.t-=dt;if(m.t<=0){m.stato=0;m.p=0}continue}
    if(m.stato===0){if(d<2.9){vicina=m;m.p+=dt/3.2;if(R()<dt*14){par.scoppio(m.x+ri(-.6,.6),ri(.6,1.6),m.z+.7,3,3,[2.4,1.5,.4],{v:.35,s:.07,g:9});suona('ripara',.12)}if(m.p>=1){m.stato=1;m.t=DUR*st.dur;m.cd=0;m.volte++;anello(m.x,m.z,7,[.3,1.4,.9],.8);suona('acceso');const[n,c]=MACN[m.tipo];if(!primo[m.tipo]){primo[m.tipo]=1;avviso(n+' in funzione',c+' per '+Math.round(DUR*st.dur)+' secondi.')}if(m.volte===1)coda.push('ricambi')}}else m.p=Math.max(0,m.p-dt*.12)}
    if(m.stato===1){m.t-=dt;if(m.t<=0){m.stato=2;m.t=PAUSA;continue}const q=(1+tempo/170)*1.0;m.cd-=dt;m.ang+=dt*1.5;
      const tipo=m.tipo;
      if(tipo==='centri'){m.ang+=dt*2.5;if(m.cd<=0&&d<22){m.cd=.13;for(let i=0;i<2;i++){const a=m.ang+i*PI;proi.push({k:'pro',x:m.x+Math.sin(a)*1.3,z:m.z+Math.cos(a)*1.3,vx:Math.sin(a)*11,vz:Math.cos(a)*11,t:1,d:17*q,p:2,r:.34,y:1.1,hit:[],vola:1})}}}
      else if(tipo==='vapore'){if(m.cd<=0){m.cd=1.9;anello(m.x,m.z,6.2,[.9,1,1.05],.7);if(d<16)suona('onda');for(let i=0;i<26;i++){const a=i/26*6.283;par.una(m.x+Math.cos(a),.5,m.z+Math.sin(a),Math.cos(a)*7,.9,Math.sin(a)*7,.9,1.3,[.22,.25,.26],{f:.3,r:1.8})}vicini(m.x,m.z,5.6,(e,dx,dz)=>{const l=Math.hypot(dx,dz)||1;colpisci(e,42*q,{k:8,dx:dx/l,dz:dz/l})})}}
      else if(tipo==='uv'){if(m.cd<=0){m.cd=.12;for(const s of[0,PI]){const a=m.ang+s,sx=Math.sin(a),sz=Math.cos(a);for(const e of E){const dx=e.x-m.x,dz=e.z-m.z,l=dx*sx+dz*sz;if(l>0&&l<8+e.r&&Math.abs(dx*sz-dz*sx)<.6+e.r)colpisci(e,13*q,{zitto:R()>.35,no:1})}}}}
      else if(m.cd<=0){m.cd=.4;vicini(m.x,m.z,6.3,e=>{e.lento=1;e.quanto=.28;colpisci(e,8*q,{zitto:R()>.3,no:1})});for(let i=0;i<4;i++){const a=R()*6.28,r=R()*6;par.una(m.x+Math.cos(a)*r,.2,m.z+Math.sin(a)*r,0,.5,0,1.1,.12,[.6,1.1,1.7])}}}}
  return vicina}

// ---------- un passo di gioco ----------
const dirI={x:0,z:0};let fluT=0;
function passo(dt){tempo+=dt;
  // eroe
  const l=Math.hypot(dirI.x,dirI.z),vm=4.35*st.vel,tx=l>.05?dirI.x/Math.max(1,l)*vm:0,tz=l>.05?dirI.z/Math.max(1,l)*vm:0,ac2=Math.min(1,dt*12);if(P.hp>0){P.vx+=(tx-P.vx)*ac2;P.vz+=(tz-P.vz)*ac2;P.x+=P.vx*dt;P.z+=P.vz*dt;urta(P,.36);const v=Math.hypot(P.vx,P.vz);P.amp+=(cl(v/4,0,1)-P.amp)*Math.min(1,dt*10);P.ph+=v*dt*2.35;if(l>.05){let d=Math.atan2(dirI.x,dirI.z)-P.rot;d=Math.atan2(Math.sin(d),Math.cos(d));P.rot+=d*Math.min(1,dt*13)}P.hp=Math.min(P.mv,P.hp+st.rig*dt)}
  P.inv-=dt;P.colpo=Math.max(0,P.colpo-dt*5);fluT-=dt;if(fluT<=0){fluT=.22;flusso()}
  if(!finita){genera(dt);attacca(dt);lavora(dt)}
  avvisi=avvisi.filter(a=>{a.t-=dt;if(a.t<=0){a.f();return false}return true});
  // nemici
  griglia.clear();for(const e of E){const k=(Math.floor(e.x)+500)*1000+Math.floor(e.z)+500;const g=griglia.get(k);g?g.push(e):griglia.set(k,[e])}
  for(const e of E){if(e.hp<=0)continue;e.lampo=Math.max(0,e.lampo-dt*7);e.orb-=dt;e.nasce=Math.max(0,e.nasce-dt);e.lento=Math.max(0,e.lento-dt);const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1;let v=e.v*(e.lento>0?(e.n.boss?.8:e.quanto||.7):1);
    if(!e.n.boss&&d>42){const p=posto();if(p){e.x=p[0];e.z=p[1]}continue}
    e.ft=(e.ft||0)-dt;if(e.ft<=0){e.ft=ri(.08,.16);direzione(e.x,e.z);e.dx=dirv[0];e.dz=dirv[1]}let mx=e.dx,mz=e.dz;
    if(e.n.boss)v=guidaBoss(e,dt,d,dx/d,dz/d,v);else{e.cd-=dt;if(e.k==='paz'&&d<7.5){if(d<5.5)v*=.15;if(e.cd<=0){e.cd=2.9;e.az=1;sput.push({x:e.x,z:e.z,vx:dx/d*5.6,vz:dz/d*5.6,t:2.4,d:e.d,y:1.3})}}if(e.k==='vir'){const o=Math.sin(tempo*3+e.seme*9)*.7;mx+=-e.dz*o;mz+=e.dx*o}}
    if(e.scatto>0){mx=e.sx;mz=e.sz}
    let sx=0,sz=0;const gx=Math.floor(e.x)+500,gz=Math.floor(e.z)+500;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const g=griglia.get((gx+a)*1000+gz+b);if(g)for(const o of g){if(o===e)continue;const ex=e.x-o.x,ez=e.z-o.z,q=(e.r+o.r)*1.02,dd=ex*ex+ez*ez;if(dd<q*q&&dd>1e-6){const m=Math.sqrt(dd),f=(q-m)/m*(o.r*o.r/(e.r*e.r+o.r*o.r));sx+=ex*f;sz+=ez*f}}}
    if(P.hp<=0)v*=.25;e.x+=(mx*v+e.kx)*dt+sx*.45;e.z+=(mz*v+e.kz)*dt+sz*.45;const k=Math.exp(-7*dt);e.kx*=k;e.kz*=k;urta(e,Math.min(e.r,.72));
    let q=Math.atan2(e.scatto>0?e.sx:d<3?dx:mx,e.scatto>0?e.sz:d<3?dz:mz)-e.rot;q=Math.atan2(Math.sin(q),Math.cos(q));e.rot+=q*Math.min(1,dt*7);e.ph+=dt*(e.n.f==='vir'||e.n.f==='ame'?4:e.n.f==='bat'?9:v*2.9/e.s)*(e.lento>0?.6:1);e.az=Math.max(0,e.az-dt*2.5);
    if(d<e.r+.42&&P.hp>0&&e.nasce<=0)ferisci(e.d)}
  E=E.filter(e=>e.hp>0);D=D.filter(e=>(e.t+=dt/(e.n.boss?1.5:.55))<1);
  // colpi
  proi=proi.filter(p=>{p.t-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;if(p.t<=0)return false;const c=mappa.celle[cella(p.x,p.z)];if(c&&!p.vola)for(const s of c)if(s.h>1.3&&p.x>s.x0&&p.x<s.x1&&p.z>s.z0&&p.z<s.z1){par.scoppio(p.x,1.1,p.z,3,3,[2,1.4,.5],{v:.2,s:.06,g:6});return false}
    for(const b of bidoni)if(b.t<=0&&(b.x-p.x)**2+(b.z-p.z)**2<.3)rompi(b);
    let vivo=true;const l=Math.hypot(p.vx,p.vz);vicini(p.x,p.z,p.r,e=>{if(!vivo||e.hp<=0||p.hit.includes(e))return;p.hit.push(e);colpisci(e,p.d,{k:2.6,dx:p.vx/l,dz:p.vz/l});par.scoppio(p.x,p.y,p.z,3,3.5,[2,1.6,.9],{v:.2,s:.07});if(--p.p<=0)vivo=false});return vivo});
  sput=sput.filter(p=>{p.t-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;if(p.t<=0)return false;if(!p.alto&&mappa.muroG[cella(p.x,p.z)]){const c=mappa.celle[cella(p.x,p.z)];if(c&&c.some(s=>s.h>1.5&&p.x>s.x0&&p.x<s.x1&&p.z>s.z0&&p.z<s.z1))return false}if((p.x-P.x)**2+(p.z-P.z)**2<.28){ferisci(p.d);par.scoppio(p.x,1.1,p.z,8,3,[1.8,.4,1.2],{v:.3,s:.12});return false}return true});
  bombe=bombe.filter(b=>{b.t-=dt;const q=1-b.t/b.d;b.x=b.x0+(b.x1-b.x0)*q;b.z=b.z0+(b.z1-b.z0)*q;b.y=1.2+Math.sin(q*PI)*2.6-q*1.1;if(b.t>0)return true;scoppia(b.x1,b.z1,b.r,b.dm,[.45,1.6,.6],b.cat);if(b.pz)pozze.push({x:b.x1,z:b.z1,r:b.r*.75,t:2.6*st.dur,d:b.dm*.16,cd:0});return false});
  pozze=pozze.filter(p=>{p.t-=dt;p.cd-=dt;if(p.cd<=0){p.cd=.4;vicini(p.x,p.z,p.r,e=>colpisci(e,p.d,{zitto:1,no:1}));for(let i=0;i<2;i++)par.una(p.x+ri(-p.r,p.r)*.7,.1,p.z+ri(-p.r,p.r)*.7,0,.9,0,.6,.15,[.3,1.3,.45])}return p.t>0});
  for(const b of bidoni){if(b.t>0){b.t-=dt;continue}if((b.x-P.x)**2+(b.z-P.z)**2<.55)rompi(b)}
  // raccolta: all'inizio bisogna passarci sopra
  const rm=1.2*st.mag;comboT-=dt;if(comboT<0)combo=0;
  gocce=gocce.filter(g=>{g.t+=dt;const dx=P.x-g.x,dz=P.z-g.z,d=Math.hypot(dx,dz);if(d<rm||g.tira){g.va=Math.min(22,g.va+38*dt);g.x+=dx/d*g.va*dt;g.z+=dz/d*g.va*dt;if(d<.5){exp+=g.v*(1+.06*off('esp'));combo=Math.min(14,combo+1);comboT=.5;suona('goccia',.035);if(R()<.4)par.scoppio(g.x,.8,g.z,2,2,[.3,1.5,1.2],{v:.3,s:.09});return false}}return P.hp>0});
  premi=premi.filter(p=>{p.ph+=dt*3;if((p.x-P.x)**2+(p.z-P.z)**2>.9)return true;if(p.k==='cam'){P.hp=Math.min(P.mv,P.hp+35);anello(P.x,P.z,1.8,[.3,1.6,.7],.5)}else if(p.k==='cal'){for(const g of gocce)g.tira=1}else{anello(P.x,P.z,15,[.4,1.3,1.8],.9);scosse=.35;suona('botto');lampoL(P.x,P.z,[.6,1.2,1.8],70);for(const e of E)if(Math.hypot(e.x-P.x,e.z-P.z)<15)colpisci(e,e.n.boss?300:900,{zitto:1,no:1})}suona('acceso');return false});
  while(exp>=serve){exp-=serve;livello++;serve=Math.round(4+livello*2.6+livello*livello*.3);coda.push('livello')}
  if(coda.length&&!finita&&stato==='gioco')scegli(coda.shift());
  for(const m of macchie)m.t-=dt;while(macchie.length&&macchie[0].t<=0)macchie.shift()}
function rompi(b){b.t=70;par.scoppio(b.x,.5,b.z,14,4,[1.6,1.1,.2],{g:8,v:.5,s:.13});suona('morte');const q=R();premio(q<.55?'cam':q<.8?'cal':'bom',b.x,b.z);for(let i=0;i<3;i++)goccia(b.x+ri(-.7,.7),b.z+ri(-.7,.7),1)}
function guidaBoss(e,dt,d,ux,uz,v){e.cd-=dt;if(e.scatto>0){e.scatto-=dt;par.una(e.x,.3,e.z,ri(-1,1),1,ri(-1,1),.6,.9,[.1,.12,.1],{f:.2});return 11}if(e.carica>0){e.carica-=dt;if(e.carica<=0){e.scatto=.62;e.sx=(e.mx-e.x);e.sz=(e.mz-e.z);const l=Math.hypot(e.sx,e.sz)||1;e.sx/=l;e.sz/=l;scosse=.2}return 0}
  if(e.cd<=0){const q=R();if(e.k==='B1'||e.k==='B3'&&q<.34){e.cd=e.k==='B1'?3.6:3;e.carica=.85;e.mx=P.x;e.mz=P.z;anello(P.x,P.z,2,[2,.25,.15],.85,1);if(e.k==='B1')for(let i=0;i<3;i++)nemico('bat',e.x+ri(-1.5,1.5),e.z+ri(-1.5,1.5))}
    else if(e.k==='B2'||q<.62){e.cd=e.k==='B2'?2.3:3;e.az=1;const n=e.k==='B2'?14:18,a0=R()*6;for(let i=0;i<n;i++){const a=a0+i*6.283/n;sput.push({x:e.x+Math.sin(a)*1.4,z:e.z+Math.cos(a)*1.4,vx:Math.sin(a)*4.6,vz:Math.cos(a)*4.6,t:3.2,d:e.d*.6,y:1.2,alto:1})}suona('scossa')}
    else{e.cd=3.4;for(let i=0;i<5;i++){const x=P.x+(i?ri(-4,4):0),z=P.z+(i?ri(-4,4):0),r=2;anello(x,z,r,[2,.3,.15],1,1);avvisi.push({t:1,f:()=>{anello(x,z,r*1.2,[2,.9,.3],.4);par.scoppio(x,.3,z,14,6,[2,.8,.2],{g:8,v:.5,s:.2});suona('botto',.05);scosse=Math.max(scosse,.2);if((P.x-x)**2+(P.z-z)**2<r*r)ferisci(e.d)}})}}}
  return v}

// ---------- scelta dei potenziamenti ----------
function proposte(){const l=[],na=Object.keys(armi).length,nd=Object.keys(doti).length;const evo=Object.keys(armi).filter(k=>armi[k]===5&&doti[ARMI[k].con]).map(k=>({k,a:1,evo:1}));
  for(const k in ARMI){const L=armi[k]||0;if(L&&L<5)l.push({k,a:1,w:3});else if(!L&&na<MAXA)l.push({k,a:1,w:na<3?3.2:1.8})}
  for(const k in DOTI){const L=doti[k]||0,m=MAXD[k]||5;if(L&&L<m)l.push({k,w:2});else if(!L&&nd<MAXO)l.push({k,w:Object.keys(armi).some(a=>ARMI[a].con===k)?2.4:1.3})}
  const out=evo.slice(0,2);while(out.length<3&&l.length){let q=R()*l.reduce((a,o)=>a+o.w,0),i=0;while(i<l.length-1&&(q-=l[i].w)>0)i++;out.push(l.splice(i,1)[0])}
  if(!out.length)out.push({k:'cam',cura:1});return out}
let scelte=[],tasti=0;
const nome=k=>ARMI[k]?(armi[k]>5?ARMI[k].evo[0]:ARMI[k].n):DOTI[k][0],liv1=k=>armi[k]||doti[k]||0,ic=(k,c='')=>`<img src="${ICO[k]}" alt="${nome(k)}" class="${c}">`,nu=v=>String(v).replace('.',',');
const daOgg=k=>Object.keys(ARMI).find(a=>ARMI[a].con===k);
function caselle(luce){const f=(o,mx,t)=>`<div class="riga"><b>${t} ${Object.keys(o).length}/${mx}</b><div>${Array.from({length:mx},(_,i)=>{const k=Object.keys(o)[i];return k?`<button class="cas${o[k]>5?' oro':''}${luce===k?' on':''}" data-k="${k}">${ic(k)}<small>${o[k]>5?'★':o[k]}</small></button>`:'<span class="cas"></span>'}).join('')}</div></div>`;return f(armi,MAXA,'Armi')+f(doti,MAXO,'Oggetti')}
function dettaglio(k){const L=liv1(k),a=ARMI[k];if(!a){const w=daOgg(k);return`<b>${nome(k)}, livello ${L}</b><span>${DV[k](L)}. ${w?`Fa evolvere: ${ARMI[w].n}${armi[w]?armi[w]>5?' (fatto)':` (ora livello ${armi[w]} su 5)`:' (non ce l\'hai)'}.`:''}</span>`}
  const v=a.l[Math.min(L,5)-1];return`<b>${nome(k)}${L>5?'':', livello '+L}</b><span>${L>5?a.evo[1]:VAL[k].map((n,i)=>n+' '+nu(v[i])).join(', ')+`. Diventa ${a.evo[0]} al livello 5 con: ${DOTI[a.con][0]}${doti[a.con]?' (ce l\'hai)':' (ti manca)'}.`}</span>`}
function scegli(perche){stato='scelta';$('avv').style.opacity=0;scelte=proposte();molla();suona('livello');$('salt').textContent=perche==='livello'?'Livello '+livello:perche==='cassa'?'Cassa recuperata':'Macchina riparata: scegli un ricambio';
  $('carte').innerHTML=scelte.map((o,i)=>{const k=o.k,L=o.cura?0:liv1(k),a=o.a&&ARMI[k];let tit,tipo,riga,piede='';
    if(o.cura){tit='Medicazione';tipo='Cura';riga='Recuperi tutta la vita'}
    else if(o.evo){tit=a.evo[0];tipo='Evoluzione';riga=a.evo[1];piede=ic(k)+'<i>+</i>'+ic(a.con)}
    else if(a){tit=a.n;tipo=L?`Livello ${L} → ${L+1}`:'Nuova arma';const n=a.l[L],p=a.l[L-1];riga=L?VAL[k].map((t,j)=>p[j]!==n[j]?`${t} ${nu(p[j])} → <u>${nu(n[j])}</u>`:'').filter(Boolean).join('<br>'):a.d[0];piede=`<i>Evolve con</i>${ic(a.con,doti[a.con]?'ok':'no')}<i>${doti[a.con]?'ce l\'hai':'ti manca'}</i>`}
    else{tit=DOTI[k][0];tipo=L?`Livello ${L} → ${L+1}`:'Nuovo oggetto';riga=L?`${DV[k](L)} → <u>${DV[k](L+1).match(/[−+]?[\d,]+%?/)[0]}</u>`:DV[k](1);const mie=SERVE[k].split(' ').filter(w=>armi[w]),w=daOgg(k);piede=armi[w]&&armi[w]<6?`<i>Fa evolvere</i>${ic(w,'ok')}`:mie.length?`<i>Serve a</i>${mie.slice(0,4).map(w=>ic(w)).join('')}`:SERVE[k].includes(' ')?'<i>Non serve alle tue armi</i>':'<i>Serve a te</i>'}
    return`<button class="carta${o.evo?' evo':''}" data-i="${i}" style="--c:${o.evo?'#ffc64a':o.a?'#ff8a3d':'#35f0d0'}">${ic(k,'gr')}<span class="tx"><b>${tit}</b><em>${tipo}</em><span>${riga}</span></span><span class="pi">${piede}</span></button>`}).join('');$('mie').innerHTML=caselle();$('det').innerHTML='';$('sali').hidden=false;tasti=performance.now()}
$('mie').onclick=e=>{const b=e.target.closest('button');if(b){$('det').innerHTML=dettaglio(b.dataset.k)}};
function prendi(i,subito){if(stato!=='scelta'||!scelte[i]||!subito&&performance.now()-tasti<280)return;const o=scelte[i];if(o.cura)P.hp=P.mv;else if(o.a)armi[o.k]=(armi[o.k]||0)+1;else{doti[o.k]=(doti[o.k]||0)+1;if(o.k==='cam')P.hp=Math.min(P.mv+25,P.hp+25)}
  ricalcola();$('sali').hidden=true;stato='gioco';P.inv=Math.max(P.inv,.6);anello(P.x,P.z,4,[.4,1.4,1.2],.5);vicini(P.x,P.z,3.4,(e,dx,dz)=>{const l=Math.hypot(dx,dz)||1;if(!e.n.boss){e.kx+=dx/l*9;e.kz+=dz/l*9}})}
$('carte').onclick=e=>{const b=e.target.closest('button');if(b)prendi(+b.dataset.i)};

// ---------- schermate ----------
let avvT;function avviso(t,s=''){const a=$('avv');a.textContent=t;if(s){const m=document.createElement('small');m.textContent=s;a.append(m)}a.style.opacity=1;clearTimeout(avvT);avvT=setTimeout(()=>a.style.opacity=0,3300)}
const chiudi=()=>['menu','sali','pausa','offi','fine','cata'].forEach(i=>$(i).hidden=true);
function inizia(){audio();chiudi();nuova();stato='gioco';$('hud').hidden=false;avviso('Muoviti con un dito','Gli attacchi partono da soli. Passa sulle gocce per salire di livello.');setTimeout(()=>stato==='gioco'&&tempo<14&&avviso('Segui la freccia arancione','Porta a una macchina guasta: resta nel cerchio e la ripari.'),7000)}
function menu(){chiudi();nuova();stato='menu';$('menu').hidden=false;$('hud').hidden=true}
function pausa(){if(stato!=='gioco')return;molla();stato='pausa';$('avv').style.opacity=0;$('pausa').hidden=false;$('suo').textContent=S.suono?'Suono: sì':'Suono: no';const primoK=Object.keys(armi)[0];$('dot').innerHTML=caselle(primoK);$('ded').innerHTML=dettaglio(primoK);
  const g=$('map').getContext('2d'),k=920/W;g.fillStyle='#0b1a1c';g.fillRect(0,0,920,644);g.fillStyle='#4a666c';for(const s of M.solidi)g.fillRect((s.x0+W/2)*k,(s.z0+H/2)*k,Math.max(3,(s.x1-s.x0)*k),Math.max(3,(s.z1-s.z0)*k));g.fillStyle='#bfe0da';g.font='600 21px "Barlow Condensed",sans-serif';g.textAlign='center';for(const s of M.stanze)g.fillText(s.nome,(s.cx+W/2)*k,(s.cz+H/2)*k+8);for(const m of macchine){g.fillStyle=m.stato===1?'#35f05a':m.stato===2?'#6d7f84':'#ffb13d';g.beginPath();g.arc((m.x+W/2)*k,(m.z+H/2)*k,12,0,7);g.fill()}g.fillStyle='#ff6a13';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc((P.x+W/2)*k,(P.z+H/2)*k,13,0,7);g.fill();g.stroke()}
$('dot').onclick=e=>{const b=e.target.closest('button');if(b){$('dot').innerHTML=caselle(b.dataset.k);$('ded').innerHTML=dettaglio(b.dataset.k)}};
function catalogo(){chiudi();$('cata').hidden=false;$('cal').innerHTML=Object.entries(ARMI).map(([k,a])=>`<div>${ic(k)}<i>+</i>${ic(a.con)}<span><b>${a.n} + ${DOTI[a.con][0]}</b>${a.d[0]} Con l'oggetto giusto diventa <u>${a.evo[0]}</u>.</span></div>`).join('')}
function riprendi(){if(stato==='pausa'){chiudi();stato='gioco';audio()}}
const oro=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function fine(vinto){if(stato==='menu')return;chiudi();stato='fine';molla();const g=Math.floor(uccisi/12+tempo/10)+(vinto?60:0);S.soldi+=g;const rec=tempo>S.record;S.record=Math.max(S.record,tempo);salva();$('hud').hidden=true;$('fit').textContent=vinto?'Laboratorio sanificato':'Turno finito';
  $('fip').textContent=(vinto?'Hai fermato il primo contagiato. Dal corridoio in fondo, verso la Radiologia, arrivano altri rumori. ':'')+`Hai resistito ${oro(tempo)}, livello ${livello}, ${uccisi} contagi eliminati.`+(rec&&!vinto?' È il tuo record.':'');$('fir').textContent=`+${g+presi} pezzi di ricambio (ne hai ${S.soldi})`;$('cont').hidden=!vinto;$('fine').hidden=false}
function officina(){chiudi();$('offi').hidden=false;$('soldi').textContent=S.soldi+' pezzi di ricambio';$('off').innerHTML=Object.entries(OFF).map(([k,[n,d,i,mx=5]])=>{const L=off(k),c=Math.round(30*Math.pow(L+1,1.5)*(k==='ripr'?3:1));return`<button data-k="${k}" data-c="${c}" ${L>=mx||S.soldi<c?'disabled':''}><img src="${ICO[i]}" alt=""><span><b>${n} ${L}/${mx}</b>${d}</span><span class="pz">${L>=mx?'Al massimo':c}</span></button>`}).join('')}
$('off').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const c=+b.dataset.c;if(S.soldi<c)return;S.soldi-=c;S.off[b.dataset.k]=off(b.dataset.k)+1;salva();audio();suona('acceso');officina()};
$('gioca').onclick=$('anc').onclick=inizia;$('tor').onclick=$('chiu').onclick=menu;$('abb').onclick=()=>fine(false);$('apri').onclick=officina;$('arm').onclick=catalogo;$('chc').onclick=menu;$('lv').onclick=pausa;$('rip').onclick=riprendi;$('pa').onclick=pausa;
$('cont').onclick=()=>{chiudi();finita=false;infinito=true;ultB=tempo;stato='gioco';$('hud').hidden=false};
$('suo').onclick=()=>{S.suono=S.suono?0:1;salva();if(mast)mast.gain.value=S.suono?.5:0;$('suo').textContent=S.suono?'Suono: sì':'Suono: no'};
$('qual').onclick=()=>{if(auto){auto=false;liv=3}else if(liv>1)liv--;else auto=true;S.q=auto?0:liv;salva();misura()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pausa();ac?.suspend?.()}else ac?.resume?.()});

// ---------- comandi: levetta sotto il dito, oppure tastiera ----------
let dito=null,jx=0,jy=0;const tast={};const molla=()=>{dito=null;$('joy').hidden=true;dirI.x=dirI.z=0};
addEventListener('pointerdown',e=>{if(stato!=='gioco'||e.target.closest('button')||dito!==null)return;dito=e.pointerId;jx=e.clientX;jy=e.clientY;const j=$('joy');j.hidden=false;j.style.transform=`translate(${jx}px,${jy}px)`;j.firstChild.style.transform=''});
addEventListener('pointermove',e=>{if(e.pointerId!==dito)return;let dx=e.clientX-jx,dy=e.clientY-jy;const l=Math.hypot(dx,dy),m=52;if(l>m){if(l>m*1.6){jx+=dx*(1-m*1.6/l);jy+=dy*(1-m*1.6/l);$('joy').style.transform=`translate(${jx}px,${jy}px)`}dx*=m/l;dy*=m/l}$('joy').firstChild.style.transform=`translate(${dx}px,${dy}px)`;const q=Math.hypot(dx,dy)/m;if(q<.16){dirI.x=dirI.z=0}else{const f=Math.min(1,q*1.35)/q;dirI.x=dx/m*f;dirI.z=dy/m*f}});
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerId===dito)molla()});
const TA={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
const leggiT=()=>{let x=0,z=0;for(const k in tast)if(tast[k]){x+=TA[k][0];z+=TA[k][1]}const l=Math.hypot(x,z)||1;dirI.x=x/l;dirI.z=z/l};
addEventListener('keydown',e=>{if(TA[e.code]&&stato==='gioco'){tast[e.code]=1;leggiT();e.preventDefault()}else if(e.code==='Escape'||e.code==='KeyP')stato==='pausa'?riprendi():pausa();else if(/^Digit[123]$/.test(e.code))prendi(+e.code[5]-1)});
addEventListener('keyup',e=>{if(TA[e.code]){delete tast[e.code];leggiT()}});addEventListener('blur',()=>{for(const k in tast)delete tast[k];molla()});addEventListener('contextmenu',e=>e.preventDefault());

// ---------- interfaccia ----------
const v3=new T.Vector3(),el={xp:document.querySelector('#xp i'),vi:document.querySelector('#vita i'),bo:document.querySelector('#boss i'),bn:document.querySelector('#boss span')};let ult='';
function schermo(x,y,z){v3.set(x,y,z).project(cam);return[(v3.x+1)/2*innerWidth,(1-v3.y)/2*innerHeight]}
function hud(){el.xp.style.transform=`scaleX(${cl(exp/serve,0,1)})`;const t=oro(tempo)+livello;if(t!==ult){ult=t;$('ora').textContent=oro(tempo);$('lv').textContent='Liv. '+livello}
  const[x,y]=schermo(P.x,2.75,P.z);$('vita').style.transform=`translate(${x}px,${y}px)`;$('vita').hidden=P.hp>=P.mv;el.vi.style.transform=`scaleX(${cl(P.hp/P.mv,0,1)})`;
  $('boss').hidden=!boss;if(boss){el.bo.style.transform=`scaleX(${cl(boss.hp/boss.mh,0,1)})`;if(el.bn.textContent!==boss.n.boss)el.bn.textContent=boss.n.boss}
  let b=null,bd=1e9;for(const m of macchine)if(m.stato===0){const d=Math.hypot(m.x-P.x,m.z-P.z);if(d<bd){bd=d;b=m}}const f=$('fre');let fuori=false;if(b&&bd>4){const[a,c]=schermo(b.x,1,b.z),w=innerWidth,h=innerHeight,dx=b.x-P.x,dz=b.z-P.z;fuori=a<20||a>w-20||c<60||c>h-20;if(fuori){const q=Math.atan2(dz,dx),cx=w/2,cy=h/2,k=Math.min((cx-34)/Math.abs(Math.cos(q)||.001),(cy-(dz<0?104:34))/Math.abs(Math.sin(q)||.001));f.style.transform=`translate(${cx+Math.cos(q)*k}px,${cy+Math.sin(q)*k}px) rotate(${q+PI/2}rad)`}}f.hidden=!fuori}

// ---------- disegno ----------
const cc=new T.Color(),cg=[0x2ff0c8,0x4aa8ff,0xffb52e,0xff5ad8].map(c=>new T.Color(c));let cx=0,cz=0,tr=0;
function disegna(dt,t){M.U.uT.value=t%600;tr+=(0-tr)*Math.min(1,dt*6);scosse=Math.max(0,scosse-dt*1.4);male=Math.max(0,male-dt*2.2);botto.intensity*=Math.exp(-9*dt);if(botto.intensity<.3)botto.intensity=0;
  const me=stato==='menu'||!$('offi').hidden||!$('cata').hidden;let dd=dist,ty=.6;const k=Math.min(1,dt*7);cx+=(P.x+P.vx*.28-cx)*k;cz+=(P.z+P.vz*.28-cz)*k;
  O.uPosa.value=me?1:0;sc.fog.density=me?.055:0;
  if(me){P.x=8.7;P.z=-2.9;P.rot=.12;const po=innerWidth/innerHeight,a=.10+Math.sin(t*.17)*.13,v=po<1;const d=v?4.9:3.55;cam.position.set(P.x+Math.sin(a)*d-(v?0:.0),v?1.75:1.62,P.z+Math.cos(a)*d);const lx=v?0:Math.min(1.05,.52*po);cam.lookAt(P.x-lx*Math.cos(a),v?.86:1.34,P.z+lx*Math.sin(a))}
  else{const s=scosse*.55;cam.position.set(cx+ri(-s,s),dd*.86+ri(-s,s),cz+dd*.51);cam.lookAt(cx,ty,cz)}
  if(window.UT.foto)window.UT.foto(cam,P);
  sole.position.set(P.x+(me?3.5:-7),me?7:22,P.z+(me?9:-9));sole.color.setHex(me?0xffe6cc:0xd4e6ff);sole.intensity=me?2.5:.95;sole.target.position.set(P.x,0,P.z);torcia.color.setHex(me?0x35e6ff:0xffdcae);torcia.intensity=me?8:9;me?torcia.position.set(P.x+1.5,2.5,P.z-1.5):torcia.position.set(P.x+Math.sin(P.rot)*1.6,2.9,P.z+Math.cos(P.rot)*1.6);
  for(const f in F)F[f].via();for(const f in CP)CP[f].via();
  const cade=P.hp<=0?Math.min(1.45,(P.cad=(P.cad||0)+dt*3)):(P.cad=0);
  if(!(P.inv>0&&P.inv<3&&stato==='gioco'&&P.lampeggia))F.eroe.metti(P.x,0,P.z,P.rot,1.18,P.ph+(P.amp<.05?t*.6:0),P.amp,0,cl(male-.4,0,.5),0,P.colpo*.55,-cade+P.amp*.07,.35);
  CP.omb.metti(P.x,.015,P.z,0,0,0,1.25);
  soff.visible=me;if(me){lamp.material.color.setScalar(2.2);luA.visible=Math.sin(t*23)+Math.sin(t*7.3)>-.6;}
  if(me){ // i contagiati si avvicinano piano, sullo sfondo
    for(let i=0;i<9;i++){const q=(t*.10+i*.37)%1,x=P.x+[-4.2,2.6,-1.6,4.6,-3.0,.9,6.2,-6.4,3.4][i],z=P.z-12+q*(i%3===1?9.4:8)-(i%2)*.8;const f=i%4===3?'tut':i%4===2?'paz':'tec';F[f].metti(x,0,z,Math.atan2(P.x-x,P.z-z),1.15,t*2.6+i*2,.5,1,0,Math.max(0,q<.12?1-q/.12:q>.86?(q-.86)/.14:0),0,.1,i*.13)}
    for(let i=0;i<4;i++)F.vir.metti(P.x+[-2.3,2.1,-3.6,3.9][i],1.5+Math.sin(t*.9+i*2)*.25+(i%2)*.5,P.z-[2.6,3.4,5,5.6][i],t*.4+i,.62,t*3+i,1,0,0,0,0,0,i*.2);if(Math.sin(t*1.7)>.93&&R()<dt*40)par.scoppio(P.x-2.4,1.5,P.z-2.5,5,2.4,[2.4,1.5,.5],{g:9,v:.5,s:.05})}
  const vx=vistaX+3.5,vz=vistaZ+4;
  for(const e of me?[]:E){const dx=e.x-cx,dz=e.z-cz;if(Math.abs(dx)>vx||dz>vz||dz<-vz*1.25)continue;const y=e.n.y?e.n.y+Math.sin(e.ph*.8)*.12:0,um=e.n.f==='tec'||e.n.f==='tut'||e.n.f==='paz'||e.n.f==='mut';
    F[e.n.f].metti(e.x,y,e.z,e.n.f==='vir'?e.ph*.35:e.rot,e.s*(e.nasce>0?1-e.nasce*.6:1),e.ph,um?.55:1,um?(e.k==='paz'?.35+e.az*.6:e.n.f==='mut'?(e.carica>0?1:.45):1):0,Math.max(e.lampo*(e.n.boss?.18:.7),e.carica>0?.25+.25*Math.sin(t*30):0),0,0,.10+(e.scatto>0?.3:0),e.seme);CP.omb.metti(e.x,.014,e.z,0,0,0,e.r*3.1)}
  for(const e of D){const y=e.n.y?e.n.y*(1-e.t*.6):0;F[e.n.f].metti(e.x+e.kx*.05,y,e.z+e.kz*.05,e.rot,e.s,e.ph,.2,.4,Math.max(0,.5-e.t*2),.05+e.t*.95,0,-e.t*1.1,e.seme)}
  for(const p of proi){const a=Math.atan2(p.vx,p.vz);p.k==='cac'?CP.cac.metti(p.x,p.y,p.z,0,a,t*20,1.35):CP.pro.metti(p.x,p.y,p.z,t*14,a,0,.9)}
  for(let i=0;i<(P.nChi||0);i++){const q=P.giro+i*6.283/P.nChi;CP.chi.metti(P.x+Math.cos(q)*P.rChi,1,P.z+Math.sin(q)*P.rChi,0,-q+t*9,0,1.3)}
  for(const b of bombe)if(b.vola)CP.pro.metti(b.x,b.y,b.z,t*9,0,t*6,1.15);
  droni.forEach((d,i)=>CP.dro.metti(d.x,1.95+Math.sin(t*3+i)*.1,d.z,.1,d.rot,0,1.25));
  for(const s of sput)CP.spu.metti(s.x,s.y+Math.sin(t*9+s.x)*.06,s.z,0,0,0,1);
  for(const g of gocce){if(Math.abs(g.x-cx)>vx||Math.abs(g.z-cz)>vz*1.2)continue;CP.goc.metti(g.x,.32+Math.sin(t*3+g.ph)*.07,g.z,0,0,0,(g.v>5?1.7:g.v>2?1.35:1)*Math.min(1,g.t*5),cg[g.v>5?3:g.v>2?2:g.v>1?1:0])}
  for(const p of premi){CP[p.k].metti(p.x,.75+Math.sin(p.ph)*.1,p.z,0,t*1.6,0,1.35);CP.omb.metti(p.x,.015,p.z,0,0,0,1)}
  for(const b of bidoni)if(b.t<=0&&!me)CP.bid.metti(b.x,0,b.z,0,b.x,0,1.05);
  for(const m of macchie)CP.mac.metti(m.x,.02,m.z,0,m.r,0,m.s*Math.min(1,m.t/3,(22-m.t)*6+.3),cc.setHex(m.c));for(const p of pozze)CP.mac.metti(p.x,.022,p.z,0,p.x,0,p.r*2.6*Math.min(1,p.t*2),cc.setHex(0x39d65a));
  for(const f in F)F[f].fine();for(const f in CP)CP[f].fine();
  segno.visible=!me&&P.hp>0;segno.position.set(P.x,.06,P.z);aura.visible=P.rAura>0&&!me;if(aura.visible){aura.position.set(P.x,.1,P.z);aura.scale.set(P.rAura,1,P.rAura);aura.material.uniforms.c.value.setRGB(...(armi.neb>5?[.55,1.1,1.5]:[.13,.85,.68]))}
  nebbia.visible=liv>1&&!me;mV.forEach((p,i)=>{const q=vort[i];p.visible=!!q&&!me;if(q){p.position.set(q.x,.13,q.z);const k=Math.min(1,q.n*5,q.t*4)*q.r;p.scale.set(k,1,k)}});
  for(const a of anelli){if(a.t<=0)continue;a.t-=dt;const q=1-Math.max(0,a.t)/a.d,u=a.m.material.uniforms;u.p.value=a.avv?q:1-(1-q)**2.4;u.a.value=a.avv?1.3:(1-q)*1.8;if(a.t<=0)a.m.visible=false}
  for(const m of macchine){const u=m.giro.material.uniforms,on=m.stato===1;m.giro.visible=m.stato!==2&&!me;u.p.value=on?m.t/(DUR*st.dur):m.p;u.c.value.setRGB(...(on?[.15,1,.5]:[1.2,.62,.12]));m.sp.material.color.setRGB(...(on?[.3,3,.8]:m.stato===2?[.25,.25,.25]:Math.sin(t*6)>0?[4,.4,.2]:[.4,.05,.03]));
    if(m.rag)m.rag.forEach((r,i)=>{r.visible=on;r.rotation.y=m.ang+i*PI});if(m.dis)m.dis.visible=on;if(on&&m.tipo==='centri')m.g.position.x=m.x+Math.sin(t*70)*.012;if(!on&&m.stato===0&&R()<dt*1.2&&Math.abs(m.x-cx)<vx)par.scoppio(m.x+ri(-.6,.6),1.3,m.z+.5,5,2.6,[2.4,1.6,.6],{g:9,v:.4,s:.06})}
  par.passo(dt);ful.passo(dt);num.passo(dt);resa.disegna(sc,cam,male*.38+(P.hp>0&&P.hp<P.mv*.28&&stato==='gioco'?.16+.12*Math.sin(t*6):0));if(stato!=='menu')hud()}

// ---------- ciclo ----------
nuova();cx=P.x;cz=P.z;await passoCarica(.95);
// prepara tutti gli effetti prima di giocare, cosi' non ci sono scatti
{for(const f in F){F[f].via();F[f].metti(0,-9,0,0,1,0,0,0,0,0,0,0,0);F[f].fine()}for(const f in CP){CP[f].via();CP[f].metti(0,-9,0,0,0,0,1,f==='goc'||f==='mac'?cc:undefined);CP[f].fine()}anelli[0].m.visible=true;macchine.forEach(m=>{m.rag?.forEach(r=>r.visible=true);if(m.dis)m.dis.visible=true});cam.position.set(0,16,12);cam.lookAt(0,0,0);resa.disegna(sc,cam,0);anelli[0].m.visible=false}
menu();await passoCarica(1);setTimeout(()=>$('car').remove(),150);
let prec=performance.now(),acc=0,med=16,ctr=0;const PA=1/60;
function giro(ora){requestAnimationFrame(giro);const dt=Math.min(.1,(ora-prec)/1000);prec=ora;if(window.UT.fermo)return;
  if(stato==='gioco'||stato==='cade'){acc+=dt;let n=0;while(acc>=PA&&n<4){acc-=PA;n++;if(stato==='gioco'||stato==='cade')passo(PA)}if(n===4)acc=0;musica()}
  if(stato==='pausa')return;disegna(dt,ora/1000);
  if(dt<.1)med+=(dt*1000-med)*.03;ctr++;if(auto&&ctr>150&&med>25&&liv>1){liv--;ctr=0;med=16;misura()}}
window.UT={passo,disegna,prendi,inizia,nemico,fermo:false,get s(){return{stato,tempo,P,E,armi,doti,livello,uccisi,boss,gocce,premi,macchine,scelte,liv,med,sput,vort}},scegli,pausa,nuova,M,dir:dirI,set tempo(v){tempo=v},armi:(a,d)=>{armi=a;doti=d;ricalcola()},ren};
requestAnimationFrame(giro);
})();
