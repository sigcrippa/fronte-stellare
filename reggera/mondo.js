/* Reggerà? - il plastico: terreno tagliato davanti, mare, cielo, paese, polvere e schizzi */
const T3=THREE,$=i=>document.getElementById(i),C=c=>new T3.Color(c),cla=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cla((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
let _s=11;const rs=()=>{_s=(_s*16807)%2147483647;return _s/2147483647},ra=Math.random;
const{Sim,MAT,TIPO,costo,sforzi,PX,PY,NX,NY,WX,WN,W0,letto}=FIS,ZF=2.6;
const R=new T3.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.toneMapping=T3.ACESFilmicToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;
const sc=new T3.Scene(),cam=new T3.PerspectiveCamera(30,2,1,600);sc.fog=new T3.Fog(0xcfe0e4,34,118);
/* ---- cielo ---- */
const UC={uT:{value:0},uB:{value:0},uS:{value:new T3.Vector3(-.55,.42,.3).normalize()}};
const cieloM=new T3.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:UC,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform float uT,uB;uniform vec3 uS;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 a=mix(vec3(.98,.84,.66),vec3(.50,.76,.88),smoothstep(0.,.16,y));a=mix(a,vec3(.16,.44,.72),smoothstep(.12,.7,y));
vec3 b=mix(vec3(.55,.60,.60),vec3(.20,.28,.34),smoothstep(0.,.4,y));
vec2 q=v.xz/(y+.16)*1.1+vec2(uT*.006*(1.+uB*6.),0.);float c=fb(q*1.2);float k=smoothstep(.50-.18*uB,.80-.1*uB,c)*smoothstep(0.02,.14,y);
vec3 nu=mix(mix(vec3(.86,.80,.80),vec3(1.05,1.0,.96),smoothstep(.5,.9,c)),mix(vec3(.17,.21,.25),vec3(.48,.53,.56),c),uB);
vec3 o=mix(mix(a,b,uB),nu,k*.92);float s=max(dot(v,uS),0.);o+=vec3(1.,.75,.45)*(pow(s,14.)*.22+pow(s,500.)*2.)*(1.-uB);gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`});
const cielo=new T3.Mesh(new T3.SphereGeometry(420,40,24),cieloM);sc.add(cielo);
{const p=new T3.PMREMGenerator(R),s=new T3.Scene();s.add(new T3.Mesh(new T3.SphereGeometry(50,32,20),cieloM));const t=new T3.Mesh(new T3.CircleGeometry(60,20),new T3.MeshBasicMaterial({color:0x8a8f62}));t.rotation.x=-Math.PI/2;t.position.y=-3;s.add(t);sc.environment=p.fromScene(s,.02).texture}
const emi=new T3.HemisphereLight(0xcfe6f5,0x8d7f5a,.42);sc.add(emi);
const sole=new T3.DirectionalLight(0xffe2b8,2.5);sole.position.set(-9,27,34);sole.target.position.set(9,4,0);sole.castShadow=true;sole.shadow.mapSize.set(2048,2048);sole.shadow.bias=-.0006;sole.shadow.normalBias=.04;Object.assign(sole.shadow.camera,{left:-24,right:24,top:17,bottom:-15,near:5,far:80});sc.add(sole,sole.target);
/* ---- texture disegnate ---- */
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,l)=>{const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.anisotropy=8;if(!l)t.colorSpace="srgb";return t};
const grana=(x,w,h,n,a,s=2)=>{for(let i=0;i<n;i++){const v=rs()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${rs()*a})`;x.fillRect(rs()*w,rs()*h,1+rs()*s,1+rs()*s)}};

