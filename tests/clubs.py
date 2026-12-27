# La hiérarchie des clubs à l'écran : premier choix, fiche du match, onglet Club, bilan avec les offres, club qui ne te garde pas, annonce du niveau qui monte. python3 clubs.py [largeur hauteur]
import sys
from shot import *
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740)
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,W,H,1.5,{'seen':{'av':1,'tuto':1}}); ev=pg.evaluate; n=[0]
        async def vue(nom,bas=0):
            await pg.wait_for_timeout(500); await ev(STEP,6)
            if bas: await ev("()=>{const e=document.getElementById('cbody');e.scrollTop=e.scrollHeight}")
            d=await ev("()=>[...document.querySelectorAll('#cbody *')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&e.clientWidth>0).slice(0,3).map(e=>e.className+' '+e.textContent.slice(0,30))"); n[0]+=1; await pg.screenshot(path=f'clubs_{n[0]}_{nom}.png'); print(nom,d or 'ok')
        await ev("()=>{const s=TG.api.save;s.av.name='Samir';s.av.nat='fr';s.av.f=0;s.car=null;TG.UI.career()}"); await vue('choix')
        await ev("()=>{const c=TG.Car.create(21,null,'fr');c.seed=9;c.rep=72;c.season=4;c.age=20;TG.Car.start(c);TG.api.save.car=c;TG.UI.hub('Match')}"); await vue('match'); await ev("()=>TG.UI.hub('Club')"); await vue('club')
        await ev("""()=>{const c=TG.api.save.car,K=TG.Car;let m;while(m=K.next(c))K.played(c,m,{us:2,them:1,g:2,a:0,style:2,miss:1,pen:0});c.fin=K.finish(c,'Samir');c.fin.vs=1;if(c.fin.to)c.fin.to.vu=1;TG.UI.season()}"""); await vue('bilan'); await vue('offres',1); print(await ev("()=>{const c=TG.api.save.car,K=TG.Car;return c.fin.off.map(i=>K.club(c,i).n+' '+Math.round(K.str(c,i)))}"))
        await ev("""()=>{const K=TG.Car,c=K.create(30,null,'fr');c.seed=9;c.rep=70;c.season=8;c.age=25;c.an=1;K.start(c);TG.api.save.car=c;let m;while(m=K.next(c))K.played(c,m,{us:0,them:2,g:0,a:0,style:0,miss:3,pen:0});c.fin=K.finish(c,'Samir');if(c.fin.to)c.fin.to.vu=1;TG.UI.season()}"""); await vue('renvoi',1); print(await ev("()=>[TG.api.save.car.fin.must,TG.api.save.car.fin.off.map(i=>TG.Car.club(TG.api.save.car,i).n)]"))
        await ev("()=>{const K=TG.Car,c=K.create(31,null,'fr');c.seed=9;c.season=5;c.age=22;K.start(c);c.nx=0;TG.api.save.car=c;TG.UI.hub('Match');TG.UI.kickoff()}"); await pg.wait_for_timeout(2000); await vue('annonce'); print(await ev("()=>document.getElementById('fd').innerText.replace(/\\n/g,' ')"))
        print('erreurs',[l[:200] for l in logs if 'ERR' in l]); await b.close()
asyncio.run(main())
