# Planche de visages : peaux, coiffures, barbes et réglages, de face et de trois quarts.
import asyncio,io
from shot import *
from PIL import Image
CAS=[dict(skin=0,hair=6,hc=5,beard=0,eye=3),dict(skin=2,hair=3,hc=1,beard=1,eye=1),dict(skin=3,hair=2,hc=0,beard=1),dict(skin=4,hair=4,hc=0,beard=4),dict(skin=6,hair=5,hc=0,beard=2),dict(skin=8,hair=8,hc=0,beard=0),
 dict(skin=1,hair=10,hc=3,beard=5,eye=2),dict(skin=5,hair=0,hc=0,beard=5),dict(skin=2,hair=7,hc=6,beard=3,jaw=1,nose=1),dict(skin=7,hair=1,hc=0,beard=1,jaw=0,nose=0),dict(skin=3,hair=9,hc=2,beard=0,hb=1),dict(skin=6,hair=11,hc=0,beard=4)]
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,dpr=2,storage={'seen':{'av':1}})
        await pg.evaluate("()=>document.getElementById('bAv').click()");await pg.evaluate(STEP,60)
        im=Image.new('RGB',(6*300,4*330))
        for i,c in enumerate(CAS):
            for k,y in enumerate((0,.75)):
                await pg.evaluate("([c,y])=>{const a=TG.api.save.av;Object.assign(a,{skin:3,hair:2,hc:0,brow:1,beard:1,eye:0,jaw:.5,nose:.5,hb:0},c);TG.api.dressHome();TG.G.pv.yaw=y}",[c,y]);await pg.evaluate(STEP,6)
                q=Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=60,y=95,width=270,height=297)))).convert('RGB').resize((300,330));im.paste(q,(i%6*300,(i//6*2+k)*330))
        im.save('visages.png');print('\n'.join(x[:900] for x in logs if 'GPU' not in x and 'deprec' not in x));await b.close()
asyncio.run(main())
