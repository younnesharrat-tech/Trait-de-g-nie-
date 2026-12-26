# Ralentis des buts : en match (les quatre angles, un tir de côté) et le bouton « Revoir » des niveaux. ralenti.png
# python3 ralenti.py [largeur hauteur] [situations…]
import asyncio,io
from shot import *
from suivi import GO
from PIL import Image
JS="""([sd,kind,nr,v])=>{const A=TG.api,G=TG.G;go(TG.action(.4,sd,{v,kind,hero:1,pk:TG.perks(A.save.car.at)}));A.angles(nr);G.match.min=80;G.match.us=1;for(let i=0;i<70;i++)A.tick(1/40);const s=G.sim;let ok=null;
 for(let t=0;t<4&&s.phase==='aim'&&!ok;t++){let ps=null;for(const o of TG.options(s)){const c=s.clone();c.kick(o.path);const e=TG.runOut(c);if(e==='goal'&&o.path.shot){ok=o;break}if(e==='aim'&&!ps)ps=o}if(!ok&&ps){s.kick(ps.path);G.acted=true;for(let i=0;i<300&&s.phase!=='aim'&&s.phase!=='fail';i++)A.tick(1/40);for(let i=0;i<14;i++)A.tick(1/40)}}
 if(!ok)return 'pas de but';s.kick(ok.path);G.acted=true;for(let i=0;i<400&&!G.replay;i++)A.tick(1/40);return G.replay?'ralenti, angles '+G.replay.v:'PAS DE RALENTI '+s.phase}"""
NIV="""async()=>{const A=TG.api,G=TG.G;let b=null;G.bg=false;for(let e=0;e<8&&!b;e++){A.startLevel(1+e%3);for(let i=0;i<60;i++)A.tick(1/40);const s=G.sim,O=TG.options(s).filter(o=>{if(!o.path.shot)return 0;const c=s.clone();c.strike(o.path);return TG.runOut(c)==='goal'}),o=O[(e*7)%(O.length||1)];if(!o)continue;s.strike(o.path);G.pend={P:o.path};G.acted=true;
 for(let i=0;i<40;i++){for(let j=0;j<10;j++)A.tick(1/40);if(b=document.getElementById('aR'))break;if(G.sim.phase==='fail')break;await new Promise(r=>setTimeout(r,30))}}
 if(!b)return 'PAS DE BOUTON '+G.scr+' '+G.sim.phase;b.click();return G.replay?'revoir':'PAS DE REPLAY'}"""
async def un(p,W,H,a):
    b,pg,logs=await boot(p,W,H,storage={'seen':{'av':1,'tuto':1}}); ims=[]
    if a[1]!='niveau': await pg.evaluate(GO)
    print(a[1],'|',await (pg.evaluate(NIV) if a[1]=='niveau' else pg.evaluate(JS,a)))
    for i in range(9):
        if not await pg.evaluate("()=>{const G=TG.G;if(!G.replay||G.replay.fin)return 0;for(let i=0;i<16;i++)TG.api.tick(1/40);TG.api.render();return 1}"): break
        ims.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((220,int(220*H/W))))
    print(a[1],'|',len(ims),'images',[x[:300] for x in logs if x.startswith('ERR')]); await b.close(); return ims
async def main():
    a=sys.argv[1:]; X=[x for x in a if not x.isdigit()]; a=[x for x in a if x.isdigit()]; W,H=(int(a[0]),int(a[1])) if len(a)>1 else (390,800); L=[(60,'place',[2],0),(25,'duel',[3],1),(60,'cf',[1,3],3),(25,'loin',[0],4),(60,'corner',None,0),(0,'niveau',None,0)]; L=[l for l in L if not X or l[1] in X]
    async with async_playwright() as p: R=sum(await asyncio.gather(*[serie(p,W,H,L[i::3]) for i in range(3)]),[])
    h=int(220*H/W); o=Image.new('RGB',(9*224,len(R)*(h+4)))
    for y,r in enumerate(R):
        for x,i in enumerate(r): o.paste(i,(x*224,y*(h+4)))
    o.save('ralenti.png')
async def serie(p,W,H,L): return [await un(p,W,H,a) for a in L]
asyncio.run(main())
