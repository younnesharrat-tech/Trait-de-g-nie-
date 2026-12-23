# Reteinte de blasons pour les accorder aux couleurs du club. À lancer une seule fois sur l'image d'origine.
# python3 reteinte.py  (24 rocher : turquoise → rouge, 7 tour : violet → rouge, 16 château : vert → bleu, 25 vagues : turquoise → jaune)
from PIL import Image
import numpy as np, os, colorsys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../jeu/img/blasons/')
def go(n,teinte,plage,sat=1,val=1):
    im=Image.open(f'{D}{n:02d}.webp').convert('RGBA');a=im.getchannel('A');h=np.asarray(im.convert('RGB').convert('HSV')).astype(float)
    m=(h[...,0]>plage[0])&(h[...,0]<plage[1])&(h[...,1]>50)
    h[...,0]=np.where(m,teinte,h[...,0]);h[...,1]=np.where(m,h[...,1]*sat,h[...,1]);h[...,2]=np.where(m,h[...,2]*val,h[...,2])
    o=Image.fromarray(h.clip(0,255).astype('uint8'),'HSV').convert('RGB');o.putalpha(a);o.save(f'{D}{n:02d}.webp',quality=90,method=6)
go(24,250,(110,160),1.05,1.2);go(7,249,(185,245),1.25,1.6);go(16,155,(75,125),1.2,1.1);go(25,32,(115,160),1.6,1.45)
