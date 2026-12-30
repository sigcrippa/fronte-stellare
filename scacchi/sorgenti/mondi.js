import * as T from 'three';
import {B,sph,cyl,cone,box,tor,oct,ico,lathe,tap,dome,REGNI,cloak} from './models.js';
import {materiale,U} from './mat.js';
import {mondoReale} from './reale.js';
const {sin,cos,PI,random}=Math;
const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export const M={
 oscuro:{nome:'Regno Oscuro',fog:['#1b1230',.03],cielo:['#0b0820','#31205c','#8a3f6e'],sole:[-.45,.42,-.8],soleC:'#cfe0ff',luce:['#b9ccff',2.6,[-5,9,-4.5]],riemp:['#ff8a4a',1.1,[6,4,6]],emi:['#6d63c4','#2a1420',.95],env:.6,esp:1.32,
  chiaro:['#a3988a',.05,.5],scuro:['#3d3549',.15,.48],cornice:['#2a2333',.35,.45],bordo:['#a5803a',.95,.3],lett:['#e8c87a',.6,.4,.5],rimW:['#7fc4ff',.16],rimB:['#ff5a3a',.3],
  mossa:'#59d8ff',presa:'#ff4a2a',ultima:'#8f7bff',bloom:[.3,.35,1]},
 elfico:{nome:'Bosco Elfico',fog:['#3f8a6e',.013],cielo:['#1b5f70','#6fbf98','#ffe9a0'],sole:[-.5,.34,-.8],soleC:'#fff3c4',luce:['#ffe6a8',3.5,[-6,8,-3]],riemp:['#6fd8c8',.9,[6,5,6]],emi:['#a8e6c8','#1f4a2c',1.2],env:.42,esp:.84,
  chiaro:['#d9cda9',.05,.5],scuro:['#17624a',.1,.5],cornice:['#5b3f27',.1,.55],bordo:['#f0c455',.95,.25],lett:['#ffe9a8',.4,.4,.5],rimW:['#fff2c0',.1],rimB:['#ff7ae8',.28],
  mossa:'#ffe27a',presa:'#ff4f8a',ultima:'#b8ff9a',bloom:[.2,.35,1.15]},
 reale:{nome:'Regno Reale',fog:['#b9cbd6',.0085],cielo:['#3a72b4','#8fb8d8','#e6e2d2'],sole:[-.62,.42,-.62],soleC:'#fff2d6',luce:['#ffeccb',3.5,[-6,8,-1.5]],riemp:['#a9c8ee',.75,[6,5,6]],emi:['#b6d0ea','#4c5a30',1.15],env:.5,esp:.82,
  chiaro:['#c99a5f',0,.45],scuro:['#5a3018',0,.45],cornice:['#3a2014',0,.45],bordo:['#c9a04e',.95,.3],lett:['#e6c98a',.5,.4,.12],rimW:['#fff2dc',.04],rimB:['#c8d8f0',.13],
  mossa:'#ffe08a',presa:'#ff4a32',ultima:'#ffd98a',bloom:[.14,.3,1.2]},
 abissi:{nome:'Abissi',fog:['#0a5f86',.032],cielo:['#5fd8e8','#0f6f92','#04304a'],sole:[.1,.95,-.3],soleC:'#d8fff6',luce:['#d4f6ff',2.5,[4,8,-3]],riemp:['#ff9a8a',.8,[-6,4,5]],emi:['#5fd0e6','#0d3a48',1.5],env:.42,esp:.95,
  chiaro:['#d6bd8e',.05,.55],scuro:['#125a80',.1,.5],cornice:['#6d5a48',.1,.55],bordo:['#f0bd4e',.95,.25],lett:['#5a3b22',0,.6],rimW:['#fff0d0',.12],rimB:['#38d8ff',.3],
  mossa:'#ffe07a',presa:'#ff5a7a',ultima:'#8affe0',bloom:[.2,.35,1.15]},
 robot:{nome:'Deserto dei Robot',fog:['#e08a56',.017],cielo:['#3d5fa8','#f2a36b','#ffd9a0'],sole:[-.62,.2,-.75],soleC:'#fff0c8',luce:['#ffd9a8',3.6,[-7,7.5,-3]],riemp:['#7fb4ff',1.0,[5,5,7]],emi:['#a9c6ff','#b5673a',1.15],env:.8,esp:.95,
  chiaro:['#c4b69c',.25,.5],scuro:['#80452e',.35,.5],cornice:['#4a4f57',.8,.38],bordo:['#ff8a1f',.4,.35],lett:['#ffd9a0',0,.4,1.2],rimW:['#bfe2ff',.12],rimB:['#ff8a5a',.28],
  mossa:'#35c8ff',presa:'#ff2f45',ultima:'#ffd23f',bloom:[.2,.35,1.1]}
};
function cielo(d,t){
  return new T.Mesh(new T.SphereGeometry(90,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
   uniforms:{a:{value:new T.Color(d.cielo[0])},b:{value:new T.Color(d.cielo[1])},c:{value:new T.Color(d.cielo[2])},s:{value:new T.Vector3(...d.sole).normalize()},sc:{value:new T.Color(d.soleC)},uT:U.t,k:{value:{oscuro:0,abissi:1,robot:2,elfico:3,reale:4}[t]}},
   vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;uniform vec3 a,b,c,s,sc;uniform float uT,k;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.25+n(p*4.3+7.)*.125+n(p*8.7)*.06;}
void main(){vec3 d=normalize(v);float y=d.y;vec3 col=mix(c,b,smoothstep(-.02,.22,y));col=mix(col,a,smoothstep(.12,.75,y));
float sd=max(dot(d,s),0.);
if(k<.5){vec2 q=d.xz/(abs(y)+.12);float st=h(floor(q*70.));vec2 fq=fract(q*70.)-.5;col+=step(.985,st)*smoothstep(.25,0.,length(fq))*(.6+.4*sin(uT*2.+st*900.))*smoothstep(.05,.3,y);
 float disc=smoothstep(.9885,.9895,sd);float cr=fb(d.xy*22.);col=mix(col,sc*(1.25+.5*cr),disc);col+=sc*(pow(sd,60.)*.5+pow(sd,9.)*.16);
 float cl=fb(q*.9+vec2(uT*.012,0.));col=mix(col,mix(vec3(.13,.08,.2),sc*.55,pow(sd,8.)),smoothstep(.42,.75,cl)*.75*smoothstep(0.,.25,y)*(1.-disc*.6));}
else if(k<1.5){col+=sc*pow(sd,4.)*.55;float r=n(vec2(atan(d.x,d.z)*9.,uT*.15))*n(vec2(atan(d.x,d.z)*23.,-uT*.1));col+=sc*r*smoothstep(-.1,.7,y)*.35;}
else{float disc=smoothstep(.992,.9945,sd);col+=sc*(disc*2.2+pow(sd,90.)*.9+pow(sd,7.)*.38);vec2 q=d.xz/(abs(y)+.16);float cl=fb(q*vec2(.7,1.7)+vec2(uT*.008,0.));col=mix(col,mix(k>3.5?vec3(.93,.95,.98):k>2.5?vec3(.86,.97,.88):vec3(.98,.62,.5),vec3(1.,.95,.82),pow(sd,3.)),smoothstep(.45,.72,cl)*.7*smoothstep(.02,.2,y));}
gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}))}
/* ───── scacchiera ───── */
function scacchiera(d,t){
  const b=new B,tile=box(.985,.2,.985,.028);
  for(let x=0;x<8;x++)for(let y=0;y<8;y++){const c=(x+y)%2?d.chiaro:d.scuro;b.add(tile,c,{p:[x-3.5,-.1,3.5-y]})}
  b.add(box(8.2,.16,8.2,.03),d.bordo,{p:[0,-.115,0]});
  const f=4.42;for(const k of[-1,1])b.add(box(9.5,.3,.64,.07),d.cornice,{p:[0,-.12,k*f]}).add(box(.64,.3,8.24,.07),d.cornice,{p:[k*f,-.12,0]}).add(box(9.62,.05,.06,.02),d.bordo,{p:[0,-.02,k*4.74]}).add(box(.06,.05,9.62,.02),d.bordo,{p:[k*4.74,-.02,0]});
  b.add(box(9.9,.5,9.9,.12),d.cornice,{p:[0,-.5,0]});
  for(const x of[-1,1])for(const z of[-1,1]){const p=[x*f,.02,z*f];
   if(t==='oscuro')b.add(cyl(.27,.32,.12,8),d.bordo,{p:[p[0],.05,p[2]]}).add(sph(.17,14,10),['#e2d8c0',0,.6],{p:[p[0],.24,p[2]]}).add(cone(.09,.34,8),['#ff9a3a',0,.4,4.5],{p:[p[0],.5,p[2]],sw:.35}).add(sph(.04,8,6),d.cornice,{p:[p[0]-.06,.25,p[2]+z*.15]}).add(sph(.04,8,6),d.cornice,{p:[p[0]+.06,.25,p[2]+z*.15]});
   if(t==='reale')b.add(box(.62,.3,.62,.03),d.cornice,{p:[p[0],-.09,p[2]]}).add(lathe([[.2,.05],[.21,.09],[.13,.13],[.09,.2],[.15,.3],[.17,.36],[.1,.43],[.05,.46],[.075,.5],[.05,.55],[0,.57]],24),d.bordo,{p:[p[0],0,p[2]]});
   if(t==='elfico'){b.add(cyl(.22,.3,.12,8),d.bordo,{p:[p[0],.05,p[2]]}).add(oct(.15),['#c8ffb0',0,.3,1.7],{p:[p[0],.38,p[2]],s:[1,1.7,1]});b.ring(4,a=>b.add(tap([[p[0]+sin(a)*.2,.08,p[2]+cos(a)*.2],[p[0]+sin(a+.5)*.24,.32,p[2]+cos(a+.5)*.24],[p[0]+sin(a+1.2)*.07,.68,p[2]+cos(a+1.2)*.07]],[.03,.01],12,6),d.bordo))}
   if(t==='abissi')b.add(cyl(.24,.3,.12,20),d.bordo,{p:[p[0],.05,p[2]]}).add(sph(.2,20,14),['#fff6ea',.15,.12],{p:[p[0],.28,p[2]]});
   if(t==='robot')b.add(cyl(.24,.3,.14,6),d.bordo,{p:[p[0],.06,p[2]]}).add(cyl(.13,.16,.2,12),['#2b3138',.8,.3],{p:[p[0],.2,p[2]]}).add(cyl(.09,.09,.1,12),['#35c8ff',0,.3,3],{p:[p[0],.34,p[2]]})}
  return b.build()}
