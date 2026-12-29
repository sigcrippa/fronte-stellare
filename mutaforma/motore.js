// MUTAFORMA — carte, regole e avversario. Nessun disegno qui: funziona anche in Node per le prove.
'use strict';
const KW={guardia:['Guardia','I nemici devono attaccare prima le creature con Guardia.'],rapida:['Rapidità','Può attaccare nel turno in cui entra in gioco.'],travolge:['Travolgere','Il danno in eccesso contro una creatura colpisce il giocatore.'],risucchio:['Risucchio','Il danno che infligge in combattimento ti restituisce vita.'],letale:['Tocco mortale','Distrugge ogni creatura a cui infligge danno.'],gittata:['Gittata','Quando attacca non subisce danno in risposta.'],doppio:['Doppio attacco','Può attaccare due volte per turno.'],velo:['Velo','Le magie e gli effetti nemici non possono prenderla a bersaglio.']};
// t: C creatura, M magia, T trappola, R rituale. evo: [forma di furia, forma di pazienza]
const C={
// ------------------------------------------------ GOBLIN
g_chiama:{n:'Chiamabanda',m:'g',t:'C',c:1,a:1,d:1,tr:'Goblin',tx:'Entrata: prendi dal mazzo un altro Goblin di costo 1.',enter:x=>search(x.p,k=>k.t==='C'&&k.c===1&&k.tr==='Goblin','g_chiama')},
g_tizzone:{n:'Tizzone',m:'g',t:'C',c:1,a:2,d:1,tr:'Goblin',evo:['g_incend','g_artif']},
g_incend:{n:'Incendiario',m:'g',t:'C',c:1,f:1,a:4,d:3,tr:'Goblin',tx:'Quando attacca infligge 1 danno al giocatore nemico.',onAtk:x=>dmgP(1-x.p,1,'fuoco',x.s)},
g_artif:{n:'Artificiere',m:'g',t:'C',c:1,f:1,a:2,d:4,tr:'Goblin',tx:'Inizio turno: 1 danno a una creatura nemica a caso.',start:x=>{const e=pick(G.p[1-x.p].f);if(e){ev('bolt',{from:x.s.u,to:e.u,k:'fuoco'});dmgU(e,1)}else dmgP(1-x.p,1,'fuoco',x.s)}},
g_sciac:{n:'Sciacallo dei Cunicoli',m:'g',t:'C',c:2,a:2,d:1,tr:'Goblin',kw:['rapida'],evo:['g_razz','g_capo']},
g_razz:{n:'Razziatore di Crani',m:'g',t:'C',c:2,f:1,a:3,d:3,tr:'Goblin',kw:['rapida','doppio']},
g_capo:{n:'Capo dei Cunicoli',m:'g',t:'C',c:2,f:1,a:2,d:4,tr:'Goblin',tx:'Inizio turno: evoca un Goblin 1/1.',start:x=>summon(x.p,'k_gob')},
g_bomba:{n:'Bombarolo',m:'g',t:'C',c:2,a:2,d:2,tr:'Goblin',tx:'Morte: 2 danni a un nemico a caso.',die:x=>{const e=pick([...G.p[1-x.p].f.filter(u=>hp(u)>0),null]);ev('bolt',{from:x.s.u,to:e?e.u:'p'+(1-x.p),k:'fuoco'});e?dmgU(e,2):dmgP(1-x.p,2)}},
g_tamb:{n:'Tamburino di Guerra',m:'g',t:'C',c:2,a:1,d:3,tr:'Goblin',tx:'Gli altri tuoi Goblin hanno +1 attacco.',aura:{tr:'Goblin',a:1,d:0}},
g_lupi:{n:'Cavalcalupi',m:'g',t:'C',c:3,a:3,d:2,tr:'Goblin',kw:['rapida'],evo:['g_branco','g_guardl']},
g_branco:{n:'Signore del Branco',m:'g',t:'C',c:3,f:1,a:5,d:4,tr:'Goblin',kw:['rapida','travolge']},
g_guardl:{n:'Custode della Tana',m:'g',t:'C',c:3,f:1,a:3,d:6,tr:'Goblin',kw:['guardia']},
g_sciam:{n:'Sciamano delle Braci',m:'g',t:'C',c:3,a:3,d:3,tr:'Goblin',tx:'Entrata: 2 danni a un bersaglio.',tg:'any',enter:x=>{if(x.t){ev('bolt',{from:x.s.u,to:tid(x.t),k:'fuoco'});dmgT(x.t,2)}}},
g_bruto:{n:'Bruto delle Miniere',m:'g',t:'C',c:4,a:4,d:4,tr:'Goblin',evo:['g_spacca','g_muro']},
g_spacca:{n:'Spaccateste',m:'g',t:'C',c:4,f:1,a:7,d:5,tr:'Goblin',kw:['travolge']},
g_muro:{n:'Muro di Muscoli',m:'g',t:'C',c:4,f:1,a:4,d:8,tr:'Goblin',kw:['guardia']},
g_re:{n:'Skarr, Re dei Goblin',m:'g',t:'C',c:6,a:5,d:5,tr:'Goblin',leg:1,tx:'Entrata: evoca due Goblin 1/1. Gli altri tuoi Goblin hanno +1/+1 e Rapidità.',aura:{tr:'Goblin',a:1,d:1,kw:'rapida'},enter:x=>{summon(x.p,'k_gob');summon(x.p,'k_gob')}},
g_lingua:{n:'Lingua di Fuoco',m:'g',t:'M',c:1,tg:'any',tx:'3 danni a un bersaglio.',go:x=>{ev('bolt',{from:'p'+x.p,to:tid(x.t),k:'fuoco'});dmgT(x.t,3)}},
g_magma:{n:'Palla di Magma',m:'g',t:'M',c:4,tg:'any',tx:'5 danni a un bersaglio.',go:x=>{ev('bolt',{from:'p'+x.p,to:tid(x.t),k:'fuoco',big:1});dmgT(x.t,5)}},
g_furia:{n:'Furia di Sangue',m:'g',t:'M',c:2,tx:'Le tue creature hanno +2 attacco fino a fine turno.',need:p=>G.p[p].f.length>0,go:x=>G.p[x.p].f.forEach(u=>{u.ta+=2;ev('buff',{u:u.u,x:'+2'})})},
g_banda:{n:'Banda Urlante',m:'g',t:'M',c:3,tx:'Evoca tre Goblin 1/1.',need:p=>G.p[p].f.length<5,go:x=>{for(let i=0;i<3;i++)summon(x.p,'k_gob')}},
g_barile:{n:'Barile Esplosivo',m:'g',t:'T',c:2,tx:'Quando un nemico attacca, subisce 4 danni.',trap:x=>{ev('bolt',{from:'p'+x.p,to:x.s.u,k:'fuoco',big:1});dmgU(x.s,4)}},
g_covo:{n:'Covo dei Goblin',m:'g',t:'R',c:3,tx:'Inizio turno: evoca un Goblin 1/1.',start:x=>summon(x.p,'k_gob')},
k_gob:{n:'Goblin',m:'g',t:'C',c:1,k:1,a:1,d:1,tr:'Goblin'},
// ------------------------------------------------ ZOMBIE
z_barc:{n:'Barcollante',m:'z',t:'C',c:1,a:1,d:2,tr:'Zombie',evo:['z_divor','z_gonfio']},
z_divor:{n:'Divoratore',m:'z',t:'C',c:1,f:1,a:3,d:3,tr:'Zombie',tx:'Quando uccide in combattimento prende +1/+1.',onKill:x=>grow(x.s,1,1)},
z_gonfio:{n:'Cadavere Gonfio',m:'z',t:'C',c:1,f:1,a:1,d:5,tr:'Zombie',kw:['guardia'],tx:'Morte: 2 danni a tutte le creature nemiche.',die:x=>{ev('nova',{p:1-x.p,k:'ombra'});G.p[1-x.p].f.slice().forEach(u=>dmgU(u,2))}},
z_becch:{n:'Becchino',m:'z',t:'C',c:2,a:2,d:2,tr:'Zombie',tx:'Entrata: riprendi in mano dal cimitero una creatura di costo 2 o meno.',enter:x=>{const P=G.p[x.p],l=P.g.filter(c=>C[c.c].t==='C'&&C[c.c].c<=2&&c.u!==x.s.u);const k=pick(l);if(k&&P.h.length<HMAX){P.g.splice(P.g.indexOf(k),1);P.h.push(k);ev('back',{p:x.p,c:k.c})}}},
z_ghoul:{n:'Ghoul Affamato',m:'z',t:'C',c:2,a:3,d:1,tr:'Zombie',evo:['z_supr','z_orr']},
z_supr:{n:'Ghoul Supremo',m:'z',t:'C',c:2,f:1,a:5,d:3,tr:'Zombie',kw:['risucchio']},
z_orr:{n:'Orrore Sepolto',m:'z',t:'C',c:2,f:1,a:3,d:3,tr:'Zombie',tx:'Morte: evoca due Zombie 2/1.',die:x=>{summon(x.p,'k_zom');summon(x.p,'k_zom')}},
z_carog:{n:'Mangiacarogne',m:'z',t:'C',c:2,a:2,d:2,tr:'Zombie',tx:'Quando un’altra tua creatura muore prende +1/+1.',ally:x=>grow(x.s,1,1)},
z_peste:{n:'Portatore di Peste',m:'z',t:'C',c:3,a:2,d:3,tr:'Zombie',kw:['letale']},
z_strega:{n:'Strega della Fossa',m:'z',t:'C',c:3,a:2,d:3,tr:'Zombie',tx:'Entrata: rianima dal cimitero una tua creatura di costo 2 o meno. Se non c’è, evoca uno Zombie 2/1.',enter:x=>raise(x.p,2)||summon(x.p,'k_zom')},
z_cav:{n:'Cavaliere Marcio',m:'z',t:'C',c:4,a:3,d:4,tr:'Zombie',kw:['risucchio'],evo:['z_cavm','z_cripta']},
z_cavm:{n:'Cavaliere della Morte',m:'z',t:'C',c:4,f:1,a:6,d:5,tr:'Zombie',kw:['risucchio']},
z_cripta:{n:'Guardiano della Cripta',m:'z',t:'C',c:4,f:1,a:4,d:7,tr:'Zombie',kw:['guardia','risucchio']},
z_necro:{n:'Necromante',m:'z',t:'C',c:4,a:2,d:4,tr:'Zombie',tx:'Quando muore un’altra tua creatura che non è un segnalino, evoca uno Zombie 2/1.',ally:x=>{if(!C[x.o.c].k)summon(x.p,'k_zom')}},
z_abom:{n:'Abominio di Carne',m:'z',t:'C',c:5,a:5,d:6,tr:'Zombie',kw:['guardia'],evo:['z_vorace','z_fossa']},
z_vorace:{n:'Abominio Vorace',m:'z',t:'C',c:5,f:1,a:7,d:7,tr:'Zombie',kw:['travolge']},
z_fossa:{n:'Fossa Vivente',m:'z',t:'C',c:5,f:1,a:5,d:8,tr:'Zombie',kw:['guardia'],tx:'Inizio turno: evoca uno Zombie 2/1.',start:x=>summon(x.p,'k_zom')},
z_re:{n:'Mordrath, Signore delle Cripte',m:'z',t:'C',c:7,a:6,d:6,tr:'Zombie',leg:1,tx:'Entrata: rianima le due creature più costose del tuo cimitero.',enter:x=>{raise(x.p,99,1);raise(x.p,99,1)}},
z_morso:{n:'Morso Necrotico',m:'z',t:'M',c:2,tg:'foe',ok:u=>C[u.c].c<=3,tx:'Distruggi una creatura nemica di costo 3 o meno.',go:x=>{ev('bolt',{from:'p'+x.p,to:tid(x.t),k:'ombra'});kill(x.t)}},
z_cond:{n:'Condanna',m:'z',t:'M',c:4,tg:'foe',tx:'Distruggi una creatura nemica.',go:x=>{ev('bolt',{from:'p'+x.p,to:tid(x.t),k:'ombra',big:1});kill(x.t)}},
z_patto:{n:'Patto di Sangue',m:'z',t:'M',c:1,tx:'Perdi 2 vite e pesca 2 carte.',need:p=>G.p[p].hp>2,go:x=>{dmgP(x.p,2);draw(x.p);draw(x.p)}},
z_alba:{n:'Alba dei Morti',m:'z',t:'M',c:4,tx:'Evoca tre Zombie 2/1.',need:p=>G.p[p].f.length<5,go:x=>{for(let i=0;i<3;i++)summon(x.p,'k_zom')}},
z_mani:{n:'Mani dalla Fossa',m:'z',t:'T',c:3,tx:'Quando un nemico attacca, distruggilo.',trap:x=>{ev('bolt',{from:'p'+x.p,to:x.s.u,k:'ombra',big:1});x.s.dead=1}},
z_cimit:{n:'Cimitero Maledetto',m:'z',t:'R',c:3,tx:'Inizio turno: 1 danno al nemico e recuperi 1 vita.',start:x=>{dmgP(1-x.p,1,'ombra');heal(x.p,1)}},
k_zom:{n:'Zombie',m:'z',t:'C',c:1,k:1,a:2,d:1,tr:'Zombie'},
// ------------------------------------------------ ELFI
e_linfa:{n:'Figlia della Linfa',m:'e',t:'C',c:1,a:1,d:1,tr:'Elfo',tx:'Inizio turno: hai 1 mana in più per questo turno.',start:x=>{G.p[x.p].mana++;ev('mana',{p:x.p})}},
e_druido:{n:'Novizio Druido',m:'e',t:'C',c:1,a:1,d:2,tr:'Elfo',evo:['e_artigl','e_radice']},
e_artigl:{n:'Druido Artiglio',m:'e',t:'C',c:1,f:1,a:4,d:3,tr:'Elfo',kw:['travolge']},
e_radice:{n:'Druido Radice',m:'e',t:'C',c:1,f:1,a:2,d:5,tr:'Elfo',tx:'Inizio turno: recuperi 2 vite.',start:x=>heal(x.p,2)},
e_mess:{n:'Messaggera del Bosco',m:'e',t:'C',c:2,a:1,d:2,tr:'Elfo',tx:'Entrata: prendi dal mazzo un altro Elfo di costo 3 o meno.',enter:x=>search(x.p,k=>k.t==='C'&&k.c<=3&&k.tr==='Elfo','e_mess')},
e_arc:{n:'Arciera Silvana',m:'e',t:'C',c:2,a:2,d:1,tr:'Elfo',kw:['gittata'],evo:['e_luna','e_sent']},
e_luna:{n:'Arciera della Luna Nera',m:'e',t:'C',c:2,f:1,a:4,d:3,tr:'Elfo',kw:['gittata']},
e_sent:{n:'Sentinella delle Fronde',m:'e',t:'C',c:2,f:1,a:3,d:5,tr:'Elfo',kw:['gittata','guardia']},
e_danza:{n:'Danzatrice delle Lame',m:'e',t:'C',c:3,a:3,d:2,tr:'Elfo',kw:['velo'],evo:['e_maestra','e_vento']},
e_maestra:{n:'Maestra delle Lame',m:'e',t:'C',c:3,f:1,a:4,d:4,tr:'Elfo',kw:['velo','doppio']},
e_vento:{n:'Spirito del Vento',m:'e',t:'C',c:3,f:1,a:4,d:6,tr:'Elfo',kw:['velo','rapida']},
e_cervo:{n:'Custode del Cervo',m:'e',t:'C',c:3,a:2,d:4,tr:'Elfo',kw:['guardia']},
e_cant:{n:'Cantrice delle Ombre',m:'e',t:'C',c:3,a:2,d:2,tr:'Elfo',tx:'Gli altri tuoi Elfi hanno +1/+1.',aura:{tr:'Elfo',a:1,d:1}},
e_alce:{n:'Cavaliera dell’Alce',m:'e',t:'C',c:4,a:4,d:4,tr:'Elfo',tg:'own',tx:'Entrata: un’altra tua creatura prende +2/+2.',enter:x=>{const u=x.t&&find(x.t.u);if(u)grow(u.x,2,2)}},
e_colosso:{n:'Colosso di Corteccia',m:'e',t:'C',c:5,a:5,d:6,tr:'Spirito',evo:['e_furente','e_antico']},
e_furente:{n:'Colosso Furente',m:'e',t:'C',c:5,f:1,a:8,d:7,tr:'Spirito',kw:['travolge']},
e_antico:{n:'Albero Antico',m:'e',t:'C',c:5,f:1,a:5,d:10,tr:'Spirito',kw:['guardia'],tx:'Inizio turno: recuperi 2 vite.',start:x=>heal(x.p,2)},
e_regina:{n:'Sylwen, Regina del Bosco Nero',m:'e',t:'C',c:6,a:4,d:6,tr:'Elfo',leg:1,kw:['velo'],tx:'Entrata: le altre tue creature prendono +2/+2.',enter:x=>G.p[x.p].f.forEach(u=>{if(u!==x.s)grow(u,2,2)})},
e_cresc:{n:'Crescita Selvaggia',m:'e',t:'M',c:1,tg:'own',tx:'Una tua creatura ha +3/+3 fino a fine turno.',go:x=>{const u=find(x.t.u).x;u.ta+=3;u.td+=3;ev('buff',{u:u.u,x:'+3/+3'})}},
e_morso:{n:'Morso della Foresta',m:'e',t:'M',c:2,tg:'foe',need:p=>G.p[p].f.length>0,tx:'La tua creatura più forte infligge danno pari al suo attacco a una creatura nemica.',go:x=>{const b=G.p[x.p].f.slice().sort((a,b)=>atk(b)-atk(a))[0];ev('bolt',{from:b.u,to:tid(x.t),k:'foglia'});dmgT(x.t,atk(b))}},
e_abbr:{n:'Abbraccio della Linfa',m:'e',t:'M',c:3,tx:'Recuperi 3 vite e peschi 2 carte.',go:x=>{heal(x.p,3);draw(x.p);draw(x.p)}},
e_branco:{n:'Chiamata del Branco',m:'e',t:'M',c:4,tx:'Evoca due Lupi 3/2 con Rapidità.',need:p=>G.p[p].f.length<5,go:x=>{summon(x.p,'k_lupo');summon(x.p,'k_lupo')}},
e_radici:{n:'Radici Avvolgenti',m:'e',t:'T',c:2,tx:'Quando un nemico attacca, l’attacco è annullato e resta bloccato anche nel suo prossimo turno.',trap:x=>{x.s.stun=2;x.stop=1;ev('stun',{u:x.s.u})}},
e_bosco:{n:'Bosco Sacro',m:'e',t:'R',c:3,tx:'Inizio turno: una tua creatura a caso prende +1/+1.',start:x=>{const u=pick(G.p[x.p].f);if(u)grow(u,1,1)}},
k_lupo:{n:'Lupo Nero',m:'e',t:'C',c:2,k:1,a:3,d:2,tr:'Bestia',kw:['rapida']}};
Object.keys(C).forEach(k=>C[k].id=k);
const MAZZI={
g:{n:'Goblin',s:'L’orda delle braci',d:'Veloci e tanti. Colpisci subito, prima che il nemico respiri.',h:'g_re',l:{g_chiama:3,g_tizzone:2,g_sciac:2,g_bomba:2,g_tamb:2,g_lupi:2,g_sciam:2,g_bruto:2,g_re:1,g_lingua:2,g_magma:2,g_furia:2,g_banda:2,g_barile:2,g_covo:2}},
z:{n:'Zombie',s:'I mai sepolti',d:'Muoiono e tornano. Logora il nemico e riempi il campo dal cimitero.',h:'z_re',l:{z_barc:3,z_becch:2,z_ghoul:2,z_carog:2,z_peste:2,z_strega:2,z_cav:2,z_necro:2,z_abom:2,z_re:1,z_morso:2,z_cond:1,z_patto:2,z_alba:2,z_mani:2,z_cimit:1}},
e:{n:'Elfi',s:'La corte del bosco nero',d:'Crescono e si potenziano. Prepara il campo e schiaccia tutto.',h:'e_regina',l:{e_linfa:2,e_druido:3,e_mess:2,e_arc:2,e_danza:2,e_cervo:2,e_cant:2,e_alce:2,e_colosso:2,e_regina:1,e_cresc:2,e_morso:2,e_abbr:1,e_branco:2,e_radici:2,e_bosco:1}}};
const FMAX=5,HMAX=8,SMAX=2,LIFE=25,EVO=2;
let G=null,quiet=0,EV=[];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const tid=t=>t.u!==undefined?t.u:'p'+t.p;
function find(u){for(let p=0;p<2;p++){const i=G.p[p].f.findIndex(x=>x.u===u);if(i>=0)return{x:G.p[p].f[i],p,i}}return null}
const owner=u=>G.p[0].f.includes(u)?0:1;
const auras=u=>{let a=0,d=0,k=[];const P=G.p[0].f.includes(u)?G.p[0]:G.p[1].f.includes(u)?G.p[1]:null;if(P)for(const o of P.f){const q=C[o.c].aura;if(q&&o!==u&&C[u.c].tr===q.tr){a+=q.a;d+=q.d;if(q.kw)k.push(q.kw)}}return{a,d,k}};
const atk=u=>Math.max(0,C[u.c].a+u.ba+u.ta+auras(u).a),mhp=u=>C[u.c].d+u.bd+u.td+auras(u).d,hp=u=>u.dead?0:mhp(u)-u.dmg;
const has=(u,k)=>(C[u.c].kw||[]).includes(k)||auras(u).k.includes(k);
const canAtk=u=>!u.stun&&atk(u)>0&&u.at<(has(u,'doppio')?2:1)&&(!u.sick||has(u,'rapida'));
function snap(){return{cur:G.cur,turn:G.turn,win:G.win,p:G.p.map((P,i)=>({hp:P.hp,mana:P.mana,max:P.max,dk:P.d.length,gr:P.g.length,h:P.h.map(c=>({u:c.u,c:c.c})),r:P.r.slice(),t:P.t.map(t=>({u:t.u,c:t.c})),f:P.f.map(u=>({u:u.u,c:u.c,a:atk(u),h:hp(u),m:mhp(u),up:atk(u)>C[u.c].a||mhp(u)>C[u.c].d,can:i===G.cur&&canAtk(u),stun:u.stun,sick:u.sick,fu:u.fu,pa:u.pa,kw:Object.keys(KW).filter(k=>has(u,k))}))}))}}
function ev(t,o={}){if(!quiet)EV.push(Object.assign({t,s:snap()},o))}
function newGame(a,b,first){let id=1;const mk=k=>shuffle(Object.entries(MAZZI[k].l).flatMap(([c,n])=>Array.from({length:n},()=>({c})))).map(c=>({c:c.c,u:id++}));
  EV=[];G={cur:first,turn:0,win:-1,id:200,p:[a,b].map(k=>({k,hp:LIFE,mana:0,max:0,d:mk(k),h:[],f:[],g:[],r:[],t:[],fat:0}))};
  for(let p=0;p<2;p++)for(let i=0;i<(p===first?4:5);i++)G.p[p].h.push(G.p[p].d.pop());return G}
