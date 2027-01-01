/* Tutto quello che si ritocca facilmente: posti, edifici, prezzi, cittadini, domande, sabotaggi.
   Soldi in migliaia di euro. Personaggi, comitati e azienda sono inventati. */
/* ---------- i cittadini: sei gruppi, ognuno con il suo umore da 0 a 100 ---------- */
const GRU={fam:{n:'Famiglie',c:0xe8894a,q:8},pen:{n:'Pensionati',c:0x8f7fd0,q:7},amb:{n:'Ambientalisti',c:0x4fae62,q:6},com:{n:'Commercianti',c:0xd9a62e,q:5},rag:{n:'Ragazzi',c:0x3fa3d8,q:5},agr:{n:'Agricoltori',c:0xa9744a,q:4}};
/* ---------- i posti sulla mappa ---------- */
const SITI={
 sbo:{n:'San Bovio',c:'Peschiera Borromeo',x:9.315,y:45.452,am:'lago',ope:{parco:[8,66],scuola:[-180,12],campo:[-92,118],park:[100,52],merc:[25,43],piazza:[-107,24],orti:[128,-52],festa:[-27,50],pisc:[-27,52],wifi:[-64,50],bus:[-50,23]},sale:2,soldi:3500,ter:900,ren:42,ap:0,op:{fam:44,pen:38,amb:33,com:55,rag:58,agr:46},d:'Il paese vero: la grande area dismessa di via Trieste, di fronte al grill. Idroscalo a ovest, laghetti a est.',acqua:3,rete:3,seme:11,muro:[0xc98a62,0xe4c79c,0xd8a878,0xefe2cc]},
 rho:{n:'Rho',c:'Area ex industriale',x:9.04,y:45.53,am:'fabbriche',sale:2,soldi:3050,ter:650,ren:46,ap:0,op:{fam:46,pen:44,amb:40,com:60,rag:56,agr:50},d:'Capannoni dismessi e corrente in abbondanza. Il posto più facile per cominciare.',acqua:2,rete:3,seme:23,muro:[0xd9b48a,0xc9c4ba,0xb98a6a,0xe6dccb]},
 lac:{n:'Lacchiarella',c:'Pianura a sud di Milano',x:9.14,y:45.32,am:'risaie',sale:2,soldi:3500,ter:800,ren:44,ap:0,op:{fam:48,pen:44,amb:34,com:52,rag:54,agr:26},d:'Risaie e aironi. Gli agricoltori non vogliono perdere i campi.',acqua:3,rete:2,seme:31,muro:[0xd99a72,0xe8c98e,0xc9835e,0xf0e0c0]},
 brg:{n:'Dalmine',c:'Provincia di Bergamo',x:9.61,y:45.65,am:'fiume',sale:3,soldi:4250,ter:950,ren:66,ap:0,op:{fam:44,pen:42,amb:38,com:58,rag:52,agr:44},d:'Terra di acciaio e di gente pratica. Tre sale server in un colpo solo.',acqua:2,rete:3,seme:47,muro:[0xc9a27c,0xd8cdbb,0xb87858,0xe9d8b8]},
 bre:{n:'Brescia',c:'Periferia sud',x:10.22,y:45.52,am:'fabbriche',sale:3,soldi:4500,ter:1000,ren:70,ap:1,op:{fam:42,pen:40,amb:36,com:57,rag:54,agr:42},d:'Il teleriscaldamento qui è di casa: il calore dei server piace.',acqua:2,rete:3,seme:59,muro:[0xd2a679,0xe6d3ae,0xb9825e,0xcfc6b8]},
 cre:{n:'Cremona',c:'Lungo il Po',x:10.02,y:45.13,am:'fiume',sale:2,soldi:3850,ter:850,ren:56,ap:1,op:{fam:46,pen:36,amb:36,com:50,rag:52,agr:34},d:'Città di violini: qui il rumore non lo perdona nessuno.',acqua:3,rete:2,seme:67,muro:[0xc77f5a,0xd89a6a,0xe8c79a,0xb86e4e]},
 man:{n:'Mantova',c:'Tra i laghi',x:10.79,y:45.16,am:'lago',sale:3,soldi:5000,ter:1200,ren:78,ap:2,op:{fam:40,pen:36,amb:28,com:48,rag:50,agr:38},d:'Laghi, fior di loto e un panorama che tutti vogliono difendere.',acqua:3,rete:2,seme:73,muro:[0xd08c5e,0xe9cfa2,0xc0785a,0xf0dfc2]},
 val:{n:'Valtellina',c:'Vicino a Sondrio',x:9.87,y:46.165,am:'monti',sale:3,soldi:5300,ter:1100,ren:90,ap:2,op:{fam:42,pen:38,amb:30,com:54,rag:50,agr:36},d:'Aria fresca e corrente dalle dighe. Raffreddare costa pochissimo.',acqua:3,rete:3,seme:83,muro:[0xe9e2d4,0xd8c4a0,0xc9a882,0xefe8da]}};
