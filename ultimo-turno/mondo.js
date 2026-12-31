// Ultimo Turno: costruttore di forme, materiali e mappa del laboratorio analisi
'use strict';
window.MONDO=(()=>{
const T=THREE,W=120,H=84,PI=Math.PI;
let seme=7;const rnd=()=>{seme=(seme*16807)%2147483647;return seme/2147483647},rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0];
const C=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};

// ---------- costruttore: tutto finisce in poche maglie unite ----------
class B{
  constructor(){this.p=[];this.n=[];this.c=[];this.a=[];this.i=[];this.m=new T.Matrix4();this.st=[]}
  push(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){this.st.push(this.m.clone());this.m.multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(s,s,s)));return this}
  pop(){this.m=this.st.pop();return this}
  v(x,y,z,nx,ny,nz,c,o){const e=this.m.elements;
    this.p.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);
    let X=e[0]*nx+e[4]*ny+e[8]*nz,Y=e[1]*nx+e[5]*ny+e[9]*nz,Z=e[2]*nx+e[6]*ny+e[10]*nz;const l=Math.hypot(X,Y,Z)||1;this.n.push(X/l,Y/l,Z/l);
    this.c.push(c[0],c[1],c[2]);this.a.push(o.r??.55,o.m??0,o.e??0);return this.p.length/3-1}
  // scatola con spigoli smussati; y e' la base
  box(x,y,z,w,h,d,col,o={}){const c=C(col),b=Math.min(o.b??.02,w*.3,h*.3,d*.3),hw=w/2,hh=h/2,hd=d/2,id={};y+=hh;
    for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1]){
      id['x'+sx+sy+sz]=this.v(x+sx*hw,y+sy*(hh-b),z+sz*(hd-b),sx,0,0,c,o);id['y'+sx+sy+sz]=this.v(x+sx*(hw-b),y+sy*hh,z+sz*(hd-b),0,sy,0,c,o);id['z'+sx+sy+sz]=this.v(x+sx*(hw-b),y+sy*(hh-b),z+sz*hd,0,0,sz,c,o)}
    const q=(a,b,c,d,f)=>f?this.i.push(a,b,c,a,c,d):this.i.push(a,c,b,a,d,c);
    for(const s of[-1,1]){q(id['x'+s+'-1-1'],id['x'+s+'1-1'],id['x'+s+'11'],id['x'+s+'-11'],s>0);q(id['y-1'+s+'-1'],id['y-1'+s+'1'],id['y1'+s+'1'],id['y1'+s+'-1'],s>0);q(id['z-1-1'+s],id['z1-1'+s],id['z11'+s],id['z-11'+s],s>0)}
    for(const s of[-1,1])for(const t of[-1,1]){const f=s*t>0;
      q(id['x'+s+t+'-1'],id['y'+s+t+'-1'],id['y'+s+t+'1'],id['x'+s+t+'1'],f);q(id['y-1'+s+t],id['z-1'+s+t],id['z1'+s+t],id['y1'+s+t],f);q(id['z'+s+'-1'+t],id['x'+s+'-1'+t],id['x'+s+'1'+t],id['z'+s+'1'+t],f)}
    for(const s of[-1,1])for(const t of[-1,1])for(const u of[-1,1]){const k=''+s+t+u,f=s*t*u>0;f?this.i.push(id['x'+k],id['y'+k],id['z'+k]):this.i.push(id['x'+k],id['z'+k],id['y'+k])}
    return this}
  geo(g,col,o={}){const c=C(col),P=g.attributes.position,N=g.attributes.normal,k=this.p.length/3;for(let i=0;i<P.count;i++)this.v(P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),c,o);
    if(g.index)for(const i of g.index.array)this.i.push(i+k);else for(let i=0;i<P.count;i++)this.i.push(i+k);return this}
  cyl(x,y,z,r,h,col,o={}){this.push(x,y+(o.lie?0:h/2),z,o.ry||0,o.lie?PI/2:(o.rx||0),o.rz||0);this.geo(new T.CylinderGeometry(o.r2??r,r,h,o.s||14),col,o);return this.pop()}
  sph(x,y,z,r,col,o={}){this.push(x,y,z);this.geo(new T.SphereGeometry(r,o.s||14,o.t||9,0,PI*2,0,o.th||PI),col,o);return this.pop()}
  tor(x,y,z,r,t,col,o={}){this.push(x,y,z,o.ry||0,o.rx||0,o.rz||0);this.geo(new T.TorusGeometry(r,t,8,o.s||20,o.arc||PI*2),col,o);return this.pop()}
  fine(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('aM',new T.Float32BufferAttribute(this.a,3));g.setIndex(this.i);g.computeBoundingSphere();return g}
}

// ---------- texture disegnate ----------
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,srgb,rep)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const rumore=(n=256)=>{ // rumore a ottave che si ripete senza bordi
  const a=new Float32Array(n*n);let amp=1,tot=0;for(let f=4;f<=64;f*=2){const g=[];for(let i=0;i<f*f;i++)g.push(rnd());
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*f,Y=y/n*f,i=X|0,j=Y|0,u=X-i,v=Y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),G=(i,j)=>g[(i%f)+(j%f)*f];a[y*n+x]+=amp*((G(i,j)*(1-s)+G(i+1,j)*s)*(1-t)+(G(i,j+1)*(1-s)+G(i+1,j+1)*s)*t)}tot+=amp;amp*=.58}
  return a.map(v=>v/tot)};
const R=rumore();
const tRum=tex(tela(256,256,g=>{const d=g.createImageData(256,256);for(let i=0;i<65536;i++){const v=Math.max(0,Math.min(1,(R[i]-.5)*1.9+.5))*255;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0)}),false,true);

// ---------- luce cotta: una mappa dall'alto che illumina pavimento, arredi e personaggi ----------
const LX=8,PX=16,cL=document.createElement('canvas'),cP=document.createElement('canvas');cL.width=W*LX;cL.height=H*LX;cP.width=W*PX;cP.height=H*PX;
const gL=cL.getContext('2d'),gP=cP.getContext('2d');gL.fillStyle='#1c262d';gL.fillRect(0,0,cL.width,cL.height);
const luce=(x,z,r,col,a=1,clip)=>{gL.save();if(clip){gL.beginPath();gL.rect((clip[0]+W/2)*LX,(clip[1]+H/2)*LX,clip[2]*LX,clip[3]*LX);gL.clip()}gL.globalCompositeOperation='lighter';gL.globalAlpha=a;const X=(x+W/2)*LX,Y=(z+H/2)*LX,g=gL.createRadialGradient(X,Y,0,X,Y,r*LX);g.addColorStop(0,col);g.addColorStop(.35,col+'99');g.addColorStop(.7,col+'2a');g.addColorStop(1,col+'00');gL.fillStyle=g;gL.fillRect(X-r*LX,Y-r*LX,2*r*LX,2*r*LX);gL.restore()};
const ombre=[];const ao=(x,z,w,d,a=.75)=>ombre.push([x,z,w,d,a]);
const U={tL:{value:null},tP:{value:null},tR:{value:tRum},uT:{value:0}};

