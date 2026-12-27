# Joueuses : les trois silhouettes de face, de côté et de dos, à côté du joueur ; puis visages et coiffures. Planches femmes_corps.png et femmes_tetes.png
import asyncio,io,sys
from PIL import Image
from shot import *
P="""([av,yaw,part])=>{const S=TG.api.save;Object.assign(S.av,av);TG.api.homeScene({v:0});TG.G.pv.k='av';TG.G.pv.part=part;TG.G.pv.yaw=yaw;for(const e of document.querySelectorAll('.scr'))e.style.visibility='hidden';for(let i=0;i<40;i++)TG.api.tick(1/60);TG.api.render()}"""
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,dpr=2)
        async def vue(av,yaw,part,c):
            await pg.evaluate(P,[av,yaw,part]); await pg.wait_for_timeout(80); return Image.open(io.BytesIO(await pg.screenshot(clip=c))).convert('RGB')
        base={'w':.45,'h':.5,'jaw':.5,'nose':.5,'hb':0,'beard':0,'brow':1}; C=dict(x=60,y=40,width=240,height=420); R=[]
        if 'pres' in sys.argv: # silhouettes de près, même visage
            c=dict(x=115,y=80,width=130,height=290)
            for av in [{**base,'f':0,'hair':3}]+[{**base,'f':1,'sil':k,'hair':12} for k in range(3)]:
                for y in (-.3,.5,1.27): R.append(await vue({'skin':3,**av},y,'corps',c))
            w,h=R[0].size; S=Image.new('RGB',(w*6,h*2)); [S.paste(x,(k%6*w,k//6*h)) for k,x in enumerate(R)]; S.save('femmes_pres.png'); return await b.close()
        if 'tetes' not in sys.argv:
            for av in [{**base,'f':0,'hair':3},{**base,'f':1,'sil':0,'hair':12,'skin':1},{**base,'f':1,'sil':1,'hair':9,'skin':4},{**base,'f':1,'sil':2,'hair':11,'skin':6}]:
                for y in (-.3,.6,1.27,2.84): R.append(await vue({'skin':3,**av},y,'corps',C))
            w,h=R[0].size; S=Image.new('RGB',(w*4,h*4)); [S.paste(x,(k%4*w,k//4*h)) for k,x in enumerate(R)]; S.resize((w*2,h*2)).save('femmes_corps.png')
        T=[]; C=dict(x=30,y=60,width=300,height=300)
        for sk,ha,hc,br in [(3,3,1,1),(1,12,3,0),(4,12,1,1),(6,11,0,0),(2,9,5,1),(7,12,0,1),(3,10,2,0),(0,12,7,0)]:
            for y in (-.2,1.1): T.append(await vue({**base,'f':0 if ha==3 else 1,'sil':1,'skin':sk,'hair':ha,'hc':hc,'brow':br},y,'tete',C))
        w,h=T[0].size; S=Image.new('RGB',(w*4,h*4)); [S.paste(x,(k%4*w,k//4*h)) for k,x in enumerate(T)]; S.resize((w*2,h*2)).save('femmes_tetes.png')
        print([x[:500] for x in logs if x.startswith('ERR') or 'shader' in x.lower() or 'THREE' in x][:4]); await b.close()
asyncio.run(main())
