/* Ospedale - colonna sonora suonata dal gioco stesso: brani originali, nessun file audio.
   Cambia da sola: menu, giornata in corsia, seminterrato, blackout, ospedale diventato grande. */
const NOT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return 12*(+m[3]+1)+NOT[m[1]]+(m[2]=='#'?1:m[2]=='b'?-1:0)},hz=m=>440*2**((m-69)/12);
const TIPI={'':[0,4,7],m:[0,3,7],maj7:[0,4,7,11],m7:[0,3,7,10],7:[0,4,7,10],maj9:[0,4,7,11,14],m9:[0,3,7,10,14],6:[0,4,7,9],add9:[0,4,7,14],sus:[0,5,7,10]};
const accordo=s=>{const m=/^([A-G][#b]?)(.*)$/.exec(s),r=midi(m[1]+'3');return{b:r-12>45?r-24:r-12,n:TIPI[m[2]].map(i=>r+i).map(x=>x<53?x+12:x>72?x-12:x)}};
/* melodia: nota:durata in sedicesimi, - e' una pausa. Ogni brano dura 8 battute per frase */
const BRANI={
 alba:{n:'Prima dell’alba',bpm:72,ac:'Cmaj9 Am9 Fmaj9 G6 Em7 Am9 Fmaj9 Gsus',key:'ep',st:'largo',mel:'E5:6 G5:2 B5:8 A5:6 G5:2 E5:8 A5:4 G5:4 E5:8 D5:12 -:4 G5:6 B5:2 D6:8 C6:6 B5:2 G5:8 A5:4 C6:4 G5:8 D5:12 -:4',vo:'glo',pad:1,per:0},
 corsia:{n:'In corsia',bpm:96,ac:'Fmaj7 Gm7 Am7 Bbmaj7 Fmaj7 Dm7 Gm7 C7',key:'ep',st:'bossa',mel:'C5:3 D5:3 F5:4 A5:6 G5:3 F5:3 D5:4 -:6 E5:3 G5:3 C6:4 A5:6 F5:3 D5:3 F5:4 -:6 A5:3 G5:3 F5:4 C5:6 D5:3 F5:3 A5:4 F5:6 G5:3 A5:3 Bb5:4 G5:6 E5:3 G5:3 C5:4 -:6',vo:'mar',pad:0,per:2},
 passi:{n:'Passi leggeri',bpm:106,ac:'G D Em7 Cmaj7 G Bm7 Cmaj7 Dsus',key:'piz',st:'salta',mel:'D5:2 G5:2 B5:4 A5:2 G5:2 -:4 F#5:2 A5:2 D6:4 A5:4 -:4 B5:2 G5:2 E5:4 G5:2 B5:2 -:4 C6:4 B5:2 G5:2 E5:4 -:4 D5:2 G5:2 B5:4 D6:2 B5:2 -:4 A5:2 F#5:2 D5:4 F#5:4 -:4 E5:2 G5:2 C6:4 B5:2 G5:2 -:4 A5:4 G5:2 A5:2 D5:4 -:4',vo:'glo',pad:0,per:2},
 vetro:{n:'Vetro e luce',bpm:84,ac:'Dmaj9 Bm9 Gmaj9 A6 Dmaj9 F#m7 Gmaj9 Asus',key:'arp',st:'arpa',mel:'F#5:8 A5:4 E5:4 D5:8 F#5:8 B5:8 A5:4 D5:4 C#5:12 -:4 F#5:8 A5:4 C#6:4 C#6:4 A5:4 E5:8 D6:8 B5:4 A5:4 E5:12 -:4',vo:'ep',pad:1,per:1},
 camici:{n:'Camici bianchi',bpm:90,ac:'Am7 D7 Gmaj7 Cmaj7 Am7 D7 Bm7 E7',key:'ep',st:'swing',mel:'E5:3 G5:1 A5:4 C6:4 -:4 A5:3 F#5:1 D5:4 F#5:4 -:4 B5:3 A5:1 G5:4 D5:4 -:4 E5:3 G5:1 B5:4 G5:4 -:4 C6:3 A5:1 G5:4 E5:4 -:4 F#5:3 A5:1 C6:4 A5:4 -:4 B5:3 F#5:1 A5:4 D5:4 -:4 E5:3 G#5:1 B5:4 E5:4 -:4',vo:'mar',pad:0,per:3},
 hall:{n:'La hall del futuro',bpm:88,ac:'Ebmaj9 Bbadd9 Cm9 Abmaj9 Ebmaj9 Gm7 Abmaj9 Bbsus',key:'arp',st:'arpa',mel:'G5:6 Bb5:2 F5:8 D5:6 F5:2 Bb5:8 Eb5:6 G5:2 D6:8 C6:8 G5:8 Bb5:6 G5:2 F5:4 Eb5:4 D5:6 F5:2 G5:8 C6:4 Bb5:4 G5:4 Eb5:4 F5:12 -:4',vo:'arc',pad:1,per:3,grande:1},
 sotto:{n:'Sotto il -1',bpm:82,ac:'Dm9 Dm9 Bbmaj7 A7 Dm9 Gm7 Bbmaj7 A7',key:'piz',st:'macchina',mel:'A4:4 D5:2 F5:2 E5:8 -:16 D5:4 F5:2 A5:2 F5:8 E5:4 C#5:4 -:8 A4:4 D5:2 F5:2 E5:8 -:4 G5:4 D5:4 Bb4:4 D5:4 F5:2 A5:2 D5:8 C#5:4 E5:4 -:8',vo:'mar',pad:1,per:4,fuori:1},
 buio:{n:'Blackout',bpm:120,ac:'Am Am F E Am Am F E',key:'piz',st:'urgenza',mel:'-:128',vo:'mar',pad:1,per:5,fuori:1}};
for(const k in BRANI){const b=BRANI[k];b.k=k;b.a=b.ac.split(' ').map(accordo);let t=0;b.m=[];for(const q of b.mel.split(' ')){const[n,d]=q.split(':');if(n!='-')b.m.push([t,+d,midi(n)]);t+=+d}b.tot=t}
/* ---------- strumenti ---------- */
const MUS={on:null,out:null,eco:null,c:null,br:null,p:0,t:0,giro:0,rum:null};
try{const v=localStorage.getItem('ospedale-musica');if(v!=null)MUS.on=+v}catch(e){}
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
const musVoglio=()=>MUS.on??((modo=='gioco'?G.muto:P0&&P0.muto)?0:1);
const scelta=()=>{if(modo=='menu')return'alba';if(buio>2||EMG.on)return'buio';if(mappa)return'alba';if(vp==9)return'sotto';return null};
const scaletta=()=>{const g=(G.st||[]).length;return g>=16||(G.ext||{}).hall>1?['hall','corsia','vetro','camici','passi']:g>=6?['corsia','vetro','passi','camici']:['vetro','passi','corsia']};
function nuovoBrano(k){MUS.br=BRANI[k];MUS.p=0}
function prossimo(){const l=scaletta(),i=l.indexOf(MUS.ult);MUS.ult=l[(i+1)%l.length];nuovoBrano(MUS.ult);sfuma(1)}
const sfuma=(v,d=1.2)=>{if(!MUS.out)return;const g=MUS.out.gain,n=MUS.c.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(v?VOLM:.0001,n,d/3)},VOLM=1.5;
function regia(){if(!AC1||AC1.state!='running'||document.hidden)return;if(!musVoglio()){if(MUS.br){MUS.br=null;sfuma(0,.5)}return}if(!MUS.out)banco(AC1);const n=AC1.currentTime,w=scelta();
 /* cambio di scena: sfuma e riparte sul nuovo brano */
 if(MUS.cam){if(n>MUS.cam){MUS.cam=0;const k=scelta();if(k)nuovoBrano(k);else if(MUS.ult&&scaletta().includes(MUS.ult))nuovoBrano(MUS.ult);else return prossimo(),MUS.t=n+.1;MUS.t=n+.1;sfuma(1)}else return}
 else if(!MUS.br){MUS.t=n+.15;if(w)nuovoBrano(w),sfuma(1);else prossimo()}
 else if(w?MUS.br.k!=w:MUS.br.k=='alba'||MUS.br.fuori){sfuma(0,.7);MUS.cam=n+Math.max(1,MUS.t-n);return}
 if(MUS.t<n)MUS.t=n+.06;
 if(MUS.t-n<.5){/* fine brano: quattro frasi, poi due con tutto, poi si cambia */if(!w&&MUS.p>=48){prossimo()}MUS.t+=battuta(MUS.br,MUS.p++,MUS.t)}}
setInterval(regia,130);
addEventListener('visibilitychange',()=>{if(AC1)document.hidden?AC1.suspend():AC1.resume()});
function musica(v){MUS.on=v;try{localStorage.setItem('ospedale-musica',v)}catch(e){}regia()}
function cambiaBrano(){if(!MUS.out||!musVoglio())return;sfuma(0,.4);MUS.salta=1;MUS.br=null;MUS.t=0;setTimeout(regia,350)}
