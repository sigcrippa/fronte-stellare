// Scolpisce i personaggi (campi di distanza -> maglia liscia) e scrive ../gioco/modelli.js
const fs=require('fs');
const len=(x,y,z)=>Math.sqrt(x*x+y*y+z*z),cl=(v,a,b)=>v<a?a:v>b?b:v;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const smin=(a,b,k)=>{if(k<=0)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
function dist(q,x,y,z){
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
  two(f){f(1);f(-1);return this}
  d(x,y,z){let d=9;for(const q of this.p){const e=dist(q,x,y,z);d=q.sub?-smin(-d,e,q.k):smin(d,e,q.k)}
    return this.bump?d-this.bump(x,y,z):d}
}
const hex=h=>[(h>>16&255),(h>>8&255),(h&255)];
function maglia(nome,m,min,max,c){
  const n=[0,1,2].map(i=>Math.ceil((max[i]-min[i])/c)+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz),ix=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[ix(i,j,k)]=m.d(min[0]+i*c,min[1]+j*c,min[2]+k*c);
  const id=new Int32Array(nx*ny*nz).fill(-1),V=[],I=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let mask=0;for(let q=0;q<8;q++)if(F[ix(i+(q&1),j+(q>>1&1),k+(q>>2))]<0)mask|=1<<q;
    if(!mask||mask===255)continue;let X=0,Y=0,Z=0,N=0;
    for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b)continue;const e=a|b;if((mask>>a&1)===(mask>>e&1))continue;
      const f0=F[ix(i+(a&1),j+(a>>1&1),k+(a>>2))],f1=F[ix(i+(e&1),j+(e>>1&1),k+(e>>2))],t=f0/(f0-f1);
      X+=(a&1)+(b===1?t:0);Y+=(a>>1&1)+(b===2?t:0);Z+=(a>>2)+(b===4?t:0);N++}
    id[ix(i,j,k)]=V.length;V.push([min[0]+(i+X/N)*c,min[1]+(j+Y/N)*c,min[2]+(k+Z/N)*c])}
  const quad=(a,b,c2,d,f)=>{if(a<0||b<0||c2<0||d<0)return;f?I.push(a,b,c2,a,c2,d):I.push(a,c2,b,a,d,c2)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[ix(i,j,k)]<0;
    if(s!==F[ix(i+1,j,k)]<0)quad(id[ix(i,j-1,k-1)],id[ix(i,j,k-1)],id[ix(i,j,k)],id[ix(i,j-1,k)],s);
    if(s!==F[ix(i,j+1,k)]<0)quad(id[ix(i-1,j,k-1)],id[ix(i-1,j,k)],id[ix(i,j,k)],id[ix(i,j,k-1)],s);
    if(s!==F[ix(i,j,k+1)]<0)quad(id[ix(i-1,j-1,k)],id[ix(i,j-1,k)],id[ix(i,j,k)],id[ix(i-1,j,k)],s)}
  const buf=Buffer.alloc(8+V.length*20+I.length*2);buf.writeUInt32LE(V.length,0);buf.writeUInt32LE(I.length,4);let o=8;
  const u8=v=>cl(Math.round(v),0,255);
  for(const v of V){let[x,y,z]=v;const e=c*.5;
    let gx=m.d(x+e,y,z)-m.d(x-e,y,z),gy=m.d(x,y+e,z)-m.d(x,y-e,z),gz=m.d(x,y,z+e)-m.d(x,y,z-e);const l=len(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;
    let best=9,q0=null;const G={torso:9,arm:9,leg:9,head:9,coat:9};
    for(const q of m.p){if(q.sub)continue;const d=dist(q,x,y,z);if(d<G[q.g])G[q.g]=d;if(d-(q.pr||0)<best){best=d-(q.pr||0);q0=q}}
    let col=hex(q0.c0),mt=q0.m;if(q0.f){const r=q0.f(x,y,z);if(r){col=hex(r[0]);mt=r[1]||mt}}
    // occlusione cotta: quanto il volume chiude lo spazio attorno
    let ao=0;for(const s of[.05,.11,.2])ao+=cl(m.d(x+gx*s,y+gy*s,z+gz*s)/s,0,1);ao=.38+.62*ao/3;
    const nn=.9+.2*noise(x*26,y*26,z*26),grime=m.sporco?ss(.55,.8,noise(x*7+3,y*7,z*7)):0;
    col=col.map((a,i)=>{a=a*nn;if(grime&&!mt[2])a=a*(1-grime*.55)+m.sporco[i]*grime*.55;return mt[2]?a:a*ao});
    const B=Math.min(G.torso,G.head,G.coat),wa=m.umano?ss(-.03,.05,Math.min(B,G.leg)-G.arm)*ss(1.50,1.38,y):0;
    let th=0,sh=0;if(m.umano){if(q0.g==='coat')th=.5*ss(.98,.6,y)*Math.min(1,Math.abs(x)/.09);else if(q0.g==='leg'||G.leg<B)th=ss(.98,.80,y);sh=q0.g==='coat'?0:ss(.55,.41,y)}
    const fo=m.umano?ss(1.20,1.07,y):0,he=m.umano?ss(1.48,1.58,y)*(1-wa):0;
    buf.writeInt16LE(Math.round(x*8000),o);buf.writeInt16LE(Math.round(y*8000),o+2);buf.writeInt16LE(Math.round(z*8000),o+4);
    buf.writeInt8(Math.round(gx*127),o+6);buf.writeInt8(Math.round(gy*127),o+7);buf.writeInt8(Math.round(gz*127),o+8);
    buf[o+9]=u8(col[0]);buf[o+10]=u8(col[1]);buf[o+11]=u8(col[2]);buf[o+12]=u8(mt[2]*255);
    buf[o+13]=u8(th*(1-wa)*255);buf[o+14]=u8(sh*255*(wa>.5?0:1));buf[o+15]=u8(wa*255);buf[o+16]=u8(fo*wa*255);
    buf[o+17]=u8(mt[0]*255);buf[o+18]=u8(mt[1]*255);buf[o+19]=u8(he*255);o+=20}
  if(V.length>65535)throw nome+' troppo grande';
  for(const i of I){buf.writeUInt16LE(i,o);o+=2}
  console.log(nome,V.length,'vertici',I.length/3,'triangoli');return buf.toString('base64')}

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
const occhi=(m,c,e=1)=>m.two(s=>m.ell([.042*s,1.705,.108],[.02,.014,.014],c,{g:'head',k:.004,pr:.008,m:[.2,0,e]}));
const capelli=(m,c)=>{m.ell([0,1.745,-.025],[.118,.108,.122],c,{g:'head',k:.012,pr:.004,m:[.6,0,0]});m.ell([.02,1.80,.045],[.095,.04,.075],c,{g:'head',k:.03,pr:.004,m:[.6,0,0]})};
const out={};
{ // Ingegnere clinico: felpa blu, jeans, scarpe da ginnastica
  const BL=0x1f56c9,BS=0x173f98;
  const m=umano({pelle:0xe0a988,scarpe:0xf1f3f2,gambe:0x2b3445,busto:BL,manica:BL,mani:0xe0a988,fb:(x,y,z)=>Math.abs(y-1.335)<.006?[BS]:null});
  m.ell([0,1.13,.006],[.187,.2,.137],BL,{k:.05});m.ell([0,.955,0],[.192,.05,.146],BS,{k:.012,pr:.006});
  m.box([0,1.06,.148],[.105,.062,.022],BS,{k:.02,rr:.02,pr:.004});
  // cappuccio appoggiato sulle spalle
  m.ell([0,1.475,-.10],[.135,.075,.10],BL,{k:.03});m.ell([0,1.515,-.085],[.085,.045,.062],BS,{k:.012,pr:.01});m.two(q=>m.cap([.10*q,1.475,-.05],[.035*q,1.42,.115],.034,.026,BL,{k:.025}));
  m.two(q=>{m.cap([.035*q,1.41,.135],[.04*q,1.355,.150],.0085,.0085,0xf4f6f8,{k:.003,pr:.012});m.ell([.04*q,1.345,.152],[.011,.017,.011],0xd8dde2,{k:.003,pr:.012});
    m.ell([.318*q,.885,.035],[.05,.03,.05],BS,{g:'arm',k:.01,pr:.008});m.box([.115*q,.03,.06],[.066,.014,.152],0xd22f27,{g:'leg',k:.006,pr:.004});
    m.ell([.108*q,1.70,.0],[.02,.045,.045],0x3a2415,{g:'head',k:.012,pr:.002})});
  capelli(m,0x3a2415);for(const[x,y,z,r]of[[-.05,1.84,.06,.045],[.02,1.855,.07,.045],[.075,1.83,.055,.038],[-.09,1.80,.045,.035],[.0,1.85,-.03,.055]])m.ell([x,y,z],[r,r*.7,r],0x452b19,{g:'head',k:.025,pr:.006,m:[.55,0,0]});
  m.ell([.31,.86,.03],[.046,.018,.046],0x15181b,{g:'arm',k:.004,pr:.012,m:[.3,.4,0]});
  m.box([.33,.79,.24],[.014,.022,.19],0xc9d2d8,{g:'arm',k:.005,pr:.012,m:[.28,1,0]});m.box([.33,.79,.13],[.02,.027,.08],0xd22f27,{g:'arm',k:.005,pr:.012});m.ell([.33,.79,.45],[.02,.055,.05],0xd6dee3,{g:'arm',k:.01,pr:.012,m:[.25,1,0]});m.box([.33,.79,.50],[.04,.02,.035],0,{sub:1,k:.004});
  out.eroe=maglia('eroe',m,[-.45,-.03,-.4],[.45,1.95,.6],.0145)}
{ // Tecnico di laboratorio contagiato
  const cam=(x,y,z)=>{if(z>.02&&Math.abs(x)<.05-(1.45-y)*.03&&y>.9)return[0x4f8a8b];if(Math.abs(x-.09)<.035&&Math.abs(y-1.27)<.035&&z>0)return[0xc9d3d6];return null};
  const m=umano({pelle:0x8fae74,scarpe:0xdfe4e2,gambe:0x47777a,busto:0xe9ecea,manica:0xe9ecea,mani:0x7f9f62,fb:cam,sporco:[92,120,38]});
  m.cap([0,1.0,-.005],[0,.62,-.01],.165,.2,0xe9ecea,{g:'coat',k:.05,f:(x,y,z)=>z>.05&&Math.abs(x)<.045?[0x47777a]:null});
  m.box([-.05,1.24,.14],[.03,.04,.006],0x2f7fd1,{k:.003,pr:.01});capelli(m,0x2b2320);occhi(m,0xd8ff3c);m.ell([0,1.618,.112],[.028,.018,.02],0x2a1414,{g:'head',k:.004,pr:.012});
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
  occhi(m,0xff5ad0);m.ell([0,1.61,.10],[.042,.045,.035],0x3a0d2e,{g:'head',k:.004,pr:.014});
  for(const[x,y,z,r]of[[.1,1.5,.06,.05],[-.12,1.42,-.06,.06],[.05,1.79,-.05,.05],[-.07,1.74,-.08,.045],[.13,1.33,-.08,.055]])m.ell([x,y,z],[r,r,r],0xe04fb0,{g:y>1.55?'head':'torso',k:.03,pr:.004,m:[.25,0,.45]});
  out.paz=maglia('paziente',m,[-.42,-.03,-.28],[.42,1.92,.28],.036)}
{ // Mutante finale
  const m=umano({w:1.5,pelle:0x7d8f55,scarpe:0x66763f,gambe:0x3b4a52,busto:0x7d8f55,manica:0x7d8f55,mani:0x5d6d38,sporco:[70,24,50]});
  m.two(s=>{m.ell([.24*s,1.45,-.02],[.17,.15,.16],0x7d8f55,{g:'arm',k:.08});m.cap([.38*s,1.14,0],[.45*s,.86,.05],.1,.125,0x71834b,{g:'arm',k:.05});m.ell([.46*s,.76,.07],[.1,.11,.11],0x5d6d38,{g:'arm',k:.05});
    for(let i=0;i<3;i++)m.cap([(.41+i*.05)*s,.69,.13],[(.41+i*.055)*s,.60,.19],.026,.006,0xe6dfc4,{g:'arm',k:.012,pr:.006,m:[.3,0,0]});
    m.cap([.13*s,1.5,-.15],[.2*s,1.74,-.27],.05,.008,0xd8cfae,{k:.03,pr:.004,m:[.35,0,0]});m.cap([.06*s,1.3,-.2],[.09*s,1.5,-.36],.05,.008,0xd8cfae,{k:.03,pr:.004,m:[.35,0,0]})});
  m.ell([0,1.38,-.12],[.27,.22,.17],0x7d8f55,{k:.08});m.ell([0,1.17,.10],[.13,.14,.10],0xff5a1f,{k:.02,pr:.02,m:[.25,0,.9]});
  m.cap([-.16,1.38,.15],[.12,1.02,.16],.018,.018,0xe9ecea,{k:.01,pr:.012});m.cap([0,1.0,0],[0,.72,0],.2,.25,0xcfd4d1,{g:'coat',k:.05,f:(x,y)=>y<.72+.09*Math.sin(x*40)?[0x3b4a52]:null});
  occhi(m,0xffd21f);m.ell([0,1.60,.105],[.06,.034,.03],0x2a0b0b,{g:'head',k:.006,pr:.014});m.two(s=>m.cap([.03*s,1.62,.13],[.03*s,1.585,.14],.009,.003,0xf0ead0,{g:'head',k:.002,pr:.03}));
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
