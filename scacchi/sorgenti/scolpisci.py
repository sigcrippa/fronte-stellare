# Scultore: volumi fusi morbidamente -> superficie -> file compatto per il gioco
import numpy as np, struct, json, sys
from skimage.measure import marching_cubes
import fast_simplification
A=lambda *v:np.array(v,float)
MAT=['pelle','stoffa','manto','oro','metallo','cuoio','capelli','occhio','iride','labbra','ermellino','cotta','pelo','criniera','zoccolo','muso','scuro','stoffa2']
ID={n:i for i,n in enumerate(MAT)}
def smin(a,b,k):
    if k<=0:return np.minimum(a,b)
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def rc(P,a,b,r1,r2,sx=1):
    a,b=A(*a),A(*b);p=P.copy()
    if sx!=1:
        c=(a+b)/2;p=p.copy();p[:,0]=(p[:,0]-c[0])/sx+c[0]
    ba=b-a;pa=p-a;h=np.clip(pa@ba/(ba@ba+1e-12),0,1);return (np.linalg.norm(pa-h[:,None]*ba,axis=1)-(r1+(r2-r1)*h))*min(1,sx)
def rot(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def el(P,c,r,R=None):
    p=P-A(*c)
    if R is not None:p=p@R
    r=A(*r);k0=np.linalg.norm(p/r,axis=1);k1=np.linalg.norm(p/(r*r),axis=1);return k0*(k0-1)/np.maximum(k1,1e-9)
def noise(P,f,s=0):
    q=P*f+s;return (np.sin(q[:,0]*1.7+np.sin(q[:,1]*1.3+1))*np.cos(q[:,2]*1.5+np.sin(q[:,0]*1.1))+np.sin(q[:,1]*2.1+q[:,2]))*.5
class S:
    def __init__(s):s.g=[]
    # gruppo: volumi che si fondono tra loro con raggio k; sub = scavi
    def gruppo(s,k,vol,sub=(),dis=None,peso=0,unione=.004):s.g.append((k,vol,sub,dis,peso,unione));return s
    def campo(s,P,info=False):
        D=None;best=None;mat=np.zeros(len(P),int);pes=np.zeros(len(P))
        for k,vol,sub,dis,peso,un in s.g:
            d=None;m=None;bd=None
            for mt,f in vol:
                q=f(P);d=q if d is None else smin(d,q,k)
                if info:
                    if bd is None:bd=q.copy();m=np.full(len(P),ID[mt])
                    else:
                        c=q<bd;bd=np.where(c,q,bd);m=np.where(c,ID[mt],m)
            for ks,f in sub:d=-smin(-d,f(P),ks)
            if dis is not None:d=d+dis(P)
            if info:
                if best is None:best=d.copy();mat=m;pes=np.full(len(P),float(peso))
                else:
                    c=d<best;best=np.where(c,d,best);mat=np.where(c,m,mat);pes=np.where(c,peso,pes)
            D=d if D is None else smin(D,d,un)
        return (D,mat,pes) if info else D
def rete(sc,lo,hi,h,tri,dip=None,gamba=None,onda=None):
    lo,hi=A(*lo),A(*hi);n=np.ceil((hi-lo)/h).astype(int)+1;ax=[lo[i]+np.arange(n[i])*h for i in range(3)]
    V=np.empty(n,np.float32)
    for i,x in enumerate(ax[0]):
        Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij');P=np.stack([np.full(Y.size,x),Y.ravel(),Z.ravel()],1);V[i]=sc.campo(P).reshape(Y.shape)
    v,f,_,_=marching_cubes(V,0);v=v*h+lo
    if len(f)>tri:v,f=fast_simplification.simplify(v.astype(np.float32),f.astype(np.int32),target_count=tri,agg=3)
    v=v.astype(float);e=h*.6;N=np.stack([sc.campo(v+e*np.eye(3)[i])-sc.campo(v-e*np.eye(3)[i]) for i in range(3)],1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]];w=np.einsum('ij,ij->i',np.cross(b-a,c-a),N[f].mean(1))<0;f[w]=f[w][:,::-1]
    D,m,p=sc.campo(v,True)
    if dip:m=dip(v,m,N)
    # chiaroscuro nelle pieghe: quanto il volume si chiude attorno al punto
    ao=np.zeros(len(v))
    for q in(.012,.03,.06):ao+=np.clip(sc.campo(v+N*q)/q,0,1)
    ao=.35+.65*(ao/3)
    g=gamba(v) *(p>0) if gamba else np.zeros(len(v));o=onda(v,m) if onda else np.zeros(len(v))
    return v,N,f,m,ao,g,o
def unisci(L):
    o=0;R=[[] for _ in range(7)]
    for l in L:
        for i in range(7):R[i].append(l[i]+o if i==2 else l[i])
        o+=len(l[0])
    return [np.concatenate(r) for r in R]