/* ---- terreno ---- */
const collina=(x,z)=>{const d=Math.max(0,-z-5);return(sm(0,34,d)*6+sm(20,80,d)*15*(.6+.4*Math.sin(x*.045+1)))*sm(-14,10,x-d*.12)+sm(3,14,d)*Math.sin(x*.21+z*.17)*.35*sm(-9,0,x)};
const terra=(x,z)=>letto(x+Math.max(0,-z-4)*.10*Math.sin(z*.06))+collina(x,z);
const mondo=new T3.Group();sc.add(mondo);
const TG=tex(tela(512,512,(x,w,h)=>{x.fillStyle='#c9c9c9';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=150+rs()*105|0;x.strokeStyle=`rgba(${v},${v},${v},.5)`;const a=rs()*w,b=rs()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+rs()*5-2.5,b-rs()*7);x.stroke()}}));
{const nx=150,nz=60,g=new T3.BufferGeometry(),P=[],K=[],U=[],I=[],s1=C(0xe9cf9a),s2=C(0xd4b47b),e1=C(0x86a83d),e2=C(0x5b8a35),e3=C(0xa9b455),ro=C(0x8d9a62),c=C(0);
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,x=u<.15?mix(-160,-26,u/.15):u>.8?mix(46,190,(u-.8)/.2):mix(-26,46,(u-.15)/.65),z=ZF-Math.pow(j/nz,1.9)*120,y=terra(x,z);P.push(x,y,z);U.push(x/4,z/4);
  const q=.5+.5*Math.sin(x*.7+Math.sin(z*.9)*2)*Math.sin(z*.5+x*.2);c.copy(e1).lerp(e2,q).lerp(e3,.35*rs()).lerp(ro,sm(9,20,y));const sa=1-sm(-6.5,-3.6,x+Math.sin(z*.6)*.8+Math.max(0,-z-8)*-.02);c.lerp(rs()<.5?s1:s2,Math.max(sa,1-sm(-.2,.15,y)));if(y<-.3)c.multiplyScalar(.75);K.push(c.r,c.g,c.b)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
 g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(K,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const m=new T3.Mesh(g,new T3.MeshStandardMaterial({vertexColors:true,map:TG,roughness:1,envMapIntensity:.5}));m.receiveShadow=true;mondo.add(m);
 /* la fetta davanti: erba, terra, sassi, roccia */
 const t=tex(tela(1024,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#6f4a2c'],[.16,'#7d5533'],[.17,'#a3713f'],[.42,'#8f5f38'],[.43,'#6d5347'],[.72,'#584841'],[1,'#40363a']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,w,h);grana(x,w,h,16000,.10,3);
  for(let i=0;i<150;i++){const a=rs()*w,b=h*(.2+rs()*.8),r=3+rs()*rs()*22,v=90+rs()*80|0;x.fillStyle=`rgb(${v+14},${v},${v-12})`;x.beginPath();x.ellipse(a,b,r,r*.7,rs(),0,7);x.fill();x.fillStyle='rgba(255,240,215,.20)';x.beginPath();x.ellipse(a-r*.2,b-r*.22,r*.55,r*.28,0,0,7);x.fill()}
  x.strokeStyle='rgba(50,30,15,.35)';x.lineWidth=2;for(let i=0;i<50;i++){let a=rs()*w,b=h*.02;x.beginPath();x.moveTo(a,b);for(let k=0;k<5;k++)x.lineTo(a+=rs()*14-7,b+=rs()*17);x.stroke()}}));
 const G=new T3.BufferGeometry(),p=[],uv=[],ix=[],kl=[];const N=200;for(let i=0;i<=N;i++){const x=mix(-60,80,i/N),y=terra(x,ZF);p.push(x,y,ZF,x,-9,ZF);uv.push(x/14,1,x/14,1-(y+9)/9);const s=x<-5?1.25:1;kl.push(s,s,s*.95,1,1,1);if(i<N)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
 G.setAttribute('position',new T3.Float32BufferAttribute(p,3));G.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));G.setAttribute('color',new T3.Float32BufferAttribute(kl,3));G.setIndex(ix);G.computeVertexNormals();const f=new T3.Mesh(G,new T3.MeshStandardMaterial({map:t,vertexColors:true,roughness:1,envMapIntensity:.6}));f.receiveShadow=true;mondo.add(f);
 /* ciuffi lungo il bordo */
 const ge=new T3.ConeGeometry(.045,.42,4);ge.translate(0,.2,0);const n=900,im=new T3.InstancedMesh(ge,new T3.MeshStandardMaterial({roughness:1}),n),o=new T3.Object3D();for(let i=0;i<n;i++){const x=-4.5+rs()*44,z=i<380?ZF-rs()*.25:ZF-rs()*16;if(x>-.6&&x<18.6&&z>-2.6&&z<2.25){o.scale.setScalar(0)}else o.scale.setScalar(.6+rs()*.9);o.position.set(x,terra(x,z)-.03,z);o.rotation.set((rs()-.5)*.7,rs()*6,(rs()-.5)*.7);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,C(0x7ea23a).lerp(C(rs()<.3?0xc6c25a:0x4d7f30),rs()))}mondo.add(im)}
