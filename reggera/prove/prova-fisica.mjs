import fs from'fs';(0,eval)(fs.readFileSync(new URL('../fisica.js',import.meta.url),'utf8'));
const{Sim,MAT,costo,sforzi}=FIS;
/* casa a c campate e p piani: kt= tipo piano terra, diag = quante diagonali per piano */
export const casa=(m,c,p,kt='m',diag=0,mp=m,tet=1)=>{const r=[],o=Math.floor((6-c)/2);for(let j=0;j<p;j++){for(let i=0;i<=c;i++)r.push([o+i,j,o+i,j+1,j?m:mp,j?'m':kt]);for(let i=0;i<c;i++)r.push([o+i,j+1,o+i+1,j+1,j?m:mp,'s']);for(let i=0;i<diag;i++)r.push(i%2?[o+c-1-(i>>1)+1,j,o+c-1-(i>>1),j+1,j?m:mp,'d']:[o+(i>>1),j,o+(i>>1)+1,j+1,j?m:mp,'d'])}return r};
const gente=(c,p)=>{const o=Math.floor((6-c)/2);return[0,1,2,3,4].map(k=>({id:k,i:o+k%c,j:Math.max(0,p-1-(k/c|0)),dx:(k%3-1)*.5}))};
const CAT=[['lenta',{k:'q',v:'l',f:1}],['secca',{k:'q',v:'s',f:1}],['alta',{k:'t',v:'a',f:1}],['potente',{k:'t',v:'p',f:1}]];
console.log('casa'.padEnd(26),'costo sforzo |',CAT.map(c=>c[0].padEnd(14)).join(' '));
for(const[n,m,c,p,kt,d,mp]of[['legno 3x2','le',3,2,'m',0],['legno 3x2 diag','le',3,2,'m',2],['legno 3x2 palaf','le',3,2,'p',0],['legno 3x2 palaf diag','le',3,2,'p',2],['mattoni 3x2','ma',3,2,'m',0],['mattoni 3x2 diag','ma',3,2,'m',2],['cemento 3x2','ce',3,2,'m',0],['cemento 3x2 diag','ce',3,2,'m',2],['cemento pal+legno 3x3','le',3,3,'p',1,'ce'],['acciaio 3x2','ac',3,2,'m',0],['acciaio pal 3x3','ac',3,3,'p',1],['acciaio 2x5','ac',2,5,'m',0],['acciaio 2x5 diag','ac',2,5,'m',2],['legno 3x4','le',3,4,'m',0],['mattoni 3x5','ma',3,5,'m',0]]){
 const h=casa(m,c,p,kt,d,mp),u=Math.max(...sforzi(h)),co=h.reduce((s,x)=>s+costo(x),0);let r='';const t0=Date.now();let T=0;
 for(const[,k]of CAT){const s=new Sim(h,gente(c,p),{...k,f:+(process.argv[2]||1)});while(!s.fine&&s.t<25)s.avanza(1/60);T+=s.t;const e=s.esito();const bad=s.no.some(q=>!isFinite(q.x));r+=`${e.tot} c${e.casa} g${e.gente}${bad?' NaN':''}`.padEnd(15)}
 console.log(n.padEnd(26),String(co).padEnd(5),u.toFixed(2),'|',r,((Date.now()-t0)/T/10).toFixed(1)+'%cpu')}
