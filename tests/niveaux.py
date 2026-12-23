import asyncio
from shot import *
from gestes import *
async def main():
    async with async_playwright() as p:
        st={'seen':{'av':1},'av':{'name':'Génie','num':10,'hair':6,'hc':3,'skin':1,'beard':4,'hb':1,'foot':1}}
        b,pg,logs=await boot(p,w=844,h=390,storage=st); await pg.evaluate(STEP,40); await pg.wait_for_timeout(300); await pg.screenshot(path='y_0.png')
        await pg.evaluate("()=>document.getElementById('bAv').click()"); await pg.evaluate(STEP,60); await pg.wait_for_timeout(400); await pg.screenshot(path='y_1.png')
        await pg.evaluate("()=>{TG.api.home();TG.G.bg=false}"); bad=[]
        for l in range(25):
            r=await pg.evaluate(AUTO,l)
            if r[0]!='goal': bad.append((l+1,r))
        print('non marqués',bad)
        print('\n'.join(x[:500] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
        b,pg,logs=await boot(p,w=360,h=640,storage=st); await pg.evaluate("()=>{TG.G.bg=false;TG.api.startLevel(2)}"); await pg.evaluate(STEP,80); await pg.screenshot(path='y_2.png')
        print('\n'.join(x[:500] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
