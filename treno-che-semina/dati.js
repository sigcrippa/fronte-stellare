/* Il Treno che Semina - tutto quello che si puo' ritoccare: mondi, richieste, treni */
const ELE={P:['Pioggia','#4db3e6'],S:['Semi','#8fc24a'],O:['Sole','#ffb52e'],N:['Neve','#dff1fb']};
/* c = colore del suolo, a = acqua, nv = neve, e = erba/terra, l = lucido
   pr = piante grandi [forma, quante, min, max]; fi = piante piccole [tipo, quante, colore, min, max] */
const MONDI=[
 {n:'Deserto',c:0xb0a28b,e:0,l:0,pr:[['sasso',.05,.25,.7],['secco',.022,.8,1.3],['sterpo',.05,.6,1.1]],fi:[]},
 {n:'Terra bagnata',c:0x6b5138,e:.5,l:.55,pr:[],fi:[]},
 {n:'Terra seminata',c:0x8f7350,e:.6,l:0,pr:[],fi:[[1,.3,0x9ccb55,.35,.6]]},
 {n:'Sabbia calda',c:0xe0b368,e:0,l:0,pr:[['sasso',.03,.3,.6]],fi:[]},
 {n:'Neve fresca',c:0xeaf1f6,nv:1,e:0,l:.12,pr:[],fi:[]},
 {n:'Foresta',f:'PS',c:0x5a7a38,e:1,l:0,an:'orso',pr:[['albero',.5,.85,1.35],['cespo',.16,1.1,1.9],['sasso',.04,.4,.9]],fi:[[1,.8,0x9cc060,.8,1.4],[2,.05,0xffffff,.7,1]]},
 {n:'Palude delle rane',f:'SP',c:0x4a5a2c,e:.8,l:.5,an:'rana',w:n=>ss(.4,.56,n)*.75,pr:[['salice',.1,1,1.5],['ninfea',.42,.7,1.3,1],['cespo',.08,.8,1.4]],fi:[[5,.6,0x9aa850,.9,1.5],[1,.5,0x86a04a,.9,1.4]]},
 {n:'Lago ghiacciato',f:'PN',c:0xa9cfe2,nv:.25,e:0,l:1,an:'pinguino',pr:[['ghiaccio',.09,.6,1.5]],fi:[]},
 {n:'Lago azzurro',f:'NP',c:0x2f7f92,e:.3,l:.3,an:'anatra',w:(n,e)=>ss(.98,.72,e+(n-.5)*.3),pr:[['ninfea',.07,.6,1,1],['sasso',.07,.4,1]],fi:[[5,.35,0xa8b860,.8,1.3],[1,.5,0x9cc060,.7,1.1]]},
 {n:'Prato fiorito',f:'PO',c:0x74963f,e:1,l:0,an:'coniglio',pr:[['cespo',.06,.8,1.3],['albero',.025,.9,1.2]],fi:[[1,.55,0xb6d468,.7,1.2],[2,.13,0xff6f61,.8,1.2],[2,.12,0xffd54a,.8,1.2],[2,.1,0xffffff,.8,1.2]]},
 {n:'Oasi',f:'OP',c:0xb9a55c,e:.4,l:.1,an:'fenicottero',w:n=>ss(.5,.64,n)*.85,pr:[['palma',.36,.95,1.5],['cespo',.12,.8,1.3]],fi:[[1,.42,0xa9c55a,.8,1.3],[5,.1,0xa8b860,.7,1.1]]},
 {n:'Campo di grano',f:'SO',c:0xb08a3a,e:.9,l:0,an:'cervo',pr:[],fi:[[3,.97,0xf0c45e,.95,1.25],[2,.02,0xe5402f,1.1,1.4]]},
 {n:'Girasoli',f:'OS',c:0x73803a,e:1,l:0,an:'coniglio',pr:[['girasole',.9,.85,1.25]],fi:[[1,.6,0x9cbb52,.7,1.1]]},
 {n:'Pineta innevata',f:'NS',c:0xdfe8ec,nv:.9,e:.1,l:.1,an:'volpe',pr:[['pino',.5,.75,1.35],['sasso',.05,.5,1.1]],fi:[]},
 {n:'Bucaneve',f:'SN',c:0xcfdccf,nv:.6,e:.4,l:.05,an:'lepre',pr:[['pino',.05,.7,1.1],['sasso',.05,.4,.8]],fi:[[2,.6,0xf6f8ff,.8,1.15],[1,.35,0x9fc27a,.5,.8]]},
 {n:'Disgelo',f:'NO',c:0x7f9048,nv:.12,e:.9,l:.35,an:'lepre',w:n=>ss(.62,.7,n)*.6,pr:[['sasso',.14,.5,1.3],['pino',.05,.8,1.2]],fi:[[1,.5,0xb0c96a,.5,.9],[2,.26,0x9b6bdc,.7,1.05],[2,.1,0xffffff,.6,.9]]},
 {n:'Terme calde',f:'ON',c:0x5fa9a4,nv:.3,e:0,l:.5,an:'scimmia',vap:1,w:n=>ss(.4,.52,n)*.8,pr:[['sasso',.3,.6,1.6],['pino',.05,.8,1.2]],fi:[]},
 {n:'Ciliegi in fiore',f:'PSO',raro:1,c:0x86924e,e:1,l:0,an:'cervo',pr:[['ciliegio',.5,.85,1.3],['cespo',.06,.8,1.2]],fi:[[1,.55,0xb6d07a,.6,1],[2,.3,0xffb9d2,.6,.9]]},
 {n:'Giungla',f:'OPS',raro:1,c:0x3f6229,e:1,l:.25,an:'scimmia',w:n=>ss(.68,.76,n)*.7,pr:[['palma',.3,1,1.6],['felce',.36,1,1.9],['albero',.16,1.05,1.5]],fi:[[1,.7,0x74ad46,1,1.8],[2,.05,0xff4f86,1.2,1.6]]},
 {n:'Foresta di cristallo',f:'PNS',raro:1,c:0xb9d3e6,nv:.5,e:0,l:.7,an:'lepre',pr:[['cristallo',.34,.7,1.7],['pino',.22,.7,1.2]],fi:[[2,.2,0xa9c9ff,.8,1.1]]},
 {n:'Lavanda',f:'SOP',raro:1,c:0x7a8250,e:.8,l:.15,an:'coniglio',pr:[['cespo',.03,.8,1.1]],fi:[[4,.96,0x9d7be8,.95,1.3]]}];
