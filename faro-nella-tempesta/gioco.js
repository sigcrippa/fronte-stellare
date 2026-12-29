// FARO NELLA TEMPESTA — tutto è generato dal codice: mare, cielo, fari, navi, suoni.
// Unità: metri. Il faro è nell'origine, il mare aperto verso -Z. Angolo 0 = -Z, positivo = destra (+X).
'use strict';
const $=i=>document.getElementById(i);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=(a,b)=>a+Math.random()*(b-a),D2R=Math.PI/180,TAU=Math.PI*2;
const angD=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)};
const fbm=(x,y,o=4)=>{let a=.5,s=0,n=0;for(let i=0;i<o;i++){s+=a*vn(x,y);n+=a;a*=.5;x=x*2.03+17;y=y*2.03+9}return s/n};

// ---------------------------------------------------------------- DATI
const FARI=[
{id:'genova',n:'Lanterna di Genova',p:'Genova, Liguria',s:'Genova',g:16,T:44,R:46,land:1,town:1,
 d:'Il simbolo della città, nella forma attuale dal 1543. È alta 77 metri: il faro più alto del Mediterraneo.'},
{id:'sanvito',n:'San Vito Lo Capo',p:'Trapani, Sicilia',s:'San Vito',g:5,T:43,R:42,land:1,town:.4,
 d:'Una torre bianca di circa 40 metri, costruita nel 1859 su una punta bassa che sfiora l’acqua.'},
{id:'carena',n:'Punta Carena',p:'Anacapri, Campania',s:'Punta Carena',g:30,T:24,R:44,land:1,town:.25,grass:1,
 d:'Torre ottagonale di 28 metri, accesa dal 1867 sulla scogliera di Capri. La luce sta a 73 metri sul mare.'},
{id:'leuca',n:'Santa Maria di Leuca',p:'Lecce, Puglia',s:'Leuca',g:26,T:32,R:46,land:1,town:.5,grass:1,
 d:'Dal 1866 veglia sull’estremo sud della Puglia. La sua lanterna è a 102 metri sul livello del mare.'},
{id:'trieste',n:'Faro della Vittoria',p:'Trieste, Friuli-Venezia Giulia',s:'Trieste',g:20,T:38,R:46,land:1,town:1,grass:1,
 d:'Inaugurato nel 1927, alto circa 68 metri. In cima c’è la Vittoria alata di Giovanni Mayer.'},
{id:'strombo',n:'Strombolicchio',p:'Isole Eolie, Sicilia',s:'Strombolicchio',g:46,T:9,R:27,steep:1,
 d:'Una piccola torre di 8 metri, del 1925, in cima a uno scoglio vulcanico in mezzo al Tirreno.'},
{id:'hatteras',n:'Cape Hatteras',p:'Carolina del Nord, Stati Uniti',s:'Cape Hatteras',g:4,T:53,R:44,land:1,sand:1,town:.15,
 d:'Completato nel 1870, 64 metri a spirale. Nel 1999 fu spostato intero, di quasi 900 metri, per salvarlo dal mare.'},
{id:'jument',n:'La Jument',p:'Ouessant, Bretagna, Francia',s:'La Jument',g:3,T:45,R:19,
 d:'Acceso nel 1911 su uno scoglio in pieno Atlantico. Le foto di Jean Guichard del 1989 lo resero celebre.'}];
const NOTTI=[
{n:'Mare calmo',sea:.5,fog:.00095,rain:0,storm:0,cloud:.38},
{n:'Foschia',sea:.62,fog:.0018,rain:0,storm:0,cloud:.6},
{n:'Pioggia',sea:.95,fog:.0013,rain:.55,storm:0,cloud:.8},
{n:'Burrasca',sea:1.35,fog:.0014,rain:.8,storm:.6,cloud:.93},
{n:'Tempesta perfetta',sea:1.8,fog:.0016,rain:1,storm:1,cloud:1}];
const UP=[
['lente','Lente di Fresnel','Il fascio arriva più lontano'],['lampada','Lampada','Le navi ritrovano la rotta più in fretta'],
['motore','Motore di rotazione','Il fascio gira più veloce'],['batteria','Accumulatore','Concentra dura di più'],
['sirena','Sirena da nebbia','Si ricarica prima'],['radio','Radio di bordo','Le navi perdono la rotta più lentamente'],['razzi','Razzi illuminanti','Un razzo in più ogni notte']];
const upMax=k=>k==='razzi'?3:5,upCost=l=>Math.round(160*Math.pow(1.75,l)/10)*10;
const KEY='faroTempesta1';
let S={co:0,up:{},st:{},rec:{},far:0,tut:0,snd:1,q:'auto',view:1};
try{const r=JSON.parse(localStorage.getItem(KEY));if(r)S=Object.assign(S,r)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const U=k=>S.up[k]||0,stars=(f,n)=>S.st[f+n]||0,totStars=()=>Object.values(S.st).reduce((a,b)=>a+b,0);
const GRADI=[[0,'Apprendista'],[12,'Guardiano'],[35,'Capo guardiano'],[70,'Maestro dei fari'],[110,'Leggenda del mare']];
const grado=()=>GRADI.filter(g=>totStars()>=g[0]).pop()[1];

// ---------------------------------------------------------------- AUDIO
let AC,bus,amb={};
function audio(){
  if(!S.snd)return;
  try{
    if(!AC){
      AC=new(window.AudioContext||window.webkitAudioContext)();bus=AC.createGain();bus.connect(AC.destination);
      const nb=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=b*.97+(Math.random()*2-1)*.2;d[i]=b*1.4}
      const wb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),w=wb.getChannelData(0);for(let i=0;i<w.length;i++)w[i]=Math.random()*2-1;
      amb.nb=nb;amb.wb=wb;
      const mk=(buf,type,f,q)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(bus);s.start();return{g,fl}};
      amb.sea=mk(nb,'lowpass',520,.4);amb.wind=mk(wb,'bandpass',420,3);amb.rain=mk(wb,'highpass',2600,.3);
    }
    if(AC.state==='suspended')AC.resume();
  }catch(e){AC=null}
}
function ambient(t){if(!AC||!amb.sea)return;const n=AC.currentTime,m=S.snd&&!document.hidden?1:0;
  amb.sea.g.gain.setTargetAtTime(m*(.16+.12*env.sea)*(.75+.25*Math.sin(t*.55)),n,.3);
  amb.wind.g.gain.setTargetAtTime(m*.035*env.sea*env.sea*(.7+.3*Math.sin(t*.37+1)),n,.4);amb.wind.fl.frequency.setTargetAtTime(380+190*Math.sin(t*.23)+90*Math.sin(t*.71),n,.4);
  amb.rain.g.gain.setTargetAtTime(m*.035*env.rain,n,.5)}
