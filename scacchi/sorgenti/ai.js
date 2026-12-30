import {Chess} from 'chess.js';
const VAL={p:100,n:320,b:335,r:500,q:920,k:0};
const tab=s=>s.split(' ').map(Number);
const P={p:tab('0 0 0 0 0 0 0 0 60 60 60 60 60 60 60 60 14 16 24 32 32 24 16 14 6 8 14 28 28 14 8 6 0 2 10 24 24 6 2 0 4 -2 2 6 6 -8 -2 4 4 8 8 -20 -20 10 8 4 0 0 0 0 0 0 0 0'),
 n:tab('-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 12 15 15 12 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -40 -30 -30 -30 -30 -40 -50'),
 b:tab('-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 12 10 10 12 0 -10 -10 10 10 10 10 10 10 -10 -10 8 0 0 0 0 8 -10 -20 -10 -10 -10 -10 -10 -10 -20'),
 r:tab('0 0 0 0 0 0 0 0 8 12 12 12 12 12 12 8 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 0 0 0 6 6 2 0 0'),
 q:tab('-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 -5 0 5 5 5 5 0 -5 -10 0 5 5 5 5 0 -10 -10 0 0 0 0 0 0 -10 -20 -10 -10 -5 -5 -10 -10 -20'),
 k:tab('-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -20 -20 -20 -20 -10 10 10 -4 -6 -6 -4 10 10 16 26 10 0 0 8 28 16')};
const K2=tab('-50 -30 -20 -20 -20 -20 -30 -50 -30 -10 0 5 5 0 -10 -30 -20 0 20 30 30 20 0 -20 -20 5 30 40 40 30 5 -20 -20 5 30 40 40 30 5 -20 -20 0 20 30 30 20 0 -20 -30 -10 0 5 5 0 -10 -30 -50 -30 -20 -20 -20 -20 -30 -50');
let c,fine,nodi;
function val(){let s=0,mat=0,kw=0,kb=0;const b=c._board;for(let i=0;i<120;i++){if(i&0x88){i+=7;continue}const q=b[i];if(!q)continue;const f=i&7,r=i>>4,w=q.color==='w',ix=w?r*8+f:(7-r)*8+f;if(q.type==='k'){w?kw=ix:kb=ix;continue}const v=VAL[q.type];if(q.type!=='p')mat+=v;s+=(w?1:-1)*(v+P[q.type][ix])}const t=mat<2600?K2:P.k;s+=t[kw]-t[kb];return c._turn==='w'?s:-s}
const ord=m=>(m.captured?1000+VAL[m.captured]*10-VAL[m.piece]:0)+(m.promotion==='q'?900:0);
const lista=q=>{let l=c._moves({legal:false});if(q)l=l.filter(m=>m.captured||m.promotion==='q');return l.sort((a,b)=>ord(b)-ord(a))};
function quiete(a,b,d){if((++nodi&511)===0&&performance.now()>fine)throw 0;const v=val();if(v>=b)return b;if(v>a)a=v;if(d<=0)return a;for(const m of lista(true)){if(m.captured==='k')return 90000;const u=c._turn;c._makeMove(m);if(c._isKingAttacked(u)){c._undoMove();continue}let s;try{s=-quiete(-b,-a,d-1)}finally{c._undoMove()}if(s>=b)return b;if(s>a)a=s}return a}
function cerca(d,a,b,pl){if((++nodi&511)===0&&performance.now()>fine)throw 0;const u=c._turn,sc=c._isKingAttacked(u);if(sc&&pl<8)d++;if(d<=0)return quiete(a,b,5);let n=0;for(const m of lista()){c._makeMove(m);if(c._isKingAttacked(u)){c._undoMove();continue}n++;let s;try{s=-cerca(d-1,-b,-a,pl+1)}finally{c._undoMove()}if(s>=b)return b;if(s>a)a=s}if(!n)return sc?-50000+pl:0;return a}
onmessage=e=>{const{mosse,liv,id}=e.data;c=new Chess;for(const m of mosse)c.move(m);const u=c._turn,rad=c.moves({verbose:true}).map(m=>({m,i:c._moves({legal:true}).find(x=>x.from===(8-m.from[1])*16+m.from.charCodeAt(0)-97&&x.to===(8-m.to[1])*16+m.to.charCodeAt(0)-97&&(x.promotion||'')===(m.promotion||'')),s:0}));
  const maxD=[1,2,6][liv],rum=[130,25,4][liv];fine=performance.now()+[400,900,1900][liv];nodi=0;rad.forEach(r=>r.o=ord(r.i));rad.sort((a,b)=>b.o-a.o);
  try{for(let d=1;d<=maxD;d++){let a=-1e6;const ns=[];for(const r of rad){c._makeMove(r.i);let s;try{s=-cerca(d-1,-1e6,liv<2?1e6:-a+30,1)}finally{c._undoMove()}
      const p=c;if(d===1){r.rip=0}ns.push(s);if(s>a)a=s}rad.forEach((r,i)=>r.s=ns[i]);rad.sort((x,y)=>y.s-x.s);if(rad[0].s>40000)break}}catch(x){if(x!==0)throw x}
  if(liv===0&&Math.random()<.22)rad.forEach(r=>r.s=Math.random());else rad.forEach(r=>r.f=r.s+(Math.random()-.5)*2*rum),rad.sort((a,b)=>(b.f??b.s)-(a.f??a.s));
  const m=(liv===0&&rad[0].f===undefined?rad.sort((a,b)=>b.s-a.s)[0]:rad[0]).m;postMessage({id,m:m.from+m.to+(m.promotion||'')})};
