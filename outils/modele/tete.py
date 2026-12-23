# Tête des joueurs : sources/tete/base.npz (maillage de visage générique, voir LISEZ-MOI) → head_hi et head_lo de joueur.json.
# Le crâne est recalé sous les coiffures de sdf.c et le cou raccordé au col. À lancer après build.py.
import numpy as np,json,os,sys
ICI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,ICI)
import build as K
import trimesh
from scipy.spatial import cKDTree
R=os.path.join(ICI,'../../');Z=np.load(R+'sources/tete/base.npz');v,uv,f=Z['v'].astype(float),Z['uv'].astype(float),Z['f'].astype(int)
sm=K.sm
# soudure des coutures de texture
key=np.round(v*4e4).astype(int);u,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();V=v[first];UV=uv[first];F=inv[f];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0])]
def ell(p,c,r):
    p=p-np.array(c);a=p/r;b=a/r;k0=np.linalg.norm(a,axis=1);k1=np.linalg.norm(b,axis=1)+1e-12;return k0*(k0-1)/k1
def skull(p):
    a=ell(p,(0,1.706,-.020),(.0755,.092,.0955));b=ell(p,(0,1.716,.018),(.066,.062,.063));h=np.maximum(.03-abs(a-b),0)/.03;return np.minimum(a,b)-h*h*.0075
def grad(fn,p,e=.0008):
    g=np.stack([fn(p+np.eye(3)[k]*e)-fn(p-np.eye(3)[k]*e) for k in range(3)],1);return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-12)
def hln(p):
    t=np.degrees(np.arctan2(p[:,2],np.abs(p[:,0])));m=lambda a,b,k:a+(b-a)*k
    return p[:,1]-np.where(t>62,m(1.7445,1.7535,(t-62)/28),np.where(t>38,m(1.722,1.7445,(t-38)/24),np.where(t>10,m(1.672,1.722,sm(6,40,t)),np.where(t>-12,m(1.688,1.672,sm(-12,10,t)),np.where(t>-40,m(1.632,1.688,sm(-40,-12,t)),m(1.598,1.632,sm(-90,-40,t)))))))
# crâne : suit la forme sous les cheveux, sans toucher aux oreilles
x,y,z=V.T;ear=(np.abs(x)>.066)&(z>-.034)&(z<.030)&(y>1.635)&(y<1.722)
w=sm(-.022,.004,hln(V));w=np.where(ear,0,w)
adj=K.coo_matrix((np.ones(len(F)*6),(np.r_[F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]],np.r_[F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]])),shape=(len(V),)*2).tocsr();adj.data[:]=1;deg=np.asarray(adj.sum(1)).ravel()
for _ in range(3):w=.5*w+.5*(adj@w)/deg
for _ in range(4):V=V-grad(skull,V)*((skull(V)-.0005)*w)[:,None]
# adoucit l'ancienne ligne de cheveux en relief
s=np.clip(w*(1-w)*4,0,1)*(~ear)
for _ in range(10):V=V+((adj@V)/deg[:,None]-V)*(s*.6)[:,None]
# nez moins long que dans la base
V[:,2]-=.0065*np.exp(-((V[:,0]/.020)**2+((V[:,1]-1.648)/.020)**2))*sm(.085,.112,V[:,2])
# menton plus long, plus large et plus avancé que dans la base
k=1-sm(1.572,1.606,V[:,1]);fz=sm(.030,.070,V[:,2]);V[:,1]-=.0085*k*fz;V[:,2]+=.0060*fz*np.exp(-((V[:,0]/.024)**2+((V[:,1]-1.576)/.017)**2));V[:,0]*=1+.06*k*fz
# cou : s'allonge jusqu'au col et rejoint le tube d'origine
V[:,1]=np.where(V[:,1]<1.545,1.545-(1.545-V[:,1])*2.1,V[:,1]);nk=1-sm(1.540,1.585,V[:,1]+np.maximum(V[:,2]-.022,0)*1.6)
tube=lambda p:np.linalg.norm((p-np.array([0,0,-.022]))*[1,0,.98],axis=1)-.0525
nn=np.stack([V[:,0],0*V[:,0],V[:,2]+.022],1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;V=V-nn*(tube(V)*nk)[:,None]
F=F[V[F][:,:,1].max(1)>1.44]
# faces visibles seulement : l'intérieur de la bouche et des narines disparaît
yeux=[trimesh.creation.icosphere(subdivisions=3,radius=.0113) for _ in (0,1)];[e.apply_translation(c) for e,c in zip(yeux,((.0296,1.683,.0615),(-.0296,1.683,.0615)))]
T=trimesh.Trimesh(V,F,process=False);S=trimesh.util.concatenate([T]+yeux)
i=np.arange(400)+.5;ph=np.arccos(1-2*i/400);th=np.pi*(1+5**.5)*i;D=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)
def ouvert(P,N):
    o=np.zeros(len(P));t=np.zeros(len(P))
    for d in D:
        c=N@d;m=np.where(c>.02)[0];h=S.ray.intersects_any(P[m]+N[m]*3e-4,np.repeat(d[None],len(m),0));o[m]+=c[m]*~h;t[m]+=c[m]
    return o/np.maximum(t,1e-6)