function mulligan(p,us){const P=G.p[p],o=P.h.filter(c=>us.includes(c.u));P.h=P.h.map(c=>us.includes(c.u)?P.d.pop():c);P.d.push(...o);shuffle(P.d)}
function draw(p){const P=G.p[p];if(!P.d.length){P.fat++;ev('msg',{x:'Mazzo finito!'});dmgP(p,P.fat);return}const c=P.d.pop();if(P.h.length>=HMAX){P.g.push(c);ev('msg',{x:'Mano piena: carta scartata'});return}P.h.push(c);ev('draw',{p,u:c.u})}
function search(p,f,not){const P=G.p[p],l=P.d.filter(c=>f(C[c.c]));const o=l.filter(c=>c.c!==not),k=pick(o.length?o:l);if(!k||P.h.length>=HMAX)return;P.d.splice(P.d.indexOf(k),1);P.h.push(k);ev('draw',{p,u:k.u,c:k.c})}
function summon(p,c,o={}){const P=G.p[p];if(P.f.length>=FMAX)return null;const u={u:o.u||G.id++,c,o:c,ba:0,bd:0,ta:0,td:0,dmg:0,at:0,sick:1,stun:0,fu:0,pa:0};P.f.push(u);ev('summon',{u:u.u,p});return u}
function raise(p,mx,best){const P=G.p[p];let l=P.g.filter(c=>C[c.c].t==='C'&&C[c.c].c<=mx&&!(best&&C[c.c].leg));if(!l.length||P.f.length>=FMAX)return null;if(best)l.sort((a,b)=>C[b.c].c-C[a.c].c);const k=best?l[0]:pick(l);P.g.splice(P.g.indexOf(k),1);return summon(p,k.c,{u:k.u})}
function grow(u,a,d){u.ba+=a;u.bd+=d;ev('buff',{u:u.u,x:`+${a}/+${d}`})}
function heal(p,n){const P=G.p[p],k=Math.min(n,LIFE-P.hp);if(k>0){P.hp+=k;ev('heal',{p,n:k})}}
function dmgP(p,n,k,s){if(n<=0)return;if(k&&s)ev('bolt',{from:s.u,to:'p'+p,k});G.p[p].hp-=n;ev('dmg',{to:'p'+p,n})}
function dmgU(u,n){if(n<=0||!u)return;u.dmg+=n;ev('dmg',{to:u.u,n})}
function dmgT(t,n){if(t.u!==undefined){const f=find(t.u);if(f)dmgU(f.x,n)}else dmgP(t.p,n)}
function kill(t){const f=find(t.u);if(f)f.x.dead=1}
function clean(){for(let g=0;g<30;g++){const l=[];for(let p=0;p<2;p++)for(const u of G.p[p].f)if(hp(u)<=0)l.push([p,u]);if(!l.length)break;
  for(const[p,u]of l){const P=G.p[p];ev('die',{u:u.u});P.f.splice(P.f.indexOf(u),1);if(!C[u.o].k)P.g.push({u:u.u,c:u.o});}
  for(const[p,u]of l){if(C[u.c].die)C[u.c].die({p,s:u});for(const o of G.p[p].f.slice())if(C[o.c].ally&&hp(o)>0)C[o.c].ally({p,s:o,o:u})}ev('sync')}
  if(G.win<0){const a=G.p[0].hp<=0,b=G.p[1].hp<=0;if(a||b){G.win=a&&b?2:a?1:0;ev('win')}}}
