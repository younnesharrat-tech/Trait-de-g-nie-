import ctypes,numpy as np,json,base64,time,os
ICI=os.path.dirname(os.path.abspath(__file__));os.chdir(ICI)
if not os.path.exists('sdf.so') or os.path.getmtime('sdf.so')<os.path.getmtime('sdf.c'):os.system('gcc -O3 -march=native -ffast-math -shared -fPIC -o sdf.so sdf.c -lm')
from skimage.measure import marching_cubes
import fast_simplification as fs
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
L=ctypes.CDLL('./sdf.so')
def ev(mode,P):
    P=np.ascontiguousarray(P,np.float64);o=np.zeros(len(P));L.eval(mode,P.ctypes.data_as(ctypes.c_void_p),ctypes.c_long(len(P)),o.ctypes.data_as(ctypes.c_void_p));return o
def grid(mode,lo,hi,h):
    n=[int(np.ceil((b-a)/h))+1 for a,b in zip(lo,hi)];o=np.zeros(n,np.float32)
    L.grid(mode,*[ctypes.c_double(x) for x in lo],ctypes.c_double(h),*n,o.ctypes.data_as(ctypes.c_void_p));return o
def mc(mode,lo,hi,h):
    g=grid(mode,lo,hi,h);v,f,_,_=marching_cubes(g,0);return v*h+np.array(lo),f[:,::-1].astype(np.int64)
def keep(v,f,minf):
    from scipy.sparse.csgraph import connected_components
    n=len(v);A=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(n,n));k,l=connected_components(A,directed=False)
    c=np.bincount(l[f[:,0]],minlength=k);m=c[l[f[:,0]]]>=minf;f=f[m];u,i=np.unique(f,return_inverse=True);return v[u],i.reshape(-1,3)
def deci(v,f,n,agg=5):
    if len(f)<=n:return v,f
    v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=n,agg=agg);u,i=np.unique(f2,return_inverse=True);return v2[u].astype(np.float64),i.reshape(-1,3)
def norm(mode,v,e=.0012):
    g=np.stack([ev(mode,v+np.eye(3)[k]*e)-ev(mode,v-np.eye(3)[k]*e) for k in range(3)],1);return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-12)
def orient(v,f,n):
    a=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);s=(a*n[f].sum(1)).sum();return f if s>0 else f[:,::-1]
def ao(mode,v,n,ds=(.012,.03,.07)):
    a=np.zeros(len(v))
    for d,w in zip(ds,(.4,.35,.25)):a+=w*np.clip(ev(mode,v+n*d)/d,0,1)
    return np.clip(a,0,1)
# --- squelette (doit rester identique à avatar.js)
SX,SY,SZ=.170,1.418,-.012;AX,AY=.6428,-.766
J=dict(hips=(0,.95,0),spine=(0,1.06,0),chest=(0,1.22,0),neck=(0,1.475,-.02),head=(0,1.575,-.015))
for s,x in (('L',1),('R',-1)):
    J['sh'+s]=(SX*x,SY,SZ);J['el'+s]=((SX+.285*AX)*x,SY+.285*AY,SZ);J['ha'+s]=((SX+.54*AX)*x,SY+.54*AY,SZ)
    J['th'+s]=(.092*x,.93,0);J['kn'+s]=(.122*x,.506,.004);J['an'+s]=(.125*x,.088,-.012);J['to'+s]=(.130*x,.03,.095)
B=['hips','spine','chest','neck','head','shL','elL','haL','shR','elR','haR','thL','knL','anL','toL','thR','knR','anR','toR'];I={b:i for i,b in enumerate(B)}
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def weights(v):
    W=np.zeros((len(v),len(B)));x,y,z=v.T;ax=np.abs(x);R=x<0
    ta=(ax-SX)*AX+(y-SY)*AY; perp=(ax-SX)*.766+(y-SY)*.643
    # torse
    t1=sm(.93,1.10,y);t2=sm(1.10,1.27,y);t3=sm(1.455,1.52,y)
    T={'hips':1-t1,'spine':t1*(1-t2),'chest':t2*(1-t3),'neck':t3}
    arm=sm(-.045,.075,ta+.35*np.clip(perp,-.1,.06))*sm(.135,.20,ax)*(y>.80);arm=np.where(ax>.24,1,arm)*(y>.80)*(ax>.12);line=.17+(1.418-y)*.839;arm=arm*sm(-.150,-.085,ax-line)
    leg=1-sm(.80,.975,y);leg=np.where(ax>.235,0,leg)
    hem=(y>.846)&(y<1.0);leg=np.where(hem,leg*.96,leg)
    e=sm(.235,.335,ta);h=sm(.515,.565,ta)
    k=1-sm(.452,.560,y);a=1-sm(.070,.125,y);to=sm(.050,.095,z)*(y<.09)
    c=np.clip(.5+x/.05,0,1);c=np.where(y<.80,(x>0)*1.,c) # entrejambe
    rest=(1-arm)*(1-leg)
    for b,w in T.items():W[:,I[b]]+=w*rest
    for s,m in (('L',~R),('R',R)):
        W[:,I['sh'+s]]+=arm*m*(1-e);W[:,I['el'+s]]+=arm*m*e*(1-h);W[:,I['ha'+s]]+=arm*m*h
        q=c if s=='L' else 1-c;w=leg*(1-arm)*q
        W[:,I['th'+s]]+=w*(1-k);W[:,I['kn'+s]]+=w*k*(1-a);W[:,I['an'+s]]+=w*k*a*(1-to);W[:,I['to'+s]]+=w*k*a*to
    return W/W.sum(1,keepdims=True)
