# Coiffures en vraies mèches : chaque mèche part d'une racine, suit le crâne, puis retombe. À lancer après build.py et tete.py.
# Écrit les maillages hair2, 5, 6, 7, 8, 9, 10, 11 (hi et lo) de joueur.json, avec un attribut « lk » par sommet : cos et sin de l'angle autour de la mèche, avancée (racine → pointe), numéro.
import numpy as np,json,os,sys
ICI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,ICI)
import build as K
import trimesh
from skimage.measure import marching_cubes
R=os.path.join(ICI,'../../');sm=K.sm;nz=lambda a:a/(np.linalg.norm(a)+1e-12)
def ell(p,c,r):
    p=p-np.array(c);a=p/r;b=a/r;k0=np.linalg.norm(a,axis=-1);k1=np.linalg.norm(b,axis=-1)+1e-12;return k0*(k0-1)/k1
def smin(a,b,k):h=np.maximum(k-abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def skull(p):return smin(ell(p,(0,1.706,-.020),(.0755,.092,.0955)),ell(p,(0,1.716,.018),(.066,.062,.063)),.03)
def seg(p,a,b,r):a=np.array(a);b=np.array(b);t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-a-np.multiply.outer(t,b-a),axis=-1)-r
# ce que les cheveux longs ne doivent pas traverser : crâne, joues, oreilles, cou
def tete(p):
    q=p*np.array([0,1,1])+np.abs(p)*np.array([1,0,0]);d=smin(skull(p),ell(p,(0,1.645,.024),(.060,.080,.062)),.02);return np.minimum(np.minimum(d,ell(q,(.0742,1.679,-.013),(.011,.027,.018))),seg(p,(0,1.61,-.030),(0,1.44,-.022),.056))
def grad(fn,p,e=.0008):
    P=p+np.vstack([np.eye(3)*e,-np.eye(3)*e]);d=fn(P);return nz(d[:3]-d[3:])
def hln(p):
    p=np.atleast_2d(p);t=np.degrees(np.arctan2(p[:,2],np.abs(p[:,0])));m=lambda a,b,k:a+(b-a)*k
    return p[:,1]-np.where(t>62,m(1.7445,1.7535,(t-62)/28),np.where(t>38,m(1.722,1.7445,(t-38)/24),np.where(t>10,m(1.672,1.722,sm(6,40,t)),np.where(t>-12,m(1.688,1.672,sm(-12,10,t)),np.where(t>-40,m(1.632,1.688,sm(-40,-12,t)),m(1.598,1.632,sm(-90,-40,t)))))))
def sur(p,h=0,fn=skull,n=5):
    p=np.array(p,float)
    for _ in range(n):p=p-grad(fn,p)*(float(fn(p[None])[0])-h)
    return p
S1=lambda a:np.sign(a) if a else 1.
# points bien répartis sur le cuir chevelu
def semis(n,bas=.006,seed=1,jit=.35):
    i=np.arange(n*3)+.5;y=1-1.72*i/(n*3);th=np.pi*(1+5**.5)*i;r=np.sqrt(1-y*y);D=np.stack([r*np.cos(th),y,r*np.sin(th)],1);P=np.array([sur((0,1.71,-.018)+d*.09) for d in D]);P=P[hln(P)>bas]
    k=max(1,len(P)/n);return P[(np.arange(int(len(P)/k))*k).astype(int)]
