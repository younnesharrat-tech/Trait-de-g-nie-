import asyncio
from shot import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,dpr=2)
        try:
            await pg.evaluate(STEP,60); await pg.wait_for_timeout(300); await pg.screenshot(path='a_home.png')
            await pg.evaluate("()=>document.getElementById('bCar').click()"); await pg.evaluate(STEP,50); await pg.wait_for_timeout(300); await pg.screenshot(path='a_face.png',clip=dict(x=0,y=60,width=390,height=320))
            await pg.evaluate("()=>{document.querySelector('[data-t=Tenue]').click()}"); await pg.evaluate(STEP,60); await pg.wait_for_timeout(300); await pg.screenshot(path='a_body.png',clip=dict(x=0,y=60,width=390,height=320))
        except Exception as e: print('EXC',e)
        print('\n'.join(x[:600] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
