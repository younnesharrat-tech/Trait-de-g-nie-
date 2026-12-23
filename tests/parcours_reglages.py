import asyncio
from shot import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,dpr=1,storage={'seen':{'av':1}})
        async def shot(n): await pg.wait_for_timeout(450); await pg.screenshot(path=f'c_{n}.png')
        try:
            await pg.evaluate("()=>document.getElementById('bPar').click()"); await shot('map')
            await pg.evaluate("()=>{const m=document.querySelector('#map');(m.scrollHeight>m.clientHeight?m:m.querySelector('div')).scrollTop=900}"); await shot('map2')
            await pg.evaluate("()=>{TG.api.home();document.getElementById('bSet').click()}"); await shot('set')
            await pg.evaluate("()=>{const e=document.createElement('div');fetch('index.html').then(r=>r.text()).then(t=>{const i=t.indexOf('<div id=\"load\">'),j=t.indexOf('</i></div>',i)+10;document.body.insertAdjacentHTML('beforeend',t.slice(i,j))})}"); await pg.wait_for_timeout(600); await shot('load')
            await pg.evaluate("()=>{document.querySelectorAll('#load').forEach(e=>e.remove());const c=TG.Car.create(24);c.club=24;TG.Car.start(c);TG.api.save.car=c;c.pal=[{t:'Champion · District',s:1,c:3},{t:'Champion · Nationale',s:2,c:11},{t:'Coupe des Quartiers',s:2,c:11},{t:'Meilleur buteur · Élite',s:3,c:24}];TG.UI.hub('Joueur')}"); await pg.evaluate("()=>{const e=document.querySelector('.tro');e&&e.scrollIntoView()}"); await shot('pal')
            await pg.evaluate("()=>TG.UI.hub('Tournois')"); await shot('tab')
        except Exception as e: print('EXC',e)
        print('\n'.join(x[:600] for x in logs if 'GPU' not in x and 'deprec' not in x)); await b.close()
asyncio.run(main())
