import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
src=np.asarray(Image.open('../../sources/chatgpt-lot-1/planche-source.png').convert('RGB')).astype(int);al=np.asarray(Image.open('alpha1.png')).copy()
def solid(a,mn=60):
    lum=a.mean(2);sat=a.max(2)-a.min(2);m=(lum<132)|(sat>46);m=nd.binary_closing(m,iterations=1);m=nd.binary_fill_holes(m);m=nd.binary_opening(m,iterations=2);l,n=nd.label(m);s=nd.sum(m,l,range(1,n+1));o=np.zeros_like(m)
    for i,v in enumerate(s):
        if v>mn:o|=l==i+1
    return o
for b in ((772,8,1436,282),(28,294,1526,412),(570,814,850,1020)):
    x0,y0,x1,y1=b;m=solid(src[y0:y1,x0:x1],400);m=nd.binary_erosion(m,iterations=1);f=nd.gaussian_filter(m.astype(float),.7);al[y0:y1,x0:x1]=np.clip(f*255,0,255)
Image.fromarray(al).save('alpha2.png')
bg=np.full(src.shape,128);k=(al/255.)[...,None]
# images pleines gardées telles quelles
full=[(453,8,738,284),(12,423,307,537),(321,424,605,539),(618,423,916,539),(929,425,1220,539),(1234,424,1524,539),(371,559,496,683),(501,559,625,683),(371,688,496,806),(501,688,625,806),(911,822,1211,901),(1221,822,1511,900),(911,909,1211,1007),(1221,909,1511,1007)]
out=src*k+bg*(1-k)
for x0,y0,x1,y1 in full:out[y0:y1,x0:x1]=src[y0:y1,x0:x1]
Image.fromarray(out.astype(np.uint8)).save('plate.png')
lg=np.asarray(Image.open('../../sources/chatgpt-lot-1/01-logo.png').convert('RGB')).astype(int);sat=lg.max(2)-lg.min(2);m=sat>60;m=nd.binary_closing(m,iterations=2);m=nd.binary_fill_holes(m);m=nd.binary_opening(m,iterations=2);l,n=nd.label(m);s=nd.sum(m,l,range(1,n+1));m=l==(1+int(np.argmax(s)))
f=np.clip(nd.gaussian_filter(nd.binary_erosion(m,iterations=1).astype(float),.9),0,1);L=Image.fromarray(np.dstack([lg.astype(np.uint8),(f*255).astype(np.uint8)]));L=L.crop(L.getbbox());print(L.size);L.save('logo.png')
bg=Image.new('RGBA',L.size,(28,48,52,255));bg.alpha_composite(L);bg.convert('RGB').resize((L.width//2,L.height//2)).save('logo_c.png')
