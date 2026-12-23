import sys;sys.path.insert(0,sys.argv[1])
from lire import *
from PIL import Image
a,b=[load(f)[1] for f in F]
A=lambda k,c='POSITION':(a[k][0][c].astype(float)+b[k][0][c])/2
v=A('AvatarHead');el=A('AvatarLeftEyeball');er=A('AvatarRightEyeball');c=(el.max(0)+el.min(0)+er.max(0)+er.min(0))/4
v=(v-c)*1.22+[0,1.683,.0615]
np.savez_compressed('sources/tete/base.npz',v=v.astype('f4'),uv=a['AvatarHead'][0]['TEXCOORD_0'].astype('f4'),f=a['AvatarHead'][0]['I'].astype('u2'))
t=[np.asarray(Image.open(io.BytesIO(P['AvatarHead'][0]['tex'])).convert('RGB')).astype(float) for P in (a,b)]
t=[(x/255)**2.2 for x in t];m=[np.median(x[520:760,440:584].reshape(-1,3),0) for x in t];M=(t[0]/m[0]+t[1]/m[1])/2
np.save(sys.argv[1]+'/ton.npy',M);Image.fromarray((np.clip(M/1.6,0,1)**(1/2.2)*255).astype('u1')).save(sys.argv[1]+'/ton.png');print(m,M.min(),M.max())