function lettere(d){ // a-h e 1-8 sulla cornice
  const c=document.createElement('canvas');c.width=1024;c.height=128;const g=c.getContext('2d');g.font='700 100px "Grenze Gotisch",serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';
  'abcdefgh12345678'.split('').forEach((s,i)=>g.fillText(s,32+i*64,66));
  const tx=new T.CanvasTexture(c);tx.anisotropy=4;const pos=[],uv=[],ix=[];
  const q=(i,x,z,rot)=>{const n=pos.length/3,s=.23;for(const[a,b2]of[[-1,1],[1,1],[1,-1],[-1,-1]]){const X=a*s*.5*1,Z=b2*s,cr=cos(rot),sr=sin(rot);pos.push(x+X*cr+Z*sr,.036,z-X*sr+Z*cr);uv.push((i+(a+1)/2)/16,(1-b2)/2)}ix.push(n,n+1,n+2,n,n+2,n+3)};
  for(let i=0;i<8;i++){q(i,i-3.5,4.4,0);q(i,i-3.5,-4.4,PI);q(8+i,-4.4,3.5-i,0);q(8+i,4.4,3.5-i,PI)}
  const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(ix);
  return new T.Mesh(G,new T.MeshBasicMaterial({map:tx,transparent:true,color:d.lett[0],depthWrite:false,opacity:.9}))}
/* ───── terreno ───── */
function terreno(col,hf,seg=110,R=46){
  const g=new T.PlaneGeometry(R*2,R*2,seg,seg);g.rotateX(-PI/2);const p=g.attributes.position,n=p.count,C=new Float32Array(n*3),A=new Float32Array(n*4),c=new T.Color;
  for(let i=0;i<n;i++){let x=p.getX(i),z=p.getZ(i);const k=Math.hypot(x,z)/R;x*=.35+.65*k;z*=.35+.65*k;const y=hf(x,z);p.setXYZ(i,x,y,z);col(c,x,y,z);C.set([c.r,c.g,c.b],i*3);A.set([.92,0,0,0],i*4)}
  g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('aMat',new T.BufferAttribute(A,4));g.computeVertexNormals();return g}