// ---------- materiali ----------
const cucito=(m,o={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
  s.vertexShader='varying vec3 vUW;varying vec3 vWN;\n#ifndef PAV\nattribute vec3 aM;varying vec3 vM;\n#endif\n'+(o.vh||'')+'\n'+s.vertexShader;
  if(o.posa)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vec3 uP=position;posa(uP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=uP;');
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec4 uw=vec4(transformed,1.);vec3 un=objectNormal;\n#ifdef USE_INSTANCING\nuw=instanceMatrix*uw;un=mat3(instanceMatrix)*un;\n#endif\nvUW=(modelMatrix*uw).xyz;vWN=normalize(mat3(modelMatrix)*un);
    #ifndef PAV\nvM=aM;\n#endif\n${o.vm||''}`);
  s.fragmentShader='varying vec3 vUW;varying vec3 vWN;uniform sampler2D tL,tP,tR;uniform float uT;float pozza=0.;\n#ifndef PAV\nvarying vec3 vM;\n#endif\n'+(o.fh||'')+'\n'+s.fragmentShader;
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float gr=texture2D(tR,vUW.xz*.31+vec2(vUW.y*.27,vUW.y*.4)).r;diffuseColor.rgb*=.80+.40*gr;${o.fc||''}`)
   .replace('#include <roughnessmap_fragment>','#ifdef PAV\nfloat roughnessFactor=mix(clamp(roughness+(gr-.5)*.25,.3,1.),.30,pozza);\n#else\nfloat roughnessFactor=clamp(vM.x+(gr-.5)*.25,.05,1.);\n#endif')
   .replace('#include <metalnessmap_fragment>','#ifdef PAV\nfloat metalnessFactor=0.;\n#else\nfloat metalnessFactor=vM.y;\n#endif')
   .replace('#include <emissivemap_fragment>',`\n#ifndef PAV\ntotalEmissiveRadiance+=diffuseColor.rgb*vM.z*${(o.em??3.2).toFixed(2)};\n#endif\n${o.fe||''}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    vec2 luv=vec2(vUW.x/${W}.+.5,.5-vUW.z/${H}.);\n#ifdef PAV\nvec3 irr=texture2D(tP,luv).rgb;\n#else\nvec3 irr=texture2D(tL,luv).rgb*(.62+.38*vWN.y)*mix(.55,1.,smoothstep(0.,.9,vUW.y));\n#endif
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessFactor*.6)*irr*irr*${(o.k??1.9).toFixed(2)};
    reflectedLight.indirectSpecular*=.2+irr*1.2;
#ifdef PAV
    { // riflesso delle plafoniere sul pavimento lucido
      vec3 V=normalize(cameraPosition-vUW),n2=normalize(vec3((gr-.5)*.010+pozza*.006*sin(uT*1.3+vUW.x*3.),1.,(texture2D(tR,vUW.zx*.23).r-.5)*.010)),Q=reflect(-V,n2);vec2 lp=vUW.xz+Q.xz*(3.1/max(Q.y,.1));vec2 c=vec2((floor((lp.x+60.)/10.)+.5)*10.-60.,(floor((lp.y+42.)/9.333)+.5)*9.333-42.);vec2 e=abs(lp-c);
      float s=smoothstep(2.1,.9,e.x)*smoothstep(.75,.05,e.y);vec3 lu=texture2D(tL,vec2(c.x/120.+.5,.5-c.y/84.)).rgb;float acc=smoothstep(.30,.55,max(lu.r,max(lu.g,lu.b)));
      float sn=smoothstep(1.3,1.2,e.x)*smoothstep(.34,.28,e.y);s=mix(s,sn*1.7,pozza);reflectedLight.indirectSpecular+=lu*lu*pozza*.05+lu*s*acc*(.7+.5*gr)*(.38+1.6*pow(1.-max(V.y,0.),2.));}
#endif`)};
  if(o.pav)m.defines={...m.defines,PAV:1};m.customProgramCacheKey=()=>o.id||'std';return m};
const std=()=>cucito(new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:.8}));

function pavimento(){
  const n=512,h=new Float32Array(n*n);
  const map=tela(n,n,g=>{const d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,a=R[(y%256)*256+(x%256)],s=rnd(),sm=Math.min(x%256,y%256,255-x%256,255-y%256);
      let v=.86+(a-.5)*.16+(s>.93?-.10:s<.05?.07:0)*.8;if(sm<2)v*=.55;else if(sm<4)v*=.9;h[i]=sm<3?0:1-(a*.10);v*=255;d.data.set([v,v,v*.99,255],i*4)}g.putImageData(d,0,0)});
  const nor=tela(n,n,g=>{const d=g.createImageData(n,n),H=(x,y)=>h[((y+n)%n)*n+(x+n)%n];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(H(x-1,y)-H(x+1,y))*1.2,dy=(H(x,y-1)-H(x,y+1))*1.2,l=Math.hypot(dx,dy,1);d.data.set([(dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],(y*n+x)*4)}g.putImageData(d,0,0)});
  return cucito(new T.MeshStandardMaterial({vertexColors:true,map:tex(map,true,true),normalMap:tex(nor,false,true),normalScale:new T.Vector2(.22,.22),roughness:.52,envMapIntensity:.14}),{pav:1,id:'pav',k:1.75,fc:'float g2=texture2D(tR,vUW.xz*.045).r;diffuseColor.rgb*=.62+.55*g2;vec2 tc=floor(vUW.xz/1.2);float th=fract(sin(dot(tc,vec2(12.9898,78.233)))*43758.5453);diffuseColor.rgb*=.90+.17*th;diffuseColor.rgb*=th>.94?vec3(.70,.86,.88):vec3(1.);float g3=texture2D(tR,vUW.xz*.062+.37).r;pozza=smoothstep(.60,.76,g3+(gr-.5)*.05);diffuseColor.rgb*=1.-.34*pozza;'})}

// ---------- mappa ----------
const solidi=[],stanze=[],macchine=[],bidoni=[],luciRosse=[];
const solido=(x,z,w,d,h=1)=>{solidi.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h})};
const NOMI=[['Microbiologia','Biologia molecolare','Anatomia patologica','Sterilizzazione'],['Ematologia','Corridoio centrale','Chimica clinica','Banca del sangue'],['Sala prelievi','Accettazione','Magazzino reagenti','Locale tecnico']];
const TINTE=[[0xb9cdbd,0xc4cad8,0xd3c4c8,0xbfd3d6],[0xd6c5bb,0xcfd3d2,0xbccbd9,0xd8c3c3],[0xc3d6d1,0xd8d2c2,0xc7c3b6,0x9fa6a8]];
const LUCI=[[['#cfe9d8',1],['#bcd2ff',1],['#ffd9e2',.9],['#bff2ff',1.1]],[['#ffe6cf',1],['#e9f4ff',1.05],['#cfe4ff',1.1],['#ff8f8a',.75]],[['#dffcf2',1.05],['#fff0d2',1],['#ffd9a0',.8],['#ff9a4a',.7]]];

