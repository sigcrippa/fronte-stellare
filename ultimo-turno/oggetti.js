// Ultimo Turno: personaggi animati, oggetti, effetti e resa finale dell'immagine
'use strict';
window.OGGETTI=(()=>{
const T=THREE,{B,U,cucito,std,tela,tex}=MONDO,PI=Math.PI;

// ---------- personaggi ----------
const POSA=`attribute vec4 aW;attribute float aH;attribute vec4 iA;attribute vec4 iB;varying vec4 vFx;uniform float uT;
#ifdef EROE
uniform float uPosa;
#endif
vec3 rx(vec3 p,float y,float a){float c=cos(a),s=sin(a);p.y-=y;return vec3(p.x,c*p.y-s*p.z+y,s*p.y+c*p.z);}
void posa(inout vec3 p,inout vec3 n){float ph=iA.x,am=iA.y;
#if MODO==1
 float sd=p.x>0.?1.:-1.,f=ph+(sd>0.?0.:3.14159),L=sin(f),ra=iA.z;
 float a=(.08+max(0.,cos(f))*1.0)*am*aW.y;p=rx(p,.48,a);n=rx(n,0.,a);
 a=-L*.62*am*aW.x;p=rx(p,.92,a);n=rx(n,0.,a);
 a=mix(-.35-.45*am,-.3-.2*sin(ph+sd),ra);
#ifdef EROE
 a=mix(a,sd>0.?-1.62+.05*sin(ph*2.):-.42,uPosa);
#endif
 a*=aW.w;p=rx(p,1.14,a);n=rx(n,0.,a);
 a=mix(L*.55*am,-1.2+.16*sin(ph*.7+sd*1.4),ra)*aW.z;if(sd>0.)a-=iB.y*aW.z*2.;p=rx(p,1.42,a);n=rx(n,0.,a);
 a=(.10*sin(ph*.5+iB.w*6.)*ra+.05)*aH;p=rx(p,1.5,a);
#ifdef EROE
 {float g=uPosa*aH*(.16+.10*sin(ph*.8)),gc=cos(g),gs=sin(g);p=vec3(gc*p.x+gs*p.z,p.y,gc*p.z-gs*p.x);n=vec3(gc*n.x+gs*n.z,n.y,gc*n.z-gs*n.x);p.z+=uPosa*.006*sin(ph*2.)*smoothstep(1.,1.25,p.y)*(1.-aH);}
#endif
 p.x+=ra*.05*sin(ph*.5)*aH;
 p.y+=abs(cos(ph))*.045*am;p.x+=sin(ph)*.03*ra*p.y;
 a=iB.z*smoothstep(.0,1.,p.y);p=rx(p,.3,a);n=rx(n,0.,a);
#elif MODO==2
 float k=1.+.05*sin(ph*2.+p.y*5.);p*=k;
#elif MODO==3
 p.x+=sin(p.z*3.6-ph*1.3)*.13*(.4+abs(p.z));p.y*=1.+.08*sin(ph*2.);
#else
 float w=sin(ph*1.3+p.x*4.)*.06+cos(ph+p.z*4.)*.06;p*=vec3(1.+w,1.-w*1.6+.08*sin(ph*2.),1.+w);
#endif
}`;
const O_POSA={value:0};
const leggi=s=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),d=new DataView(b.buffer),n=d.getUint32(0,true),m=d.getUint32(4,true);
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),M=new Float32Array(n*3),Wt=new Float32Array(n*4),H=new Float32Array(n),L=v=>{v/=255;return v<.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
  for(let i=0,o=8;i<n;i++,o+=20){for(let k=0;k<3;k++){P[i*3+k]=d.getInt16(o+k*2,true)/8000;N[i*3+k]=d.getInt8(o+6+k)/127;C[i*3+k]=L(b[o+9+k])}
    M[i*3]=b[o+17]/255;M[i*3+1]=b[o+18]/255;M[i*3+2]=b[o+12]/255;for(let k=0;k<4;k++)Wt[i*4+k]=b[o+13+k]/255;H[i]=b[o+19]/255}
  const I=new Uint16Array(b.buffer.slice(8+n*20,8+n*20+m*2)),g=new T.BufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(a,s));
  A('position',P,3);A('normal',N,3);A('color',C,3);A('aM',M,3);A('aW',Wt,4);A('aH',H,1);g.setIndex(new T.BufferAttribute(I,1));return g};