/* ---------- cosa si costruisce in cantiere ----------
   g = lotto grande, t = secondi di lavoro, r = rumore a lavori finiti, e = umore a fine lavori */
const EDI={
 cab:{n:'Cabina elettrica',p:320,t:36,r:0,d:'Porta la corrente al cantiere',ob:1},
 sala:{n:'Sala server',p:950,t:92,r:1,g:1,d:'Il cuore del data center',ob:1,i:{amb:-6,agr:-5,pen:-4,fam:-3}},
 gen:{n:'Generatori',p:380,t:54,r:3,d:'Se manca la corrente partono loro. Rumorosi',ob:1,i:{pen:-4,amb:-4}},
 fa:{n:'Raffreddamento ad aria',p:260,t:48,r:3,d:'Costa poco, ma ronza giorno e notte',ob:1,fre:1,e:{pen:-4,fam:-3}},
 fh:{n:'Raffreddamento ad acqua',p:400,t:56,r:1,d:'Silenzioso, ma beve tanta acqua',ob:1,fre:1,e:{amb:-8,agr:-7}},
 fc:{n:'Recupero di calore',p:620,t:68,r:1,d:'Il calore dei server scalda le case del paese',ob:1,fre:1,e:{pen:11,fam:9,amb:6}},
 fib:{n:'Centrale della fibra',p:290,t:44,r:0,d:'Collega i server al mondo',ob:1},
 uff:{n:'Uffici',p:340,t:50,r:0,d:'Posti di lavoro per la gente del posto',e:{com:7,rag:6,fam:3}}};
/* difese e mitigazioni: vanno in un punto fisso */
const DIF={
 bosco:{n:'Bosco di confine',p:210,t:12,d:'Nasconde il cantiere e frena il rumore',ru:2,e:{amb:9,fam:5,pen:3}},
 barr:{n:'Barriera antirumore',p:150,t:10,d:'Il paese torna a dormire',ru:3,e:{pen:8,fam:6,amb:-2}},
 tel:{n:'Telecamere',p:130,t:5,d:'Ti dicono dove sta succedendo qualcosa',e:{rag:-2}},
 gua:{n:'Guardiano con il cane',p:190,t:4,d:'Fa la ronda e scaccia i sabotatori',e:{com:1}},
 fari:{n:'Fari di notte',p:90,t:5,d:'Chi si avvicina si vede da lontano',e:{pen:-3,amb:-2}}};