const tone=(f,dur,v,type='sine',lp=0,at=0)=>{if(!AC||!S.snd)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.12,dur*.1));g.gain.setTargetAtTime(0,t+dur*.6,dur*.16);let n=o;if(lp){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;o.connect(l);n=l}n.connect(g);g.connect(bus);o.start(t);o.stop(t+dur*1.6)};
const nois=(dur,v,f,at=0)=>{if(!AC||!S.snd)return;const t=AC.currentTime+at,s=AC.createBufferSource(),l=AC.createBiquadFilter(),g=AC.createGain();s.buffer=amb.nb;s.loop=true;l.type='lowpass';l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(60,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(l);l.connect(g);g.connect(bus);s.start(t,Math.random()*2);s.stop(t+dur)};
const SFX={bell:()=>[660,1322,1985,2790].forEach((f,i)=>tone(f,1.5/(1+i*.5),.09/(i+1))),horn:()=>{tone(87,2.6,.3,'sawtooth',260);tone(110.5,2.6,.22,'sawtooth',300)},ship:()=>{tone(148,1.300,.05,'sawtooth',420);tone(186,1.300,.04,'sawtooth',420)},
crash:()=>{nois(2.4,1.1,900);tone(55,1.2,.3,'square',150)},thunder:d=>{nois(3.8,.9,420,d);nois(1.1,.7,1500,d)},click:()=>tone(240,.08,.12,'square',900),rocket:()=>nois(1.3,.5,2600),bad:()=>tone(98,.7,.16,'sawtooth',400)};

let THR,ren,scene,cam,W=2,H=2,PR=1,scale=1;
const env={sea:.5,fog:.001,rain:0,storm:0,cloud:.4,flash:0,t:0};
const lamp={yaw:0,want:0,pitch:-.13,h:52,on:1,half:.075,I:1,range:430,dir:null,pos:null};

loadThree(()=>setTimeout(boot,30));
function boot(){
const T=THREE,V3=T.Vector3;THR=T;
lamp.dir=new V3(0,0,-1);lamp.pos=new V3(0,52,0);
try{ren=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'})}catch(e){$('loadT').textContent='Questo dispositivo non riesce ad aprire la grafica 3D.';return}
const GL2=ren.capabilities.isWebGL2,HDR=GL2&&(ren.extensions.has('EXT_color_buffer_float')||ren.extensions.has('EXT_color_buffer_half_float'));
scene=new T.Scene();cam=new T.PerspectiveCamera(50,2,1,7000);
const HOR=new T.Color(.020,.031,.043);scene.fog=new T.FogExp2(0,.001);scene.fog.color.copy(HOR);

// ---- texture di rumore ripetibile: R,G = nuvole/schiuma, B,A = pendenza delle increspature
const NT=(()=>{const N=256,a=new Uint8Array(N*N*4);
  const tn=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(a,b)=>h2(((a%p)+p)%p+s,((b%p)+p)%p+s*3);return lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)};
  const F=(x,y,p,o,s)=>{let r=0,A=.5,n=0;for(let k=0;k<o;k++){r+=A*tn(x*p,y*p,p,s+k);n+=A;A*=.55;p*=2}return r/n};
  const hh=new Float32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,i=y*N+x;a[i*4]=F(u,v,4,6,1)*255;a[i*4+1]=F(u,v,12,4,31)*255;const r=F(u,v,8,5,57);hh[i]=1-Math.abs(r*2-1)}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;a[i*4+2]=clamp(128+(hh[y*N+(x+1)%N]-hh[y*N+(x+N-1)%N])*900,0,255);a[i*4+3]=clamp(128+(hh[((y+1)%N)*N+x]-hh[((y+N-1)%N)*N+x])*900,0,255)}
  const t=new T.DataTexture(a,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
const MASK={N:256,S:1200,cx:0,cz:-220};MASK.d=new Uint8Array(MASK.N*MASK.N*4);MASK.t=new T.DataTexture(MASK.d,MASK.N,MASK.N,T.RGBAFormat);MASK.t.magFilter=MASK.t.minFilter=T.LinearFilter;

// ---- uniform condivisi
const u={uT:{value:0},uSea:{value:.5},uFog:{value:.001},uHor:{value:HOR},uN:{value:NT},uMask:{value:MASK.t},uMoon:{value:new V3(-.36,.165,-.92).normalize()},uCloud:{value:.4},uFlash:{value:0},uFDir:{value:new V3(0,.2,-1)},
uLamp:{value:lamp.pos},uBD:{value:lamp.dir},uHalf:{value:.075},uBI:{value:1},uRange:{value:430},uSh:{value:Array.from({length:10},()=>new T.Vector4(0,9e3,0,1))},uSL:{value:new Float32Array(10)},uFl:{value:new T.Vector4(0,100,0,0)},uRain:{value:0},uPx:{value:1}};
const BEAM=`uniform vec3 uLamp,uBD;uniform float uHalf,uBI,uRange;
float beamAt(vec3 p){vec3 v=p-uLamp;float d=length(v);vec2 a=normalize(v.xz),b=normalize(uBD.xz);float ah=a.x*b.y-a.y*b.x;if(dot(a,b)<0.)return 0.;
float q=length(vec2(ah,(v.y/d-uBD.y)*.42))/uHalf;return uBI*(smoothstep(1.15,.3,q)+.05*exp(-q*.6))*smoothstep(uRange*1.7,uRange*.8,d)/(1.+d*d*.000006);}`;
const SKY=`uniform vec3 uHor,uMoon,uFDir;uniform float uCloud,uFlash;
vec3 skyBase(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor*1.15,vec3(.0035,.0075,.016),pow(clamp(y*1.7,0.,1.),.55));float m=max(dot(d,uMoon),0.);
c+=vec3(.62,.7,.8)*(pow(m,12.)*.030+pow(m,90.)*.06)*(1.-uCloud*.72);float f=max(dot(d,normalize(uFDir)),0.);c+=vec3(.55,.62,.85)*uFlash*(.10+.9*pow(f,5.))*(.4+.6*exp(-y*2.));return c;}`;

// ---------------------------------------------------------------- CIELO
const sky=new T.Mesh(new T.SphereGeometry(6000,40,24),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 d;uniform sampler2D uN;uniform float uT;${SKY}
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 n=normalize(d);vec3 c=skyBase(n);float y=max(n.y,0.);
vec3 g=n*150.;vec3 id=floor(g);float h=hs(id);vec3 o=fract(g)-.5;float st=step(.988,h)*smoothstep(.28,.0,length(o))*smoothstep(.02,.25,y);
vec2 p=n.xz/(n.y+.16);float a=texture2D(uN,p*.055+uT*.0011).r,b=texture2D(uN,p*.17-uT*.0019+a*.05).r,e=texture2D(uN,p*.5+uT*.003).g;
float den=a*.58+b*.3+e*.12;float cv=mix(.66,.30,uCloud);float cl=smoothstep(cv,cv+.24,den)*smoothstep(-.02,.1,n.y);
float m=max(dot(n,uMoon),0.);
float disc=smoothstep(.99962,.99972,m);vec3 mo=vec3(1.5,1.42,1.25)*disc*(.62+.5*texture2D(uN,n.xy*9.).r);
c+=(st*vec3(.5,.56,.66)*(.3+fract(h*77.))+mo*2.2*smoothstep(1.,.7,uCloud))*(1.-cl*.985);
float thick=smoothstep(cv+.02,cv+.42,den);
vec3 cc=mix(vec3(.030,.040,.054),vec3(.006,.009,.014),thick)+vec3(.5,.56,.62)*(pow(m,7.)*.10+pow(m,60.)*.55)*(1.-thick*.86);
float f=max(dot(n,normalize(uFDir)),0.);cc+=vec3(.6,.68,1.)*uFlash*(.05+1.5*pow(f,7.))*(1.-thick*.6);
cc=mix(cc,uHor*1.1+uFlash*.05,exp(-y*7.));c=mix(c,cc,cl*.96);gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=-1;scene.add(sky);

// ---------------------------------------------------------------- MARE
const WV=[[.35,1,170,1.25],[-.5,1,103,.85],[.95,1,63,.5],[-.12,1,39,.3],[.62,1,24,.17],[-.9,1,15,.1]].map(w=>{const l=Math.hypot(w[0],w[1]),k=TAU/w[2];return{x:w[0]/l*k,z:w[1]/l*k,a:w[3],w:Math.sqrt(9.8*k)*.85}});
const waveH=(x,z,t,o)=>{let h=0,dx=0,dz=0;for(let i=0;i<4;i++){const w=WV[i],p=x*w.x+z*w.z-w.w*t,e=Math.exp(Math.sin(p)-1)*2,c=e*Math.cos(p)*w.a;h+=w.a*(e-.93);dx+=c*w.x;dz+=c*w.z}if(o){o.dx=dx*env.sea;o.dz=dz*env.sea}return h*env.sea};
const wgl=n=>WV.slice(0,n).map(w=>`p=dot(q,vec2(${w.x.toFixed(6)},${w.z.toFixed(6)}))-uT*${w.w.toFixed(5)};e=exp(sin(p)-1.)*2.;h+=${w.a.toFixed(3)}*(e-.93);g+=${w.a.toFixed(3)}*e*cos(p)*vec2(${w.x.toFixed(6)},${w.z.toFixed(6)});`).join('');
{const R=150,A=220,pos=[],ix=[];for(let i=0;i<=R;i++){const r=6*Math.pow(1000,i/R);for(let j=0;j<A;j++){const a=j/A*TAU;pos.push(Math.sin(a)*r,0,Math.cos(a)*r)}}
for(let i=0;i<R;i++)for(let j=0;j<A;j++){const a=i*A+j,b=i*A+(j+1)%A;ix.push(a,a+A,b,b,a+A,b+A)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);
const sea=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:`uniform float uT,uSea;varying vec3 vP;varying float vH;void main(){vec2 q=position.xz;float h=0.,p,e;vec2 g=vec2(0.);${wgl(4)}
float d=length(q);vH=h;vP=vec3(q.x,h*uSea*(1.-smoothstep(900.,2600.,d)),q.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
fragmentShader:`varying vec3 vP;varying float vH;uniform sampler2D uN,uMask;uniform float uT,uSea,uFog,uRain;uniform vec4 uSh[10];uniform float uSL[10];uniform vec4 uFl;${SKY}${BEAM}
void main(){vec2 q=vP.xz;float h=0.,p,e;vec2 g=vec2(0.);${wgl(6)}
vec3 V=cameraPosition-vP;float dist=length(V);V/=dist;float lod=exp(-dist*.0021);
vec2 n1=texture2D(uN,q*.021+vec2(uT*.012,uT*.019)).ba-.5,n2=texture2D(uN,q*.067+vec2(-uT*.027,uT*.021)).ba-.5,n3=texture2D(uN,q*.19+vec2(uT*.05,-uT*.04)).ba-.5;
vec2 sl=g*uSea*mix(.55,1.,lod)+(n1*.55+n2*.42*lod+n3*.3*lod*lod)*(.45+.42*uSea);
vec3 N=normalize(vec3(-sl.x,1.,-sl.y));float nv=max(dot(N,V),.03);
float F=.02+.98*pow(1.-nv,5.)*(.42+.4*lod);vec3 Rf=reflect(-V,N);Rf.y=abs(Rf.y);
vec3 c=vec3(.0016,.0052,.0072)*(1.+.8*clamp(vH*.4,0.,1.5));c+=skyBase(Rf)*F;
vec3 Hm=normalize(V+uMoon);float ms=pow(max(dot(N,Hm),0.),mix(90.,420.,lod));c+=vec3(.85,.88,.9)*ms*.55*(1.-uCloud*.9);
// schiuma: creste, scogli, scie
float f1=texture2D(uN,q*.031+uT*.006).r,f2=texture2D(uN,q*.13-uT*.012).g,f3=texture2D(uN,q*.41).g;
float cr=smoothstep(.62,1.5,(vH*.42+length(g)*3.)*(.35+.5*uSea)+f1*.55-.35);float foam=cr*smoothstep(.40,.72,f2*.6+f3*.45+cr*.12);
vec2 mu=(q-vec2(${MASK.cx}.,${MASK.cz}.))/${MASK.S}.+.5;float k=0.;if(mu.x>0.&&mu.y>0.&&mu.x<1.&&mu.y<1.)k=texture2D(uMask,mu).r;
float sw=.5+.5*sin(k*16.+uT*1.25+f1*7.);foam+=smoothstep(.30,.95,k*(.72+.36*sw)+f2*.42-.22+.05*uSea)*smoothstep(.30,.62,f2*.5+f3*.5+k*.3);
vec3 ref=vec3(0.);vec2 cv=q-cameraPosition.xz;float cl=length(cv);
for(int i=0;i<10;i++){vec4 s=uSh[i];if(s.y>8000.)continue;vec2 r=q-s.xy;float r2=dot(r,r);if(r2<52000.){vec2 fw=vec2(sin(s.z),-cos(s.z));float al=dot(r,fw),la=abs(r.x*fw.y-r.y*fw.x),as=s.w*.42-al;
if(as>0.){float wd=s.w*.09+as*.055;foam+=smoothstep(wd,wd*.25,la)*exp(-as/(s.w*1.5))*smoothstep(.30,.62,f2*.6+f3*.4)*.8*step(s.w*.75,as);
float vl=abs(la-s.w*.05-as*.24);foam+=smoothstep(2.6+as*.02,0.,vl)*exp(-as/(s.w*.8))*(.25+f2)*.7;}
vec2 cs=normalize(s.xy-cameraPosition.xz);float lt=abs(r.x*cs.y-r.y*cs.x),b=-dot(r,cs);if(b>-6.)ref+=vec3(1.,.66,.34)*uSL[i]*exp(-lt*lt/(18.+b*.5))*exp(-max(b,0.)/42.)*smoothstep(.0,.5,N.x*3.+N.z*3.+f2);}}
c+=ref*.16;foam=clamp(foam,0.,1.);
vec3 L=normalize(uLamp-vP);float bm=beamAt(vP);float df=max(dot(N,L),0.);vec3 Hb=normalize(L+V);
vec3 warm=vec3(1.,.87,.66);c+=warm*bm*(vec3(.012,.036,.040)*(.35+3.4*df)+vec3(.24)*pow(max(dot(N,Hb),0.),26.)*F*6.+vec3(.05)*smoothstep(.12,.6,df));
vec3 fl=uFl.xyz-vP;float fd=length(fl);float fi=uFl.w*7000./(fd*fd+7000.);c+=vec3(1.,.42,.3)*fi*(max(dot(N,fl/fd),0.)*.05+.004);
vec3 lit=vec3(.024,.032,.040)*(1.4-uCloud*.6)+warm*bm*.62*(.35+df)+vec3(.35,.4,.55)*uFlash*.5+vec3(1.,.42,.3)*fi*.25;c=mix(c,lit*(.55+.7*f3),foam*.86);
c+=vec3(.02,.025,.035)*uRain*step(.70,texture2D(uN,q*.9+floor(uT*9.)*.37).g)*lod*lod;
float fg=1.-exp(-dist*dist*uFog*uFog);c=mix(c,uHor*1.1+vec3(.05,.058,.08)*uFlash,fg);gl_FragColor=vec4(c,1.);}`}));
sea.frustumCulled=false;scene.add(sea)}

// ---------------------------------------------------------------- LUCI
const hemi=new T.HemisphereLight(0x6f8fb0,0x0a0e12,.13);scene.add(hemi);
const moon=new T.DirectionalLight(0xa9c4e4,.3);moon.position.copy(u.uMoon.value).multiplyScalar(260);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:50,far:520});moon.shadow.bias=-.002;scene.add(moon);
const bolt=new T.DirectionalLight(0xc4d2ff,0);scene.add(bolt,bolt.target);
const spot=new T.SpotLight(0xffe3b4,7,1500,.12,.7,1);scene.add(spot,spot.target);
const flareL=new T.PointLight(0xff7a55,0,700,1.4);scene.add(flareL);
const near=new T.PointLight(0xffc98a,.9,46,1.6);scene.add(near);
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;

// fascio volumetrico: integrale della luce lungo lo sguardo dentro il cono
const beamG=new T.CylinderGeometry(1,1,1,40,1,false);
const beamM=new T.ShaderMaterial({uniforms:Object.assign({uLen:{value:900},uR0:{value:.9},uDen:{value:1}},u),transparent:true,depthWrite:false,blending:T.AdditiveBlending,
vertexShader:`uniform vec3 uLamp,uBD;uniform float uHalf,uLen,uR0;varying vec3 vP;void main(){float t=position.y+.5;float r=(uR0+uLen*t*tan(uHalf))*1.02;vec3 a=normalize(cross(uBD,vec3(0.,1.,0.))),b=cross(a,uBD);vP=uLamp+uBD*(t*uLen)+a*position.x*r+b*position.z*r;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
fragmentShader:`varying vec3 vP;uniform vec3 uLamp,uBD;uniform float uHalf,uLen,uR0,uDen,uT,uBI,uFog,uRange;uniform sampler2D uN;
void main(){vec3 rd=normalize(vP-cameraPosition);float tn=tan(uHalf);vec3 ap=uLamp-uBD*(uR0/tn);float ck=cos(uHalf);ck*=ck;
vec3 co=vP-ap;float dv=dot(rd,uBD),cv=dot(co,uBD);float a=dv*dv-ck,b=dv*cv-dot(rd,co)*ck,c=cv*cv-dot(co,co)*ck;float ds=max(b*b-a*c,0.);float sq=sqrt(ds);
float t1=uLen;float r1=(-b-sq)/a,r2=(-b+sq)/a;if(r1>.05)t1=min(t1,r1);if(r2>.05)t1=min(t1,r2);if(rd.y<0.)t1=min(t1,max(vP.y,0.)/-rd.y);
float s=0.;float dt=t1/10.;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
for(int i=0;i<10;i++){vec3 p=vP+rd*(float(i)+j)*dt;vec3 v=p-uLamp;float z=dot(v,uBD);if(z<0.||z>uLen)continue;float r=uR0+z*tn;float q=length(v-uBD*z)/r;
float n=texture2D(uN,vec2(p.x+p.y*.6,p.z-p.y*.4)*.006+vec2(uT*.010,uT*.004)).r;float d=exp(-q*q*3.4)*(1.-smoothstep(.75,1.,q));
s+=d*(.35+1.3*n)/(r*r*.06+1.2)*smoothstep(uLen,uLen*.35,z)*exp(-length(p-cameraPosition)*uFog*.6);}
s*=dt*uDen*uBI;gl_FragColor=vec4(vec3(1.,.88,.68)*(1.-exp(-s*.085))*.62,1.);}`});
const beam=new T.Mesh(beamG,beamM);beam.frustumCulled=false;beam.renderOrder=5;scene.add(beam);

// luci puntiformi (fanali, finestre lontane, boe)
const GLOW=new T.ShaderMaterial({uniforms:{uOn:{value:1},uT:u.uT,uFog:u.uFog,uPx:u.uPx},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
vertexShader:`attribute vec3 col;attribute vec2 sz;uniform float uT,uPx,uFog,uOn;varying vec3 vC;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float d=-m.z;float on=sz.y>0.?smoothstep(.0,.06,fract(uT/sz.y))*smoothstep(.36,.3,fract(uT/sz.y)):1.;
vC=col*on*uOn*exp(-d*d*uFog*uFog*.55);float s=sz.x*uPx/max(d,1.);vC*=min(1.,.35+s*.12);gl_PointSize=clamp(s,2.2*uPx/900.,uPx*.16);gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(.34,.0,r)*2.4+pow(max(1.-r,0.),3.)*.45;gl_FragColor=vec4(vC*a,1.);}`});
const lights=(arr,own)=>{const g=new T.BufferGeometry(),p=[],c=[],s=[];arr.forEach(l=>{p.push(l[0],l[1],l[2]);const k=new T.Color(l[3]);const m=l[5]||1;c.push(k.r*m,k.g*m,k.b*m);s.push(l[4],l[6]||0)});g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('col',new T.Float32BufferAttribute(c,3));g.setAttribute('sz',new T.Float32BufferAttribute(s,2));let m=GLOW;if(own){m=GLOW.clone();m.uniforms.uT=u.uT;m.uniforms.uFog=u.uFog;m.uniforms.uPx=u.uPx;m.uniforms.uOn={value:1}}const o=new T.Points(g,m);o.renderOrder=6;o.frustumCulled=false;return o};

// ---------------------------------------------------------------- MATERIALI
// dettagli procedurali aggiunti ai materiali fisici: roccia, intonaco, conci di pietra, bande
function detail(m,key,o){m.customProgramCacheKey=()=>key;m.onBeforeCompile=s=>{s.uniforms.uN=u.uN;
  s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vWP;uniform sampler2D uN;float dH;\nfloat tri(vec3 p,vec3 w){return texture2D(uN,p.zy).r*w.x+texture2D(uN,p.xz).r*w.y+texture2D(uN,p.xy).r*w.z;}\n'+s.fragmentShader
  .replace('#include <color_fragment>','#include <color_fragment>\nvec3 gn=normalize(cross(dFdx(vWP),dFdy(vWP)));vec3 tw=pow(abs(gn),vec3(4.));tw/=(tw.x+tw.y+tw.z);float wet=0.;\n'+o.col)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.28,wet);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec2 dh=vec2(dFdx(dH),dFdy(dH))*${o.b.toFixed(2)};vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));}`)};return m}
const rockMat=(k)=>{const g=k==='grass',sd=k==='sand';return detail(new T.MeshStandardMaterial({color:0xffffff,roughness:.93}),'rock'+k,{b:sd?.3:.95,col:`
float a=tri(vWP*.035,tw),b=tri(vWP*.13+a*.15,tw),c=tri(vWP*.5,tw);dH=a*3.+b*1.5+c*.22*exp(-length(vViewPosition)*.008);
vec3 k=mix(vec3(.10,.092,.082),vec3(.36,.33,.29),smoothstep(.25,.75,a*.5+b*.5))*(.55+.8*c);
${sd?'k=mix(vec3(.42,.36,.26),vec3(.52,.46,.35),b)*(.75+.4*c);if(vWP.y>4.6)k=mix(k,vec3(.13,.15,.07),smoothstep(.42,.62,a*.5+b*.5)*.85);':''}
${g?'float gr=smoothstep(.72,.9,gn.y*sign(gn.y))*smoothstep(8.,16.,vWP.y)*smoothstep(.34,.52,a*.5+b*.5+.06);k=mix(k,mix(vec3(.06,.085,.035),vec3(.15,.16,.075),c),gr);':''}
wet=smoothstep(5.5,1.2,vWP.y+a*3.-1.5);k*=mix(1.,.34,wet);k=mix(k,vec3(.035,.05,.025),smoothstep(1.9,.4,vWP.y)*.7*b);diffuseColor.rgb*=k;`})};
const ROCK={'':rockMat(''),grass:rockMat('grass'),sand:rockMat('sand')};
// pareti: k 0 intonaco, 1 conci; pat bande
function wall(col,o={}){const c=o.c2?new T.Color(o.c2):null,key='w'+JSON.stringify(o);
  return detail(new T.MeshStandardMaterial({color:col,roughness:.82}),key,{b:o.k?1.1:.5,col:`
float a=tri(vWP*.05,tw),b=tri(vWP*.21,tw),st=texture2D(uN,vec2((vWP.x+vWP.z)*.11+atan(vWP.x,vWP.z)*.6,vWP.y*.012)).g;
${o.pat==='spiral'?`{float q=fract(atan(vWP.x,vWP.z)/6.28318*2.+vWP.y/18.);float w=.012;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)}),smoothstep(.5-w,.5+w,q)*smoothstep(1.,1.-w*2.,q));}`:''}
${o.pat==='oct'?`{float q=mod(floor((atan(vWP.x,vWP.z)+6.6759)/.785398),2.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)}),q);}`:''}
${o.k?`{float ro=vWP.y/.95;float rw=floor(ro);float cu=(abs(gn.x)>.7?vWP.z:abs(gn.z)>.7?vWP.x:atan(vWP.x,vWP.z)*5.)/1.9+mod(rw,2.)*.5;vec2 f=abs(vec2(fract(cu),fract(ro))-.5);float mo=smoothstep(.5,.455,f.x)*smoothstep(.5,.43,f.y);float id=fract(sin(floor(cu)*12.9+rw*78.2)*43758.5);dH=mo*.12+b*.18;diffuseColor.rgb*=(.5+.5*mo)*(.74+.4*id);}`:'dH=b*.18+a*.2;'}
diffuseColor.rgb*=.62+.55*b;diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.5,.42),smoothstep(.46,.78,st)*.75);wet=${'' }smoothstep(.55,.8,st)*.35;`})}
const std=(c,r=.7,m=0,x={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},x));
const IRON=std(0x1d2326,.5,.6),DARK=std(0x0b0d0f,.4,.3),GLASS=new T.MeshStandardMaterial({color:0x9fc4cc,roughness:.05,metalness:.2,transparent:true,opacity:.12,depthWrite:false}),
WARM=new T.MeshBasicMaterial({color:new T.Color(1.7,1.02,.46),fog:true}),COPPER=std(0x3e6b5c,.55,.45),BRONZE=std(0x5b7467,.5,.55),WHITE=std(0xc9cbc6,.6),TILE=std(0x6b3324,.85);

// ---------------------------------------------------------------- GEOMETRIA
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);return o};
const box=(w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(a,b,h,n,m,x,y,z)=>mesh(new T.CylinderGeometry(a,b,h,n),m,x,y,z);
// unisce tutto per materiale: pochi disegni anche con molti dettagli
function bake(root){root.updateMatrixWorld(true);const by=new Map();root.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(g)});
  const out=new T.Group();by.forEach((gs,m)=>{const n=gs.reduce((a,g)=>a+g.attributes.position.count,0),g=new T.BufferGeometry();[['position',3],['normal',3],['uv',2],['color',3]].forEach(([k,s])=>{if(k==='color'&&!m.vertexColors)return;const a=new Float32Array(n*s);let o=0;gs.forEach(q=>{if(q.attributes[k])a.set(q.attributes[k].array,o);o+=q.attributes.position.count*s});g.setAttribute(k,new T.BufferAttribute(a,s))});gs.forEach(q=>q.dispose());const o=new T.Mesh(g,m);o.castShadow=!m.transparent;o.receiveShadow=true;out.add(o)});return out}
function terrain(o){const s=o.seed||0,edge=a=>{const b=o.R*(.74+.55*fbm(Math.cos(a)*1.6+s,Math.sin(a)*1.6+s*2,3));return o.land?lerp(b,340,sst(2.2,2.75,Math.abs(a))):b};
  const hAt=(x,z)=>{const r=Math.hypot(x,z),a=Math.atan2(x,-z),E=edge(a),t=r/E,bk=o.land?sst(2.2,2.75,Math.abs(a)):0;
    const rg=1-Math.abs(fbm(x*.055+s,z*.055+s,5)*2-1),fi=fbm(x*.21+s,z*.21,3);
    let y;if(o.reef){y=-6+(o.g+7)*Math.pow(clamp(1.12-t,0,1),.8)*(.15+1.25*Math.pow(rg,2.2))+fi*2.2}
    else{const c=1-sst(o.steep?.62:o.sand?.35:.6,o.sand?1.5:1.12,t+(rg-.5)*(o.sand?.05:.35)+(fi-.5)*.16);y=-7+(o.g+7)*c+(rg-.5)*o.g*.35*c*(1-c)*4+(fi-.5)*(o.sand?.5:2.4)*Math.min(1,c*3);y=lerp(o.g,y,sst(o.pad||13,(o.pad||13)+7,r));
      if(bk)y+=bk*sst(80,330,r)*(o.sand?5:58)*fbm(x*.011+s,z*.011,3)}
    return y};
  const M=o.land?345:o.R*1.75,RN=o.reef?26:o.land?100:64,A=o.reef?44:170,p=[],ix=[];for(let i=0;i<=RN;i++){const r=M*Math.pow(i/RN,o.land?1.55:1);for(let j=0;j<A;j++){const a=j/A*TAU,x=Math.sin(a)*r,z=-Math.cos(a)*r;p.push(x,hAt(x,z),z)}}
  for(let i=0;i<RN;i++)for(let j=0;j<A;j++){const a=i*A+j,b=i*A+(j+1)%A;ix.push(a,b,a+A,b,b+A,a+A)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,ROCK[o.sand?'sand':o.grass?'grass':'']);m.receiveShadow=true;m.castShadow=!o.reef;m.userData={edge,hAt};return m}

// ---------------------------------------------------------------- FARI
let house=null;// {root, lens, statue, isl}
function rail(g,r,y,n,sq){const h=1.15;if(sq){for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){for(const k of[.45,.8,1.150])g.add(box(a?.07:r*2,.07,a?r*2:.07,IRON,a*r,y+k,b*r));for(let i=0;i<=8;i++)g.add(box(.06,h,.06,IRON,a?a*r:-r+i*r/4,y+h/2,a?-r+i*r/4:b*r))}return}
  for(const k of[.45,.8,1.15]){const t=mesh(new T.TorusGeometry(r,.035,5,48),IRON,0,y+k,0);t.rotation.x=Math.PI/2;g.add(t)}for(let i=0;i<n;i++){const a=i/n*TAU;g.add(cyl(.035,.035,h,5,IRON,Math.sin(a)*r,y+h/2,Math.cos(a)*r))}}
function lantern(g,y,r,o={}){// stanza della lanterna: base, vetri, montanti incrociati, cupola
  const h=o.h||3.6,m=o.m||IRON;g.add(cyl(r*1.02,r*1.05,1,24,o.base||WHITE,0,y-h/2-.5,0));g.add(cyl(r,r,h,24,GLASS,0,y,0));
  for(let i=0;i<12;i++){const a=i/12*TAU;for(const s of[-1,1]){const b=box(.055,h*1.04,.055,m,Math.sin(a)*r,y,Math.cos(a)*r);b.rotation.set(0,a,0);b.rotateZ(s*.2);g.add(b)}}
  for(const k of[-h/2,0,h/2]){const t=mesh(new T.TorusGeometry(r,.07,5,32),m,0,y+k,0);t.rotation.x=Math.PI/2;g.add(t)}
  const dm=o.dome||IRON;g.add(cyl(r*1.16,r*1.16,.22,28,dm,0,y+h/2+.1,0));const d=mesh(new T.SphereGeometry(r*1.08,28,10,0,TAU,0,Math.PI/2),dm,0,y+h/2+.2,0);d.scale.y=.72;g.add(d);
  if(!o.noTop){g.add(mesh(new T.SphereGeometry(r*.2,12,8),dm,0,y+h/2+r*.88,0));g.add(cyl(.04,.05,2.6,5,IRON,0,y+h/2+r*.88+1.300,0))}}
function lensMesh(){const g=new T.Group(),m=new T.MeshStandardMaterial({color:0xdff3e6,roughness:.05,metalness:.55,emissive:0xffc878,emissiveIntensity:.55});
  for(let k=0;k<4;k++){const s=new T.Group();s.rotation.y=k*Math.PI/2;for(let i=0;i<5;i++)s.add(mesh(new T.TorusGeometry(.14+i*.17,.05,6,28),m,0,0,-.95));s.add(mesh(new T.SphereGeometry(.13,12,10),m,0,0,-.95));g.add(s)}
  for(const y of[-1,1]){const r=mesh(new T.TorusGeometry(1.02,.06,6,28),BRONZE,0,y,0);r.rotation.x=Math.PI/2;g.add(r)}g.add(cyl(.5,.7,.9,14,BRONZE,0,-1.5,0));
  const o=bake(g);o.add(mesh(new T.SphereGeometry(.3,14,10),new T.MeshBasicMaterial({color:new T.Color(9,7,4.4)})));return o}
function win(g,x,y,z,ry,w,h,lit,fr=WHITE){const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;o.add(box(w+.35,h+.35,.22,fr,0,0,0),box(w,h,.26,lit?WARM:DARK,0,0,0),box(.07,h,.32,fr,0,0,0),box(w,.07,.32,fr,0,0,0),box(w+.7,.16,.5,fr,0,-h/2-.2,0));g.add(o)}
function casa(g,x,y,z,ry,w,h,d,m,rows=1){const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;o.add(box(w,h+8,d,m,0,h/2-4,0));o.add(box(w+.6,.35,d+.6,WHITE,0,h,0));
  const s=new T.Shape();s.moveTo(-d/2-.4,0);s.lineTo(0,d*.24);s.lineTo(d/2+.4,0);const rg=new T.ExtrudeGeometry(s,{depth:w+.4,bevelEnabled:false});const rf=mesh(rg,TILE,-w/2-.2,h+.15,0);rf.rotation.y=Math.PI/2;o.add(rf);o.add(box(.9,2.2,.9,m,w*.28,h+d*.2,.6));
  const n=Math.floor(w/3.2);for(let r=0;r<rows;r++)for(let i=0;i<n;i++)for(const q of[-1,1])win(o,(i-(n-1)/2)*3.2,1.7+r*3.1,q*(d/2+.02),q<0?Math.PI:0,1,1.500,h2(i*3+q,r+w)>.5);g.add(o)}
const lathe=(p,m,n=40)=>mesh(new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),n),m);
function buildTower(f){const g=new T.Group(),y=f.g,L=f.g+f.T;let statue=null;const wy=(n,a,r,y0,dy,w=.8,h=1.500)=>{for(let i=0;i<n;i++)win(g,Math.sin(a)*r(i),y0+i*dy,Math.cos(a)*r(i),a,w,h,i%2)};
  if(f.id==='genova'){const m=wall(0xb9a88c,{k:1}),q=wall(0xcbbfa9);
    g.add(box(15,10,15,m,0,y-2,0));g.add(box(10,20,10,m,0,y+11,0));g.add(box(11.4,.8,11.4,q,0,y+20.8,0));for(let i=-4;i<=4;i++)for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]])g.add(box(.5,1,.5,q,a?a*5.3:i*1.2,y+20,a?i*1.200:b*5.3));
    g.add(box(12,.5,12,q,0,y+21.4,0));rail(g,5.7,y+21.600,0,1);g.add(box(7.4,17,7.4,m,0,y+29.8,0));for(let i=-3;i<=3;i++)for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]])g.add(box(.45,1,.45,q,a?a*4:i*1.150,y+37.700,a?i*1.150:b*4));g.add(box(9.6,.6,9.600,q,0,y+38.500,0));rail(g,4.6,y+38.8,0,1);
    g.add(cyl(2.700,2.900,3,20,q,0,y+40.2,0));lantern(g,L,2.3,{dome:IRON,base:q});
    // stemma di Genova: croce rossa in campo bianco
    const red=std(0xa01f1a,.8);g.add(box(3.6,4.4,.2,WHITE,0,y+14,-5.06),box(.8,4.4,.26,red,0,y+14,-5.08),box(3.6,.8,.26,red,0,y+14.400,-5.08));
    for(const a of[0,Math.PI/2,Math.PI,-Math.PI/2]){for(const k of[6,18])win(g,Math.sin(a)*5,y+k,Math.cos(a)*5,a,.9,1.7,k===6);for(const k of[26,33])win(g,Math.sin(a)*3.7,y+k,Math.cos(a)*3.7,a,.8,1.500,k===26)}}
  if(f.id==='sanvito'){const m=wall(0xdcdcd6);casa(g,-13,y,4,0,17,4.6,9,m);casa(g,13,y,4,0,17,4.6,9,m);g.add(cyl(6,6.4,7,32,m,0,y+2,0));const k=lathe([[4.3,0],[3.900,8],[3.5,20],[3.2,32],[3.2,33.5],[3.900,34.600],[4.7,35.2],[4.7,35.900],[0,35.900]],m);k.position.y=y+3;g.add(k);rail(g,4.5,y+38.9,26);g.add(cyl(2.4,2.5,2.4,24,m,0,y+40,0));lantern(g,L,2.3,{dome:IRON});wy(5,Math.PI,i=>4.1-i*.17,y+9,6);wy(5,.4,i=>4.1-i*.17,y+11,6)}
  if(f.id==='carena'){const m=wall(0xd9d3c6,{pat:'oct',c2:0x8c2f22}),q=wall(0xd3cabb);casa(g,0,y,9,0,26,7.6,10,q,2);const t=cyl(3.4,4,19,8,m,0,y+9,0);t.rotation.y=Math.PI/8;g.add(t);for(const[r,h,e]of[[4.1,18,.6],[4.700,18.6,.6]]){const c=cyl(r,r,e,8,q,0,y+h,0);c.rotation.y=Math.PI/8;g.add(c)}rail(g,4.300,y+18.900,24);g.add(cyl(2.5,2.6,2.6,16,q,0,y+20.4,0));lantern(g,L,2.3,{dome:IRON});wy(3,Math.PI,i=>3.700-i*.13,y+4.5,5.500)}
  if(f.id==='leuca'){const m=wall(0xe2e0d8);casa(g,0,y,10,0,30,7.400,10,wall(0xd8d0bd),2);const b=cyl(5.4,5.7,6,8,m,0,y+2,0);b.rotation.y=Math.PI/8;g.add(b);const t=cyl(3.200,4.2,24,8,m,0,y+15,0);t.rotation.y=Math.PI/8;g.add(t);for(const[r,h,e]of[[3.9,26.6,.6],[4.600,27.1,.5],[4.4,5.3,.4]]){const c=cyl(r,r,e,8,WHITE,0,y+h,0);c.rotation.y=Math.PI/8;g.add(c)}rail(g,4.300,y+27.300,24);g.add(cyl(2.4,2.5,2.4,20,m,0,y+28.500,0));lantern(g,L,2.3,{dome:std(0x8b8f90,.4,.7)});wy(4,Math.PI,i=>3.95-i*.22,y+8.500,5.200);wy(4,Math.PI/2,i=>3.95-i*.22,y+8.500,5.200)}
  if(f.id==='trieste'){const m=wall(0xcfc8b8,{k:1}),q=wall(0xd8d2c4);// bastione, colonna scanalata, coffa, cupola di bronzo
    g.add(cyl(11,12.5,12,8,m,0,y-1,0));g.add(cyl(7.4,8.6,7,24,m,0,y+7.5,0));g.add(cyl(7.900,7.9,.6,24,q,0,y+11.2,0));const p=[];const sh=new T.Shape();for(let i=0;i<=72;i++){const a=i/72*TAU,r=4+(i%6<3?.0:.32)*1;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
    const c=mesh(new T.ExtrudeGeometry(sh,{depth:17,bevelEnabled:false}),q,0,y+28.4,0);c.rotation.x=Math.PI/2;g.add(c);
    const cp=lathe([[4.300,0],[4.5,.8],[5.200,2.6],[6.2,4],[6.2,4.700],[5.4,4.700],[5.4,4],[0,4]],q);cp.position.y=y+28.300;g.add(cp);rail(g,5.8,y+32.9,28);
    g.add(cyl(3,3.200,3.600,24,q,0,y+34,0));lantern(g,L,2.5,{dome:COPPER,noTop:1});
    for(let i=0;i<4;i++){const t=mesh(new T.TorusGeometry(2.650*Math.cos(i*.33),.05,5,28),COPPER,0,L+2+1.950*Math.sin(i*.33),0);t.rotation.x=Math.PI/2;g.add(t)}
    // marinaio alla base e ancora
    g.add(cyl(.7,1.1,5,10,m,0,y+7,-8.6));g.add(mesh(new T.SphereGeometry(.65,10,8),m,0,y+10,-8.6));g.add(box(.35,3.4,.35,IRON,0,y+3.200,-9.600));const an=mesh(new T.TorusGeometry(1.1,.18,6,16,Math.PI),IRON,0,y+2.700,-9.600);an.rotation.z=Math.PI;g.add(an);
    wy(3,Math.PI,()=>4.2,y+14.5,5);statue=new T.Group();const s=statue;s.add(lathe([[0,0],[1.100,0],[.9,.5],[.75,1.500],[.42,2.500],[.55,3.100],[.5,3.700],[.17,4],[0,4]],BRONZE,16));s.add(mesh(new T.SphereGeometry(.3,12,10),BRONZE,0,4.300,0));
    const arm=(x,y1,y2,x2)=>{const v=new V3(x2-x,y2-y1,0),o=cyl(.1,.13,v.length(),7,BRONZE,(x+x2)/2,(y1+y2)/2,0);o.quaternion.setFromUnitVectors(new V3(0,1,0),v.normalize());s.add(o)};arm(.4,3.600,5.400,.8);arm(-.4,3.600,3.200,-1.2);s.add(mesh(new T.SphereGeometry(.2,8,8),WARM,.8,5.600,0));
    for(const q of[-1,1]){const w=new T.Shape();w.moveTo(0,0);w.bezierCurveTo(q*1,1.600,q*1.7,2.6,q*2.300,4);w.bezierCurveTo(q*2.300,2.400,q*1.8,.4,q*.7,-1);w.lineTo(0,-.6);const o=mesh(new T.ExtrudeGeometry(w,{depth:.1,bevelEnabled:false}),BRONZE,q*.15,3,.4);o.rotation.y=-q*.35;s.add(o)}
    statue=bake(s);statue.position.y=L+3.900}
  if(f.id==='strombo'){const m=wall(0xd8d6cf);g.add(box(10,4.4,7,m,0,y+1.6,1));g.add(box(10.600,.35,7.6,WHITE,0,y+3.9,1));g.add(cyl(2.300,2.5,4,20,m,0,y+5,0));g.add(cyl(3.300,3.1,.4,24,WHITE,0,y+6.600,0));rail(g,3.100,y+6.800,18);lantern(g,L,1.7,{h:2.800});for(const x of[-3,3]){win(g,x,y+2,-2.52,Math.PI,1,1.400,x<0)}
    const pv=std(0x0c1a33,.2,.5);for(let i=0;i<3;i++){const p=box(1.500,.08,2.300,pv,-3+i*1.7,y+4.800,3);p.rotation.x=.5;g.add(p)}for(let i=0;i<26;i++){const a=.8+i*.085,r=11+i*.32;g.add(box(1.500,.35,.7,WHITE,Math.sin(a)*r,y-1-i*.9,-Math.cos(a)*r))}}
  if(f.id==='hatteras'){const m=wall(0xe0ddd4,{pat:'spiral',c2:0x101214}),br=wall(0x7c3b2b,{k:1});g.add(cyl(7.2,7.600,8,8,br,0,y+1,0));g.add(cyl(6.800,6.800,.7,8,wall(0xb9b2a4),0,y+5.300,0));const t=lathe([[5,0],[4.5,8],[3.900,20],[3.400,32],[3.100,41]],m,48);t.position.y=y+5.600;g.add(t);g.add(lathe([[3.100,46.600+y],[3.9,47.300+y],[4.900,48.200+y],[4.900,48.800+y],[0,48.800+y]],IRON));rail(g,4.700,y+48.800,26);g.add(cyl(2.700,2.9,2.500,20,IRON,0,y+49.500,0));lantern(g,L,2.4);wy(6,Math.PI,i=>4.7-i*.27,y+10,6);casa(g,-26,y,16,.4,15,6.600,9,wall(0xd6d3ca),2);casa(g,24,y,22,-.3,11,3.800,8,wall(0xd6d3ca))}
  if(f.id==='jument'){const m=wall(0x8a8679,{k:1}),q=wall(0x9d988a,{k:1});const bs=cyl(8.6,10.4,12,8,m,0,y+3,0);bs.rotation.y=Math.PI/8;g.add(bs);const t=cyl(5.200,6.200,27,8,m,0,y+22,0);t.rotation.y=Math.PI/8;g.add(t);for(const[r,h,e]of[[6.8,9.200,.8],[5.900,35.300,.7],[6.700,36,.7]]){const c=cyl(r,r,e,8,q,0,y+h,0);c.rotation.y=Math.PI/8;g.add(c)}rail(g,6.200,y+36.300,30);g.add(cyl(3.200,3.400,6,8,q,0,y+39.200,0));g.add(cyl(4,3.600,.5,20,IRON,0,y+42.200,0));rail(g,3.800,y+42.400,20);lantern(g,L,2.5,{base:IRON});
    for(const a of[0,Math.PI/2,Math.PI,-Math.PI/2])for(let i=0;i<4;i++)win(g,Math.sin(a)*(5.700-i*.18),y+13+i*6,Math.cos(a)*(5.700-i*.18),a,.9,1.700,h2(i,a)>.55,q);g.add(box(1.5,3,.4,DARK,0,y+11.200,-6.300))}
  const o=bake(g);return{o,statue}}
const world=new T.Group();scene.add(world);
const drop=o=>{o.traverse(c=>{if(c.geometry)c.geometry.dispose()});if(o.parent)o.parent.remove(o)};
let reefs=[],gate=null,reefG=null,isl=null;
function setHouse(i){const f=FARI[i];if(house&&house.f===f)return;if(house)drop(house.root);
  const root=new T.Group();isl=terrain({R:f.R,g:f.g,land:f.land,grass:f.grass,sand:f.sand,steep:f.steep,seed:i*7.3+2,pad:f.id==='jument'?9:f.id==='strombo'?10:f.id==='carena'||f.id==='leuca'?17:f.id==='hatteras'?22:15});root.add(isl);
  const t=buildTower(f);root.add(t.o);if(t.statue)root.add(t.statue);const lens=lensMesh();lens.position.y=f.g+f.T;root.add(lens);
  if(f.town){const a=[];const n=Math.round(420*f.town);let k=0;while(a.length<n&&k++<n*9){const th=Math.PI+rnd(-.72,.72),r=rnd(110,325),x=Math.sin(th)*r,z=-Math.cos(th)*r,y=isl.userData.hAt(x,z);if(y>4&&fbm(x*.03,z*.03,2)>.42)a.push([x,y+rnd(2,6),z,Math.random()<.8?0xffb35c:0xdfe9ff,rnd(1.200,2.4),rnd(.5,1.300)])}if(a.length)root.add(lights(a))}
  world.add(root);house={f,root,lens,statue:t.statue};lamp.h=f.g+f.T;lamp.pos.set(0,lamp.h,0);near.position.set(0,lamp.h+1,0);bakeMask();ren.shadowMap.needsUpdate=true}
function bakeMask(){const{N,S:Z,cx,cz,d}=MASK,ed=[];for(let i=0;i<256;i++)ed.push(isl.userData.edge(-Math.PI+i/256*TAU));
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=cx+((i+.5)/N-.5)*Z,z=cz+((j+.5)/N-.5)*Z;let m=Math.hypot(x,z)-ed[Math.floor((Math.atan2(x,-z)+Math.PI)/TAU*256)&255]*(house&&house.f.sand?1.15:.98);for(const r of reefs)m=Math.min(m,Math.hypot(x-r.x,z-r.z)-r.r*.8);if(gate)for(const q of gate.p)m=Math.min(m,Math.hypot(x-q[0],z-q[1])-11);d[(j*N+i)*4]=255*Math.exp(-Math.max(m,0)/11)}MASK.t.needsUpdate=true}

// ---------------------------------------------------------------- NAVI
function hull(L,B,D,o){const N=30,K=9,p=[],c=[],ix=[],col=new T.Color(o.c),red=new T.Color(0x5a1712),st=new T.Color(o.s||0xc9cbc6),dr=o.dr||2;
  const pl=s=>s<.28?lerp(o.st??.8,1,sst(0,.28,s)):s<(o.fb||.62)?1:Math.pow(Math.cos((s-(o.fb||.62))/(1-(o.fb||.62))*Math.PI/2),.72),dk=s=>D+(o.sh||1.500)*Math.pow(Math.max(0,s-.5)*2,2)+(o.sh||1.5)*.35*Math.pow(Math.max(0,.4-s)*2.5,2);
  for(const q of[-1,1]){const b0=p.length/3;for(let i=0;i<=N;i++){const s=i/N,w=pl(s)*B/2,T0=dk(s);for(let k=0;k<K;k++){const v=k/(K-1),y=lerp(-dr,T0,v),fl=lerp(.32,.95,sst(.45,1,s)),x=w*Math.pow(v,fl*(1-.4*v)+.05),rake=(s-.5)*0+Math.pow(s,8)*(v-.55)*L*.09;p.push(q*x,y,L/2-s*L-rake);const cc=y<.4?red:v>.9?st:col;const g=.86+.14*h2(i,k);c.push(cc.r*g,cc.g*g,cc.b*g)}}
    for(let i=0;i<N;i++)for(let k=0;k<K-1;k++){const a=b0+i*K+k;q<0?ix.push(a,a+1,a+K,a+1,a+K+1,a+K):ix.push(a,a+K,a+1,a+1,a+K,a+K+1)}}
  const dc=new T.Color(o.d||0x5c4a36),b=p.length/3;for(let i=0;i<=N;i++){const s=i/N,w=pl(s)*B/2-.05,y=dk(s)-(o.bw||.9),z=L/2-s*L;p.push(-w,y,z,w,y,z);c.push(dc.r,dc.g,dc.b,dc.r,dc.g,dc.b)}for(let i=0;i<N;i++){const a=b+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  const t=p.length/3;for(let k=0;k<K;k++){for(const q of[0,1]){const j=(q?(N+1)*K:0)+k;p.push(p[j*3],p[j*3+1],p[j*3+2]);c.push(col.r*.8,col.g*.8,col.b*.8)}}for(let k=0;k<K-1;k++){const a=t+k*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return new T.Mesh(g,HULL)}
const HULL=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15,side:T.DoubleSide});
const SHIPW=std(0xd4d6d1,.55),ORANGE=std(0xc2491c,.6),STEEL=std(0x6e7678,.5,.5),WOOD=std(0x6a4a2c,.7),SAIL=new T.MeshStandardMaterial({color:0xe6dfcd,roughness:.95,side:T.DoubleSide}),CONT=[0x8c2f22,0x24506b,0x9a6a1c,0x3d5f3a,0x8b8f8c,0x5a2a44].map(c=>std(c,.75,.1)),DW=new T.MeshBasicMaterial({color:new T.Color(.72,.46,.22)});
const strip=(g,w,h,d,y,z,n,rows,lit=.55)=>{for(let r=0;r<rows;r++)for(const q of[-1,1])for(let i=0;i<n;i++)g.add(box(.1,h*.34/rows*1.5,d/n*.56,h2(i*3.1+r,z+q)<lit?DW:DARK,q*(w/2+.02),y+(r+.5)*h/rows,z-d/2+(i+.5)*d/n))};
const line=(g,a,b,m=IRON,r=.05)=>{const v=new V3().subVectors(b,a),o=cyl(r,r,v.length(),4,m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.quaternion.setFromUnitVectors(new V3(0,1,0),v.normalize());g.add(o)};
const P=(x,y,z)=>new V3(x,y,z);
const KIND={
pesca:{n:'Peschereccio',L:28,sp:13,co:40,mk(g){g.add(hull(28,8,3,{c:0x1f4e6e,sh:2.600,fb:.5}));g.add(box(5,3,6,SHIPW,0,3.700,4),box(4.200,2.300,4,SHIPW,0,6.200,3.4),box(5.2,.25,6.600,ORANGE,0,5.300,3.900),box(3.800,.9,.1,DW,0,6.600,1.350));strip(g,5,3,6,2.500,4,3,1);
  g.add(cyl(.14,.2,11,7,STEEL,0,10,5.500));for(const q of[-1,1]){line(g,P(0,8,5.500),P(q*6,12,8),STEEL,.1);line(g,P(q*6,12,8),P(q*3,3,12))}g.add(cyl(.12,.16,8,6,STEEL,0,6,-6));line(g,P(0,14,5.500),P(0,5,-13));line(g,P(0,14,5.500),P(0,3.500,13));const n=cyl(1,1,4.600,12,WOOD,0,3.600,10);n.rotation.z=Math.PI/2;g.add(n);for(let i=0;i<6;i++)g.add(box(1.200,.7,.9,CONT[i%6],-2+(i%3)*1.600,2.700+(i>2?.7:0),-3))},l:[[0,15.500,5.500,0xffffff,5],[-3.400,6,2,0xff2a1a,4],[3.400,6,2,0x22ff66,4],[0,5.500,8,0xffc070,9,1.200]]},
vela:{n:'Veliero',L:32,sp:11,co:55,mk(g){g.add(hull(32,7.500,2.600,{c:0x16222e,sh:1.800,fb:.48,d:0x7a5a38,st:.6}));g.add(box(3.4,1.300,9,WOOD,0,2.700,2));strip(g,3.4,1.300,8,2.100,2,5,1,.8);for(const[z,h]of[[-3,27],[7.5,21]]){g.add(cyl(.13,.24,h,8,WOOD,0,h/2+1.500,z));line(g,P(0,3.600,z+.3),P(0,3.900,z+8),WOOD,.12);const s=new T.BufferGeometry(),p=[],ix=[],N=10;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const v=i/N,w=j/N*(1-v)*7.600;p.push(Math.sin(j/N*Math.PI)*(1-v)*1.300,4.200+v*(h-4.600),z+.3+w)}for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}s.setAttribute('position',new T.Float32BufferAttribute(p,3));s.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));s.setIndex(ix);s.computeVertexNormals();g.add(new T.Mesh(s,SAIL));for(const q of[-1,1])line(g,P(0,h*.92,z),P(q*3.500,2.800,z+1.500))}
  const j=new T.BufferGeometry();j.setAttribute('position',new T.Float32BufferAttribute([0,24,-3.200,0,4.400,-18,1.300,4.800,-5,0,4.400,-18,0,24,-3.200,.6,12,-9],3));j.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));j.computeVertexNormals();g.add(new T.Mesh(j,SAIL));line(g,P(0,3.600,-14),P(0,4.600,-20),WOOD,.16)},l:[[0,29,-3,0xffffff,4],[-3.200,4.400,-8,0xff2a1a,3.500],[3.200,4.400,-8,0x22ff66,3.500],[0,4.700,12,0xffb060,6]]},
traghetto:{n:'Traghetto',L:78,sp:15,co:90,mk(g){g.add(hull(78,17,8,{c:0xd8dad6,s:0x1d4b86,sh:2.400,fb:.68,st:.96,bw:.4,d:0x3c4a44}));g.add(box(15.500,5.600,54,SHIPW,0,10.600,5),box(14,2.900,42,SHIPW,0,14.800,6),box(16.500,2.900,8,SHIPW,0,14.900,-17),box(15,1.200,.1,DW,0,15.300,-21.05));strip(g,15.500,5.600,52,8,5,26,2,.75);strip(g,14,2.900,40,13.300,6,20,1,.65);
  for(const x of[-3.500,3.500])g.add(box(3.200,6,6.500,ORANGE,x,19,17),box(3.300,1.200,6.600,DARK,x,21.600,17));for(const q of[-1,1])for(let i=0;i<5;i++)g.add(box(1.700,1.500,5.200,ORANGE,q*8,12.700,-8+i*7));g.add(cyl(.25,.4,9,8,STEEL,0,20.500,-16),box(4.400,.4,.4,STEEL,0,23,-16));rail(g,.1,0,1);strip(g,17.050,3,50,3.400,3,18,1,.5)},l:[[0,26,-16,0xffffff,7],[-8.600,16,-17,0xff2a1a,5],[8.600,16,-17,0x22ff66,5],[0,14,33,0xffc98a,15,1.300],[0,17,-2,0xffe0b0,10]]},
cargo:{n:'Portacontainer',L:104,sp:11,co:130,mk(g){g.add(hull(104,19,8.500,{c:0x7a211a,sh:3.500,fb:.72,st:.9,d:0x4c5a50,dr:3}));g.add(box(16.500,16,10,SHIPW,0,15,34),box(20,3,7,SHIPW,0,23.500,33),box(18.500,1.300,.1,DW,0,24,29.450),box(4.500,8,5,ORANGE,0,24,43));strip(g,16.500,15,9,7.500,34,4,5,.5);g.add(cyl(.3,.4,8,8,STEEL,0,29,33),box(5,.3,.3,STEEL,0,30.500,33));
  for(let z=0;z<6;z++)for(let x=0;x<6;x++){const n=1+Math.floor(h2(x*2.3+1,z*5.1)*3.9);for(let y=0;y<n;y++)g.add(box(2.500,2.500,11.400,CONT[Math.floor(h2(x+y*3,z+y)*6)],-7+x*2.800,10+y*2.650,-36+z*12.200))}g.add(cyl(.25,.35,12,8,STEEL,0,15,-47))},l:[[0,33.500,33,0xffffff,8],[0,21.500,-47,0xffffff,7],[-10,24,33,0xff2a1a,5],[10,24,33,0x22ff66,5],[0,15,48,0xffc070,11]]},
petroliera:{n:'Petroliera',L:118,sp:10,co:160,mk(g){g.add(hull(118,22,6.500,{c:0x15191c,s:0x8c2f22,sh:3,fb:.74,st:.9,d:0x6e2b20,dr:4}));g.add(box(18,14,12,SHIPW,0,13,44),box(23,3,7,SHIPW,0,21,42),box(21,1.300,.1,DW,0,21.500,38.450),box(5,8,6,ORANGE,0,23,53));strip(g,18,13,11,6.700,44,5,4,.55);for(const x of[-3,-1,1,3]){const p=cyl(.4,.4,84,7,STEEL,x,7.500,-8);p.rotation.x=Math.PI/2;g.add(p)}for(let i=0;i<7;i++)g.add(box(15,.5,.5,STEEL,0,8.200,-44+i*13),cyl(1,1,1.500,12,STEEL,6,7.500,-40+i*12));for(const x of[-1,1]){g.add(cyl(.3,.4,10,8,STEEL,x*2,11,0));line(g,P(x*2,16,0),P(x*7,12,-9),STEEL,.2)}g.add(cyl(.25,.4,11,8,STEEL,0,13,-50))},l:[[0,28,42,0xffffff,8],[0,19.500,-50,0xffffff,7],[-11.500,21,42,0xff2a1a,5],[11.500,21,42,0x22ff66,5],[0,12,0,0xffb35c,12],[0,14,56,0xffc070,11]]},
fuga:{n:'Contrabbandieri',L:20,sp:23,co:120,mk(g){g.add(hull(20,6,2.200,{c:0x101416,s:0x2a3033,sh:1.300,fb:.45,d:0x24292b}));g.add(box(3.600,1.900,5,DARK,0,2.700,1));for(let i=0;i<4;i++)g.add(box(1.500,1,1.500,WOOD,(i%2)*1.700-.9,2.200,5+Math.floor(i/2)*1.700));for(const x of[-1.300,1.300])g.add(box(.9,1.800,1.200,IRON,x,2,10.300))},l:[]},
zattera:{n:'Naufraghi',L:9,sp:1.500,co:100,mk(g){const t=mesh(new T.TorusGeometry(3.400,.95,10,24),ORANGE,0,.7,0);t.rotation.x=Math.PI/2;g.add(t,cyl(3.300,3.300,.3,20,DARK,0,.5,0));for(let i=0;i<4;i++){const a=i*1.500;g.add(cyl(.4,.6,1.700,8,CONT[i],Math.sin(a)*1.700,1.500,Math.cos(a)*1.700),mesh(new T.SphereGeometry(.36,8,6),WOOD,Math.sin(a)*1.700,2.700,Math.cos(a)*1.700))}},l:[[0,3.600,0,0xff7a2a,8,1.500,1.700]]}};
const protos={};function shipModel(k){const K=KIND[k];if(!protos[k]){const g=new T.Group();K.mk(g);protos[k]=bake(g);protos[k].children.forEach(c=>{c.castShadow=c.receiveShadow=false})}
  const o=new T.Group();protos[k].children.forEach(c=>o.add(new T.Mesh(c.geometry,c.material)));o.lt=lights(K.l.length?K.l:[[0,0,0,0,0]],1);o.add(o.lt);scene.add(o);return o}

// ---------------------------------------------------------------- PIOGGIA, SPRUZZI, FULMINI, RAZZI
const RN=1700;{const p=[],e=[];for(let i=0;i<RN;i++){const x=Math.random(),y=Math.random(),z=Math.random();p.push(x,y,z,x,y,z);e.push(0,1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('e',new T.Float32BufferAttribute(e,1));
const r=new T.LineSegments(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute float e;uniform float uT,uRain;${BEAM}uniform float uFlash;varying float vA;void main(){vec3 B=vec3(76.,50.,76.),w=vec3(9.,-46.,6.);vec3 q=position*B+w*uT*(.85+.3*fract(position.x*37.));vec3 o=cameraPosition-B*.5;vec3 p=o+mod(q-o,B);p-=w*e*.028;
float d=distance(p,cameraPosition);vA=step(fract(position.z*91.),uRain)*(.045+uFlash*.35+1.3*beamAt(p)*smoothstep(3.,26.,distance(p,uLamp)))*smoothstep(2.,9.,d);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`varying float vA;void main(){gl_FragColor=vec4(vec3(.62,.7,.78)*vA,1.);}`}));r.frustumCulled=false;r.renderOrder=7;scene.add(r);scene.rain=r}
const SPN=420,sp={p:new Float32Array(SPN*3),a:new Float32Array(SPN*2),v:[],i:0};for(let i=0;i<SPN;i++){sp.v.push([0,0,0,0,1]);sp.p[i*3+1]=-50}
{const g=new T.BufferGeometry();g.setAttribute('position',sp.gp=new T.BufferAttribute(sp.p,3));g.setAttribute('a',sp.ga=new T.BufferAttribute(sp.a,2));const o=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute vec2 a;uniform float uPx,uFlash;${BEAM}varying float vA;varying vec3 vC;varying float vS;void main(){vec4 m=viewMatrix*vec4(position,1.);vA=a.x;vS=fract(position.x*7.);gl_PointSize=clamp(a.y*uPx/max(-m.z,1.),1.,uPx*.3);vC=vec3(.045,.058,.07)+vec3(1.,.88,.68)*beamAt(position)*.8+uFlash*vec3(.3,.34,.45);gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying float vA,vS;varying vec3 vC;uniform sampler2D uN;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float n=texture2D(uN,gl_PointCoord*.35+vS).g;float a=vA*smoothstep(1.,.1,r)*smoothstep(.28,.68,n+(.5-r*.5)*.5);gl_FragColor=vec4(vC,a);}`}));o.frustumCulled=false;o.renderOrder=4;scene.add(o)}
function spray(x,y,z,n,pw){for(let i=0;i<n;i++){const k=sp.i=(sp.i+1)%SPN,a=rnd(0,TAU),s=rnd(.1,.5)*pw;sp.p[k*3]=x+rnd(-3,3);sp.p[k*3+1]=y;sp.p[k*3+2]=z+rnd(-3,3);sp.v[k]=[Math.sin(a)*s,rnd(.5,1.200)*pw,Math.cos(a)*s,0,rnd(1.100,2.300)];sp.a[k*2+1]=rnd(3,7)*(.6+pw*.05)}}
function sprayStep(dt){for(let k=0;k<SPN;k++){const v=sp.v[k];if(v[3]>=v[4]){sp.a[k*2]=0;continue}v[3]+=dt;v[1]-=9.500*dt;sp.p[k*3]+=(v[0]+2.5*env.sea)*dt;sp.p[k*3+1]+=v[1]*dt;sp.p[k*3+2]+=(v[2]+2*env.sea)*dt;const t=v[3]/v[4];sp.a[k*2]=.55*(1-t)*Math.min(1,t*8);sp.a[k*2+1]*=1+dt*.5}sp.gp.needsUpdate=sp.ga.needsUpdate=true}
let shoreT=0;function shore(dt){shoreT-=dt;if(shoreT>0)return;shoreT=rnd(.12,.5)/(.4+env.sea);const n=reefs.length;if(n&&Math.random()<.6){const r=reefs[Math.floor(Math.random()*n)],a=rnd(-2,2);spray(r.x+Math.sin(a)*r.r*.8,1,r.z-Math.cos(a)*r.r*.8,Math.round(3+env.sea*4),5+env.sea*5)}else{const a=rnd(-2,2),E=isl.userData.edge(a)*.98;spray(Math.sin(a)*E,1,-Math.cos(a)*E,Math.round(4+env.sea*5),6+env.sea*7)}}
const BOLT=new T.MeshBasicMaterial({color:new T.Color(5,6,9),fog:false,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false});let boltM=null,flashQ=[],stormT=6;
function lightning(){const a=lamp.yaw*(G?1:0)+rnd(-.9,.9),d=rnd(1500,2900),x=Math.sin(a)*d,z=-Math.cos(a)*d;if(boltM)drop(boltM);const p=[],seg=(x,y,z,w,b)=>{while(y>0){const nx=x+rnd(-60,60),ny=y-rnd(35,90);const px=Math.cos(a)*w,pz=Math.sin(a)*w;p.push(x-px,y,z-pz,x+px,y,z+pz,nx+px*.9,ny,z+pz*.9,x-px,y,z-pz,nx+px*.9,ny,z+pz*.9,nx-px*.9,ny,z-pz*.9);if(b&&Math.random()<.2)seg(nx,Math.min(ny,300),z,w*.4,0);if(!b&&Math.random()<.2)return;x=nx;y=ny;w*=.96}};seg(x,rnd(600,900),z,d*.0021,1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));boltM=new T.Mesh(g,BOLT);boltM.frustumCulled=false;scene.add(boltM);u.uFDir.value.set(x,d*.16,z).normalize();bolt.position.set(x,700,z);flashQ=[[0,1],[.07,.2],[.13,.85],[.3,0]];flashQ.t=0;SFX.thunder(d/1000*.7)}
function weather(dt){env.flash=0;if(flashQ.length){flashQ.t+=dt;const t=flashQ.t;for(let i=0;i<flashQ.length-1;i++)if(t>=flashQ[i][0]&&t<flashQ[i+1][0])env.flash=lerp(flashQ[i][1],flashQ[i+1][1],(t-flashQ[i][0])/(flashQ[i+1][0]-flashQ[i][0]));if(t>.3)flashQ=[]}if(boltM)boltM.visible=env.flash>.12;
  if(env.storm){stormT-=dt;if(stormT<0){stormT=rnd(5,15)/env.storm;lightning()}}}