class Folla{ // tante copie animate con una sola chiamata
  constructor(scena,nome,modo,cap,felpa){const g=leggi(MODELLI[nome]);this.cap=cap;this.n=0;
    this.a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);this.b=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);this.a.setUsage(35048);this.b.setUsage(35048);g.setAttribute('iA',this.a);g.setAttribute('iB',this.b);
    const mat=cucito(new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:.7,defines:{MODO:modo,...(felpa?{EROE:1}:{})}}),{id:'folla'+modo+(felpa?'f':''),vh:POSA+(felpa?'\nvarying vec3 vR,vRn;varying float vRa;':''),u:felpa?{tF:{value:felpa},uPosa:O_POSA}:null,posa:1,k:2.3,em:1.5,vm:'vFx=vec4(iB.x,iA.w,iB.w,0.);'+(felpa?'vR=position;vRn=normal;vRa=aW.z;':''),fh:'varying vec4 vFx;'+(felpa?'varying vec3 vR,vRn;varying float vRa;uniform sampler2D tF;':''),
      fc:(felpa?`if(vRa<.45&&vR.y>1.&&vR.y<1.42&&abs(vRn.z)>.25){float av=step(0.,vRn.z);vec2 fu=vec2(av>.5?(vR.x+.21)/.42*.5:.5+(.21-vR.x)/.42*.5,(vR.y-1.)/.84+.5);vec4 ft=texture2D(tF,fu);diffuseColor.rgb=mix(diffuseColor.rgb,ft.rgb,ft.a);}if(vRa<.45||vR.y>.95){float bl=diffuseColor.b-diffuseColor.r;diffuseColor.rgb*=1.-.10*step(.08,bl)*(.5+.5*sin(vR.x*900.))*(.5+.5*sin(vR.y*900.));}`:'')+`diffuseColor.rgb*=.86+.28*fract(vFx.z*7.3);float dn=texture2D(tR,vUW.xy*.9+vUW.z*.7).r;if(dn<vFx.x*1.15-.08)discard;`,
      fe:`float ri=pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),3.);totalEmissiveRadiance+=vec3(.35,.6,.7)*ri*.3+vec3(1.,.95,.85)*vFx.y*.6;if(vFx.x>0.)totalEmissiveRadiance+=vec3(.25,1.,.55)*3.*smoothstep(.16,0.,dn-vFx.x*1.15+.08);`});
    mat.defines.MODO=modo;this.m=new T.InstancedMesh(g,mat,cap);this.m.frustumCulled=false;this.m.receiveShadow=true;this.m.instanceMatrix.setUsage(35048);
    const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dm.defines={MODO:modo,...(felpa?{EROE:1}:{})};dm.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uPosa:O_POSA});s.vertexShader=POSA+'\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 uP=position,uN=vec3(0.,1.,0.);posa(uP,uN);vec3 transformed=uP;vFx=vec4(0.);')};dm.customProgramCacheKey=()=>'ombra'+modo+(felpa?'f':'');
    this.m.customDepthMaterial=dm;this.m.castShadow=true;scena.add(this.m)}
  via(){this.n=0}
  metti(x,y,z,rot,s,ph,amp,alza,lampo,diss,colpo,inclina,seme,rz=0){if(this.n>=this.cap)return;const i=this.n++,e=this.m.instanceMatrix.array,o=i*16,c=Math.cos(rot)*s,q=Math.sin(rot)*s;
    e[o]=c;e[o+1]=0;e[o+2]=-q;e[o+3]=0;e[o+4]=0;e[o+5]=s;e[o+6]=0;e[o+7]=0;e[o+8]=q;e[o+9]=0;e[o+10]=c;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1;
    this.a.array.set([ph,amp,alza,lampo],i*4);this.b.array.set([diss,colpo,inclina,seme],i*4)}
  fine(){this.m.count=this.n;this.m.visible=this.n>0;this.m.instanceMatrix.needsUpdate=true;this.a.needsUpdate=true;this.b.needsUpdate=true}
}

