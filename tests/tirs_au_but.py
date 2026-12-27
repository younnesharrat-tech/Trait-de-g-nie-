# Prolongation puis tirs au but en coupe : python3 tirs_au_but.py (les occasions de la prolongation sont manquées exprès). « python3 tirs_au_but.py championnat » : un 0-0 de championnat finit sur un match nul, sans tirs au but. Captures z_0 à z_3
import asyncio,time
from shot import *
from gestes import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,storage={'seen':{'av':1}})
        L='championnat' in sys.argv; await pg.evaluate("(L)=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);c.day=L?0:2;TG.api.save.car=c;TG.UI.hub('Match');const o=TG.Car.plan;TG.Car.plan=(a,b)=>{const P=o(a,b);P.ev=[];return P};document.getElementById('cPl').click()}",L)
        t0=time.time();n=0;last='';vu=False;fil='';pro=0;av=False
        while time.time()-t0<150:
            r=await pg.evaluate("()=>{const G=TG.G,M=G.match;if(M&&M.pr&&!M.so&&G.scr==='hud'&&G.sim&&G.sim.phase==='aim'&&G.playT>.6&&!G.sim.__x){G.sim.__x=1;return [M.min,document.getElementById('obj').textContent]}return 0}")
            if r:
                pro+=1; print('   prolongation :',r); assert 90<r[0]<=120 and not vu; await pg.wait_for_timeout(400); pro==1 and await pg.screenshot(path='z_4.png'); await pg.evaluate("()=>TG.G.sim.fail('acote',-1)"); await pg.wait_for_timeout(300)
            s=await pg.evaluate(DRV); o=await pg.evaluate("()=>document.querySelector('#obj').textContent+' | '+JSON.stringify(TG.G.match&&TG.G.match.so)")
            if o!=last: print(round(time.time()-t0),s,o); last=o
            if 'aim' in s and 'Tir au but' in o and n<1: n+=1; await pg.wait_for_timeout(500); await pg.evaluate(STEP,20); await pg.screenshot(path='z_0.png')
            if s.startswith('mt') and '"k":2' in o and n==1: n+=1; await pg.wait_for_timeout(300); await pg.screenshot(path='z_1.png')
            f=await pg.evaluate("()=>TG.G.match?document.getElementById('sb').textContent+' | '+document.getElementById('fd').textContent:''"); vu=vu or 'Tirs au but' in f; av=av or 'Prolongation' in f
            if f!=fil:
                fil=f; print(f[-190:])
                if 'terminé' in f or 'vainqueur' in f: await pg.screenshot(path='z_3.png')
            if s.startswith('sheet'):
                assert vu!=L,'tirs au but en championnat' if L else 'pas de tirs au but en coupe'
                assert (1<=pro<=2 and av) if not L else (not pro and not av),'prolongation'
                await pg.wait_for_timeout(500); await pg.screenshot(path='z_2.png'); break
            await pg.wait_for_timeout(10)
        print(await pg.evaluate("()=>JSON.stringify([TG.api.save.car.res,TG.api.save.car.cup])"))
        print('\n'.join(x[:700] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