# ───────── CAVALLO ─────────
# Rampante: il corpo si disegna "da fermo" e poi si impenna attorno alle anche; collo e testa si raddrizzano
HIP0,HIP1=A(0,.62,-.27),A(0,.575,-.16);RB=rot(-.92);NK=A(0,.72,.24);RH=RB@rot(.52);SCALA=.92
def TB(p):return RB@(A(*p)-HIP0)+HIP1
NKW=TB(NK)
def TH(p):return RH@(A(*p)-NK)+NKW
def finale(p):p=A(*p);return A(p[0]*SCALA,.125+(p[1]-.125)*SCALA,p[2]*SCALA)
def cavallo():
    s=S();pl='pelo';FR={'b':(TB,RB),'h':(TH,RH),'w':(lambda p:A(*p),np.eye(3))}
    def E(c,r,R=None,m=pl,f='b'):
        T,Q=FR[f];Q=Q if R is None else Q@R;c=T(c);return (m,lambda P:el(P,c,r,Q))
    def C(a,b,r1,r2,sx=1,m=pl,f='b'):
        T=FR[f][0];a,b=T(a),T(b);return (m,lambda P:rc(P,a,b,r1,r2,sx))
    corpo=[E((0,.625,-.03),(.122,.138,.27)),E((0,.635,.2),(.112,.15,.13)),E((0,.675,-.24),(.122,.135,.155)),E((0,.765,.1),(.042,.05,.14)),E((0,.75,-.2),(.06,.06,.17)),E((0,.6,.29),(.078,.09,.06)),
     C((0,.66,.2),(0,.86,.345),.112,.08,.78,f='h'),C((0,.86,.345),(0,1.06,.40),.08,.056,.8,f='h'),C((0,.78,.13),(0,1.0,.29),.045,.04,.8,f='h'),C((0,1.0,.29),(0,1.125,.385),.04,.034,.9,f='h')]
    for k in(-1,1):corpo+=[E((k*.075,.62,.185),(.05,.14,.075),rot(-.45)),E((k*.05,.6,.275),(.047,.078,.047)),E((k*.075,.57,.05),(.048,.088,.13)),
        E((k*.085,.565,-.13),(.064,.115,.12),f='w'),E((k*.06,.60,-.235),(.05,.075,.06),f='w'),E((k*.045,.86,.115),(.035,.07,.05),rot(-.3),f='w')]
    s.gruppo(.075,corpo)
    H=dict(f='h');testa=[C((0,1.1,.405),(0,1.0,.505),.052,.04,.86,**H),C((0,1.0,.505),(0,.905,.585),.04,.03,.92,**H),E((0,.89,.592),(.034,.033,.036),**H),E((0,.862,.578),(.022,.018,.024),**H),C((0,1.12,.42),(0,.96,.575),.022,.014,**H)]
    for k in(-1,1):testa+=[E((k*.024,1.045,.425),(.026,.052,.047),rot(.5),**H),E((k*.036,1.088,.462),(.013,.012,.018),rot(.7),**H),C((k*.02,.985,.5),(k*.021,.905,.56),.018,.014,**H),E((k*.019,.9,.612),(.013,.015,.013),**H)]
    sb=lambda t:t[1]
    s.gruppo(.03,testa,sub=[(.008,sb(E((.023,.902,.627),(.0065,.0105,.009),rot(.5),**H))),(.008,sb(E((-.023,.902,.627),(.0065,.0105,.009),rot(.5),**H))),(.004,sb(E((0,.871,.607),(.04,.0032,.032),rot(-.25),**H)))],unione=.05)
    for k in(-1,1):
        s.gruppo(.01,[C((k*.028,1.145,.385),(k*.036,1.19,.39),.0165,.0135,.8,**H),C((k*.036,1.19,.39),(k*.034,1.24,.402),.0135,.003,.8,**H)],sub=[(.006,sb(C((k*.04,1.16,.41),(k*.037,1.215,.412),.010,.004,**H)))],unione=.012)
        s.gruppo(.0,[E((k*.0405,1.08,.468),(.009,.0115,.0125),rot(.6),'occhio',**H)],unione=.003)
    def gamba(p,rs,zo,f,peso):
        s.gruppo(.02,[C(p[i],p[i+1],rs[i],rs[i+1],f=f) for i in range(len(p)-1)],peso=peso,unione=.05)
        T=FR[f][0];a,b=T(p[-1]),T(zo);u=(b-a)/np.linalg.norm(b-a)
        s.gruppo(.006,[('zoccolo',lambda P:rc(P,a,b,.0225,.032))],sub=[(.002,(lambda P:P[:,1]-.124) if f=='w' else (lambda P:(b+u*.012-P)@u))],peso=peso,unione=.006)
    ra=[.056,.036,.0305,.027,.0185,.0255,.0185]
    gamba([(-.078,.57,.21),(-.078,.485,.315),(-.078,.465,.352),(-.078,.44,.35),(-.078,.345,.295),(-.078,.315,.275),(-.078,.29,.245)],ra,(-.078,.262,.222),'b',1)
    gamba([(.078,.58,.21),(.079,.545,.33),(.079,.54,.37),(.079,.515,.378),(.079,.41,.36),(.079,.378,.352),(.079,.348,.328)],ra,(.079,.316,.312),'b',1)
    for k,dz in((1,.0),(-1,.085)):gamba([(k*.082,.56,-.135),(k*.098,.455,-.03+dz*.5),(k*.1,.335,-.205+dz*.8),(k*.099,.297,-.212+dz*.85),(k*.098,.21,-.165+dz),(k*.098,.18,-.155+dz),(k*.098,.158,-.128+dz)],[.088,.06,.033,.030,.0215,.0275,.0205],(k*.098,.136,-.112+dz),'w',0)
    rng=np.random.RandomState(4);cr=[];M=dict(m='criniera',f='h')
    for i in range(46):
        t=i/45;a=A(0,np.interp(t,[0,.45,1],[.83,1.03,1.165]),np.interp(t,[0,.45,1],[.09,.262,.385]));L=.20*(1-.45*t)+.04*rng.rand();dz=.02*rng.randn()
        m1=a+A(.055,.0,-.012+dz*.3);m2=a+A(.084+.014*rng.rand(),-L*.42,-.045+dz);m3=a+A(.082+.03*rng.rand(),-L*.8,-.10+dz*1.8);cr+=[C(a,m1,.012,.0135,**M),C(m1,m2,.0135,.0105,**M),C(m2,m3,.0105,.002,**M)]
    for i in range(9):
        x=(i-4)*.0055;a=A(x,1.158,.40);m=A(x*2.2,1.125,.462);e=A(x*2.6+.004*rng.randn(),1.05-.02*rng.rand(),.507);cr+=[C(a,m,.0085,.008,**M),C(m,e,.008,.0015,**M)]
    s.gruppo(.006,cr,unione=.004);co=[];R0=TB((0,.765,-.375))
    for i in range(28):
        u=rng.rand()*6.28;q=rng.rand()**.5;ox,oz=np.cos(u)*q,np.sin(u)*q;L=.36+.08*rng.rand()
        p=[R0+A(ox*.012,oz*.01,0),R0+A(ox*.026,.035+oz*.014,-.055),R0+A(ox*.045+.01,-.06+oz*.02,-.135+oz*.03),R0+A(ox*.055+.02,-.22,-.165+oz*.045),R0+A(ox*.04+.03,-L,-.12-.06*rng.rand())];r=[.013,.016,.0155,.012,.0015]
        co+=[C(p[j],p[j+1],r[j],r[j+1],m='criniera',f='w') for j in range(4)]
    s.gruppo(.008,co,unione=.006)
    def dip(w,m,N):
        m=m.copy();v=(w-NKW)@RH+NK;x,y,z=v.T;pe=m==ID['pelo'];te=(z>.40)&(y>.84)&(w[:,1]>1.0);as_=(z-.405)*.77-(y-1.1)*.77
        m[pe&te&(as_>.225)]=ID['muso']
        def fascia(c,n,l):
            n=A(*n);n/=np.linalg.norm(n);return np.abs((v-A(*c))@n)<l
        m[(m!=ID['occhio'])&(m!=ID['criniera'])&te&fascia((0,.955,.54),(0,-.72,.70),.0062)]=ID['cuoio']
        m[(m==ID['pelo'])&te&(np.abs(x)>.024)&(np.abs(z-(.408+(1.13-y)*.72))<.0065)&(y>.945)]=ID['cuoio']
        m[(m==ID['pelo'])&te&(y<1.15)&(y>1.08)&fascia((0,1.128,.44),(0,.85,-.45),.0055)]=ID['cuoio'];return m
    sp=TB((0,.57,.2));g=lambda v:np.clip((np.linalg.norm(v[:,1:]-sp[1:],axis=1)-.05)/.28,0,.9)
    o=lambda v,m:np.where(m==ID['criniera'],np.clip(np.where(v[:,2]<-.22,(R0[1]+.03-v[:,1])*1.0,np.abs(v[:,0])*3),0,.6),0)
    r=unisci([rete(s,(-.21,.12,-.62),(.21,1.06,.50),.0088,12500,dip,g,o),rete(s,(-.18,1.06,-.22),(.2,1.72,.50),.0055,10500,dip,g,o)])
    r[0]=np.stack([r[0][:,0]*SCALA,.125+(r[0][:,1]-.125)*SCALA,r[0][:,2]*SCALA],1);return r
