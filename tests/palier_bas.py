# Qualité « Fluide » (palier 0) : vérifie le rendu et le passage d'un palier à l'autre
import asyncio
from shot import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,dpr=1,storage={'seen':{'av':1},'q':'0'})
        await pg.evaluate("()=>{TG.G.bg=false}")
        for i,l in enumerate((1,8,18)):
            await pg.evaluate(f"()=>TG.api.startLevel({l})"); await pg.evaluate(STEP,60); await pg.wait_for_timeout(300); await pg.screenshot(path=f'q_{i}.png')
        print('palier',await pg.evaluate("()=>TG.api.Q"))
        print('\n'.join(x[:600] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
