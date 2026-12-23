import asyncio,time
from shot import *
from gestes import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,dpr=1,storage={'seen':{'av':1},'av':{'name':'Génie','num':10,'hair':4,'hc':0,'skin':3,'beard':1,'tat':1,'cel':'knees','celi':1,'boots':'#e8e337','boots2':'#1b1f22'}})
        async def shot(n): await pg.screenshot(path=f'k_{n}.png')
        await pg.evaluate("()=>{const c=TG.Car.create(3);c.seed=777;TG.Car.start(c);TG.api.save.car=c;TG.UI.hub('Match');document.getElementById('cPl').click()}")
        seen={};last='';t0=time.time()
        while time.time()-t0<230:
            st=await pg.evaluate(DRV); k=st.split(' ')[0:2]; key=' '.join(k)
            if st!=last: print(round(time.time()-t0),st) if 'kick' in st or st.split()[0]!=last.split()[0:1] and key!=' '.join(last.split()[:2]) else None
            last=st
            if key not in seen: seen[key]=0
            seen[key]+=1
            for a,bn,nm in (('mt -',14,'mt'),('hud aim',9,'aim'),('hud fly',3,'fly'),('hud goal',4,'goal'),('hud goal',17,'cel'),('sheet fail',1,'var')):
                if key==a and seen[key]==bn: await shot(nm)
            if st.startswith('sheet'):
                await pg.wait_for_timeout(400)
                if await pg.evaluate("()=>!!document.getElementById('aC')"): await shot('full'); break
                await pg.evaluate("()=>{const b=document.getElementById('aV')||document.getElementById('aG');b&&b.click()}")
            await pg.wait_for_timeout(15)
        print(seen)
        await pg.evaluate("()=>document.getElementById('aC')&&document.getElementById('aC').click()"); await pg.wait_for_timeout(900); await shot('hub')
        await pg.evaluate("()=>{const c=TG.api.save.car,K=TG.Car;let m;while(m=K.next(c))K.played(c,m,{us:3,them:1,g:2,a:1,style:3,miss:1,pen:0});TG.UI.hub('Match')}"); await pg.wait_for_timeout(500); await shot('season')
        print('\n'.join(x[:700] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