let flare=null;function fireFlare(){flare={t:0,x:Math.sin(lamp.yaw)*230,z:-Math.cos(lamp.yaw)*230};SFX.rocket()}
const flarePt=lights([[0,0,0,0xff8060,26,3]],1);flarePt.visible=false;scene.add(flarePt);

// ---------------------------------------------------------------- POST-PRODUZIONE
let RT,B1,B2,C1,C2;const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const QV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',sm=(un,f)=>new T.ShaderMaterial({uniforms:un,vertexShader:QV,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
const mBr=sm({t:{value:null},px:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.)-.5,floor(float(i)*.5)-.5)*2.;vec3 s=min(texture2D(t,v+o*px).rgb,vec3(9.));c+=s*smoothstep(.22,1.,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}`),
mBl=sm({t:{value:null},d:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`),
mOut=sm({t:{value:null},a:{value:null},b:{value:null},uT:u.uT,uRain:u.uRain,asp:{value:2},uN:u.uN,dead:{value:0}},`uniform sampler2D t,a,b,uN;uniform float uT,uRain,asp,dead;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
vec2 drops(vec2 p,float s){p*=s;vec2 i=floor(p);float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),k=fract(h*17.+uT*.09);vec2 f=fract(p)-.5-(vec2(h,fract(h*7.))-.5)*.5;f.y+=(k-.5)*.16;float r=length(f*vec2(1.,.8));float R=.17*fract(h*3.)*step(.62,h)*smoothstep(0.,.05,k)*smoothstep(1.,.6,k);return r<R?f/R*(r/R)*.030:vec2(0.);}
void main(){vec2 q=v;if(uRain>.1)q+=(drops(v*vec2(asp,1.),5.)+drops(v*vec2(asp,1.)+3.7,9.)*.7)*uRain;vec3 c=texture2D(t,q).rgb+texture2D(a,q).rgb*.55+texture2D(b,q).rgb*.75;
c*=1.55;float g=dot(v-.5,v-.5);c*=1.-g*.95;c=aces(c);c=pow(c,vec3(1./2.2));float n=fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.022;c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.75,.8,.9),dead);gl_FragColor=vec4(c,1.);}`);
const pass=(m,to)=>{qm.material=m;ren.setRenderTarget(to);ren.render(qs,qc)};
function resize(){const w=innerWidth,h=innerHeight;if(w<2||h<2)return;W=w;H=h;const q=S.q==='bassa'?.55:S.q==='alta'?1:scale;PR=Math.min(devicePixelRatio||1,S.q==='alta'?2.5:2)*q;ren.setPixelRatio(PR);ren.setSize(w,h,false);const x=Math.max(2,Math.floor(w*PR)),y=Math.max(2,Math.floor(h*PR));
  [RT,B1,B2,C1,C2].forEach(r=>r&&r.dispose());const ty=HDR?T.HalfFloatType:T.UnsignedByteType,o={type:ty,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter};
  RT=GL2&&S.q!=='bassa'?new T.WebGLMultisampleRenderTarget(x,y,Object.assign({stencilBuffer:true},o)):new T.WebGLRenderTarget(x,y,Object.assign({stencilBuffer:true},o));if(RT.samples)RT.samples=4;
  const s=(d)=>new T.WebGLRenderTarget(Math.max(2,x/d|0),Math.max(2,y/d|0),Object.assign({depthBuffer:false},o));B1=s(4);B2=s(4);C1=s(16);C2=s(16);mBr.uniforms.px.value.set(1/x,1/y);mOut.uniforms.asp.value=w/h;
  cam.aspect=w/h;cam.updateProjectionMatrix();u.uPx.value=y/(2*Math.tan(cam.fov*D2R/2));const ov=$('ov'),d=Math.min(devicePixelRatio||1,2);ov.width=w*d;ov.height=h*d;ov.d=d}
