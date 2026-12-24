# Buts adverses racontés et occasions restantes : fil du match, pastilles des occasions, score, rappel de ce qu'il reste. Captures sc_*.png
# python3 scenario.py [largeur hauteur]
import asyncio,time
from shot import *
from gestes import *
async def main():
    async with async_playwright() as p:
        w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740); tag='sc_' if w<h else 'scp_'
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1}}); ev=pg.evaluate
        await ev("()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);TG.api.save.car=c;TG.UI.hub('Match');const o=TG.Car.plan;TG.Car.plan=(a,b)=>{const P=o(a,b);P.n=3;P.h=P.h.concat(P.h).slice(0,3).map(()=>.2);P.ev=[{m:9,k:'them',n:P.ev.length?'Kane Ito':'',c:'en contre'},{m:21,k:'act',i:0},{m:38,k:'them',n:'Leo Marin',c:'d’une frappe de loin'},{m:52,k:'act',i:1},{m:60,k:'txt',n:'Corner bien repoussé'},{m:83,k:'act',i:2}];return P};document.getElementById('cPl').click()}")
        t0=time.time(); vu=set(); hud=0; dit=set()
        while time.time()-t0<100:
            s=await ev(DRV); r=await ev("()=>[TG.G.scr,[...document.querySelectorAll('#fd span')].map(x=>x.textContent),[...document.querySelectorAll('#sb u i')].map(x=>x.className||'-').join(' '),document.querySelector('#sb em')&&document.querySelector('#sb em').textContent,document.getElementById('obj').textContent]")
            for t in r[1]:
                if t not in dit: dit.add(t); print(r[3],'|',r[2],'|',t)
                if ('reste' in t or 'Égalité, encore' in t) and t not in vu: vu.add(t); await pg.wait_for_timeout(350); await pg.screenshot(path=tag+f'fil{len(vu)}.png')
            if r[0]=='hud' and 'aim' in s and r[4] not in vu: vu.add(r[4]); hud+=1; await pg.wait_for_timeout(700); print('   écran de jeu :',r[4]); hud==1 and await pg.screenshot(path=tag+'jeu.png')
            if r[0]=='sheet': await pg.wait_for_timeout(500); await pg.screenshot(path=tag+'fin.png'); break
            await pg.wait_for_timeout(15)
        o=await ev("()=>{const e=document.querySelector('#sb'),r=e&&e.getBoundingClientRect();return [TG.api.save.car.res.slice(-1),document.documentElement.scrollWidth-innerWidth]}"); print('résultat',o)
        assert any('reste' in x or 'Égalité' in x for x in vu),'rappel des occasions absent'
        print([x[:300] for x in logs if x.startswith('ERR')]); await b.close()
asyncio.run(main())