# ───────── PERSONE ─────────
def testa(s,c,q,barba=0,donna=0,capelli=1,ruota=0,elmo=False):
    c=A(*c);R=rot(0,ruota,0);T=lambda p:tuple(c+R@(A(*p)*q));pe='pelle'
    E=lambda p,r,m=pe:(m,lambda P:el(P,T(p),tuple(A(*r)*q),R));C=lambda a,b,r1,r2,m=pe:(m,lambda P:rc(P,T(a),T(b),r1*q,r2*q))
    j=.9 if donna else 1
    v=[E((0,.022,-.012),(.074,.088,.09)),E((0,-.035,.022),(.056*j,.062,.06)),E((0,-.085,.056),(.024*j,.02,.022)),C((0,.016,.081),(0,-.02,.0955),.0075*j,.0098*j),E((0,.03,.07),(.05,.013,.018)),C((0,-.05,-.01),(0,-.17,-.02),.045*j,.05*j)]
    for k in(-1,1):v+=[E((k*.04,-.02,.056),(.022,.018,.024)),E((k*.0095,-.0235,.086),(.0075,.0062,.0085)),E((k*.0765,-.005,-.008),(.011,.024,.015)),E((k*.04,-.06,.03),(.02,.024,.03))]
    s.gruppo(.028*q,v,sub=[(.016*q,lambda P,k=k:el(P,T((k*.0285,.008,.099)),tuple(A(.0185,.0115,.021)*q),R)) for k in(-1,1)],unione=.01*q)
    for k in(-1,1):
        s.gruppo(0,[E((k*.0285,.0075,.0705),(.0145,.0125,.0135),'occhio')],unione=0);s.gruppo(.004*q,[C((k*.0135,.0125,.0835),(k*.030,.019,.086),.0034,.0036),C((k*.030,.019,.086),(k*.045,.010,.0755),.0036,.003),C((k*.015,.002,.0835),(k*.043,.002,.0775),.0026,.0026)],unione=.006*q)
        s.gruppo(.004*q,[C((k*.013,.036,.0905),(k*.034,.043,.0855),.0045*j,.0045*j,'capelli'),C((k*.034,.043,.0855),(k*.05,.034,.072),.0045*j,.002,'capelli')],unione=.004*q)
    s.gruppo(.006*q,[C((-.021,-.0515,.0835),(0,-.0475,.0935),.003,.0055,'labbra'),C((0,-.0475,.0935),(.021,-.0515,.0835),.0055,.003,'labbra'),C((-.017,-.056,.084),(.017,-.056,.084),.0055,.0055,'labbra')],sub=[(.002*q,lambda P:rc(P,T((-.022,-.0525,.092)),T((.022,-.0525,.092)),.0012*q,.0012*q))],unione=.006*q)
    rng=np.random.RandomState(7);f=lambda P:.0035*q*np.sin(np.arctan2((P-c)[:,0],(P-c)[:,2])*46+P[:,1]*30/q*.2+3*np.sin(P[:,1]*11/q*.3))
    if barba:
        L=[E((0,-.085,.045),(.05,.05,.045),'capelli'),E((0,-.13,.05),(.04,.05,.034),'capelli'),E((0,-.175,.048),(.022,.04,.022),'capelli')]
        for k in(-1,1):L+=[C((k*.004,-.036,.101),(k*.034,-.056,.082),.0085,.005,'capelli'),C((k*.064,.0,.028),(k*.052,-.07,.045),.014,.024,'capelli')]
        s.gruppo(.03*q,L,sub=[(.006*q,lambda P:el(P,T((0,-.0535,.102)),tuple(A(.02,.0085,.03)*q),R))],dis=f,unione=.006*q)
    if capelli:
        L=[E((0,.045,-.022),(.084,.08,.094),'capelli'),E((0,-.0,-.055),(.08,.09,.062),'capelli')]
        if donna:
            for k in(-1,1):L+=[C((k*.055,.05,.03),(k*.084,-.03,.004),.024,.026,'capelli'),C((k*.084,-.03,.004),(k*.088,-.16,-.0),.026,.028,'capelli'),C((k*.088,-.16,0),(k*.075,-.30,.035),.028,.022,'capelli'),C((k*.075,-.30,.035),(k*.07,-.43,.045),.022,.004,'capelli')]
            L+=[C((0,-.02,-.07),(0,-.25,-.10),.075,.075,'capelli'),C((0,-.25,-.10),(0,-.47,-.115),.075,.03,'capelli')]
        else:
            for k in(-1,1):L+=[C((k*.074,.04,-.0),(k*.08,-.08,-.018),.018,.024,'capelli'),C((k*.08,-.08,-.018),(k*.07,-.15,-.02),.024,.012,'capelli')]
            L+=[C((0,-.03,-.075),(0,-.15,-.075),.055,.045,'capelli')]
        s.gruppo(.03*q,L,sub=[(.012*q,lambda P:el(P,T((0,-.03,.095)),tuple(A(.062,.092,.075)*q),R))],dis=f,unione=.004*q)
    return T
