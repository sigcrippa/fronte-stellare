import * as T from 'three';
export const U={t:{value:0},caus:{value:0},causC:{value:new T.Color('#9ff5ff')}};
const NOISE=`
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n31(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float caust(vec2 p,float t){float c=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<3;i++){p=m*p*1.25+vec2(t*.12,-t*.09);vec2 q=p+.55*vec2(sin(p.y*1.7+t*.7),cos(p.x*1.6-t*.6));c+=pow(1.-abs(sin(q.x)*cos(q.y)),7.);}return c*.34;}
`;
// Un solo materiale per tutto: colore, metallo, ruvidità, luce e movimento stanno nei vertici.
export function materiale({ns=6,vena=0,rim='#000000',rimF=0,ao=0,sq=0,side=T.FrontSide}={}){
  const m=new T.MeshStandardMaterial({vertexColors:true,side});
  m.u={uPh:{value:Math.random()*20},uDis:{value:0},uDisY:{value:0},uDisC:{value:new T.Color('#ffb060')},uFlash:{value:0},uFlashC:{value:new T.Color('#ffffff')},uCut:{value:new T.Vector4(0,0,0,0)},uNs:{value:ns},uVena:{value:vena},uRim:{value:new T.Color(rim).multiplyScalar(rimF)},uAo:{value:ao},uSq:{value:sq}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.u,{uT:U.t,uCaus:U.caus,uCausC:U.causC});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aMat;varying vec4 vM;varying vec3 vO;varying vec3 vWp;uniform float uT,uPh;`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
vM=aMat;vO=position;
if(aMat.w>0.){float ph=uPh+position.y*4.5;transformed.x+=sin(uT*2.1+ph+position.z*3.)*aMat.w*.075;transformed.z+=cos(uT*1.7+ph+position.x*3.)*aMat.w*.075;}
vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWp=(modelMatrix*wq).xyz;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vM;varying vec3 vO;varying vec3 vWp;uniform float uT,uDis,uDisY,uFlash,uNs,uVena,uCaus,uAo,uSq;uniform vec3 uDisC,uFlashC,uRim,uCausC;uniform vec4 uCut;${NOISE}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
float bordo=0.;
if(dot(uCut.xyz,uCut.xyz)>.01){float d=dot(vO,uCut.xyz)-uCut.w;if(d<0.)discard;bordo=smoothstep(.05,0.,d);}
if(uDis>0.){float d=mix(n31(vO*9.)*.7+n31(vO*23.)*.3,clamp(1.-vO.y/1.9+.18*n31(vO*14.),0.,1.),uDisY)-uDis*1.12;if(d<0.)discard;bordo=max(bordo,smoothstep(.11,0.,d));}
float nA=n31(vO*uNs),nB=n31(vO*uNs*4.3);float gr=nA*.65+nB*.35;
diffuseColor.rgb*=.8+.4*gr;
if(uSq>0.){vec3 an=abs(normalize(cross(dFdx(vO),dFdy(vO))));vec2 sp=(an.y>an.x?vO.xz:vO.zy)*uSq;sp.y*=.75;float rg=floor(sp.y);sp.x+=mod(rg,2.)*.5;vec2 sf=vec2(fract(sp.x)-.5,fract(sp.y));float sl=length(sf*vec2(1.7,1.))-.05;float od=h31(vec3(floor(sp),3.));float sk=smoothstep(1.0,.35,sl);diffuseColor.rgb*=.42+.72*sk*(.8+.4*od);gr+=(.5-sk)*.7;}
if(uVena>0.){float v=abs(n31(vO*1.7+n31(vO*3.1)*2.2)-.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(vM.y>.5?.7:1.5)+.02,uVena*smoothstep(.055,0.,v));}
diffuseColor.rgb*=mix(1.,smoothstep(-.1,.42,vO.y)*.55+.45,uAo);`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vM.x+(gr-.5)*.28,.05,1.);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;')
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=vColor.rgb*vM.z*(.88+.12*sin(uT*2.6+vO.y*5.));
totalEmissiveRadiance+=uRim*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
totalEmissiveRadiance+=uDisC*bordo*4.+uFlashC*uFlash;
if(uCaus>0.){vec3 wn=inverseTransformDirection(normal,viewMatrix);totalEmissiveRadiance+=uCausC*diffuseColor.rgb*caust(vWp.xz*1.5+vWp.y*.5,uT)*uCaus*max(wn.y*.85+.15,0.);}`)};
  m.customProgramCacheKey=()=>'regni';return m}
