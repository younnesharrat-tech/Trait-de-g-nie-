# Fêtes de but filmées : une ligne par célébration, une image toutes les demi-secondes après le but, avec la caméra du jeu. fetes.png
# python3 fetes.py [360 740] [célébrations…]
import asyncio,base64,io
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
JS="""([cel,sd])=>{const A=TG.api,G=TG.G;go(TG.action(.4,sd,{v:3,kind:'place',hero:1,pk:TG.perks(A.save.car.at)}));const f=()=>A.tick(1/60);for(let i=0;i<50;i++)f();const s=G.sim,c=s.P[s.c];c.cel=cel;const o=TG.options(s).filter(o=>o.path.shot);let P=null;for(const q of o){const k=s.clone();k.strike(q.path);if(TG.runOut(k)==='goal'){P=q.path;break}}
 if(P){s.strike(P);G.pend={P};G.acted=true;let k=0;while(G.sim.phase!=='goal'&&k++<400)f()}if(G.sim.phase!=='goal'){s.last=s.c;s.b.x=1;s.b.y=1;s.b.z=-.5;s.prep=null;G.pend=null;s.score()}
 const R=[];for(const t of [.4,.9,1.4,1.9,2.4,2.95]){let k=0;while(G.sim&&G.sim.phase==='goal'&&G.sim.pt<t&&!G.replay&&k++<400)f();if(!G.sim||G.replay)break;A.render();R.push(document.getElementById('cv').toDataURL('image/jpeg',.8))}return R}"""
async def un(p,W,H,L):
    b,pg,logs=await boot(p,W,H,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); R=[(c,await pg.evaluate(JS,[c,11+i*7])) for c,i in L]; await b.close(); return R,[x[:300] for x in logs if x.startswith('ERR')]
async def main():
    a=sys.argv[1:]; W,H=(int(a.pop(0)),int(a.pop(0))) if a and a[0].isdigit() else (360,740); C=a or 'plane knees cheer cross ear spin dance point poing coeur'.split(); L=[(c,i) for i,c in enumerate(C)]; k=3
    async with async_playwright() as p: res=await asyncio.gather(*[un(p,W,H,L[i::k]) for i in range(k) if L[i::k]])
    D={}
    for r,e in res: D.update(dict(r)); print(e)
    w=250; h=int(w*H/W); o=Image.new('RGB',(6*(w+3),len(C)*(h+3))); d=ImageDraw.Draw(o)
    for j,c in enumerate(C):
        for i,u in enumerate(D[c]): o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((w,h)),(i*(w+3),j*(h+3)))
        d.text((6,j*(h+3)+6),c,fill='#ff0')
    o.save('fetes.png')
asyncio.run(main())