def iridi(v,m,c,q,ruota=0):
    R=rot(0,ruota,0);l=((v-A(*c))@R)/q
    for k in(-1,1):m[(m==ID['occhio'])&(np.hypot(l[:,0]-k*.0278,l[:,1]-.0075)<.0072)]=ID['iride']
    return m
def veste(prof,ez,pieghe,amp,m,seme=0,spess=None,ymin=None,ymax=None,aperta=None,cz=0,cx=0):
    ys=A(*[p[0] for p in prof]);rs=A(*[p[1] for p in prof]);zs=A(*[(p[2] if len(p)>2 else 0) for p in prof])
    from scipy.interpolate import PchipInterpolator as I
    fr,fz=I(ys,rs),I(ys,zs)
    def f(P):
        y=np.clip(P[:,1],ys[0],ys[-1]);x=P[:,0]-cx;z=(P[:,2]-cz-fz(y))/ez;a=np.arctan2(x,z);r=np.hypot(x,z);t=np.clip(1-(y-ys[0])/(ys[-1]-ys[0]),0,1)
        w=a+.35*np.sin(y*9+seme)+.2*np.sin(a*2+seme);fo=np.sin(w*pieghe)+.5*np.sin(w*pieghe*1.7+1.3+seme+y*4);fo=np.sign(fo)*np.abs(fo)**.8
        d=(r-fr(y)*(1+amp*fo*t**1.3))*.75*min(1,ez);d=np.maximum(d,np.maximum(ys[0]-P[:,1],P[:,1]-ys[-1]))
        if spess:d=np.maximum(d,-(d+spess))
        if aperta:d=np.maximum(d,(aperta[0]+aperta[1]*(y-ys[0])/(ys[-1]-ys[0])-np.abs(a))*r*.8)
        return d
    return(m,f)