function schermi(){ // atlante 8x4 di schermate da laboratorio
  return tela(1024,512,(g,w,h)=>{for(let k=0;k<32;k++){const x=k%8*128,y=(k>>3)*128,t=k%8,c=['#39e6c4','#5ab4ff','#ffcf4a','#ff5a5a','#9dff6a','#c79bff','#4af0ff','#ff8a3d'][(k*3)%8];
    g.fillStyle='#041318';g.fillRect(x,y,128,128);g.save();g.beginPath();g.rect(x+2,y+2,124,124);g.clip();g.fillStyle=c;g.strokeStyle=c;g.lineWidth=2;
    g.globalAlpha=.25;g.fillRect(x+4,y+4,120,14);g.globalAlpha=1;g.font='bold 11px sans-serif';g.fillText(['WBC RBC PLT','PCR qPCR Ct','GLU CREA ALT','ERRORE E-404','INR aPTT','HGB 14.2','TSH FT4','ALLARME'][t],x+8,y+15);
    if(t===3||t===7){g.fillStyle='#ff4040';g.beginPath();g.moveTo(x+64,y+34);g.lineTo(x+100,y+96);g.lineTo(x+28,y+96);g.fill();g.fillStyle='#041318';g.fillRect(x+60,y+54,8,22);g.fillRect(x+60,y+81,8,8)}
    else if(t===1||t===6){for(let q=0;q<4;q++){g.globalAlpha=1-q*.2;g.beginPath();for(let i=0;i<=100;i+=4)g.lineTo(x+14+i,y+112-70/(1+Math.exp(-(i-40-q*11)/6)));g.stroke()}}
    else if(t===0||t===5){for(let i=0;i<12;i++){const v=20+60*Math.exp(-((i-4-k%4)**2)/8)+rnd()*8;g.fillRect(x+12+i*9,y+114-v,6,v)}}
    else{g.font='9px sans-serif';for(let i=0;i<8;i++){g.globalAlpha=.9;g.fillRect(x+10,y+28+i*12,20+rnd()*30,4);g.fillRect(x+72,y+28+i*12,10+rnd()*34,4);g.fillStyle=rnd()<.25?'#ff5a5a':c}}
    g.restore()}})}
class Quad{constructor(){this.p=[];this.u=[];this.i=[]}
  add(m,w,h,u0,v0,u1,v1){const e=m.elements,k=this.p.length/3;for(const[x,y,u,v]of[[-w/2,-h/2,u0,v0],[w/2,-h/2,u1,v0],[w/2,h/2,u1,v1],[-w/2,h/2,u0,v1]]){this.p.push(e[0]*x+e[4]*y+e[12],e[1]*x+e[5]*y+e[13],e[2]*x+e[6]*y+e[14]);this.u.push(u,v)}this.i.push(k,k+1,k+2,k,k+2,k+3)}
  fine(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setIndex(this.i);return g}}
const qS=new Quad(),qV=new Quad(),qN=new Quad();
const schermo=(b,x,y,z,w,h,rx=0,k)=>{b.push(x,y,z,0,rx);k=k??(rnd()*32|0);const u=k%8/8,v=1-((k>>3)+1)/4;qS.add(b.m,w,h,u+.004,v+.008,u+.121,v+.242);b.pop()};
const vetro=(b,x,y,z,w,h,ry=0)=>{b.push(x,y,z,ry);qV.add(b.m,w,h,0,0,1,1);b.pop()};

// ---- oggetti da banco (y = piano) ----
const OG={
  micro(b){b.box(0,0,0,.2,.035,.27,0x2b3136,{r:.4});b.box(0,.03,-.09,.075,.3,.08,0xe6eaeb,{r:.35});b.box(0,.12,.02,.17,.02,.16,0x15181a,{r:.3});b.push(0,.33,-.02,0,-.45);b.cyl(0,-.04,.02,.03,.17,0xd9dedf,{r:.3,m:.4});b.box(-.028,.12,.02,.022,.09,.022,0x15181a);b.box(.028,.12,.02,.022,.09,.022,0x15181a);b.pop();b.cyl(0,.18,.03,.022,.09,0xb7bdc0,{m:1,r:.25});b.sph(0,.05,.03,.018,0xffffff,{e:1});b.cyl(.06,.09,-.09,.025,.03,0x15181a,{lie:1})},
  centri(b){b.box(0,0,0,.44,.24,.46,0xe9edee,{b:.05,r:.35});b.cyl(0,.23,0,.2,.05,0x5f7f8f,{r:.12,r2:.18});b.cyl(0,.28,0,.03,.02,0x20262a);b.box(0,.05,.235,.3,.09,.01,0x1c2429);schermo(b,-.06,.095,.243,.14,.06)},
  pc(b){b.box(0,0,-.12,.22,.015,.16,0x22282c);b.box(0,.01,-.14,.04,.14,.03,0x22282c);b.push(0,.32,-.12,rr(-.25,.25),-.06);b.box(0,-.17,0,.56,.35,.035,0x171b1e,{r:.3});schermo(b,0,.005,.0195,.52,.30);b.pop();b.box(0,0,.12,.42,.02,.14,0xdfe3e4,{r:.6});b.box(.29,0,.12,.055,.025,.09,0xdfe3e4)},
  prov(b){const c=pick([0xd8322a,0x7a4fd0,0x3fa7e0,0xf0b429,0x3fae62]);b.box(0,0,0,.34,.05,.13,0xdfe4e6,{r:.4});b.box(0,.09,0,.34,.012,.13,0xdfe4e6,{r:.4});for(let i=0;i<6;i++)for(let j=0;j<2;j++)if(rnd()<.85){const x=-.13+i*.052,z=-.03+j*.06;b.cyl(x,.02,z,.013,.12,0x9b1c22,{s:6,r:.12});b.cyl(x,.14,z,.016,.035,c,{s:6,r:.4})}},
  bott(b){for(let i=0;i<4;i++){const x=-.2+i*.13,h=rr(.12,.22),r=rr(.035,.055),c=pick([0x8a4b16,0xbfe0e8,0x2f6fb0,0xe7ecec,0x5b8f3a]);b.cyl(x,0,rr(-.05,.05),r,h,c,{s:10,r:.12});b.cyl(x,h,0,r*.45,.035,0x20262a,{s:8})}},
  anal(b){b.box(0,0,0,.82,.42,.55,0xe4e9ea,{b:.05,r:.35});b.box(0,.42,-.08,.76,.10,.36,0x2f4b59,{b:.045,r:.1,m:.2});b.box(-.2,.1,.27,.3,.22,.02,0x141a1e,{r:.2});schermo(b,.2,.24,.283,.30,.2);b.box(-.2,.07,.33,.32,.03,.16,0x3a444a);for(let i=0;i<5;i++)b.cyl(-.32+i*.06,.09,.33,.014,.09,0xb3222a,{s:6,r:.15});b.box(.2,.06,.28,.3,.018,.01,0x2ce6b4,{e:.9})},
  carta(b){for(let i=0;i<3;i++){b.push(rr(-.12,.12),i*.004,rr(-.08,.08),rr(-1,1));b.box(0,0,0,.21,.004,.29,0xf0efe8,{r:.9,b:.001});b.pop()}b.box(.2,0,.02,.12,.09,.09,0xf6d24a,{r:.8})},
  guanti(b){b.box(0,0,0,.24,.11,.13,0x2b7fc4,{r:.7});b.box(0,.108,0,.12,.01,.05,0x9fd6ff);b.cyl(.24,0,0,.045,.16,0xf1f4f4,{r:.3});b.box(.24,.16,.02,.02,.03,.07,0x2b7fc4)},
  pipe(b){b.cyl(0,0,0,.09,.02,0x353d42);b.cyl(0,0,0,.012,.33,0xb7bdc0,{m:1,r:.3});b.cyl(0,.3,0,.08,.015,0x353d42);for(let i=0;i<4;i++){const a=i*1.57;b.cyl(Math.cos(a)*.085,.06,Math.sin(a)*.085,.008,.22,0xe9eeee,{s:6,r2:.017});b.cyl(Math.cos(a)*.085,.27,Math.sin(a)*.085,.018,.05,[0xf0b429,0x3fa7e0,0xd8322a,0x3fae62][i],{s:8})}}
};
const og=Object.keys(OG);
function banco(b,x,z,ry=0,L=7,set=og){const rot=Math.abs(Math.sin(ry))>.5;solido(x,z,rot?1.5:L,rot?L:1.5,1);ao(x,z,rot?1.5:L,rot?L:1.5);b.push(x,0,z,ry);
  b.box(0,.06,0,L-.16,.8,1.3,0xdfe5e6,{r:.45});b.box(0,0,0,L-.3,.08,1.15,0x2b3236);b.box(0,.86,0,L,.055,1.5,0x3c464c,{r:.22,b:.015});
  const n=Math.round(L/.8);for(let i=0;i<n;i++)for(const s of[-1,1]){const X=-L/2+.08+(i+.5)*(L-.16)/n,w=(L-.16)/n-.025,cass=(i+s)%3===0;
    if(cass)for(let k=0;k<3;k++){b.box(X,.1+k*.25,s*.655,w,.23,.03,0xeef2f2,{r:.4});b.box(X,.26+k*.25,s*.68,w*.5,.02,.02,0x9aa4a9,{m:1,r:.3})}else{b.box(X,.1,s*.655,w,.73,.03,[0xeef2f2,0xb7d3da][i%4===2?1:0],{r:.4});b.box(X+w*.38,.45,s*.68,.02,.22,.02,0x9aa4a9,{m:1,r:.3})}}
  if(L>5){for(const s of[-1,1])for(let k=0;k<3;k++)b.box(-L*.36+k*L*.36,.9,s*.02,.04,.62,.04,0xaab3b7,{m:.9,r:.3});b.box(0,1.28,0,L*.8,.025,.34,0xd6dddf,{r:.25});b.box(0,1.245,0,L*.76,.03,.04,0xe8fbff,{e:.9});
    for(let i=0;i<L*.8/.34;i++)if(rnd()<.62){const X=-L*.39+i*.34+.1;if(rnd()<.6){const h=rr(.1,.24);b.cyl(X,1.305,rr(-.08,.08),rr(.035,.06),h,pick([0x8a4b16,0xcfe8ee,0x2f6fb0,0xeef1f0,0x5b8f3a,0xb8442f]),{s:9,r:.15})}else b.box(X,1.305,0,.24,rr(.09,.2),.2,pick([0x2b7fc4,0xe9ecea,0xd8a02a,0x3a8f7c]),{r:.75})}}
  for(const s of[-1,1])for(let i=0;i<L/1.05-.5;i++){if(rnd()<.14)continue;b.push(-L/2+.6+i*1.05,.915,s*.42,s>0?rr(-.12,.12):PI+rr(-.12,.12));OG[pick(set)](b);b.pop()}
  b.pop();
  for(let i=0;i<L/2.2;i++){const s=pick([-1,1]),X=rr(-L/2+.5,L/2-.5),Z=s*rr(1.05,1.25);sgabello(b,x+(rot?Z:X),z+(rot?X:Z),rnd()<.2)}}