/* ---- paese, palme, cipressi, faro ---- */
const fondo=new T3.Group();mondo.add(fondo);
const std=(c,o={})=>new T3.MeshStandardMaterial({color:c,roughness:.8,envMapIntensity:.7,...o});
{const cor=[0xf3d9b0,0xe9a97c,0xf6ead2,0xe3c178,0xd98f75,0xf1c7b5],n=46,bx=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1).translate(0,.5,0),std(0xffffff),n),tg=new T3.ConeGeometry(.78,.5,4).rotateY(Math.PI/4).translate(0,1.25,0),tt=new T3.InstancedMesh(tg,std(0xb5573a),n),fi=new T3.InstancedMesh(new T3.PlaneGeometry(.5,.75),std(0x4a5d66,{roughness:.25}),n*5),o=new T3.Object3D();let q=0;
 const gia=[];for(let i=0;i<n;i++){let z,x,t=0;do{z=-27-rs()*36;x=-3+rs()*70}while(gia.some(g=>Math.hypot(g[0]-x,g[1]-z)<5.6)&&t++<60);gia.push([x,z]);const w=2.6+rs()*2.4,h=2.8+rs()*3.6,y=terra(x,z)-.6;o.rotation.set(0,(rs()-.5)*.5,0);o.position.set(x,y,z);o.scale.set(w,h,w);o.updateMatrix();bx.setMatrixAt(i,o.matrix);bx.setColorAt(i,C(cor[i%6]));o.scale.set(w*1.02,h*.99,w*1.02);o.updateMatrix();tt.setMatrixAt(i,o.matrix);tt.setColorAt(i,C(rs()<.5?0xffffff:0xffc9a8));
  const M=new T3.Matrix4().makeRotationY(o.rotation.y).setPosition(x,y,z);for(let k=0;k<5;k++){o.scale.setScalar(1);o.rotation.set(0,0,0);o.position.set((k%3-1)*w*.3,h*(k<3?.38:.74),w/2+.02);if(h*.74+.4>h)o.position.y=h*.4;o.updateMatrix();fi.setMatrixAt(q++,o.matrix.premultiply(M))}}
 bx.castShadow=false;fondo.add(bx,tt,fi);
 const tr=new T3.InstancedMesh(new T3.SphereGeometry(1,10,8),std(0xffffff,{roughness:1}),90);for(let i=0;i<90;i++){const z=-9-rs()*60,x=-3+rs()*85+z*.1,s=.7+rs()*1.3,ci=rs()<.35;o.rotation.set(0,rs(),0);o.position.set(x,terra(x,z)+(ci?s*2:s*.6),z);o.scale.set(ci?s*.45:s,ci?s*2.4:s*.95,ci?s*.45:s);o.updateMatrix();tr.setMatrixAt(i,o.matrix);tr.setColorAt(i,C(ci?0x3f6b3a:0x6b9140).multiplyScalar(.8+rs()*.4))}fondo.add(tr);
 /* faro */
 const f=new T3.Group();for(let i=0;i<5;i++){const m=new T3.Mesh(new T3.CylinderGeometry(.95-i*.09,1.04-i*.09,1.6,18),std(i%2?0xd94a37:0xfaf5ea));m.position.y=.8+i*1.6;f.add(m)}const l=new T3.Mesh(new T3.CylinderGeometry(.5,.5,.9,12),new T3.MeshBasicMaterial({color:0xfff0b0})),k=new T3.Mesh(new T3.ConeGeometry(.75,.8,14),std(0xa23326));l.position.y=8.4;k.position.y=9.2;f.add(l,k);f.position.set(-9.5,-.2,-24);f.scale.setScalar(1.25);fondo.add(f);const sg=new T3.Mesh(new T3.SphereGeometry(5,14,10),std(0x8f8a7c));sg.scale.set(1,.28,1);sg.position.set(-9.5,-.5,-24);fondo.add(sg)}