addEventListener('resize',resize);
function render(){ren.setRenderTarget(RT);ren.render(scene,cam);mBr.uniforms.t.value=RT.texture;pass(mBr,B1);const bl=(a,b,n)=>{for(let i=0;i<n;i++){mBl.uniforms.t.value=a.texture;mBl.uniforms.d.value.set((1+i)/a.width,0);pass(mBl,b);mBl.uniforms.t.value=b.texture;mBl.uniforms.d.value.set(0,(1+i)/a.height);pass(mBl,a)}};bl(B1,B2,2);mBl.uniforms.t.value=B1.texture;mBl.uniforms.d.value.set(1/B1.width,1/B1.height);pass(mBl,C1);bl(C1,C2,2);
  mOut.uniforms.t.value=RT.texture;mOut.uniforms.a.value=B1.texture;mOut.uniforms.b.value=C1.texture;pass(mOut,null)}

// ---------------------------------------------------------------- PARTITA
let G=null,mode='menu',paused=false,selN=0,dead=0;
function plan(fi,n){const inf=n===5,L=NOTTI[inf?2:n];return{inf,tot:inf?1e9:6+2*n+Math.floor(fi*.6),gap:13-Math.min(n,4)*1.250-fi*.25,dec:1/(25-Math.min(n,4)*2.6-fi*.4),L}}
function setEnv(L){env.sea=L.sea;env.fog=L.fog;env.rain=L.rain;env.storm=L.storm;env.cloud=L.cloud}
function layout(fi,n){if(reefG)drop(reefG);reefG=new T.Group();scene.add(reefG);reefs=[];const side=(fi+n)%2?-1:1;
  const gx=side*172,gz=-34;gate={side,x:gx,z:gz,p:[[gx-34,gz],[gx+34,gz]]};
  let k=0;const want=5+Math.min(3,Math.floor((n+fi*.4)/1.500));while(reefs.length<want&&k++<900){const a=rnd(-1.05,1.05),d=rnd(165,400),x=Math.sin(a)*d,z=-Math.cos(a)*d,r=rnd(13,20);if(Math.hypot(x-gx,z-gz)<125||Math.abs(x-gx)<55&&z>-230||reefs.some(q=>Math.hypot(q.x-x,q.z-z)<92))continue;reefs.push({x,z,r})}
  reefs.forEach((r,i)=>{const m=terrain({R:r.r*1.05,g:rnd(8,14),reef:1,seed:i*3.7+fi*11+n});m.position.set(r.x,0,r.z);reefG.add(m)});
  gate.p.forEach((q,i)=>{const m=terrain({R:12,g:4,reef:0,pad:4,seed:i+40});m.position.set(q[0],0,q[1]);reefG.add(m);const g=new T.Group(),c=std(i^(side>0)?0x8f1d16:0x1c6b3a,.6),red=i^(side>0)?1:0;g.add(cyl(1.300,1.700,9,14,c,0,8,0),cyl(2,2,.3,14,WHITE,0,12.600,0),cyl(.8,.8,1.700,12,GLASS,0,13.600,0),cyl(1.100,.9,.5,12,c,0,14.700,0),cyl(1.550,1.600,2,14,WHITE,0,7.500,0));rail(g,1.900,12.700,10);const b=bake(g);b.position.set(q[0],0,q[1]);reefG.add(b,lights([[q[0],13.600,q[1],red?0xff2a14:0x20ff6a,19,2.200,2.600+i*.5]]))});bakeMask()}
