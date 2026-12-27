# Les sacres filmés : chaque trophée soulevé (championnat, coupes, Europe, sélection, Coupe du monde) et la cérémonie du Trait d'or, plan par plan.
# python3 sacre.py [trophées 0 à 9] ; larg=360 haut=740 ; q=0 : qualité « Fluide »
import asyncio,sys
from PIL import Image
from shot import *
A={k:int(v) for k,v in (a.split('=') for a in sys.argv[1:] if '=' in a)}; KS=[int(a) for a in sys.argv[1:] if '=' not in a] or [2,9]
W,H=A.get('larg',390),A.get('haut',780); NOM=['d3','d2','d1','coupe','europe1','europe2','europe3','continent','monde','traitdor']
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,W,H,1,{'q':str(A['q'])} if 'q' in A else None); ev=pg.evaluate
        await ev("()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);TG.api.save.car=c;TG.api.save.useClub=1}")
        for k in KS:
            await ev("(k)=>{const c=TG.Car.club(TG.api.save.car,5),or=k===9;window.__fini=0;TG.api.sacre({k,or:or?1:0,v:or||k<3?3:4,kit:TG.kitOf(c),team:TG.squadOf(c),c,graine:k,haut:['Champion · Division 3 · France','Champion · Division 2 · France','Champion · Division 1 · France','Coupe nationale · France','Coupe d’Europe 1','Coupe d’Europe 2','Coupe d’Europe 3','Euro','Coupe du monde','Trait d’or'][k],titre:or?'Samir':k===8?'Champions du monde !':'Champions !',sous:or?'Tu es le meilleur joueur du monde':c.n},()=>{window.__fini=1})}",k)
            await pg.wait_for_timeout(700); T=[.4,2.6,4.6,5.4,7.2,8.2,9.3,10.2,10.7,11.4,13.2,17] if k<9 else [.4,2.2,3.9,5.6,7.8,9.2,10.4,11.2,11.8,12.6,14.6,19]; t=0; L=[]
            for i,x in enumerate(T):
                await ev("(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/40);TG.api.render()}",round((x-t)*40)); t=x; await pg.wait_for_timeout(1700 if i==11 else 350 if i==2 else 60); f=f'_s{KS[0]}_{i}.png'; await pg.screenshot(path=f); L.append(Image.open(f).convert('RGB'))
            n=await ev("()=>({plan:TG.Sacre.en&&TG.Sacre.en.pl,lev:TG.Sacre.en&&TG.Sacre.en.lev,appels:TG.api.R.info.render.calls,tri:TG.api.R.info.render.triangles,scr:TG.G.scr,txt:document.getElementById('sac').innerText.replace(/\\n+/g,' | ')})"); print(NOM[k],n)
            Z=Image.new('RGB',(W*6,H*2)); [Z.paste(im,((i%6)*W,(i//6)*H)) for i,im in enumerate(L)]; Z.save(f'sacre_{NOM[k]}.png')
            await ev("()=>document.getElementById('saC').click()"); print('  continuer',await ev('window.__fini'))
        await ev("()=>TG.api.wipe(()=>TG.api.homeScene({v:0}))"); await pg.wait_for_timeout(700); print('rangé',await ev("()=>!TG.Sacre.en&&!TG.G.sac")); print('erreurs',[l for l in logs if 'ERR' in l or 'error' in l][:4]); await b.close()
asyncio.run(main())
for i in range(12):
    try: os.remove(f'_s{KS[0]}_{i}.png')
    except OSError: pass
