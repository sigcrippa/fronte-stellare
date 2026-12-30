// Collegamento 1 contro 1: due telefoni si scambiano lo stato cifrato attraverso server di messaggistica pubblici (MQTT su WebSocket).
const te=new TextEncoder,td=new TextDecoder;
const locale=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('server');
export const SERVER=locale?[locale]:['wss://mqtt.eclipseprojects.io/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const str=s=>{const b=te.encode(s);return[b.length>>8,b.length&255,...b]};
const pack=(h,body)=>{let n=body.length;const l=[];do{let d=n%128;n=Math.floor(n/128);if(n)d|=128;l.push(d)}while(n);const o=new Uint8Array(1+l.length+body.length);o[0]=h;o.set(l,1);o.set(body,1+l.length);return o};
class Filo{
  constructor(url,sub,msg,stato){Object.assign(this,{url,sub,msg,stato,ok:false,att:800});this.apri()}
  apri(){if(this.fine)return;clearTimeout(this.rt);let ws;try{ws=new WebSocket(this.url,'mqtt')}catch{return this.dopo()}
    this.ws=ws;ws.binaryType='arraybuffer';let buf=new Uint8Array(0);const vecchio=setTimeout(()=>{if(!this.ok&&this.ws===ws)ws.close()},9000);
    ws.onopen=()=>ws.send(pack(0x10,[...str('MQTT'),4,2,0,40,...str('sr'+Math.random().toString(36).slice(2,14))]));
    ws.onmessage=e=>{if(this.ws!==ws)return;const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
      for(;;){if(buf.length<2)return;let n=0,m=1,i=1,d;do{if(i>=buf.length)return;d=buf[i++];n+=(d&127)*m;m*=128}while(d&128);if(buf.length<i+n)return;const h=buf[0],p=buf.slice(i,i+n);buf=buf.slice(i+n);
        if(h>>4===2&&p[1]===0){this.ok=true;this.att=800;ws.send(pack(0x82,[0,1,...str(this.sub),0]));this.stato()}
        else if(h>>4===9)this.stato(true);
        else if(h>>4===3){const l=p[0]<<8|p[1],q=(h>>1&3)?2:0;this.msg(td.decode(p.slice(2,2+l)),p.slice(2+l+q),!!(h&1))}}};
    ws.onclose=ws.onerror=()=>{clearTimeout(vecchio);if(this.ws!==ws)return;this.ws=null;this.ok=false;this.stato();this.dopo()}}
  dopo(){if(this.fine)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.apri(),this.att);this.att=Math.min(this.att*1.7,15000)}
  invia(t,b){if(this.ok&&this.ws?.readyState===1)this.ws.send(pack(0x31,[...str(t),...b]))}
  ping(){if(this.ok&&this.ws?.readyState===1)this.ws.send(new Uint8Array([0xC0,0]))}
  sveglia(){if(!this.ok){this.att=800;try{this.ws?.close()}catch{}this.ws=null;this.apri()}}
  chiudi(){this.fine=true;clearTimeout(this.rt);const w=this.ws;this.ws=null;try{w?.close()}catch{}}
}
export const nuovoCodice=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return[...crypto.getRandomValues(new Uint8Array(8))].map(b=>A[b%32]).join('')};
export const pulisci=s=>(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
export class Stanza{
  // lato: 'h' chi crea, 'g' chi entra
  constructor(cod,lato,{ricevi,stato,server}){Object.assign(this,{cod,lato,ricevi,st:stato,server:server||SERVER,fili:[],coda:null})}
  async avvia(){const h=await crypto.subtle.digest('SHA-256',te.encode('scacchi-regni|'+this.cod));this.base='scacchi-regni/1/'+[...new Uint8Array(h)].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('');
    const k=await crypto.subtle.importKey('raw',te.encode(this.cod),'PBKDF2',false,['deriveKey']);this.key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:te.encode('regni'),iterations:80000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    if(this.fine)return;const msg=async(t,b,ret)=>{const da=t.slice(-1);if(da===this.lato||this.fine)return;try{const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:te.encode(da)},this.key,b.slice(12));if(!this.fine)this.ricevi(JSON.parse(td.decode(p)),da,ret)}catch{}};
    this.fili=this.server.map(u=>new Filo(u,this.base+'/+',msg,sub=>{this.st(this.ok);if(sub&&this.coda)this.spedisci()}));this.pi=setInterval(()=>this.fili.forEach(f=>f.ping()),20000)}
  get ok(){return this.fili.some(f=>f.ok)}
  invia(o){this.coda=o;return this.spedisci()}
  async spedisci(){if(!this.key||!this.coda)return;const n=this.num=(this.num||0)+1,iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:te.encode(this.lato)},this.key,te.encode(JSON.stringify(this.coda))));if(n!==this.num||this.fine)return;const b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);this.fili.forEach(f=>f.invia(this.base+'/'+this.lato,b))}
  sveglia(){this.fili.forEach(f=>f.sveglia())}
  chiudi(){this.fine=true;clearInterval(this.pi);this.fili.forEach(f=>f.chiudi())}
}