const intorno=(n,r0,r1,R,f)=>{for(let i=0;i<n;i++){const a=(i+R()*.8)/n*PI*2,r=r0+(r1-r0)*R();f(sin(a)*r,cos(a)*r,a,i)}};
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
/* ───── erba e pietrisco: migliaia di pezzetti in un solo disegno ───── */
function semina(g,mat,t,R){const ray=new T.Raycaster,ter=g.children.find(m=>m.geometry?.type==='PlaneGeometry'&&m.material===mat);if(!ter)return;const p=ter.geometry.attributes.position,lato=Math.round(Math.sqrt(p.count)),RR=46;
  const alt=(x,z)=>{ // altezza letta dalla griglia del terreno, che è più fitta al centro
    const r=Math.hypot(x,z);let lo=0,hi=RR*1.5;for(let i=0;i<18;i++){const m=(lo+hi)/2;m*(.35+.65*m/RR)<r?lo=m:hi=m}const s=r?lo/r:1,u=(x*s+RR)/(2*RR)*(lato-1),v=(z*s+RR)/(2*RR)*(lato-1),i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,Y=(a,b)=>p.getY(Math.min(lato-1,Math.max(0,b))*lato+Math.min(lato-1,Math.max(0,a)));return(Y(i,j)*(1-fu)+Y(i+1,j)*fu)*(1-fv)+(Y(i,j+1)*(1-fu)+Y(i+1,j+1)*fu)*fv};
  const sparge=(b,n,r0,r1,cols,s0,s1,su=0,inc=0)=>{const m=new T.InstancedMesh(b.build(),mat,n),o=new T.Object3D,c=new T.Color;for(let i=0;i<n;i++){const a=R()*PI*2,r=r0+(r1-r0)*Math.pow(R(),.75),x=sin(a)*r,z=cos(a)*r,s=s0+(s1-s0)*R()*R();o.position.set(x,alt(x,z)+su*s,z);o.rotation.set((R()-.5)*inc,R()*6.28,(R()-.5)*inc);o.scale.set(s,s*(.7+R()*.6),s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(cols[Math.floor(R()*cols.length)]).multiplyScalar(.8+R()*.4))}m.receiveShadow=true;m.frustumCulled=false;g.add(m)};
  const ciuffo=(h,w,n,sw)=>{const b=new B;for(let i=0;i<n;i++){const a=i/n*6.28,l=.35+.3*(i%3);b.add(new T.ConeGeometry(w,h,3,2),['#ffffff',0,.85],{p:[sin(a)*.09,h*.45,cos(a)*.09],r:[cos(a)*l,a,-sin(a)*l],s:[1,1,.35],sw:y=>Math.max(0,y)*sw})}return b},sasso=()=>new B().add(ico(1,1),['#ffffff',0,.88],{s:[1,.6,.85]});
  if(t==='elfico'){sparge(ciuffo(.42,.03,7,.5),2600,8.5,24,['#4f9a35','#6fb544','#2f7a35','#8cc24e'],.7,1.7);sparge(sasso(),260,8.4,20,['#9aa088','#7f8a72'],.05,.22,.1,1)}
  if(t==='reale'){sparge(ciuffo(.3,.02,7,.4),3000,8.6,23,['#6d8a3a','#8a9a4a','#557030','#9aa04e'],.6,1.35);sparge(sasso(),240,8.4,20,['#a39a88','#8a8272'],.04,.2,.1,1);const b=new B;b.add(cyl(.006,.008,.3,4),['#7a9a4a',0,.8],{p:[0,.15,0],sw:.1});for(let i=0;i<6;i++)b.add(sph(1,6,4),['#ffffff',0,.7],{p:[sin(i*1.05)*.035,.31,cos(i*1.05)*.035],s:[.026,.01,.026],sw:.2});sparge(b,420,8.8,20,['#ffffff','#f2d24a','#d9504a','#b79ae0'],.7,1.3)}
  if(t==='oscuro'){sparge(ciuffo(.34,.022,5,.35),1100,10,24,['#3a3150','#4c4166','#2b2540'],.7,1.8);sparge(sasso(),700,9.4,22,['#5a5268','#443c56','#6d6378'],.05,.26,.1,1)}
  if(t==='abissi'){sparge(sasso(),900,6.4,22,['#b9a98a','#7e8f88','#d8c8a4','#5c7f86'],.04,.2,.1,1);sparge(ciuffo(.6,.03,6,.9),700,8,24,['#2f9a6a','#1f7a62','#a8b84a'],.6,1.7)}
  if(t==='robot'){sparge(sasso(),1100,8,24,['#b8683c','#9a4f2e','#d08a55','#7a4a38'],.04,.24,.1,1);const b=new B;b.add(cyl(.09,.09,.04,6),['#ffffff',.8,.5]).add(cyl(.05,.05,.12,8),['#ffffff',.8,.5],{p:[0,.05,0]});sparge(b,160,8.2,18,['#8a8f96','#a0603c'],.7,1.8,.02,2)}}