def mano(s,p,d,q,m='pelle'):
    p,d=A(*p),A(*d);d/=np.linalg.norm(d);s.gruppo(.008*q,[(m,lambda P:rc(P,tuple(p-d*.02*q),tuple(p+d*.012*q),.021*q,.024*q)),(m,lambda P:rc(P,tuple(p+d*.012*q+A(.012,.014,0)*q),tuple(p+d*.03*q+A(-.002,.02,0)*q),.009*q,.008*q))]+[(m,lambda P,i=i:rc(P,tuple(p+d*.02*q+A(0,(i-1.5)*.0115,0)*q),tuple(p+d*.034*q+A(-.008,(i-1.5)*.0115,0)*q),.0085*q,.0075*q)) for i in range(4)],unione=.004)
def braccio(s,pts,rs,m,k=.03,pieg=0,un=.02,seme=0):
    s.gruppo(k,[(m,lambda P,i=i:rc(P,pts[i],pts[i+1],rs[i],rs[i+1])) for i in range(len(pts)-1)],dis=(lambda P:pieg*np.sin(P[:,1]*70+P[:,0]*40+seme+2*np.sin(P[:,2]*30))) if pieg else None,unione=un)
def fante():
    s=S();c=(0,.80,.012);q=.80
    for k,x,z in((1,.072,-.02),(-1,-.07,.055)):
        s.gruppo(.02,[('stoffa2',lambda P,x=x,z=z:rc(P,(x*.8,.42,0),(x,.29,z*.7+.018),.056,.04)),('stoffa2',lambda P,x=x,z=z:rc(P,(x,.29,z*.7+.018),(x*1.02,.18,z-.012),.04,.028))],peso=1,unione=.01)
        s.gruppo(.016,[('cuoio',lambda P,x=x,z=z:rc(P,(x*1.0,.235,z*.85),(x*1.02,.16,z-.012),.037,.031)),('cuoio',lambda P,x=x,z=z:rc(P,(x*1.05,.143,z-.015),(x*1.25,.139,z+.075),.026,.02))],sub=[(.002,lambda P:P[:,1]-.124)],peso=1,unione=.004)
    s.gruppo(.0,[veste([(.33,.142),(.4,.122),(.47,.103),(.53,.112),(.61,.122),(.66,.098),(.69,.05)],.78,9,.09,'stoffa')],dis=lambda P:-.0032*np.abs(np.sin(np.arctan2(P[:,0],P[:,2])*11))*(P[:,1]>.47)+.0022*np.abs(np.sin(P[:,1]*60))*(P[:,1]>.47))
    s.gruppo(.0,[('cuoio',lambda P:np.maximum((np.hypot(P[:,0],P[:,2]/.78)-.1105)*.8,np.abs(P[:,1]-.468)-.013))]);s.gruppo(0,[('metallo',lambda P:el(P,(0,.468,.088),(.017,.017,.006)))])
    s.gruppo(.03,[('cotta',lambda P:rc(P,(0,.70,-.005),(0,.665,0),.062,.088,1.1)),('cotta',lambda P:rc(P,(-.09,.635,0),(.09,.635,0),.05,.05))],unione=.006,dis=lambda P:.0012*np.sin(P[:,1]*330)*np.sin(np.arctan2(P[:,0],P[:,2])*60))
    braccio(s,[(.115,.63,0),(.178,.53,.02),(.19,.50,.135)],[.046,.037,.027],'cotta');braccio(s,[(-.115,.63,0),(-.175,.53,.03),(-.10,.485,.135)],[.046,.037,.028],'cotta')
    mano(s,(.192,.50,.155),(-.2,0,1),.95,'cuoio');mano(s,(-.09,.485,.15),(.6,0,.8),.95,'cuoio')
    testa(s,c,q,capelli=0);T=A(*c)
    # cuffia di maglia e cappello di ferro
    s.gruppo(.02,[('cotta',lambda P:el(P,tuple(T+A(0,.01,-.012)),(.071,.082,.082))),('cotta',lambda P:rc(P,tuple(T+A(0,-.06,-.01)),tuple(T+A(0,-.13,-.01)),.058,.075))],sub=[(.006,lambda P:el(P,tuple(T+A(0,-.012,.085)),(.045,.058,.055)))],dis=lambda P:.001*np.sin(P[:,1]*340)*np.sin(np.arctan2(P[:,0],P[:,2])*60),unione=.003)
    def capp(P):
        p=P-T;r=np.hypot(p[:,0],p[:,2]);a=el(P,tuple(T+A(0,.04,-.004)),(.081,.085,.09));a=np.maximum(a,.036-p[:,1]);b=np.maximum(np.abs(p[:,1]-(.044-.32*np.maximum(r-.07,0)))-.0045,r-.142)*.9;return np.minimum(a,b)
    s.gruppo(0,[('metallo',capp),('metallo',lambda P:rc(P,tuple(T+A(0,.06,-.09)),tuple(T+A(0,.06,.085)),.004,.004)*1)],unione=.004)
    g=lambda v:np.clip((.42-v[:,1])/.28,0,1)
    def d(v,m,N):return iridi(v,m.copy(),c,q)
    return unisci([rete(s,(-.24,.12,-.16),(.26,.70,.22),.0085,5200,d,g),rete(s,(-.15,.70,-.15),(.15,.94,.17),.0052,4800,d,g)])
