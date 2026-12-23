import asyncio
from shot import *
from gestes import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,dpr=1,storage={'seen':{'av':1},'av':{'name':'Génie','num':10,'hair':4,'skin':3,'beard':1,'tat':2,'cel':'plane'}})
        async def shot(n): await pg.screenshot(path=f'w_{n}.png')
        await pg.evaluate("()=>{TG.G.bg=false}")
        for i,l in enumerate([1,8,12,18,24]):
            await pg.evaluate("l=>TG.api.startLevel(l)",l); await pg.evaluate(STEP,75); await shot(f'v{i}')
            print(l,await pg.evaluate("()=>{const A=TG.api,i=A.R.info.render;const c=i.calls,t=i.triangles;const t0=performance.now();for(let k=0;k<120;k++)A.tick(1/60);return [c,t,((performance.now()-t0)/120).toFixed(2)+'ms/tick']}"))
        # tir de près, ralenti
        await pg.evaluate("()=>TG.api.startLevel(3)"); await pg.evaluate(STEP,80)
        await pg.evaluate(DRAG,['ball',[[3.4,17],[5.2,12.5],[4.8,6]],[3.4,2.3],False,False]); await pg.evaluate(STEP,8); await shot('draw'); await pg.evaluate("()=>window.__rel()"); await pg.evaluate(STEP,5); await shot('kick'); await pg.evaluate(STEP,30); await shot('fly')
        for k in range(25):
            await pg.evaluate(STEP,6); s=await pg.evaluate(ST)
            if s['ph'] in('goal','fail'): break
        print(s); await pg.evaluate(STEP,6); await shot('goal'); await pg.evaluate(STEP,50); await shot('cel'); await pg.evaluate(STEP,90); await pg.wait_for_timeout(700)
        await pg.evaluate("()=>document.getElementById('aR')&&document.getElementById('aR').click()"); await pg.evaluate(STEP,14); await shot('r1'); await pg.evaluate(STEP,52); await shot('r2')
        print('\n'.join(x[:700] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
