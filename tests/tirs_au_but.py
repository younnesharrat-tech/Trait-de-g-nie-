import asyncio,time
from shot import *
from gestes import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,storage={'seen':{'av':1}})
        await pg.evaluate("()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);c.day=2;TG.api.save.car=c;TG.UI.hub('Match');const o=TG.Car.plan;TG.Car.plan=(a,b)=>{const P=o(a,b);P.ev=[{m:50,k:'us',n:'A'},{m:70,k:'them',n:'B'}];return P};document.getElementById('cPl').click()}")
        t0=time.time();n=0;last=''
        while time.time()-t0<150:
            s=await pg.evaluate(DRV); o=await pg.evaluate("()=>document.querySelector('#obj').textContent+' | '+JSON.stringify(TG.G.match&&TG.G.match.so)")
            if o!=last: print(round(time.time()-t0),s,o); last=o
            if 'aim' in s and 'Tir au but' in o and n<1: n+=1; await pg.wait_for_timeout(500); await pg.evaluate(STEP,20); await pg.screenshot(path='z_0.png')
            if s.startswith('mt') and '"k":2' in o and n==1: n+=1; await pg.wait_for_timeout(300); await pg.screenshot(path='z_1.png')
            if s.startswith('sheet'):
                await pg.wait_for_timeout(500); await pg.screenshot(path='z_2.png'); break
            await pg.wait_for_timeout(10)
        print(await pg.evaluate("()=>JSON.stringify([TG.api.save.car.res,TG.api.save.car.cup])"))
        print('\n'.join(x[:700] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
