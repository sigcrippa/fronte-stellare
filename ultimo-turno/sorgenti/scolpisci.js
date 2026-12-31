// Scolpisce i personaggi (campi di distanza -> maglia liscia) e scrive ../gioco/modelli.js
const fs=require('fs');
const len=(x,y,z)=>Math.sqrt(x*x+y*y+z*z),cl=(v,a,b)=>v<a?a:v>b?b:v;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const smin=(a,b,k)=>{if(k<=0)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
function dist(q,x,y,z){if(q.dy)y+=q.dy;if(q.t==='fn')return q.d(x,y,z);
  if(q.t==='cap'){const [ax,ay,az]=q.a,[bx,by,bz]=q.b;const dx=bx-ax,dy=by-ay,dz=bz-az;
    const h=cl(((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/(dx*dx+dy*dy+dz*dz+1e-9),0,1);
    return len(x-ax-dx*h,(y-ay-dy*h),z-az-dz*h)-(q.r+(q.r2-q.r)*h)}
  if(q.t==='ell'){const X=x-q.c[0],Y=y-q.c[1],Z=z-q.c[2],[a,b,c]=q.s;const k0=len(X/a,Y/b,Z/c),k1=len(X/(a*a),Y/(b*b),Z/(c*c));return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1}
  const X=Math.abs(x-q.c[0])-q.s[0]+q.rr,Y=Math.abs(y-q.c[1])-q.s[1]+q.rr,Z=Math.abs(z-q.c[2])-q.s[2]+q.rr;
  return len(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-q.rr}
const h2=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=x-i,g=y-j,h=z-k,u=f*f*(3-2*f),v=g*g*(3-2*g),w=h*h*(3-2*h),L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(h2(i,j,k),h2(i+1,j,k),u),L(h2(i,j+1,k),h2(i+1,j+1,k),u),v),L(L(h2(i,j,k+1),h2(i+1,j,k+1),u),L(h2(i,j+1,k+1),h2(i+1,j+1,k+1),u),v),w)};
class M{constructor(){this.p=[]}
  add(o){o.g=o.g||'torso';o.k=o.k??.03;o.m=o.m||[.8,0,0];this.p.push(o);return this}
  cap(a,b,r,r2,c,o={}){return this.add({t:'cap',a,b,r,r2,c0:c,...o})}
  ell(c,s,col,o={}){return this.add({t:'ell',c,s,c0:col,...o})}
  box(c,s,col,o={}){return this.add({t:'box',c,s,rr:o.rr??.015,c0:col,...o})}
  fn(d,c,o={}){return this.add({t:'fn',d,c0:c,...o})}
  two(f){f(1);f(-1);return this}
  d(x,y,z){let d=9;for(const q of this.p){const e=dist(q,x,y,z);d=q.sub?-smin(-d,e,q.k):smin(d,e,q.k)}
    return this.bump?d-this.bump(x,y,z):d}
}
const hex=h=>[(h>>16&255),(h>>8&255),(h&255)];
// Ogni materiale e' una superficie a se': bordi netti tra pelle, stoffa, capelli, metallo
function maglia(nome,m,min,max,c){
  const parti=new Map(),chiave=q=>q.u||'c'+q.c0;for(const q of m.p){if(q.sub)continue;const k=chiave(q);parti.has(k)||parti.set(k,[]);parti.get(k).push(q)}
  for(const q of m.p)if(q.sub)for(const[k,l]of parti)if(!q.u||q.u===k)l.push(q);
  const campo=(l,k)=>{const bu=m.pieghe?.[k]||(m.pieghe?null:m.bump);return(x,y,z)=>{let d=9;for(const q of l){const e=dist(q,x,y,z);d=q.sub?-smin(-d,e,q.k):smin(d,e,q.k)}return bu&&d<.08?d-bu(x,y,z):d}};
  const campi=new Map([...parti].map(([k,l])=>[k,campo(l,k)])),tutti=[...campi.values()],unione=(x,y,z)=>{let d=9;for(const f of tutti)d=Math.min(d,f(x,y,z));return d};
  const OV=[],OI=[],u8=v=>cl(Math.round(v),0,255);
  for(const[k,F0]of campi){const cc=m.celle?.[k]||c,l=parti.get(k).filter(q=>!q.sub);
    const g0=.03,lo=[9,9,9],hi=[-9,-9,-9];for(let x=min[0];x<=max[0];x+=g0)for(let y=min[1];y<=max[1];y+=g0)for(let z=min[2];z<=max[2];z+=g0)if(F0(x,y,z)<g0){lo[0]=Math.min(lo[0],x);lo[1]=Math.min(lo[1],y);lo[2]=Math.min(lo[2],z);hi[0]=Math.max(hi[0],x);hi[1]=Math.max(hi[1],y);hi[2]=Math.max(hi[2],z)}
    if(lo[0]>5){console.log('vuota',nome,k);continue}for(let i=0;i<3;i++){lo[i]-=g0+cc*1.5;hi[i]+=g0+cc*1.5}
    const[nx,ny,nz]=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/cc)+1),F=new Float32Array(nx*ny*nz),ix=(i,j,k)=>i+nx*(j+ny*k);
    for(let q=0;q<nz;q++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[ix(i,j,q)]=F0(lo[0]+i*cc,lo[1]+j*cc,lo[2]+q*cc);
    const id=new Int32Array(nx*ny*nz).fill(-1),V=[],I=[];
    for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let mask=0;for(let q=0;q<8;q++)if(F[ix(i+(q&1),j+(q>>1&1),k+(q>>2))]<0)mask|=1<<q;if(!mask||mask===255)continue;let X=0,Y=0,Z=0,N=0;
      for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b)continue;const e=a|b;if((mask>>a&1)===(mask>>e&1))continue;const f0=F[ix(i+(a&1),j+(a>>1&1),k+(a>>2))],f1=F[ix(i+(e&1),j+(e>>1&1),k+(e>>2))],t=f0/(f0-f1);X+=(a&1)+(b===1?t:0);Y+=(a>>1&1)+(b===2?t:0);Z+=(a>>2)+(b===4?t:0);N++}
      id[ix(i,j,k)]=V.length;V.push([lo[0]+(i+X/N)*cc,lo[1]+(j+Y/N)*cc,lo[2]+(k+Z/N)*cc])}
    const quad=(a,b,c2,d,f)=>{if(a<0||b<0||c2<0||d<0)return;f?I.push(a,b,c2,a,c2,d):I.push(a,c2,b,a,d,c2)};
    for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[ix(i,j,k)]<0;
      if(s!==F[ix(i+1,j,k)]<0)quad(id[ix(i,j-1,k-1)],id[ix(i,j,k-1)],id[ix(i,j,k)],id[ix(i,j-1,k)],s);if(s!==F[ix(i,j+1,k)]<0)quad(id[ix(i-1,j,k-1)],id[ix(i-1,j,k)],id[ix(i,j,k)],id[ix(i,j,k-1)],s);if(s!==F[ix(i,j,k+1)]<0)quad(id[ix(i-1,j-1,k)],id[ix(i,j-1,k)],id[ix(i,j,k)],id[ix(i-1,j,k)],s)}
    // via quello che sta nascosto dentro le altre parti
    const altri=[...campi].filter(e=>e[0]!==k).map(e=>e[1]),nas=V.map(v=>{for(const f of altri)if(f(...v)<-Math.max(.012,cc*.7))return 1;return 0}),nuovo=new Int32Array(V.length).fill(-1);
    for(let t=0;t<I.length;t+=3){if(nas[I[t]]&&nas[I[t+1]]&&nas[I[t+2]])continue;for(let q=0;q<3;q++){const v=I[t+q];if(nuovo[v]<0){nuovo[v]=OV.length;const p=V[v],e=cc*.45;let g=[F0(p[0]+e,p[1],p[2])-F0(p[0]-e,p[1],p[2]),F0(p[0],p[1]+e,p[2])-F0(p[0],p[1]-e,p[2]),F0(p[0],p[1],p[2]+e)-F0(p[0],p[1],p[2]-e)];const L=len(...g)||1;OV.push({p,n:g.map(a=>a/L),l})}OI.push(nuovo[v])}}}
  if(OV.length>65535)throw nome+' troppo grande '+OV.length;
  const buf=Buffer.alloc(8+OV.length*20+OI.length*2);buf.writeUInt32LE(OV.length,0);buf.writeUInt32LE(OI.length,4);let o=8;
  for(const{p:[x,y,z],n:[gx,gy,gz],l}of OV){let best=9,q0=l[0];const G={torso:9,arm:9,leg:9,head:9,coat:9};
    for(const q of m.p){if(q.sub)continue;const d=dist(q,x,y,z);if(d<G[q.g])G[q.g]=d}for(const q of l){const d=dist(q,x,y,z)-(q.pr||0);if(d<best){best=d;q0=q}}
    let col=hex(q0.c0),mt=q0.m;if(q0.f){const r=q0.f(x,y+(q0.dy||0),z);if(r){col=hex(r[0]);mt=r[1]||mt}}
    let ao=0;for(const s of[.02,.05,.11,.2])ao+=cl(unione(x+gx*s,y+gy*s,z+gz*s)/s,0,1);ao=(m.liscio?.48:.30)+(m.liscio?.52:.70)*ao/4;
    const nn=(m.liscio?.97:.9)+(m.liscio?.06:.2)*noise(x*26,y*26,z*26),grime=m.sporco?ss(.55,.8,noise(x*7+3,y*7,z*7)):0;
    col=col.map((a,i)=>{a=a*nn;if(grime&&!mt[2])a=a*(1-grime*.55)+m.sporco[i]*grime*.55;return mt[2]?a:a*ao});
    const B=Math.min(G.torso,G.head,G.coat),wa=m.umano?ss(-.03,.05,Math.min(B,G.leg)-G.arm)*ss(1.50,1.38,y):0;
    let th=0,sh=0;if(m.umano){if(q0.g==='coat')th=.5*ss(.98,.6,y)*Math.min(1,Math.abs(x)/.09);else if(q0.g==='leg'||G.leg<B)th=ss(.98,.80,y);sh=q0.g==='coat'?0:ss(.55,.41,y)}
    const fo=m.umano?ss(1.20,1.07,y):0,he=m.umano?ss(1.48,1.58,y)*(1-wa):0;
    buf.writeInt16LE(Math.round(x*8000),o);buf.writeInt16LE(Math.round(y*8000),o+2);buf.writeInt16LE(Math.round(z*8000),o+4);buf.writeInt8(Math.round(gx*127),o+6);buf.writeInt8(Math.round(gy*127),o+7);buf.writeInt8(Math.round(gz*127),o+8);
    buf[o+9]=u8(col[0]);buf[o+10]=u8(col[1]);buf[o+11]=u8(col[2]);buf[o+12]=u8(mt[2]*255);buf[o+13]=u8(th*(1-wa)*255);buf[o+14]=u8(sh*255*(wa>.5?0:1));buf[o+15]=u8(wa*255);buf[o+16]=u8(fo*wa*255);buf[o+17]=u8(mt[0]*255);buf[o+18]=u8(mt[1]*255);buf[o+19]=u8(he*255);o+=20}
  for(const i of OI){buf.writeUInt16LE(i,o);o+=2}
  console.log(nome,OV.length,'vertici',OI.length/3,'triangoli');return buf.toString('base64')}

