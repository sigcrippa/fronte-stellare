import * as T from 'three';
export const U={t:{value:0},fine:{value:1},caus:{value:0},causC:{value:new T.Color('#9ff5ff')}};
const NOISE=`
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n31(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float caust(vec2 p,float t){float c=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<3;i++){p=m*p*1.25+vec2(t*.12,-t*.09);vec2 q=p+.55*vec2(sin(p.y*1.7+t*.7),cos(p.x*1.6-t*.6));c+=pow(1.-abs(sin(q.x)*cos(q.y)),7.);}return c*.34;}
`;
// Un solo materiale per tutto: colore, metallo, ruvidità, luce e movimento stanno nei vertici.
export function materiale({ns=6,vena=0,rim='#000000',rimF=0,ao=0,sq=0,bump=1,glo=1,tipo=0,stile=0,side=T.FrontSide}={}){
  const m=new T.MeshStandardMaterial({vertexColors:true,side});
  m.u={uPasso:{value:0},uAmp:{value:0},uPh:{value:Math.random()*20},uDis:{value:0},uDisY:{value:0},uDisC:{value:new T.Color('#ffb060')},uFlash:{value:0},uFlashC:{value:new T.Color('#ffffff')},uCut:{value:new T.Vector4(0,0,0,0)},uNs:{value:ns},uVena:{value:vena},uRim:{value:new T.Color(rim).multiplyScalar(rimF)},uAo:{value:ao},uSq:{value:sq},uBump:{value:bump},uGlo:{value:glo},uTipo:{value:tipo},uStile:{value:stile}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.u,{uT:U.t,uFine:U.fine,uCaus:U.caus,uCausC:U.causC});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aMat;varying vec4 vM;varying vec3 vO;varying vec3 vWp;uniform float uT,uPh,uPasso,uAmp;`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
vM=aMat;vO=position;
if(aMat.w<0.&&uAmp>0.){float q=-aMat.w,f=uPasso+(position.z>0.02?0.:2.5)+(position.x>0.?0.:2.2);transformed.z+=sin(f)*q*.2*uAmp;transformed.y+=max(0.,cos(f))*q*.11*uAmp;}
if(aMat.w>0.){float ph=uPh+position.y*4.5;transformed.x+=sin(uT*2.1+ph+position.z*3.)*aMat.w*.075;transformed.z+=cos(uT*1.7+ph+position.x*3.)*aMat.w*.075;}
vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWp=(modelMatrix*wq).xyz;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vM;varying vec3 vO;varying vec3 vWp;uniform float uT,uDis,uDisY,uFlash,uNs,uVena,uCaus,uAo,uSq,uBump,uGlo,uTipo,uStile,uFine;uniform vec3 uDisC,uFlashC,uRim,uCausC;uniform vec4 uCut;${NOISE}
float fb3(vec3 p){return n31(p)*.55+n31(p*2.3+4.)*.29+n31(p*5.1+9.)*.16;}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
float bordo=0.;
if(dot(uCut.xyz,uCut.xyz)>.01){float d=dot(vO,uCut.xyz)-uCut.w;if(d<0.)discard;bordo=smoothstep(.05,0.,d);}
if(uDis>0.){float d=mix(n31(vO*9.)*.7+n31(vO*23.)*.3,clamp(1.-vO.y/1.9+.18*n31(vO*14.),0.,1.),uDisY)-uDis*1.12;if(d<0.)discard;bordo=max(bordo,smoothstep(.11,0.,d));}
float alt=0.,ruv=0.,pxl=length(fwidth(vO));float nA=n31(vO*uNs),nB=n31(vO*uNs*4.3);float gr=nA*.65+nB*.35;
diffuseColor.rgb*=.8+.4*gr;
if(uSq>0.){vec3 an=abs(normalize(cross(dFdx(vO),dFdy(vO))));vec2 sp=(an.y>an.x?vO.xz:vO.zy)*uSq;sp.y*=.75;float rg=floor(sp.y);sp.x+=mod(rg,2.)*.5;vec2 sf=vec2(fract(sp.x)-.5,fract(sp.y));float sl=length(sf*vec2(1.7,1.))-.05;float od=h31(vec3(floor(sp),3.));float sk=smoothstep(1.0,.35,sl);diffuseColor.rgb*=.42+.72*sk*(.8+.4*od);gr+=(.5-sk)*.7;}
if(uVena>0.){float v=abs(n31(vO*1.7+n31(vO*3.1)*2.2)-.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(vM.y>.5?.7:1.5)+.02,uVena*smoothstep(.055,0.,v));}
if(uFine<.5){}else if(uTipo<.5){ // pezzi: metallo graffiato, stoffa tessuta, pietra porosa
 float vic=smoothstep(.03,.004,pxl);
 if(vM.y>.6){float sg=n31(vO*vec3(14.,95.,14.))*.6+n31(vO*vec3(60.,18.,60.))*.4;float us=smoothstep(.52,.78,fb3(vO*7.+3.));diffuseColor.rgb*=1.-.38*us;ruv+=us*.22+(sg-.5)*.16*vic;alt+=(sg-.5)*.03*vic-us*.07;}
 else if(vM.x>.62&&uStile<3.5){float an2=atan(vO.x,vO.z)*26.;float vc=smoothstep(.014,.004,pxl),tw=sin(an2*3.)*sin(vO.y*300.);alt+=tw*.035*vc;diffuseColor.rgb*=1.+.045*tw*vc;diffuseColor.rgb*=.78+.44*fb3(vO*5.);}
 else if(uStile>3.5){float pr=fb3(vO*22.);diffuseColor.rgb*=.93+.13*pr;alt+=(pr-.5)*.05;ruv+=(pr-.5)*.1;}
 else{float pr=fb3(vO*13.),cr=abs(fb3(vO*4.6+7.)-.5);if(uStile<.5){diffuseColor.rgb*=.76+.46*pr;diffuseColor.rgb*=mix(.8,1.,smoothstep(.0,.03,cr));alt+=pr*.3+smoothstep(.0,.03,cr)*.08;}else if(uStile<2.5){float mc=fb3(vO*6.+2.),pt=smoothstep(.62,.8,n31(vO*31.));diffuseColor.rgb*=.8+.42*mc;diffuseColor.rgb*=1.-.16*pt*vic;alt+=pr*.13+mc*.16;}else{float sc=smoothstep(.6,.7,fb3(vO*8.+1.));diffuseColor.rgb*=.93+.14*pr;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45,sc*.55);ruv+=sc*.25;alt-=sc*.05;}ruv+=(pr-.5)*.22;}
}else if(uTipo<1.5){ // scacchiera
 vec2 q=vO.xz;float su=step(-.045,vO.y);
 if(max(abs(q.x),abs(q.y))<4.){vec2 id=floor(q+4.),f=fract(q+4.)-.5;float r1=h31(vec3(id,1.7)),r2=h31(vec3(id,8.3)),chi=1.-mod(id.x+id.y,2.);float a=floor(r1*4.)*1.5708+.35;vec2 k=mat2(cos(a),-sin(a),sin(a),cos(a))*f+r2*17.;vec3 p=vec3(k*2.2,r1*9.);float w=fb3(p*1.1),e=max(abs(f.x),abs(f.y))*2.,ln=smoothstep(.022+pxl*1.6,.008,abs(e-.80)),ang=smoothstep(.055,.035,abs(abs(f.x)-.4)+abs(abs(f.y)-.4));float ven=smoothstep(.035,.0,abs(fb3(p*.9+w*2.6)-.5)),ve2=smoothstep(.02,.0,abs(fb3(p*2.1-w*2.)-.5))*.5;
  diffuseColor.rgb*=.86+.28*r2;ln*=su;ang*=su;
  if(uStile>3.5){vec2 lg=chi>.5?f:f.yx;lg+=r2*9.;float g=fb3(vec3(lg.x*2.2,lg.y*17.,r1*9.)),an3=sin((lg.y*7.+n31(vec3(lg.x*1.3,lg.y*2.6,r1*5.))*3.2)*6.);float po=smoothstep(.66,.8,n31(vec3(lg.x*9.,lg.y*120.,r2)));diffuseColor.rgb*=.72+.42*g+.11*an3;diffuseColor.rgb*=1.-.22*po;alt+=g*.1+an3*.03;ruv+=(g-.5)*.18;ang=0.;ln*=.5;}
  else if(uStile<.5){diffuseColor.rgb*=.62+.72*w;diffuseColor.rgb=mix(diffuseColor.rgb,chi>.5?vec3(.16,.13,.15):vec3(.50,.32,.12),clamp(ven+ve2,0.,1.)*(chi>.5?.6:.5));alt-=ven*.2;}
  else if(uStile<1.5){if(chi<.5){float b=sin(length(k-r2*17.+vec2(.6,.2))*26.+w*13.);diffuseColor.rgb*=.62+.5*w+.32*b;}else{diffuseColor.rgb*=.76+.42*w;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.36,.2),(ven+ve2)*.42);}}
  else if(uStile<2.5){float sp=step(.86,n31(vec3(q*46.,2.)));if(chi<.5){diffuseColor.rgb*=.55+.85*w;diffuseColor.rgb+=vec3(.42,.32,.1)*sp*step(.55,w)*.6;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.35,.55,.6),ven*.35);}else{diffuseColor.rgb*=.72+.4*w-.18*sp;float sh=sin((k.y+w*.5)*30.);diffuseColor.rgb*=1.+.05*sh;alt+=sh*.05;}}
  else{float gr2=n31(vec3(k*vec2(4.,90.),3.)),us=smoothstep(.5,.72,fb3(p*1.7+5.)+smoothstep(.7,1.,e)*.16);diffuseColor.rgb*=.84+.3*gr2;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.115,.10),us*.55);alt+=gr2*.08-us*.12;ruv+=us*.25;float rv=length(abs(f)-.4);ang=smoothstep(.045,.03,rv)*su;alt+=ang*.5*smoothstep(.045,.0,rv);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34),ang*.7);ang=0.;}
  alt-=ln*.35;diffuseColor.rgb*=1.-.42*ln;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.44,.17),ang*(uStile<2.5?.75:0.));
  diffuseColor.rgb*=mix(1.,.45,smoothstep(.88,1.,e));ruv+=(w-.5)*.2;alt+=w*.08;}
 else{float lun=abs(q.x)>abs(q.y)?q.y:q.x,tr=abs(q.x)>abs(q.y)?q.x:q.y;if(vM.y>.8){float us=fb3(vO*3.);diffuseColor.rgb*=.6+.65*us;ruv+=(us-.4)*.35;}
  else if((uStile>.5&&uStile<1.5)||uStile>3.5){float g=fb3(vec3(lun*1.3,tr*11.,vO.y*11.)),ri=sin((tr*9.+g*7.+n31(vec3(lun*.7,tr*2.,1.))*6.)*2.4);diffuseColor.rgb*=.55+.55*g+.22*ri;alt+=ri*.12+g*.2;}
  else{float s=fb3(vO*3.4),c2=smoothstep(.0,.03,abs(fb3(vO*1.7+3.)-.5));diffuseColor.rgb*=(.6+.75*s)*mix(.6,1.,c2);alt+=s*.45+c2*.15;ruv+=.12;}}
}else{ // terreno, rocce e piante
 float vic=smoothstep(.12,.02,length(fwidth(vWp)));float g1=fb3(vWp*1.7),g2=fb3(vWp*7.3);diffuseColor.rgb*=(.66+.62*g1)*(.8+.42*g2);alt+=(g1*1.6+g2*.75*vic)*(vM.y>.6?.25:1.);
 if((uStile<.5||uStile>3.5)&&vWp.y<-.6&&vWp.y>-.76){float rr=length(vWp.xz),an3=atan(vWp.x,vWp.z);float an4=floor(rr*1.25),gi=max(smoothstep(.045,.02,abs(fract(rr*1.25)-.5)*.8),smoothstep(.05,.02,abs(fract(an3*(6.+an4*2.)/6.2832*3.+an4*.37)-.5)*rr*.35));diffuseColor.rgb*=(1.-.5*gi)*(.8+.4*h31(vec3(an4,floor(an3*(6.+an4*2.)/6.2832*3.+an4*.37),1.)));alt-=gi*1.2;}
 if(uStile>2.5&&uStile<3.5&&vM.x>.9&&vM.y<.1){float on=sin((vWp.x*.8+vWp.z*.5+fb3(vWp*.35)*5.)*9.);diffuseColor.rgb*=1.+.09*on;alt+=on*.35*vic;}
}
diffuseColor.rgb*=mix(1.,smoothstep(-.1,.42,vO.y)*.55+.45,uAo);`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp((uTipo>.5&&uTipo<1.5?max(vM.x,vM.y>.8?.42:.5):vM.x)+(gr-.5)*.28+ruv,.12,1.);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(uBump>0.){float hh=alt*uBump*(uTipo>1.5?.045:.02);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*(gl_FrontFacing?1.:-1.);vec3 gd=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(mix(normal,normalize(abs(dt)*normal-gd),.85));}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=vColor.rgb*vM.z*uGlo*(.97+.03*sin(uT*2.6+vO.y*5.));
totalEmissiveRadiance+=uRim*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
totalEmissiveRadiance+=uDisC*bordo*4.+uFlashC*uFlash;
if(uCaus>0.){vec3 wn=inverseTransformDirection(normal,viewMatrix);totalEmissiveRadiance+=uCausC*diffuseColor.rgb*caust(vWp.xz*1.5+vWp.y*.5,uT)*uCaus*max(wn.y*.85+.15,0.);}`)};
  m.customProgramCacheKey=()=>'regni';return m}
