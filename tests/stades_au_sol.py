import asyncio
from shot import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,dpr=1.5,storage={'seen':{'av':1}})
        try:
            await pg.evaluate("()=>{TG.G.bg=false}")
            for i,l in enumerate((1,8,12,18,24)):
                await pg.evaluate(f"()=>TG.api.startLevel({l})"); await pg.evaluate(STEP,30)
                await pg.evaluate("()=>{const G=TG.G,A=TG.api;const b=G.sim.b;G.cp.set(b.x+1.2,1.5,b.z+6);G.cl.set(0,3.2,0);G.cam={p:G.cp.clone(),l:G.cl.clone()};document.getElementById('hud').style.opacity=0;A.tick(1/60);A.render()}")
                await pg.wait_for_timeout(300); await pg.screenshot(path=f'd_{i}.png')
        except Exception as e: print('EXC',e)
        print('\n'.join(x[:600] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