function umano(o){const m=new M();m.umano=1;m.sporco=o.sporco;const w=o.w||1,P=o.pelle,A={g:'arm'},Z=1+(w-1)*.75,L={g:'leg'},H={g:'head'};
  m.two(s=>{
    m.ell([.115*s,.055,.055],[.062*w,.06,.145],o.scarpe,{...L,m:[.55,0,0]});m.box([.115*s,.018,.055],[.062*w,.018,.148],0x15181a,{...L,k:.01});
    m.cap([.112*s,.09,-.01],[.112*s,.48,.012],.058*w,.072*w,o.gambe,L);m.cap([.112*s,.48,.012],[.098*s,.9,0],.078*w,.105*w,o.gambe,L);
    m.cap([.19*s,1.415,0],[.275*s*Z,1.14,-.01],.07*w,.056*w,o.manica||o.busto,A);m.cap([.275*s*Z,1.14,-.01],[.315*s*Z,.9,.03],.056*w,.044*w,o.avam||o.manica||o.busto,A);
    m.ell([.33*s*Z,.815,.045],[.034,.062,.044],o.mani||P,{...A,k:.02});m.cap([.318*s*Z,.84,.075],[.305*s*Z,.79,.10],.016,.013,o.mani||P,{...A,k:.012});
    m.cap([.334*s*Z,.78,.05],[.33*s*Z,.735,.075],.03,.022,o.mani||P,{...A,k:.02})});
  m.ell([0,.94,0],[.175*w,.12,.125*w],o.gambe,{g:'leg'});m.ell([0,1.19,.005],[.185*w,.27,.135*w],o.busto,{f:o.fb});m.cap([-.14*w,1.405,-.005],[.14*w,1.405,-.005],.085*w,.085*w,o.busto,{k:.06,f:o.fb});
  m.cap([0,1.46,-.01],[0,1.57,.005],.055*w,.052,P,{g:'head'});m.ell([0,1.70,.0],[.108,.13,.122],P,{...H,k:.02});m.ell([0,1.625,.035],[.076,.07,.085],P,{...H,k:.05});
  m.cap([0,1.70,.115],[0,1.665,.135],.012,.017,P,{...H,k:.02});m.two(s=>m.ell([.108*s,1.68,-.005],[.016,.034,.022],P,{...H,k:.012}));
  return m}
