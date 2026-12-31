/* Ospedale - tutto quello che si ritocca: reparti, macchine, prezzi, consigli della Direzione Sanitaria */
/* m = moduli occupati, p = prezzo, li = passo della storia che lo sblocca, kw = corrente, gas = serve la centrale, te = secondi di cura,
   fe = tariffa a paziente, st = costi al minuto (medici, infermieri, materiali), po = posti, ter = solo piano terra, sl = macchine installabili, ac = accessori */
const CAT={acc:['Accoglienza',0x3f8fc4],dia:['Diagnostica',0x5b6fc0],cur:['Reparti',0x3f9d7d],chi:['Chirurgia',0x2a9a9a],tec:['Tecnica',0xd08a35],ser:['Servizi',0x9a6fb0],uff:['Direzione',0xb08a3c],est:['Esterni',0x6f8f3f],sva:['Svago',0x4f9a4f],neg:['Negozi',0xd8707c]};
const REP={
 acc:{n:'Accettazione',c:'acc',m:1,p:6000,li:0,ter:1,te:2.2,po:2,st:60,d:'Da qui passano tutti i pazienti.'},
 att:{n:'Sala d’attesa',c:'acc',m:1,p:7000,li:2,st:20,q:6,d:'Chi aspetta comodo non se ne va.'},
 amb:{n:'Ambulatorio SSN',c:'cur',m:1,p:9000,li:1,te:6,po:1,fe:700,st:120,d:'Visite convenzionate: tanti pazienti, tariffa bassa.'},
 sol:{n:'Ambulatorio solventi',c:'cur',m:1,p:26000,li:7,te:8,po:1,fe:2400,st:170,d:'Visite private in un ambiente curato. Pochi pazienti, tariffa alta.'},
 cab:{n:'Cabina elettrica',c:'tec',m:1,p:14000,li:3,ter:1,st:60,kwp:260,d:'260 kW in più per le macchine grandi.'},
 rad:{n:'Radiologia',c:'dia',m:2,p:16000,li:4,te:6,po:1,st:180,sl:['rx','tac','rm'],ac:'ini',d:'Sala schermata con zona comandi. Scegli tu la macchina.'},
 ing:{n:'Ingegneria clinica',c:'tec',m:1,p:15000,li:5,st:110,d:'I tecnici fanno manutenzione prima che le macchine si fermino.'},
 dia:{n:'Diagnostica',c:'dia',m:1,p:9000,li:6,te:5,po:1,st:130,sl:['eco','ecg','mam','end'],d:'Ecografo, ECG, mammografo o endoscopia.'},
 pul:{n:'Pulizie',c:'ser',m:1,p:9000,li:7,st:70,q:9,d:'Reparti puliti, infezioni lontane.'},
 gas:{n:'Centrale gas medicali',c:'tec',m:1,p:22000,li:8,ter:1,st:80,gasp:1,d:'Ossigeno, aria e vuoto per sale e letti.'},
 rec:{n:'Recovery',c:'chi',m:1,p:20000,li:9,te:6,po:2,fe:900,st:160,gas:1,kw:10,d:'Il risveglio dopo l’intervento.'},
 so:{n:'Sala operatoria',c:'chi',m:2,p:42000,li:10,te:11,po:1,st:420,gas:1,kw:35,sl:['gen','ort','car','neu','rob'],ac:'pen',d:'Scegli la specialità: cambia tutta la dotazione.'},
 men:{n:'Mensa',c:'ser',m:2,p:20000,li:11,st:90,q:9,kw:15,d:'Pasti per pazienti e personale.'},
 deg:{n:'Degenza',c:'cur',m:1,p:17000,li:12,te:10,po:2,fe:1500,st:170,gas:1,kw:5,d:'Camera a due letti con testaletto.'},
 rif:{n:'Smaltimento rifiuti',c:'ser',m:1,p:12000,li:13,ter:1,st:60,q:8,d:'Rifiuti sanitari separati e tracciati.'},
 ps:{n:'Pronto soccorso',c:'cur',m:2,p:38000,li:14,ter:1,te:7,po:2,fe:1900,st:380,gas:1,kw:15,d:'Due postazioni sempre pronte.'},
 ste:{n:'Sterilizzazione',c:'tec',m:1,p:24000,li:16,st:90,kw:30,b:'chi',d:'Ferri sterili: +25% sugli interventi.'},
 eme:{n:'Emodinamica',c:'dia',m:2,p:48000,li:17,te:9,po:1,st:380,gas:1,kw:20,sl:['ang'],ac:'pol',d:'Sala per angiografo e poligrafo.'},
 far:{n:'Farmacia',c:'ser',m:1,p:18000,li:17,st:80,b:'tut',d:'+10% su tutte le prestazioni.'},
 lab:{n:'Laboratorio analisi',c:'dia',m:1,p:26000,li:15,te:4,po:2,fe:700,st:150,kw:15,d:'Esami del sangue in pochi minuti.'},
 tra:{n:'Trasporti interni',c:'ser',m:1,p:14000,li:18,st:70,d:'Barelle e carrozzine: tutti si muovono più in fretta.'},
 ti:{n:'Terapia intensiva',c:'cur',m:2,p:68000,li:19,te:13,po:2,fe:5200,st:620,gas:1,kw:30,d:'Ventilatori, pompe e monitor per i casi più seri.'},
 rtp:{n:'Radioterapia',c:'cur',m:2,p:90000,li:18,te:9,po:1,st:520,kw:30,sl:['lin','cyb'],d:'Bunker schermato. Sta bene anche nel seminterrato.'},
 bio:{n:'Biobanca',c:'ser',m:1,p:45000,li:16,st:120,gas:1,kw:15,q:3,d:'Campioni a -196 °C. Raddoppia i fondi della ricerca.'},
 das:{n:'Direzione sanitaria',c:'uff',m:1,p:18000,li:6,st:110,q:5,d:'L’ufficio di Camilla: premi degli audit più alti del 25%.'},
 amm:{n:'Amministrazione e contabilità',c:'uff',m:1,p:22000,li:9,st:90,d:'Costi di gestione più bassi del 15%.'},
 per:{n:'Personale e formazione',c:'uff',m:1,p:24000,li:12,st:100,d:'Squadre preparate: cure più veloci del 10%.'},
 it:{n:'Sistemi informativi',c:'uff',m:1,p:28000,li:11,st:90,kw:15,d:'Cartella elettronica: accettazione due volte più rapida.'},
 dig:{n:'Direzione generale',c:'uff',m:2,p:52000,li:13,st:260,q:4,d:'Convenzioni migliori: +5% su tutte le prestazioni.'},
 ris:{n:'Ricerca scientifica',c:'uff',m:2,p:75000,li:15,st:280,kw:15,q:5,d:'Ogni minuto arrivano fondi: di più con laboratorio, biobanca e grandi macchine.'},
 geg:{n:'Gruppo elettrogeno',c:'tec',m:1,p:32000,li:16,ter:1,st:40,d:'Se salta la corrente, l’ospedale non si ferma.'}};
