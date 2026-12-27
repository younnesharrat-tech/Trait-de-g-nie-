# Le vrai chemin d'un titre, comme en jeu : finale gagnée → trophée soulevé → feuille de match ; fin de saison → titre de champion → gala → Trait d'or → bilan. Une seule fois chacun.
# python3 titres.py [coupe|monde|saison|dixieme] (à lancer en parallèle) ; écrit titres_<nom>.png
import sys,io
from PIL import Image
from shot import *
Q=(sys.argv[1:] or ['saison'])[0]
JOUE="(q)=>{const K=TG.Car,V=TG.Vie,c=TG.api.save.car;let m,i=0;while(i++<900){m=K.next(c);if(!m){if(q==='saison')return 'fin de saison';const f=K.finish(c,'Samir');K.sign(c,c.club);continue}if(m.fin&&(q==='coupe'?m.t==='C':m.k==='wc'))return m.label+' · '+m.sub;V.moment(c,m);K.played(c,m,{us:4,them:0,g:3,a:1,style:4,miss:0,pen:0,co:1,ck:'win'})}return 'pas trouvé'}"
FIN="()=>{const G=TG.G,M=G.match;G.paused=false;M.i=M.P.ev.length;M.us=2;M.them=1;M.g=1;M.a=1;M.gl=[{m:12,n:'Samir',h:1,S:{}},{m:70,n:'Petit',S:{}}];M.tb=[{m:33,n:'Vascari'}];}"
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,390,780,1,storage={'seen':{'av':1,'tuto':1},'av':{'name':'Samir','num':10,'hair':4,'hc':0,'skin':3,'beard':0,'nat':'fr','f':0}}); ev=pg.evaluate; I=[]; N=[]
        async def vue(n):
            I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')); N.append(n); print(n,'|',(await ev("()=>{const s=TG.G.scr,e=document.getElementById({club:'cbody',sheet:'card'}[s]||s);return s+' : '+(e?e.innerText.replace(/\\s*\\n+\\s*/g,' / ').slice(0,170):'')}")))
        async def attend(q,n=80):
            for i in range(n):
                if await ev("q=>TG.G.scr===q",q): await pg.wait_for_timeout(500); return True
                await ev("()=>TG.G.skip&&TG.G.skip()"); await pg.wait_for_timeout(200)
            print('JAMAIS VU',q,'— écran',await ev('()=>TG.G.scr')); return False
        async def tour(nom):
            for x,s in ((1.5,'plan large'),(4,'trophée'),(5.5,'levé'),(9,'titre')): await ev("(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/40);TG.api.render()}",round(x*40)); await pg.wait_for_timeout(900 if s=='titre' else 80); await vue(nom+' '+s)
            await ev("()=>document.getElementById('saC').click()")
        await ev("(q)=>{const c=TG.Car.create(30,null,'fr');c.seed=77;c.rep=92;c.season=q==='monde'?8:5;c.age=17+c.season-1;TG.Car.start(c);TG.api.save.car=c}",Q); print('en route :',await ev(JOUE,Q))
        if Q in('coupe','monde'):
            await ev("()=>{TG.UI.hub('Match')}"); await pg.wait_for_timeout(500); await vue('avant'); await ev("()=>TG.UI.kickoff()"); await pg.wait_for_timeout(1500); await ev(FIN); await attend('sac'); await tour(Q); await attend('sheet'); await vue('feuille')
        else:
            await ev("()=>TG.UI.hub('Match')"); ok=await attend('sac'); await tour('champion'); await attend('tir'); await pg.wait_for_timeout(1500); await vue('gala')
            await pg.click('#tS'); await attend('sac',40); await tour('trait d’or'); await attend('club'); await vue('bilan'); await ev("()=>TG.api.home()"); await pg.wait_for_timeout(600); await ev("()=>TG.UI.career()"); await pg.wait_for_timeout(900); await vue('on revient : bilan direct')
        print('erreurs',[l[:300] for l in logs if 'ERR' in l][:4]); await b.close(); n=min(6,len(I)); h=-(-len(I)//n); Z=Image.new('RGB',(n*390,h*780)); [Z.paste(im,(i%n*390,i//n*780)) for i,im in enumerate(I)]; Z.save(f'titres_{Q}.png')
asyncio.run(main())