function sgabello(b,x,z,giu){b.push(x,giu?.2:0,z,rr(0,6),giu?1.45:0);b.cyl(0,.52,0,.18,.07,pick([0x2f7f86,0x22282c]),{r:.6});b.cyl(0,.1,0,.025,.44,0xaab3b7,{m:1,r:.25});for(let i=0;i<5;i++){const a=i*1.257;b.push(0,.06,0,a);b.box(.12,0,0,.24,.03,.035,0x2b3236);b.sph(.23,-.01,0,.03,0x111416,{s:6,t:5});b.pop()}b.pop();ao(x,z,.4,.4,.35)}
function analizzatore(b,x,z,ry){const rot=Math.abs(Math.sin(ry))>.5;solido(x,z,rot?1.3:3.4,rot?3.4:1.3,1.4);ao(x,z,rot?1.3:3.4,rot?3.4:1.3);b.push(x,0,z,ry);
  b.box(0,.05,0,3.4,.85,1.25,0xe9eeef,{b:.05,r:.35});b.box(0,0,0,3.2,.07,1.1,0x20262a);b.box(-.35,.9,-.1,2.6,.55,1.0,0xf3f6f6,{b:.09,r:.3});b.box(-.35,1.0,.405,2.35,.36,.03,0x10202a,{r:.08,m:.3});b.box(-.35,1.45,-.1,2.5,.05,.85,0x2a6f86,{b:.025,r:.2});
  for(let i=0;i<9;i++)b.cyl(-1.35+i*.25,1.04,.43,.03,.2,pick([0xb3222a,0xd9b24a,0xb3222a]),{s:7,r:.12,e:.12});b.box(-.35,.93,.47,2.4,.02,.02,0x35f0d0,{e:1});
  b.box(1.32,.9,.1,.5,.06,.8,0xcfd7da);b.push(1.32,1.28,.12,-.25,-.2);b.box(0,-.2,0,.6,.42,.05,0x15191c,{r:.3});schermo(b,0,.01,.027,.55,.36);b.pop();b.box(1.32,.95,.1,.05,.2,.05,0x20262a);
  for(let i=0;i<4;i++){b.box(-1.25+i*.82,.12,.63,.78,.72,.02,0xdce3e5,{r:.35});b.box(-1.25+i*.82,.74,.645,.3,.02,.02,0x8f999e,{m:1,r:.3})}b.box(-1.5,1.46,-.3,.06,.2,.06,0x9aa4a9);b.cyl(-1.5,1.66,-.3,.05,.1,pick([0xff3b30,0xffb020]),{e:.9});b.pop();luce(x,z+1.2,3,'#58cfd0',.35)}
function frigo(b,x,z,ry=0,tipo=0){const rot=Math.abs(Math.sin(ry))>.5;solido(x,z,rot?.85:1.1,rot?1.1:.85,2);ao(x,z,1.1,1.1);b.push(x,0,z,ry);const c=tipo?0xe8eced:0xf0f3f3;b.box(0,.04,-.36,1.08,1.96,.06,c);for(const s of[-1,1])b.box(s*.51,.04,0,.06,1.96,.8,c,{r:.3});b.box(0,.04,0,1.08,.22,.8,c);b.box(0,1.86,0,1.08,.18,.8,c);b.box(0,1.89,.405,.5,.1,.01,0x0d2b33);schermo(b,0,1.94,.413,.34,.08);
  for(let k=0;k<4;k++){const y=.3+k*.39;b.box(0,y,0,.96,.015,.68,0xc8d2d6,{m:.6,r:.3});for(let i=0;i<4;i++)if(rnd()<.85)tipo?(b.box(-.34+i*.225,y+.015,.12,.17,.25,.07,0xa3121c,{r:.15,b:.03,e:.12}),b.box(-.34+i*.225,y+.09,.158,.1,.08,.004,0xf4f2ea)):b.box(-.34+i*.225,y+.015,.1,.19,rr(.1,.24),.3,pick([0x2b7fc4,0xf0f2ee,0xd8a02a,0x7a4fd0,0x3fae62]),{r:.6})}
  b.box(-.46,.28,.34,.02,1.56,.02,0xdff8ff,{e:1});b.box(.46,.28,.34,.02,1.56,.02,0xdff8ff,{e:1});b.box(.44,.8,.43,.03,.5,.04,0x9aa4a9,{m:1,r:.25});vetro(b,0,1.06,.405,.96,1.58);
  b.pop();luce(x+Math.sin(ry)*1,z+Math.cos(ry)*1,2.4,tipo?'#ffb0a8':'#bfeeff',.42)}