// ---------- oggetti: servono come proiettili, premi e icone ----------
const OG={
  cac(b){b.push(0,0,0);b.cyl(0,0,-.22,.055,.26,0xe02f24,{lie:1,r:.35,s:8});b.cyl(0,0,-.10,.06,.05,0x15181a,{lie:1,s:8});b.cyl(0,0,.12,.02,.42,0xd4dce0,{lie:1,m:1,r:.2,s:8});b.box(0,-.012,.34,.055,.024,.06,0xd4dce0,{m:1,r:.2});b.pop()},
  chi(b){b.box(0,-.03,0,.09,.06,.62,0xc3ccd1,{m:1,r:.25,b:.02});b.box(0,-.02,0,.045,.065,.4,0x8d989e,{m:1,r:.4});for(const s of[-1,1]){b.tor(0,0,s*.38,.095,.042,0xd5dde1,{m:1,r:.22,rx:PI/2,s:16,arc:s>0?4.6:6.3,rz:s>0?2.42:0})}},
  neb(b){b.cyl(0,-.3,0,.17,.42,0x27a9a0,{r:.25,s:18});b.cyl(0,.12,0,.17,.1,0x27a9a0,{r2:.07,r:.25,s:18});b.cyl(0,.2,0,.05,.08,0xf2f5f4);b.box(0,.27,.05,.1,.09,.24,0xf2f5f4,{r:.35});b.box(0,.16,.12,.03,.12,.03,0xe0463a);b.cyl(0,.29,.18,.02,.04,0x15181a,{lie:1});b.box(0,-.16,.165,.2,.2,.02,0xf6faf8);b.box(0,-.10,.18,.05,.13,.01,0x1f9f7a);b.box(0,-.06,.18,.13,.05,.01,0x1f9f7a);for(const[x,y]of[[-.07,.33],[.03,.38],[.1,.33]])b.sph(x,y,.36,.028,0x9ffff0,{e:.8})},
  tes(b){b.box(0,-.34,0,.38,.66,.13,0xf2b91a,{b:.05,r:.45});b.box(0,.06,.066,.28,.19,.02,0x0f2a20,{r:.1});b.box(-.05,.11,.08,.13,.09,.005,0x6bffb0,{e:.9,b:.001});b.cyl(0,-.1,.07,.085,.04,0x1c2226,{rx:PI/2,s:20});b.box(0,-.09,.10,.015,.08,.01,0xffffff);for(const[x,c]of[[-.09,0x15181a],[.09,0xd8322a]]){b.cyl(x,-.27,.07,.028,.03,c,{rx:PI/2});b.push(x*2.6,-.25,.12,0,0,x>0?-.3:.3);b.cyl(0,0,0,.02,.4,c);b.cyl(0,.4,0,.007,.12,0xdfe5e8,{m:1,r:.2});b.pop()}},
  def(b){b.box(0,-.26,0,.62,.5,.24,0xd23a2c,{b:.07,r:.4});b.box(0,.22,0,.3,.05,.06,0x23292d);b.box(-.13,.17,0,.04,.08,.06,0x23292d);b.box(.13,.17,0,.04,.08,.06,0x23292d);b.box(0,-.17,.12,.44,.3,.02,0xf4f6f4);b.push(0,-.02,.14);for(const[x,y,r]of[[-.03,.05,-.5],[.0,.0,.9],[.03,-.06,-.5]]){b.push(x,y,0,0,0,r);b.box(0,-.05,0,.05,.13,.02,0xffb300,{e:.35});b.pop()}b.pop()},
  pro(b){b.cyl(0,-.26,0,.085,.46,0x39ff7a,{r:.08,e:.55,s:14});b.sph(0,-.26,0,.085,0x39ff7a,{r:.08,e:.55});b.cyl(0,.12,0,.092,.09,0xdff4ee,{r:.08});b.cyl(0,.2,0,.105,.12,0x7a3fd0,{r:.4})},
  dro(b){b.sph(0,0,0,.2,0xeef2f3,{r:.25});b.box(0,-.05,0,.5,.06,.12,0x2b3238);b.box(0,-.05,0,.12,.06,.5,0x2b3238);b.sph(0,-.02,.15,.09,0x35f0ff,{e:1});for(const[x,z]of[[-.3,0],[.3,0],[0,-.3]]){b.cyl(x,-.02,z,.03,.1,0x2b3238);b.cyl(x,.08,z,.17,.012,0x9fb4bd,{r:.2,m:.4,s:18})}b.box(0,-.2,0,.06,.1,.06,0xff8a1f)},
  tar(b){b.cyl(0,0,-.04,.32,.1,0xc7d0d4,{rx:PI/2,m:1,r:.25,s:28});b.cyl(0,-.0,.04,.27,.02,0xfafaf2,{rx:PI/2,s:28});for(let i=0;i<9;i++){const a=-.6+i*.545;b.push(0,.0,.055,0,0,a-1.6);b.box(0,.2,0,.018,.045,.006,i>6?0xe02f24:0x1b2226);b.pop()}b.push(0,0,.066,0,0,-.8);b.box(0,-.03,0,.03,.22,.012,0xe02f24);b.pop();b.cyl(0,0,.07,.035,.03,0x1b2226,{rx:PI/2})},
  caf(b){b.cyl(0,-.28,0,.15,.42,0xf4efe2,{r2:.21,r:.5,s:22});b.cyl(0,-.16,0,.185,.16,0x9b5a2a,{r2:.2,r:.7,s:22});b.cyl(0,.125,0,.19,.02,0x3a1d0c,{r:.15,s:22});b.tor(0,.14,0,.205,.014,0xf4efe2,{rx:PI/2,s:24});for(const x of[-.06,.06])for(let i=0;i<4;i++)b.sph(x+Math.sin(i*1.4)*.03,.2+i*.06,0,.02,0xffffff,{e:.3,s:8,t:6})},
  amp(b){b.cyl(0,-.32,0,.16,.06,0x2b3238);b.cyl(0,-.28,0,.03,.36,0xc3ccd1,{m:1,r:.25});b.sph(0,.12,0,.07,0x35f0d0,{e:1});for(let i=1;i<4;i++)b.tor(0,.12,0,.07+i*.085,.018,0x35f0d0,{e:.8-i*.15,s:26})},
  sca(b){b.box(0,-.26,.03,.24,.06,.62,0x1a1d1f,{b:.03});b.box(0,-.2,.05,.22,.16,.54,0x7a4a24,{b:.07,r:.5});b.box(0,-.2,-.12,.21,.42,.24,0x7a4a24,{b:.07,r:.5});b.box(0,.18,-.12,.2,.06,.22,0xffa62b,{b:.025});b.box(0,-.19,.26,.225,.12,.14,0x2b3238,{b:.05});for(let i=0;i<4;i++)b.box(0,-.05+i*.055,.02+(3-i)*.03,.16,.015,.02,0xf0e6c8)},
  cal(b){b.tor(0,.02,0,.2,.075,0xd8261e,{arc:PI,r:.35,s:22});for(const s of[-1,1]){b.cyl(s*.2,-.14,0,.075,.16,0xd8261e,{r:.35});b.cyl(s*.2,-.27,0,.076,.13,0xe3e9ec,{m:1,r:.2});b.sph(s*.2,-.36,0,.03,0x7fe8ff,{e:1})}},
  cam(b){b.box(0,-.26,0,.52,.42,.2,0xf3f6f5,{b:.05,r:.4});b.box(0,.16,0,.2,.05,.06,0x2b3238);b.box(0,-.14,.10,.08,.24,.015,0x1fa36f);b.box(0,-.06,.10,.24,.08,.015,0x1fa36f);b.box(0,-.27,0,.53,.05,.21,0x1fa36f)},
  cin(b){b.box(0,-.26,0,.62,.28,.3,0xd8322a,{b:.035,r:.4});b.box(0,.02,0,.64,.06,.32,0x2b3238);b.box(0,.08,0,.34,.05,.05,0x9aa4a9,{m:1,r:.3});for(const x of[-.2,0,.2])b.box(x,.05,.15,.06,.09,.03,0xd4dce0,{m:1,r:.25});b.push(-.1,.14,0,0,0,1.2);b.box(0,-.2,0,.05,.4,.03,0xc3ccd1,{m:1,r:.25});b.pop();b.push(.12,.1,0,0,0,-.5);b.cyl(0,0,0,.035,.18,0xf2c21a);b.pop()},
  bat(b){b.cyl(0,-.28,0,.17,.5,0x23292d,{r:.35,s:20});b.cyl(0,-.1,0,.175,.24,0x2fd07a,{r:.3,s:20,e:.25});b.cyl(0,.22,0,.07,.07,0xd4dce0,{m:1,r:.2});b.box(0,.0,.175,.12,.035,.02,0xffffff,{e:.5});b.box(0,-.04,.175,.035,.12,.02,0xffffff,{e:.5})},
  ing(b){b.tor(0,0,0,.17,.075,0xe6b13a,{m:1,r:.25,s:24});for(let i=0;i<8;i++){b.push(0,0,0,0,0,i*PI/4);b.box(0,.2,0,.09,.11,.13,0xe6b13a,{m:1,r:.25});b.pop()}},
  cav(b){for(let i=0;i<3;i++)b.tor(0,.05-i*.012,-.06+i*.06,.2-i*.012,.032,0x23282b,{r:.45,s:26});b.cyl(.2,-.3,.06,.03,.26,0x23282b,{rz:.3});b.box(.24,-.4,.06,.13,.13,.09,0xff8a1f,{r:.4,b:.02});for(const x of[-.03,.03])b.cyl(.24+x,-.47,.06,.012,.08,0xdfe6ea,{m:1,r:.2,s:8})},
  est(b){b.cyl(0,-.36,0,.15,.5,0xd8261e,{r:.28,s:22});b.sph(0,.14,0,.15,0xd8261e,{r:.28,th:PI/2,s:22});b.cyl(0,.27,0,.05,.08,0x23282b);b.box(.03,.34,0,.2,.035,.06,0x23282b);b.box(.05,.40,0,.18,.03,.05,0x23282b);b.tor(-.12,.2,0,.12,.02,0x23282b,{arc:2.6,rz:1.2});b.cyl(-.25,-.1,.02,.02,.3,0x23282b,{r2:.02});b.cyl(-.25,-.24,.02,.06,.15,0x23282b,{r2:.025});b.box(0,-.15,.147,.17,.16,.01,0xf4f6f4)},
  mag(b){b.tor(0,0,0,.29,.135,0xeef3f5,{r:.25,s:36});b.tor(0,0,.10,.2,.02,0x39b6ff,{e:1,s:36});b.tor(0,0,.02,.42,.014,0x2a6f86,{s:36});b.box(0,-.47,0,.5,.12,.26,0xd3dce0,{b:.03});b.box(0,-.17,.12,.2,.035,.5,0x2f7fa3,{b:.015})},
  gua(b){for(const q of[-1,1]){b.push(q*.15,-.05,q*.05,0,0,q*-.12);b.box(0,-.3,0,.2,.2,.1,0xf2b91a,{b:.04});b.box(0,-.12,0,.22,.24,.1,0xff7a1a,{b:.045});for(let i=0;i<4;i++)b.box(-.078+i*.052,.08,0,.045,.2-Math.abs(i-1.5)*.03,.075,0xff7a1a,{b:.018});b.push(q*-.12,-.02,.01,0,0,q*.7);b.box(0,0,0,.055,.16,.075,0xff7a1a,{b:.02});b.pop();b.pop()}},
  sco(b){for(const[x,c]of[[-.13,0x2c6fb5],[.13,0xeef2f3]]){b.cyl(x,-.38,0,.115,.55,c,{r:.3,s:20});b.sph(x,.17,0,.115,c,{r:.3,th:PI/2,s:20});b.cyl(x,.27,0,.035,.09,0xc9a24a,{m:1,r:.25});b.tor(x,.38,0,.05,.014,0xd8261e,{rx:PI/2})}b.box(0,-.2,.0,.5,.05,.25,0x23282b)},
  len(b){b.push(0,0,0,0,0,-.75);b.tor(0,.12,0,.21,.035,0xd4dce0,{m:1,r:.2,s:30});b.cyl(0,.105,0,.2,.03,0x9fe4ff,{r:.03,e:.18,s:30});b.pop();b.push(.0,0,0,0,0,.78);b.cyl(0,-.5,0,.038,.38,0x2b3238,{r:.4});b.pop()},
  bom(b){b.cyl(0,-.28,0,.15,.42,0xe8f6f4,{r:.3,s:18});b.sph(0,.14,0,.15,0xe8f6f4,{r:.3,th:PI/2});b.cyl(0,-.16,0,.155,.14,0x35c8ff,{e:.7,s:18});b.cyl(0,.26,0,.04,.09,0x23292d);b.tor(.09,.3,0,.05,.012,0xd4dce0,{m:1})}
};
const forma=k=>{const b=new B();OG[k](b);return b.fine()};
const MAC={
  centri(b){b.box(0,0,0,1.8,.95,1.35,0xe9eeef,{b:.09,r:.35});b.cyl(0,.93,-.05,.62,.12,0xc3ccd1,{m:.9,r:.25,s:30});b.cyl(0,1.02,-.05,.55,.05,0x2f4b59,{r:.1,s:30});b.push(0,1.45,-.72,0,-.2);b.cyl(0,-.03,0,.6,.08,0xe9eeef,{rx:PI/2,s:30});b.cyl(0,-.03,.05,.48,.03,0x5fb0c0,{rx:PI/2,r:.08,s:30});b.pop();b.box(0,.3,.68,1.1,.4,.03,0x15191c,{r:.2});for(let i=0;i<8;i++){const a=i*PI/4;b.cyl(Math.cos(a)*.34,1.06,-.05+Math.sin(a)*.34,.05,.1,0xb3222a,{e:.3,s:8})}},
  vapore(b){b.cyl(0,1.0,0,.72,1.5,0xc6d0d5,{lie:1,m:.95,r:.25,s:30});b.box(0,0,0,1.7,.55,1.4,0x8f9ba1,{m:.7,r:.4});b.cyl(0,1.0,.78,.66,.12,0xdfe6e9,{lie:1,m:.9,r:.22,s:30});b.tor(0,1.0,.9,.34,.04,0xd8322a,{r:.35});for(let i=0;i<3;i++){b.push(0,1,.9,0,0,i*PI/3);b.box(0,-.34,0,.05,.68,.04,0xd8322a);b.pop()}b.cyl(.45,1.72,-.2,.12,.05,0xfafaf2,{rx:PI/2});b.cyl(-.4,1.6,-.3,.07,.7,0xb87333,{m:1,r:.3});b.cyl(-.6,1.5,-.3,.05,.6,0xb87333,{m:1,r:.3})},
  uv(b){b.cyl(0,0,0,.72,.22,0x2b3238,{s:26});b.cyl(0,.2,0,.5,.12,0xe9eeef,{s:26});b.cyl(0,.3,0,.09,1.7,0xc3ccd1,{m:1,r:.2});for(let i=0;i<6;i++){const a=i*PI/3;b.cyl(Math.cos(a)*.27,.38,Math.sin(a)*.27,.045,1.45,0xb79bff,{e:.75,s:10})}b.cyl(0,1.9,0,.42,.12,0xe9eeef,{s:26});b.cyl(0,2.02,0,.15,.1,0x2b3238)},
  gelo(b){b.box(0,.05,0,1.7,1.95,1.25,0xdfe9ee,{b:.07,r:.35});b.box(0,.15,.64,1.5,1.4,.05,0xf2f7f9,{b:.03,r:.3});b.box(.62,.6,.7,.06,.6,.06,0x9aa4a9,{m:1,r:.25});b.box(0,1.62,.65,1.2,.26,.03,0x0d2b33);for(let i=0;i<9;i++)b.box(-.6+i*.15,.05,.66,.1,.1,.03,0x7fd8ff,{e:.6});for(let i=0;i<14;i++){const x=-.8+i*.123;b.push(x,1.98,.5,0,PI);b.cyl(0,0,0,.035,.12+((i*7)%5)*.05,0xd8f6ff,{r2:.004,r:.08,s:6,e:.15});b.pop()}}
};
const formaMac=k=>{const b=new B();MAC[k](b);return b.fine()};