CR=np.array([0.,1.795,-.045]) # épi, au sommet du crâne
class Coupe:
    def __init__(s,seed):s.r=np.random.RandomState(seed);s.L=[]
    def add(s,P,w,e=.45,tip=.25,root=.7,br=0,bump=0,bn=0,up=None):s.L.append(dict(P=np.array(P),w=w,e=e,tip=tip,root=root,br=br,bump=bump,bn=bn,up=up))
    # mèche couchée : suit le crâne à la hauteur h(u)
    def couche(s,p,dirf,L,h,n=9,**k):
        P=[sur(p,h(0))];d=None
        for i in range(n):
            u=(i+1)/n;q=P[-1];g=grad(skull,q);t=np.array(dirf(q,u),float);t=nz(t-g*(t@g));d=t if d is None else nz(d*.35+t*.65);P.append(sur(q+d*L/n,h(u),n=3))
        s.add(P,**k)
    # mèche qui tombe : pesanteur, et on ne traverse ni le visage ni le cou
    def tombe(s,p,d0,L,h,bas,n=12,g=.30,onde=0,ph=0,vis=.050,serre=0,**k):
        P=[sur(p,-.002)];d=nz(np.array(d0,float))
        for i in range(n):
            u=(i+1)/n;q=P[-1];ax=np.array([q[0],0,q[2]+.022]);d=nz(d*(1-g)+np.array([0,-1.,0])*g-nz(ax)*serre*g*float(sm(1.69,1.63,q[1])));q=P[-1]+d*L/n+np.array([np.cos(ph),0,np.sin(ph)])*onde*np.cos(u*11+ph)*L/n
            for _ in range(3):
                t=float(tete(q[None])[0])
                if t<h:q=q+grad(tete,q)*(h-t)
            if q[2]>.012 and q[1]<1.742:
                if abs(q[0])<vis:q[0]=S1(q[0] or p[0])*vis
            d=nz(q-P[-1]);P.append(q)
            if q[1]<bas:break
        s.add(P,**k)
def reech(P,n):
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];x=np.linspace(0,s[-1],n+1);return np.stack([np.interp(x,s,P[:,k]) for k in range(3)],1)
def adouc(P,it=2):
    for _ in range(it):Q=P.copy();Q[1:-1]=P[1:-1]*.5+(P[:-2]+P[2:])*.25;P=Q
    return P
# tubes aplatis : côtés, tronçons
def tubes(C,sides,segs,pas=1,wk=1.,skin=.35):
    V=[];N=[];F=[];A=[];o=0
    for j,l in enumerate(C.L[::pas]):
        n=segs if not l['bn'] or sides<4 else l['bn'];P=reech(adouc(l['P']),n);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;ident=C.r.randint(1,255);a=np.arange(sides)*2*np.pi/sides
        for i in range(n+1):
            u=i/n;g=grad(tete,P[i]) if l['up'] is None else np.array(l['up'](P[i],u),float);g=nz(g-T[i]*(g@T[i]));b=np.cross(T[i],g)
            f=l['root']+(1-l['root'])*min(1,u/.22);f*=1-(1-l['tip'])*max(0,(u-.55)/.45)**1.5;f*=1+l['bump']*np.sin(u*n*np.pi/2*1.0+j) ;w=l['w']*wk*f*.5;c,s=np.cos(a),np.sin(a)
            nn=np.outer(c*l['e'],b)+np.outer(s,g);nn/=np.linalg.norm(nn,axis=1,keepdims=True);sk=.62 if l['e']<.4 else skin;V.append(P[i]+np.outer(c*w,b)+np.outer(s*w*l['e'],g));nn=nn*(1-sk)+g*sk;N.append(nn/np.linalg.norm(nn,axis=1,keepdims=True))
            A.append(np.stack([c*127+128,s*127+128,np.full(sides,u*255),np.full(sides,ident)],1))
            if i<n:
                for k in range(sides):q=o+i*sides+k;r=o+i*sides+(k+1)%sides;F+=[[q,r,q+sides],[r,r+sides,q+sides]]
        e=o+n*sides
        for k in range(1,sides-1):F.append([e,e+k,e+k+1])
        o+=(n+1)*sides
    V=np.vstack(V);F=np.array(F);N=np.vstack(N);f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);return V,(F if (f*N[F].sum(1)).sum()>0 else F[:,::-1]),N,np.vstack(A)
