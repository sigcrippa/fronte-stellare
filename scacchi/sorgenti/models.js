import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {dragoPezzo,PELLI} from './draghi.js';
import {elfico,scenaElfi} from './elfi.js';
import {reale,scenaReale} from './reale.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export class B{
  constructor(){this.l=[]}
  // mt: [colore, metallo, ruvidità, luce]
  add(g,mt,{p=[0,0,0],r=[0,0,0],s=1,sw=0}={}){
    g=g.clone();if(!g.index){const n=g.attributes.position.count,a=new Array(n);for(let i=0;i<n;i++)a[i]=i;g.setIndex(a)}
    for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
    const S=Array.isArray(s)?V(...s):V(s,s,s);
    g.applyMatrix4(new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),S));
    const n=g.attributes.position.count,c=new T.Color(mt[0]),C=new Float32Array(n*3),M=new Float32Array(n*4);
    for(let i=0;i<n;i++){C.set([c.r,c.g,c.b],i*3);M.set([mt[2]??.5,mt[1]??0,mt[3]??0,typeof sw==='function'?sw(g.attributes.position.getY(i),g.attributes.position.getX(i),g.attributes.position.getZ(i)):sw],i*4)}
    g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('aMat',new T.BufferAttribute(M,4));
    this.l.push(g);return this}
  unisci(g,{p=[0,0,0],r=[0,0,0],s=1}={}){g=g.clone();g.applyMatrix4(new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(s,s,s)));this.l.push(g);return this}
  ring(n,f){for(let i=0;i<n;i++)f(i/n*Math.PI*2,i);return this}
  build(){const g=mergeGeometries(this.l,false);g.computeBoundingSphere();this.l=[];return g}
}
export const sph=(r=1,a=20,b=14)=>new T.SphereGeometry(r,a,b),
 dome=(r=1,a=22,b=10,t=Math.PI/2)=>new T.SphereGeometry(r,a,b,0,Math.PI*2,0,t),
 cyl=(a,b,h,n=20)=>new T.CylinderGeometry(a,b,h,n),
 cone=(r,h,n=10)=>new T.ConeGeometry(r,h,n),
 box=(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)),
 tor=(R,r,a=28,b=8,arc=Math.PI*2)=>new T.TorusGeometry(R,r,b,a,arc),
 oct=(r=1)=>new T.OctahedronGeometry(r,0), ico=(r=1,d=0)=>new T.IcosahedronGeometry(r,d);
export function lathe(pts,seg=28,smooth=true){
  let v=pts.map(p=>new T.Vector2(Math.max(p[0],.0005),p[1]));
  if(smooth)v=new T.SplineCurve(v).getPoints(pts.length*4).map(p=>(p.x=Math.max(p.x,.0005),p));
  return new T.LatheGeometry(v,seg)}
export function cloak(pts,folds,amp,seg=48){ // veste con pieghe, più larghe in basso
  const g=lathe(pts,seg),a=g.attributes.position,y0=pts[0][1],y1=pts[pts.length-1][1];
  for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),t=1-(a.getY(i)-y0)/(y1-y0),k=1+Math.sin(Math.atan2(z,x)*folds)*amp*t*t;a.setX(i,x*k);a.setZ(i,z*k)}
  g.computeVertexNormals();return g}
export function tap(pts,rf,seg=24,rad=10){ // tubo che si assottiglia
  const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(c,seg,1,rad,false),a=g.attributes.position,v=V(0,0,0);
  const f=typeof rf==='function'?rf:(t=>rf[0]+(rf[1]-rf[0])*t);
  for(let i=0;i<=seg;i++){const o=c.getPointAt(i/seg),k=Math.max(f(i/seg),.001);
    for(let j=0;j<=rad;j++){const q=i*(rad+1)+j;v.fromBufferAttribute(a,q).sub(o).multiplyScalar(k).add(o);a.setXYZ(q,v.x,v.y,v.z)}}
  g.computeVertexNormals();return g}
