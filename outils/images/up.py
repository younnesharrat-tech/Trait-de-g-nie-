import ncnn,numpy as np,sys,time
from PIL import Image
src,dst,mod=sys.argv[1:4]
net=ncnn.Net();net.opt.num_threads=2;net.opt.use_vulkan_compute=False
net.load_param(f'rz/models/{mod}.param');net.load_model(f'rz/models/{mod}.bin')
im=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255
H,W,_=im.shape;S=4;T=192;P=12;out=np.zeros((H*S,W*S,3),np.uint8);t0=time.time()
for y in range(0,H,T):
    for x in range(0,W,T):
        y0,x0=max(0,y-P),max(0,x-P);y1,x1=min(H,y+T+P),min(W,x+T+P)
        a=np.ascontiguousarray(im[y0:y1,x0:x1].transpose(2,0,1));ex=net.create_extractor();ex.input('data',ncnn.Mat(a).clone());_,r=ex.extract('output');r=np.array(r).transpose(1,2,0)
        yy,xx=min(H,y+T),min(W,x+T)
        out[y*S:yy*S,x*S:xx*S]=(np.clip(r[(y-y0)*S:(yy-y0)*S,(x-x0)*S:(xx-x0)*S],0,1)*255+.5).astype(np.uint8)
    print(y,round(time.time()-t0),flush=True)
Image.fromarray(out).save(dst)