const NAMES=['Santa Rita','Aurora','Stella Maris','Nettuno','Vento di Levante','Gabbiano','Ausonia','San Marco','Perla','Libeccio','Città di Lerici','Tramontana','Calipso','Maria Grazia','Orione','Leonessa','Alba Chiara','Sirena'];
function start(n){audio();selN=n;const fi=S.far;layout(fi,n);const p=plan(fi,n);setEnv(p.L);G={fi,n,p,t:0,ships:[],out:0,next:1.500,saved:0,wreck:0,co:0,combo:0,energy:1,horn:0,rk:1+U('razzi'),foc:0,ev:{fuga:0,zat:0,blk:0},blackAt:n>=3?rnd(35,70):1e9,black:0,tut:!S.tut?1:0,end:0,extra:0};
  Object.assign(lamp,{want:0,yaw:0,range:430+U('lente')*38,on:1});mode='play';paused=false;scene.fog.density=env.fog;$('menu').classList.add('hide');$('hud').classList.remove('hide');$('black').classList.add('hide');closeD();hud();
  if(!G.tut)say(p.inf?'Resisti il più a lungo possibile':'Il porto è a '+(gate.side>0?'destra':'sinistra')+', tra la luce verde e la rossa');stormT=rnd(4,8)}
function spawn(k){const K=KIND[k],a=k==='fuga'?-gate.side*1.150:k==='zattera'?rnd(-.7,.7):clamp(rnd(-1,.75)*gate.side,-1,1),d=k==='zattera'?rnd(210,330):k==='fuga'?rnd(250,340):570;let x=Math.sin(a)*d,z=-Math.cos(a)*d;if(k==='zattera'){for(let i=0;i<30&&reefs.some(r=>Math.hypot(r.x-x,r.z-z)<r.r+25);i++){const b=rnd(-.8,.8),e=rnd(210,330);x=Math.sin(b)*e;z=-Math.cos(b)*e}}
  const m=shipModel(k);const s={k,K,x,z,m,or:k==='fuga'||k==='zattera'?0:.72,wp:0,st:'ok',t:0,roll:0,nm:NAMES[Math.floor(Math.random()*NAMES.length)],hd:0};s.hd=k==='fuga'?Math.atan2(gate.side*700-x,0):Math.atan2(gate.x-x,-(gate.z-90-z));G.ships.push(s);return s}