def lap(W,f,it):
    n=len(W);i=np.r_[f[:,0],f[:,1],f[:,2]];j=np.r_[f[:,1],f[:,2],f[:,0]];A=coo_matrix((np.ones(len(i)*2),(np.r_[i,j],np.r_[j,i])),shape=(n,n)).tocsr();d=np.asarray(A.sum(1)).ravel()
    for _ in range(it):W=.5*W+.5*(A@W)/d[:,None]
    return W
def top4(W):
    o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1);return o.astype(np.uint8),q.astype(np.uint8)
out={'bones':B,'joints':[[round(c,5) for c in J[b]] for b in B],'mesh':{}}
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def pack(name,v,f,n,o,skin=None):
    lo=v.min(0);sc=(v.max(0)-lo).max();q=np.round((v-lo)/sc*65535).astype('<u2');nn=np.round(np.clip(n,-1,1)*127).astype(np.int8);assert len(v)<65536
    d=dict(n=len(v),t=len(f),lo=[round(float(x),6) for x in lo],s=round(float(sc),7),p=b64(q),nr=b64(nn),ao=b64(np.round(np.clip(o,0,1)*255).astype(np.uint8)),i=b64(f.astype('<u2')))
    if skin is not None:d['si']=b64(skin[0]);d['sw']=b64(skin[1])
    out['mesh'][name]=d;print(name,len(v),len(f))
