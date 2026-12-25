# Chaque situation de match vue par le joueur au moment de tracer. situations.png
# python3 situations.py [largeur hauteur] [situations] [graine=3]
import asyncio,base64,io
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
JS="""([k,sd])=>{const A=TG.api,G=TG.G,L=TG.action(.45,sd,{v:3,kind:k,hero:1,pk:TG.perks(A.save.car.at)});go(L);const f=()=>A.tick(1/60);let n=0;while(G.sim.phase!=='aim'&&n++<300)f();for(let i=0;i<125;i++)f();A.render();return [document.getElementById('cv').toDataURL('image/jpeg',.88),L.label,L.txt,G.sim.phase]}"""
async def main():
    a=[x for x in sys.argv[1:] if '=' not in x]; o=dict(x.split('=') for x in sys.argv[1:] if '=' in x); w,h=(int(a.pop(0)),int(a.pop(0))) if a and a[0].isdigit() else (390,780); sd=int(o.get('graine',3))
    K=a or 'touche deuxun retrait piege avance long melee renverse vite dedouble corner cfx'.split(); I=[None]*len(K)
    async def lot(p,L):
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO)
        for i in L: I[i]=await pg.evaluate(JS,[K[i],sd+i*7])
        e=[x[:300] for x in logs if x.startswith('ERR')]; await b.close(); return e
    async with async_playwright() as p: E=await asyncio.gather(*[lot(p,range(j,len(K),4)) for j in range(4)])
    print([e for e in E if e]); n=6 if w<h else 3; tw=330 if w<h else 780; th=tw*h//w; r=(len(K)+n-1)//n; S=Image.new('RGB',(n*(tw+4),r*(th+4))); d=ImageDraw.Draw(S)
    for i,(u,l,t,ph) in enumerate(I): x,y=i%n*(tw+4),i//n*(th+4); S.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((tw,th)),(x,y)); d.text((x+6,y+6),l+' '+ph,fill='#ff0'); print(l,'|',t,'|',ph)
    S.save('situations.png')
asyncio.run(main())