const special=s=>s.k==='fuga'||s.k==='zattera';
function kindFor(){const l=['pesca','pesca','vela'],n=G.n+G.fi*.3+(G.p.inf?G.t/60:0);if(n>=.6||G.out>2)l.push('traghetto');if(n>=1)l.push('cargo');if(n>=2)l.push('petroliera');return l[Math.floor(Math.random()*l.length)]}
function avoid(s,tx,tz){const dx=tx-s.x,dz=tz-s.z,D=Math.hypot(dx,dz),ux=dx/D,uz=dz/D;let best=null,bd=1e9;const ob=reefs.concat([{x:0,z:0,r:isl.userData.mr||(isl.userData.mr=Math.max(...[-1.500,-1,-.5,0,.5,1,1.500].map(isl.userData.edge)))}]);
  for(const o of ob){const ox=o.x-s.x,oz=o.z-s.z,al=ox*ux+oz*uz,la=ox*uz-oz*ux,R=o.r+13+s.K.L*.24;if(al>-6&&al<Math.min(D,190)&&Math.abs(la)<R&&al<bd){bd=al;best={o,R,la}}}
  if(best){const sg=best.la>0?-1:1,R=best.R+7;tx=best.o.x+uz*sg*R;tz=best.o.z-ux*sg*R}return Math.atan2(tx-s.x,-(tz-s.z))}
