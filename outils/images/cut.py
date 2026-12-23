import numpy as np,os,json
from PIL import Image,ImageFilter
from scipy import ndimage as nd
O='../../jeu/img';os.makedirs(O,exist_ok=True)
p1=Image.open('plate.png').convert('RGB');p4=Image.open('plate4.png').convert('RGB');a1=Image.open('alpha2.png')
L4=p1.resize(p4.size,Image.LANCZOS)
def pic(b,k=.62,size=None,q=84,name=None):
    b4=[v*4 for v in b];A=p4.crop(b4);B=L4.crop(b4);im=Image.blend(B,A,k)
    if size:im=im.resize(size,Image.LANCZOS)
    if name:im.save(f'{O}/{name}.webp',quality=q,method=6)
    return im
def sprite(b,k=.55,soft=1.6):
    x0,y0,x1,y1=b;al=np.asarray(a1.crop(b)).copy();l,n=nd.label(al>90)
    s=nd.sum(np.ones_like(l),l,range(1,n+1));keep=l==1+int(np.argmax(s))
    for i,v in enumerate(s):
        if v>.05*max(s):keep|=l==i+1
    al=al*nd.binary_dilation(keep,iterations=2);al=np.where(al<30,0,al).astype(np.uint8);A=Image.fromarray(al).resize(((x1-x0)*4,(y1-y0)*4),Image.BICUBIC)
    A=A.filter(ImageFilter.GaussianBlur(soft));aa=np.asarray(A).astype(float);aa=np.clip((aa-96)*255/72,0,255).astype(np.uint8)
    c=np.asarray(pic(b,k)).astype(float);
    # couleur prolongée sous le bord : pas de liseré gris
    m=aa>250;m=nd.binary_erosion(m,iterations=4);idx=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);c2=c[idx[0],idx[1]];w=nd.gaussian_filter(m.astype(float),1.5)[...,None];c=np.where(m[...,None],c,c2*(1-w)+c*w)
    im=Image.fromarray(np.dstack([np.clip(c,0,255).astype(np.uint8),aa]));return im.crop(im.getbbox())
