from PIL import Image
import os,sys
def m(pre,ns,o):
    l=[Image.open(f'{pre}_{n}.png') for n in ns if os.path.exists(f'{pre}_{n}.png')]
    if not l: return
    w,h=l[0].size;im=Image.new('RGB',(w*len(l),h));[im.paste(x,(w*i,0)) for i,x in enumerate(l)];im.save(o)