function crash(s,r){s.st='sink';s.t=0;s.side=Math.random()<.5?-1:1;SFX.crash();spray(s.x,2,s.z,26,13);G.combo=0;G.wreck++;shake=1;say(s.K.n+' «'+s.nm+'» contro gli scogli!','bad');if(navigator.vibrate)try{navigator.vibrate(180)}catch(e){}if(G.wreck>=3)G.end=2.800;hud()}
function pay(v,s,txt){G.co+=v;floats.push({x:s.x,y:22,z:s.z,t:0,s:'+'+v});say(txt,'ok');SFX.bell();hud()}
let floats=[],shake=0;
function step(dt){// logica di gioco, indipendente dal disegno
  G.t+=dt;const p=G.p,inf=p.inf;if(inf){const k=Math.min(1,G.t/260);env.sea=lerp(.6,1.8,k);env.rain=clamp((k-.15)*1.500,0,1);env.storm=sst(.4,.9,k);env.cloud=lerp(.45,1,k);env.fog=lerp(.0011,.0016,k);scene.fog.density=env.fog}
  const gap=inf?Math.max(5,12-G.t/45):p.gap,dec=(inf?1/(24-Math.min(9,G.t/45)):p.dec)*(1-.07*U('radio'));
  // rotazione e comandi
  const v=(62+U('motore')*15)*D2R*(lamp.on?1:.6);lamp.yaw+=clamp((lamp.want-lamp.yaw)*7*dt,-v*dt,v*dt);
  const foc=G.foc&&G.energy>0&&lamp.on;if(foc){G.energy-=dt/(5+U('batteria')*1.300);if(G.energy<=0){G.energy=0;G.foc=0}}else if(!G.foc)G.energy=Math.min(1,G.energy+dt/13);G.fx=foc;G.horn=Math.max(0,G.horn-dt);
  lamp.half=lerp(lamp.half,foc?.052:.078,Math.min(1,dt*7));lamp.I=lerp(lamp.I,lamp.on?(foc?2.300:1)*(1+U('lampada')*.07):0,Math.min(1,dt*(lamp.on?4:12)));
  // arrivi
  const T1=G.tut===1;if(!G.end&&G.out<p.tot&&!T1){G.next-=dt;if(G.next<=0){spawn(G.out===0?'pesca':kindFor());G.out++;G.next=gap*rnd(.8,1.200)*(G.out===1?1.2:1);if(G.tut===2)G.next=16}}
  const has=k=>G.ships.some(s=>s.k===k);if((G.n>=1&&!G.ev.fuga&&G.t>28)||(inf&&G.t>40+G.ev.fuga*75)){if(!has('fuga')){G.ev.fuga++;spawn('fuga');say('Motoscafo senza luci da '+(gate.side>0?'sinistra':'destra')+'! Tienilo nel fascio per farlo fermare')}}
  if((G.n>=2&&!G.ev.zat&&G.t>52)||(inf&&G.t>70+G.ev.zat*85)){if(!has('zattera')){G.ev.zat++;spawn('zattera');say('Naufraghi in mare! Illumina la luce arancione finché arrivano i soccorsi')}}
  if(G.t>G.blackAt||(inf&&G.t>G.nb)){G.blackAt=1e9;G.nb=G.t+rnd(70,110);if(!(inf&&G.t<60)){G.black=6;lamp.on=0;G.foc=0;$('black').classList.remove('hide');say('Il generatore si è fermato','bad');SFX.bad()}}if(inf&&!G.nb)G.nb=95;
  if(flare){flare.t+=dt;if(flare.t>7.500)flare=null}
  const rg=lamp.range*(foc?1.350:1);
  for(const s of G.ships){const d=Math.hypot(s.x,s.z),a=Math.atan2(s.x,-s.z);s.a=a;s.d=d;s.t+=dt;
    s.lit=lamp.on&&s.st==='ok'&&d<rg&&Math.abs(angD(a,lamp.yaw))<lamp.half*.92+s.K.L*.3/d;
    if(s.st==='sink'){s.x+=Math.sin(s.hd)*dt*2/(1+s.t);if(s.t<5&&Math.random()<dt*7)spray(s.x,1,s.z,3,6);if(s.t>11)s.gone=1;continue}
    if(s.st==='safe'){s.or=1;if(s.t>13)s.gone=1}
    if(s.k==='zattera'){if(s.lit)s.or+=dt/2.800*(foc?1.700:1);if(s.or>=1){s.gone=1;G.saved++;pay(s.K.co,s,'Naufraghi salvati!')}else if(s.t>40){s.gone=1;say('La zattera è sparita tra le onde','bad');SFX.bad()}continue}
    if(s.k==='fuga'){if(s.lit)s.or+=dt/2.400*(foc?1.700:1);if(s.or>=1){s.gone=1;pay(s.K.co,s,'La Guardia Costiera ha fermato i contrabbandieri')}else{const h=avoid(s,gate.side*900,s.z-10);s.hd+=clamp(angD(h,s.hd),-.9*dt,.9*dt);if(Math.abs(a)>1.750&&s.t>6){s.gone=1;say('I contrabbandieri sono scappati')}}}
    else if(s.st==='ok'){const c=(.6+U('lampada')*.09)*(foc?2.100:1);if(s.lit){s.or=Math.min(1,s.or+c*dt);if(!s.seen){s.seen=1}}else if(flare)s.or=Math.min(1,s.or+.3*dt);else s.or=Math.max(0,s.or-dec*dt);
      if(s.or<=0&&!s.lost){s.lost=1;say(s.K.n+' «'+s.nm+'» ha perso la rotta!','bad');SFX.bad()}if(s.lost&&s.or>.28){s.lost=0;SFX.ship()}}
    if(s.k!=='fuga'){let h;if(s.lost){let b=null,bd=1e9;for(const r of reefs){const q=Math.hypot(r.x-s.x,r.z-s.z);if(q<bd){bd=q;b=r}}if(d<bd+30)b={x:0,z:0};h=Math.atan2(b.x-s.x,-(b.z-s.z));s.hd+=clamp(angD(h,s.hd),-.22*dt,.22*dt)}
      else{if(s.wp===0&&(Math.hypot(gate.x-s.x,gate.z-78-s.z)<34||(Math.abs(s.x-gate.x)<24&&s.z>gate.z-110)))s.wp=1;if(s.wp===0)h=avoid(s,gate.x,gate.z-78);else if(s.wp===1){h=Math.atan2(gate.x-s.x,-(gate.z+6-s.z));if(s.z>gate.z-4){s.wp=2;s.st='safe';s.t=0;G.saved++;G.combo++;const b=1+Math.min(5,G.combo-1)*.1;pay(Math.round(s.K.co*b/5)*5,s,s.K.n+' «'+s.nm+'» in porto'+(G.combo>2?': '+G.combo+' di fila':''));if(G.tut===2){G.tut=0;S.tut=1;save();G.next=Math.min(G.next,3)}}}else h=Math.atan2(gate.x+gate.side*140-s.x,-(gate.z+150-s.z));s.hd+=clamp(angD(h,s.hd),-.62*dt,.62*dt)}}
    const sp0=s.K.sp*(s.lost?.8:1);s.x+=Math.sin(s.hd)*sp0*dt;s.z-=Math.cos(s.hd)*sp0*dt;
    if(s.st==='ok'){for(const r of reefs)if(Math.hypot(r.x-s.x,r.z-s.z)<r.r*.86+s.K.L*.14){if(s.k==='fuga'){s.gone=1;break}crash(s,r);break}if(s.st==='ok'&&s.k!=='fuga'&&s.lost&&d<isl.userData.edge(a)+s.K.L*.2)crash(s)}
  }
  G.ships=G.ships.filter(s=>{if(s.gone){scene.remove(s.m);s.m.lt.geometry.dispose();s.m.lt.material.dispose()}return!s.gone});
  if(!G.end&&!inf&&G.out>=p.tot&&!G.ships.some(s=>s.st==='ok'&&s.k!=='fuga'))G.end=2.400;
  if(G.end){G.end-=dt;if(G.end<=0)finish()}
  if(G.tut===1){tut('Trascina il dito a destra o a sinistra per ruotare il fascio');if(Math.abs(lamp.yaw)>.35)G.tut=2}
  else if(G.tut===2){const s=G.ships[0];if(!s)tut('Bene! Ora aspetta la prima nave');else if(s.st==='ok')tut(s.d>lamp.range?'Sta arrivando un peschereccio: gira il fascio verso di lui':s.or<.7&&!s.ok1?'Tieni la nave nella luce finché il cerchio diventa pieno':(s.ok1=1,'Perfetto. Al buio perde la rotta: illuminala ogni tanto, fino al porto'))}
}
let tutS='';function tut(t){if(tutS!==t){tutS=t;say(t,'',99)}}
let sayT=0;function say(t,c='',d=3.800){if(d<90)tutS='';const e=$('say');e.textContent=t;e.className='on '+c;sayT=d}
const setT=(i,t)=>{const e=$(i);if(e.textContent!==t)e.textContent=t};
function hud(){setT('hS',G.p.inf?''+G.saved:G.saved+'/'+Math.max(G.p.tot,G.saved));setT('hW',G.wreck+'/3');setT('hC',''+G.co);setT('aRn','Razzo '+G.rk);$('aR').classList.toggle('off',!G.rk)}
const st3=n=>'<b>'+'★'.repeat(n)+'</b>'+'★'.repeat(3-n);
function clearG(){if(G)G.ships.forEach(s=>scene.remove(s.m));G=null;flare=null;floats=[]}
function finish(){const g=G,f=FARI[g.fi],win=g.wreck<3,s=win&&!g.p.inf?3-g.wreck:0;let co=g.co+(s*40),rec='';mode='end';lamp.on=1;
  if(g.p.inf){const o=S.rec[f.id]||0;rec=g.saved>o?'Nuovo record!':'Record: '+o+' navi';S.rec[f.id]=Math.max(o,g.saved)}else if(s>stars(f.id,g.n))S.st[f.id+g.n]=s;S.co+=co;save();$('hud').classList.add('hide');
  const nx=win&&g.n<4;dlg(`<h2>${g.p.inf?'La notte è finita':win?'È l’alba. Notte superata':'Troppi naufragi'}</h2>${g.p.inf?`<p>Hai guidato in salvo <b>${g.saved}</b> navi. ${rec}</p>`:win?`<div class="stars">${st3(s)}</div>`:'<p>Con tre navi perse la notte finisce. Non lasciare nessuna nave al buio troppo a lungo.</p>'}<p>In salvo ${g.saved}, naufragi ${g.wreck}. Guadagno: ${co} corone${s?` (${s*40} per le stelle)`:''}.</p><p>Grado: ${grado()}</p>
  <div class="row">${nx?'<button class="b go" data-a="next">Notte successiva</button>':''}<button class="b ${nx?'':'go'}" data-a="again">Riprova</button><button class="b" data-a="shop">Officina</button><button class="b" data-a="menu">Scegli il faro</button></div>`)}
function toMenu(){clearG();if(reefG){drop(reefG);reefG=null}reefs=[];gate=null;mode='menu';paused=false;lamp.on=1;$('hud').classList.add('hide');$('menu').classList.remove('hide');closeD();setHouse(S.far);bakeMask();menu()}

// ---------------------------------------------------------------- INTERFACCIA
const dlg=h=>{$('box').innerHTML=h;$('dlg').classList.remove('hide');$('box').scrollTop=0},closeD=()=>$('dlg').classList.add('hide');
const open=(f,n)=>n===0||(n===5?stars(f,2)>0:stars(f,n-1)>0);
function menu(){const f=FARI[S.far];if(!open(f.id,selN))selN=0;$('mTot').textContent=S.co+' corone, '+totStars()+' ★';$('info').innerHTML=`<h1>${f.n}</h1><div class="pl">${f.p}</div><p>${f.d}</p>`;
  $('nights').innerHTML=NOTTI.map((n,i)=>`<button class="n ${i===selN?'sel':''}" data-n="${i}" ${open(f.id,i)?'':'disabled'}><span>${i+1}. ${n.n}</span><small class="st">${st3(stars(f.id,i))}</small></button>`).join('')+`<button class="n ${selN===5?'sel':''}" data-n="5" ${open(f.id,5)?'':'disabled'}><span>Notte infinita</span><small>${open(f.id,5)?'record '+(S.rec[f.id]||0):'dopo la 3'}</small></button>`;
  $('strip').innerHTML=FARI.map((q,i)=>`<button data-f="${i}" class="${i===S.far?'sel':''}">${q.s}</button>`).join('');setEnv(NOTTI[selN===5?4:selN]);scene.fog.density=env.fog*.7}
$('strip').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;audio();S.far=+b.dataset.f;selN=0;while(selN<4&&stars(FARI[S.far].id,selN))selN++;save();const x=$('strip').scrollLeft;setHouse(S.far);menu();$('strip').scrollLeft=x};
$('nights').onclick=e=>{const b=e.target.closest('[data-n]');if(!b||b.disabled)return;audio();selN=+b.dataset.n;menu()};
$('play').onclick=()=>start(selN);
const HOW=`<h2>Come si gioca</h2><p>Sei il guardiano del faro. Di notte le navi attraversano gli scogli per entrare in porto, e l’unica cosa che vedono è la tua luce.</p><ul><li><b>Trascina</b> per girare il fascio, oppure <b>tocca</b> una nave o una freccia per puntarla.</li><li>Il cerchio sopra ogni nave dice quanto conosce la rotta. Si riempie nella luce e si svuota al buio. Quando è vuoto la nave va verso gli scogli.</li><li><b>Concentra</b> (tieni premuto): luce più forte e lontana, ma consuma energia.</li><li><b>Sirena</b>: aiuta un po’ tutte le navi insieme. <b>Razzo</b>: illumina tutto il mare per qualche secondo.</li><li>Con 3 naufragi la notte finisce. Senza naufragi ottieni 3 stelle.</li></ul>`;
$('bHow').onclick=()=>{audio();dlg(HOW+'<div class="row"><button class="b go" data-a="x">Ho capito</button></div>')};
const shop=()=>dlg(`<h2>Officina del faro</h2><p>Hai ${S.co} corone. I miglioramenti valgono per tutti i fari.</p>${UP.map(([k,n,d])=>{const l=U(k),m=upMax(k),c=upCost(l);return`<div class="up"><div><b>${n}</b><span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<l?'f':''}"></i>`).join('')}</span><small>${d}</small></div><button class="b" data-u="${k}" ${l>=m||S.co<c?'disabled':''}>${l>=m?'Al massimo':c+' corone'}</button></div>`}).join('')}<div class="row"><button class="b go" data-a="${mode==='end'?'menu':'x'}">Chiudi</button></div>`);
$('bUp').onclick=()=>{audio();shop()};
const opts=()=>dlg(`<h2>${mode==='play'?'Pausa':'Opzioni'}</h2><div class="row"><button class="b" data-a="snd">Suoni: ${S.snd?'accesi':'spenti'}</button><button class="b" data-a="q">Grafica: ${S.q}</button><button class="b" data-a="fs">Schermo intero</button></div><p>Se il gioco va a scatti, scegli grafica bassa.</p><div class="row">${mode==='play'?'<button class="b go" data-a="res">Riprendi</button><button class="b" data-a="again">Ricomincia</button><button class="b" data-a="menu">Esci</button>':'<button class="b go" data-a="x">Chiudi</button>'}</div>`);
$('bSet').onclick=()=>{audio();opts()};const pause=()=>{if(mode==='play'&&!paused){paused=true;if(G)G.foc=0;opts()}};$('pause').onclick=pause;
$('box').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();if(b.dataset.u){const k=b.dataset.u,c=upCost(U(k));if(S.co>=c&&U(k)<upMax(k)){S.co-=c;S.up[k]=U(k)+1;save();SFX.bell();const y=$('box').scrollTop;shop();$('box').scrollTop=y;$('mTot').textContent=S.co+' corone, '+totStars()+' ★'}return}
  const a=b.dataset.a,n=G?G.n:selN;if(a==='x')closeD();if(a==='res'){paused=false;closeD()}if(a==='menu')toMenu();if(a==='again'){clearG();start(n)}if(a==='next'){clearG();start(n+1)}if(a==='shop')shop();
  if(a==='snd'){S.snd=S.snd?0:1;save();if(S.snd)audio();opts()}if(a==='q'){S.q={auto:'alta',alta:'bassa',bassa:'auto'}[S.q];scale=1;save();resize();opts()}if(a==='fs'){try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();if(p&&p.then)p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}};