function cappa(b,x,z,ry=0){const rot=Math.abs(Math.sin(ry))>.5;solido(x,z,rot?.95:1.8,rot?1.8:.95,2);ao(x,z,1.8,1);b.push(x,0,z,ry);b.box(0,0,0,1.7,.72,.8,0xcfd8db);b.box(0,.72,0,1.8,.08,.95,0xb9c2c6,{m:.9,r:.3});for(const s of[-1,1])b.box(s*.86,.8,0,.08,1.3,.9,0xe9eeef);b.box(0,.8,-.42,1.7,1.3,.06,0xb9c2c6,{m:.8,r:.35});b.box(0,1.62,0,1.8,.5,.9,0xe9eeef,{b:.05});b.box(0,1.58,.1,1.5,.04,.1,0x9fd8ff,{e:1});schermo(b,.5,1.86,.455,.4,.16);b.push(-.3,.8,.05);OG.prov(b);b.pop();b.push(.35,.8,0);OG.pipe(b);b.pop();vetro(b,0,1.42,.43,1.6,.42);b.pop();luce(x,z+.8,2.6,'#8fc4ff',.5)}
function scaffale(b,x,z,ry=0,L=3.2){const rot=Math.abs(Math.sin(ry))>.5;solido(x,z,rot?.7:L,rot?L:.7,2);ao(x,z,rot?.7:L,rot?L:.7);b.push(x,0,z,ry);for(const a of[-1,1])for(const d of[-1,1])b.box(a*(L/2-.03),0,d*.3,.05,1.95,.05,0x2f5f8a,{r:.4,m:.3});
  for(let k=0;k<4;k++){const y=.12+k*.55;b.box(0,y,0,L,.04,.66,0xd97a1f,{r:.45,m:.2});for(let X=-L/2+.25;X<L/2-.2;X+=.46)if(rnd()<.8){const h=rr(.2,.42);rnd()<.65?b.box(X,y+.04,rr(-.05,.05),.4,h,.5,pick([0xb98a57,0xa87a48,0xd9dedd,0x4d86b8]),{r:.9}):b.cyl(X,y+.04,0,.15,h,pick([0xe9ecec,0x2c6fb5,0xd8a02a]),{r:.35})}}b.pop()}
function sedie(b,x,z,n,ry=0){const L=n*.62,rot=Math.abs(Math.sin(ry))>.5;solido(x,z,rot?.6:L,rot?L:.6,.8);ao(x,z,rot?.6:L,rot?L:.6,.55);b.push(x,0,z,ry);b.box(0,.33,0,L,.05,.06,0x9aa4a9,{m:1,r:.3});for(let i=0;i<n;i++){const X=-L/2+.31+i*.62,c=[0x2a8a86,0x2a8a86,0xe08a3a][i%3];b.box(X,.38,.02,.54,.06,.5,c,{r:.5,b:.03});b.push(X,.44,-.22,0,-.2);b.box(0,0,0,.54,.5,.05,c,{r:.5,b:.025});b.pop()}for(const s of[-1,1]){b.box(s*L*.38,0,0,.06,.34,.06,0x9aa4a9,{m:1,r:.3});b.box(s*L*.38,0,0,.07,.03,.5,0x9aa4a9,{m:1,r:.3})}b.pop()}
function poltrona(b,x,z,ry){solido(x,z,1,1.1,.9);ao(x,z,1,1.2);b.push(x,0,z,ry);b.box(0,0,0,.6,.36,.6,0xcfd6d8,{b:.04});b.box(0,.36,.05,.62,.16,.72,0x2f7fa3,{b:.06,r:.45});b.push(0,.5,-.3,0,-.3);b.box(0,0,0,.6,.72,.16,0x2f7fa3,{b:.06,r:.45});b.box(0,.7,0,.36,.18,.14,0x2f7fa3,{b:.05});b.pop();for(const s of[-1,1])b.box(s*.42,.6,.1,.16,.08,.6,0x25688a,{b:.03,r:.5});b.box(.75,0,.0,.34,.85,.4,0xe6eaeb);b.push(.75,.85,0);OG.prov(b);b.pop();b.pop()}
function pianta(b,x,z){solido(x,z,.6,.6,1);ao(x,z,.8,.8,.5);b.push(x,0,z);b.cyl(0,0,0,.2,.42,0xe9ecea,{r2:.28,r:.4});b.cyl(0,.4,0,.25,.03,0x3b2a1c);for(let i=0;i<16;i++){const a=i*2.4,t=.35+i*.05,L=.75-i*.015;b.push(0,.42,0,a,0,0);for(let k=0;k<4;k++){const u=k/3;b.push(u*L*Math.sin(t)*1.1,L*Math.cos(t*(.7+u*.5))*u+.05,0,0,0,-t*(1+u*.8)-.2);b.box(0,0,0,.09*(1.1-u*.7),.24,.012,pick([0x3f7d3a,0x4f8f3f,0x2f6a33]),{r:.5,b:.003});b.pop()}b.pop()}b.pop()}
function quadro(b,x,z,ry=0){solido(x,z,1.1,1,2);ao(x,z,1.1,1);b.push(x,0,z,ry);b.box(0,0,0,1.05,2,.8,0x7f8a8f,{r:.45,m:.3});b.box(0,.08,.41,.98,1.85,.03,0x8f9a9f,{r:.4,m:.3});b.box(.38,.9,.44,.04,.2,.04,0x15181a);b.box(-.2,1.45,.43,.3,.3,.01,0xf2c21a,{r:.6});b.box(-.2,1.52,.437,.05,.16,.004,0x15181a);for(let i=0;i<4;i++)b.cyl(.05+i*.11,1.68,.43,.025,.02,[0xff3b30,0xffb020,0x35f05a,0xff3b30][i],{e:1,rx:PI/2,s:8});schermo(b,.2,1.4,.435,.32,.22,0,rnd()<.5?3:7);b.pop()}
function bombole(b,x,z){solido(x,z,1.5,.6,1.4);ao(x,z,1.5,.6);b.push(x,0,z);b.box(0,.7,-.24,1.5,.06,.05,0x9aa4a9,{m:1});for(let i=0;i<4;i++){const X=-.54+i*.36;b.cyl(X,0,0,.15,1.25,[0xe9ecec,0x2c6fb5,0x3a3f42,0x3f8f5a][i],{r:.35,m:.2});b.sph(X,1.25,0,.15,[0xe9ecec,0xe9ecec,0x3a3f42,0x3f8f5a][i],{r:.35,th:PI/2});b.cyl(X,1.38,0,.04,.1,0xc9a24a,{m:1,r:.3})}b.pop()}
function banconeAcc(b,x,z){solido(x,z,8,1.2,1.1);ao(x,z,8,1.2);b.push(x,0,z);b.box(0,0,.3,8,1.05,.35,0xf0f1ec,{b:.05,r:.3});for(let i=0;i<20;i++)b.box(-3.8+i*.4,.08,.49,.3,.88,.03,0xb98a57,{r:.5});b.box(0,1.05,.3,8.1,.06,.5,0x2f4b59,{r:.15});b.box(0,.03,.49,7.8,.03,.02,0x35f0d0,{e:1});b.box(0,.7,-.25,7.8,.05,.75,0xdfe5e6);for(let i=0;i<4;i++){b.push(-3+i*2,.75,-.25,PI);OG.pc(b);b.pop()}b.pop();luce(x,z+1.4,5,'#6ff0dc',.35)}
function barella(b,x,z,ry){solido(x,z,1.5,1.5,.9);ao(x,z,1.9,1.2,.6);b.push(x,0,z,ry);for(const a of[-1,1])for(const d of[-1,1]){b.box(a*.75,.08,d*.28,.035,.5,.035,0xaab3b7,{m:.9,r:.3});b.cyl(a*.75,.0,d*.28,.06,.04,0x15181a,{lie:1,s:10})}b.box(0,.5,0,1.9,.06,.66,0xaab3b7,{m:.9,r:.3});b.box(0,.56,0,1.85,.13,.62,0xe8eff0,{b:.05,r:.8});b.box(-.68,.68,0,.42,.1,.46,0xfafcfc,{b:.045,r:.85});b.push(.35,.695,.03,.1);b.box(0,0,0,1.0,.04,.66,0x5fa9b5,{b:.018,r:.9});b.pop();for(const d of[-1,1])b.box(.05,.72,d*.33,1.1,.03,.025,0xaab3b7,{m:.9,r:.3});
  b.cyl(.88,.5,.26,.014,1.25,0xc3ccd0,{m:1,r:.25,s:8});b.box(.88,1.72,.26,.26,.02,.02,0xc3ccd0,{m:1});b.box(.79,1.42,.26,.12,.24,.04,0xd8eef2,{r:.1,b:.018});b.pop()}
