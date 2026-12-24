# Rend un décor répétable sans effet miroir : le bord droit se fond dans le bord gauche, avec une limite irrégulière comme du feuillage.
# python3 boucle.py ../../jeu/img/decor-1.webp [largeur du fondu .13] [sortie]
import sys,numpy as np
from PIL import Image,ImageFilter
f=sys.argv[1]; q=float(sys.argv[2]) if len(sys.argv)>2 else .13; out=sys.argv[3] if len(sys.argv)>3 else f
a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32); H,W,_=a.shape; O=int(W*q); r=np.random.default_rng(4)
n=np.zeros((H,O),np.float32)
for k,w in ((90,.34),(34,.34),(12,.22),(5,.10)):
    z=Image.fromarray((r.random((H//k+3,O//k+3))*255).astype(np.uint8)).resize((O,H),Image.BICUBIC); n+=np.asarray(z,np.float32)/255*w
x=np.linspace(0,1,O)[None,:]; y=np.linspace(0,1,H)[:,None]
bord=.62+.30*np.clip((y-.62)/.22,0,1)          # en bas, le tronc penché doit rester entier
m=np.clip(((bord+(n-.5)*.55)-x)*O/5,0,1); m*=np.clip((1-x)*O/6,0,1)
m=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)),np.float32)[...,None]/255
b=a[:,:W-O].copy(); b[:,:O]=a[:,W-O:]*m+a[:,:O]*(1-m)
Image.fromarray(b.astype(np.uint8)).save(out,quality=88,method=6); print(b.shape)