C=V[F].mean(1);vis=(ouvert(C,T.face_normals)>.004)|(C[:,1]<1.592);F=F[vis];F=trimesh.Trimesh(V,F,process=False);V,F,UV=np.asarray(V),np.asarray(F.faces),UV
u=np.unique(F);mp=-np.ones(len(V),int);mp[u]=np.arange(len(u));V,UV,F=V[u],UV[u],mp[F]
T=trimesh.Trimesh(V,F,process=False);N=np.asarray(T.vertex_normals);A=ouvert(V,N);tree=cKDTree(V)
print('complet',len(V),len(F))
j=json.load(open(R+'jeu/js/joueur.json'));K.out['mesh']={}
def poids(a):
    W=np.zeros((len(a),len(K.B)));t=sm(1.52,1.60,a[:,1]);c=1-sm(1.455,1.51,a[:,1]);W[:,K.I['head']]=t;W[:,K.I['neck']]=(1-t)*(1-c);W[:,K.I['chest']]=(1-t)*c;return W
for tag,nb in (('hi',7600),('lo',1100)):
    a,b=K.deci(V,F,nb,agg=3);d,q=tree.query(a,k=1);n=N[q];ao=np.clip(A[q],0,1)**.8;b=K.orient(a,b,n);K.pack('head_'+tag,a,b,n,ao,K.top4(poids(a)))
    m=K.out['mesh']['head_'+tag];m['uv']=K.b64(np.round(np.clip(UV[q],0,1)*65535).astype('<u2'));j['mesh']['head_'+tag]=m
# barbe pleine : la peau du bas du visage, gonflée vers l'extérieur
x,y,z=V.T;ax=np.abs(x);lp=np.hypot(x/.0262,(y-1.6116)/.0098);nos=np.hypot(x/.0225,(y-1.6470)/.0150)
q=(1-sm(1.628,1.646,y-.62*np.maximum(0,ax-.034)))*sm(1.548,1.566,y-np.maximum(0,.070-z)*.45)*sm(-.012,.012,z)*sm(1.0,1.22,lp)*sm(.98,1.25,nos)
g=np.random.default_rng(4).normal(size=len(V));adj=K.coo_matrix((np.ones(len(F)*6),(np.r_[F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]],np.r_[F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]])),shape=(len(V),)*2).tocsr();deg=np.maximum(np.asarray(adj.sum(1)).ravel(),1)
for _ in range(2):g=.4*g+.6*(adj@g)/deg
BV=V+N*(q*(.0042+.0035*sm(1.60,1.575,y))+q*g*.0012-.0012*(1-q))[:,None];BF=F[q[F].min(1)>.02];u=np.unique(BF);mp=-np.ones(len(V),int);mp[u]=np.arange(len(u));BF=mp[BF];BV=BV[u]
bn=np.asarray(trimesh.Trimesh(BV,BF,process=False).vertex_normals);bt=cKDTree(BV)
for tag,nb in (('hi',1900),('lo',320)):
    a,b=K.deci(BV,BF,nb,agg=3);qq=bt.query(a)[1];n=bn[qq];K.pack('hair20_'+tag,a,K.orient(a,b,n),n,np.ones(len(a))*.9);j['mesh']['hair20_'+tag]=K.out['mesh']['hair20_'+tag]
json.dump(j,open(R+'jeu/js/joueur.json','w'),separators=(',',':'))