function evolve(u,i){const e=C[u.c].evo;if(!e)return;const from=u.c;u.c=e[i];u.dmg=0;u.fu=u.pa=0;ev('evo',{u:u.u,from,to:u.c,i})}
function targets(p,id){const k=C[id];if(!k.tg)return null;const o=[];const E=G.p[1-p].f.filter(u=>!has(u,'velo')&&(!k.ok||k.ok(u)));if(k.tg==='any'){o.push({p:1-p});E.forEach(u=>o.push({u:u.u}))}if(k.tg==='foe')E.forEach(u=>o.push({u:u.u}));if(k.tg==='own')G.p[p].f.forEach(u=>o.push({u:u.u}));return o}
function canPlay(p,c){const k=C[c.c],P=G.p[p];if(G.win>=0||G.cur!==p||k.c>P.mana)return false;if(k.t==='C')return P.f.length<FMAX;if(k.t==='T')return P.t.length<SMAX;if(k.t==='R')return P.r.length<SMAX;if(k.need&&!k.need(p))return false;return!k.tg||targets(p,c.c).length>0}
function whyNot(p,c){const k=C[c.c],P=G.p[p];if(k.c>P.mana)return'Ti servono '+k.c+' mana';if(k.t==='C')return'Hai già 5 creature in campo';if(k.t==='T')return'Hai già 2 trappole';if(k.t==='R')return'Hai già 2 rituali';return'Nessun bersaglio valido'}
function play(p,uid,t){const P=G.p[p],i=P.h.findIndex(c=>c.u===uid);if(i<0||!canPlay(p,P.h[i]))return false;const c=P.h[i],k=C[c.c];if(k.tg&&!t&&k.t!=='C')return false;
  P.h.splice(i,1);P.mana-=k.c;ev('play',{p,c:c.c,u:c.u,hid:k.t==='T'});
  if(k.t==='C'){const u=summon(p,c.c,{u:c.u});if(k.enter)k.enter({p,s:u,t})}
  else if(k.t==='M'){k.go({p,t});P.g.push(c)}else if(k.t==='T')P.t.push(c);else P.r.push(c.c);
  clean();ev('sync');return true}
