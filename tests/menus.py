import asyncio
from shot import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,dpr=1)
        async def shot(n): await pg.wait_for_timeout(450); await pg.screenshot(path=f'n_{n}.png')
        try:
            await pg.evaluate(STEP,60); await shot('home')
            await pg.evaluate("()=>document.getElementById('bCar').click()"); await pg.evaluate(STEP,50); await shot('av1')
            await pg.evaluate("()=>{document.querySelector('[data-t=Cheveux]').click();document.querySelector('[data-k=hair] [data-v=\"4\"]').click()}"); await pg.evaluate(STEP,30); await shot('av2')
            await pg.evaluate("()=>{document.querySelector('[data-t=Tenue]').click()}"); await pg.evaluate(STEP,60); await shot('av3')
            await pg.evaluate("()=>document.getElementById('edS').click()"); await shot('choose')
            await pg.evaluate("()=>document.getElementById('cOwn').click()"); await pg.evaluate("()=>document.querySelector('[data-t=Maillot]').click()"); await pg.evaluate(STEP,60); await shot('own')
            await pg.evaluate("()=>document.getElementById('edS').click()"); await shot('hub')
            for t in ('Tableau','Joueur','Club'):
                await pg.evaluate(f"()=>document.querySelector('#ctab [data-t={t}]').click()"); await shot('hub_'+t)
        except Exception as e: print('EXC',e)
        print('\n'.join(x[:600] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
