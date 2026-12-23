# La VAR est coupée dans le jeu (T.VAR) ; ce test la rallume pour que le code reste valable.
import asyncio,time
from shot import *
from gestes import *
async def main():
    async with async_playwright() as p:
        st={'seen':{'av':1},'av':{'name':'Génie','num':10,'hair':8,'skin':5,'beard':5,'foot':1,'cel':'spin','celi':5}}
        b,pg,logs=await boot(p,w=360,h=640,storage=st)
        async def shot(n): await pg.screenshot(path=f'x_{n}.png')
        await pg.evaluate("()=>{TG.VAR=true;const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);c.day=2;TG.api.save.car=c;TG.UI.hub('Match');document.getElementById('cPl').click()}")
        vr=0;t0=time.time();last=''
        await pg.evaluate("()=>{window.__bad=1}")
        rate=0
        while time.time()-t0<200:
            s=await pg.evaluate(DRV)
            if not rate and s.startswith('hud aim'): rate=1; await pg.evaluate("()=>TG.G.sim.fail('acote',-1)") # une occasion manquée, pour voir la VAR
            if s.startswith('sheet'):
                await pg.wait_for_timeout(450)
                if await pg.evaluate("()=>!!document.getElementById('aC')"): await shot('full'); break
                if vr==0: await shot('var')
                vr+=1; await pg.evaluate("()=>{const b=document.getElementById('aV')||document.getElementById('aG');b&&b.click()}")
                if vr==1:
                    await pg.evaluate(STEP,12); await shot('rew')
            if s.split()[0]=='hud' and ('Tir' in (await pg.evaluate("()=>document.querySelector('#obj').textContent"))) and 'aim' in s: await shot('pen')
            await pg.wait_for_timeout(10)
        print('fin match',s,'var',vr,await pg.evaluate("()=>JSON.stringify(TG.api.save.car.res)"))
        await pg.evaluate("()=>{TG.api.home();document.getElementById('bAv').click()}"); await pg.evaluate(STEP,50); await pg.wait_for_timeout(400); await shot('ed')
        await pg.evaluate("()=>document.querySelector('[data-t=\"Tenue\"]').click()"); await pg.evaluate(STEP,34); await shot('fete')
        await pg.evaluate("()=>{TG.api.home();TG.api.training();document.getElementById('tV').click()}"); await pg.evaluate(STEP,10); await pg.wait_for_timeout(400); await shot('lock')
        # temps réel, mode sans fin via le calcul en arrière-plan
        await pg.evaluate("()=>{TG.api.home();window.__live=true;const q=window.__raf.splice(0);q.forEach(f=>window.requestAnimationFrame(f));TG.api.training();document.getElementById('tE').click()}"); await pg.wait_for_timeout(6000)
        print('live',await pg.evaluate("()=>[TG.G.scr,TG.G.sim&&TG.G.sim.phase,TG.api.Q,!!TG.G.nx]"), await pg.evaluate("()=>TG.G.nx.then(L=>L&&L.a.length)")); await shot('end')
        print('\n'.join(x[:700] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
        b,pg,logs=await boot(p,w=844,h=390,storage=st); await pg.evaluate(STEP,60); await pg.wait_for_timeout(400); await pg.screenshot(path='y_0.png')
        await pg.evaluate("()=>document.getElementById('bAv').click()"); await pg.evaluate(STEP,60); await pg.wait_for_timeout(400); await pg.screenshot(path='y_1.png')
        await pg.evaluate("()=>{const c=TG.Car.create(24);TG.api.save.car=c;c.club=24;TG.Car.start(c);TG.UI.hub('Match')}"); await pg.wait_for_timeout(300); await pg.screenshot(path='y_2.png')
        print('\n'.join(x[:700] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