function cavi(b,x,z,L,ry,c){b.push(x,.02,z,ry);const p=[];for(let i=0;i<=7;i++)p.push(new T.Vector3(-L/2+L*i/7,0,Math.sin(i*1.7+x)*.28));b.geo(new T.TubeGeometry(new T.CatmullRomCurve3(p),34,.022,5),c,{r:.5});b.pop()}
function carrello(b,x,z){b.push(x,0,z,rr(0,3));for(const y of[.2,.8])b.box(0,y,0,.8,.03,.5,0xaab4b8,{m:.6,r:.55});for(const a of[-1,1])for(const d of[-1,1]){b.box(a*.38,.06,d*.23,.025,.85,.025,0xc3ccd0,{m:.9,r:.3});b.sph(a*.38,.04,d*.23,.04,0x15181a,{s:7,t:5})}b.push(-.15,.83,0);OG[pick(['prov','bott','guanti'])](b);b.pop();b.pop();solido(x,z,.75,.75,.8);ao(x,z,.9,.7,.5)}
const POSTI=[];// quadranti riservati alle macchine
function stanza(c,r){const x0=-60+30*c,z0=-42+28*r,cx=x0+15,cz=z0+14,b=new B(),nome=NOMI[r][c],[lc,la]=LUCI[r][c],cp=[x0,z0,30,28];
  stanze.push({nome,cx,cz});
  // plafoniere: alcune spente, per dare ritmo alla luce
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const X=x0+5+i*10,Z=z0+4.7+j*9.3;if(rnd()<.70||(i===1&&j===1))luce(X,Z,6.2,lc,la*rr(.46,.78),cp)}
  luce(cx,cz,19,lc,la*.10,cp);
  const Q=[[cx-8.7,cz-7.6],[cx+8.7,cz-7.6],[cx-8.7,cz+7.6],[cx+8.7,cz+7.6]];
  const lab=(k,set)=>{const[x,z]=Q[k];banco(b,x,z-2.1,0,rr(6.4,8),set);banco(b,x,z+2.4,0,rr(6.4,8),set)};
  const mac=(k,t)=>{const[x,z]=Q[k];macchine.push({t,x,z,stanza:nome});solido(x,z,1.9,1.5,1.8);ao(x,z,2.1,1.7,.9);luce(x,z+1.5,5,'#ff5a4a',.2,cp)};
  const muroN=f=>{for(let i=0;i<8;i++){const X=x0+3+i*3.4;if(Math.abs(X-cx)>5.2)f(X,z0+.75,i)}};
  switch(r*4+c){
    case 0:lab(0,['micro','prov','pipe','bott','pc']);lab(3);mac(1,'uv');for(const s of[-3,0,3])cappa(b,Q[2][0]+s,Q[2][1]-2.5);banco(b,Q[2][0],Q[2][1]+2.3,0,7);muroN((x,z,i)=>i%2?frigo(b,x,z):scaffale(b,x,z,0,2.6));break;
    case 1:lab(0,['pc','pipe','centri','prov']);lab(1);analizzatore(b,Q[2][0]-1,Q[2][1]-2,0);analizzatore(b,Q[2][0]+1,Q[2][1]+2.2,PI);mac(3,'gelo');muroN((x,z)=>frigo(b,x,z));break;
    case 2:lab(1,['micro','micro','bott','carta','pc']);lab(2,['micro','bott','guanti']);mac(0,'centri');for(const s of[-2.6,.8])cappa(b,Q[3][0]+s,Q[3][1]-2.5);banco(b,Q[3][0],Q[3][1]+2.2,0,6.5);muroN((x,z,i)=>scaffale(b,x,z,0,2.8));break;
    case 3:mac(0,'vapore');mac(3,'uv');scaffale(b,Q[1][0],Q[1][1]-2.6,0,6);scaffale(b,Q[1][0],Q[1][1]+1.6,0,6);banco(b,Q[2][0],Q[2][1]-2,0,7,['guanti','bott','carta']);for(let i=0;i<3;i++)carrello(b,Q[2][0]-3+i*3,Q[2][1]+2.5);muroN((x,z)=>bombole(b,x,z));break;
    case 4:lab(1);lab(2,['anal','prov','pc','centri']);analizzatore(b,Q[0][0],Q[0][1]-2,0);analizzatore(b,Q[0][0],Q[0][1]+2.4,0);mac(3,'centri');for(let i=0;i<3;i++)frigo(b,x0+.75,z0+3+i*1.6,PI/2,1);break;
    case 5:sedie(b,Q[0][0],Q[0][1],7);sedie(b,Q[1][0],Q[1][1],7);sedie(b,Q[2][0],Q[2][1]+1,7,PI);sedie(b,Q[3][0],Q[3][1]+1,7,PI);for(const q of Q){pianta(b,q[0]-4,q[1]-1.8);pianta(b,q[0]+4,q[1]+2.2)}carrello(b,cx-6,cz+3);carrello(b,cx+10,cz-3);barella(b,cx-11.5,cz-2.6,.12);barella(b,cx+6.4,cz+2.4,-.5);barella(b,cx-3.6,cz-11,1.4);barella(b,cx+11.6,cz+11,.2);break;
    case 6:analizzatore(b,Q[0][0],Q[0][1]-2.4,0);analizzatore(b,Q[0][0],Q[0][1]+1.8,0);analizzatore(b,Q[1][0],Q[1][1]-2.4,0);analizzatore(b,Q[1][0],Q[1][1]+1.8,0);lab(3,['anal','pc','prov']);mac(2,'gelo');break;
    case 7:for(let i=0;i<5;i++){frigo(b,Q[0][0]-4+i*1.9,Q[0][1]-1,0,1);frigo(b,Q[2][0]-4+i*1.9,Q[2][1]+1,0,1);frigo(b,Q[1][0]-4+i*1.9,Q[1][1]-1,0,1)}mac(3,'gelo');luce(cx,cz,15,'#ff3d3d',.25,cp);break;
    case 8:for(let i=0;i<3;i++){poltrona(b,Q[0][0]-3.4+i*3.4,Q[0][1]-1.5,0);poltrona(b,Q[1][0]-3.4+i*3.4,Q[1][1]-1.5,0)}banco(b,Q[2][0],Q[2][1],0,8,['prov','guanti','carta','pc']);sedie(b,Q[3][0],Q[3][1]-1.5,8);sedie(b,Q[3][0],Q[3][1]+2.5,8,PI);pianta(b,x0+2,z0+25);pianta(b,x0+28,z0+25);break;
    case 9:banconeAcc(b,cx-8.7,cz-5);banconeAcc(b,cx+8.7,cz-5);sedie(b,Q[2][0],Q[2][1]-2.4,8);sedie(b,Q[2][0],Q[2][1]+1,8);sedie(b,Q[3][0],Q[3][1]-2.4,8);sedie(b,Q[3][0],Q[3][1]+1,8);for(const s of[-1,1]){pianta(b,cx+s*13.4,cz+3);pianta(b,cx+s*13.4,z0+26)}break;
    case 10:for(const q of[Q[0],Q[1],Q[3]])for(const d of[-3,0,3])scaffale(b,q[0],q[1]+d,0,7.4);mac(2,'vapore');break;
    case 11:for(let i=0;i<5;i++){quadro(b,Q[0][0]-4+i*2,Q[0][1]-1.5);if(i<4)quadro(b,Q[3][0]-3+i*2,Q[3][1]+1)}bombole(b,Q[2][0]-2,Q[2][1]);bombole(b,Q[2][0]+2,Q[2][1]);scaffale(b,Q[2][0],Q[2][1]-3.4,0,6);mac(1,'centri');luce(Q[0][0],Q[0][1],9,'#ff6a1a',.5,cp);luce(Q[3][0],Q[3][1],9,'#ff3a1a',.45,cp);break}
  for(let i=0;i<5;i++)cavi(b,rr(x0+4,x0+26),rr(z0+3,z0+25),rr(2.5,5),rr(0,3),pick([0x15181a,0x15181a,0xd86a1a,0x2f6fb0]));if(c===0&&r===2||c===3&&r===1)for(let i=0;i<2;i++)barella(b,cx+(i?3.2:-3.2),cz+10.6,rr(-.3,.3));
  // disordine: fogli, vetri, sedie rovesciate
  for(let i=0;i<9;i++){const x=rr(x0+2,x0+28),z=rr(z0+2,z0+26);if(libero(x,z,.6)){b.push(x,0,z,rr(0,6));const k=rnd();if(k<.55)for(let j=0;j<4;j++){b.push(rr(-.6,.6),.004+j*.003,rr(-.6,.6),rr(0,3));b.box(0,0,0,.21,.004,.29,0xe9e7df,{r:.9,b:.001});b.pop()}
      else if(k<.8)for(let j=0;j<7;j++){b.push(rr(-.4,.4),.01,rr(-.4,.4),rr(0,3),rr(0,1));b.box(0,0,0,rr(.04,.12),.008,rr(.04,.1),0xbfe6ee,{r:.06,b:.002});b.pop()}else sgabelloQui(b);b.pop()}}
  for(let i=0;i<3;i++){for(let t=0;t<20;t++){const x=rr(x0+3,x0+27),z=rr(z0+3,z0+25);if(libero(x,z,1.1)&&Math.hypot(x,z)>5){bidoni.push({x,z});break}}}
  return b}
