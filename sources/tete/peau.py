import sys,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as G
M=np.load(sys.argv[1]+'/ton.npy');M=(M+M[:,::-1])/2;H=1024
# zones de peau utiles (visage, oreilles, cou) ; le reste devient neutre
im=Image.new('L',(H,H),0);d=ImageDraw.Draw(im);L=[(512,180),(250,200),(200,380),(180,480),(196,590),(236,640),(290,625),(322,690),(360,800),(440,862),(512,866)]
d.polygon(L+[(1024-x,y) for x,y in L[::-1]],fill=255);k=G(np.asarray(im)/255.,9)
br=Image.new('L',(H,H),0);d=ImageDraw.Draw(br)
for s in (0,1):d.polygon([(abs(s*1024-x),y) for x,y in ((340,690),(365,745),(440,765),(498,755),(500,712),(470,716),(430,722),(385,712))],fill=255)
B=G(np.asarray(br)/255.,6)
pr=Image.new('L',(H,H),0);d=ImageDraw.Draw(pr)
d.ellipse((440,455,584,522),fill=255);d.ellipse((462,535,562,592),fill=255)
for s in (0,1):
    d.ellipse([(abs(s*1024-600)-54),640,(abs(s*1024-600)+54),716],fill=255);d.ellipse([(abs(s*1024-232)-52),475,(abs(s*1024-232)+52),665],fill=255)
Pz=G(np.asarray(pr)/255.,8);w=(k>.9)&(Pz<.4)&(M.mean(2)>.38)&(M.mean(2)<1.7)&(B<.05);W=G(w*1.,20)+1e-3;W3=G(w*1.,60)+1e-4;l2=np.stack([G(M[...,i]*w,60)/W3 for i in range(3)],2);low=np.stack([(G(M[...,i]*w,20)+1e-3*l2[...,i])/W for i in range(3)],2)
R=M/np.maximum(low,.2)
w2=(w&(B<.05))*1.;W2=G(w2,14)+1e-3;fill=np.stack([G(R[...,i]*w2,14)/W2 for i in range(3)],2)
R=R*(1-B[...,None])+fill*B[...,None];R=R*k[...,None]+1-k[...,None];R=np.clip(1+(R-1)*[1.0,.92,.88],.12,1.6)
Image.fromarray(((R/1.6)**(1/2.2)*255).astype('u1')).resize((512,512),Image.LANCZOS).save('jeu/img/peau.webp',quality=88);Image.open('jeu/img/peau.webp').convert('RGB').resize((900,900)).save(sys.argv[1]+'/p.png')