def fit(im,W,H,anchor=.5):
    k=min(W/im.width,H/im.height);r=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS);o=Image.new('RGBA',(W,H));o.paste(r,((W-r.width)//2,round((H-r.height)*anchor)));return o
# logo, illustration, cartes, décors
lg=Image.open('logo2.png');lg.resize((980,round(980*lg.height/lg.width)),Image.LANCZOS).save(f'{O}/logo.webp',quality=88,method=6)
pic((456,11,735,281),name='accueil',size=(1116,1080))
for i,b in enumerate([(914,825,1208,898),(1224,825,1508,897),(914,912,1208,1004),(1224,912,1508,1004)]):pic(b,name=f'carte-{i}',size=(840,round(840*(b[3]-b[1])/(b[2]-b[0]))),q=82)
for i,b in enumerate([(15,426,304,534),(324,427,602,536),(621,426,913,536),(932,428,1217,536),(1237,427,1521,536)]):im=pic(b,k=.7,name=f'decor-{i}',q=84);print('decor',i,im.size,im.resize((1,1)).getpixel((0,0)),im.crop((0,0,im.width,20)).resize((1,1)).getpixel((0,0)))
# blasons
R=lambda x0,x1,y0,y1:(x0,y0,x1,y1)
C={0:(778,14,892,150),1:(908,14,1022,150),2:(1038,14,1152,150),3:(1173,14,1289,150),4:(1311,14,1429,150),5:(778,150,894,280),6:(913,150,1027,280),7:(1042,150,1159,282),8:(1183,150,1300,284),9:(1322,150,1434,282),
 10:(31,297,132,412),20:(149,297,252,414),11:(384,297,481,412),22:(506,297,604,412),
 23:(645,300,727,410),24:(731,300,808,410),25:(809,300,885,410),26:(887,300,966,410),18:(968,300,1050,410),
 30:(1085,300,1168,412),31:(1176,300,1256,412),38:(1260,300,1337,410),32:(1340,300,1420,410),33:(1424,300,1508,410)}
os.makedirs(f'{O}/blasons',exist_ok=True)
for k,b in C.items():fit(sprite(b,.6,7),260,300).save(f'{O}/blasons/{k:02d}.webp',quality=88,method=6)
# trophées
for i,b in enumerate([(20,828,121,996),(136,834,223,996),(238,834,327,996),(340,834,431,996),(443,816,531,992)]):
    t=sprite(b,.6)
    if i in(2,4): # anse abîmée : on reprend le côté gauche en miroir
        w=t.width if i==4 else round(t.width*.985);t=t.crop((0,0,w,t.height));h=t.crop((0,0,w//2,t.height));t.paste(h.transpose(Image.FLIP_LEFT_RIGHT),(w-w//2,0))
    fit(t,300,420,1).save(f'{O}/trophee-{i}.webp',quality=88,method=6)
# icônes : feuille 4 x 4
S=Image.new('RGBA',(4*112,4*112));xs=[(576,634),(646,704),(716,772),(788,844)];ys=[(820,876),(876,924),(924,970),(968,1018)]
for r,(y0,y1) in enumerate(ys):
    for c,(x0,x1) in enumerate(xs):S.paste(fit(sprite((x0,y0,x1,y1),.45),104,104),(c*112+4,r*112+4))
S.save(f'{O}/icones.webp',quality=90,method=6)
# têtes : feuille 4 x 3
T=Image.new('RGBA',(4*200,3*220));xs=[(1262,1324),(1326,1386),(1388,1452),(1452,1520)];ys=[(556,632),(632,704),(706,792)]
for r,(y0,y1) in enumerate(ys):
    for c,(x0,x1) in enumerate(xs):T.paste(fit(sprite((x0,y0,x1,y1),.42),196,216,1),(c*200+2,r*220+2))
T.save(f'{O}/tetes.webp',quality=86,method=6)
S.save('i.png')
# public : 5 personnes, calmes puis bras levés ; en dessous, masques haut (rouge) et jean (vert)
CW,CH=68,146;Z=2;at=np.zeros((CH*4*Z,CW*5*Z,4),np.uint8)
def person(b):
    im=sprite(b,.5);return im
A_=[(26,551,80,688),(88,551,146,688),(148,551,204,688),(208,551,266,688),(270,551,328,688)];B_=[(20,688,83,808),(85,688,144,808),(146,688,210,808),(210,688,268,808),(272,688,340,808)]
def full(b):
    im=pic(b,.5).convert('RGBA');al=a1.crop(b).resize(im.size,Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.6));aa=np.clip((np.asarray(al).astype(float)-100)*255/70,0,255).astype(np.uint8);im.putalpha(Image.fromarray(aa));return im
for i in range(5):
    a=full(A_[i]);b=full(B_[i]);cell=[Image.new('RGBA',(CW*4,CH*4)) for _ in range(2)]
    ax=np.asarray(a.getchannel('A'));bx=np.asarray(b.getchannel('A'));ca=np.where(ax[:ax.shape[0]*3//4].sum(0)>0)[0].mean();lo=bx[bx.shape[0]*3//4:].sum(0);cb=np.where(lo>500)[0].mean();fa=np.where(ax.sum(1)>800)[0].max()
    cell[0].alpha_composite(a,(round(CW*2-ca),CH*4-4-fa)) if CH*4-4-fa>=0 else None
    # jambes de la version calme sous le buste bras levés (buste coupé à y=806)
    ht=130*4;top=np.where(ax.sum(1)>800)[0].min();cut=round((806-703)*4*.985);legs=a.crop((0,top+cut-6,a.width,a.height));Y=CH*4-4-(fa-(top+cut-6));cell[1].alpha_composite(legs,(round(CW*2-ca),Y));fb=np.where(bx.sum(1)>800)[0].max();yb=Y+10-fb
    b2=b if yb>=0 else b.crop((0,-yb,b.width,b.height));cell[1].alpha_composite(b2,(max(0,round(CW*2-cb)),max(0,yb)))
    for r in range(2):
        c=cell[r].resize((CW*Z,CH*Z),Image.LANCZOS);n=np.asarray(c).astype(float);rgb=n[...,:3];mx=rgb.max(2);mn=rgb.min(2);sat=(mx-mn)/(mx+1);lum=rgb.mean(2);yy=np.arange(CH*Z)[:,None]/(CH*Z)
        sh=(sat<.20)&(lum>45)&(lum<205)&(yy>.24)&(yy<.66 if r==0 else yy<.72);sh=nd.binary_closing(nd.binary_opening(sh,iterations=1),iterations=2);je=(rgb[...,2]>rgb[...,0]*1.25)&(sat>.22)&(yy>.45);je=nd.binary_closing(je,iterations=1)
        y=r*CH*Z;x=i*CW*Z;at[y:y+CH*Z,x:x+CW*Z]=np.asarray(c);m=np.zeros((CH*Z,CW*Z,4),np.uint8);m[...,0]=nd.gaussian_filter(sh.astype(float),.8)*255;m[...,1]=nd.gaussian_filter(je.astype(float),.8)*255;m[...,3]=255;at[y+CH*2*Z:y+CH*3*Z,x:x+CW*Z]=m
A=Image.fromarray(at);A.save(f'{O}/public.webp',quality=88,method=6,exact=True);A.save('pub.png');print('public',A.size)
# sols répétables
def tile(b,n):
    im=np.asarray(pic(b,.45,(560,560))).astype(float)[24:536,24:536];g=np.stack([nd.gaussian_filter(im[...,c],40,mode='wrap') for c in range(3)],2);mean=im.mean((0,1));t=im/g*mean;r=np.roll(np.roll(t,256,0),256,1);y,x=np.mgrid[0:512,0:512];d=np.maximum(np.abs(x-255.5),np.abs(y-255.5))/255.5;w=np.clip((d-.62)/.30,0,1)[...,None];w=w*w*(3-2*w);o=t*(1-w)+r*w;Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(f'{O}/{n}.webp',quality=82,method=6);print(n,mean.astype(int))
for b,n in (((375,563,492,679),'sol-3'),((505,563,622,679),'sol-0'),((375,692,492,803),'sol-1'),((505,692,622,803),'sol-2')):tile(b,n)
# plis de tissu relevés sur le joueur en blanc : face à gauche, dos à droite
F=np.full((512,512),.5)
for k,cx in ((0,709.),(1,810.)):
    s=127.8;x0=cx-.27*s;x1=cx+.27*s;y0=792-1.50*s;y1=792-.58*s;q=np.asarray(p4.convert('L')).astype(float)[round(y0*4):round(y1*4),round(x0*4):round(x1*4)];al=np.asarray(a1.resize(p4.size,Image.BILINEAR)).astype(float)[round(y0*4):round(y1*4),round(x0*4):round(x1*4)]/255;c=np.asarray(p4).astype(float)[round(y0*4):round(y1*4),round(x0*4):round(x1*4)];sat=c.max(2)-c.min(2);m=((al>.9)&(sat<42)&(q>120));m=nd.binary_erosion(nd.binary_opening(m,iterations=3),iterations=9).astype(float);b=nd.gaussian_filter(q*m,26)/(nd.gaussian_filter(m,26)+1e-3);h=np.where(m>0,(q/np.maximum(b,1)-1),0)*nd.gaussian_filter(m,5);h=nd.gaussian_filter(h,1.2);h=np.clip(h*2.6,-.42,.30);F[:, k*256:(k+1)*256]=np.asarray(Image.fromarray((.5+h).astype(np.float32)).resize((256,512),Image.BILINEAR))
Image.fromarray(np.clip(F*255,0,255).astype(np.uint8)).save('plis.png');Image.open('plis.png').convert('RGB').save(f'{O}/plis.webp',quality=84,method=6)
T.save('t.png')
bg=Image.new('RGBA',(1560,1500),(236,226,200,255));x=y=0
for k in sorted(C):
    im=Image.open(f'{O}/blasons/{k:02d}.webp').convert('RGBA').resize((130,150));bg.alpha_composite(im,(x*130,y*150));x+=1
    if x==12:x=0;y+=1
bg.alpha_composite(T.resize((600,495)),(0,310));bg.alpha_composite(S.resize((448,448)),(620,310))
for i in range(5):bg.alpha_composite(Image.open(f'{O}/trophee-{i}.webp').convert('RGBA').resize((180,252)),(i*190,830))
for i in range(5):bg.paste(Image.open(f'{O}/decor-{i}.webp').resize((520,195)),((i%3)*520,1100+(i//3)*200))
bg.convert('RGB').save('cut.png')
