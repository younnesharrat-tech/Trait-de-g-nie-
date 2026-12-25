# Cinématiques filmées : les suites de plans après un but (une ligne par suite), ou l'entrée en scène d'une occasion.
# python3 cinema.py [360 740] [but|debut] [numéros…]   → cinema_but.png, cinema_debut.png
import asyncio,base64,io
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
KD=['cf','cfx','corner','place','aile','contre','touche','retrait','long','melee','piege','dedouble']
JB="""([q,sd,kind,N])=>{const A=TG.api,G=TG.G;go(TG.action(.4,sd,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)}));const f=()=>A.tick(1/60);for(let i=0;i<110;i++)f();const s=G.sim;const o=TG.options(s).filter(o=>o.path.shot);let P=null;for(const q of o){const k=s.clone();k.strike(q.path);if(TG.runOut(k)==='goal'){P=q.path;break}}
 if(P){s.strike(P);G.pend={P};G.acted=true;let k=0;while(G.sim.phase!=='goal'&&k++<400)f()}if(G.sim.phase!=='goal'){s.last=s.c;s.b.x=1;s.b.y=1;s.b.z=-.5;s.prep=null;G.pend=null;s.score()}
 s.sq=TG.api.suites[q];const R=[],X=[];for(let i=0;i<N;i++){const t=.1+3.9*i/(N-1);let k=0;while(G.sim&&G.sim.phase==='goal'&&G.sim.pt<t&&!G.replay&&k++<400)f();if(!G.sim||G.replay)break;A.render();const p=A.toScreen(s.P[s.last].x,1,s.P[s.last].z),b=A.toScreen(s.b.x,s.b.y,s.b.z),i0=q=>q.v&&q.x>0&&q.x<innerWidth&&q.y>0&&q.y<innerHeight;X.push([s.shot|0,i0(p)?1:0,i0(b)?1:0]);R.push(document.getElementById('cv').toDataURL('image/jpeg',.82))}return[R,X]}"""
JD="""([kind,sd,N])=>{const A=TG.api,G=TG.G;go(TG.action(.4,sd,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)}));const f=()=>A.tick(1/60),R=[];for(let i=0;i<N;i++){A.render();R.push(document.getElementById('cv').toDataURL('image/jpeg',.82));for(let j=0;j<12;j++)f()}return[R,[]]}"""
async def un(p,W,H,L):
    b,pg,logs=await boot(p,W,H,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); R=[(k,await pg.evaluate(j,a)) for k,j,a in L]; await b.close(); return R,[x[:300] for x in logs if x.startswith('ERR')]
async def main():
    a=sys.argv[1:]; W,H=(int(a.pop(0)),int(a.pop(0))) if a and a[0].isdigit() and len(a)>1 and a[1].isdigit() else (360,740); m=a.pop(0) if a and not a[0].isdigit() else 'but'; I=[int(x) for x in a]
    L=[(i,JB,[i,11+i*13,['place','cf','contre','tir','aile','corner'][i],14]) for i in I or range(6)] if m=='but' else [(i,JD,[KD[i],11+i*7,12]) for i in I or range(len(KD))]; D={}
    async with async_playwright() as p:
        for r,e in await asyncio.gather(*[un(p,W,H,L[i::3]) for i in range(3) if L[i::3]]): D.update(dict(r)); print(e)
    w=175 if W<H else 330; h=int(w*H/W); n=max(len(D[k][0]) for k in D); o=Image.new('RGB',(n*(w+2),len(D)*(h+2))); d=ImageDraw.Draw(o)
    for j,k in enumerate(sorted(D)):
        for i,u in enumerate(D[k][0]): o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((w,h)),(i*(w+2),j*(h+2)))
        X=D[k][1]
        if X: print('suite',k,'plans',''.join(str(x[0]) for x in X),'buteur à l’image',''.join(str(x[1]) for x in X),'ballon',''.join(str(x[2]) for x in X))
    o.save(f'cinema_{m}.png')
asyncio.run(main())