/* ---------- opere per il paese: chi piace a uno dispiace a un altro ---------- */
const OPE={
 parco:{n:'Parco con gli scivoli',p:260,t:14,x:69,z:-32,d:'Alberi, giochi e panchine',e:{amb:9,fam:9,com:-4}},
 scuola:{n:'Scuola nuova',p:420,t:20,x:85,z:-32,d:'Aule luminose e tetto solare',e:{fam:12,amb:4,rag:3,agr:-4}},
 campo:{n:'Campo da calcio',p:230,t:13,x:119,z:6,d:'Partite e urla fino a sera',e:{rag:11,fam:5,pen:-7}},
 park:{n:'Parcheggio grande',p:160,t:10,x:119,z:-35.5,d:'I negozi ringraziano, gli alberi no',e:{com:10,pen:4,amb:-10}},
 piazza:{n:'Fontana in piazza',p:280,t:14,x:77,z:13,d:'La piazza torna un salotto',e:{pen:7,com:8,fam:3,agr:-4}},
 orti:{n:'Orti dei nonni',p:100,t:9,x:69,z:53,d:'Pomodori, zucchine e chiacchiere',e:{pen:10,amb:4,rag:-3}},
 merc:{n:'Mercato contadino',p:130,t:10,x:86,z:53,d:'Formaggi e verdure a chilometro zero',e:{agr:12,amb:3,com:-7}},
 wifi:{n:'Fibra gratis per tutti',p:190,t:8,x:93.5,z:20,d:'Internet velocissimo in ogni casa',e:{rag:10,com:7,pen:-5}},
 bus:{n:'Linea dell’autobus',p:170,t:8,x:45,z:38.5,d:'Una corsa ogni dieci minuti, fino a Milano',e:{rag:8,pen:7,com:4,amb:4}},
 pisc:{n:'Piscina',p:300,t:14,x:119,z:-35.5,d:'Scivoli e ombrelloni',e:{rag:9,fam:8}},
 festa:{n:'Festa di paese',p:80,t:4,x:77,z:20,d:'Musica e salamelle. Si può rifare',rip:75,e:{fam:3,rag:4,com:4,pen:-3,amb:-1}}};
/* ---------- promesse: si mantengono costruendo, o si pagano care ---------- */
const PRO={
 notte:{c:'Silenzio di notte',b:'il silenzio di notte',n:'Niente lavori di notte',g:'pen'},
 bosco:{c:'Un bosco',b:'il bosco',n:'Un bosco attorno al cantiere',g:'amb',k:'bosco'},
 barr:{c:'Barriera antirumore',b:'la barriera',n:'Una barriera contro il rumore',g:'fam',k:'barr'},
 fc:{c:'Calore alle case',b:'il calore nelle case',n:'Il calore dei server alle case',g:'pen',k:'fc'},
 campo:{c:'Campo da calcio',b:'il campo da calcio',n:'Un campo da calcio',g:'rag',k:'campo'},
 scuola:{c:'Scuola nuova',b:'la scuola',n:'Una scuola nuova',g:'fam',k:'scuola'},
 merc:{c:'Mercato contadino',b:'il mercato',n:'Un mercato per i contadini',g:'agr',k:'merc'},
 uff:{c:'Posti di lavoro',b:'il lavoro per noi',n:'Uffici con posti di lavoro',g:'com',k:'uff'},
 bus:{c:'Più autobus',b:'l’autobus ogni dieci minuti',n:'Una linea dell’autobus potenziata',g:'rag',k:'bus'}};