const occhi=(m,c,e=1)=>{m.celle={...m.celle,occhi:.0095,bocca:.012,bocca2:.006};m.two(s=>m.ell([.042*s,1.702,.112],[.023,.017,.016],c,{g:'head',u:'occhi',k:.004,pr:.008,m:[.2,0,e]}))};
const capelli=(m,c)=>{m.ell([0,1.745,-.025],[.118,.108,.122],c,{g:'head',k:.012,pr:.004,m:[.6,0,0]});m.ell([.02,1.80,.045],[.095,.04,.075],c,{g:'head',k:.03,pr:.004,m:[.6,0,0]})};
const out={};
{ // Ingegnere clinico: scolpito pezzo per pezzo
  const m=new M();m.umano=1;m.liscio=1;const T='torso',A={g:'arm',u:'felpa'},pel=(g,o={})=>({g,u:'pelle',k:.02,m:[.52,0,0],...o}),PE=0xe9b08d,BL=0x1d55d6,BS=0x1848ba,JE=0x35507c,CA=0x4a2c18;
  const cresta=(x,y,z)=>1-Math.abs(noise(x,y,z)*2-1);
  m.celle={felpa:.0125,polsi:.0085,jeans:.013,pelle:.0085,occhi:.0048,ciglia:.0045,labbra:.0045,capelli:.0085,sopra:.0055,scarpa:.0095,suola:.0095,lacci:.0055,metallo:.0085,gomma:.0085,oro:.009,tasca:.0085};
  m.pieghe={felpa:(x,y,z)=>{const g=ss(.17,.03,Math.abs(y-1.14))*ss(.17,.23,Math.abs(x)),v=ss(1.14,1.0,y)*ss(.24,.16,Math.abs(x)),sp=ss(1.24,1.36,y)*ss(.09,.16,Math.abs(x))*.6;return(.0105*g+.0085*v+.007*sp)*(cresta(x*7+9,y*24+x*9,z*7)-.45)+.0015*noise(x*30,y*30,z*30)},
    jeans:(x,y,z)=>{const g=ss(.13,.02,Math.abs(y-.48)),c=ss(.30,.12,y),h=ss(.80,.9,y);return(.009*g+.010*c+.006*h+.0015)*(cresta(x*8+3,y*22+z*6,z*8)-.45)},
    polsi:(x,y,z)=>.0012*Math.sin(Math.atan2(z,x-(Math.abs(x)>.22?Math.sign(x)*.306:0))*(Math.abs(x)>.22?22:64)),
    capelli:(x,y,z)=>.0013*Math.sin((x*2.1+Math.sin(z*18+y*9)*.05)*150)+.003*noise(x*20,y*20,z*20)};
  m.two(s=>{ // scarpe e gambe
    const sta=(x,z)=>{const h=cl((z+.035)/.165,0,1);return Math.hypot(x-.115*s,z+.035-.165*h)-(.043+.008*h)};m.fn((x,y,z)=>Math.max(sta(x,z),Math.abs(y-.021)-.021),0xf6f7f7,{g:'leg',u:'suola',k:.006,m:[.6,0,0],f:(x,y,z)=>y>.028&&y<.037?[0xd8242a]:null});
    m.ell([.115*s,.058,.105],[.054,.052,.085],0xf3f5f6,{g:'leg',u:'scarpa',k:.03,m:[.5,0,0]});m.ell([.115*s,.08,.005],[.053,.068,.088],0xf3f5f6,{g:'leg',u:'scarpa',k:.03,m:[.5,0,0],f:(x,y,z)=>Math.abs(z-.012-y*.25)<.013&&Math.abs(x-.115*s)>.030?[0xd8242a]:z<-.045?[BL]:null});m.cap([.115*s,.105,.045],[.115*s,.135,.012],.034,.036,0xe4e9ec,{g:'leg',u:'scarpa',k:.02,m:[.7,0,0]});
    for(let i=0;i<4;i++)m.cap([.09*s,.112-i*.0055+(3-i)*.007,.055+i*.021],[.14*s,.112-i*.0055+(3-i)*.007,.055+i*.021],.0065,.0065,0xffffff,{g:'leg',u:'lacci',k:.002});
    m.cap([.112*s,.13,-.006],[.110*s,.48,.010],.064,.073,JE,{g:'leg',u:'jeans',k:.03,f:(x,y,z)=>{const f=ss(.0,.07,z)*ss(.15,.45,y);return[f>.75?0x4a6897:f>.4?0x3f5b88:JE]}});m.cap([.110*s,.48,.010],[.094*s,.88,0],.079,.102,JE,{g:'leg',u:'jeans',k:.03,f:(x,y,z)=>z>.055&&y<.82?[z>.075?0x4a6897:0x3f5b88]:Math.abs(Math.abs(x)-.177)<.004?[0xb98a45]:null});
    m.cap([.112*s,.125,-.006],[.112*s,.155,-.006],.071,.071,0x6d8bb8,{g:'leg',u:'risvolto',k:.01});
    // braccia
    m.cap([.172*s,1.392,-.004],[.250*s,1.15,-.018],.066,.056,BL,{...A,k:.05});m.cap([.250*s,1.15,-.018],[.298*s,.945,.022],.057,.050,BL,{...A,k:.03});
    m.cap([.301*s,.932,.026],[.308*s,.898,.034],.044,.040,BS,{g:'arm',u:'polsi',k:.01,m:[.85,0,0]});
    // mani chiuse attorno all'attrezzo
    m.ell([.327*s,.838,.050],[.024,.046,.040],PE,pel('arm'));m.cap([.310*s,.90,.036],[.322*s,.86,.045],.028,.028,PE,pel('arm'));
    for(let i=0;i<4;i++){const z=.016+i*.0225,y=.812-Math.abs(i-1.4)*.004;m.cap([.337*s,y+.01,z],[.336*s,y-.034,z+.003],.0118,.0112,PE,pel('arm',{k:.007}));m.cap([.336*s,y-.034,z+.003],[.306*s,y-.045,z+.004],.0112,.0105,PE,pel('arm',{k:.006}));m.cap([.306*s,y-.045,z+.004],[.292*s,y-.026,z+.004],.0105,.0095,PE,pel('arm',{k:.006}))}
    m.cap([.312*s,.848,.078],[.292*s,.815,.094],.0145,.0125,PE,pel('arm',{k:.012}));m.cap([.292*s,.815,.094],[.296*s,.785,.100],.0125,.0105,PE,pel('arm',{k:.006}))});
  m.ell([0,.92,0],[.155,.11,.118],JE,{g:'leg',u:'jeans',k:.04});
  // felpa
  m.ell([0,1.25,.002],[.172,.21,.118],BL,{u:'felpa',k:.05});m.ell([0,1.08,.004],[.165,.15,.121],BL,{u:'felpa',k:.05});m.cap([-.125,1.392,-.008],[.125,1.392,-.008],.074,.074,BL,{u:'felpa',k:.06});
  m.fn((x,y,z)=>{const d=len(x/.166,(y-.962)/9,z/.124);return Math.max((d-1)*.12,Math.abs(y-.962)-.028)},BS,{u:'polsi',k:.004,m:[.85,0,0]});
  m.fn((x,y,z)=>Math.max(Math.max(Math.abs(x)-.112+Math.max(0,(y-1.03)*.55),Math.abs(y-1.065)-.062),dist({t:'ell',c:[0,1.08,.004],s:[.165,.15,.121]},x,y,z)-.012,.05-z),0x2360e4,{u:'tasca',k:0,m:[.8,0,0]});
  // cappuccio
  for(let i=0;i<10;i++){const f=a=>{const q=a*PI2;return[Math.sin(q)*(.098-.030*Math.max(0,Math.cos(q))),1.462+.03*-Math.cos(q)-.035*Math.max(0,Math.cos(q)),.010+Math.cos(q)*.098]};const PI2=Math.PI*2,a=.045+i*.091,b=a+.091;m.cap(f(a),f(b),.031+.012*Math.sin(a*Math.PI),.031+.012*Math.sin(b*Math.PI),BL,{u:'felpa',k:.025})}
  m.ell([0,1.440,-.128],[.112,.082,.050],BL,{u:'felpa',k:.05});m.ell([0,1.505,-.078],[.072,.04,.045],0x0f2f80,{u:'interno',k:.01});
  m.two(s=>{m.cap([.034*s,1.418,.118],[.040*s,1.375,.1265],.0062,.0062,0xffffff,{u:'lacci',k:.002});m.cap([.040*s,1.375,.1265],[.043*s,1.335,.1285],.0062,.0062,0xffffff,{u:'lacci',k:.002});m.cap([.043*s,1.33,.1285],[.0435*s,1.312,.1285],.0085,.0085,0xcfd6db,{u:'oro',k:.002,m:[.25,1,0]})});
  // orologio
  m.cap([-.309,.889,.036],[-.310,.883,.037],.0385,.0385,0x14171a,{g:'arm',u:'gomma',k:.002});m.ell([-.349,.886,.037],[.009,.019,.019],0x37f0ff,{g:'arm',u:'vetro',k:.002,m:[.1,0,.9]});m.celle.vetro=.007;
  // testa
  const H=o=>pel('head',o),viso=(x,y,z)=>{const g=Math.exp(-((Math.abs(x)-.058)**2+(y-1.648)**2)/.0007)*(z>.04?1:0),n=Math.exp(-(x*x+(y-1.657)**2)/.0003)*(z>.1?1:0),b=ss(1.635,1.605,y)*ss(-.02,.03,z)*.10,r=Math.min(1,g*.5+n*.45);const L=(a,b,t)=>Math.round(a+(b-a)*t);let c=[L(233,226,r),L(176,128,r),L(141,108,r)];c=[L(c[0],150,b),L(c[1],108,b),L(c[2],86,b)];return[c[0]<<16|c[1]<<8|c[2]]};
  const h=(c,s,k=.03)=>m.ell(c,s,PE,H({k,f:viso}));
  m.cap([0,1.44,-.012],[0,1.58,-.002],.050,.049,PE,H({k:.03}));h([0,1.715,-.008],[.104,.118,.118]);h([0,1.635,.022],[.080,.074,.084],.05);h([0,1.578,.060],[.034,.022,.030],.04);
  m.two(s=>{h([.052*s,1.647,.066],[.034,.030,.034],.03);m.cap([.014*s,1.726,.106],[.066*s,1.728,.084],.012,.010,PE,H({k:.025,f:viso}));m.ell([.0425*s,1.698,.118],[.030,.0205,.021],0,{sub:1,u:'pelle',k:.012});
    m.ell([.0145*s,1.654,.119],[.0115,.0095,.013],PE,H({k:.010,f:viso}));
    m.ell([.107*s,1.678,-.012],[.014,.034,.022],PE,H({k:.012}));m.ell([.119*s,1.680,-.006],[.007,.020,.011],0,{sub:1,u:'pelle',k:.006});
    // occhi: bulbo, iride, palpebre, ciglia
    const X=.0425*s,Y=1.698,Z=.0835;m.ell([X,Y,Z],[.0300,.0300,.0300],0xf7f5f0,{g:'head',u:'occhi',k:0,m:[.06,0,0],f:(x,y,z)=>{const d=Math.hypot(x-X+.0015*s,y-Y);if(z<Z)return null;if(Math.hypot(x-X-.0045,y-Y-.006)<.0036)return[0xffffff,[.05,0,.8]];return d<.0068?[0x07090b]:d<.0128?[0x5a8fc4]:d<.0152?[0x27507c]:null}});
    m.fn((x,y,z)=>Math.max(len(x-X,y-Y,z-Z)-.0335,(Y+.0140-Math.abs(x-X)*.22)-y,Z-z-.005),PE,H({k:.006}));m.fn((x,y,z)=>Math.max(len(x-X,y-Y,z-Z)-.0325,y-(Y-.0150+Math.abs(x-X)*.12),Z-z-.005),PE,H({k:.006}));
    m.fn((x,y,z)=>{const t=Y+.0138-Math.abs(x-X)*.22;return Math.max(len(x-X,y-Y,z-Z)-.0352,Math.abs(y-t)-.0030,Z-z+.004)},0x24140c,{g:'head',u:'ciglia',k:0,m:[.6,0,0]});
    m.cap([.020*s,1.741,.1165],[.046*s,1.7475,.1115],.0062,.0068,CA,{g:'head',u:'sopra',k:.004,m:[.7,0,0]});m.cap([.046*s,1.7475,.1115],[.071*s,1.738,.092],.0068,.0036,CA,{g:'head',u:'sopra',k:.004,m:[.7,0,0]});
    m.cap([.099*s,1.72,.004],[.101*s,1.668,.012],.013,.007,CA,{g:'head',u:'capelli',k:.012,m:[.5,0,0]})});
  m.cap([0,1.712,.110],[0,1.664,.134],.0095,.0145,PE,H({k:.018,f:viso}));
  // bocca: sorriso appoggiato sulla pelle
  const pf=m.p.filter(q=>q.u==='pelle'&&q.g==='head'),zs=(x,y)=>{for(let z=.2;z>0;z-=.0005){let d=9;for(const q of pf){const e=dist(q,x,y,z);d=q.sub?-smin(-d,e,q.k):smin(d,e,q.k)}if(d<0)return z}return .1};
  for(let i=0;i<6;i++){const f=t=>{const x=(t-.5)*.066,y=1.6165+((t-.45)**2)*.062;return[x,y,zs(x,y)+.0004]};m.cap(f(i/6),f((i+1)/6),.0040,.0040,0xa04c44,{g:'head',u:'labbra',k:.004,m:[.35,0,0]})}
  for(let i=0;i<5;i++){const f=t=>{const x=(t-.5)*.040,y=1.6085+((t-.48)**2)*.045;return[x,y,zs(x,y)+.0003]};m.cap(f(i/5),f((i+1)/5),.0052,.0052,0xd98a78,{g:'head',u:'labbra',k:.004,m:[.35,0,0]})}
  // capelli: calotta rasata ai lati e ciuffo di ciocche
  m.fn((x,y,z)=>{const d=dist({t:'ell',c:[0,1.722,-.020],s:[.1125,.121,.1175]},x,y,z),t=1.765-ss(.0,-.05,z)*.115-ss(.07,.10,Math.abs(x))*.025;return Math.max(d,t-y)},CA,{g:'head',u:'capelli',k:.01,m:[.5,0,0],f:(x,y,z)=>y<1.755?[0x3a2212]:null});
  const cio=(a,b,c,r,q)=>{const col=[0x5a3620,0x6f4628,0x855634][q%3];m.cap(a,b,r*.8,r,col,{g:'head',u:'capelli',k:.007,m:[.42,0,0]});m.cap(b,c,r,r*.28,col,{g:'head',u:'capelli',k:.007,m:[.42,0,0]})};
  let q=0;for(let r=0;r<4;r++)for(let i=0;i<6;i++){const x=-.075+i*.030+(r%2)*.012,z=-.060+r*.045,e=Math.sqrt(Math.max(.05,1-(x/.12)**2-(z/.14)**2)),y=1.722+.112*e,j=h2(i,r,3),up=.030+.020*r/3;cio([x,y,z-.03],[x+.012,y+up,z+.012],[x+.034+j*.014,y+up+.004-(r===3?.004:0)+j*.012,z+.046+j*.014],.0225-.002*(r===3),q++)}
  m.two(s=>{for(let i=0;i<3;i++)cio([.095*s,1.775-i*.012,.02-i*.035],[.108*s,1.782-i*.012,-.01-i*.035],[.104*s,1.768-i*.014,-.045-i*.035],.014,q++)});
  // chiave inglese
  m.box([.311,.782,.24],[.0075,.0150,.17],0xc9d2d8,{g:'arm',u:'metallo',k:.006,rr:.006,m:[.22,1,0]});m.box([.311,.782,.115],[.0135,.0195,.105],0xd8242a,{g:'arm',u:'gomma2',k:.004,rr:.012,m:[.45,0,0]});m.celle.gomma2=.009;m.ell([.311,.782,.435],[.013,.050,.048],0xd6dee3,{g:'arm',u:'metallo',k:.01,m:[.2,1,0]});m.box([.311,.788,.488],[.04,.019,.036],0,{sub:1,u:'metallo',k:.003});
  for(const q of m.p)if(q.g==='head')q.dy=.026;
  out.eroe=maglia('eroe',m,[-.45,-.03,-.4],[.45,1.95,.6],.011)}
{ // Tecnico di laboratorio contagiato
  const cam=(x,y,z)=>{if(z>.02&&Math.abs(x)<.05-(1.45-y)*.03&&y>.9)return[0x4f8a8b];if(Math.abs(x-.09)<.035&&Math.abs(y-1.27)<.035&&z>0)return[0xc9d3d6];return null};
  const m=umano({pelle:0x8fae74,scarpe:0xdfe4e2,gambe:0x47777a,busto:0xe9ecea,manica:0xe9ecea,mani:0x7f9f62,fb:cam,sporco:[92,120,38]});
  m.cap([0,1.0,-.005],[0,.62,-.01],.165,.2,0xe9ecea,{g:'coat',k:.05,f:(x,y,z)=>z>.05&&Math.abs(x)<.045?[0x47777a]:null});
  m.box([-.05,1.24,.14],[.03,.04,.006],0x2f7fd1,{k:.003,pr:.01});capelli(m,0x2b2320);occhi(m,0xd8ff3c);m.ell([0,1.618,.112],[.030,.018,.02],0x2a1414,{g:'head',u:'bocca',k:.004,pr:.012});
  out.tec=maglia('tecnico',m,[-.42,-.03,-.28],[.42,1.92,.28],.036)}
{ // Addetto in tuta
  const m=umano({w:1.28,pelle:0xf2c21a,scarpe:0x23282b,gambe:0xf2c21a,busto:0xf2c21a,mani:0x2c6e49,sporco:[88,96,30],fb:(x,y,z)=>Math.abs(x)<.012&&z>0?[0x4c4a44]:null});
  m.ell([0,1.70,-.01],[.16,.185,.165],0xf2c21a,{g:'head',k:.05,pr:.004});m.ell([0,1.70,.085],[.115,.105,.09],0x16221b,{g:'head',k:.008,pr:.012,m:[.08,.3,0]});m.ell([0,1.70,.10],[.095,.085,.082],0x243a22,{g:'head',k:.004,pr:.013,m:[.06,.3,.12]});
  m.two(s=>m.ell([.045*s,1.715,.165],[.024,.018,.02],0xff5a2a,{g:'head',k:.002,pr:.03,m:[.2,0,1]}));
  m.ell([0,1.585,.14],[.05,.045,.05],0x2a2f33,{g:'head',k:.008,pr:.012});m.two(s=>m.cap([.075*s,1.02,-.23],[.075*s,1.4,-.23],.068,.068,0x3d8f6a,{k:.01,pr:.01,m:[.35,.5,0]}));
  m.ell([0,1.0,0],[.25,.035,.185],0x23282b,{k:.01,pr:.01});
  out.tut=maglia('tuta',m,[-.58,-.03,-.36],[.58,1.98,.32],.040)}
{ // Paziente che sputa
  const m=umano({w:.92,pelle:0xa98bb0,scarpe:0x9c7fa3,gambe:0xa98bb0,busto:0x9fd0de,manica:0x9fd0de,avam:0xa98bb0,sporco:[96,30,92],fb:(x,y,z)=>(Math.floor(x*30)+Math.floor(y*30))%5===0?[0x5f9fc0]:null});
  m.cap([0,1.0,0],[0,.60,0],.16,.21,0x9fd0de,{g:'coat',k:.05,f:(x,y,z)=>(Math.floor(x*30)+Math.floor(y*30))%5===0?[0x5f9fc0]:null});
  occhi(m,0xff5ad0);m.ell([0,1.61,.10],[.040,.040,.032],0x3a0d2e,{g:'head',u:'bocca',k:.004,pr:.014});
  for(const[x,y,z,r]of[[.1,1.5,.06,.05],[-.12,1.42,-.06,.06],[.05,1.79,-.05,.05],[-.07,1.74,-.08,.045],[.13,1.33,-.08,.055]])m.ell([x,y,z],[r,r,r],0xe04fb0,{g:y>1.55?'head':'torso',k:.03,pr:.004,m:[.25,0,.45]});
  out.paz=maglia('paziente',m,[-.42,-.03,-.28],[.42,1.92,.28],.036)}
{ // Mutante finale
  const m=umano({w:1.5,pelle:0x7d8f55,scarpe:0x66763f,gambe:0x3b4a52,busto:0x7d8f55,manica:0x7d8f55,mani:0x5d6d38,sporco:[70,24,50]});
  m.two(s=>{m.ell([.24*s,1.45,-.02],[.17,.15,.16],0x7d8f55,{g:'arm',k:.08});m.cap([.38*s,1.14,0],[.45*s,.86,.05],.1,.125,0x71834b,{g:'arm',k:.05});m.ell([.46*s,.76,.07],[.1,.11,.11],0x5d6d38,{g:'arm',k:.05});
    for(let i=0;i<3;i++)m.cap([(.41+i*.05)*s,.69,.13],[(.41+i*.055)*s,.60,.19],.026,.006,0xe6dfc4,{g:'arm',k:.012,pr:.006,m:[.3,0,0]});
    m.cap([.13*s,1.5,-.15],[.2*s,1.74,-.27],.05,.008,0xd8cfae,{k:.03,pr:.004,m:[.35,0,0]});m.cap([.06*s,1.3,-.2],[.09*s,1.5,-.36],.05,.008,0xd8cfae,{k:.03,pr:.004,m:[.35,0,0]})});
  m.ell([0,1.38,-.12],[.27,.22,.17],0x7d8f55,{k:.08});m.ell([0,1.17,.10],[.13,.14,.10],0xff5a1f,{k:.02,pr:.02,m:[.25,0,.9]});
  m.cap([-.16,1.38,.15],[.12,1.02,.16],.018,.018,0xe9ecea,{k:.01,pr:.012});m.cap([0,1.0,0],[0,.72,0],.2,.25,0xcfd4d1,{g:'coat',k:.05,f:(x,y)=>y<.72+.09*Math.sin(x*40)?[0x3b4a52]:null});
  occhi(m,0xffd21f);m.ell([0,1.60,.112],[.05,.028,.022],0x2a0b0b,{g:'head',u:'bocca',k:.006,pr:.014});m.two(s=>m.cap([.03*s,1.622,.133],[.03*s,1.585,.142],.009,.004,0xf0ead0,{g:'head',u:'bocca2',k:.002,pr:.03}));
  for(const[x,y,z,r]of[[.17,1.56,.06,.07],[-.2,1.5,.09,.08],[-.13,1.24,.14,.05],[.22,1.3,-.14,.09],[.05,1.80,-.04,.06]])m.ell([x,y,z],[r,r,r],0xb7e23a,{g:y>1.7?'head':'torso',k:.03,pr:.004,m:[.2,0,.5]});
  out.mut=maglia('mutante',m,[-.68,-.03,-.5],[.68,1.98,.42],.027)}
{ // Virus
  const m=new M();m.sporco=[60,10,40];m.ell([0,0,0],[.36,.36,.36],0xc2273f,{m:[.35,0,.10]});m.bump=(x,y,z)=>.03*noise(x*9+5,y*9,z*9);const N=30;
  for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996,X=Math.cos(a)*r,Z=Math.sin(a)*r;m.cap([X*.33,y*.33,Z*.33],[X*.50,y*.50,Z*.50],.036,.024,0xe0563e,{k:.05});m.ell([X*.54,y*.54,Z*.54],[.066,.066,.066],0xffb13d,{k:.02,pr:.005,m:[.3,0,.5]})}
  out.vir=maglia('virus',m,[-.68,-.68,-.68],[.68,.68,.68],.045)}
{ // Batterio
  const m=new M();m.sporco=[10,60,40];m.cap([0,.24,-.42],[0,.24,.42],.2,.23,0x2fae7b,{m:[.22,0,.10],f:(x,y,z)=>Math.abs(((z*5)%1+1)%1-.5)<.09?[0x176a4c,[.3,0,0]]:null});
  m.ell([0,.32,.02],[.13,.17,.3],0xb8ff6b,{k:.02,pr:.02,m:[.2,0,.55]});
  for(let i=0;i<20;i++){const z=-.5+i/19*1.05,a=i*2.4,X=Math.cos(a),Y=Math.sin(a)*.8+.1;m.cap([X*.17,.24+Y*.17,z],[X*.36,Math.max(.03,.24+Y*.36),z-.05],.022,.012,0x58e0a4,{k:.03})}
  m.cap([.0,.24,-.6],[.09,.22,-.82],.045,.032,0x58e0a4,{k:.03});m.cap([.09,.22,-.82],[-.05,.2,-1.05],.032,.022,0x58e0a4,{k:.03});
  m.two(s=>{m.ell([.09*s,.36,.55],[.05,.055,.045],0xffffff,{k:.01,pr:.01,m:[.15,0,.3]});m.ell([.095*s,.365,.592],[.024,.03,.02],0x0c1210,{k:.003,pr:.02,m:[.1,0,0]})});
  out.bat=maglia('batterio',m,[-.45,-.03,-1.12],[.45,.68,.72],.040)}
{ // Ameba
  const m=new M();m.ell([0,.26,0],[.5,.3,.5],0x7b4bd6,{m:[.1,0,.16]});m.bump=(x,y,z)=>.05*noise(x*5+2,y*5,z*5);
  for(let i=0;i<9;i++){const a=i*.698,r=.5+.14*((i*7)%3);m.cap([Math.cos(a)*.3,.14,Math.sin(a)*.3],[Math.cos(a)*r,.08,Math.sin(a)*r],.14,.07,0x8c5be8,{k:.1,m:[.1,0,.16]})}
  m.ell([.06,.46,.05],[.17,.14,.17],0xff7ae0,{k:.03,pr:.02,m:[.15,0,.8]});m.ell([-.22,.42,-.12],[.09,.08,.09],0xffc0f3,{k:.03,pr:.02,m:[.15,0,.6]});m.ell([.24,.38,-.18],[.07,.07,.07],0xffc0f3,{k:.03,pr:.02,m:[.15,0,.6]});
  out.ame=maglia('ameba',m,[-.92,-.05,-.92],[.92,.72,.92],.052)}
fs.writeFileSync(__dirname+'/../modelli.js','// Personaggi scolpiti (generati da scolpisci.js)\nwindow.MODELLI='+JSON.stringify(out)+';\n');
console.log(fs.statSync(__dirname+'/../modelli.js').size/1024|0,'KB');