const MAC={
 rx:{n:'Radiografia digitale',p:18000,kw:40,fe:1100,te:5},tac:{n:'TAC',p:48000,kw:90,fe:2300,te:7},rm:{n:'Risonanza magnetica',p:95000,kw:110,fe:3900,te:10},
 eco:{n:'Ecografo',p:11000,kw:3,fe:950,te:5},ecg:{n:'ECG e prova da sforzo',p:8000,kw:3,fe:800,te:5},mam:{n:'Mammografo',p:26000,kw:12,fe:1500,te:6},end:{n:'Endoscopia',p:32000,kw:6,fe:2000,te:8},
 gen:{n:'Chirurgia generale',p:32000,kw:15,fe:5200,te:11},ort:{n:'Ortopedia',p:56000,kw:25,fe:7400,te:12},car:{n:'Cardiochirurgia',p:95000,kw:35,fe:11500,te:14},neu:{n:'Neurochirurgia',p:125000,kw:30,fe:14500,te:15},rob:{n:'Chirurgia robotica',p:190000,kw:40,fe:19500,te:14},
 lin:{n:'Acceleratore lineare',p:240000,kw:90,fe:14500,te:9},cyb:{n:'Radiochirurgia robotica',p:330000,kw:80,fe:19000,te:11},
 ang:{n:'Angiografo',p:115000,kw:100,fe:8800,te:9}};