def alfiere():
    s=S();c=(0,1.105,.01);q=.88
    for k,x,z in((1,.088,-.03),(-1,-.085,.06)):
        s.gruppo(.012,[('metallo',lambda P,x=x,z=z:rc(P,(x*.8,.60,0),(x,.41,z*.7+.02),.075,.05)),('metallo',lambda P,x=x,z=z:rc(P,(x,.36,z*.75+.015),(x*1.02,.19,z-.01),.044,.031)),('metallo',lambda P,x=x,z=z:el(P,(x*1.02,.29,z-.012),(.047,.075,.05)))],peso=1,unione=.006)
        s.gruppo(.008,[('oro',lambda P,x=x,z=z:el(P,(x,.39,z*.72+.045),(.042,.045,.03))),('metallo',lambda P,x=x,z=z:el(P,(x*1.45,.39,z*.72+.02),(.012,.035,.035)))],peso=1,unione=.004)
        s.gruppo(.014,[('metallo',lambda P,x=x,z=z:rc(P,(x*1.05,.152,z-.02),(x*1.28,.143,z+.105),.034,.019))],sub=[(.002,lambda P:P[:,1]-.124)],dis=lambda P:.0016*np.sin(P[:,2]*170),peso=1,unione=.004)
    s.gruppo(0,[veste([(.40,.17),(.5,.152),(.60,.138),(.68,.122),(.76,.137),(.86,.15),(.92,.13),(.965,.07)],.74,8,.12,'stoffa',seme=2)],dis=lambda P:0*P[:,0])
    s.gruppo(0,[('cuoio',lambda P:np.maximum((np.hypot(P[:,0],P[:,2]/.74)-.1295)*.8,np.abs(P[:,1]-.655)-.015))]);s.gruppo(0,[('oro',lambda P:el(P,(0,.655,.1),(.021,.021,.007)))])
    s.gruppo(.01,[('metallo',lambda P:rc(P,(0,.985,-.005),(0,.94,0),.06,.085))],dis=lambda P:.002*np.sin(P[:,1]*190),unione=.004)
    for k in(-1,1):
        s.gruppo(.012,[('metallo',lambda P,k=k:el(P,(k*.158,.905,0),(.068,.056,.075),rot(0,0,-k*.35))),('metallo',lambda P,k=k:el(P,(k*.186,.862,.004),(.056,.028,.062),rot(0,0,-k*.5))),('metallo',lambda P,k=k:el(P,(k*.198,.828,.006),(.05,.026,.056),rot(0,0,-k*.6)))],unione=.003)
    braccio(s,[(.185,.86,0),(.235,.72,.03),(.215,.73,.17)],[.043,.040,.03],'metallo',.012);braccio(s,[(-.185,.86,0),(-.235,.71,.02),(-.155,.655,.13)],[.043,.040,.03],'metallo',.012)
    for p in((.235,.72,.025),(-.235,.71,.015)):s.gruppo(0,[('oro',lambda P,p=p:el(P,p,(.044,.036,.044)))],unione=.004)
    mano(s,(.215,.735,.195),(-.1,0,1),1.25,'metallo');mano(s,(-.14,.65,.145),(.7,0,.7),1.25,'metallo')
    testa(s,c,q,capelli=0);T=A(*c)
    def elm(P):
        p=P-T;a=el(P,tuple(T+A(0,.02,-.008)),(.084,.104,.1));n=rc(P,tuple(T+A(0,-.03,-.02)),tuple(T+A(0,-.115,-.02)),.079,.075);co=rc(P,tuple(T+A(0,.10,.055)),tuple(T+A(0,.10,-.085)),.008,.008);d=smin(smin(a,n,.02),co,.02);v=np.maximum(np.maximum(el(P,tuple(T+A(0,-.018,.09)),(.047,.068,.06)),-(P[:,1]*0+1)),-10);return -smin(-d,v,.006)
    s.gruppo(0,[('metallo',elm)],unione=.002)
    s.gruppo(0,[('oro',lambda P:np.maximum(np.abs(el(P,tuple(T+A(0,.02,-.008)),(.087,.107,.103)))-.003,np.abs(P[:,1]-T[1]-.058)-.006))],unione=.002)
    s.gruppo(.01,[('stoffa',lambda P,i=i:rc(P,tuple(T+A((i-2)*.006,.115,-.03)),tuple(T+A((i-2)*.012,.16-.012*abs(i-2),-.10)),.014,.018)) for i in range(5)]+[('stoffa',lambda P,i=i:rc(P,tuple(T+A((i-2)*.012,.16-.012*abs(i-2),-.10)),tuple(T+A((i-2)*.016,.04,-.165)),.018,.005)) for i in range(5)],dis=lambda P:.0025*np.sin(P[:,0]*300+P[:,1]*60),unione=.002)
    g=lambda v:np.clip((.58-v[:,1])/.44,0,1);dd=lambda v,m,N:iridi(v,m.copy(),c,q)
    return unisci([rete(s,(-.31,.12,-.2),(.31,.985,.27),.0095,10500,dd,g),rete(s,(-.13,.985,-.2),(.13,1.29,.16),.005,9000,dd,g)])