# dessous : l'ancien volume, rentré de « iso », pour qu'on ne voie jamais la peau entre les mèches
def dessous(m,iso,nb,h=.0030):
    lo,hi=(-.17,1.48,-.19),(.17,1.90,.15);g=K.grid(100+m,lo,hi,h);v,f,_,_=marching_cubes(g,-iso);v=v*h+np.array(lo);f=f[:,::-1].astype(np.int64);v,f=K.keep(v,f,60);a,b=K.deci(v,f,nb);n=K.norm(100+m,a,.001);b=K.orient(a,b,n)
    t=np.arctan2(a[:,0],a[:,2]);r=np.random.RandomState(m).randint(90,160,len(a));return a,b,n,np.stack([np.cos(t*5)*127+128,np.sin(t*5)*127+128,np.full(len(a),70),np.zeros(len(a))],1)
i=np.arange(160)+.5;ph=np.arccos(1-2*i/160);th=np.pi*(1+5**.5)*i;DIR=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)
def ouvert(V,F,N):
    # lumière reçue : rayons courts (6 cm), la tête bouche aussi
    T=trimesh.Trimesh(V,F,process=False);o=np.zeros(len(V));t=np.zeros(len(V));lim=.05
    for d in DIR:
        c=N@d;m=np.where(c>.05)[0];O=V[m]+N[m]*8e-4;h=T.ray.intersects_first(O,np.repeat(d[None],len(m),0));H=h>=0;k=np.ones(len(m))
        if H.any():
            tri=V[F[h[H]]];nrm=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);dist=((tri[:,0]-O[H])*nrm).sum(1)/((nrm@d)+1e-12);k[H]=np.clip(np.abs(dist)/lim,0,1)
        k*=np.clip(skull(O+d*.03)/.02+.5,0,1);o[m]+=c[m]*k;t[m]+=c[m]
    return np.clip(o/np.maximum(t,1e-6),0,1)