function atkTargets(p,u){const E=G.p[1-p].f,gd=E.filter(x=>has(x,'guardia'));return gd.length?gd.map(x=>({u:x.u})):[{p:1-p},...E.map(x=>({u:x.u}))]}
function attack(p,uid,t){const f=find(uid);if(!f||f.p!==p||G.cur!==p||G.win>=0||!canAtk(f.x))return false;const u=f.x,E=G.p[1-p];if(!atkTargets(p,u).some(q=>tid(q)===tid(t)))return false;
  u.at++;const tr=E.t.shift();if(tr){ev('trap',{p:1-p,c:tr.c,to:u.u});const x={p:1-p,s:u};C[tr.c].trap(x);E.g.push(tr);clean();if(x.stop||!find(uid)){ev('sync');return true}}
  if(t.u!==undefined&&!find(t.u)){ev('sync');return true}
  ev('atk',{u:u.u,to:tid(t)});if(C[u.c].onAtk)C[u.c].onAtk({p,s:u});const A=atk(u);let dealt=A,killed=0;
  if(t.u===undefined)dmgP(1-p,A);
  else{const e=find(t.u).x,B=atk(e),H=hp(e);dmgU(e,A);if(has(u,'letale'))e.dead=1;if(has(u,'travolge')&&A>H)dmgP(1-p,A-H);if(!has(u,'gittata')&&B>0){dmgU(u,B);if(has(e,'letale'))u.dead=1;if(has(e,'risucchio'))heal(1-p,B)}killed=hp(e)<=0}
  if(has(u,'risucchio'))heal(p,dealt);if(killed&&hp(u)>0&&C[u.c].onKill)C[u.c].onKill({p,s:u});
  clean();if(G.win<0&&find(uid)&&C[u.c].evo){u.fu++;if(u.fu>=EVO)evolve(u,0)}ev('sync');return true}
