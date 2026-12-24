# Occasions manquées filmées (à côté, penalty, contré) : réaction du tireur, gardien qui se relève, caméra. rates.png
import asyncio,sys,base64,io
from shot import *
from suivi import GO
from PIL import Image
JS="""([sd,but])=>{const A=TG.api,G=TG.G;go(TG.action(.4,sd,{v:3,kind:sd===60?'pen':sd===25?'place':'duel',hero:1,pk:TG.perks(A.save.car.at)}));const f=()=>{A.tick(1/60);G.over=false};for(let i=0;i<50;i++)f();const s=G.sim;let P=null;
 if(but==='acote'){const b=s.b,pts=[];for(let j=1;j<9;j++)pts.push({x:b.x+(5.4-b.x)*j/9,z:b.z-b.z*j/9});P=TG.makePath({x:b.x,y:b.y,z:b.z,k:1,pw:.7,tac:1,pts,goal:{x:5.4,y:1.2}})}
 else for(const q of TG.options(s).filter(o=>o.path.shot)){const k=s.clone();k.strike(q.path);TG.runOut(k);if(k.why===but){P=q.path;break}}
 if(!P)return 'rien';s.strike(P);G.pend={P};G.acted=true;let k=0;while(G.sim.phase!=='fail'&&G.sim.phase!=='goal'&&k++<500)f();const R=[s.phase+' '+s.why];for(const t of [.1,.5,.9,1.3,1.7,2.1]){while(s.pt<t&&s.phase==='fail')f();A.render();R.push(document.getElementById('cv').toDataURL('image/jpeg',.8))}return R}"""
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,storage={'seen':{'av':1,'tuto':1}}); await pg.evaluate(GO); o=Image.new('RGB',(6*300,3*617)); 
        for j,(sd,w) in enumerate(((11,'acote'),(60,'acote'),(25,'acote'))):
            r=await pg.evaluate(JS,[sd,w]); print(r[0] if isinstance(r,list) else r)
            if isinstance(r,list):
                for i,u in enumerate(r[1:]): o.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((298,612)),(i*300,j*617))
        o.save('rates.png'); print([x[:300] for x in logs if x.startswith('ERR')]); await b.close()
asyncio.run(main())