const ACC={ini:{n:'Iniettore di mezzo di contrasto',p:16000,b:.25},pen:{n:'Pensili e sala integrata',p:38000,b:.25},pol:{n:'Poligrafo',p:28000,b:.35}};
const EST={pdi:{n:'Parcheggio dipendenti',p:15000,li:8,st:12,q:2,d:'Posti per infermieri e tecnici: arrivano sereni, cure più veloci del 5%.'},pme:{n:'Parcheggio medici',p:22000,li:10,st:14,q:2,d:'Posti riservati vicino all’ingresso: +4% su tutte le prestazioni.'},mer:{n:'Scarico merci',p:18000,li:7,st:30,q:3,d:'Furgoni con farmaci, pasti e biancheria. Costi più bassi dell’8%.'},hall:{n:'Hall d’ingresso',p:38000,li:4,st:40,q:5,d:'Un ingresso accogliente. Poi diventa la hall del futuro.'},via:{n:'Strada interna',p:12000,li:5,st:10,q:2,d:'Oggi è uno sterrato. Migliorala fino al viale con la navetta.'},amb:{n:'Ambulanze',p:26000,li:15,st:160,d:'Portano pazienti al pronto soccorso.'},par:{n:'Parcheggio visitatori',p:16000,li:9,st:20,q:5,d:'Sosta a pagamento. Se lo potenzi diventa un silos.'},gia:{n:'Giardino',p:14000,li:13,st:15,q:7,d:'Verde e panchine per chi aspetta.'},eli:{n:'Eliporto',p:260000,li:21,st:300,d:'Elisoccorso per i traumi più gravi.'}};
/* i consigli della dott.ssa Camilla: t = tipo (r reparto, m macchina, c curati, e esterno, p piano, a moduli) */
const STORIA=[
 {t:'r',k:'acc',s:'Benvenuto! Partiamo dalle basi: ai pazienti serve qualcuno che li accolga. Costruisci l’accettazione.',e:4000},
 {t:'r',k:'amb',s:'Ora un medico che li visiti. Apri il primo ambulatorio, vicino all’ingresso.',e:5000},
 {t:'c',n:6,s:'Bene così. Lascia lavorare il reparto: vediamo i primi 6 pazienti curati.',e:12000},
 {t:'r',k:'cab',s:'Audit elettrico: con questo contatore una TAC non parte nemmeno. Serve la cabina elettrica.',e:10000},
 {t:'m',k:['rx','tac','rm'],s:'Adesso la radiologia. Costruisci la sala, poi toccala e installa la prima macchina.',e:16000},
 {t:'r',k:'ing',s:'Le macchine si usurano. Con l’ingegneria clinica i tecnici arrivano prima del guasto.',e:12000},
 {t:'m',k:['eco','ecg','mam','end'],s:'Mancano gli esami veloci. Apri una diagnostica e scegli cosa metterci.',e:12000},
 {t:'r',k:'pul',s:'Ho fatto un giro in corridoio: i pavimenti non mi convincono. Servono le pulizie.',e:9000},
 {t:'r',k:'gas',s:'Prima di pensare alla chirurgia: ossigeno, aria e vuoto. Costruisci la centrale gas.',e:14000},
 {t:'r',k:'rec',s:'Chi esce dalla sala deve svegliarsi in sicurezza. Prima la recovery, poi il bisturi.',e:14000},
 {t:'m',k:['gen','ort','car','neu','rob'],s:'È il momento: sala operatoria. La specialità la scegli tu.',e:30000},
 {t:'r',k:'men',s:'Il personale mangia panini alla macchinetta. Costruisci la mensa, te ne saranno grati.',e:14000},
 {t:'r',k:'deg',s:'Dopo l’intervento qualcuno deve restare. Apri una camera di degenza.',e:15000},
 {t:'r',k:'rif',s:'Audit rifiuti: i contenitori gialli non possono stare in corridoio. Serve lo smaltimento.',e:14000},
 {t:'r',k:'ps',s:'La città ci chiama. Apriamo il pronto soccorso.',e:30000},
 {t:'e',k:'amb',s:'Il pronto soccorso c’è, mancano le ambulanze.',e:22000},
 {t:'r',k:'geg',s:'E se va via la luce durante un intervento? Il gruppo elettrogeno non è un lusso.',e:20000},
 {t:'p',n:2,s:'Qui sotto siamo stretti. Costruisci il primo piano.',e:45000},
 {t:'m',k:['ang'],s:'Gli infarti non aspettano. Prepara l’emodinamica e installa l’angiografo.',e:60000},
 {t:'r',k:'ti',s:'Per i casi più seri serve la terapia intensiva.',e:50000},
 {t:'c',n:400,s:'Siamo un ospedale vero. Portiamo a 400 i pazienti curati.',e:80000},
 {t:'e',k:'eli',s:'Ultimo sogno: l’eliporto. Da quel giorno arriveranno pazienti da tutta la regione.',e:100000},
 {t:'r',k:'sol',s:'Adesso guardiamo al futuro. Chi vuole una visita privata merita un ambiente curato: apri l’ambulatorio solventi.',e:30000},
 {t:'r',k:'dig',s:'Siamo grandi, serve una guida. Prepara gli uffici della direzione generale.',e:40000},
 {t:'r',k:'amm',s:'I conti si moltiplicano. Con amministrazione e contabilità spenderemo meno.',e:30000},
 {t:'m',k:['lin','cyb'],s:'Apriamo la radioterapia: un bunker schermato e un acceleratore lineare.',e:120000},
 {t:'r',k:'bio',s:'I campioni di oggi sono le cure di domani. Costruisci la biobanca.',e:60000},
 {t:'r',k:'ris',s:'Abbiamo dati, campioni e macchine: è ora di fare ricerca scientifica.',e:90000},
 {t:'l',k:'hall',n:2,s:'Chi entra deve restare a bocca aperta. Trasforma l’ingresso nella hall del futuro.',e:120000},
 {t:'l',k:'via',n:3,s:'Dal parcheggio si cammina troppo. Costruisci il viale con la navetta elettrica.',e:150000}
];