/* ───── scenari ───── */
const nebbia=(g,col,k=1)=>{const nb=new T.Mesh(new T.RingGeometry(5.2,34,60,8),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.t,c:{value:new T.Color(col)}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float uT;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float r=length(v);float f=n(v*.35+uT*.12)*.6+n(v*.9-uT*.1)*.4;gl_FragColor=vec4(c*.55,smoothstep(.35,.85,f)*.5*${k.toFixed(2)}*smoothstep(8.,11.,r)*smoothstep(34.,20.,r));}`}));nb.rotation.x=-PI/2;nb.position.y=-.55;g.add(nb);};
const SC={
 reale:(...a)=>mondoReale({terreno,intorno,smooth,nebbia})(...a),
 elfico(g,anim,mat,R){
  const h=(x,z)=>{const r=Math.hypot(x,z);return -.8+.1*sin(x*1.1)*sin(z*.9)*smooth(8,12,r)+smooth(14,42,r)*(4+3*sin(x*.19)*cos(z*.16))};
  g.add(new T.Mesh(terreno((c,x,y,z)=>{const r=Math.hypot(x,z);c.set('#3f7a2e').lerp(new T.Color('#1d4a2a'),.5+.5*sin(x*1.4+sin(z*1.1)*2)*sin(z*1.7));if(r<8.8)c.lerp(new T.Color('#8a9a5a'),.4)},h),mat));
  const b=new B,pi=['#cfc8ae',.05,.6],oro=['#f0c455',.95,.3],leg=['#6a4a30',0,.9],le2=['#4e3826',0,.9],fo=[['#4fa04a',0,.75,.05],['#79c455',0,.75,.07],['#2f7f4c',0,.75,.04],['#a8d860',0,.75,.08]];
  b.add(cyl(7.9,8.3,.4,64),pi,{p:[0,-.94,0]}).add(tor(7.7,.05,90,6),oro,{p:[0,-.73,0],r:[PI/2,0,0]}).add(tor(7,.03,90,6),oro,{p:[0,-.74,0],r:[PI/2,0,0]});
  // archi elfici
  for(let i=0;i<7;i++){const a=PI+(i-3)*.46,r=13.2,H=6.2+(i%2)*.9,w=1.9,x=sin(a)*r,z=cos(a)*r,cx=cos(a),cz=-sin(a),q=(u,y)=>[x+cx*u,y-1.3,z+cz*u];
   for(const k of[-1,1]){b.add(tap([q(k*w,0),q(k*w*1.02,H*.45),q(k*w*.72,H*.78),q(0,H*1.06)],t=>.24-.13*t,26,8),pi).add(tap([q(k*w*1.16,0),q(k*w*1.3,H*.4),q(k*w*1.05,H*.7),q(k*w*.5,H*.98),q(k*w*.42,H*1.14),q(k*w*.62,H*1.13)],t=>.075-.045*t,34,6),oro).add(cyl(.42,.5,.4,8),pi,{p:q(k*w*1.06,.12)})}
   b.add(oct(.2),['#d8ffb0',0,.4,2.2],{p:q(0,H*.86),s:[1,1.6,1]}).add(cone(.12,1.1,6),oro,{p:q(0,H*1.12+.4)})}
  // alberi giganti
  const albero=(x,z,H,s,f)=>{const y=h(x,z);b.add(tap([[x,y-.6,z],[x+.35*s,y+H*.3,z],[x-.2*s,y+H*.6,z+.3*s],[x+.1*s,y+H,z]],t=>(1.05-.75*t+.6*Math.pow(1-t,6))*s,22,10),f%2?leg:le2);b.ring(5,(a,i)=>b.add(tap([[x+sin(a)*.6*s,y+.9*s,z+cos(a)*.6*s],[x+sin(a)*1.5*s,y+.25*s,z+cos(a)*1.5*s],[x+sin(a+.2)*2.4*s,y-.3,z+cos(a+.2)*2.4*s]],[.36*s,.06],9,7),leg));
   for(let i=0;i<9;i++){const a=i*2.4,q=(1+(i%3)*.8)*s*1.15;b.add(sph(1,11,8),fo[(i+f)%4],{p:[x+sin(a)*q,y+H*(.82+.05*(i%5)),z+cos(a)*q],s:[(1.7+R()*.8)*s,(1+R()*.5)*s,(1.7+R()*.8)*s],sw:.35})}
   b.ring(4,(a,i)=>{const X=x+sin(a)*2.4*s,Z=z+cos(a)*2.4*s,Y=y+H*.8,l=1.2+i*.5;b.add(cyl(.012,.012,l,4),le2,{p:[X,Y-l/2,Z]}).add(sph(.14,10,8),['#fff0a0',0,.4,2.4],{p:[X,Y-l-.1,Z],s:[1,1.3,1]})})};
  for(const[x,z,H,s]of[[-15.5,-6,10,1.15],[16.5,-7,11,1.25],[-9,-20,13,1.5],[8,-21,12,1.4],[-22,-15,14,1.7],[23,-17,14,1.7],[-19,7,10,1.2],[20,6,11,1.25],[0,-28,16,1.9],[-15,19,11,1.3],[14,20,12,1.4],[1,24,13,1.5],[-25,22,14,1.6],[26,21,13,1.6],[-30,2,14,1.7],[31,3,14,1.7]])albero(x,z,H,s,Math.abs(x|0));
  // funghi luminosi, felci, fiori, pietre
  intorno(24,8.9,13,R,(x,z,a,i)=>{const y=h(x,z),s=.35+R()*.6,c=[['#ff7ac8',0,.5,.55],['#7ae8ff',0,.5,.6],['#ffd07a',0,.5,.5]][i%3];for(let k=0;k<3;k++){const X=x+(k-1)*.5*s,Z=z+((k*7)%3-1)*.35*s,H=(1.1-.3*k)*s;b.add(cyl(.07*s,.11*s,H,8),['#f3ead6',0,.6,.1],{p:[X,y+H/2,Z]}).add(sph(.38*s*(1-.2*k),14,8),c,{p:[X,y+H,Z],s:[1,.6,1]});for(let j=0;j<4;j++)b.add(sph(.05*s,6,4),['#ffffff',0,.5,.9],{p:[X+sin(j*1.7)*.22*s,y+H+.17*s,Z+cos(j*1.7)*.22*s]})}});
  intorno(46,8.7,17,R,(x,z,a,i)=>{const y=h(x,z),s=.6+R()*.7;for(let k=0;k<6;k++){const t=k*1.05;b.add(sph(1,7,5),fo[i%4],{p:[x+sin(t)*.3*s,y+.3*s,z+cos(t)*.3*s],r:[cos(t)*.9,0,-sin(t)*.9],s:[.09*s,.48*s,.03],sw:.4})}if(i%2)b.add(sph(.09,8,6),[['#ffffff','#ffd86b','#ff9ac8'][i%3],0,.5,.5],{p:[x,y+.62*s,z]})});
  intorno(12,10,18,R,(x,z)=>{const s=.4+R()*.8;b.add(sph(s,10,7),['#8a937e',0,.85],{p:[x,h(x,z)+s*.15,z],s:[1.2,.7,1]}).add(sph(s*.9,10,6),['#5f9a44',0,.9],{p:[x,h(x,z)+s*.34,z],s:[1.15,.55,.95]})});
  g.add(new T.Mesh(b.build(),mat));nebbia(g,'#a8d8b0',.5);
  // farfalle
  const f=new B;for(const k of[-1,1])f.add(sph(1,8,5),['#ffffff',0,.5,.5],{p:[k*.09,.02,0],r:[0,0,-k*.4],s:[.09,.012,.12]});const N=22,fa=new T.InstancedMesh(f.build(),mat,N),o=new T.Object3D;fa.frustumCulled=false;for(let i=0;i<N;i++)fa.setColorAt(i,new T.Color(['#ffd34a','#7ae0ff','#ff9ad8','#ffffff'][i%4]));g.add(fa);
  anim.push(t=>{for(let i=0;i<N;i++){const a=t*(.12+.02*(i%4))*(i%2?1:-1)+i*1.3,r=6.6+(i%5)*1.2;o.position.set(sin(a)*r,.6+(i%4)*.5+sin(t*1.7+i)*.4,cos(a)*r);o.rotation.set(.3,a+(i%2?PI/2:-PI/2),0);o.scale.set(.35+.65*Math.abs(sin(t*9+i)),1,1);o.updateMatrix();fa.setMatrixAt(i,o.matrix)}fa.instanceMatrix.needsUpdate=true});
  return{amb:'lucciole'}},
 oscuro(g,anim,mat,R){
  const h=(x,z)=>{const r=Math.hypot(x,z);return -.78-smooth(9.5,13,r)*(1.1)+smooth(15,40,r)*(3+2.5*sin(x*.21)*cos(z*.19))+.12*sin(x*1.3)*sin(z*1.1)*smooth(9,14,r)};
  g.add(new T.Mesh(terreno((c,x,y,z)=>{const r=Math.hypot(x,z);c.set(r<11?'#2c2638':'#241d31').lerp(new T.Color('#3b3350'),.5+.5*sin(x*2.1+z*1.7)*sin(z*2.6))},h),mat));
  const b=new B,st=['#4a4358',.05,.8],s2=['#363044',.05,.85],oro=['#a5803a',.9,.35],leg=['#1e1626',0,.9];
  b.add(cyl(9.2,9.6,.5,64),st,{p:[0,-1,0]}).add(cyl(7.7,8,.5,64),s2,{p:[0,-.88,0]}).add(tor(7.6,.05,80,6),oro,{p:[0,-.63,0],r:[PI/2,0,0]});
  // rovine gotiche
  for(let i=0;i<9;i++){const a=PI+(i-4)*.36,r=13.5,x=sin(a)*r,z=cos(a)*r,H=5.5+((i*37)%5)*.55,ro=i%4===2;const hh=ro?2.6:H;
   b.add(cyl(.42,.5,hh,10),st,{p:[x,hh/2-1.5,z]}).add(box(1.25,.4,1.25,.06),s2,{p:[x,-1.35,z]}).add(box(1.1,.3,1.1,.06),s2,{p:[x,hh-1.5,z]});b.ring(4,t=>b.add(cyl(.12,.12,hh,6),s2,{p:[x+sin(t)*.42,hh/2-1.5,z+cos(t)*.42]}));
   if(!ro){b.add(cone(.35,1.3,6),s2,{p:[x,hh-.7,z]});if(i<8&&(i+1)%4!==2){const a2=a+.36,x2=sin(a2)*r,z2=cos(a2)*r,m=[(x+x2)/2,H+.4,(z+z2)/2];b.add(tap([[x,H-2,z],[x*.8+x2*.2,H-.5,z*.8+z2*.2],m],[.26,.24],14,6),st).add(tap([[x2,H-2,z2],[x2*.8+x*.2,H-.5,z2*.8+z*.2],m],[.26,.24],14,6),st)}}}
  for(let i=0;i<9;i++){const a=(i-4)*.42,r=19+(i%3)*2.5,x=sin(a)*r,z=cos(a)*r,hh=3+((i*29)%7);b.add(cyl(.5,.62,hh,10),st,{p:[x,hh/2-1.5,z]}).add(box(1.4,.4,1.4,.06),s2,{p:[x,hh-1.4,z]}).add(cone(.4,1.4,6),s2,{p:[x,hh-.5,z]})}
  for(const[x,z,H]of[[24,31,18],[17,36,23],[-27,29,16],[-34,22,20]])b.add(cyl(1.7,2.3,H,12),leg,{p:[x,H/2-2,z]}).add(cone(2.3,5.5,12),['#1a1230',0,.9],{p:[x,H+.5,z]}).add(box(.4,.9,3.9,.02),['#ffb255',0,.5,2.6],{p:[x,H*.6,z]});
  // torri lontane
  for(const[x,z,H]of[[-25,-30,17],[-19,-34,22],[-29,-22,12],[24,-33,19],[31,-25,13]]){b.add(cyl(1.7,2.3,H,12),leg,{p:[x,H/2-2,z]}).add(cyl(2.3,1.9,1.4,12),leg,{p:[x,H-2,z]}).add(cone(2.3,5.5,12),['#1a1230',0,.9],{p:[x,H+1.3,z]});for(let k=0;k<4;k++)b.add(box(.35,.8,.1,.02),['#ffb255',0,.5,2.6],{p:[x*.94+(k%2-.5)*1.3,H*.35+k*2.1,z*.94+.3],r:[0,Math.atan2(-x,-z),0]})}
  // lapidi
  intorno(17,10.6,14.5,R,(x,z,a,i)=>{if(cos(a)>.55)return;const y=h(x,z);b.add(box(.75,1.1+R()*.5,.2,.09),i%2?st:s2,{p:[x,y+.45,z],r:[(R()-.5)*.25,a+(R()-.5)*.6,(R()-.5)*.25]});if(i%3===0)b.add(box(.14,.7,.14,.02),s2,{p:[x,y+1.4,z]}).add(box(.46,.14,.14,.02),s2,{p:[x,y+1.45,z]})});
  // candele e lanterne
  intorno(26,8.1,9,R,(x,z)=>{const H=.12+R()*.3;b.add(cyl(.07,.08,H,8),['#e8dcc0',0,.6,.12],{p:[x,-.72+H/2,z]}).add(cone(.035,.13,6),['#ffb050',0,.4,5],{p:[x,-.66+H,z],sw:.15})});
  // alberi secchi
  for(const[x,z,s]of[[-13,-4,1.3],[14,-3,1.15],[-15.5,4,1.5],[16,5,1.4],[12,-11,1]]){const y=h(x,z);b.add(tap([[x,y-.2,z],[x+.3*s,y+1.6*s,z],[x-.2*s,y+3*s,z+.2],[x+.2*s,y+4.6*s,z]],[.32*s,.05],20,7),leg);for(let i=0;i<9;i++){const a=i*2.4,k=y+(1.4+i*.32)*s;b.add(tap([[x+.1*s,k,z],[x+sin(a)*.8*s,k+.5*s,z+cos(a)*.8*s],[x+sin(a+.4)*1.6*s,k+.75*s,z+cos(a+.4)*1.6*s]],[.09*s,.012],10,5),leg)}}
  g.add(new T.Mesh(b.build(),mat));
  nebbia(g,'#7d6cc0');
  return{amb:'anime'}},
 abissi(g,anim,mat,R){
  const h=(x,z)=>{const r=Math.hypot(x,z);return -.8+.1*sin(x*1.6+z*.6)*smooth(6,9,r)+smooth(12,42,r)*(4+3*sin(x*.17+1)*cos(z*.2))+.4*sin(x*.5)*sin(z*.45)*smooth(9,14,r)};
  g.add(new T.Mesh(terreno((c,x,y,z)=>c.set('#7f8f80').lerp(new T.Color('#0d5a78'),smooth(6,24,Math.hypot(x,z))),h),mat));
  const b=new B,cor=['#ff6f6b','#ff9d4a','#c05be0','#ff5fa8','#ffd05a'],mar=['#d6d3c2',.05,.6],alg=['#1f8a5c',0,.6];
  for(let i=0;i<8;i++){const a=PI+(i-3.5)*.4,r=13,x=sin(a)*r,z=cos(a)*r,ro=[1,4,6].includes(i),H=ro?2+i*.2:6;b.add(lathe([[.75,0],[.75,.25],[.6,.35],[.52,.5],[.46,H-.4],[.6,H-.2],[.75,H]],14,false),mar,{p:[x,h(x,z)-.2,z]});b.ring(10,t=>b.add(cyl(.05,.05,H-.8,5),['#b9b8a6',.05,.7],{p:[x+sin(t)*.49,h(x,z)+H/2-.2,z+cos(t)*.49]}));if(!ro&&i<7&&![1,4,6].includes(i+1)){const a2=a+.4;b.add(box(5.4,.6,1.2,.08),mar,{p:[(x+sin(a2)*r)/2,h(x,z)+H+.05,(z+cos(a2)*r)/2],r:[0,a+.2,0]})}if(ro)b.add(cyl(.48,.5,2.6,14),mar,{p:[x*.86,h(x,z)+.35,z*.86],r:[PI/2,0,a+.8]})}
  // coralli
  intorno(38,7.4,15,R,(x,z,a,i)=>{if(cos(a)>.72&&Math.hypot(x,z)>8.5&&i%2)return;const y=h(x,z),c=[cor[i%5],0,.5,.12],s=.6+R()*.9;
   if(i%3===0)for(let k=0;k<7;k++){const t=k*.9,q=.25+R()*.4;b.add(tap([[x,y,z],[x+sin(t)*q*s*.6,y+.5*s,z+cos(t)*q*s*.6],[x+sin(t+.3)*q*s*1.3,y+(.8+R()*.6)*s,z+cos(t+.3)*q*s*1.3]],[.1*s,.045*s],10,7),c).add(sph(.055*s,7,5),['#fff0d8',0,.4,.5],{p:[x+sin(t+.3)*q*s*1.3,y+1.0*s,z+cos(t+.3)*q*s*1.3]})}
   else if(i%3===1)b.add(sph(.5*s,18,12),c,{p:[x,y+.15*s,z],s:[1,.75,1]}).add(tor(.3*s,.05*s,20,6),c,{p:[x,y+.45*s,z],r:[PI/2,0,0]});
   else for(let k=0;k<5;k++)b.add(cyl(.1*s,.075*s,(.5+R()*.7)*s,9),c,{p:[x+(R()-.5)*.6*s,y+.35*s,z+(R()-.5)*.6*s],r:[(R()-.5)*.3,0,(R()-.5)*.3]})});
  // alghe
  intorno(46,9.5,24,R,(x,z,a,i)=>{if(cos(a)>.6)return;const y=h(x,z),H=2+R()*4.5;b.add(tap([[x,y-.1,z],[x+.25,y+H*.35,z],[x-.2,y+H*.7,z+.1],[x+.1,y+H,z]],t=>.13*sin(Math.min(t*3+.3,1.57))*(1-t*.75),20,5),i%3?alg:['#8fae3a',0,.6],{s:1,sw:yy=>Math.max(0,yy-y)*1.1})});
  intorno(16,13,26,R,(x,z)=>b.add(ico(1+R()*1.6,1),['#3f6f72',0,.9],{p:[x,h(x,z)+.2,z],s:[1,.7+R()*.5,1]}));
  // forziere
  b.add(box(1.3,.7,.85,.06),['#6b3f22',0,.7],{p:[8.3,-.5,-6.2],r:[0,-.7,.08]}).add(box(1.35,.12,.9,.03),['#f0bd4e',.95,.3],{p:[8.3,-.3,-6.2],r:[0,-.7,.08]});for(let i=0;i<16;i++)b.add(cyl(.09,.09,.03,12),['#ffd35a',.95,.2,.25],{p:[8.3+(R()-.5)*1.1,-.06+R()*.12,-6.2+(R()-.5)*.8],r:[R(),R(),R()]});
  g.add(new T.Mesh(b.build(),mat));
  // pesci
  const f=new B;f.add(sph(.16,14,10),['#ffffff',.1,.35],{s:[.5,.8,1.5]}).add(cone(.13,.2,4),['#ffffff',.1,.4],{p:[0,0,-.3],r:[PI/2,0,0],s:[.25,1,1]}).add(sph(.022,6,5),['#0a0f14',0,.1],{p:[.07,.03,.14]}).add(sph(.022,6,5),['#0a0f14',0,.1],{p:[-.07,.03,.14]});
  const N=46,fi=new T.InstancedMesh(f.build(),mat,N),o=new T.Object3D;fi.frustumCulled=false;for(let i=0;i<N;i++)fi.setColorAt(i,new T.Color(['#ff8a3a','#ffd34a','#4ac8ff','#ff5f8a'][i%4]));g.add(fi);
  anim.push(t=>{for(let i=0;i<N;i++){const k=i%4,a=(t*(.09+.03*k)+i*.11+k*1.7)*(k%2?1:-1),r=10+k*2.3+sin(i*3.1)*1.1;o.position.set(sin(a)*r,1.6+k*1.1+sin(t*.8+i)*.25+(i%5)*.3,cos(a)*r);o.rotation.set(0,a+(k%2?PI/2:-PI/2)+sin(t*7+i)*.16,0);o.scale.setScalar(.8+(i%3)*.35);o.updateMatrix();fi.setMatrixAt(i,o.matrix)}fi.instanceMatrix.needsUpdate=true});
  // balena lontana
  const w=new B;w.add(tap([[0,0,4],[0,.1,2.5],[0,.1,0],[0,.2,-2.5],[0,.5,-4.6]],t=>.15+1.35*Math.pow(sin(Math.min(t*1.1+.12,1)*PI*.75),.8)*(1-t*.55),30,16),['#2f6f8e',0,.7]).add(sph(1,14,8),['#2f6f8e',0,.7],{p:[0,.6,-5.1],s:[1.7,.12,.6]});for(const k of[-1,1])w.add(sph(1,12,8),['#2f6f8e',0,.7],{p:[k*1.6,-.6,1.4],s:[1.1,.1,.4],r:[0,k*.5,-k*.4]});
  const ba=new T.Mesh(w.build(),mat);g.add(ba);anim.push(t=>{const a=t*.035+2.6;ba.position.set(sin(a)*27,8+sin(t*.2)*.8,cos(a)*27);ba.rotation.set(sin(t*.5)*.06,a+PI/2,0)});
  // raggi di luce
  const rm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uT:U.t},vertexShader:'varying vec2 u;varying float i;void main(){u=uv;i=float(gl_InstanceID);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying float i;uniform float uT;void main(){float a=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x)*u.y*smoothstep(0.,.35,u.y);gl_FragColor=vec4(vec3(.6,1.,.95)*a*.13*(.6+.4*sin(uT*.6+i*2.)),1.);}'});
  const ra=new T.InstancedMesh(new T.PlaneGeometry(2.4,18),rm,9);for(let i=0;i<9;i++){o.position.set(-14+i*3.6,7.5,-7-(i%3)*4);o.rotation.set(0,0,-.28+i*.03);o.scale.set(.6+(i%3)*.5,1,1);o.updateMatrix();ra.setMatrixAt(i,o.matrix)}ra.frustumCulled=false;g.add(ra);
  return{amb:'bolle'}},
 robot(g,anim,mat,R){
  const h=(x,z)=>{const r=Math.hypot(x,z),k=smooth(8,17,r);return -.8+k*(1.2*sin(x*.2+z*.12)+.9*sin(z*.27-x*.08)+.6)+smooth(18,44,r)*2.6+.05*sin((x*.8+z*.5+sin(x*.4))*5)*smooth(7,10,r)};
  g.add(new T.Mesh(terreno((c,x,y,z)=>c.set('#d98b4f').lerp(new T.Color('#a9552f'),smooth(.5,-.9,y-.2*sin(x*.4))*.7),h,130),mat));
  const b=new B,me=['#7c8188',.85,.45],rg=['#8a4b2c',.55,.7],sc=['#33373d',.7,.5],ro=['#b45f38',0,.9];
  b.add(cyl(7.6,8.1,.36,8),sc,{p:[0,-.93,0],r:[0,PI/8,0]}).add(cyl(7.2,7.3,.1,8),me,{p:[0,-.74,0],r:[0,PI/8,0]});b.ring(8,a=>b.add(box(.9,.05,.16,.02),['#35c8ff',0,.3,2.2],{p:[sin(a)*6.75,-.68,cos(a)*6.75],r:[0,a,0]}).add(cyl(.18,.24,.9,8),me,{p:[sin(a+.39)*7.5,-.5,cos(a+.39)*7.5]}).add(cyl(.12,.12,.14,8),['#ff8a1f',0,.4,3],{p:[sin(a+.39)*7.5,.02,cos(a+.39)*7.5]}));
  // gigante sepolto: testa, spalla e mano
  const T0=[-9,.4,-14];b.add(box(6.2,5.2,5.4,.9),me,{p:[T0[0],T0[1]+1.7,T0[2]],r:[-.12,.42,.2]}).add(box(5.1,1.1,.6,.25),sc,{p:[T0[0]+1.15,T0[1]+2.3,T0[2]+2.55],r:[-.12,.42,.2]}).add(sph(.55,18,12),['#ffb347',0,.3,3],{p:[T0[0]+2.35,T0[1]+2.65,T0[2]+2.35]}).add(sph(.5,18,12),['#1c1f24',.3,.2],{p:[T0[0]+.25,T0[1]+2.2,T0[2]+3.15]}).add(box(3,.4,.5,.12),rg,{p:[T0[0]+1.3,T0[1]+.55,T0[2]+2.65],r:[-.12,.42,.2]}).add(cyl(.12,.16,3.2,8),sc,{p:[T0[0]-1.6,T0[1]+5.4,T0[2]-.6],r:[0,0,.35]}).add(sph(.28,10,8),['#ff4b2b',0,.3,2.6],{p:[T0[0]-2.15,T0[1]+6.95,T0[2]-.6]}).add(box(5,.5,4.4,.2),rg,{p:[T0[0]-.35,T0[1]+4.35,T0[2]-.3],r:[-.12,.42,.2]});
  const H0=[10.5,-.6,-11.5];b.add(cyl(1.1,1.35,3,14),sc,{p:[H0[0],H0[1]+.6,H0[2]],r:[.1,0,-.2]}).add(box(3,2.3,1.2,.35),me,{p:[H0[0]+.4,H0[1]+3,H0[2]],r:[0,-.4,-.15]});for(let i=0;i<4;i++){const x=H0[0]-.75+i*.8;b.add(box(.6,1.6-.1*Math.abs(i-1.5),.7,.18),i%2?me:rg,{p:[x+.15,H0[1]+4.85,H0[2]+.1+i*.24],r:[.3+.1*i,-.4,-.1+.06*i]}).add(box(.52,1.2,.6,.18),sc,{p:[x+.25,H0[1]+5.95-.15*Math.abs(i-1.5),H0[2]+.55+i*.24],r:[.95,-.4,-.05]})}b.add(box(.65,1.7,.75,.2),me,{p:[H0[0]-1.4,H0[1]+3.1,H0[2]+.8],r:[.6,0,.8]});
  // rocce, mesas
  for(const[x,z,s,q]of[[-30,-27,7,9],[-20,-37,9,7],[27,-32,8,11],[37,-18,7,7],[4,-42,10,6],[-38,-8,7,8],[-34,16,8,6],[36,12,9,7]]){b.add(lathe([[s,-3],[s*.86,q*.35],[s*.7,q*.4],[s*.66,q*.95],[s*.6,q],[0,q]],9,false),ro,{p:[x,-1,z],r:[0,x,0],s:[1,1,.8]}).add(cyl(s*.72,s*.74,q*.08,9),['#d98552',0,.9],{p:[x,q*.62,z],r:[0,x,0],s:[1,1,.8]})}
  intorno(26,9.4,19,R,(x,z,a,i)=>{if(cos(a)>.7)return;const s=.3+R()*.8;b.add(ico(s,i%2),ro,{p:[x,h(x,z)+s*.2,z],r:[R()*3,R()*3,0],s:[1,.7,1]})});
  intorno(15,9,15,R,(x,z,a,i)=>{if(cos(a)>.65)return;const y=h(x,z);i%3===0?b.add(tor(.7,.17,26,8),rg,{p:[x,y+.2,z],r:[1.1+R(),R(),0]}):i%3===1?b.add(box(1.5,.12,.9,.03),me,{p:[x,y+.15,z],r:[R()*.6,a,R()*.5]}):b.add(cyl(.17,.17,1.8,10),rg,{p:[x,y+.35,z],r:[.9,a,.4]})});
  // pale eoliche
  const pal=[];for(const[x,z,H]of[[19,-22,9],[-18,-24,10.5],[25,-14,8]]){b.add(cyl(.13,.28,H,10),me,{p:[x,H/2-1,z]}).add(box(.6,.5,1.1,.1),sc,{p:[x,H-1,z]});pal.push([x,H-1,z+.75])}
  g.add(new T.Mesh(b.build(),mat));
  const pb=new B;pb.ring(3,a=>pb.add(box(.34,3.4,.07,.03),['#e8e4da',.3,.4],{p:[-sin(a)*1.8,cos(a)*1.8,0],r:[0,0,a]}));pb.add(sph(.3,12,10),['#ff8a1f',.4,.4]);const pg=pb.build(),pp=pal.map(p=>{const m=new T.Mesh(pg,mat);m.position.set(...p);g.add(m);return m});anim.push(t=>pp.forEach((m,i)=>m.rotation.z=t*(.6+.15*i)+i));
  // droni di passaggio
  const db=new B;db.add(box(.5,.18,.7,.07),['#f4f1ea',.3,.3]).add(sph(.1,10,8),['#35c8ff',0,.3,4],{p:[0,0,.36]});for(const x of[-1,1])for(const z of[-1,1])db.add(cyl(.22,.22,.03,18),['#2b3138',.6,.4],{p:[x*.42,.1,z*.42]}).add(cyl(.03,.03,.1,6),me,{p:[x*.42,.05,z*.42]});const dg=db.build(),dr=[0,1,2].map(i=>{const m=new T.Mesh(dg,mat);g.add(m);return m});anim.push(t=>dr.forEach((m,i)=>{const a=t*(.13+.04*i)+i*2.1,r=10.5+i*2.5;m.position.set(sin(a)*r,3.4+i*1.1+sin(t*1.3+i)*.2,cos(a)*r);m.rotation.set(.12,a+PI/2,.15)}));
  return{amb:'polvere'}}
};
export function mondo(t,ren){
  const d=M[t],g=new T.Group,anim=[],ST={oscuro:0,elfico:1,abissi:2,robot:3,reale:4}[t],mat=materiale({ns:1.6,tipo:2,stile:ST}),sky=cielo(d,t);g.add(sky);
  const mb=materiale({ns:2.2,tipo:1,stile:ST,glo:.7}),bd=new T.Mesh(scacchiera(d,t),mb);bd.receiveShadow=true;bd.castShadow=true;const inf=SC[t](g,anim,mat,rnd(77));
  g.children.forEach(m=>{if(m.material===mat)m.receiveShadow=true});g.add(bd,lettere(d));
  // luce d'ambiente ricavata dal cielo
  const es=new T.Scene,sk=cielo(d,t);es.add(sk);const lm=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshBasicMaterial({color:d.emi[1]}));lm.rotation.x=-PI/2;lm.position.y=-6;es.add(lm);
  for(const[p,c,s]of[[[0,26,6],'#ffffff',9],[[-24,12,14],d.luce[0],7],[[24,10,12],d.riemp[0],6]]){const q=new T.Mesh(new T.PlaneGeometry(s*1.8,s),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(3.4),side:T.DoubleSide}));q.position.set(...p);q.lookAt(0,0,0);es.add(q)}
  const pm=new T.PMREMGenerator(ren),rt=pm.fromScene(es,.02,.1,200);pm.dispose();mb.envMap=rt.texture;mb.envMapIntensity=d.env*.55;
  semina(g,mat,t,rnd(41));
  return{g,d,env:rt.texture,tick:t2=>anim.forEach(f=>f(t2)),amb:inf.amb,dispose(){rt.dispose();const s=new Set;g.traverse(o=>{o.geometry?.dispose();if(o.material&&!s.has(o.material)){s.add(o.material);o.material.map?.dispose();o.material.dispose()}o.isInstancedMesh&&o.dispose()})}}}