// ---------- effetti ----------
const VS='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fx=(f,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 vU;uniform float uT;uniform sampler2D tR;'+f,uniforms:{uT:U.uT,tR:U.tR,...u},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
const piano=(m,o=5)=>{const p=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),m);p.frustumCulled=false;p.renderOrder=o;return p};
const matAura=()=>fx(`uniform vec3 c;uniform float f;void main(){vec2 p=vU*2.-1.;float r=length(p),a=atan(p.y,p.x);float n=texture2D(tR,p*.45+vec2(uT*.05,-uT*.07)).r*texture2D(tR,p*.8-vec2(uT*.09,uT*.03)).r;
 float d=smoothstep(1.,.93,r)*(smoothstep(.72,.98,r)*.75+n*.55+.03);d*=.55+.12*sin(uT*5.);gl_FragColor=vec4(c*d*f,1.);}`,{c:{value:new T.Color(.15,.9,.75)},f:{value:1}});
const matAnello=()=>fx(`uniform vec3 c;uniform float p,a,pieno;void main(){float r=length(vU*2.-1.);float b=smoothstep(p-.22,p-.02,r)*smoothstep(p+.015,p-.015,r);b+=pieno*step(r,p)*.22;gl_FragColor=vec4(c*b*a*.5,1.);}`,{c:{value:new T.Color(1,1,1)},p:{value:0},a:{value:1},pieno:{value:0}});
const matGiro=()=>fx(`uniform vec3 c;uniform float p;void main(){vec2 q=vU*2.-1.;float r=length(q),a=atan(q.x,-q.y)/6.28318+.5;float an=smoothstep(.80,.84,r)*smoothstep(.96,.92,r);float tac=smoothstep(.98,.985,r)*step(r,1.)*step(.5,fract(a*36.+uT*.6));float d=an*(a<p?1.6:.22)+tac*.6+step(r,.8)*.05;gl_FragColor=vec4(c*d,1.);}`,{c:{value:new T.Color(1,.6,.15)},p:{value:0}});
const matRaggio=()=>fx(`uniform vec3 c;void main(){float x=abs(vU.x*2.-1.),n=texture2D(tR,vec2(vU.x*.3,vU.y*.6-uT*.4)).r;float d=pow(1.-x,2.5)*(.6+n)*smoothstep(1.,.75,vU.y);gl_FragColor=vec4(c*d,1.);}`,{c:{value:new T.Color(.75,.4,2.2)}});