/* reparti uguali e vicini: il muro in mezzo sparisce e diventano uno solo, piu' veloce */
const UNISCI={acc:'Grande accettazione',att:'Grande sala d’attesa',deg:'Reparto di degenza',rec:'Grande recovery',men:'Grande mensa',ps:'Grande pronto soccorso',ti:'Grande terapia intensiva',lab:'Grande laboratorio',amb:'Poliambulatorio SSN',sol:'Poliambulatorio solventi',amm:'Grande amministrazione',bio:'Grande biobanca',far:'Grande farmacia',ing:'Grande ingegneria clinica'};
/* ingresso e strada: anche loro crescono a gradini */
const HALL=[null,{n:'Hall d’ingresso',ar:1.06},{n:'Hall del futuro',p:220000,ar:1.18,q:10,d:'Marmo, cascata, palme e robot di accoglienza'}],VIA=[{n:'Sterrato',ar:1},{n:'Strada battuta',ar:1.03},{n:'Strada asfaltata',p:45000,ar:1.07,q:2,d:'Marciapiedi e lampioni'},{n:'Viale con navetta',p:150000,ar:1.14,q:5,d:'Palme, ciclabile e navetta elettrica'}];
const PMED=[null,{n:'Parcheggio medici',ar:1,ef:'+4% prestazioni'},{n:'Parcheggio medici plus',p:60000,ar:1,ef:'+8% prestazioni',d:'Pensiline solari e colonnine elettriche'}],PDIP=[null,{n:'Parcheggio dipendenti',ar:1,ef:'Cure +5%'},{n:'Parcheggio dipendenti solare',p:55000,ar:1,ef:'Cure +5%, costi −5%',d:'Pensiline con pannelli solari: costi più bassi del 5%'}];
const MERCI=[null,{n:'Scarico merci',ar:1},{n:'Magazzino automatico',p:90000,ar:1,q:4,d:'Robot e nastro: il doppio delle consegne'}];
/* il parcheggio: posti, prezzo per arrivarci, arrivi in piu' */
const SILOS=[null,{n:'Parcheggio visitatori',po:10,ar:1.12},{n:'Silos a due piani',po:26,p:65000,ar:1.2},{n:'Silos a quattro piani',po:42,p:160000,ar:1.3}];
const SOSTA=[{n:'Gratis',e:0,ar:1.06,q:3},{n:'Normale',e:120,ar:1,q:0},{n:'Cara',e:240,ar:.88,q:-4}];
