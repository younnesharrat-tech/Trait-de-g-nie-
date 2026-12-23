import onnxruntime as ort,numpy as np,time
from PIL import Image
src=Image.open('../../sources/chatgpt-lot-1/planche-source.png').convert('RGB')
so=ort.SessionOptions();so.enable_cpu_mem_arena=False;so.enable_mem_pattern=False
bi=ort.InferenceSession('isnet-general-use.onnx',so,providers=['CPUExecutionProvider']);N=bi.get_inputs()[0].name
def mat(im,S=1024):
    a=np.asarray(im.resize((S,S),Image.LANCZOS)).astype(np.float32)/255;a=a/max(a.max(),1e-6)-.5
    o=bi.run(None,{N:a.transpose(2,0,1)[None].astype(np.float32)})[0][0,0];o=(o-o.min())/(o.max()-o.min())
    return Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).resize(im.size,Image.LANCZOS)
G=dict(A=(772,8,1436,282),B1=(28,294,610,416),B2=(642,298,1056,412),B3=(1080,298,1526,412),foule=(20,546,346,808),joueur=(640,552,936,800),gardien=(958,552,1232,800),tetes=(1258,552,1522,796),troph=(22,812,532,1000),icones=(570,814,850,1020))
al=np.zeros((src.height,src.width),np.uint8);t=time.time()
for k,b in G.items():
    im=src.crop(b);m=mat(im.resize((im.width*2,im.height*2),Image.LANCZOS)).resize(im.size,Image.LANCZOS);al[b[1]:b[3],b[0]:b[2]]=np.asarray(m);print(k,round(time.time()-t),flush=True)
Image.fromarray(al).save('alpha1.png')
lg=Image.open('../../sources/chatgpt-lot-1/01-logo.png').convert('RGB');m=mat(lg);m.save('logo_a.png')
bg=Image.new('RGB',src.size,(40,120,90));Image.composite(src,bg,Image.fromarray(al)).save('comp1.png')
bg=Image.new('RGB',lg.size,(40,120,90));Image.composite(lg,bg,m).resize((768,512)).save('logo_c.png')
