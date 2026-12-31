/* Colonna sonora suonata dal gioco stesso: brani originali, nessun file audio.
   Cambia da sola: mappa, cantiere, notte, assemblea, sabotaggio. */
const NOT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return 12*(+m[3]+1)+NOT[m[1]]+(m[2]=='#'?1:m[2]=='b'?-1:0)},hz=m=>440*2**((m-69)/12);
const TIPI={'':[0,4,7],m:[0,3,7],maj7:[0,4,7,11],m7:[0,3,7,10],7:[0,4,7,10],maj9:[0,4,7,11,14],m9:[0,3,7,10,14],6:[0,4,7,9],add9:[0,4,7,14],sus:[0,5,7,10]};
const accordo=s=>{const m=/^([A-G][#b]?)(.*)$/.exec(s),r=midi(m[1]+'3');return{b:r-12>45?r-24:r-12,n:TIPI[m[2]].map(i=>r+i).map(x=>x<53?x+12:x>72?x-12:x)}};
/* melodia: nota:durata in sedicesimi, - e' una pausa. Ogni brano dura 8 battute per frase */
const BRANI={
 mappa:{n:'Sopra la Lombardia',bpm:82,ac:'Am9 Fmaj9 Cmaj9 G6 Am9 Dm9 Fmaj9 Esus',key:'arp',st:'arpa',mel:'E5:6 G5:2 B5:8 A5:6 G5:2 C5:8 E5:6 D5:2 G5:8 D5:12 -:4 C6:6 B5:2 G5:8 F5:6 E5:2 A5:8 G5:4 E5:4 C5:8 B4:12 -:4',vo:'glo',pad:1,per:1},
 gru:{n:'La gru danza',bpm:112,ac:'C F Dm7 G C Am7 Dm7 G7',key:'piz',st:'salta',mel:'G5:2 E5:2 C5:4 E5:2 G5:2 -:4 A5:2 F5:2 C5:4 F5:4 -:4 D5:2 F5:2 A5:4 C6:2 A5:2 -:4 B5:4 G5:2 F5:2 D5:4 -:4 E5:2 G5:2 C6:4 B5:2 G5:2 -:4 A5:2 E5:2 C5:4 E5:4 -:4 F5:2 A5:2 D6:4 C6:2 A5:2 -:4 G5:4 F5:2 D5:2 B4:4 -:4',vo:'mar',pad:0,per:2},
 cemento:{n:'Cemento e caffè',bpm:98,ac:'Em7 A7 Dmaj7 Bm7 Em7 A7 F#m7 B7',key:'ep',st:'swing',mel:'B4:3 D5:1 G5:4 E5:4 -:4 C#5:3 E5:1 A5:4 G5:4 -:4 F#5:3 A5:1 D5:4 F#5:4 -:4 B5:3 A5:1 F#5:4 D5:4 -:4 G5:3 E5:1 B4:4 D5:4 -:4 E5:3 G5:1 C#6:4 A5:4 -:4 A5:3 F#5:1 C#5:4 E5:4 -:4 D#5:3 F#5:1 A5:4 B4:4 -:4',vo:'mar',pad:0,per:3},
 notte:{n:'Turno di notte',bpm:80,ac:'Am9 Am9 Fmaj7 E7 Am9 Dm7 Fmaj7 E7',key:'piz',st:'macchina',mel:'E5:6 C5:2 A4:8 -:16 A4:4 C5:4 F5:8 E5:4 D5:4 -:8 E5:6 G5:2 B5:8 A5:4 F5:4 D5:8 C5:4 E5:4 A5:8 G#5:12 -:4',vo:'glo',pad:1,per:4},
 consiglio:{n:'Consiglio comunale',bpm:92,ac:'Dm7 G7 Cmaj7 A7 Dm7 G7 Em7 A7',key:'ep',st:'bossa',mel:'F5:3 A5:3 C6:4 A5:6 B5:3 G5:3 F5:4 -:6 E5:3 G5:3 B5:4 G5:6 A5:3 G5:3 C#5:4 -:6 D5:3 F5:3 A5:4 F5:6 G5:3 F5:3 D5:4 -:6 G5:3 B5:3 D6:4 B5:6 C#6:3 A5:3 E5:4 -:6',vo:'mar',pad:0,per:2},
 allarme:{n:'Ombre in cantiere',bpm:122,ac:'Am Am F E Am Am F E',key:'piz',st:'urgenza',mel:'-:128',vo:'mar',pad:1,per:5}};
for(const k in BRANI){const b=BRANI[k];b.k=k;b.a=b.ac.split(' ').map(accordo);let t=0;b.m=[];for(const q of b.mel.split(' ')){const[n,d]=q.split(':');if(n!='-')b.m.push([t,+d,midi(n)]);t+=+d}b.tot=t}
/* ---------- strumenti ---------- */
const MUS={on:null,out:null,eco:null,c:null,br:null,p:0,t:0,giro:0,rum:null};
try{const v=localStorage.getItem('datacenter-musica');if(v!=null)MUS.on=+v}catch(e){}
function banco(c){const o=c.createGain(),z=c.createDynamicsCompressor(),e=c.createDelay(1),f=c.createGain(),l=c.createBiquadFilter(),w=c.createGain();z.threshold.value=-20;z.ratio.value=3;o.gain.value=.0001;e.delayTime.value=.31;f.gain.value=.34;l.type='lowpass';l.frequency.value=2300;w.gain.value=.5;w.connect(e);e.connect(l);l.connect(f);f.connect(e);l.connect(o);o.connect(z);z.connect(c.destination);const n=c.createBuffer(1,c.sampleRate*.4,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;Object.assign(MUS,{c,out:o,eco:w,rum:n})}
/* tutti i suoni passano da qui: onda, inviluppo, un po' di eco */
const suona=(tp,f,t,at,d,v,ec=0,lp=0,det=0)=>{const c=MUS.c,o=c.createOscillator(),g=c.createGain();o.type=tp;o.frequency.value=f;o.detune.value=det;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);let u=o;if(lp){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;l.Q.value=.4;o.connect(l);u=l}u.connect(g);g.connect(MUS.out);if(ec){const s=c.createGain();s.gain.value=ec;g.connect(s);s.connect(MUS.eco)}o.start(t);o.stop(t+at+d+.03)};
const soffio=(t,d,v,fr,tp='highpass')=>{const c=MUS.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=MUS.rum;f.type=tp;f.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(MUS.out);s.start(t,Math.random()*.1);s.stop(t+d+.02)};
const STR={
 ep(m,t,d,v){const f=hz(m);suona('sine',f,t,.006,Math.max(.5,d*1.5),v,.35);suona('sine',f*2,t,.004,.35,v*.3);suona('sine',f*7,t,.002,.07,v*.09)},
 mar(m,t,d,v){const f=hz(m);suona('sine',f,t,.003,.42,v*1.15,.5);suona('sine',f*3.98,t,.002,.08,v*.35)},
 glo(m,t,d,v){const f=hz(m);suona('sine',f,t,.003,1.1,v*.75,.8);suona('sine',f*2.76,t,.002,.3,v*.14,.3)},
 piz(m,t,d,v){suona('triangle',hz(m),t,.004,.28,v*1.1,.3,1700)},
 arp(m,t,d,v){const f=hz(m);suona('triangle',f,t,.004,.55,v*.8,.7,2100);suona('sine',f*2,t,.003,.2,v*.16)},
 arc(m,t,d,v){const f=hz(m);suona('sawtooth',f,t,.09,d*1.05,v*.34,.6,1500,-6);suona('sawtooth',f,t,.12,d*1.05,v*.34,.4,1500,7)}};
const cassa=(t,v)=>{const c=MUS.c,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(46,t+.11);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.24);o.connect(g);g.connect(MUS.out);o.start(t);o.stop(t+.26)},basso=(m,t,d,v)=>{suona('triangle',hz(m),t,.012,d,v,0,520);suona('sine',hz(m),t,.012,d,v*.7)};
/* ---------- una battuta alla volta: 16 passi ---------- */
function battuta(b,n,t0){const s16=60/b.bpm/4,q=b.a[n%8],pr=b.a[(n+1)%8],fr=(n/8|0)%4,sw=b.st=='swing'?s16*.32:0,T=i=>t0+i*s16+(i%2?sw:0),A=q.n,pieno=fr!=0||n>=32,K=STR[b.key],um=()=>.88+Math.random()*.24;
 /* frase 0: solo base; 1: melodia; 2: melodia e controcanto; 3: respiro */
 if(b.pad)for(const m of A.slice(0,4)){suona('sawtooth',hz(m),t0,s16*5,s16*13,.0085,.3,750,-5);suona('triangle',hz(m),t0,s16*4,s16*13,.014,.2,1100,5)}
 if(b.st=='largo'){A.forEach((m,i)=>K(m,T(i*.18),s16*14,.03*um()));K(A[1]+12,T(8),s16*6,.02);basso(q.b,T(0),s16*13,.07)}
 else if(b.st=='bossa'){for(const i of[0,3,6,10,12])A.slice(1).forEach(m=>K(m,T(i),s16*2,.021*um()));for(const[i,m]of[[0,q.b],[6,q.b+7],[8,q.b+7],[14,pr.b]])basso(m,T(i),s16*4,.085)}
 else if(b.st=='salta'){for(const i of[2,6,10,14])A.forEach(m=>K(m,T(i),s16,.026*um()));for(const[i,m]of[[0,q.b],[4,q.b+7],[8,q.b],[12,q.b+7]])basso(m,T(i),s16*2.6,.08)}
 else if(b.st=='arpa'){const g=[...A,...A.map(m=>m+12)];for(let i=0;i<16;i++)if(fr!=3||i%2==0)K(g[[0,2,4,1,3,5,2,4,6,3,5,2,4,1,3,2][i]%g.length],T(i),s16,(i%4?.017:.026)*um());basso(q.b,T(0),s16*7,.08);basso(q.b+(n%2?7:0),T(10),s16*5,.055)}
 else if(b.st=='swing'){for(const i of[0,6,11])A.slice(1).forEach(m=>K(m,T(i),s16*(i?1.5:4),.022*um()));[q.b,q.b+A[1]-A[0]>q.b+12?q.b+4:q.b+4-(A[1]-A[0]==3?1:0),q.b+7,pr.b+(pr.b>q.b?-1:1)].forEach((m,i)=>basso(m,T(i*4),s16*3.4,.085))}
 else if(b.st=='macchina'){for(let i=0;i<16;i+=2)basso(q.b+(i==6||i==14?12:i==10?7:0),T(i),s16*1.5,i%8?.045:.085);for(const i of[3,7,11])K(A[(i>>2)%A.length]+12,T(i),s16,.022)}
 else if(b.st=='urgenza'){for(let i=0;i<16;i+=2)basso(q.b+(i%8==6?12:0),T(i),s16*1.3,.075);for(let i=0;i<16;i++)K(A[i%3]+(i%8>4?12:0),T(i),s16,i%4?.014:.026)}
 if(fr==1||fr==2||b.fuori&&fr!=0)for(const[p,d,m]of b.m)if((p/16|0)==n%8)STR[b.vo](m,T(p%16),d*s16,.05*um());
 if(fr==2&&b.m.length)for(const i of[4,12])STR[b.pad?'glo':'ep'](A[(n+i/4)%A.length]+(b.pad?12:0),T(i),s16*4,.017);
 const P=b.per;if(P&&pieno||P>3){for(let i=0;i<16;i+=P==1?4:2)soffio(T(i),.045,(i%4==2?.017:.009)*um(),7500);if(P>1)for(const i of P==5?[0,4,8,12]:P==2?[0,6,8]:P==4?[0,8]:[0,7,10])cassa(T(i),i?.09:.14);if(P==2)for(const i of[4,10])suona('sine',1750,T(i),.001,.035,.028);if(P==3)for(const i of[4,12])soffio(T(i),.13,.03,1900,'bandpass');if(P==4)for(const i of[4,12])suona('square',2300,T(i),.001,.03,.006,.8,3200);if(fr==2&&n%8==7)for(let i=12;i<16;i++)soffio(T(i),.08,.012+(i-12)*.006,2600,'bandpass')}
 return s16*16}
/* ---------- regia ---------- */
const VOLM=1.5,sfuma=(v,d=1.2)=>{if(!MUS.out)return;const g=MUS.out.gain,n=MUS.c.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(v?VOLM:.0001,n,d/3)};
const SCAL=['gru','cemento'],scelta=()=>modo=='ass'?'consiglio':modo!='gioco'?'mappa':allerta>0?'allarme':notte>.6?'notte':SCAL[Math.floor((MUS.giri||0)/2)%2];
function regia(){if(!AC1||AC1.state!='running'||document.hidden)return;if(MUS.on===0){if(MUS.br){MUS.br=null;sfuma(0,.5)}return}if(!MUS.out)banco(AC1);const n=AC1.currentTime,w=scelta();
 if(MUS.cam){if(n>MUS.cam){MUS.cam=0;MUS.br=BRANI[scelta()];MUS.p=0;MUS.t=n+.1;sfuma(1)}else return}
 else if(!MUS.br){MUS.br=BRANI[w];MUS.p=0;MUS.t=n+.15;sfuma(1)}
 else if(MUS.br.k!=w){sfuma(0,.7);MUS.cam=n+Math.max(1,MUS.t-n);return}
 if(MUS.t<n)MUS.t=n+.06;if(MUS.t-n<.5){if(MUS.p>=32){MUS.p=0;MUS.giri=(MUS.giri||0)+1}MUS.t+=battuta(MUS.br,MUS.p++,MUS.t)}}
setInterval(regia,130);addEventListener('visibilitychange',()=>{if(AC1)document.hidden?AC1.suspend():AC1.resume()});
function musica(v){MUS.on=v;try{localStorage.setItem('datacenter-musica',v)}catch(e){}regia()}
/* ---------- rumori di scena ---------- */
let AC1;const audio=()=>{if(!AC1)try{AC1=new(window.AudioContext||webkitAudioContext)()}catch(e){}if(AC1&&AC1.state!='running'&&!document.hidden)AC1.resume()};addEventListener('pointerdown',audio,true);addEventListener('pointerup',audio,true);
const fx=k=>{if(!AC1||AC1.state!='running'||SUONI===0)return;if(!MUS.out)banco(AC1);const c=AC1,t=c.currentTime,z=MUS.out;/* gli effetti non dipendono dal volume della musica */const E=MUS.fx||(MUS.fx=(()=>{const g=c.createGain();g.gain.value=1.3;g.connect(c.destination);return g})());MUS.out=E;
 try{({giudice(){for(const d of[0,.27,.54]){cassa(t+d,.55);soffio(t+d,.05,.16,950,'bandpass')}},crollo(){for(let i=0;i<22;i++)soffio(t+i*.14,.3,.16*(1-i/26),180+Math.random()*400,'lowpass');cassa(t+.3,.6);cassa(t+1.4,.6);cassa(t+2.4,.5)},tocco(){suona('sine',620,t,.003,.07,.05)},posa(){cassa(t,.35);soffio(t,.16,.07,700,'bandpass')},soldi(){suona('sine',990,t,.003,.12,.06);suona('sine',1320,t+.07,.003,.25,.06)},bene(){[523,659,784].forEach((f,i)=>suona('triangle',f,t+i*.08,.005,.3,.07,.4))},male(){suona('sawtooth',196,t,.01,.25,.05,0,900);suona('sawtooth',147,t+.16,.01,.4,.05,0,800)},allarme(){for(let i=0;i<3;i++){suona('square',880,t+i*.24,.005,.09,.025,0,2400);suona('square',660,t+i*.24+.11,.005,.09,.025,0,2400)}},martello(){for(let i=0;i<4;i++){suona('triangle',1900+i*60,t+i*.13,.001,.05,.03);soffio(t+i*.13,.04,.03,3000,'bandpass')}},folla(){for(let i=0;i<26;i++)soffio(t+Math.random()*1.5,.05,.03+Math.random()*.03,1200+Math.random()*1500,'bandpass')},fischi(){for(let i=0;i<7;i++)suona('sawtooth',150+Math.random()*60,t+Math.random()*.5,.12,.9,.016,0,600);soffio(t,1.1,.03,500,'bandpass')},accende(){for(let i=0;i<9;i++)suona('sine',130*2**(i/3),t+i*.17,.02,1.4,.05,.5);cassa(t,.4);cassa(t+1.6,.5)},motore(){suona('sawtooth',62,t,.1,.5,.05,0,260);suona('sawtooth',78,t+.2,.1,.6,.05,0,300)}})[k]()}catch(e){}MUS.out=z};