/* ---------- le domande in assemblea ---------- */
const DOM=[
 {g:'pen',f:1,c:'Nonna Pina',t:'Io alle nove vado a letto. Con le vostre ruspe chi dorme più?',r:[['Di notte il cantiere si ferma, parola mia.',{pen:9,fam:4},0,'notte'],['Le regalo i doppi vetri!',{pen:5,amb:-2},60],['Il progresso fa un po’ di rumore, signora.',{pen:-10,com:2}]]},
 {g:'amb',f:0,c:'Il professor Tarcisio',t:'Quanti alberi taglierete? E quanti ne pianterete?',r:[['Pianteremo un bosco intero sul confine.',{amb:9,fam:3},0,'bosco'],['Nessun taglio: costruiamo su terreno già usato.',{amb:4,agr:2}],['Gli alberi ricrescono da soli.',{amb:-12,com:1}]]},
 {g:'fam',f:1,c:'Marta, mamma di due bimbi',t:'I miei figli giocano a cento metri da qui. Siete sicuri che sia un bene?',r:[['Per loro costruiamo una scuola nuova.',{fam:10,rag:2},0,'scuola'],['Venite a visitare il cantiere, vi mostro tutto.',{fam:5,pen:2},20],['Fateli giocare più in là.',{fam:-14,rag:-6}]]},
 {g:'agr',f:0,c:'Ambrogio, coltivatore',t:'L’acqua serve ai campi. La bevete tutta voi?',r:[['Vi apriamo un mercato e l’acqua resta vostra.',{agr:10,com:-3},0,'merc'],['Useremo acqua in circolo, sempre la stessa.',{agr:4,amb:3}],['Con tutta quella che c’è, ne avanza.',{agr:-11,amb:-6}]]},
 {g:'com',f:0,c:'Gigi del bar',t:'E a noi del paese cosa ci viene in tasca?',r:[['Uffici qui, con gente del posto che pranza da lei.',{com:9,rag:3},0,'uff'],['Gli operai faranno colazione al bar ogni mattina.',{com:6},15],['La gloria di avere i server.',{com:-7,rag:1}]]},
 {g:'rag',f:0,c:'Kevin, terza superiore',t:'Bello. Ma il campetto dove lo mettete?',r:[['Un campo vero, con le porte e le luci.',{rag:10,fam:2,pen:-3},0,'campo'],['Vi insegniamo a programmare, d’estate.',{rag:6,fam:3},25],['Il campetto è superato, usate il telefono.',{rag:-10,fam:-4}]]},
 {g:'fam',f:0,c:'Davide, papà di due gemelle',t:'Quel ronzio continuo arriva fino in cameretta. Cosa fate?',r:[['Una barriera antirumore, prima di tutto.',{fam:9,pen:6},0,'barr'],['Spostiamo le ventole dal lato opposto.',{fam:4,pen:3},50],['È quasi musica rilassante.',{fam:-9,pen:-7,rag:1}]]},
 {g:'pen',f:0,c:'Il signor Osvaldo',t:'Fate tutto quel calore e poi lo buttate via? D’inverno pago una bolletta!',r:[['Lo porto nei termosifoni delle case.',{pen:10,fam:6,amb:4},0,'fc'],['Le offro uno sconto sulla bolletta.',{pen:6},70],['Il calore si disperde, è la fisica.',{pen:-6,rag:1}]]},
 {g:'amb',f:1,c:'Giulia del comitato',t:'Consumate come una città. Da dove arriva la corrente?',r:[['Tutta da fonti rinnovabili, contratto alla mano.',{amb:8,rag:3},90],['In parte dal sole: pannelli sui tetti.',{amb:5},40],['Dalla presa.',{amb:-11,com:2,rag:3}]]},
 {g:'com',f:1,c:'Ornella, fioraia',t:'I camion bloccano la strada e i clienti non arrivano.',r:[['I camion passano solo fuori orario.',{com:6,fam:3},30],['Le asfalto la via del negozio.',{com:7,amb:-4},55],['I camion passano quando devono.',{com:-10,pen:-4}]]},
 {g:'agr',f:1,c:'Teresa, della cascina',t:'Mio nonno arava quel campo. Voi ci mettete il cemento.',r:[['Tengo metà del terreno coltivato da voi.',{agr:9,amb:4},60],['Ha ragione: metterò una targa per suo nonno.',{agr:4,pen:4},5],['Il cemento non ha bisogno di pioggia.',{agr:-12,amb:-6}]]},
 {g:'rag',f:1,c:'Aisha, studentessa',t:'Dentro ci sarà l’intelligenza artificiale? Possiamo vederla?',r:[['Una giornata aperta per tutta la scuola.',{rag:7,fam:4},20],['Certo: vi assumo appena finite gli studi.',{rag:5,com:1}],['È segreto.',{rag:-6,fam:-3}]]},
 {g:'pen',f:1,c:'La signora Luisa',t:'Quel capannone è brutto. Dalla finestra io vedevo il tramonto.',r:[['Lo coloro come il cielo della sera.',{pen:6,fam:3},45],['La invito a scegliere il colore con me.',{pen:5,amb:1},10],['Si vede ancora, se si sporge.',{pen:-9,rag:2}]]},
 {g:'com',f:0,c:'Beppe, idraulico',t:'Assumete ditte della zona o arrivano tutti da fuori?',r:[['Metà del lavoro a imprese di qui.',{com:9,agr:2},70],['Chi è bravo lavora, da qualunque parte venga.',{com:2,rag:1}],['Le ditte le ho già.',{com:-9}]]},
 {g:'fam',f:1,c:'Chiara, infermiera',t:'Se i generatori si accendono, che aria respiriamo?',r:[['Filtri nuovi e controlli pubblici ogni mese.',{fam:6,amb:6},65],['Si accendono solo in emergenza.',{fam:3,amb:1}],['Meno di un’automobile. Più o meno.',{fam:-9,amb:-8}]]},
 {g:'amb',f:0,c:'Sandro, birdwatcher',t:'Qui nidificano gli aironi. Lo sapeva?',r:[['Sposto i lavori rumorosi lontano dai nidi.',{amb:7,agr:3},35],['Metto cassette nido e una telecamera per la scuola.',{amb:6,fam:3},25],['Gli aironi hanno le ali.',{amb:-13,fam:-4}]]}];
