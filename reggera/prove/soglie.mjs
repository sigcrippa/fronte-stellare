import fs from'fs';(0,eval)(fs.readFileSync(new URL('../fisica.js',import.meta.url),'utf8'));
const{Sim,costo}=FIS;const casa=(m,c,p,kt='m',diag=0,mp=m)=>{const r=[],o=Math.floor((6-c)/2);for(let j=0;j<p;j++){for(let i=0;i<=c;i++)r.push([o+i,j,o+i,j+1,j?m:mp,j?'m':kt]);for(let i=0;i<c;i++)r.push([o+i,j+1,o+i+1,j+1,j?m:mp,'s']);for(let i=0;i<diag;i++)r.push(i%2?[o+c-(i>>1),j,o+c-1-(i>>1),j+1,j?m:mp,'d']:[o+(i>>1),j,o+(i>>1)+1,j+1,j?m:mp,'d'])}return r};
const g=(c,p)=>{const o=Math.floor((6-c)/2);return[0,1,2,3,4].map(k=>({id:k,i:o+k%c,j:Math.max(0,p-1-(k/c|0)),dx:(k%3-1)*.5}))};
/* forza a cui la casa perde metà dei pezzi, e punteggio a 1 / 1.4 / 2 */
console.log('casa'.padEnd(22),'costo','lenta | secca | alta | potente');
for(const[n,m,c,p,kt,d,mp]of[['le 3x2','le',3,2,'m',0],['le 3x2 diag','le',3,2,'m',2],['le 3x2 pal','le',3,2,'p',0],['le 3x2 pal diag','le',3,2,'p',2],['le 3x3','le',3,3,'m',0],['le 3x3 diag','le',3,3,'m',2],['ma 3x2','ma',3,2,'m',0],['ma 3x2 diag','ma',3,2,'m',2],['ma 3x3','ma',3,3,'m',0],['ce 3x2','ce',3,2,'m',0],['ce 3x2 diag','ce',3,2,'m',2],['ce pal+le 3x3','le',3,3,'p',1,'ce'],['ac 3x2','ac',3,2,'m',0],['ac pal+le 3x3','le',3,3,'p',1,'ac'],['ac 2x4','ac',2,4,'m',0],['le 2x4','le',2,4,'m',0]]){
 const h=casa(m,c,p,kt,d,mp),co=h.reduce((s,x)=>s+costo(x),0);let r='';
 for(const k of[{k:'q',v:'l'},{k:'q',v:'s'},{k:'t',v:'a'},{k:'t',v:'p'}]){const run=f=>{const s=new Sim(h,g(c,p),{...k,f});while(!s.fine)s.avanza(1/30);return s.esito()};let a=.2,b=5;for(let i=0;i<6;i++){const q=(a+b)/2;run(q).casa<50?b=q:a=q}r+=`${a.toFixed(1)} (${[1,1.4,2].map(f=>run(f).tot).join(' ')})`.padEnd(17)}
 console.log(n.padEnd(22),String(co).padEnd(5),r)}
