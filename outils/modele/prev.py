import ctypes,numpy as np,sys
from PIL import Image
L=ctypes.CDLL('./sdf.so')
def pv(mode,c,yaw,w,W,H):
    im=np.zeros((H,W),np.uint8);L.preview(mode,*[ctypes.c_double(x) for x in (*c,yaw,w)],W,H,im.ctypes.data_as(ctypes.c_void_p));return im
if __name__=='__main__':
    a=[pv(3,(0,.92,0),y,1.35,420,620) for y in (0,.8,2.6)]
    Image.fromarray(np.hstack(a)).save('body.png')
    b=[pv(3,(0,1.66,0),y,.34,400,400) for y in (0,.6,1.57)]
    Image.fromarray(np.hstack(b)).save('head.png')
    rows=[]
    for r in ((1,2,3,4,5,6),(7,8,9,10,20,21)):
        rows.append(np.hstack([pv(2|(h<<4)|1,(0,1.69,0),.6,.40,220,240) for h in r]));rows.append(np.hstack([pv(2|(h<<4)|1,(0,1.69,0),2.7,.40,220,240) for h in r]))
    Image.fromarray(np.vstack(rows)).save('hair.png')