const RIC={};MONDI.forEach((m,i)=>{if(m.f)RIC[m.f]=i});RIC.P=1;RIC.S=2;RIC.O=3;RIC.N=4;
/* che mondo nasce dai primi vagoni del treno */
const risultato=t=>{let k=0;for(let i=1;i<=t.length;i++){const s=t.slice(0,i).join('');k=RIC[s]||k}return k};
const VALLI=[
 {n:'Valle della Sabbia',seme:11,el:'PSO',posti:2,sab:0xb0a28b,roc:0x8d7a66,sole:[-.55,.62,.42],cs:0xfff0d8,ci:[0x5d9fd6,0xd9e2df],
  ri:[['PS','Gli orsi cercano una foresta.',1],['PO','I conigli sognano un prato pieno di fiori.',1],['OP','I fenicotteri hanno sete: vogliono un’oasi con le palme.',1],['SP','Le rane cercano una palude. Stavolta i semi vanno prima!',1],['SO','I cervi vogliono un campo di grano dorato.',0],['OS','I conigli adorano i fiori che guardano il sole.',0]]},
 {n:'Canyon Rosso',seme:29,el:'PSON',posti:2,sab:0xb98a68,roc:0xa3583a,sole:[-.7,.42,.3],cs:0xffd9ae,ci:[0x6a93c4,0xf0d3b4],
  ri:[['NP','Le anatre vogliono un lago. La neve si scioglie con la pioggia…',1],['NS','La volpe cerca una pineta sotto la neve.',1],['PN','I pinguini vogliono pattinare sul ghiaccio.',0],['ON','Le scimmie hanno freddo: vogliono un bagno caldo.',0],['SN','Le lepri aspettano i primi fiori dell’inverno.',0],['NO','Le lepri aspettano il disgelo.',0]]},
 {n:'Altopiano d’Argento',seme:47,el:'PSON',posti:3,sab:0xa9a59b,roc:0x767b84,sole:[.55,.5,.45],cs:0xffe6c9,ci:[0x5a86c0,0xe9dce0],
  ri:[['PSO','I cervi vogliono i ciliegi in fiore: una foresta e poi il sole.',1],['OPS','Le scimmie cercano una giungla: un’oasi con tanti semi.',1],['PNS','Le lepri raccontano di una foresta che nasce dal ghiaccio.',0],['SOP','I conigli sentono profumo di lavanda: grano, e poi la pioggia.',1],['OP','I fenicotteri vogliono un’ultima oasi, quassù.',0],['PS','Gli orsi vogliono casa anche qui. Una foresta grande.',0]]}];
/* t = forma, p = prezzo; ve = velocita', se = larghezza della semina, ca = carico */
const TRENI={
 nonna:{n:'Nonna Ciuffa',d:'La vecchia vaporiera di famiglia. Non si ferma mai.',p:0,ve:1,se:1,ca:1,v1:0x9c1f1a,v2:0x23262b,me:0xd9a441},
 freccia:{n:'Freccia d’Argento',d:'Tutta cromature. È la più veloce.',p:120,ve:1.35,se:1,ca:1,v1:0xc9d2da,v2:0x1d3f73,me:0xe3e8ee},
 dolce:{n:'Dolcezza',d:'Caramelle, biscotti e panna. Porta il carico più grande.',p:180,ve:1,se:1.05,ca:1.5,v1:0xf58fb0,v2:0xfff1dc,me:0xf4c86a},
 drago:{n:'Drago di Giada',d:'Sbuffa fumo dal naso e semina più largo di tutti.',p:260,ve:1.1,se:1.28,ca:1.1,v1:0x1f7a5a,v2:0x123c33,me:0xe0b24c},
 notte:{n:'Notte Dorata',d:'Blu come la mezzanotte. Brava in tutto.',p:400,ve:1.25,se:1.2,ca:1.35,v1:0x142a5c,v2:0x0e1526,me:0xf0c25a}};
const NOMI={orso:'Orsi',coniglio:'Conigli',fenicottero:'Fenicotteri',rana:'Rane',cervo:'Cervi',anatra:'Anatre',volpe:'Volpi',pinguino:'Pinguini',scimmia:'Scimmie',lepre:'Lepri bianche'};