t0=time.time()
if __name__=='__main__':
    # corps : maillot, short et membres modelés à part, faces cachées retirées
    hv,hf=mc(2,(.49,.80,-.09),(.68,1.04,.08),.0030);hv,hf=keep(hv,hf,400);S=[]
    for part,mode in ((0,10),(1,11),(2,12)):
        v,f=mc(mode,(-.60,-.01,-.20),(.60,1.55,.24),.0062);v,f=keep(v,f,400);x,y,z=v.T;ax=np.abs(x);ta=(ax-SX)*AX+(y-SY)*AY
        if part==0:
            m=(ax<.225)&(np.abs(y-.846)<.0058);v[m,1]=.846;m=(ax>.2)&(y>.9)&(np.abs(ta-.178)<.0058);k=(ta-.178)[m];v[m,0]-=np.sign(x[m])*k*AX;v[m,1]-=k*AY
        if part==1:yc=.612+.10*(ax-.12);m=np.abs(y-yc)<.0058;v[m,1]=yc[m]
        W=lap(weights(v),f,14);S.append((part,mode,v,f,W,cKDTree(v)))
    def hide(part,a,b):
        c=a[b].mean(1);d=np.full(len(b),9.);
        if part!=0:d=np.minimum(d,ev(10,c))
        if part==2:d=np.minimum(d,ev(11,c))
        k=d>-.016
        if part==1:k&=(a[b][:,:,1].min(1)<.872)
        b=b[k];u,i=np.unique(b,return_inverse=True);return a[u],i.reshape(-1,3)
    def snap(part,a,b):
        e=np.sort(np.vstack([b[:,[0,1]],b[:,[1,2]],b[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True);r=np.zeros(len(a),bool);r[u[c==1].ravel()]=1
        x,y=a[:,0].copy(),a[:,1].copy();ax=np.abs(x);ta=(ax-SX)*AX+(y-SY)*AY
        if part==0:
            m=(ax<.225)&(np.abs(y-.846)<np.where(r,.035,.004));a[m,1]=.846;m=(ax>.2)&(y>.95)&(np.abs(ta-.178)<np.where(r,.035,.004));k=(ta-.178)[m];a[m,0]-=np.sign(x[m])*k*AX;a[m,1]-=k*AY
        if part==1:yc=.612+.10*(ax-.12);m=np.abs(y-yc)<np.where(r,.04,.004);a[m,1]=yc[m]
        return a
    def flat(part,a,n):
        # ourlets : normales vers l'extérieur, sinon le bord est éclairé et gonflé en dents de scie
        x,y,z=a.T;ax=np.abs(x);sx=np.sign(x);n=n.copy();O=lambda m,v:n.__setitem__(m,(v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-6))[m])
        if part==0:
            ta=(ax-SX)*AX+(y-SY)*AY;O((ax<.24)&(y<.850),np.stack([x,0*x,z],1));px=ax-SX-ta*AX;py=y-SY-ta*AY;O((ax>.2)&(y>.95)&(ta>.174),np.stack([sx*px,py,z],1))
        if part==1:O(y<.612+.10*(ax-.12)+.004,np.stack([x-sx*.121,0*x,z-.004],1))
        return n
    for tag,nn_,nh in (('hi',(4300,1700,3600),900),('lo',(1150,460,1150),150)):
        P=[];N=[];O=[];F=[];WW=[];PT=[];off=0
        for (part,mode,v,f,W,tree),nb in zip(S,nn_):
            v1,f1=hide(part,v,f);a,b=deci(v1,f1,nb,agg=3);a=snap(part,a,b);n=norm(mode,a);b=orient(a,b,n);n=flat(part,a,n);a=a-(n*.011*sm(.835,.850,a[:,1])[:,None] if part==1 else 0);o=ao(3,a+n*.002,n)
            P.append(a);N.append(n);O.append(o);F.append(b+off);WW.append(W[tree.query(a,k=3)[1]].mean(1));PT.append(np.full(len(a),part));off+=len(a)
        c,d=deci(hv,hf,nh);nn=norm(2,c,.0008);d=orient(c,d,nn);oo=ao(2,c,nn,(.006,.012,.02))*.3+.7
        ha=np.zeros((len(c),len(B)));sm_=sm(.515,.565,(c[:,0]-SX)*AX+(c[:,1]-SY)*AY);ha[:,I['haL']]=sm_;ha[:,I['elL']]=1-sm_;hb=np.zeros_like(ha);hb[:,I['haR']]=sm_;hb[:,I['elR']]=1-sm_
        P+=[c,c*[-1,1,1]];N+=[nn,nn*[-1,1,1]];O+=[oo,oo];F+=[d+off,d[:,::-1]+off+len(c)];WW+=[ha,hb];PT+=[np.full(len(c)*2,2)]
        pack('body_'+tag,np.vstack(P),np.vstack(F),np.vstack(N),np.concatenate(O),top4(np.vstack(WW)));out['mesh']['body_'+tag]['pt']=b64(np.concatenate(PT).astype(np.uint8))
    # tête
    v,f=mc(1,(-.10,1.445,-.13),(.10,1.81,.125),.0021);v,f=keep(v,f,2000);print('tete',len(f),time.time()-t0)
    def hw(a):
        w=np.zeros((len(a),len(B)));t=sm(1.52,1.60,a[:,1]);c=1-sm(1.455,1.51,a[:,1]);w[:,I['head']]=t;w[:,I['neck']]=(1-t)*(1-c);w[:,I['chest']]=(1-t)*c;return w
    for tag,nb in (('hi',6400),('lo',1000)):
        a,b=deci(v,f,nb,agg=4);n=norm(1,a,.0007);b=orient(a,b,n);o=ao(1,a,n,(.004,.010,.025));pack('head_'+tag,a,b,n,o,top4(hw(a)))
    for h,(hi,lo) in {1:(2200,320),2:(2200,340),3:(5200,700),4:(4200,560),5:(2600,380),6:(1300,240),7:(6000,1500),8:(2800,460),9:(3200,520),10:(3600,700),20:(1700,320),21:(700,160)}.items():
        v,f=mc(100+h,(-.17,1.40,-.19),(.17,1.90,.15),.0030);v,f=keep(v,f,60)
        for tag,nb in (('hi',hi),('lo',lo)):
            a,b=deci(v,f,nb);n=norm(100+h,a,.0010);b=orient(a,b,n);o=ao(100+h,a,n,(.004,.010,.020));pack(f'hair{h}_'+tag,a,b,n,o)
    s=json.dumps(out,separators=(',',':'));open('../../jeu/js/joueur.json','w').write(s);print(len(s)//1024,'Ko',time.time()-t0)
