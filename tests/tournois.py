# Choix du championnat, onglet Compétitions, tirages au sort (Europe, espoirs, Coupe du monde), départ imposé et ancienne partie. Captures t_*.png
import asyncio,sys
from shot import *
ST={'seen':{'av':1},'av':{'name':'Génie','num':10,'hair':2,'hc':0,'skin':3,'nat':'ma'}}
OK="{us:3,them:0,g:2,a:1,style:3,miss:0,pen:0}"
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,w=int(sys.argv[1]) if len(sys.argv)>1 else 360,h=int(sys.argv[2]) if len(sys.argv)>2 else 740,storage=ST)
        async def shot(n,w=350): await pg.wait_for_timeout(w); await pg.evaluate(STEP,2); await pg.screenshot(path=f't_{n}.png')
        ev=pg.evaluate
        await shot('home')
        await ev("()=>TG.UI.career()"); await shot('choix'); await ev("()=>document.querySelector('#chL [data-k=es]').click()"); await shot('choix_es')
        await ev("()=>document.querySelector('#chL [data-k=ma]').click()"); await ev("()=>document.querySelector('.cl button').click()"); await ev("()=>{TG.api.save.car.seed=77;TG.Car.start(TG.api.save.car);TG.UI.hub('Compétitions')}"); await shot('tournois')
        for k in ('L','E1','Nesp','Nwc'):
            await ev("k=>{TG.UI.hub('Compétitions');document.querySelector(`.cp[data-k=${k}]`).click()}",k); await shot('vue_'+k)
        await ev("()=>{const c=TG.api.save.car,K=TG.Car;let m;while((m=K.next(c))&&m.t!=='N')K.played(c,m,%s);c.nt=null;c.rep=40;TG.UI.hub('Match')}"%OK); await shot('hub_esp')
        async def draw(n,ms):
            await ev("()=>document.getElementById('cDr').click()"); await pg.wait_for_timeout(500)
            for i,w in enumerate(ms): await pg.wait_for_timeout(w); await ev(STEP,20); await pg.screenshot(path=f't_{n}_{i}.png')
            await ev("()=>document.getElementById('tS').textContent==='Passer'&&document.getElementById('tS').click()"); await pg.wait_for_timeout(400); await ev(STEP,14); await pg.screenshot(path=f't_{n}_fin.png')
        await draw('esp',[2200])
        # Coupe du monde : saison paire, bonne réputation
        await ev("()=>{const c=TG.api.save.car,K=TG.Car;TG.G.fly=0;c.season=4;c.age=20;c.rep=80;K.start(c);let m;while((m=K.next(c))&&m.t!=='N')K.played(c,m,%s);TG.UI.hub('Match')}"%OK); await shot('hub_wc')
        await draw('wc',[2600,5200])
        await ev("()=>document.getElementById('tS').click()"); await pg.wait_for_timeout(1200); await ev(STEP,10); await shot('wc_match')
        await ev("()=>{const c=TG.api.save.car,K=TG.Car,G=TG.G;G.match=null;G.fly=0;G.flow=0;let m,i=0;while(i++<4&&(m=K.next(c)))K.played(c,m,%s);TG.UI.hub('Compétitions');document.querySelector('.cp[data-k=Nwc]').click()}"%OK); await shot('wc_vue')
        # Europe
        await ev("()=>{const c=TG.api.save.car,K=TG.Car;c.club=30;c.season=5;c.age=21;K.start(c);let m;while((m=K.next(c))&&m.t!=='E')K.played(c,m,%s);TG.UI.hub('Match')}"%OK); await draw('eu',[2200]); await ev("()=>document.getElementById('tS').click()"); await pg.wait_for_timeout(900)
        await ev("()=>{TG.G.match=null;TG.G.fly=0;TG.G.flow=0;TG.UI.hub('Compétitions')}"); await shot('tournois_eu'); await ev("()=>document.querySelector('.cp[data-k=E1]').click()"); await shot('eu_vue')
        # Départs imposés
        for n,cl,age in (('eur',"TG.LG.ma.D[0].ids[2]",20),('ret','30',32),('stop',"TG.LG.sa.D[0].ids[0]",36)):
            await ev("([cl,age])=>{const c=TG.api.save.car,K=TG.Car;delete c.fin;c.club=eval(cl);c.season=age-16;c.age=age;K.start(c);let m;while(m=K.next(c))K.played(c,m,%s);{const f=c.fin=K.finish(c,'Samir');f.vs=1;if(f.to)f.to.vu=1;TG.UI.season()}}"%OK,[cl,age]); await shot('fin_'+n)
        await ev("()=>document.getElementById('cEnd').click()"); await shot('retraite',600)
        print([x[:400] for x in logs if 'GPU' not in x and 'deprec' not in x]); await b.close()
        # ancienne partie v1 chargée depuis le stockage
        dv=[[d*10+i for i in range(10)] for d in range(4)]
        old={'v':1,'club':13,'own':None,'divs':dv,'season':2,'nat':'ma','caps':0,'ng':0,'rep':33,'pts':1,'at':{'tir':3,'eff':2,'vis':2,'vit':2,'enc':2},'tot':{'m':15,'g':9,'a':4},'pal':[{'s':1,'t':'Champion · Division 2','c':13}],'form':{},'seed':5,'day':3,'div':1,'fix':[],'tab':{},'st':{'m':3,'g':1,'a':0,'n':20,'best':7},'res':[],'sc':[],'cup':{'r':0,'out':False,'won':False,'opp':3}}
        b,pg,logs=await boot(p,w=360,h=740,storage=dict(ST,car=old)); await pg.evaluate("()=>TG.UI.career()"); await pg.wait_for_timeout(400); await pg.screenshot(path='t_ancienne.png')
        print('ancienne',await pg.evaluate("()=>[TG.api.save.car.v,TG.api.save.car.rep,!!localStorage.getItem('trait-de-genie-1-v1')]"),[x[:400] for x in logs if 'GPU' not in x and 'deprec' not in x]); await b.close()
asyncio.run(main())