function startTurn(){const p=G.cur,P=G.p[p];G.turn++;P.max=Math.min(10,P.max+1);P.mana=P.max+(G.turn===2?1:0);P.f.forEach(u=>{u.sick=0;u.at=0});ev('turn',{p});if(G.turn>1)draw(p);
  for(const r of P.r){C[r].start&&C[r].start({p,s:{u:'p'+p}});clean()}for(const u of P.f.slice())if(C[u.c].start&&hp(u)>0&&G.win<0){C[u.c].start({p,s:u});clean()}ev('sync')}
function endTurn(p){if(G.cur!==p||G.win>=0)return false;const P=G.p[p];for(const u of P.f){if(!u.sick&&!u.at&&!u.stun&&C[u.c].evo){u.pa++;if(u.pa>=EVO)evolve(u,1)}if(u.stun)u.stun--}
  for(const q of G.p)for(const u of q.f){u.dmg=0;u.ta=u.td=0}clean();if(G.win>=0)return true;G.cur=1-p;startTurn();return true}
// ------------------------------------------------ AVVERSARIO: prova ogni mossa su una copia e sceglie la migliore
const KV={guardia:1.2,rapida:.4,travolge:.8,risucchio:1.6,letale:2,gittata:1.2,doppio:2.200,velo:.7};
const uval=u=>{const k=C[u.c];let v=atk(u)*1.05+Math.max(0,hp(u))*.5+mhp(u)*.35+.6;for(const q in KV)if(has(u,q))v+=KV[q];if(k.aura)v+=2;if(k.start)v+=2;if(k.ally)v+=1;if(k.die)v+=.8;if(k.evo)v+=u.fu*.9+u.pa*.6;if(u.stun)v-=1.500;return v};
function score(p){if(G.win===p)return 1e4;if(G.win===1-p)return-1e4;const A=G.p[p],B=G.p[1-p];const s=P=>P.f.reduce((a,u)=>a+uval(u),0);const th=B.f.reduce((a,u)=>a+atk(u),0);
  return s(A)-s(B)*1.080+A.h.length*1.250+A.t.length*2.900+A.r.length*4.200+Math.min(A.hp,12)*.55+Math.max(0,A.hp-12)*.25-(B.hp<-99?0:Math.min(B.hp,10)*.85+Math.max(0,B.hp-10)*.55)-(th>=A.hp&&!A.f.some(u=>has(u,'guardia'))?6:0)}