def re_():
    s=S();c=(0,1.205,.012);q=.98
    s.gruppo(0,[veste([(.12,.255),(.25,.225),(.45,.19),(.66,.15),(.74,.14),(.86,.155),(.97,.158),(1.04,.12),(1.08,.06)],.8,9,.13,'stoffa',seme=1)])
    s.gruppo(0,[('cuoio',lambda P:np.maximum((np.hypot(P[:,0],P[:,2]/.8)-.148)*.8,np.abs(P[:,1]-.725)-.017))]);s.gruppo(0,[('oro',lambda P:el(P,(0,.725,.12),(.026,.026,.009)))])
    s.gruppo(0,[veste([(.118,.335,-.045),(.3,.30,-.04),(.6,.25,-.03),(.85,.212,-.015),(.93,.18,-.01),(.975,.14,-.008),(.99,.10,-.005)],.9,8,.13,'manto',seme=4,spess=.02,aperta=(1.05,-.5))],unione=.002)
    er=lambda P:.0035*noise(P,75)
    s.gruppo(.03,[('ermellino',lambda P,i=i:rc(P,(np.sin(i/18*6.283)*.165,1.0-.012*np.cos(i/18*6.283),np.cos(i/18*6.283)*.135),(np.sin((i+1)/18*6.283)*.165,1.0-.012*np.cos((i+1)/18*6.283),np.cos((i+1)/18*6.283)*.135),.048,.048)) for i in range(18)]+[('ermellino',lambda P:rc(P,(0,1.09,-.01),(0,1.03,0),.07,.115,1.15))],dis=er,unione=.003)
    for k in(-1,1):s.gruppo(.02,[('ermellino',lambda P,k=k:rc(P,(k*.10,.96,.12),(k*.185,.55,.155),.034,.032)),('ermellino',lambda P,k=k:rc(P,(k*.185,.55,.155),(k*.255,.14,.165),.032,.036))],sub=[(.002,lambda P:P[:,1]-.122)],dis=er,unione=.004)
    for k in(-1,1):
        braccio(s,[(k*.16,.93,.0),(k*.22,.76,.08),(k*.07,.735,.215)],[.062,.062,.045],'stoffa',.03,.003,.01,k)
        s.gruppo(0,[('oro',lambda P,k=k:rc(P,(k*.088,.738,.20),(k*.072,.735,.213),.049,.049))],unione=.003)
    mano(s,(.028,.725,.245),(-.9,0,.4),1.25);mano(s,(-.026,.755,.245),(.9,0,.4),1.25)
    testa(s,c,q,barba=1)
    s.gruppo(.008,[('oro',lambda P,i=i:rc(P,(np.sin(a:=i/7*6.283+.0)*.135,.93-.05*max(0,np.cos(a)),np.cos(a)*.13+.01),(np.sin(a)*.137,.93-.05*max(0,np.cos(a)),np.cos(a)*.132+.012),.0001,.0001)) for i in range(1)])
    def d(v,m,N):
        m=iridi(v,m.copy(),c,q);x,y,z=v.T;e=m==ID['ermellino']
        for i in range(90):
            r=np.random.RandomState(i);a=r.rand()*6.283;p=A(np.sin(a)*.2,.96+.1*r.rand(),np.cos(a)*.17) if i<38 else A((1 if i%2 else -1)*(np.interp(t:=r.rand(),[0,.5,1],[.10,.185,.255])+.03*(r.rand()-.5)),np.interp(t,[0,.5,1],[.96,.55,.14]),.185)
            m[e&(np.hypot(np.hypot(x-p[0],(y-p[1])*.45),(z-p[2])*.5)<.0085)]=ID['scuro']
        st=m==ID['stoffa'];m[st&(y<.165)]=ID['oro'];ma=m==ID['manto'];m[ma&(y<.15)]=ID['oro'];return m
    o=lambda v,m:np.where((m==ID['manto'])|((m==ID['oro'])&(v[:,1]<.2)&(v[:,2]<0)),np.clip((.75-v[:,1])*.55,0,.35),0)
    return unisci([rete(s,(-.37,.115,-.40),(.37,1.06,.32),.0105,13500,d,None,o),rete(s,(-.18,1.06,-.16),(.18,1.34,.17),.0052,11500,d,None,o)])
