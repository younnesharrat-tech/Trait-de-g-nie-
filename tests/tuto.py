# Tutoriel : proposition au premier match, les 6 leçons au doigt (avec un geste raté), carte de fin, puis pastille des points dans « Mon joueur ». Captures u_*.png
import asyncio
from shot import *
from gestes import *
T_="(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/60);TG.api.render()}"
async def main():
    async with async_playwright() as p:
        w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740)
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':0}}); ev=pg.evaluate; tag='u_' if w<h else 'up_'
        async def shot(n): await pg.wait_for_timeout(450); await pg.screenshot(path=tag+n+'.png')
        async def geste(f,pts,goal=None,fs=.5): return await ev(DRAG.replace("fs=high===false?.65:.5",f"fs={fs}"),[f,pts,goal,False,True])
        async def fin(n=8):
            for _ in range(n): await ev(T_,20); await pg.wait_for_timeout(130)
        await ev("()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);c.pts=3;TG.api.save.car=c;TG.api.home()}"); await ev(STEP,20); await shot('accueil')
        await ev("()=>document.getElementById('bAv').click()"); await ev(STEP,20); await shot('qualites')
        r=await ev("()=>{const c=TG.api.save.car,a=c.at.tir;document.querySelector('[data-q=tir]').click();return [a,c.at.tir,c.pts,document.querySelector('#edn u').textContent]}"); print('point placé',r); assert r[1]==r[0]+1 and r[2]==2 and r[3]=='2'
        await ev("()=>document.getElementById('edb').click()"); await ev("()=>document.getElementById('bTr').click()"); await shot('entrainement')
        await ev("()=>{TG.UI.hub('Match');document.getElementById('cPl').click()}"); await shot('proposition'); await ev("()=>document.getElementById('aT').click()"); await pg.wait_for_timeout(900)
        L=[('ball',[[0,19],[3.8,14.3]],None,.5),('ball',[[1.5,9]],[3.4,.5],.95),('ball',[[-1,10]],[-3.1,.8],.95),('ball',[[3.4,17],[5.6,12.5],[5,6]],[2.8,.9],.5),('ball',[[.6,19],[1,12]],None,.3),None]
        for i,g in enumerate(L):
            await ev(T_,150); await shot(f'lecon{i+1}'); k=0
            while k<4:
                k+=1
                if i==1 and k==1: await geste('ball',[[0,9]],[0,1])
                elif g: await geste(*g)
                else:
                    await geste(1,[[-8.5,17],[-7,10.5]]); await ev(T_,40); await geste('ball',[[-3,17],[-7.2,11.5]])
                await fin()
                if i==1 and k==1: await shot('rate')
                await pg.wait_for_timeout(1700); await ev(T_,100)
                if await ev("i=>TG.G.scr==='sheet'||TG.G.lv!==i",i): break
            print('leçon',i+1,'essais',k,await ev("()=>[TG.G.mode,TG.G.lv,TG.G.scr,TG.G.sim&&TG.G.sim.phase]"))
        await shot('fin'); await ev("()=>document.getElementById('aO').click()"); await pg.wait_for_timeout(900); print('après',await ev("()=>[TG.G.scr,TG.G.mode,!!TG.G.match,TG.G.flow]"))
        await b.close(); print('\n'.join(x[:500] for x in logs if 'GPU' not in x and 'deprec' not in x))
asyncio.run(main())