def coupes():
    r=np.random.RandomState(7);U=lambda a,b:a+(b-a)*r.rand();D={}
    # 2 court : mèches courtes couchées vers l'avant, en épi depuis le sommet
    c=Coupe(2)
    for p in semis(170,.010):
        top=float(sm(1.735,1.775,p[1]));fr=float(sm(.0,.06,p[2]));y=U(-.5,.5);av=nz(p-CR);d=av*(1-.4*fr)+np.array([.35*np.sign(y)*.6+y*.5,0,.55*top]);hh=.0065+.0125*top+U(0,.004)*top
        c.couche(p,lambda q,u,d=d:d,.022+.022*top+U(0,.008),lambda u,h=hh,k=top:.0035+(h-.0035)*np.sin(min(1,u*1.25)*np.pi/2)+.004*k*u,n=6,w=.0125+.003*top,e=.52,tip=.18)
    D[2]=(c,30,(4,5),(0,800),(3,2,2,1.7,140))
    # 5 mèche : volume relevé devant, couché vers l'arrière et sur le côté
    c=Coupe(5)
    for a in range(9):
        for b in range(12):
            x=(b-5.5)*.0112+U(-.003,.003);z=.066-a*.0165+U(-.004,.004);co=float(sm(.030,.060,abs(x)));p=sur((x,1.80-.030*co,z-.010*co));
            if hln(p)[0]<.003:p=sur((x,1.757,.075-abs(x)*.4))
            f=1-a/8;hh=(.013+.026*f**1.3+U(-.003,.005))*(1-.68*co);d=np.array([.42+U(-.18,.18)+.35*f,0,-1.]);c.couche(p,lambda q,u,d=d:d-np.array([.5*u,0,0]),.060+.030*f+U(-.008,.012),lambda u,h=hh,f=f:.004+h*np.sin(min(1,.10+u*1.05)*np.pi*.78)**.8,n=9,w=.0165,e=.5,tip=.12,root=.85)
    D[5]=(c,30,(4,6),(0,700),(3,3,2,1.7,150))
    # 6 crête : pointes dressées, plus hautes devant
    c=Coupe(6)
    for a in range(24):
        t=a/23;ang=np.radians(60+t*150)
        for b in range(7):
            x=(b-3)*.0072+U(-.002,.002);q=np.array([x,1.706+.11*np.sin(ang),-.012+.11*np.cos(ang)]);p=sur(q)
            if hln(p)[0]<.004:continue
            g=grad(skull,p);H=(.054-.022*t+.006*np.sin(t*9))*(1-.12*abs(b-3))+U(-.006,.006);ar=np.array([x*4+U(-.16,.16),0,U(-.12,.12)])+nz(np.cross(g,[1,0,0]))*(-.30-.15*t);P=[p-g*.004]
            for k in range(6):u=(k+1)/6;P.append(p+g*H*u+ar*H*u*u*.9)
            c.add(P,.0135,e=.62,tip=.06,root=1.,up=lambda q,u:(0,0,1.) if u<2 else 0)
    D[6]=(c,6,(4,4),None,(3,2,3,1.9,0))
    # 7 dreads : des racines partout, elles tombent autour de la tête
    c=Coupe(7)
    for p in list(semis(66,.006))+[sur((np.cos(a)*r,1.80,-.045+np.sin(a)*r)) for r,k in ((.012,4),(.032,9)) for a in np.arange(k)*6.283/k+r*9]+[q for q in semis(110,.010,0) if q[2]<-.045 and q[1]>1.66 and abs(q[0])<.062]:
        fr=float(sm(.0,.05,p[2]));sx=S1(p[0]);d=nz(p-CR)*np.array([1,.4,1]);d=np.array([d[0]*(1-.6*float(sm(-.03,-.09,p[2])))+sx*fr*1.1,.15,d[2]*(1-fr)-fr*.55]);c.tombe(p+0,d,.150+U(0,.045)+.06*float(sm(1.74,1.79,p[1])),.0085+.009*float(sm(1.74,1.79,p[1])),1.548+U(0,.02)+.018*float(sm(-.02,.05,p[2])),n=15,g=.27,onde=.10,ph=U(0,6.3),vis=.058,serre=.35,w=.0132,e=1.,tip=.72,root=.8,bump=.09,bn=10)
    D[7]=(c,30,(4,10),(0,420),(3,4,2,1.45,110))
    # 8 chignon : tout est tiré vers l'arrière, noué au sommet
    c=Coupe(8);B=np.array([0,1.776,-.116])
    for a in range(46):
        th=2*np.pi*(a+.5)/46;q=np.array([np.sin(th)*.085,1.70,-.018+np.cos(th)*.10]);y=np.linspace(1.60,1.80,60);Q=np.stack([np.full(60,q[0]),y,np.full(60,q[2])],1);Q=np.array([sur(x) for x in Q]);h=hln(Q);k=np.where(h>.001)[0];p=Q[k[0]] if len(k) else Q[-1]
        c.couche(p,lambda q,u:B-q,np.linalg.norm(B-p)*1.10,lambda u:.0022+.0075*np.sin(min(1,u*1.2)*np.pi/2),n=9,w=.0165,e=.40,tip=.75,root=.7)
    for a in range(18):
        ax=nz(np.array([U(-1,1),U(-1,1),U(-.5,.5)]));e1=nz(np.cross(ax,[.3,.5,.8]));e2=np.cross(ax,e1);s=U(0,6.3);rr=U(.024,.031);c.add([B+(e1*np.cos(s+t*4.6)+e2*np.sin(s+t*4.6))*rr*np.array([1.08,1,.95]) for t in np.linspace(0,1,10)],.017,e=.55,tip=.45,up=lambda q,u:q-B)
    for a in range(5):d=nz(np.array([U(-1,1),U(.1,1),U(-1,-.1)]));c.add([B+d*(.022+.036*t)+np.array([0,-.022*t*t,0]) for t in np.linspace(0,1,6)],.008,e=.6,tip=.05,up=lambda q,u:(0,1,.2))
    D[8]=(c,30,(4,8),(0,500),(3,4,2,1.6,110))
    # 9 mi-long : raie un peu sur le côté, deux rideaux qui dégagent le visage, pointes effilées vers l'extérieur
    c=Coupe(9);RX=.014
    for etage,nb in enumerate((14,13,12)):
        for a in range(nb):
            t=a/(nb-1);z=.076-t*.150
            for sx in (-1,1):
                p=sur((RX+sx*(.002+.022*etage),1.80,z+U(-.003,.003)));fr=float(sm(.02,.07,z));bas=1.558+.034*fr+U(-.004,.010)+.018*(2-etage)*(a%2)
                d=np.array([sx*1.0,.12*(etage<1),-.45*fr-.9*float(sm(.5,1.,t))-.10]);c.tombe(p,d,.30,.0050+.0036*(2-etage)+U(0,.0016),bas,n=20,g=.22,onde=.12,ph=.6*sx+a*.5+U(-.4,.4),vis=.064,serre=.55,w=.027+U(-.003,.003),e=.24,tip=.16,root=.8)
    for a in range(9): # derrière, au milieu : ferme la raie
        x=(a%5-2)*.011+(a//5)*.005;p=sur((x,1.80,-.052-.022*(a//5)));c.tombe(p,(x*6,.1,-1.),.30,.0085+.003*(1-a//5),1.556+U(0,.012),n=20,g=.22,onde=.10,ph=a*.7,vis=.0,serre=.5,w=.027,e=.24,tip=.18,root=.8)
    for a in range(16):
        th=np.radians(-168+a*156/15);p=sur((np.cos(th)*.08,1.722,-.018+np.sin(th)*.10))
        c.tombe(p,(np.cos(th)*.5,-1,np.sin(th)*.5),.21,.0050+U(0,.002),1.550+U(0,.014),n=14,g=.30,onde=.10,ph=a*.5,vis=.064,serre=.4,w=.028,e=.22,tip=.2)
    D[9]=(c,30,(4,9),(0,500),(3,5,2,1.55,130))
    # 10 tresses : rangs plaqués du front à la nuque, puis tresses qui pendent
    c=Coupe(10)
    for a in range(9):
        k=(a-4)/4;x0=k*.060;p=sur((x0,1.752-.030*k*k,.072-.052*k*k));P=[];q=p
        for i in range(60):
            g=grad(skull,q);t=np.array([-(q[0]-k*.040)*3.,0,0])+np.cross([1.,0,0],g)*-1+np.array([0,-.10,-1.])*k**4*1.6;t=nz(t-g*(t@g));q=sur(q+t*.0052,.0034,n=2);P.append(q)
            if q[2]<-.05 and q[1]<1.650+.015*k*k:break
        Q=np.array(P);z=np.arange(len(Q));Q=Q+np.outer(np.sin(z*np.pi)*.0008,[1,0,0]);c.add(Q,.0125,e=.78,tip=.9,root=.8,bump=.20,bn=min(46,len(Q)-1))
        e=Q[-1];c.tombe(e,(k*.35,-1,-.45),.085+U(0,.02),.0085,1.545,n=12,g=.35,vis=.058,w=.0118,e=.9,tip=.55,bump=.20,bn=14)
    D[10]=(c,5,(5,40),None,(3,7,1,1.0,0))
    # 11 queue de cheval : tout est tiré vers l'arrière, noué haut, puis la queue tombe dans la nuque en s'ouvrant un peu
    c=Coupe(11);B=np.array([0,1.762,-.122])
    for a in range(46):
        th=2*np.pi*(a+.5)/46;q=np.array([np.sin(th)*.085,1.70,-.018+np.cos(th)*.10]);y=np.linspace(1.60,1.80,60);Q=np.stack([np.full(60,q[0]),y,np.full(60,q[2])],1);Q=np.array([sur(x) for x in Q]);h=hln(Q);k=np.where(h>.001)[0];p=Q[k[0]] if len(k) else Q[-1]
        c.couche(p,lambda q,u:B-q,np.linalg.norm(B-p)*1.08,lambda u:.0022+.0070*np.sin(min(1,u*1.2)*np.pi/2),n=9,w=.0165,e=.40,tip=.75,root=.7)
    for a in range(12): # l'attache
        s=a/12*2*np.pi;c.add([B+np.array([np.cos(s+t)*.0165,np.sin(s+t)*.0165,-.004+.006*np.sin(3*s)*.4]) for t in np.linspace(0,.9,5)],.011,e=.8,tip=.9,root=.9,up=lambda q,u:q-B)
    for a in range(26):
        s=a*2.39996;rr=np.sqrt((a+.5)/26);o=np.array([np.cos(s)*rr,np.sin(s)*rr,0]);L=.225+U(-.030,.016);P=[]
        for t in np.linspace(0,1,13):
            ou=.011+.021*np.sin(min(1,t*1.5)*np.pi/2)*(1-.55*t*t);an=min(1,t/.30);z=-.004-.044*np.sin(an*np.pi/2)+.022*max(0,t-.3)*1.1;yy=.013*np.sin(an*np.pi)-L*max(0,t-.10)**1.12
            P.append(B+np.array([o[0]*ou+.004*np.sin(t*5+a),yy+o[1]*ou*(1-.7*an),z-o[1]*ou*.75*an]))
        c.add(P,.0150,e=.55,tip=.10,root=.75,up=lambda q,u:q-np.array([0,q[1],-.165]))
    D[11]=(c,30,(4,9),(0,480),(3,5,2,1.55,110))
    return D
if __name__=='__main__':
    j=json.load(open(R+'jeu/js/joueur.json'));K.out['mesh']={};j['mesh'].pop('hair1_fu',None)
    seul=[int(x) for x in sys.argv[1:]]
    for h,(c,_,(si,se),de,(ls,lg,pas,wk,ln)) in coupes().items():
        if seul and h not in seul:continue
        for tag in ('hi','lo'):
            H=tag=='hi';c.r=np.random.RandomState(h);X=[tubes(c,si if H else ls,se if H else lg,1 if H else pas,1. if H else wk)]
            if de and (H or ln):X.append(dessous(_,de[0],de[1] if H else ln))
            o=0;V=[];F=[];N=[];A=[]
            for v,f,n,a in X:V.append(v);F.append(f+o);N.append(n);A.append(a);o+=len(v)
            V,F,N,A=np.vstack(V),np.vstack(F),np.vstack(N),np.vstack(A);K.pack(f'hair{h}_{tag}',V,F,N,ouvert(V,F,N)**.75);m=K.out['mesh'][f'hair{h}_{tag}'];m['lk']=K.b64(np.clip(np.round(A),0,255).astype(np.uint8));j['mesh'][f'hair{h}_{tag}']=m
    if not seul:
        # coupes en volume : dégradé, bouclé, afro, barbe ; « fu » = base des couches de duvet
        for h,pas,L in ((1,.0024,(('hi',4200),('lo',420))),(3,.0026,(('hi',6000),('lo',800))),(4,.0034,(('fu',1300),)),(20,.0034,(('fu',900),))):
            v,f=K.mc(100+h,(-.17,1.40,-.19),(.17,1.90,.15),pas);v,f=K.keep(v,f,60)
            for tag,n in L:a,b=K.deci(v,f,n);nn=K.norm(100+h,a,.0008);b=K.orient(a,b,nn);o=K.ao(100+h,a,nn,(.003,.007,.016));K.pack(f'hair{h}_{tag}',a,b,nn,o);j['mesh'][f'hair{h}_{tag}']=K.out['mesh'][f'hair{h}_{tag}']
    s=json.dumps(j,separators=(',',':'));open(R+'jeu/js/joueur.json','w').write(s);print(len(s)//1024,'Ko')