const matVortice=()=>fx(`uniform vec3 c;uniform float f;void main(){vec2 p=vU*2.-1.;float r=length(p),a=atan(p.y,p.x);float s=sin(a*3.+r*13.+uT*11.)*.5+.5;float n=texture2D(tR,vec2(a*.16+uT*.3,r*.5+uT*.6)).r;float d=smoothstep(1.,.75,r)*(pow(s,3.)*.7*n+.10)+smoothstep(.2,.0,r)*.8+smoothstep(.93,.97,r)*smoothstep(1.,.97,r)*.8;gl_FragColor=vec4(c*d*f,1.);}`,{c:{value:new T.Color(.3,.75,1.7)},f:{value:1}});
const matNebbia=()=>new T.ShaderMaterial({uniforms:{uT:U.uT,tR:U.tR,tL:U.tL},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 w;uniform float uT;uniform sampler2D tR,tL;void main(){float a=texture2D(tR,w.xz*.035+vec2(uT*.006,uT*.004)).r,b=texture2D(tR,w.xz*.09-vec2(uT*.010,-uT*.007)).r;float d=smoothstep(.42,.95,a*.65+b*.5);vec3 l=texture2D(tL,vec2(w.x/120.+.5,.5-w.z/84.)).rgb;gl_FragColor=vec4(l*l*.9+.012,d*.34);}',transparent:true,depthWrite:false});
class Particelle{constructor(scena,cap){this.cap=cap;this.k=0;const g=new T.BufferGeometry();this.P=new Float32Array(cap*3);this.C=new Float32Array(cap*4);this.S=new Float32Array(cap);this.d=Array.from({length:cap},()=>({v:0,t:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:0,g:0,r:0,cr:1,cg:1,cb:1,f:0}));
    g.setAttribute('position',new T.BufferAttribute(this.P,3).setUsage(35048));g.setAttribute('aC',new T.BufferAttribute(this.C,4).setUsage(35048));g.setAttribute('aS',new T.BufferAttribute(this.S,1).setUsage(35048));this.u={h:{value:800}};
    // colore premoltiplicato: alfa 0 = luce, alfa 1 = fumo che copre
    this.m=new T.Points(g,new T.ShaderMaterial({uniforms:this.u,vertexShader:'attribute vec4 aC;attribute float aS;varying vec4 vC;uniform float h;void main(){vC=aC;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=aS*h/-m.z;}',fragmentShader:'varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),1.6);gl_FragColor=vec4(vC.rgb*a,vC.a*a);}',transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));this.m.frustumCulled=false;this.m.renderOrder=8;scena.add(this.m)}
  una(x,y,z,vx,vy,vz,v,s,c,o={}){const p=this.d[this.k];this.k=(this.k+1)%this.cap;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.v=p.t=v;p.s=s;p.g=o.g??0;p.r=o.r??1.5;p.cr=c[0];p.cg=c[1];p.cb=c[2];p.f=o.f||0;p.cresce=o.cresce||0}
  scoppio(x,y,z,n,vel,c,o={}){for(let i=0;i<n;i++){const a=Math.random()*6.283,u=Math.random(),q=vel*(.35+Math.random()*.8);this.una(x,y,z,Math.cos(a)*q*(1-u*.4),(o.su??1)*u*vel*.9,Math.sin(a)*q*(1-u*.4),(o.v||.5)*(.6+Math.random()*.7),(o.s||.12)*(.6+Math.random()*.8),c,o)}}
  passo(dt){for(let i=0;i<this.cap;i++){const p=this.d[i];if(p.v<=0){this.S[i]=0;continue}p.v-=dt;const k=Math.exp(-p.r*dt);p.vx*=k;p.vz*=k;p.vy=p.vy*k-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.03){p.y=.03;p.vy*=-.35}
      const a=Math.max(0,p.v/p.t),q=p.f?Math.min(1,a*1.4)*p.f:a;this.P[i*3]=p.x;this.P[i*3+1]=p.y;this.P[i*3+2]=p.z;this.C[i*4]=p.cr*q;this.C[i*4+1]=p.cg*q;this.C[i*4+2]=p.cb*q;this.C[i*4+3]=p.f?q:0;this.S[i]=p.s*(p.f||p.cresce?1+(1-a)*(p.cresce||1.6):.4+.6*a)}
    for(const k in this.m.geometry.attributes)this.m.geometry.attributes[k].needsUpdate=true}}

class Copie{ // copie semplici di un oggetto
  constructor(scena,geo,mat,cap,om){this.m=new T.InstancedMesh(geo,mat,cap);this.m.frustumCulled=false;this.m.castShadow=!!om;this.m.instanceMatrix.setUsage(35048);this.n=0;this.cap=cap;this.o=new T.Object3D();scena.add(this.m)}
  via(){this.n=0}
  metti(x,y,z,rx,ry,rz,s,c){if(this.n>=this.cap)return;const o=this.o;o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');typeof s==='number'?o.scale.setScalar(s):o.scale.set(...s);o.updateMatrix();this.m.setMatrixAt(this.n,o.matrix);if(c)this.m.setColorAt(this.n,c);this.n++}
  fine(){this.m.count=this.n;this.m.visible=this.n>0;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}

class Fulmini{constructor(scena,cap=160){this.cap=cap;this.l=[];this.P=new Float32Array(cap*12);this.K=new Float32Array(cap*12);const g=new T.BufferGeometry(),I=[],Uv=[];for(let i=0;i<cap;i++){I.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3);Uv.push(0,0,1,0,0,1,1,1)}
    g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('color',new T.BufferAttribute(this.K,3));g.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));g.setIndex(I);
    this.m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:'attribute vec3 color;varying vec2 vU;varying vec3 vC;void main(){vU=uv;vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vU;varying vec3 vC;void main(){float x=1.-abs(vU.x*2.-1.);gl_FragColor=vec4(vC*(pow(x,2.)*.8+pow(x,9.)*3.),1.);}',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));this.m.frustumCulled=false;this.m.renderOrder=9;scena.add(this.m)}
  arco(a,b,c,v=.18,w=.16,dr=0){const n=dr?1:Math.max(3,Math.min(9,Math.hypot(b[0]-a[0],b[2]-a[2])*1.6|0)),p=[];for(let i=0;i<=n;i++){const t=i/n,j=(i&&i<n)?.55:0;p.push([a[0]+(b[0]-a[0])*t+(Math.random()-.5)*j,a[1]+(b[1]-a[1])*t+(Math.random()-.5)*j,a[2]+(b[2]-a[2])*t+(Math.random()-.5)*j])}this.l.push({p,c,v,t:v,w})}
  passo(dt){let k=0;this.l=this.l.filter(l=>(l.v-=dt)>0);for(const l of this.l){const f=l.v/l.t;for(let i=0;i<l.p.length-1&&k<this.cap;i++,k++){const a=l.p[i],b=l.p[i+1],dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz)||1,x=-dz/L*l.w,z=dx/L*l.w;
        this.P.set([a[0]+x,a[1],a[2]+z,a[0]-x,a[1],a[2]-z,b[0]+x,b[1],b[2]+z,b[0]-x,b[1],b[2]-z],k*12);for(let q=0;q<4;q++)this.K.set([l.c[0]*f,l.c[1]*f,l.c[2]*f],k*12+q*3)}}
    this.m.geometry.setDrawRange(0,k*6);this.m.geometry.attributes.position.needsUpdate=true;this.m.geometry.attributes.color.needsUpdate=true}}