function sgabelloQui(b){b.push(0,.2,0,0,1.45);b.cyl(0,.52,0,.18,.07,0x2f7f86,{r:.6});b.cyl(0,.1,0,.025,.44,0xaab3b7,{m:1,r:.25});for(let i=0;i<5;i++){b.push(0,.06,0,i*1.257);b.box(.12,0,0,.24,.03,.035,0x2b3236);b.pop()}b.pop()}
function libero(x,z,r){if(Math.abs(x)>W/2-.6-r||Math.abs(z)>H/2-.6-r)return false;for(const s of solidi)if(x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r)return false;return true}

function muro(b,x1,z1,x2,z2,alto){const L=Math.hypot(x2-x1,z2-z1),x=(x1+x2)/2,z=(z1+z2)/2,o=Math.abs(x2-x1)>Math.abs(z2-z1),t=.24;solido(x,z,o?L:t,o?t:L,2);ao(x,z,o?L+.3:.6,o?.6:L+.3,.7);
  b.push(x,0,z,o?0:PI/2);
  if(alto){b.box(0,0,0,L,3.1,t,0xcfd9da,{r:.6});b.box(0,.9,t/2+.01,L,.12,.03,0x2a8a86,{r:.4});b.box(0,0,t/2+.01,L,.12,.03,0x2b3236);b.box(0,2.4,t/2+.02,L,.05,.03,0xdffaff,{e:.55})}
  else{b.box(0,0,0,L,.95,t,0xe3eaea,{r:.5});b.box(0,.70,0,L+.01,.09,t+.02,0x2a8a86,{r:.4});b.box(0,0,0,L,.12,t+.03,0x2b3236);b.box(0,.95,0,L,.04,t+.05,0x9aa4a9,{m:.9,r:.3,b:.012});b.box(0,2.12,0,L,.05,.09,0x9aa4a9,{m:.9,r:.3});const n=Math.max(1,Math.round(L/2.2));for(let i=0;i<=n;i++)b.box(-L/2+i*L/n,.97,0,.055,1.17,.075,0x9aa4a9,{m:.9,r:.3});vetro(b,0,1.55,0,L,1.13)}
  b.pop()}
