"""Transforme une image paysage en décor panoramique du jeu.
python3 decor.py SOURCE NUMERO --bas Y [--x4 IMAGE_AGRANDIE] [--largeur 2304]
NUMERO : 0 quartier, 1 plage, 2 station, 3 stade de nuit, 4 finale.
--bas  : ligne (en pixels de la source) où commence le sol ; tout ce qui est dessous est coupé.
--gauche : colonnes à retirer à gauche (plus étroit : augmenter `rep` d'autant dans world.js).
--x4   : même image déjà coupée et agrandie par up.py (facultatif), mélangée pour garder les détails nets."""
import argparse,os
from PIL import Image,ImageFilter
a=argparse.ArgumentParser();a.add_argument('source');a.add_argument('numero',type=int);a.add_argument('--bas',type=int);a.add_argument('--gauche',type=int,default=0);a.add_argument('--x4');a.add_argument('--largeur',type=int,default=2304);o=a.parse_args()
im=Image.open(o.source).convert('RGB');im=im.crop((o.gauche,0,im.width,o.bas or im.height));t=(o.largeur,round(o.largeur*im.height/im.width))
g=im.resize(t,Image.LANCZOS)
g=Image.blend(g,Image.open(o.x4).convert('RGB').resize(t,Image.LANCZOS),.6) if o.x4 else g.filter(ImageFilter.UnsharpMask(1.6,60,2))
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../jeu/img',f'decor-{o.numero}.webp');g.save(d,quality=80,method=6)
c=g.resize((1,t[1]),Image.BOX);print(t,os.path.getsize(d)//1024,'Ko');print('ciel, du haut vers le bas :',['#%02x%02x%02x'%c.getpixel((0,int(t[1]*k))) for k in (0,.05,.1,.2,.3)])