/* offerte finali al Comune, prima del voto */
const OFF=[{n:'Stretta di mano',p:0,v:0,d:'Nessun regalo'},{n:'Un contributo al Comune',p:200,v:4,d:'Strade e lampioni nuovi'},{n:'Un accordo generoso',p:480,v:8,d:'Tasse locali più basse per tutti'}];
/* ---------- sabotaggi: succedono solo dove non stai guardando ---------- */
const SAB={
 cavo:{n:'Cavo tagliato',d:'Il cantiere è al buio: lavori fermi',x:-33.5,z:11,p:45,fer:1},
 gru:{n:'Gru manomessa',d:'La gru non si muove più',x:16.6,z:-2.2,p:70,fer:.35},
 gomma:{n:'Gomma bucata',d:'Il camion blocca l’ingresso',x:27.5,z:15.4,p:25,fer:.55},
 vern:{n:'Scritte sulla recinzione',d:'Il paese ride, tu un po’ meno',x:-12,z:22.8,p:15,fer:0,op:-1}};
/* chi guida il comitato, posto per posto: tratta con te prima di ogni voto */
const CAPO={sbo:{n:'Roxanne',r:'Presidente del comitato No Data Center',
 ap:['“San Bovio non è in vendita. Ma so ascoltare: mi dia una cosa concreta e ne parliamo.”','“Ci rivediamo. Io le promesse me le segno tutte. Oggi cosa porta al paese?”','“Siamo all’ultimo voto. Se vuole il mio sì, deve meritarselo.”'],
 ok:'“Va bene. Ma la tengo d’occhio, un mattone alla volta.”',nì:'“Verrò con il casco e con mille domande.”',no:'“Ah sì? Allora ci vediamo al cancello!”',
 gr:['San Bovio non si tocca!','Dov’è finito il nostro prato?','Io le promesse me le segno!','Avanti, che qui non passa nessuno!']}};
/* la trattativa per il terreno: chi risponde e come */
const TER={su:['“Il terreno è di tutti. Il prezzo è {A}. Ma i soldi non bastano: cosa fa per il paese?”'],
 poco:['“Con questa cifra non ci compro neanche le panchine.”','“Mi sta offrendo le briciole.”','“Per quel prezzo ci tengo le erbacce.”'],
 pro:['“I soldi li vedo. E per la gente, cosa resta?”','“Un assegno non pianta alberi. Prometta qualcosa.”','“E al paese cosa racconto? Che ho incassato?”'],
 quasi:['“Ci siamo quasi. Un passo ancora.”','“Mi convinca del tutto.”'],
 manca:'“Senza {b} da qui non passa.”',si:'“Affare fatto. Ma ogni promessa finisce a verbale.”',via:'“Basta così. Intanto un’altra azienda ha chiamato: il prezzo sale.”'};
const SCUSE=['“Volevo solo dormire!”','“Mi ha mandato mia nonna.”','“Pensavo fosse il campetto.”','“Il ronzio mi perseguita.”','“Ero venuto a vedere la gru.”','“Cercavo il mio gatto. Con le pinze.”'];
const SLOG=['NO DATA CENTER','VOGLIO DORMIRE','PIÙ ALBERI\nMENO SERVER','GIÙ LE MANI\nDAL PRATO','E L’ACQUA?','SÌ AL LAVORO','FIBRA\nPER TUTTI','BASTA CAMION'];