const palme=[];{const fo=new T3.BufferGeometry(),p=[],ix=[];for(let i=0;i<=7;i++){const s=i/7,y=.55*s-1.5*s*s,w=.34*Math.sin(Math.PI*Math.min(1,s*.93+.07));p.push(s*2.5,y-.12,-w,s*2.5,y,0,s*2.5,y-.12,w);if(i<7){const a=i*3;ix.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4)}}fo.setAttribute('position',new T3.Float32BufferAttribute(p,3));fo.setIndex(ix);fo.computeVertexNormals();const mf=std(0x5f9440,{side:2,roughness:.7}),mt=std(0x9b7a55);
 for(const[x,z,h]of[[-4.6,-5,5.4],[-6.4,-9,6.6],[22.5,-4.6,5.2],[26.5,-8,6.4],[24.4,-1,3.9],[-3.2,-12,6]]){const g=new T3.Group();let y=0,a=0;for(let i=0;i<7;i++){const m=new T3.Mesh(new T3.CylinderGeometry(.13,.17,h/7+.05,8),mt);m.position.set(a,y+h/14,0);m.rotation.z=-.05*i*.5;m.castShadow=true;g.add(m);y+=h/7;a+=.03*i}const c=new T3.Group();c.position.set(a,y,0);for(let i=0;i<9;i++){const m=new T3.Mesh(fo,mf);m.rotation.y=i/9*6.28+rs()*.3;m.rotation.z=(i%2?.18:-.08);m.castShadow=true;c.add(m)}g.add(c);g.position.set(x,terra(x,z)-.1,z);mondo.add(g);palme.push({g,c,f:rs()*6})}}