function moves(p){const m=[],P=G.p[p],seen={};for(const c of P.h){if(seen[c.c]||!canPlay(p,c))continue;seen[c.c]=1;const t=targets(p,c.c);if(t&&t.length)t.forEach(q=>m.push(['play',c.u,q]));else m.push(['play',c.u])}for(const u of P.f)if(canAtk(u))atkTargets(p,u).forEach(t=>m.push(['atk',u.u,t]));return m}
const doMove=(p,m)=>m[0]==='play'?play(p,m[1],m[2]):attack(p,m[1],m[2]);
function sim(p,m,fn){const o=G,q=quiet;quiet=1;G=JSON.parse(JSON.stringify(o));G.p[1-p].t=[];doMove(p,m);const r=fn();G=o;quiet=q;return r}
function best(p,noise,deep){const b=score(p);let l=moves(p).map(m=>({m,v:sim(p,m,()=>score(p))}));if(deep){l.sort((a,b)=>b.v-a.v);l=l.slice(0,7).map(e=>({m:e.m,v:e.v>5e3?e.v:Math.max(e.v,sim(p,e.m,()=>Math.max(-1e9,...moves(p).slice(0,26).map(m=>sim(p,m,()=>score(p)))))-.01)}))}
  l.forEach(e=>e.v+=(Math.random()-.5)*noise);l.sort((a,b)=>b.v-a.v);return l[0]&&l[0].v>b+.05?l[0].m:null}
const LIV=[['Facile',7,0],['Normale',1.600,0],['Difficile',0,1]];
const aiMove=(p,l)=>best(p,LIV[l][1],LIV[l][2]);
if(typeof module!=='undefined')module.exports={C,MAZZI,KW,newGame,startTurn,endTurn,aiMove,doMove,get G(){return G},setQuiet:v=>quiet=v,EVs:()=>EV,mulligan,snap};