def regina():
    s=S();c=(0,1.165,.02);q=.92
    s.gruppo(0,[veste([(.12,.31,-.02),(.2,.285,-.02),(.38,.225,-.01),(.55,.165),(.68,.108),(.735,.085),(.78,.088),(.86,.112),(.905,.118,.006),(.96,.105),(1.0,.05)],.86,12,.12,'stoffa',seme=3)])
    s.gruppo(.03,[('stoffa',lambda P,k=k:el(P,(k*.043,.885,.07),(.045,.045,.042))) for k in(-1,1)],unione=.03)
    s.gruppo(.03,[('pelle',lambda P:rc(P,(0,1.0,0),(0,.965,.012),.04,.066,1.35)),('pelle',lambda P:rc(P,(-.075,.965,-.002),(.075,.965,-.002),.034,.034))],unione=.006)
    s.gruppo(0,[veste([(.118,.375,-.10),(.3,.30,-.075),(.6,.20,-.05),(.85,.165,-.03),(.95,.14,-.02),(.99,.10,-.015)],.95,9,.13,'manto',seme=6,spess=.018,aperta=(1.75,-.35))],unione=.002)
    for k in(-1,1):
        braccio(s,[(k*.105,.945,.0),(k*.16,.80,.03),(k*.055,.70,.15)],[.038,.034,.026],'stoffa',.02,.0018,.012,k)
        s.gruppo(.01,[('manto',lambda P,k=k:rc(P,(k*.145,.775,.045),(k*.1,.72,.115),.036,.05)),('manto',lambda P,k=k:rc(P,(k*.1,.72,.115),(k*.125,.60,.12),.045,.012))],dis=lambda P:.0025*np.sin(P[:,0]*130+P[:,1]*50),unione=.004)
    mano(s,(.022,.69,.172),(-.85,0,.5),.98);mano(s,(-.02,.712,.172),(.85,0,.5),.98)
    testa(s,c,q,donna=1)
    s.gruppo(0,[('oro',lambda P:np.maximum((np.hypot(P[:,0],P[:,2]/.86)-.0935)*.8,np.abs(P[:,1]-(.735-.35*np.maximum(P[:,2],0)))-.011))],unione=.002)
    def d(v,m,N):
        m=iridi(v,m.copy(),c,q);x,y,z=v.T;st=m==ID['stoffa'];m[st&(y<.158)]=ID['oro'];m[(m==ID['manto'])&(y<.148)]=ID['oro'];pan=st&(z>0)&(np.abs(x)<(.7-y)*.34)&(y<.70)&(y>.158);m[pan]=ID['stoffa2'];b=st&(z>0)&(y<.70)&(y>.158)&(np.abs(np.abs(x)-(.7-y)*.34)<.0085);m[b]=ID['oro'];return m
    o=lambda v,m:np.where((m==ID['manto'])|((m==ID['oro'])&(v[:,1]<.2)&(v[:,2]<-.1)),np.clip((.7-v[:,1])*.5,0,.32),0)
    return unisci([rete(s,(-.41,.115,-.50),(.41,1.0,.33),.0108,14000,d,None,o),rete(s,(-.17,1.0,-.22),(.17,1.29,.16),.0046,16500,d,None,o)])
if __name__=='__main__':
    for n,p in(('anello',(.0355,.932,.572)),('r0',(.038,.93,.565)),('r1',(.075,.86,.44)),('r2',(.098,.85,.28)),('r3',(.06,.885,.13)),('r4',(0,.905,.1))):print(n,finale(TH(p)).round(4).tolist())
    out=sys.argv[1];H={};B=b''
    for n,f in(('n',cavallo),('p',fante),('b',alfiere),('k',re_),('q',regina)):
        v,N,t,m,ao,g,o=f();nv=len(v);print(n,'vertici',nv,'triangoli',len(t),'min',v.min(0).round(2),'max',v.max(0).round(2),flush=True);assert nv<65536
        P=np.round(v*20000).clip(-32767,32767).astype('<i2');NN=np.round(N*127).astype('i1')
        rec=[P.tobytes(),NN.tobytes(),m.astype('u1').tobytes(),np.round(ao*255).clip(0,255).astype('u1').tobytes(),np.round(np.where(g>0,-g,o)*127).clip(-127,127).astype('i1').tobytes(),t.astype('<u2').tobytes()]
        H[n]=[nv,len(t)*3,len(B)];x=b''.join(r+b'\0'*(-len(r)%4) for r in rec);B+=x
    h=json.dumps({'m':MAT,'p':H}).encode();h+=b' '*(-len(h)%4);open(out,'wb').write(struct.pack('<I',len(h))+h+B);print('KB',(len(B)+len(h))//1024)
