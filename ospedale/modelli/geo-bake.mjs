import fs from'fs';import*as t from'topojson-client';import*as s from'topojson-simplify';import{topology}from'topojson-server';
const J=f=>JSON.parse(fs.readFileSync(f,'utf8'));const K=4,LO=9.19,LA=45.46,mer=a=>Math.log(Math.tan(Math.PI/4+a*Math.PI/360))*180/Math.PI,M0=mer(LA),pr=([a,b])=>[Math.round((a-LO)*K*100),Math.round((mer(Math.max(-60,Math.min(80,b)))-M0)*K*100)];
let I=J('node_modules/datamaps/src/js/data/ita.topo.json');I=s.simplify(s.presimplify(I),.00012);
const REG={Lombardia:'BG SO BS MN CR LO PV MI VA CO LC MB',Emilia:'MO RE PR PC BO FE RA FC RN',Liguria:'GE SV IM SP',Sardegna:'CI VS OR SS OT NU OG CA',Toscana:'GR LI PI MS LU PT PO FI AR SI',Basilicata:'MT PZ',Calabria:'CS KR CZ VV RC',Campania:'CE NA BN AV SA',Molise:'CB IS',Puglia:'BA FG BT BR LE TA',Sicilia:'TP PA ME EN CT SR RG CL AG',Abruzzo:'PE TE AQ CH',Lazio:'RM VT RI FR LT',Marche:'AN PU MC FM AP',Umbria:'PG TR',Piemonte:'TO BI VC VB NO AL AT CN',Aosta:'AO',Friuli:'UD PN GO TS',Trentino:'BZ TN',Veneto:'VE RO PD VR VI TV BL'};
const area=r=>{let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(a/2)};
const enc=(g,min)=>{const P=g.type=='Polygon'?[g.coordinates]:g.coordinates,o=[];for(const p of P){const r=p[0].map(pr),q=[r[0]];for(const c of r)if(c[0]!=q[q.length-1][0]||c[1]!=q[q.length-1][1])q.push(c);if(q.length<4||area(q)<min)continue;const d=[q[0][0],q[0][1]];for(let i=1;i<q.length-1;i++)d.push(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);o.push(d)}return o};
const G=I.objects.ita.geometries,out={prov:{},reg:{},mondo:[]};
for(const g of G)if(REG.Lombardia.split(' ').includes(g.id.slice(3)))out.prov[g.properties.name]=enc(t.feature(I,g).geometry,30);
for(const k in REG)if(k!='Lombardia')out.reg[k]=enc(t.merge(I,G.filter(g=>REG[k].split(' ').includes(g.id.slice(3)))),60);
let W=J('node_modules/world-atlas/countries-50m.json');W=s.simplify(s.presimplify(W),.02);
for(const g of W.objects.countries.geometries){if(['Antarctica','Italy'].includes(g.properties.name))continue;const f=t.feature(W,g);if(!f.geometry)continue;const e=enc(f.geometry,1500);if(e.length)out.mondo.push(e)}
fs.writeFileSync('../osp/geo.json',JSON.stringify(out));console.log(Object.keys(out.prov).length,Object.keys(out.reg).length,out.mondo.length,(fs.statSync('../osp/geo.json').size/1024|0)+' KB');
