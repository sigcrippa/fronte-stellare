// Illustrazioni: dipinte da strumenti/scene.cpp e salvate in arte/. Qui solo indirizzi, precarico e trame delle cornici.
'use strict';
const ARTE=(()=>{const vis=new Map();
const url=id=>`arte/${id}.webp`,carica=l=>Promise.all(l.map(id=>{if(!vis.has(id))vis.set(id,new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>r(i);i.src=url(id)}));return vis.get(id)}));
// trama della cornice: pietra lavica, ossidiana, corteccia
const trama=(rgb,v,sd)=>{const c=document.createElement('canvas');c.width=300;c.height=420;const x=c.getContext('2d'),d=x.createImageData(300,420);const h=(a,b)=>{let n=Math.imul(a*374761+b*668265+sd*9176,1274126177);n^=n>>>15;return(n>>>0)%1024/1023},no=(a,b)=>{const i=Math.floor(a),j=Math.floor(b);let u=a-i,w=b-j;u=u*u*(3-2*u);w=w*w*(3-2*w);return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-w)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*w};
for(let j=0;j<420;j++)for(let i=0;i<300;i++){const g=(a,b)=>no(a/9,b/9)*.5+no(a/4,b/4)*.3+no(a/1.8,b/1.8)*.2,n=g(i,j),l=(n-g(i+1.5,j+1.5))*v,k=Math.max(0,.25+n*.95+l),q=4*(j*300+i);const m=Math.abs(no(i/22+n*2,j/22)*2-1)<.05?.45:1;for(let z=0;z<3;z++)d.data[q+z]=Math.min(255,rgb[z]*k*m);d.data[q+3]=255}x.putImageData(d,0,0);return c.toDataURL('image/jpeg',.86)};
const cornici=()=>{const r=document.documentElement.style;r.setProperty('--tg',`url(${trama([190,52,30],2.4,3)})`);r.setProperty('--tz',`url(${trama([62,58,70],3.4,7)})`);r.setProperty('--te',`url(${trama([48,116,58],2.4,11)})`)};
return{url,carica,cornici}})();