function costruisci(scena){
  const g=new T.Group(),mat=std(),chunk=[];
  const m=new B();
  // muri interni con varchi larghi al centro
  const varco=4;
  for(let c=1;c<4;c++)for(let r=0;r<3;r++){const x=-60+30*c,z0=-42+28*r;muro(m,x,z0,x,z0+14-varco);muro(m,x,z0+14+varco,x,z0+28);for(const s of[-1,1]){m.box(x,0,z0+14+s*varco,.4,2.5,.16,0x2f4b59,{r:.4});m.box(x+.21,1.2,z0+14+s*varco,.02,.5,.08,0x35f0d0,{e:.9});m.box(x-.21,1.2,z0+14+s*varco,.02,.5,.08,0x35f0d0,{e:.9})}}
  for(let r=1;r<3;r++)for(let c=0;c<4;c++){const z=-42+28*r,x0=-60+30*c;muro(m,x0,z,x0+15-varco,z);muro(m,x0+15+varco,z,x0+30,z);for(const s of[-1,1]){m.box(x0+15+s*varco,0,z,.16,2.5,.4,0x2f4b59,{r:.4});m.box(x0+15+s*varco,1.2,z+.21,.08,.5,.02,0x35f0d0,{e:.9})}}
  muro(m,-60,-42,60,-42,1);muro(m,-60,42,60,42);muro(m,-60,-42,-60,42);muro(m,60,-42,60,42);
  for(let i=0;i<24;i++){const x=-57.5+i*5;m.push(x,0,-41.8);m.box(0,1.35,0,1.6,.9,.05,0x0d2027,{r:.1,m:.4});if(i%3===0)schermo(m,0,1.8,.035,1.5,.8);m.pop()}
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){const b=stanza(c,r);chunk.push(b)}
  chunk.push(m);
  for(const b of chunk){const me=new T.Mesh(b.fine(),mat);me.castShadow=me.receiveShadow=true;g.add(me)}
  // pavimento
  const p=new T.BufferGeometry(),P=[],N=[],K=[],UV=[],I=[];
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=-60+30*c,z=-42+28*r,k=P.length/3,t=C(TINTE[r][c]);for(const[a,b]of[[0,0],[30,0],[30,28],[0,28]]){P.push(x+a,0,z+b);N.push(0,1,0);K.push(...t);UV.push((x+a)/2.4,-(z+b)/2.4)}I.push(k,k+2,k+1,k,k+3,k+2)}
  p.setAttribute('position',new T.Float32BufferAttribute(P,3));p.setAttribute('normal',new T.Float32BufferAttribute(N,3));p.setAttribute('color',new T.Float32BufferAttribute(K,3));p.setAttribute('uv',new T.Float32BufferAttribute(UV,2));p.setIndex(I);
  const pav=new T.Mesh(p,pavimento());pav.receiveShadow=true;g.add(pav);
  const fuori=new T.Mesh(new T.PlaneGeometry(400,400).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x05080a}));fuori.position.y=-.05;g.add(fuori);
  // scritte e linee a terra
  const cN=tela(1024,1536,(x,w,h)=>{let k=0;for(const r of NOMI)for(const n of r){x.fillStyle='#f4f7f5';x.font='800 64px "Barlow Condensed",sans-serif';x.textAlign='center';x.fillText(n.toUpperCase(),512,k*128+84,980);k++}x.globalCompositeOperation='destination-out';for(let i=0;i<5000;i++){x.globalAlpha=rnd()*.6;x.fillRect(rnd()*w,rnd()*h,rr(1,9),rr(1,3))}});
  let k=0;for(let r=0;r<3;r++)for(let c=0;c<4;c++){const s=stanze[k],mm=new T.Matrix4().makeRotationX(-PI/2);mm.setPosition(s.cx,.012,s.cz-9.6);qN.add(mm,9,1.125,0,1-(k+1)/12,1,1-k/12);k++}
  const mN=cucito(new T.MeshStandardMaterial({map:tex(cN,true),transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),{pav:1,id:'pav'});const gn=qN.fine();gn.computeVertexNormals();g.add(new T.Mesh(gn,mN));
  const strisce=new B();for(let c=0;c<4;c++)for(const s of[-1,1])strisce.box(-45+30*c+s*2.6,.002,0,.09,.006,83,[0x2b7d78,0xa87a22][c%2],{r:.6,b:.001});for(const q of macchine)for(const[dx,dz,o]of[[0,-1.25,0],[0,1.25,0],[-1.45,0,1],[1.45,0,1]])for(let i=0;i<(o?8:10);i++)strisce.box(q.x+dx+(o?0:(i-4.5)*.3),.002,q.z+dz+(o?(i-3.5)*.3:0),o?.16:.3,.007,o?.3:.16,i%2?0x1a1d1f:0xc79a1e,{r:.6,b:.001});
  for(let r=0;r<3;r++)for(const s of[-1,1])strisce.box(0,.003,-28+28*r+s*2.2,119,.006,.09,[0xa03a34,0x2f6596,0xa87a22][r],{r:.6,b:.001});
  const st=new T.Mesh(strisce.fine(),mat);st.receiveShadow=true;g.add(st);
  g.add(new T.Mesh(qS.fine(),new T.MeshBasicMaterial({map:tex(schermi(),true),color:new T.Color(1.5,1.5,1.5)})));
  const mv=new T.Mesh(qV.fine(),new T.MeshStandardMaterial({color:0xa8d8dc,transparent:true,opacity:.13,roughness:.04,metalness:.2,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.6}));mv.geometry.computeVertexNormals();mv.renderOrder=3;g.add(mv);
  // sporco e ombre di contatto nella mappa del pavimento
  gP.imageSmoothingQuality='high';gP.drawImage(cL,0,0,cP.width,cP.height);
  gP.globalCompositeOperation='multiply';for(const[x,z,w,d,a]of ombre){for(const[e,q]of[[.75,.22],[.4,.35],[.12,.5]]){gP.shadowColor=`rgba(4,8,10,${a*q})`;gP.shadowBlur=e*PX;gP.shadowOffsetX=10000;gP.fillStyle='#000';gP.fillRect((x-w/2+W/2)*PX-10000,(z-d/2+H/2)*PX,w*PX,d*PX)}}gP.shadowColor='transparent';
  for(let i=0;i<260;i++){const x=rnd()*cP.width,y=rnd()*cP.height,r=rr(6,46);const q=gP.createRadialGradient(x,y,0,x,y,r),v=pick(['90,110,60','70,60,50','80,90,95','110,60,55']);q.addColorStop(0,`rgba(${v},${rr(.12,.5)})`);q.addColorStop(1,`rgba(${v},0)`);gP.fillStyle=q;gP.fillRect(x-r,y-r,2*r,2*r)}
  U.tL.value=tex(cL,true);U.tP.value=tex(cP,true);
  scena.add(g);
  // griglie per collisioni e percorsi
  const GW=W,GH=H,muroG=new Uint8Array(GW*GH),celle=Array.from({length:GW*GH},()=>null);
  for(const s of solidi){for(let z=Math.floor(s.z0+H/2-.9);z<=s.z1+H/2+.9;z++)for(let x=Math.floor(s.x0+W/2-.9);x<=s.x1+W/2+.9;x++){if(x<0||z<0||x>=GW||z>=GH)continue;const i=z*GW+x;(celle[i]=celle[i]||[]).push(s);const cx=x+.5-W/2,cz=z+.5-H/2;if(cx>s.x0-.34&&cx<s.x1+.34&&cz>s.z0-.34&&cz<s.z1+.34)muroG[i]=1}}
  return{g,mat,muroG,celle,GW,GH}}
return{B,U,W,H,cucito,std,tela,tex,costruisci,stanze,macchine,bidoni,solidi,libero,NOMI,C,tRum}
})();