class Numeri{constructor(scena,cap=260){this.cap=cap;this.l=[];const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);this.A=new Float32Array(cap*4);this.Q=new Float32Array(cap*4);g.setAttribute('iP',new T.InstancedBufferAttribute(this.A,4));g.setAttribute('iQ',new T.InstancedBufferAttribute(this.Q,4));
    const t=tex(tela(640,96,x=>{x.font='800 88px "Barlow Condensed",sans-serif';x.textAlign='center';x.lineJoin='round';x.lineWidth=14;for(let i=0;i<10;i++){x.strokeStyle='#000';x.strokeText(i,32+i*64,78);x.fillStyle='#fff';x.fillText(i,32+i*64,78)}}));
    this.g=g;this.m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:{value:t}},vertexShader:'attribute vec4 iP,iQ;varying vec2 vU;varying vec2 vQ;void main(){vU=vec2((iQ.x+position.x+.5)*.1,position.y+.5);vQ=iQ.zw;vec4 m=modelViewMatrix*vec4(iP.xyz,1.);m.xy+=(position.xy*vec2(.66,1.)+vec2(iQ.y*.46,0.))*iP.w;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform sampler2D t;varying vec2 vU;varying vec2 vQ;void main(){vec4 c=texture2D(t,vU);vec3 k=vQ.y>1.5?vec3(1.,.25,.2):vQ.y>.5?vec3(1.6,1.1,.25):vec3(1.);gl_FragColor=vec4(c.r*k,c.a*vQ.x);}',transparent:true,depthTest:false,depthWrite:false}));this.m.frustumCulled=false;this.m.renderOrder=12;scena.add(this.m)}
  metti(x,y,z,v,tipo=0){if(this.l.length<46)this.l.push({x:x+(Math.random()-.5)*.4,y,z,s:String(Math.max(1,Math.round(v))),t:.65,tipo})}
  passo(dt){let k=0;this.l=this.l.filter(l=>(l.t-=dt)>0);for(const l of this.l){l.y+=dt*1.6;const p=1-l.t/.65,s=(l.tipo?.68:.42)*(p<.15?.6+p*3.4:1.1-p*.2);for(let i=0;i<l.s.length&&k<this.cap;i++,k++){this.A.set([l.x,l.y,l.z,s],k*4);this.Q.set([+l.s[i],i-(l.s.length-1)/2,Math.min(1,l.t*4),l.tipo],k*4)}}this.g.instanceCount=k;this.g.attributes.iP.needsUpdate=this.g.attributes.iQ.needsUpdate=true}}