const {sin,cos,PI}=Math;
export const base=(b,M,r=.37)=>{b.add(lathe([[0,0],[r,0],[r,.035],[r*.96,.06],[r*.88,.075],[r*.88,.1],[r*.8,.12],[0,.125]],36,false),M.base);b.add(tor(r*.9,.014,40,6),M.trim,{p:[0,.082,0],r:[PI/2,0,0]})};
export const eyes=(b,M,y,z,d,r,s=[1,1,.6])=>{for(const k of[-1,1])b.add(sph(r,10,8),M.glow,{p:[k*d,y,z],s})};
export const crown=(b,m,y,r,n,h,tilt=.18)=>{b.add(cyl(r*1.06,r,h*.4,24),m,{p:[0,y,0]});b.ring(n,a=>b.add(cone(r*.26,h,5),m,{p:[sin(a)*r,y+h*.6,cos(a)*r],r:[cos(a)*tilt,0,-sin(a)*tilt]}))};
/* ───────── REGNO OSCURO ───────── */
const oscuro={
 pal:{
  w:{base:['#b9b3a2',.15,.55],body:['#e9e1cd',.05,.6],cloth:['#9fb2c4',0,.85],trim:['#dfe7ee',.95,.25],dark:['#1a2430',.1,.8],glow:['#59d8ff',0,.4,3.2],metal:['#aebccb',.9,.32]},
  b:{base:['#1c1622',.4,.4],body:['#4b3c5a',.2,.5],cloth:['#3a1f4a',0,.8],trim:['#a8322a',.9,.3],dark:['#07050a',.1,.8],glow:['#ff3b1f',0,.4,3.4],metal:['#4a4152',.92,.3]}},
 p(b,M){base(b,M,.3);const os=M.body,sc=M.dark;
  for(const k of[-1,1])b.add(tap([[k*.075,.4,0],[k*.095,.27,.035],[k*.09,.14,-.01]],[.03,.024],10,7),os).add(sph(.034,8,6),os,{p:[k*.095,.27,.04]}).add(box(.075,.045,.13,.02),M.metal,{p:[k*.095,.145,.03]});
  b.add(sph(.085,12,8),os,{p:[0,.41,0],s:[1.15,.6,.8]}).add(cyl(.022,.026,.3,8),os,{p:[0,.53,-.02]});for(let i=0;i<4;i++)b.add(tor(.082+.014*Math.sin(i*1.05),.0125,20,6),os,{p:[0,.5+i*.042,.005],r:[PI/2+.12,0,0],s:[1.1,.82,1]});
  b.add(cloak([[.17,.3],[.15,.42],[.11,.47]],8,.2),M.cloth,{sw:y=>Math.max(0,.46-y)}).add(cloak([[.21,.2],[.17,.45],[.12,.66]],7,.14),M.cloth,{p:[0,0,-.075],s:[1,1,.5],sw:y=>Math.max(0,.6-y)*.6});
  b.add(sph(.105,18,14),os,{p:[0,.8,0],s:[.92,.95,1.05]}).add(box(.105,.075,.1,.03),os,{p:[0,.71,.045]});for(const k of[-1,1])b.add(sph(.034,10,8),sc,{p:[k*.042,.795,.082]}).add(sph(.017,8,6),M.glow,{p:[k*.042,.795,.108]}).add(sph(.055,10,8),M.metal,{p:[k*.135,.645,0],s:[1.1,.8,1.1]}).add(cone(.018,.09,5),M.trim,{p:[k*.155,.7,0],r:[0,0,-k*.5]});b.add(cone(.016,.035,4),sc,{p:[0,.755,.103]});for(let i=-2;i<=2;i++)b.add(box(.013,.028,.012,.003),['#fff8e6',0,.4],{p:[i*.018,.725,.096]});
  b.add(dome(.118,20,8,PI*.42),M.metal,{p:[0,.815,-.005]}).add(tor(.108,.012,22,6),M.trim,{p:[0,.848,-.004],r:[PI/2,0,0]}).add(cone(.022,.13,5),M.trim,{p:[0,.97,0]});
  b.add(tap([[.135,.63,0],[.2,.52,.05],[.19,.5,.17]],[.024,.02],10,7),os).add(tap([[-.135,.63,0],[-.2,.53,.06],[-.15,.5,.16]],[.024,.02],10,7),os);
  b.add(box(.038,.46,.012,.005),M.metal,{p:[.19,.77,.19],r:[.12,0,0]}).add(box(.012,.4,.016,.004),M.glow,{p:[.19,.77,.19],r:[.12,0,0]}).add(box(.12,.022,.03,.008),M.trim,{p:[.19,.54,.165]});
  b.add(cyl(.135,.135,.022,24),M.metal,{p:[-.15,.47,.2],r:[PI/2,0,0]}).add(tor(.133,.016,28,7),M.trim,{p:[-.15,.47,.205]}).add(sph(.036,12,8),M.glow,{p:[-.15,.47,.215],s:[1,1,.6]});for(let i=0;i<5;i++)b.add(cone(.014,.05,5),M.trim,{p:[-.15+.085*sin(i*1.257),.47+.085*cos(i*1.257),.222],r:[PI/2,0,0]})},
 r(b,M){base(b,M);
  b.add(lathe([[.3,.1],[.27,.2],[.235,.35],[.225,.7],[.24,.82],[.3,.9],[.31,.93],[.31,1.02],[.24,1.02],[.24,.96],[0,.96]],28,false),M.body);
  for(let k=0;k<5;k++)b.ring(9,(a,i)=>{const t=a+k*.35;if((i*7+k*3)%4)b.add(box(.1,.075,.04,.012),(i+k)%3?M.body:M.metal,{p:[sin(t)*.228,.27+k*.115,cos(t)*.228],r:[0,t,0]})});
  b.ring(7,a=>b.add(box(.12,.14,.07,.015),M.body,{p:[sin(a)*.275,1.07,cos(a)*.275],r:[0,a,0]}).add(cone(.03,.13,4),M.trim,{p:[sin(a)*.275,1.2,cos(a)*.275]}));
  b.ring(4,a=>b.add(box(.075,.17,.03,.03),M.glow,{p:[sin(a)*.232,.6,cos(a)*.232],r:[0,a,0]}).add(tor(.06,.014,16,6,PI),M.trim,{p:[sin(a)*.24,.67,cos(a)*.24],r:[0,a,0]}));
  b.add(sph(.13,14,10),M.glow,{p:[0,.98,0],s:[1,.45,1]});
  b.ring(8,(a,i)=>b.add(cone(.05,.3,6),M.glow,{p:[sin(a)*.09,1.08,cos(a)*.09],s:[1,.6+(i%3)*.35,1],sw:.5}))},
 n(b,M,c){base(b,M);dragoPezzo(b,PELLI.oscuro[c],'oscuro')},
 b(b,M){base(b,M,.34);
  b.add(cloak([[.29,.1],[.24,.28],[.16,.6],[.13,.82],[.16,.92],[.06,1]],11,.13),M.cloth,{sw:y=>Math.max(0,.4-y)*.7});
  b.add(box(.12,.62,.02,.01),M.trim,{p:[0,.5,.185],r:[-.18,0,0]}).add(tor(.145,.022,24,8),M.trim,{p:[0,.86,0],r:[PI/2,0,0]});
  b.add(sph(.12),M.dark,{p:[0,1.03,.035]}).add(lathe([[.13,.93],[.155,1.05],[.15,1.17],[.09,1.32],[.02,1.44],[0,1.45]],24),M.cloth,{p:[0,0,-.03]});
  for(const k of[-1,1])b.add(box(.025,.22,.02,.01),M.glow,{p:[k*.03,1.24,.09-.0],r:[-.35,0,k*.18]});eyes(b,M,1.04,.145,.045,.022);
  b.add(oct(.035),M.glow,{p:[0,1.5,-.03]});
  for(const k of[-1,1])b.add(tap([[k*.13,.88,0],[k*.24,.72,.06],[k*.22,.72,.2]],[.07,.045],12,8),M.cloth);
  b.add(cyl(.016,.02,1.25,8),M.metal,{p:[.24,.74,.22]}).add(sph(.062),M.glow,{p:[.24,1.45,.22]});
  for(const k of[-1,1])b.add(tap([[.24,1.33,.22],[.24+k*.1,1.4,.22],[.24+k*.08,1.52,.22],[.24+k*.02,1.57,.22]],[.022,.006],12,6),M.trim)},
 q(b,M){base(b,M);
  b.add(cloak([[.33,.1],[.28,.25],[.17,.55],[.1,.8],[.13,.95],[.15,1.05],[.07,1.13],[.045,1.2]],13,.15),M.cloth,{sw:y=>Math.max(0,.45-y)*.6});
  b.add(lathe([[.105,.76],[.11,.82],[.14,.95],[.155,1.04]],24),M.metal).add(oct(.04),M.glow,{p:[0,.98,.15]});
  b.add(sph(.1),M.body,{p:[0,1.28,.01],s:[.9,1.15,.95]});eyes(b,M,1.29,.1,.038,.018);
  b.add(cyl(.27,.13,.3,24),M.cloth,{p:[0,1.2,-.05],s:[1,1,.55]});
  b.add(tap([[0,1.35,-.04],[0,1.25,-.14],[0,1,-.19],[0,.72,-.24]],[.09,.03],16,8),M.dark,{sw:.15});
  b.add(cyl(.105,.095,.05,24),M.trim,{p:[0,1.38,0]});b.ring(9,(a,i)=>b.add(cone(.022,i%2?.17:.27,5),M.trim,{p:[sin(a)*.1,1.46+(i%2?0:.04),cos(a)*.1],r:[cos(a)*.3,0,-sin(a)*.3]}));
  b.add(oct(.035),M.glow,{p:[0,1.42,.11]});
  for(const k of[-1,1])b.add(tap([[k*.14,1.04,0],[k*.25,.9,.04],[k*.29,.95,.15]],[.045,.025],12,8),M.body).add(sph(.045,12,10),M.glow,{p:[k*.3,1.05,.17]}).add(tor(.075,.007,20,6),M.trim,{p:[k*.3,1.05,.17],r:[.9,k*.5,0]})},
 k(b,M){base(b,M,.39);
  b.add(cloak([[.34,.1],[.3,.25],[.24,.55],[.22,.72]],10,.12),M.cloth,{sw:y=>Math.max(0,.4-y)*.5});
  b.add(lathe([[.2,.62],[.22,.7],[.25,.9],[.23,1.02],[.1,1.1]],24),M.metal).add(box(.14,.42,.03,.01),M.trim,{p:[0,.48,.255],r:[-.13,0,0]}).add(oct(.055),M.glow,{p:[0,.9,.24]});
  b.add(cloak([[.36,.13],[.3,.6],[.25,1.02]],7,.08),M.trim[0]==='#dfe7ee'?['#4c7da6',0,.8]:['#5a1512',0,.8],{p:[0,0,-.08],s:[1,1,.8],sw:y=>Math.max(0,.6-y)*.4});
  for(const k of[-1,1]){b.add(dome(.14),M.metal,{p:[k*.25,.97,0],r:[0,0,-k*.35]}).add(tor(.135,.016,22,6),M.trim,{p:[k*.25,.97,0],r:[PI/2,k*.35,0]});for(let i=0;i<3;i++)b.add(cone(.028,.16,5),M.trim,{p:[k*(.26+i*.045),1.12-i*.035,0],r:[0,0,-k*(.2+i*.4)]});
   b.add(tap([[k*.27,.93,.02],[k*.27,.78,.16],[k*.05,.72,.3]],[.07,.05],14,8),M.metal)}
  b.add(sph(.13),M.metal,{p:[0,1.18,.01],s:[.95,1.12,1]}).add(box(.17,.045,.04,.015),M.dark,{p:[0,1.2,.12]}).add(box(.035,.16,.03,.01),M.trim,{p:[0,1.14,.145]});eyes(b,M,1.2,.142,.045,.019);
  crown(b,M.trim,1.32,.125,7,.17,.25);b.add(box(.035,.2,.035,.006),M.trim,{p:[0,1.52,0]}).add(box(.13,.035,.035,.006),M.trim,{p:[0,1.55,0]}).add(oct(.035),M.glow,{p:[0,1.55,.02]});
  b.add(box(.07,.62,.02,.008),M.metal,{p:[0,.4,.34]}).add(box(.02,.5,.026,.005),M.glow,{p:[0,.42,.34]}).add(box(.24,.035,.045,.012),M.trim,{p:[0,.72,.34]}).add(cyl(.02,.02,.14,10),M.dark,{p:[0,.8,.34]}).add(sph(.034,10,8),M.trim,{p:[0,.88,.34]})}
};
/* ───────── ABISSI ───────── */
const shell=(b,m,p,r,s)=>{for(let i=-3;i<=3;i++)b.add(tap([[0,0,0],[sin(i*.36)*.6,cos(i*.36)*.62,.12],[sin(i*.36)*.95,cos(i*.36)*.95,0]],t=>.06+.13*t,8,6),m,{p,r,s})};
const abissi={
 pal:{
  w:{base:['#e9dcc4',.1,.45],body:['#fbe6cf',.1,.28],skin:['#ff7557',.05,.35],cloth:['#ff9a6b',.05,.4],trim:['#f0bd4e',.95,.24],dark:['#3b2330',.1,.4],glow:['#ffd98a',0,.3,1.7],eye:['#17242e',.2,.08],fin:['#e8384f',.05,.35]},
  b:{base:['#14233f',.3,.35],body:['#23366e',.3,.25],skin:['#4a2f8f',.2,.3],cloth:['#1b2a5e',.25,.35],trim:['#2fb7b0',.85,.25],dark:['#070c1c',.2,.3],glow:['#22f0ff',0,.3,2.8],eye:['#22f0ff',.1,.1,2.4],fin:['#8a3df0',.1,.3,.35]}},
 p(b,M){base(b,M,.3);
  b.ring(5,(a,i)=>b.add(tap([[sin(a)*.05,.1,cos(a)*.05],[sin(a)*.1,.2,cos(a)*.1],[sin(a)*(.14+.03*(i%2)),.3,cos(a)*.14]],[.035,.018],10,6),M.fin).add(sph(.024,8,6),M.glow,{p:[sin(a)*(.14+.03*(i%2)),.31,cos(a)*.14]}));
  const y=.6;b.add(sph(.215,26,18),M.skin,{p:[0,y,0],s:[1,.95,1]}).add(sph(.2,20,14),M.body,{p:[0,y-.035,.03],s:[.98,.9,1]});
  for(let i=0;i<34;i++){const h=1-2*(i+.5)/34,a=i*2.4,r=Math.sqrt(1-h*h);if(cos(a)*r>.72)continue;b.add(cone(.02,.09,5),M.trim,{p:[sin(a)*r*.235,y+h*.225,cos(a)*r*.235],r:[Math.acos(h)*cos(a),0,-Math.acos(h)*sin(a)]})}
  for(const k of[-1,1])b.add(sph(.062,14,10),['#ffffff',0,.15],{p:[k*.1,y+.06,.165]}).add(sph(.036,10,8),M.eye,{p:[k*.11,y+.065,.212]}).add(sph(.085,12,8),M.fin,{p:[k*.25,y-.02,-.02],s:[.9,.65,.2],r:[0,k*.7,k*.4],sw:.3});
  b.add(tor(.035,.016,16,8),M.fin,{p:[0,y-.045,.215]}).add(sph(.1,12,8),M.fin,{p:[0,y+.02,-.28],s:[.18,1,.8],sw:.35}).add(sph(.09,12,8),M.fin,{p:[0,y+.23,-.05],s:[.15,.75,1],sw:.2})},
 r(b,M){base(b,M);
  b.add(lathe([[.3,.1],[.27,.18],[.21,.35],[.2,.6],[.22,.76],[.29,.86],[.3,.94],[.23,.95],[.22,.9],[0,.9]],28),M.body);
  b.add(tap(Array.from({length:22},(_,i)=>{const t=i/21,a=t*PI*5;return[sin(a)*(.27-.055*sin(t*PI)),.16+t*.66,cos(a)*(.27-.055*sin(t*PI))]}),[.045,.026],90,8),M.skin);
  b.ring(6,a=>shell(b,M.trim,[sin(a)*.26,.93,cos(a)*.26],[0,a,0],.17));
  b.ring(4,a=>b.add(sph(.055,14,10),M.glow,{p:[sin(a+.6)*.195,.56,cos(a+.6)*.195],s:[1,1.2,1]}).add(tor(.064,.016,18,6),M.trim,{p:[sin(a+.6)*.207,.56,cos(a+.6)*.207],r:[0,a+.6,0],s:[1,1.2,1]}));
  b.ring(5,(a,i)=>{const x=sin(a)*.27,z=cos(a)*.27;b.add(tap([[x,.1,z],[x*1.08,.22,z*1.08],[x*1.2,.3+.05*(i%2),z*1.1]],[.03,.015],8,6),M.fin).add(tap([[x*1.05,.19,z*1.05],[x*.95+.05,.3,z*1.1]],[.02,.012],6,6),M.fin)});
  b.add(sph(.12,18,14),M.glow,{p:[0,1.0,0]})},
 n(b,M){base(b,M);
  const S=[[.0,.2,.16],[0,.13,.1],[0,.16,-.02],[0,.3,-.06],[0,.5,.04],[0,.72,.03],[0,.9,-.06],[0,1.04,0]];
  b.add(tap(S,t=>.03+.135*Math.pow(sin(Math.min(t*1.25,1)*PI*.62),1.5)-.05*Math.max(0,t-.75)*4*.8,54,14),M.skin);
  for(let i=0;i<13;i++){const t=.22+i*.055,c=new T.CatmullRomCurve3(S.map(p=>V(...p))),q=c.getPointAt(Math.min(t,1)),tg=c.getTangentAt(Math.min(t,1)),r=.032+.135*Math.pow(sin(Math.min(t*1.25,1)*PI*.62),1.5)-.05*Math.max(0,t-.75)*3.2;b.add(tor(r,.013,20,6),M.trim,{p:q.toArray(),r:[PI/2-Math.atan2(tg.z,tg.y)*-1,0,0]})}
  b.add(sph(.115,18,14),M.skin,{p:[0,1.08,.04],s:[.85,1,1.1]}).add(tap([[0,1.07,.1],[0,1.03,.22],[0,1,.34]],t=>.062-.03*t+(t>.85?.014:0),14,10),M.skin).add(tor(.034,.012,14,6),M.trim,{p:[0,.998,.345]});
  for(const k of[-1,1])b.add(sph(.043,12,10),['#ffffff',0,.15],{p:[k*.085,1.11,.09]}).add(sph(.026,10,8),M.eye,{p:[k*.112,1.112,.102]}).add(sph(.09,12,8),M.fin,{p:[k*.12,.96,-.05],s:[.16,.9,.7],r:[0,-k*.5,k*.3],sw:.25});
  for(let i=0;i<6;i++)b.add(cone(.035,.17-.012*i,5),M.fin,{p:[0,1.22-i*.075,-.05-i*.032],r:[-.5-i*.28,0,0],sw:.12});
  b.add(sph(.16,14,10),M.fin,{p:[0,.58,-.15],s:[.12,1,.75],sw:.35});b.ring(4,a=>b.add(sph(.03,8,6),M.glow,{p:[sin(a+.7)*.24,.15,cos(a+.7)*.24]}))},
 b(b,M){base(b,M,.34);
  const y=1.05,J=[...M.skin];
  b.add(lathe([[0,.36],[.06,.33],[.14,.22],[.21,.08],[.235,-.02],[.21,-.05],[.16,-.02],[0,.03]],30),J,{p:[0,y,0]}).add(sph(.1,16,12),M.glow,{p:[0,y+.1,0],s:[1,.9,1]}).add(tor(.225,.022,36,8),M.glow,{p:[0,y-.03,0],r:[PI/2,0,0]});
  b.add(cone(.04,.14,8),M.trim,{p:[0,y+.42,0]}).add(sph(.03,10,8),M.glow,{p:[0,y+.51,0]});
  b.ring(8,a=>b.add(sph(.028,8,6),M.trim,{p:[sin(a)*.17,y+.17,cos(a)*.17]}));
  b.ring(9,(a,i)=>{const r=.18,f=i%2?.09:.16;b.add(tap([[sin(a)*r,y-.03,cos(a)*r],[sin(a+.3)*(r+.05),y-.28,cos(a+.3)*(r+.05)],[sin(a-.1)*(r-.02),y-.55,cos(a-.1)*(r-.02)],[sin(a+.2)*(r+f*.5),y-.8-.05*(i%3),cos(a+.2)*(r+f*.5)]],[.024,.007],22,6),i%3?M.fin:M.glow,{sw:h=>Math.max(0,(y-h))*.75})});
  b.ring(4,a=>b.add(tap([[sin(a)*.06,y,cos(a)*.06],[sin(a)*.1,y-.2,cos(a)*.1],[sin(a)*.05,y-.4,cos(a)*.05],[0,y-.85,0]],[.055,.03],20,8),M.body,{sw:h=>Math.max(0,(y-h))*.25}));eyes(b,{glow:M.eye},y+.09,.2,.075,.034,[1,1.3,.6])},
 q(b,M){base(b,M);
  b.ring(8,(a,i)=>{const s=i%2?1:.85,c=(r,y,o=0)=>[sin(a+o)*r,y,cos(a+o)*r];b.add(tap([c(.06,.62),c(.17,.5),c(.24*s,.27),c(.34*s,.15,.12),c(.41*s,.22,.3),c(.37*s,.33,.42),c(.31*s,.3,.45)],[.085,.012],34,8),M.skin,{sw:h=>.05});
   for(let j=0;j<4;j++)b.add(sph(.018,7,5),M.glow,{p:c((.2+j*.05)*s,.43-j*.075,.02*j)})});
  b.add(lathe([[.1,.55],[.15,.65],[.14,.78],[.2,.95],[.25,1.13],[.2,1.32],[.09,1.41],[0,1.43]],28),M.skin,{p:[0,0,-.03],s:[1,1,.95]});
  for(const k of[-1,1])b.add(sph(.072,14,10),['#ffffff',0,.12],{p:[k*.1,.86,.13]}).add(sph(.044,12,8),M.eye,{p:[k*.112,.86,.185]}).add(box(.13,.025,.05,.012),M.skin,{p:[k*.1,.945,.17],r:[0,0,k*.3]});
  b.ring(7,(a,i)=>b.add(sph(.03,8,6),M.fin,{p:[sin(a)*.235,1.08+.07*(i%3),cos(a)*.225-.03]}));
  crown(b,M.trim,1.4,.12,8,.2,.3);b.ring(8,a=>b.add(sph(.022,8,6),M.glow,{p:[sin(a)*.155,1.64,cos(a)*.155]}));b.add(sph(.075,14,10),M.body,{p:[0,1.47,0]})},
 k(b,M){base(b,M,.39);
  b.add(tap(Array.from({length:16},(_,i)=>{const t=i/15,a=.5+t*PI*2.6;return[sin(a)*(.02+.27*(1-t)),.14+.02+t*.5,cos(a)*(.02+.27*(1-t))]}),t=>.05+.115*Math.min(1,t*1.4),50,12),M.cloth);
  for(const k of[-1,1])b.add(sph(.12,12,8),M.fin,{p:[.26,.24,.27],s:[.45,1,.15],r:[-.5,.6,k*.7],sw:.12});
  b.add(lathe([[.14,.6],[.17,.7],[.2,.86],[.21,.96],[.1,1.04]],24),M.body,{s:[1,1,.8]}).add(tor(.155,.03,26,8),M.trim,{p:[0,.65,0],r:[PI/2,0,0],s:[1,.9,1]}).add(sph(.05,12,8),M.glow,{p:[0,.65,.155]});
  for(const k of[-1,1])shell(b,M.trim,[k*.22,.93,0],[0,0,-k*1.1],.13);
  b.add(tap([[.2,.93,0],[.33,.8,.05],[.33,.86,.2]],[.06,.042],14,8),M.body).add(tap([[-.2,.93,0],[-.31,.76,.03],[-.2,.66,.15]],[.06,.042],14,8),M.body);
  b.add(sph(.115),M.body,{p:[0,1.16,.01],s:[.95,1.1,1]});eyes(b,{glow:M.eye},1.18,.115,.045,.018);
  for(let i=-3;i<=3;i++)b.add(tap([[i*.028,1.11,.1],[i*.045,1,.17],[i*.03,.86-.03*(3-Math.abs(i)),.16]],[.032,.008],12,6),M.fin,{sw:.12});
  b.add(tap([[0,1.27,-.03],[0,1.2,-.14],[0,.95,-.19],[0,.75,-.2]],[.1,.02],16,8),M.fin,{sw:.2});
  crown(b,M.trim,1.27,.115,6,.2,.28);b.add(box(.034,.18,.034,.01),M.trim,{p:[0,1.46,0]}).add(box(.12,.034,.034,.01),M.trim,{p:[0,1.48,0]}).add(sph(.035,10,8),M.glow,{p:[0,1.33,.125]});
  b.add(cyl(.018,.018,1.35,8),M.trim,{p:[.33,.8,.22]});for(const k of[-1,0,1])b.add(tap([[.33,1.4,.22],[.33+k*.09,1.45,.22],[.33+k*.095,1.62+(k?0:.07),.22]],[.018,.016],10,6),M.trim).add(cone(.034,.1,4),M.glow,{p:[.33+k*.095,1.66+(k?0:.07),.22]})}
};
/* ───────── DESERTO DEI ROBOT ───────── */
const robot={
 pal:{
  w:{base:['#cfd3d6',.6,.35],body:['#f4f1ea',.25,.28],trim:['#ff8a1f',.35,.35],dark:['#2b3138',.7,.4],glow:['#35c8ff',0,.3,3],metal:['#aab2ba',.95,.25],black:['#101418',.3,.15]},
  b:{base:['#23262c',.75,.35],body:['#343a45',.75,.32],trim:['#c4282d',.5,.35],dark:['#101216',.7,.4],glow:['#ff2f45',0,.3,3.4],metal:['#6b7078',.95,.28],black:['#08090b',.3,.12]}},
 p(b,M){base(b,M,.3);
  b.add(tor(.105,.05,30,12),M.dark,{p:[0,.27,0],r:[0,PI/2,0]}).add(cyl(.07,.07,.09,18),M.metal,{p:[0,.27,0],r:[0,0,PI/2]}).add(cyl(.035,.035,.1,14),M.glow,{p:[0,.27,0],r:[0,0,PI/2]});
  for(const k of[-1,1])b.add(box(.035,.24,.07,.015),M.metal,{p:[k*.085,.35,0]}).add(box(.05,.17,.06,.02),M.trim,{p:[k*.175,.5,.03],r:[-.5,0,k*.12]}).add(sph(.034,10,8),M.dark,{p:[k*.185,.41,.09]});
  b.add(box(.27,.2,.22,.05),M.body,{p:[0,.53,0]}).add(box(.12,.05,.02,.01),M.glow,{p:[0,.53,.112]}).add(cyl(.045,.055,.06,14),M.dark,{p:[0,.65,0]});
  b.add(box(.31,.2,.23,.055),M.body,{p:[0,.77,0]}).add(box(.33,.04,.18,.015),M.trim,{p:[0,.86,0]}).add(box(.26,.12,.03,.03),M.black,{p:[0,.765,.11]});
  for(const k of[-1,1])b.add(cyl(.032,.032,.02,14),M.glow,{p:[k*.062,.77,.127],r:[PI/2,0,0]}).add(cyl(.035,.035,.03,12),M.metal,{p:[k*.165,.77,0],r:[0,0,PI/2]});
  b.add(cyl(.009,.009,.1,6),M.metal,{p:[0,.92,0]}).add(box(.2,.012,.035,.005),M.trim,{p:[0,.975,0],r:[0,.6,0]}).add(sph(.02,8,6),M.glow,{p:[0,.985,0]})},
 r(b,M){base(b,M,.38);
  for(const k of[-1,1]){b.add(box(.13,.17,.56,.07),M.dark,{p:[k*.23,.2,0]});for(let i=0;i<4;i++)b.add(cyl(.058,.058,.15,14),M.metal,{p:[k*.23,.18,-.19+i*.127],r:[0,0,PI/2]});for(let i=0;i<7;i++)b.add(box(.145,.02,.04,.006),M.metal,{p:[k*.23,.285,-.21+i*.07]})}
  b.add(box(.36,.2,.46,.05),M.body,{p:[0,.33,0]}).add(cyl(.17,.2,.1,24),M.metal,{p:[0,.47,0]}).add(box(.44,.32,.42,.05),M.body,{p:[0,.67,0]}).add(box(.46,.06,.44,.02),M.trim,{p:[0,.58,0]}).add(box(.3,.07,.03,.02),M.glow,{p:[0,.72,.215]});
  b.add(box(.2,.04,.02,.01),M.glow,{p:[0,.7,-.215]});
  for(const k of[-1,1])b.add(cyl(.05,.06,.34,16),M.metal,{p:[k*.13,.66,.32],r:[PI/2,0,0]}).add(cyl(.064,.064,.07,16),M.trim,{p:[k*.13,.66,.47],r:[PI/2,0,0]}).add(cyl(.035,.035,.075,12),M.black,{p:[k*.13,.66,.472],r:[PI/2,0,0]});
  b.add(box(.5,.07,.48,.02),M.metal,{p:[0,.86,0]});for(const x of[-1,0,1])for(const z of[-1,0,1])if(x||z)b.add(box(.12,.13,.11,.018),x&&z?M.trim:M.body,{p:[x*.19,.95,z*.18]});
  b.add(cyl(.05,.07,.1,14),M.glow,{p:[0,.93,0]})},
 n(b,M){base(b,M);
  b.add(box(.34,.2,.4,.07),M.dark,{p:[0,.2,-.03]}).add(box(.3,.26,.26,.05),M.body,{p:[0,.36,.02],r:[-.2,0,0]}).add(sph(.055,14,10),M.glow,{p:[0,.38,.155]}).add(tor(.066,.014,20,6),M.trim,{p:[0,.38,.15]});
  for(let i=0;i<5;i++)b.add(box(.23-.012*i,.1,.24-.012*i,.03),i%2?M.body:M.metal,{p:[0,.52+i*.092,-.07+.022*i],r:[.12+.03*i,0,0]});
  for(const k of[-1,1])b.add(cyl(.02,.02,.48,10),M.metal,{p:[k*.135,.62,.02],r:[.1,0,0]}).add(cyl(.03,.03,.2,10),M.trim,{p:[k*.135,.5,.03],r:[.1,0,0]});
  b.add(box(.23,.23,.3,.05),M.body,{p:[0,1.02,.07],r:[.35,0,0]}).add(box(.18,.17,.26,.045),M.body,{p:[0,.9,.27],r:[.6,0,0]}).add(box(.19,.06,.1,.02),M.dark,{p:[0,.81,.36],r:[.6,0,0]}).add(box(.13,.05,.3,.02),M.metal,{p:[0,.82,.2],r:[.6,0,0]}).add(box(.05,.03,.42,.01),M.trim,{p:[0,1.08,.19],r:[.5,0,0]});
  for(const k of[-1,1])b.add(box(.02,.05,.12,.01),M.glow,{p:[k*.118,1.04,.13],r:[.35,0,0]}).add(box(.05,.2,.07,.02),M.trim,{p:[k*.085,1.21,-.02],r:[-.25,0,-k*.15]}).add(cyl(.05,.05,.03,14),M.metal,{p:[k*.12,.93,.03],r:[0,0,PI/2]});
  for(let i=0;i<7;i++)b.add(box(.03,.2-.012*i,.08,.01),i%2?M.trim:M.glow,{p:[0,1.18-i*.105,-.13-.045*sin(i*.55)],r:[-.7-.06*i,0,0]});
  for(const k of[-1,1])b.add(cyl(.05,.07,.14,12),M.metal,{p:[k*.12,.24,-.26],r:[1.3,0,0]}).add(cyl(.045,.045,.03,12),M.glow,{p:[k*.12,.22,-.33],r:[1.3,0,0]})},
 b(b,M){base(b,M,.34);
  b.add(cone(.09,.2,16),M.glow,{p:[0,.24,0],r:[PI,0,0]}).add(tor(.12,.02,26,8),M.metal,{p:[0,.36,0],r:[PI/2,0,0]});
  b.add(lathe([[.05,.32],[.15,.42],[.19,.56],[.15,.8],[.1,.93]],26),M.body);b.ring(3,a=>b.add(box(.04,.4,.05,.015),M.trim,{p:[sin(a)*.17,.62,cos(a)*.17],r:[cos(a)*.15,a*0,-sin(a)*.15]}));
  b.add(cyl(.08,.08,.06,16),M.dark,{p:[0,.95,0]}).add(lathe([[.1,.97],[.145,1.05],[.14,1.17],[.08,1.32],[.015,1.43],[0,1.44]],26),M.body).add(box(.2,.045,.08,.02),M.black,{p:[0,1.09,.105]}).add(box(.14,.018,.02,.008),M.glow,{p:[0,1.09,.147]});
  b.add(box(.02,.26,.03,.008),M.glow,{p:[.045,1.28,.075],r:[-.35,0,.5]}).add(sph(.03,10,8),M.glow,{p:[0,1.47,0]});
  b.add(tor(.26,.014,48,8),M.metal,{p:[0,1.2,0],r:[PI/2-.25,0,0]});b.ring(4,a=>b.add(sph(.032,10,8),M.glow,{p:[sin(a)*.26,1.2-cos(a)*.26*.25,cos(a)*.252]}));
  for(const k of[-1,1])b.add(sph(.055,12,10),M.metal,{p:[k*.19,.82,0]}).add(box(.05,.26,.06,.02),M.body,{p:[k*.225,.67,.03],r:[-.2,0,k*.1]}).add(cone(.04,.13,8),M.trim,{p:[k*.24,.5,.06],r:[PI-.2,0,0]})},
 q(b,M){base(b,M);
  b.ring(8,(a,i)=>b.add(box(.13,.46,.03,.014),i%2?M.body:M.trim,{p:[sin(a)*.2,.35,cos(a)*.2],r:[-cos(a)*.35,0,sin(a)*.35]}).add(box(.02,.36,.02,.008),M.glow,{p:[sin(a+.39)*.205,.34,cos(a+.39)*.205],r:[-cos(a+.39)*.35,0,sin(a+.39)*.35]}));
  b.add(lathe([[.16,.2],[.12,.5],[.075,.68],[.085,.74],[.14,.9],[.15,1],[.06,1.08],[.045,1.14]],26),M.metal).add(lathe([[.09,.73],[.15,.9],[.158,.99],[.1,1.06]],26),M.body).add(cyl(.045,.045,.03,20),M.glow,{p:[0,.92,.15],r:[PI/2,0,0]});
  b.add(sph(.105,22,16),M.body,{p:[0,1.24,0],s:[.9,1.15,1]}).add(sph(.09,18,12),M.black,{p:[0,1.235,.035],s:[.85,.75,.9]}).add(box(.12,.018,.02,.008),M.glow,{p:[0,1.25,.115]});
  for(let i=-3;i<=3;i++)b.add(box(.026,.3-.045*Math.abs(i),.045,.01),i%2?M.trim:M.metal,{p:[sin(i*.34)*.17,1.26+cos(i*.34)*.19,-.045],r:[0,0,-i*.34]}).add(oct(.022),M.glow,{p:[sin(i*.34)*(.33-.022*Math.abs(i)),1.26+cos(i*.34)*(.35-.022*Math.abs(i)),-.045]});
  for(const k of[-1,1])b.add(sph(.065,14,10),M.trim,{p:[k*.185,1,0]}).add(cyl(.03,.035,.2,12),M.metal,{p:[k*.23,.88,.02],r:[-.1,0,k*.3]}).add(box(.075,.24,.085,.03),M.body,{p:[k*.265,.7,.07],r:[-.4,0,k*.1]}).add(sph(.035,10,8),M.glow,{p:[k*.275,.58,.13]})},
 k(b,M){base(b,M,.39);
  for(const k of[-1,1])b.add(box(.17,.13,.28,.04),M.dark,{p:[k*.15,.18,.02]}).add(box(.14,.25,.16,.04),M.body,{p:[k*.15,.36,0]}).add(box(.15,.05,.17,.015),M.trim,{p:[k*.15,.33,.01]}).add(sph(.07,12,10),M.metal,{p:[k*.14,.5,0]});
  b.add(box(.3,.12,.2,.04),M.dark,{p:[0,.54,0]}).add(box(.42,.36,.3,.07),M.body,{p:[0,.79,0]}).add(box(.3,.1,.32,.03),M.trim,{p:[0,.91,0]}).add(cyl(.08,.08,.04,24),M.glow,{p:[0,.77,.15],r:[PI/2,0,0]}).add(tor(.09,.02,24,8),M.metal,{p:[0,.77,.155]}).add(box(.24,.22,.12,.03),M.metal,{p:[0,.82,-.18]});
  for(const k of[-1,1])b.add(cyl(.035,.05,.14,12),M.dark,{p:[k*.08,.98,-.2]}).add(cyl(.03,.03,.02,12),M.glow,{p:[k*.08,1.05,-.2]}).add(sph(.135,18,14),M.body,{p:[k*.31,.93,0],s:[1,.9,1.05]}).add(tor(.125,.02,24,6),M.trim,{p:[k*.32,.93,0],r:[0,PI/2,0]}).add(cyl(.045,.045,.18,12),M.metal,{p:[k*.35,.77,.02]}).add(box(.13,.26,.16,.04),M.body,{p:[k*.36,.6,.08],r:[-.3,0,0]}).add(box(.12,.1,.13,.03),M.dark,{p:[k*.36,.46,.14]}).add(box(.02,.16,.03,.006),M.glow,{p:[k*.43,.62,.09],r:[-.3,0,0]});
  b.add(box(.2,.19,.2,.045),M.body,{p:[0,1.12,.02]}).add(box(.17,.05,.03,.015),M.black,{p:[0,1.14,.118]}).add(box(.13,.022,.02,.008),M.glow,{p:[0,1.14,.132]}).add(box(.12,.04,.05,.01),M.metal,{p:[0,1.055,.11]});
  b.add(box(.24,.045,.24,.015),M.trim,{p:[0,1.23,.02]});for(const x of[-1,1])for(const z of[-1,1])b.add(cone(.032,.15,4),M.trim,{p:[x*.095,1.32,.02+z*.095]});b.add(box(.036,.24,.036,.008),M.metal,{p:[0,1.37,.02]}).add(box(.14,.036,.036,.008),M.metal,{p:[0,1.4,.02]}).add(oct(.034),M.glow,{p:[0,1.4,.03]})}
};
export const REGNI={reale,oscuro,elfico,abissi,robot};
export function pezzi(t){const R=REGNI[t],o={};for(const c of'wb')for(const k of'prnbqk'){const b=new B;R[k](b,R.pal[c],c);o[c+k]=b.build()}return o}
/* ───────── oggetti di scena per le catture ───────── */
export function oggetti(t){const o={};let b;
 if(t==='oscuro'){
  b=new B;b.add(box(.34,2.4,.07,.03),['#8d93a8',.95,.2],{p:[0,1.5,0]}).add(cone(.24,.5,4),['#8d93a8',.95,.2],{p:[0,.1,0],r:[PI,PI/4,0],s:[1,1,.22]}).add(box(.08,2.1,.09,.02),['#ff3b1f',0,.4,3],{p:[0,1.5,0]}).add(box(1.05,.13,.17,.05),['#a8322a',.9,.3],{p:[0,2.75,0]}).add(cyl(.07,.07,.6,12),['#150d10',.2,.7],{p:[0,3.1,0]}).add(sph(.13),['#a8322a',.9,.3],{p:[0,3.45,0]});for(const k of[-1,1])b.add(cone(.09,.35,5),['#a8322a',.9,.3],{p:[k*.62,2.82,0],r:[0,0,-k*1.2]});o.spada=b.build();
  b=new B;b.add(box(.07,.5,.018,.008),['#c9d2e4',.95,.18],{p:[0,0,0]}).add(cone(.05,.16,4),['#c9d2e4',.95,.18],{p:[0,-.32,0],r:[PI,PI/4,0],s:[1,1,.25]}).add(box(.17,.03,.04,.01),['#c08bff',0,.4,2.6],{p:[0,.26,0]}).add(cyl(.016,.016,.14,8),['#1a1020',.2,.6],{p:[0,.34,0]});o.lama=b.build();
  b=new B;b.add(sph(.12,16,12),['#efe6cf',0,.6],{s:[.95,1,1.05]}).add(box(.12,.08,.1,.03),['#efe6cf',0,.6],{p:[0,-.1,.05]});for(const k of[-1,1])b.add(sph(.036,10,8),['#c26bff',0,.4,4],{p:[k*.045,0,.1]});o.teschio=b.build()}
 if(t==='abissi'){
  const g=['#5b7894',.1,.35],w=['#dfe9ee',.05,.4],d=['#ffffff',.1,.2];b=new B;
  b.add(lathe([[0,-1.5],[.1,-1.4],[.32,-.8],[.42,-.1],[.36,.4],[.2,.62],[.03,.72]],26),g,{s:[.85,1,1]}).add(lathe([[0,-1.2],[.28,-.7],[.37,-.1],[.3,.35]],24),w,{p:[0,0,.09],s:[.8,1,.95]});
  b.add(cone(.24,.55,4),g,{p:[0,-.2,-.5],r:[-.9,0,0],s:[.18,1,1]});for(const k of[-1,1])b.add(cone(.17,.6,4),g,{p:[k*.48,-.25,.08],r:[.2,0,k*-2.1],s:[1,1,.2]}).add(sph(.045,10,8),['#0a0f14',.1,.1],{p:[k*.27,.28,.12]});
  b.add(cone(.22,.7,4),g,{p:[0,-1.6,-.22],r:[-2.2,0,0],s:[.16,1,1]}).add(cone(.18,.5,4),g,{p:[0,-1.6,.2],r:[2.3,0,0],s:[.16,1,1]});
  b.add(sph(.24,16,12),['#7c1f2c',0,.6],{p:[0,.42,.2],s:[.95,.55,.75]});for(let i=0;i<9;i++){const a=(i-4)*.33;b.add(cone(.035,.13,4),d,{p:[sin(a)*.25,.5,.2+cos(a)*.17],r:[.35,0,0]}).add(cone(.03,.1,4),d,{p:[sin(a)*.23,.62-.02*Math.abs(i-4),.1+cos(a)*.1],r:[PI-.4,0,0]})}
  o.squalo=b.build();
  b=new B;b.add(tap([[0,-.9,0],[.05,-.3,0],[-.05,.3,.02],[.06,.8,-.05],[.0,1.15,-.28],[0,1.2,-.5]],[.15,.02],40,10),['#8a3df0',.1,.3,.25],{sw:y=>Math.max(0,y)*.7});for(let i=0;i<8;i++)b.add(sph(.045-.003*i,8,6),['#ffd0f4',0,.4,.6],{p:[0,-.2+i*.15,-.11+.006*i]});o.tentacolo=b.build();
  o.bolla=new T.SphereGeometry(1,32,24)}
 if(t==='robot'){
  b=new B;b.add(cyl(.035,.035,.2,12),['#e8e6e0',.4,.3]).add(cone(.035,.09,12),['#ff4b2b',.3,.4],{p:[0,.145,0]}).add(cyl(.03,.02,.03,10),['#ffcf6b',0,.4,5],{p:[0,-.115,0]});for(let i=0;i<4;i++)b.add(box(.012,.07,.05,.003),['#ff4b2b',.3,.4],{p:[sin(i*PI/2)*.045,-.08,cos(i*PI/2)*.045],r:[0,i*PI/2,0]});o.missile=b.build();
  b=new B;b.add(sph(.08,14,10),['#ffb347',0,.4,5]);o.palla=b.build()}
 if(t==='elfico')scenaElfi(o);if(t==='reale')scenaReale(o);
 return o}