/* ---- mare ---- */
const ZR=[ZF,2.2,1.1,0,-1.1,-2.2,-3.2,-4.6,-7,-10,-14,-20,-29,-42,-62,-95],WZ=ZR.length,WC=WN+2,UM={uT:{value:0},uB:UC.uB,uS:UC.uS};
const mareG=new T3.BufferGeometry(),mp=new Float32Array(WC*WZ*3),mf_=new Float32Array(WC*WZ*2);{const ix=[];for(let j=0;j<WZ-1;j++)for(let i=0;i<WC-1;i++){const a=j*WC+i;ix.push(a,a+1,a+WC,a+1,a+WC+1,a+WC)}mareG.setAttribute('position',new T3.BufferAttribute(mp,3));mareG.setAttribute('sch',new T3.BufferAttribute(mf_,2));mareG.setIndex(ix)}
const rumore=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const mareM=new T3.ShaderMaterial({transparent:true,side:2,depthWrite:true,uniforms:UM,vertexShader:'attribute vec2 sch;varying vec2 k;varying vec3 w,nn;varying float pr;void main(){k=sch;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;nn=normal;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:`varying vec2 k;varying vec3 w,nn;uniform float uT,uB;uniform vec3 uS;${rumore}
void main(){if(k.y<.03)discard;vec3 v=normalize(cameraPosition-w);vec2 p=w.xz;float t=uT;float a=n(p*1.1+vec2(t*.9,t*.5))+.5*n(p*2.7-vec2(t*1.1,-t*.4)),b=n(p*1.1+vec2(t*.9+.35,t*.5))+.5*n(p*2.7-vec2(t*1.1-.35,-t*.4)),c=n(p*1.1+vec2(t*.9,t*.5+.35))+.5*n(p*2.7-vec2(t*1.1,-t*.4-.35));
vec3 N=normalize(normalize(nn)*vec3(1.,1.,1.)+vec3((a-b)*.42,0.,(a-c)*.42));float f=pow(1.-max(dot(N,v),0.),4.);
vec3 fo=mix(vec3(.02,.20,.27),vec3(.06,.14,.15),uB),ba=mix(vec3(.10,.58,.58),vec3(.24,.36,.32),uB);vec3 o=mix(ba,fo,smoothstep(.2,3.2,k.y));
vec3 ci=mix(vec3(.62,.80,.90),vec3(.42,.49,.52),uB);o=mix(o,ci,.12+.75*f);o+=vec3(1.,.85,.6)*pow(max(dot(reflect(-v,N),uS),0.),90.)*1.4*(1.-uB*.8);
float s=n(p*vec2(2.2,1.6)-vec2(t*2.2*k.x,0.))*.6+n(p*5.3-vec2(t*3.*k.x,t))*.4;float sc=smoothstep(1.02-k.x*.95,1.25-k.x*.95,s+.28);sc=max(sc,smoothstep(.35,.06,k.y)*step(.03,k.y)*smoothstep(.35,.6,s)*.8);o=mix(o,vec3(.93,.96,.96),sc);
gl_FragColor=vec4(o,mix(.70,.93,smoothstep(.1,1.6,k.y)+sc));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const mare=new T3.Mesh(mareG,mareM);mare.frustumCulled=false;mare.renderOrder=3;sc.add(mare);
/* la fetta d'acqua davanti */
const fetG=new T3.BufferGeometry(),fp=new Float32Array(WC*6),fk=new Float32Array(WC*4);{const ix=[];for(let i=0;i<WC-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);fetG.setAttribute('position',new T3.BufferAttribute(fp,3));fetG.setAttribute('sch',new T3.BufferAttribute(fk,2));fetG.setIndex(ix)}
const fetM=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:UM,vertexShader:'attribute vec2 sch;varying vec2 k,w;void main(){k=sch;w=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 k,w;uniform float uT,uB;${rumore}
void main(){float d=k.x;if(d<0.||k.y<-10.)discard;vec3 a=mix(vec3(.16,.62,.66),vec3(.27,.40,.36),uB),b=mix(vec3(.02,.21,.33),vec3(.08,.15,.17),uB);vec3 o=mix(a,b,smoothstep(0.,3.4,d));
float q=n(w*vec2(1.3,2.4)+vec2(-uT*(1.+k.y*.8),uT*.3));o+=.07*(q-.5);float bo=smoothstep(.72,.9,n(w*7.+vec2(-uT*3.,-uT*2.)))*clamp(abs(k.y)*.25,0.,.7)*smoothstep(2.6,0.,d);o=mix(o,vec3(.9,.96,.96),bo);
float l=smoothstep(.13+.10*abs(k.y)*q,.02,d);o=mix(o,vec3(.95,.99,.99),l*.9);gl_FragColor=vec4(o,mix(.55,.80,smoothstep(0.,3.,d))+l*.3+bo*.2);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const fetta=new T3.Mesh(fetG,fetM);fetta.frustumCulled=false;fetta.renderOrder=6;sc.add(fetta);
function disMare(s,t){const mv=s&&s.hA;for(let i=0;i<WC;i++){const c=cla(i-1,0,WN-1),x=i?W0+c*WX:-170,b=letto(W0+c*WX),on=.07*Math.sin(x*.55-t*1.5)+.04*Math.sin(x*1.3-t*2.3);
  let a,bb,sa=0,sb=0;if(mv){const A=s.hA,B=s.hB,p=Math.max(0,c-1),q=Math.min(WN-1,c+1);a=(A[p]+2*A[c]+A[q])/4;bb=(B[p]+2*B[c]+B[q])/4;const dd=Math.abs(B[q]-B[p])*.62+Math.abs(s.uB[c])*.035,da=Math.abs(A[q]-A[p])*.62+Math.abs(s.uA[c])*.035;sa=cla(da,0,.85)*(.25+.75*Math.max(s.ondaS||0,.3));sb=cla(dd,0,.85)*(.25+.75*Math.max(s.ondaS||0,.3));if(a<.02)a=0;if(bb<.02)bb=0}else a=bb=Math.max(0,-.5-b);
  const pa=a>.1?Math.min(1,a):0,pb=bb>.1?Math.min(1,bb):0;
  for(let j=0;j<WZ;j++){const z=ZR[j],w=z>-2.3?1:z>-3.4?.5:0,h=mix(bb,a,w),k=(j*WC+i);mp[k*3]=x-Math.max(0,-z-3)*.10;mp[k*3+1]=b+h+on*mix(pb,pa,w)*(1+.5*Math.sin(z*.7+t))+(h<.03?-.3:0);mp[k*3+2]=z;mf_[k*2]=mix(sb,sa,w);mf_[k*2+1]=z<-6?Math.max(h,i<40?.4:h):h}
  const y=b+a+on*pa;fp[i*6]=fp[i*6+3]=x;fp[i*6+1]=y;fp[i*6+4]=b;fp[i*6+2]=fp[i*6+5]=ZF+.01;fk[i*4]=a>.03?0:-1;fk[i*4+2]=a>.03?a:-1;fk[i*4+1]=fk[i*4+3]=mv?s.uA[c]:.2}
 mareG.attributes.position.needsUpdate=mareG.attributes.sch.needsUpdate=fetG.attributes.position.needsUpdate=fetG.attributes.sch.needsUpdate=true;mareG.computeVertexNormals()}
/* ---- polvere, schizzi, schegge ---- */
const NP=700,pP=new Float32Array(NP*3),pC=new Float32Array(NP*4),pS=new Float32Array(NP),pz_=Array.from({length:NP},()=>({v:0}));let pi_=0;
const pG=new T3.BufferGeometry();pG.setAttribute('position',new T3.BufferAttribute(pP,3));pG.setAttribute('col',new T3.BufferAttribute(pC,4));pG.setAttribute('sz',new T3.BufferAttribute(pS,1));const UP={uH:{value:400}};
const punti=new T3.Points(pG,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:UP,vertexShader:'attribute vec4 col;attribute float sz;varying vec4 c;uniform float uH;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=sz*uH/-p.z;}',fragmentShader:`varying vec4 c;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;float a=smoothstep(1.,.1,d);if(a<.01)discard;gl_FragColor=vec4(c.rgb*(1.08-.3*(p.y+.5)),c.a*a);
#include <colorspace_fragment>
}`}));punti.frustumCulled=false;punti.renderOrder=8;sc.add(punti);
const nu=(x,y,z,vx,vy,vz,s,cr,vita,gr,r,g,b,a)=>{const p=pz_[pi_=(pi_+1)%NP];Object.assign(p,{x,y,z,vx,vy,vz,s,cr,v:vita,V:vita,gr,r,g,b,a})};
const COL={le:[.72,.56,.38],ma:[.74,.43,.33],ce:[.70,.69,.66],ac:[.62,.62,.62],te:[.66,.52,.36]};
const polvere=(x,y,m,n=8,f=1)=>{const c=COL[m]||COL.te;for(let i=0;i<n;i++){const a=ra()*6.28,v=(.5+ra()*2)*f;nu(x+(ra()-.5)*.8,y+(ra()-.5)*.5,(ra()-.5)*4,Math.cos(a)*v,Math.abs(Math.sin(a))*v*.8+.3,(ra()-.3)*1.2,.7+ra()*.9*f,1.1,1.1+ra()*1.5,-.15,c[0],c[1],c[2],.42)}};
const schizzi=(x,y,n=8,f=1)=>{for(let i=0;i<n;i++)nu(x+(ra()-.5)*.8,y+ra()*.3,ZF-ra()*6,(ra()-.3)*4*f,(2+ra()*5)*f,(ra()-.5)*2,.16+ra()*.42,.25,.6+ra()*.7,9.8,.93,.97,.98,.8)};
const NS=260,sch=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),std(0xffffff),NS),sch_=Array.from({length:NS},()=>({v:0}));let si_=0;sch.castShadow=true;sch.frustumCulled=false;sc.add(sch);const _o=new T3.Object3D();_o.scale.setScalar(0);_o.updateMatrix();for(let i=0;i<NS;i++){sch.setMatrixAt(i,_o.matrix);sch.setColorAt(i,C(0xffffff))}
const schegge=(x,y,m,n=8,f=1)=>{const c=COL[m]||COL.te;for(let i=0;i<n;i++){const k=si_=(si_+1)%NS,p=sch_[k],l=m=='le';Object.assign(p,{x:x+(ra()-.5)*.6,y:y+(ra()-.5)*.6,z:(ra()-.5)*4,vx:(ra()-.5)*6*f,vy:ra()*5*f,vz:(ra()-.2)*3,a:ra()*6,b:ra()*6,w:(ra()-.5)*14,sx:l?.25+ra()*.5:.1+ra()*.24,sy:l?.05:.09+ra()*.14,sz:.08+ra()*.16,v:7+ra()*3});sch.setColorAt(k,new T3.Color(...c).multiplyScalar(.55+ra()*.5))}if(sch.instanceColor)sch.instanceColor.needsUpdate=true};
function particelle(dt,s){for(let i=0;i<NP;i++){const p=pz_[i];if(p.v>0){p.v-=dt;p.vy-=p.gr*dt;const k=p.gr>1?1:1-dt*1.6;p.vx*=k;p.vy*=k;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.cr*dt;pP[i*3]=p.x;pP[i*3+1]=p.y;pP[i*3+2]=p.z;const t=p.v/p.V;pC[i*4]=p.r;pC[i*4+1]=p.g;pC[i*4+2]=p.b;pC[i*4+3]=p.v>0?p.a*Math.min(1,t*1.6)*Math.min(1,(1-t)*8+.2):0;pS[i]=p.s}else pC[i*4+3]=pS[i]=0}
 pG.attributes.position.needsUpdate=pG.attributes.col.needsUpdate=pG.attributes.sz.needsUpdate=true;
 for(let i=0;i<NS;i++){const p=sch_[i];if(p.v<=0)continue;p.v-=dt;p.vy-=9.8*dt;const h=s&&s.hA&&p.z<ZF?s.acqua(p.x):0;if(p.y<h){p.vy+=(13*dt-p.vy*3*dt);p.vx+=(s.corr(p.x)-p.vx)*2*dt}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const g=p.z<ZF?.06:-20;if(p.z>ZF-.15){p.z=ZF-.15;p.vz=-Math.abs(p.vz)*.3}if(p.y<g){p.y=g;p.vy*=-.3;p.vx*=.7;p.vz*=.7;p.w*=.6}p.a+=p.w*dt;p.b+=p.w*.7*dt;const q=p.v<.6?Math.max(0,p.v/.6):1;_o.position.set(p.x,p.y,p.z);_o.rotation.set(p.a,p.b,p.a*.5);_o.scale.set(p.sx*q,p.sy*q,p.sz*q);_o.updateMatrix();sch.setMatrixAt(i,_o.matrix)}sch.instanceMatrix.needsUpdate=true}
const spazzola=()=>{for(const p of pz_)p.v=0;for(let i=0;i<NS;i++){sch_[i].v=0;_o.scale.setScalar(0);_o.updateMatrix();sch.setMatrixAt(i,_o.matrix)}sch.instanceMatrix.needsUpdate=true};
