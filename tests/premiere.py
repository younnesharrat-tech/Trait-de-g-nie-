# Première ouverture, dans l'ordre : langue, tutoriel, carrière expliquée, nation, club. Puis le lien #neuf et « Repartir de zéro » : l'ancienne partie doit revenir intacte.
# premiere.png, premiere_neuf.png. python3 premiere.py [largeur hauteur]
import asyncio,io,sys
from shot import *
import shot
from PIL import Image
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740); K='trait-de-genie-1'
def planche(I,f):
    im=Image.new('RGB',(len(I)*(W+8),H))
    for i,q in enumerate(I): im.paste(q.resize((W,H)),(i*(W+8),0))
    im.save(f)
async def ouvre(pg,h=''):
    await pg.goto('about:blank'); await pg.goto(f'http://127.0.0.1:{shot.PORT}/index.html{h}'); await pg.wait_for_function("!!(window.TG&&TG.api&&TG.api.startLevel)",timeout=25000); await pg.wait_for_timeout(500); await pg.evaluate("window.__live=false")
ET="()=>{const s=TG.api.save,h=document.querySelector('#card h2'),v=getComputedStyle(document.getElementById('sheet')).display!=='none';return {carte:v&&h?h.textContent:'',mode:TG.api.G.mode,lv:TG.api.G.lv,scr:TG.api.G.scr,lang:TG.Langue.code,deb:s.deb||0,nat:s.av.nat||'',car:!!s.car}}"
PETIT="()=>[...document.querySelectorAll('#card button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<43).map(b=>b.textContent)"
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,W,H,dpr=1,storage=False); I=[]; ev=pg.evaluate
        async def s(t=400,L=I): await pg.wait_for_timeout(t); await ev(STEP,2); L.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        # 1. la langue, tout de suite, sans pays ni nation
        e=await ev(ET); print('ouverture',e); assert e['carte']=='Choisis ta langue' and not e['nat']; await s(); assert not await ev(PETIT)
        n=await ev("()=>{const L=[...document.querySelectorAll('#ql button')],t=L.map(b=>b.textContent);return [L.length,TG.Langue.LIST.length,t.every((x,i)=>!i||t[i-1].localeCompare(x,'fr')<=0),document.querySelectorAll('#card .ch').length]}"); print('langues, liste alphabétique sans continents',n); assert n[0]==n[1] and n[2] and not n[3]
        for t,l in (('bres','pt'),('japon','ja'),('maroc','ar'),('deut','de'),('wolof','wo'),('suis','de')):
            await pg.fill('#qs',t); r=await ev("()=>[...document.querySelectorAll('#ql button')].map(b=>b.dataset.k)"); print(' recherche',t,r[:6]); assert r and r[0]==l,(t,r)
        await s(); await pg.fill('#qs',''); await pg.click('#qp button')
        # 2. le tutoriel, tout de suite après
        await pg.wait_for_timeout(1500); e=await ev(ET); print('après la langue',e); assert e['mode']=='tuto' and e['lv']==0 and e['deb']==1; await s()
        await ouvre(pg); await pg.wait_for_timeout(1500); e=await ev(ET); print('jeu fermé puis rouvert',e); assert e['mode']=='tuto' and e['deb']==1
        # 3. à la fin (ou si on quitte), la carrière expliquée
        await ev("()=>TG.api.tutoCard()"); await s(); await pg.click('#aO'); await pg.wait_for_timeout(1500); e=await ev(ET); print('après le tutoriel',e); assert e['carte']=='La carrière expliquée'; await s()
        r=await ev("()=>{const c=document.getElementById('card');return [c.scrollHeight-c.clientHeight,[...document.querySelectorAll('#card .reg p')].map(q=>Math.round((q.offsetHeight-q.firstChild.offsetHeight)/parseFloat(getComputedStyle(q).lineHeight)))]}"); print('défilement, lignes',r); assert max(r[1])<=4
        # 4. la nation, à part, jamais devinée ; puis le club, puis le premier match sans reproposer le tutoriel
        await pg.click('#aO'); await pg.wait_for_timeout(700); r=await ev("()=>[edS.disabled,edS.textContent,document.querySelectorAll('.sx [aria-pressed=true]').length]"); print('homme ou femme',r); assert r==[True,'Homme ou femme ?',0]; await s(); await pg.click('.sx button >> nth=0'); r=await ev("()=>[edS.disabled,edS.textContent,document.querySelector('#edn [aria-selected=true]').textContent,document.querySelectorAll('#edo [aria-pressed=true]').length]"); print('premier onglet',r); assert r[:3]==[True,'Écris son nom','Tête']; await s(); await pg.fill('#f_name','Samir'); r=await ev("()=>[edS.disabled,edS.textContent,TG.api.save.av.name]"); assert r==[False,'Continuer','Samir'],r; await s()
        for t in ('Corps','Tenue','Nation'):
            await pg.click('#edS'); await pg.wait_for_timeout(350); r=await ev("()=>[edS.disabled,edS.textContent,document.querySelector('#edn [aria-selected=true]').textContent,edo.scrollTop,document.querySelectorAll('#edo [data-k=nat] [aria-pressed=true]').length]"); print(' onglet',r); assert r==([True,'Choisis ton pays','Nation',0,0] if t=='Nation' else [False,'Continuer',t,0,0])
        await s()
        await ev("()=>document.querySelector('#edo [data-v=\"ma\"]').click()"); r=await ev("()=>[edS.disabled,edS.textContent,TG.api.save.av.nat]"); print('nation choisie',r); assert r==[False,'Choisir mon club','ma']; await s()
        await pg.click('#edS'); await pg.wait_for_timeout(500); await s(); await ev("()=>document.querySelector('#cbody .cl button').click()"); await pg.wait_for_timeout(500); await s()
        await ev("()=>document.getElementById('cPl').click()"); await pg.wait_for_timeout(1300); e=await ev(ET); print('premier match',e); assert e['mode']=='match' and not e['deb']
        await ev("()=>{TG.api.save.car.pts=7;TG.api.keep()}"); av=await ev(f"()=>localStorage.getItem('{K}')"); planche(I,'premiere.png')
        # 5. lien #neuf : comme jamais joué, une seule fois ; l'ancienne partie revient intacte
        J=[]; await ouvre(pg,'#neuf'); e=await ev(ET); print('lien #neuf',e); assert e['carte']=='Choisis ta langue' and not e['car'] and not e['nat']; await s(300,J)
        r=await ev(f"()=>localStorage.getItem('{K}-avant')"); assert r==av,'partie mise de côté différente'
        await pg.click('#qp button'); await pg.wait_for_timeout(1500); await ouvre(pg,'#neuf'); await pg.wait_for_timeout(1300); e=await ev(ET); print('#neuf une deuxième fois',e); assert e['mode']=='tuto' and e['deb']==1
        await ev("()=>{TG.api.G.mode='career';delete TG.api.save.deb;TG.api.keep();TG.api.home();document.getElementById('bSet').click()}"); await s(300,J); assert await ev("()=>aNf.textContent")=='Reprendre mon autre partie'
        await ev("()=>aNf.click()"); await pg.wait_for_timeout(1400); e=await ev(ET); print('partie reprise',e); assert e['car'] and e['nat']=='ma' and e['carte']==''; r=await ev("()=>TG.api.save.car.pts"); assert r==7; await s(300,J)
        # 6. le bouton des réglages, avec sa confirmation
        await ev(f"()=>{{localStorage.removeItem('{K}-avant');bSet.click()}}"); await s(300,J); assert await ev("()=>aNf.textContent")=='Repartir de zéro'; await ev("()=>aNf.click()"); await s(300,J); assert not await ev(PETIT)
        await ev("()=>[...document.querySelectorAll('#card button')].find(b=>b.textContent==='Repartir de zéro').click()"); await pg.wait_for_timeout(1400); e=await ev(ET); print('bouton',e); assert e['carte']=='Choisis ta langue' and not e['car']; await s(300,J)
        # 7. la langue ne change jamais la nation, ni l'inverse
        await ev("()=>{TG.api.save.av.nat='br'}"); await pg.fill('#qs','arab'); await pg.click('#ql button'); await pg.wait_for_timeout(1500); e=await ev(ET); print('arabe, nation Brésil gardée',e); assert e['lang']=='ar' and e['nat']=='br'
        await ev("()=>TG.Langue.mettre('fr')"); planche(J,'premiere_neuf.png'); r=[l[:300] for l in logs if l.startswith('ERR')]; print('erreurs',r); assert not r; await b.close()
asyncio.run(main())
