import * as T from 'three';
import {U} from './mat.js';
const N=4200,{random,sin,cos,PI}=Math;
export class FX{
  constructor(sc){this.sc=sc;this.i=0;this.p=Array.from({length:N},()=>({l:0}));
    const g=new T.BufferGeometry;this.P=new Float32Array(N*3);this.C=new Float32Array(N*4);this.S=new Float32Array(N*3);
    g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('c',new T.BufferAttribute(this.C,4));g.setAttribute('s',new T.BufferAttribute(this.S,3));
    this.m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{h:{value:800}},
     vertexShader:'attribute vec4 c;attribute vec3 s;varying vec4 vc;varying vec2 k;uniform float h;void main(){vc=c;k=s.yz;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=c.a>0.?min(s.x*h/-m.z,420.):0.;}',
     fragmentShader:`varying vec4 vc;varying vec2 k;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float a;vec3 c=vc.rgb;float sd=fract(k.x)*97.;
if(k.x<.5)a=pow(1.-r,2.2);else if(k.x<1.5){a=smoothstep(.7,.95,r)*smoothstep(1.,.95,r)*.9+.07;a+=smoothstep(.22,.05,length(p-vec2(-.35,-.38)))*.9;}
else if(k.x<2.5){float q=n(p*2.1+sd)*.62+n(p*4.7-sd)*.38;a=smoothstep(1.,.1,r+q*.55-.12)*.8;c*=.62+.75*smoothstep(-.7,.8,q-p.y*.55-.2);}
else if(k.x<3.5){a=smoothstep(1.,.75,abs(p.x)+abs(p.y));}
else{float q=n(p*2.4+sd)*.6+n(p*5.3+sd*1.7)*.4;a=smoothstep(.95,.05,r+q*.8-.18);c=mix(c,vec3(1.,.95,.75)*max(max(c.r,c.g),c.b),smoothstep(.55,1.,a)*.6)*1.25;}
a*=vc.a;gl_FragColor=vec4(c*a,a*(1.-k.y));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
    this.o=new T.Points(g,this.m);this.o.frustumCulled=false;this.o.renderOrder=5;sc.add(this.o);
    this.beams=[];this.rings=[];this.bm=new T.CylinderGeometry(1,1,1,14,1,true);this.rm=new T.PlaneGeometry(2,2);
    this.luce=new T.PointLight('#fff',0,9,1.6);sc.add(this.luce);this.lv=0;this.scossa=0;this.rl=0;this.rk=1;this.flash=0;this.flashC=new T.Color('#fff');this.scuro=0;this.onde=[];this.palle=[];
    this.sh=new T.InstancedMesh(new T.TetrahedronGeometry(.075),new T.MeshStandardMaterial({roughness:.45,metalness:.3}),240);this.sh.castShadow=true;this.sh.frustumCulled=false;this.sd=[];this.si=0;const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<240;i++){this.sh.setMatrixAt(i,z);this.sh.setColorAt(i,new T.Color('#fff'));this.sd.push({l:0})}sc.add(this.sh);this.o3=new T.Object3D}
  // tipo: 0 bagliore, 1 bolla, 2 fumo, 3 scheggia di luce
  em(n,{p,sp=0,v=[0,0,0],vr=1,c='#fff',c2,s=.1,s2,l=.8,g=0,k=0,add=1,a=1,drag=1.5}){const A=new T.Color(c),Z=new T.Color(c2||c);
    for(let i=0;i<n;i++){const q=this.p[this.i=(this.i+1)%N];const u=random()*2-1,f=random()*PI*2,w=Math.sqrt(1-u*u);const r=typeof sp==='number'?sp*Math.cbrt(random()):0;
      q.x=p.x+w*cos(f)*r;q.y=p.y+u*r;q.z=p.z+w*sin(f)*r;const u2=random()*2-1,f2=random()*PI*2,w2=Math.sqrt(1-u2*u2),V=vr*(.35+.65*random());
      q.vx=v[0]+w2*cos(f2)*V;q.vy=v[1]+u2*V;q.vz=v[2]+w2*sin(f2)*V;q.L=q.l=l*(.6+.7*random());q.s=s*(.6+.8*random());q.e=(s2??s*.2)*(.6+.8*random());q.r=A.r;q.gg=A.g;q.b=A.b;q.R=Z.r;q.G=Z.g;q.B=Z.b;q.g=g;q.k=k+random()*.4;q.add=add;q.a=a;q.d=drag}}
  schegge(p,cols,n=26,f=3,s=1){for(let i=0;i<n;i++){const j=this.si=(this.si+1)%240,q=this.sd[j],a=random()*PI*2,v=f*(.3+random()*.7);Object.assign(q,{l:1.5+random()*.5,x:p.x+(random()-.5)*.35,y:p.y+random()*.9,z:p.z+(random()-.5)*.35,vx:sin(a)*v*.6,vy:v*(.5+random()*.8),vz:cos(a)*v*.6,rx:random()*6,ry:random()*6,w:(random()-.5)*16,s:(.6+random()*1.3)*s});this.sh.setColorAt(j,new T.Color(cols[i%cols.length]))}this.sh.instanceColor.needsUpdate=true}
  anello(p,c,R=2,l=.6,w=.18){let r=this.rings.find(r=>r.l<=0);if(!r){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{c:{value:new T.Color},k:{value:0},w:{value:.2}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 c;uniform float k,w;void main(){float r=length(u);float e=k;float a=smoothstep(e-w,e,r)*smoothstep(e+.03,e,r)*(1.-k);gl_FragColor=vec4(c*a*2.4,1.);}'});r={m:new T.Mesh(this.rm,m)};r.m.rotation.x=-PI/2;this.sc.add(r.m);this.rings.push(r)}
    r.l=r.L=l;r.m.visible=true;r.m.position.set(p.x,.05+p.y,p.z);r.m.scale.setScalar(R);r.m.material.uniforms.c.value.set(c);r.m.material.uniforms.w.value=w}
  raggio(a,b,c,w=.05,l=.15,nucleo=true){let r=this.beams.find(r=>r.l<=0);if(!r){r={m:new T.Mesh(this.bm,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}))};this.sc.add(r.m);this.beams.push(r)}
    const d=new T.Vector3().subVectors(b,a);r.l=r.L=l;r.w=w;r.h=d.length();r.m.visible=true;r.m.position.copy(a).addScaledVector(d,.5);r.m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());r.c=new T.Color(c).multiplyScalar(2.6);r.m.scale.set(w,r.h,w);r.m.material.color.copy(r.c);
    if(nucleo)this.raggio(a,b,'#ffffff',w*.4,l,false);return r}
  fulmine(a,b,c,w=.03,l=.12){let p=a.clone();const n=7;for(let i=1;i<=n;i++){const q=a.clone().lerp(b,i/n);if(i<n)q.add(new T.Vector3(random()-.5,random()-.5,random()-.5).multiplyScalar(.32));this.raggio(p,q,c,w,l);p=q}}
  // rallentatore, bagliore e onda d'urto che piega l'immagine
  lento(k,s){this.rk=k;this.rl=s}
  botta(p,c,f=1){this.flash=Math.max(this.flash,Math.min(.75,.32*f));this.flashC.set(c).lerp(new T.Color('#fff'),.6);this.onde.push({p:p.clone(),t:0,d:.75+.25*f,f:.05*f});if(this.onde.length>2)this.onde.shift();this.scossa=Math.max(this.scossa,.4*f)}
  // palla di fuoco vera: una sfera che ribolle, si gonfia e si consuma
  fuoco(p,R=1.5,l=1,c1='#ffd070',c2='#ff3a0a',c3='#1c1210'){let r=this.palle.find(r=>r.l<=0);if(!r){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:0},s:{value:random()*50},a:{value:new T.Color},b:{value:new T.Color},c:{value:new T.Color}},
     vertexShader:`varying vec3 o,nn,vv;uniform float k,s;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){o=position*2.2+vec3(s,s-k*2.4,s);float d=n(o)*.62+n(o*2.3)*.3;vec3 q=position*(.62+d*.85);vec4 m=modelViewMatrix*vec4(q,1.);nn=normalize(normalMatrix*normal);vv=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
     fragmentShader:`varying vec3 o,nn,vv;uniform float k;uniform vec3 a,b,c;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float q=n(o)*.5+n(o*2.3)*.3+n(o*5.1)*.2,e=q+.13-k*.78;vec3 col=mix(c,b,smoothstep(-.08,.2,e));col=mix(col,a,smoothstep(.22,.55,e));col=mix(col,vec3(1.,.97,.85)*1.15,smoothstep(.62,.95,e));col*=mix(.9,1.45,smoothstep(.15,.6,e));
float f=max(dot(nn,vv),0.);float al=smoothstep(.02,.45,f)*(1.-smoothstep(.45,1.,k+(.5-q)*.7));gl_FragColor=vec4(col,al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});r={m:new T.Mesh(this.fg??=new T.IcosahedronGeometry(1,14),m)};r.m.renderOrder=4;this.sc.add(r.m);this.palle.push(r)}
    r.l=r.L=l;r.R=R;r.m.visible=true;r.m.position.copy(p);const u=r.m.material.uniforms;u.a.value.set(c1);u.b.value.set(c2);u.c.value.set(c3);u.s.value=random()*50;u.k.value=0;r.m.scale.setScalar(.01)}
  // soffio di drago da a verso b
  soffio(a,b,c1,c2,n=9){const d=new T.Vector3().subVectors(b,a),L=d.length();d.normalize();const v=L/.42;this.em(n,{p:a,sp:.06,c:c1,c2,s:.2+L*.03,s2:.55+L*.12,l:.5,k:4,v:[d.x*v,d.y*v,d.z*v],vr:.7+L*.12,drag:.25});this.em(2,{p:a,sp:.05,c:'#ffffff',c2:c1,s:.07,l:.55,k:3,v:[d.x*v*1.1,d.y*v*1.1,d.z*v*1.1],vr:1.3,drag:.3});if(random()<.5)this.em(1,{p:b,sp:.4,c:'#4a4048',s:.4,s2:1.2,l:1.2,k:2,add:0,a:.5,v:[0,1.3,0],vr:.5})}
  lampo(p,c,v=30){this.luce.position.copy(p);this.luce.color.set(c);this.luce.position.y+=.5;this.lv=v*.2}
  tick(dt){for(const r of this.palle)if(r.l>0){r.l-=dt;const t=1-Math.max(r.l,0)/r.L;r.m.material.uniforms.k.value=t;r.m.scale.setScalar(r.R*(.25+.75*(1-Math.pow(1-t,4))));r.m.position.y+=dt*r.R*.22*t;if(r.l<=0)r.m.visible=false}
    const P=this.P,C=this.C,S=this.S;
    for(let i=0;i<N;i++){const q=this.p[i];if(q.l<=0){C[i*4+3]=0;continue}q.l-=dt;const e=Math.exp(-q.d*dt);q.vx*=e;q.vz*=e;q.vy=q.vy*e-q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.g>0&&q.y<.04){q.y=.04;q.vy*=-.4}
      const t=1-Math.max(q.l,0)/q.L;P[i*3]=q.x;P[i*3+1]=q.y;P[i*3+2]=q.z;C[i*4]=q.r+(q.R-q.r)*t;C[i*4+1]=q.gg+(q.G-q.gg)*t;C[i*4+2]=q.b+(q.B-q.b)*t;C[i*4+3]=q.a*Math.min(1,t*8)*(1-t)*1.3;S[i*3]=q.s+(q.e-q.s)*t;S[i*3+1]=q.k;S[i*3+2]=q.add}
    const a=this.o.geometry.attributes;a.position.needsUpdate=a.c.needsUpdate=a.s.needsUpdate=true;
    for(const r of this.rings)if(r.l>0){r.l-=dt;r.m.material.uniforms.k.value=Math.min(1,1-Math.pow(Math.max(r.l,0)/r.L,2));if(r.l<=0)r.m.visible=false}
    for(const r of this.beams)if(r.l>0){r.l-=dt;const k=Math.max(r.l,0)/r.L;r.m.scale.set(r.w*(.4+.6*k),r.h,r.w*(.4+.6*k));r.m.material.color.copy(r.c).multiplyScalar(k);if(r.l<=0)r.m.visible=false}
    let ch=false;for(let i=0;i<240;i++){const q=this.sd[i];if(q.l<=0)continue;ch=true;q.l-=dt;q.vy-=11*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<.05){q.y=.05;q.vy*=-.35;q.vx*=.6;q.vz*=.6;q.w*=.5}q.rx+=q.w*dt;const o=this.o3;o.position.set(q.x,q.y,q.z);o.rotation.set(q.rx,q.ry,q.rx*.6);o.scale.setScalar(q.l<=0?0:q.s*Math.min(1,q.l*2.5));o.updateMatrix();this.sh.setMatrixAt(i,o.matrix)}if(ch)this.sh.instanceMatrix.needsUpdate=true;
    this.lv*=Math.exp(-6*dt);this.luce.intensity=this.lv<.02?0:this.lv;this.scossa*=Math.exp(-5*dt)}
}
