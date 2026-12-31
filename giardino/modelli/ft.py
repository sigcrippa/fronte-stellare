from p import *
import sys,json
from PIL import Image
p,b,g=apri(960,600,1.25)
g.on('pageerror',lambda e:print('ERR',e))
g.wait_for_function("modo=='mappa'",timeout=120000)
S=open('g1.py').read().split('S="')[1].split('"\n')[0]
g.evaluate(S);g.evaluate("P.liv=0;qualitaG();nuovaCampagna('n',['cuore','voce']);P.due=1;P.com={n:'x',c:0,s:'girasole',f:'quad'};rifaiStemma();campagna();RG.pot={gaz:1,torte:1,mega:1};entra('sbo');0");g.wait_for_timeout(1800)
g.evaluate("""chiudi();qq(14);G.perm=1;RG.biv=999;for(const[k,l,q]of[['sala',1,.66],['gen',5,.7]]){const b={k,l,p:q,ok:0};G.ed.push(b);creaEd(b,0)}aggArr();qq(3);chiudi();for(const k in SPE)RG.spe[k]=3;
[...document.querySelectorAll('#sta>*')].forEach(e=>{if(e.tagName!='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden'});
window.CC=[0,3,40,0,2,20,34];window.LL=[];window.GG=null;
{const o=guardieN;guardieN=function(dt){o(dt);for(const q of LL){q.f=(q.f||0)+dt*(q.v||2);persona(q.a,q.x,q.y??.05,q.z,q.r||0,q.p||0,q.f+(q.o||0),{lod:0});if(q.c)casco(q.c)}CAPRE.alta=1};
const d0=disegna;disegna=function(s,c,o){c.position.set(CC[0],CC[1],CC[2]);c.fov=CC[6];c.updateProjectionMatrix();c.lookAt(CC[3],CC[4],CC[5]);c.updateMatrixWorld();return d0(s,c,{...o,fo:window.FO??0})}}
window.LX=[];chiama=()=>{};velo=f=>f();$('velo').style.display='none';{const a=accendiLuci;accendiLuci=function(){a();for(const l of LX)luceP(l[0],l[1],l[2],l[3],C(l[4]),l[5],l[6]||.6)}}window.pulisci=()=>{LX=[];for(const q in G.eff)delete G.eff[q];BEE.length=0;DRO.length=0;INC=null;notte=0;LL=[];fioQ=0;FO=0;if(GG){SITO.remove(GG);butta(GG);GG=null}PICC.length=0;scin.length=0;OPER.length=0;for(const p of PO)p.t=9};
window.PRO_=(f,x,z,r=0,s=1,y=0)=>{GG=GG||(()=>{const g=new T3.Group();SITO.add(g);return g})();const q=kit(),h=new T3.Group();f(q,h);h.add(q.fine());h.position.set(x,y,z);h.rotation.y=r;h.scale.setScalar(s);GG.add(h)};
window.ge=(t,s,fe,o)=>{const a=tipo(t,s,fe);a.serio=1;Object.assign(a,{h:(fe?.93:.98),gi:1},o.A||{});LL.push({a,...o})};0""")
SP=json.loads(open('ft.json').read()) if 0 else None
exec(open('ft_sp.py').read())
want=sys.argv[1:] or list(SP)
if want[0]=='dbg':
    g.evaluate("pulisci();ora=15;G.eff.picc=99;qq(32);ora=15;pp(.1);0")
    import time
    def m(t):
        g.evaluate("pp(.05);0");g.wait_for_timeout(200);g.screenshot(path='ft/t.png');im=Image.open('ft/t.png').convert('L').resize((40,25));l=list(im.getdata());print(t,min(l),sum(l)//len(l))
    print(g.evaluate("[R.getClearColor(new T3.Color()).getHexString(),R.getClearAlpha(),SFO.v,String(S.background),S.fog&&S.fog.near,MFi.uniforms.uNu.value,MFi.uniforms.uFo.value].join()"))
    for a in ["R.setRenderTarget(RS);R.setClearColor(0,0);R.clear();R.setRenderTarget(null)","window.nn=1;{const d=disegna;disegna=(s,c,o)=>d(s,c,{nu:0,fo:0})}","RT.dispose();RT=null","polvere=()=>{}","S.fog=null","MFi.uniforms.uB.value=0"]:
        g.evaluate(a+";0");m(a)
    sys.exit()
    print(g.evaluate("JSON.stringify([...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return r.width>700&&r.height>400&&s.display!='none'&&s.visibility!='hidden'&&s.backgroundColor!='rgba(0, 0, 0, 0)'||s.opacity<1&&r.width>500}).map(e=>[e.tagName,e.id,e.className,getComputedStyle(e).backgroundColor,getComputedStyle(e).opacity,getComputedStyle(e).position]))"),g.evaluate("[document.body.className,modo,pausa,G.acceso,R.toneMappingExposure,notte]"));sys.exit()
import os
os.makedirs('ft',exist_ok=True)
for k in want:
    js,cc=SP[k]
    try:
        g.evaluate(f"pulisci();ora=15;CC={cc};window.OPX=window.OPX||operai;operai={"()=>{}" if k[:2]=="c_" else "OPX"};FO={18 if k[:2]=="c_" else 0};{js};0");g.evaluate("RG.dice=null;"+("" if k in("gaz","torte") else f"CC={cc};")+"pp(.06);0");g.wait_for_timeout(350);g.screenshot(path='ft/t.png')
        Image.open('ft/t.png').convert('RGB').resize((480,300),Image.LANCZOS).save(f'ft/{k}.jpg',quality=84,optimize=True,progressive=True)
    except Exception as e: print(k,str(e)[:300])
b.close()
n=len(want);w=4;s=Image.new('RGB',(480*w,300*((n+w-1)//w)))
for i,k in enumerate(want):
    try: s.paste(Image.open(f'ft/{k}.jpg'),(i%w*480,i//w*300))
    except Exception as e: print(k,e)
s.save('FT.png')