// ---------- resa finale: alone di luce, contrasto da cinema ----------
class Resa{constructor(r){this.r=r;this.s=new T.Scene();this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.s.add(this.q);this.rt=null;
    const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,u)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 v;'+f,uniforms:u,depthTest:false,depthWrite:false});
    this.mE=M('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=(min(texture2D(t,v+d*vec2(-1.,-1.)).rgb,8.)+min(texture2D(t,v+d*vec2(1.,-1.)).rgb,8.)+min(texture2D(t,v+d*vec2(-1.,1.)).rgb,8.)+min(texture2D(t,v+d).rgb,8.))*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.4,l),1.);}',{t:{value:null},d:{value:new T.Vector2()}});
    this.mB=M('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T.Vector2()}});
    this.mF=M(`uniform sampler2D t,b1,b2,b3,o;uniform vec2 od;uniform float k,male,uT,asp;void main(){vec3 c=texture2D(t,v).rgb;float oc=(texture2D(o,v+od*vec2(-1.,-3.)).r+texture2D(o,v+od*vec2(3.,-1.)).r+texture2D(o,v+od*vec2(1.,3.)).r+texture2D(o,v+od*vec2(-3.,1.)).r)*.25;c*=mix(oc,1.,smoothstep(1.1,2.2,max(c.r,max(c.g,c.b))));c+=(texture2D(b1,v).rgb*.38+texture2D(b2,v).rgb*.3+texture2D(b3,v).rgb*.3)*k;
      vec2 q=v-.5;float vg=dot(q,q);c*=1.-vg*.85;c*=1.12;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);
      float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);c=mix(c*vec3(.95,1.01,1.05),c*vec3(1.05,1.,.95),smoothstep(.1,.8,l));c+=vec3(.75,.05,.03)*male*smoothstep(.08,.5,vg);
      c=mix(c*12.92,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uT)*43758.5453)-.5)*.018;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},k:{value:1},male:{value:0},uT:U.uT,asp:{value:1},o:{value:null},od:{value:new T.Vector2()}});
    this.mO=M(`uniform sampler2D t;uniform vec2 d,k;uniform float n,f;
      vec3 P(vec2 u){float z=texture2D(t,u).x;float e=n*f/(f-z*(f-n));return vec3((u*2.-1.)*k*e,-e);}
      void main(){float z0=texture2D(t,v).x;if(z0<=0.||z0>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=P(v);vec3 a=P(v+vec2(d.x,0.))-p,a2=p-P(v-vec2(d.x,0.)),b=P(v+vec2(0.,d.y))-p,b2=p-P(v-vec2(0.,d.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 N=normalize(cross(a,b));
      vec2 px=floor(gl_FragCoord.xy);float g=mod(px.x+px.y*2.,4.)*1.5708/4.+mod(px.x*3.+px.y,4.)*.39;float o=0.;
      for(int i=0;i<12;i++){float fi=float(i)+.5,r=sqrt(fi/12.),q=fi*2.39996+g*4.;vec2 u=v+vec2(cos(q),sin(q))*r*.85/(k*-p.z)*.5;vec3 w=P(u)-p;float l=dot(w,w);o+=max(0.,dot(w,N)-.03)/(l+.06)*smoothstep(1.7,.2,l);}
      gl_FragColor=vec4(vec3(clamp(1.-o*.135,0.,1.)),1.);}`,{t:{value:null},d:{value:new T.Vector2()},k:{value:new T.Vector2()},n:{value:1},f:{value:90}});
    this.bianco=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);this.bianco.needsUpdate=true;
    this.nero=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);this.nero.needsUpdate=true}
  misura(w,h,msaa,bloom){this.rt?.depthTexture?.dispose();this.rt?.dispose();this.ao?.dispose();this.ao=null;this.b?.forEach(x=>x.forEach(y=>y.dispose()));this.bloom=bloom;this.w=w;this.h=h;this.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:msaa});if(msaa>2){this.rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);this.ao=new T.WebGLRenderTarget(w>>1,h>>1,{depthBuffer:false})}this.b=bloom?[4,8,16].map(k=>[0,1].map(()=>new T.WebGLRenderTarget(Math.max(2,w/k|0),Math.max(2,h/k|0),{type:T.HalfFloatType,depthBuffer:false}))):null}
  p(m,t){this.q.material=m;this.r.setRenderTarget(t);this.r.render(this.s,this.cam)}
  disegna(scena,cam,male){const r=this.r;r.setRenderTarget(this.rt);r.clear();r.render(scena,cam);const f=this.mF.uniforms;if(this.ao){const o=this.mO.uniforms;o.t.value=this.rt.depthTexture;o.d.value.set(1/this.w,1/this.h);const t=Math.tan(cam.fov*PI/360);o.k.value.set(t*cam.aspect,t);this.p(this.mO,this.ao);f.o.value=this.ao.texture;f.od.value.set(1/this.w,1/this.h)}else f.o.value=this.bianco;
    if(this.b){let src=this.rt.texture,E=this.mE.uniforms,u=this.mB.uniforms;E.t.value=src;E.d.value.set(1/this.w,1/this.h);this.p(this.mE,this.b[0][0]);
      this.b.forEach((b,i)=>{if(i){u.t.value=this.b[i-1][0].texture;u.d.value.set(1/b[0].width,0)}else{u.t.value=b[0].texture;u.d.value.set(1/b[0].width,0)}this.p(this.mB,b[1]);u.t.value=b[1].texture;u.d.value.set(0,1/b[0].height);this.p(this.mB,b[0])});f.b1.value=this.b[0][0].texture;f.b2.value=this.b[1][0].texture;f.b3.value=this.b[2][0].texture;f.k.value=1}
    else{f.b1.value=f.b2.value=f.b3.value=this.nero;f.k.value=0}
    f.t.value=this.rt.texture;f.male.value=male;this.p(this.mF,null)}}

function icone(r,env){const s=new T.Scene();s.environment=env;s.background=null;const l=new T.DirectionalLight(0xffffff,3.2);l.position.set(2,3,4);s.add(l,new T.AmbientLight(0xbfe8ff,.9));const l2=new T.DirectionalLight(0x35f0d0,1.6);l2.position.set(-3,1,-2);s.add(l2);
  const cam=new T.PerspectiveCamera(26,1,.1,10);cam.position.set(.55,.5,2.1);cam.lookAt(0,-.02,0);const mat=new T.MeshStandardMaterial({vertexColors:true});mat.onBeforeCompile=q=>{q.vertexShader='attribute vec3 aM;varying vec3 vM;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;');q.fragmentShader='varying vec3 vM;\n'+q.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vM.z*1.3;')};
  const N=176,rt=new T.WebGLRenderTarget(N,N,{samples:4});rt.texture.colorSpace=T.SRGBColorSpace;const out={},px=new Uint8Array(N*N*4);r.setClearColor(0,0);
  for(const k in OG){const m=new T.Mesh(forma(k),mat);if(k==='cac'||k==='chi'){m.rotation.set(-1.1,.0,.75,'ZXY')}else m.rotation.y=-.25;s.add(m);r.setRenderTarget(rt);r.clear();r.render(s,cam);r.readRenderTargetPixels(rt,0,0,N,N,px);const c=tela(N,N,g=>{const d=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=((N-1-y)*N+x)*4,b=(y*N+x)*4,al=px[a+3]/255||1;for(let q=0;q<3;q++){const v=Math.min(1,px[a+q]/255/al);d.data[b+q]=(v<.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)*255}d.data[b+3]=px[a+3]}g.putImageData(d,0,0)});out[k]=c.toDataURL();s.remove(m);m.geometry.dispose()}
  r.setRenderTarget(null);rt.dispose();r.setClearColor(0x05080a,1);return out}
return{uPosa:O_POSA,Folla,Particelle,Copie,Fulmini,Numeri,Resa,forma,formaMac,OG,MAC,matAura,matVortice,matNebbia,matAnello,matGiro,matRaggio,piano,icone}
})();