$('eye').onclick=()=>{S.view=S.view?0:1;save()};
$('black').onclick=()=>{if(!G||!G.black)return;G.black--;SFX.click();if(!G.black){lamp.on=1;$('black').classList.add('hide');say('Lampada accesa!','ok')}else $('black').innerHTML='Riavvia il generatore<br>ancora '+G.black};
$('aH').onclick=()=>{if(mode!=='play'||paused||G.horn>0)return;G.horn=26-U('sirena')*2.800;G.hornM=G.horn;SFX.horn();G.ships.forEach(s=>{if(s.st==='ok'&&!special(s))s.or=Math.min(1,s.or+.34)});say('La sirena riporta le navi verso la rotta')};
$('aR').onclick=()=>{if(mode!=='play'||paused||!G.rk||flare)return;G.rk--;fireFlare();hud()};
{const b=$('aF'),on=e=>{e.preventDefault();if(G&&lamp.on&&G.energy>.08)G.foc=1},off=()=>{if(G)G.foc=0};b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch(_){}on(e)});['pointerup','pointercancel','lostpointercapture'].forEach(k=>b.addEventListener(k,off));b.oncontextmenu=e=>e.preventDefault()}
let drag=null;const cv=$('c'),LIM=1.780;
cv.addEventListener('pointerdown',e=>{audio();if(mode==='play')drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,t:performance.now(),m:0};else if(mode==='menu')drag={id:e.pointerId,x:e.clientX,x0:e.clientX,m:0}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;drag.x=e.clientX;drag.m+=Math.abs(dx);if(mode==='play'&&G&&!paused){if(drag.m>6)lamp.want=clamp(lamp.want+dx/W*2.500,-LIM,LIM)}else if(mode==='menu')orb+=dx/W*-3});
const upP=e=>{if(!drag||e.pointerId!==drag.id)return;if(mode==='play'&&G&&!paused&&drag.m<=8){const hit=marks.map(m=>[Math.hypot(m.x-e.clientX,m.y-e.clientY),m]).sort((a,b)=>a[0]-b[0])[0];if(hit&&hit[0]<58)lamp.want=clamp(hit[1].a,-LIM,LIM);else{const hf=Math.atan(Math.tan(cam.fov*D2R/2)*cam.aspect);lamp.want=clamp(lamp.yaw+Math.atan((e.clientX/W*2-1)*Math.tan(hf)),-LIM,LIM)}}drag=null};addEventListener('pointerup',upP);addEventListener('pointercancel',upP);
const keys={};addEventListener('keydown',e=>{keys[e.key]=1;if(mode!=='play')return;if(e.key===' '&&!e.repeat){e.preventDefault();if(G.black)$('black').click();else if(G.energy>.08)G.foc=1}if(e.key==='s'||e.key==='S')$('aH').click();if(e.key==='r'||e.key==='R')$('aR').click();if(e.key==='Escape')paused?(paused=false,closeD()):pause()});addEventListener('keyup',e=>{keys[e.key]=0;if(e.key===' '&&G)G.foc=0});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(AC)AC.suspend()}else if(AC&&S.snd)AC.resume()});

// ---------------------------------------------------------------- DISEGNO
let marks=[],orb=.5,last=performance.now(),fT=[],camYaw=0;const tmp=new V3(),o2={};
const colr=v=>v>.55?'#6fd8a0':v>.28?'#ffc04d':'#ff5b4a';
function overlay(){const ov=$('ov'),c=ov.getContext('2d'),d=ov.d;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);marks=[];if(mode!=='play'||!G)return;const bl=Math.sin(env.t*9)>-.2;
  for(const s of G.ships){if(s.st!=='ok')continue;if(s.k==='fuga'&&!s.lit&&s.or<=0)continue;tmp.set(s.x,(s.m.position.y||0)+KIND[s.k].L*.24+13,s.z).project(cam);const vis=tmp.z<1&&Math.abs(tmp.x)<.93&&Math.abs(tmp.y)<1;const sp1=special(s),col=sp1?'#fff':colr(s.or);
    if(vis){const x=(tmp.x+1)/2*W,y=clamp((1-tmp.y)/2*H,64,H);marks.push({x,y:y+12,a:s.a});c.lineWidth=5;c.strokeStyle='rgba(4,9,14,.65)';c.beginPath();c.arc(x,y,9,0,TAU);c.stroke();if(s.lost&&!bl)continue;c.lineWidth=3;c.strokeStyle=col;c.beginPath();c.arc(x,y,9,-Math.PI/2,-Math.PI/2+TAU*Math.max(.04,s.or));c.stroke();if(s.lost){c.fillStyle=col;c.font='700 15px Barlow Condensed,Arial';c.textAlign='center';c.fillText('!',x,y+5)}}
    else{const r=angD(s.a,lamp.yaw)>0,x=r?W-26:26;let y=H*.40;while(marks.some(m=>m.e===r&&Math.abs(m.y-y)<34))y+=36;marks.push({x,y,a:s.a,e:r});if(s.lost&&!bl)continue;c.fillStyle=col;c.strokeStyle='rgba(4,9,14,.8)';c.lineWidth=2;c.beginPath();const q=r?1:-1;c.moveTo(x+q*12,y);c.lineTo(x-q*8,y-11);c.lineTo(x-q*3,y);c.lineTo(x-q*8,y+11);c.closePath();c.stroke();c.fill()}}
  c.textAlign='center';for(const f of floats){tmp.set(f.x,f.y+f.t*14,f.z).project(cam);if(tmp.z<1){c.globalAlpha=1-f.t/1.800;c.font='700 24px Barlow Condensed,Arial';c.fillStyle='#ffd98a';c.shadowColor='#000';c.shadowBlur=6;c.fillText(f.s,(tmp.x+1)/2*W,(1-tmp.y)/2*H);c.shadowBlur=0;c.globalAlpha=1}}
  // bussola del porto
  tmp.set(gate.x,26,gate.z).project(cam);if(tmp.z<1&&Math.abs(tmp.x)<1){c.font='600 15px Barlow Condensed,Arial';c.fillStyle='rgba(238,243,244,.85)';c.shadowColor='#000';c.shadowBlur=5;c.fillText('Porto',(tmp.x+1)/2*W,(1-tmp.y)/2*H);c.shadowBlur=0}
  // radar
  const R=$('radar'),rw=R.clientWidth,rd=Math.min(devicePixelRatio||1,2);if(R.width!==Math.round(rw*rd)){R.width=R.height=Math.round(rw*rd)}const g=R.getContext('2d');g.setTransform(rd,0,0,rd,0,0);g.clearRect(0,0,rw,rw);const cx=rw/2,cy=rw*.76,k=rw*.74/600;g.save();g.beginPath();g.arc(rw/2,rw/2,rw/2-1,0,TAU);g.fillStyle='rgba(6,20,24,.78)';g.fill();g.clip();g.strokeStyle='rgba(140,200,190,.2)';g.lineWidth=1;for(const r of[200,400,600]){g.beginPath();g.arc(cx,cy,r*k,0,TAU);g.stroke()}
  g.fillStyle='rgba(255,217,138,.34)';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,lamp.range*(G.fx?1.350:1)*k,lamp.yaw-Math.PI/2-lamp.half*1.2,lamp.yaw-Math.PI/2+lamp.half*1.2);if(lamp.on)g.fill();
  g.fillStyle='#8a9aa0';for(const r of reefs){g.beginPath();g.arc(cx+r.x*k,cy+r.z*k,Math.max(2,r.r*k),0,TAU);g.fill()}g.fillStyle='#ff5b4a';const p0=gate.p[gate.side>0?0:1],p1=gate.p[gate.side>0?1:0];g.fillStyle=gate.side>0?'#2fe07a':'#2fe07a';g.fillRect(cx+gate.p[0][0]*k-1.500,cy+gate.p[0][1]*k-1.500,3,3);g.fillRect(cx+gate.p[1][0]*k-1.500,cy+gate.p[1][1]*k-1.500,3,3);g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,2.200,0,TAU);g.fill();
  for(const s of G.ships){if(s.k==='fuga'&&!s.lit||s.st==='sink')continue;if(s.lost&&!bl)continue;g.fillStyle=special(s)?'#ff9a3c':colr(s.or);g.beginPath();g.arc(cx+s.x*k,cy+s.z*k,2.600,0,TAU);g.fill()}g.restore();g.strokeStyle='rgba(190,215,225,.3)';g.beginPath();g.arc(rw/2,rw/2,rw/2-1,0,TAU);g.stroke();
  $('aF').firstElementChild.style.setProperty('--p',G.energy.toFixed(3));$('aF').classList.toggle('on',!!G.fx);$('aH').firstElementChild.style.setProperty('--p',(1-G.horn/(G.hornM||1)).toFixed(3));$('aH').classList.toggle('off',G.horn>0)}
function place(dt){// posa navi, luci e camera
  const t=env.t;let i=0;const sh=u.uSh.value,sl=u.uSL.value;
  if(G)for(const s of G.ships){const y=waveH(s.x,s.z,t,o2),big=Math.min(1,26/s.K.L),f=Math.sin(s.hd),q=-Math.cos(s.hd);const pi=(o2.dx*f+o2.dz*q)*big,ro=(o2.dx*-q+o2.dz*f)*big;let sy=y*lerp(.35,1,big),rz=-ro*1.200+Math.sin(t*.9+s.x)*.03*env.sea,rx=pi*.9;if(s.st==='sink'){const k=sst(0,9,s.t);sy-=k*(s.K.L*.22+9);rz+=s.side*k*1.050;rx+=k*.38;s.m.lt.material.uniforms.uOn.value=s.t<3?(Math.random()>.3?1:.1):0}
    s.m.position.set(s.x,sy,s.z);s.m.rotation.set(rx,-s.hd,rz,'YXZ');let on=1;if(s.st==='safe'){on=1-sst(9,12.500,s.t);s.m.lt.material.uniforms.uOn.value=on;if(s.t>12)s.m.visible=false}
    if(s.st==='sink')on=0;if(i<10){sh[i].set(s.x,s.z,s.hd,s.st==='sink'?.01:s.k==='zattera'?.01:s.K.L);sl[i]=s.k==='fuga'?0:on*Math.min(1.500,.6+s.K.L/90);i++}}
  for(;i<10;i++)sh[i].set(0,9e3,0,1);
  // puntamento verticale automatico verso la nave più bisognosa vicino al fascio
  let dd=390;if(G){let b=9;for(const s of G.ships)if(s.st==='ok'){const q=Math.abs(angD(s.a||0,lamp.yaw));if(q<.2&&q+s.or*.05<b){b=q+s.or*.05;dd=clamp(s.d||390,95,620)}}}
  lamp.pitch=lerp(lamp.pitch,mode==='play'||mode==='end'?-Math.atan((lamp.h-4)/dd):-.035,Math.min(1,dt*4));
  const cp=Math.cos(lamp.pitch);lamp.dir.set(Math.sin(lamp.yaw)*cp,Math.sin(lamp.pitch),-Math.cos(lamp.yaw)*cp);
  u.uHalf.value=lamp.half;u.uBI.value=lamp.I;u.uRange.value=lamp.range*(G&&G.fx?1.350:1);beamM.uniforms.uDen.value=.62+env.rain*.35+env.fog*230;beamM.uniforms.uLen.value=mode==='menu'?1300:950;beam.visible=lamp.I>.02;
  spot.position.copy(lamp.pos).addScaledVector(lamp.dir,2.8);spot.target.position.copy(lamp.pos).addScaledVector(lamp.dir,200);spot.intensity=3.4*lamp.I;spot.angle=lamp.half*1.500;near.intensity=.8*lamp.I;house.lens.rotation.y=-lamp.yaw;house.lens.children.forEach(c=>{if(c.material.isMeshBasicMaterial)c.visible=lamp.I>.1});
  const fl=u.uFl.value;if(flare){const k=flare.t,up=sst(0,1.200,k),y=lerp(lamp.h,190,up)-Math.max(0,k-1.200)*7,I=(k<1.200?.25:1)*(1-sst(6,7.500,k))*(.9+.1*Math.random());const x=lerp(0,flare.x,up)+k*2,z=lerp(0,flare.z,up);fl.set(x,y,z,I*1.700);flareL.position.set(x,y,z);flareL.intensity=I*5;flarePt.visible=true;flarePt.position.set(x,y,z);flarePt.material.uniforms.uOn.value=I*1.500}else{fl.w=0;flareL.intensity=0;flarePt.visible=false}
  u.uT.value=t;u.uSea.value=env.sea;u.uFog.value=scene.fog.density;u.uCloud.value=env.cloud;u.uFlash.value=env.flash;u.uRain.value=env.rain;scene.rain.visible=env.rain>.02;bolt.intensity=env.flash*1.500;moon.intensity=.34*(1.1-env.cloud*.65);scene.fog.color.copy(HOR).addScalar(env.flash*.05);
  // camera
  shake=Math.max(0,shake-dt*1.500);if(house.statue)house.statue.visible=mode==='menu';
  if(mode==='menu'){orb+=dt*.035;const f=house.f,top=lamp.h,R=house.f.land?Math.max(118,top*2.05):Math.max(88,top*1.9),a=Math.sin(orb*.7)*.85;cam.fov=42;const cx=Math.sin(a)*R,cz=-Math.cos(a)*R;cam.position.set(cx,Math.max(8,top*.17)+waveH(cx,cz,t)*.25,cz);cam.lookAt(0,top*.47,0)}
  else{camYaw=lamp.yaw;const s=Math.sin(camYaw),c=-Math.cos(camYaw);cam.fov=50;if(S.view){cam.position.set(s*3.600,lamp.h+1.900,c*3.600);cam.lookAt(s*200,lamp.h+1.900-34,c*200)}else{cam.position.set(-s*25,lamp.h+19,-c*25);cam.lookAt(s*200,lamp.h+19-52,c*200)}
    const sw=.0012*env.sea;cam.rotateZ(Math.sin(t*.7)*sw+(Math.random()-.5)*shake*.02);cam.rotateX((Math.random()-.5)*shake*.02)}
  cam.updateProjectionMatrix();sky.position.copy(cam.position);dead=lerp(dead,mode==='end'&&G&&G.wreck>=3?.6:0,Math.min(1,dt*2));mOut.uniforms.dead.value=dead}
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000;last=now;if(document.hidden)return;const dt=Math.min(.05,Math.max(0,raw));
  if(!paused){env.t+=dt;if(mode==='play'&&G){const k=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);if(k)lamp.want=clamp(lamp.want+k*dt*1.500,-LIM,LIM);step(dt)}else{lamp.yaw=angD(lamp.yaw+dt*(mode==='menu'?.55:.2),0);lamp.want=0;lamp.half=lerp(lamp.half,.05,dt*3);lamp.I=lerp(lamp.I,1,dt*3)}
    weather(dt);shore(dt);sprayStep(dt);floats.forEach(f=>f.t+=dt);floats=floats.filter(f=>f.t<1.800);if(sayT>0&&(sayT-=dt)<=0)$('say').className=''}
  place(dt);render();overlay();ambient(env.t);
  // risoluzione adattiva
  if(S.q==='auto'&&!document.hidden&&raw<.4){fT.push(raw);if(fT.length>=70){const m=fT.sort((a,b)=>a-b)[45];fT=[];if(m>.0245&&scale>.5){scale=Math.max(.5,scale-(m>.04?.25:.13));resize()}}}}
resize();setHouse(clamp(S.far,0,7)|0);toMenu();
if(location.hash==='#prova')window.FT={get G(){return G},S,lamp,env,start,step,setHouse,toMenu,menu,place,render,overlay,lightning,FARI,ren,get reefs(){return reefs},get gate(){return gate},set orb(v){orb=v},set paused(v){paused=v},finish,weather,sprayStep,shore,fireFlare,view(v){S.view=v}};
$('load').remove();requestAnimationFrame(frame)}
