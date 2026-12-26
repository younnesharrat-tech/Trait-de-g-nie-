# Toutes les explications à l'écran, 360 px de large : consignes du tutoriel, « Comment jouer », fin du tutoriel, pause, leçon ratée, doigt parti d'ailleurs que du ballon, raison d'une occasion perdue.
# python3 explications.py  ->  explications.png (cartes) et explications_lecons.png (consignes)
import asyncio, io, sys
from PIL import Image
from shot import *
JS="(q)=>{const R=document.getElementById(q).getBoundingClientRect();return [Math.round(R.top),Math.round(R.bottom),Math.round(R.height),document.getElementById(q).innerText.replace(/\\n/g,' | ')]}"
async def main():
    async with async_playwright() as p:
        W,H=360,640; b,pg,l=await boot(p,W,H); ev=pg.evaluate; C,K,long=[],[],[]
        async def ph(L): await ev("()=>TG.api.render&&TG.G.sim&&TG.api.render()"); await pg.wait_for_timeout(60); L.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        await ev("()=>{TG.api.save.seen.tuto=1;TG.api.save.seen.gui=9}")
        # les consignes
        n=await ev("()=>TG.TUTO.map(l=>[l.reps?l.reps.length:1,l.reps?0:1])")
        for i,k in ((i,k) for i,(m,_) in enumerate(n) for k in range(m)):
            await ev("([i,k])=>{TG.G.over=false;TG.api.startTuto(i,null,2,k);TG.G.paused=true}",[i,k]); await pg.wait_for_timeout(30)
            r=await ev(JS,'tip'); print(str(i+1).rjust(2),k+1,r[2],'px',r[3]); r[2]<100 or long.append((i+1,r[2],r[3]))
            # la même consigne quand on a raté, et les phrases de l'exemple : quatre lignes au plus
            for x in await ev("([i,k])=>{const Q=TG.TUTO[i],C=Q.reps?Q.reps[k]:Q,X=TG.G.L;return [C.no||'',...(C.et||[]),...(X.ex||C.ex||[]).flatMap(e=>e.t||[])].filter(x=>x)}",[i,k]):
                h=await ev("([a,x])=>{const e=document.getElementById('tip'),s=e.innerHTML;e.innerHTML='<b>'+(a||x)+'</b>'+(a?'<small>'+x+'</small>':'');const h=e.getBoundingClientRect().height;e.innerHTML=s;return h}",[r[3].split(' | ')[0] if x==await ev("([i,k])=>{const Q=TG.TUTO[i];return (Q.reps?Q.reps[k]:Q).no||''}",[i,k]) else '',x]); h<100 or long.append((i+1,h,x))
            await ev("()=>{TG.G.paused=false;for(let i=0;i<40;i++)TG.api.tick(1/60);TG.G.paused=true}"); await ph(K)
        assert not long,('consignes de plus de quatre lignes',long)
        # le doigt part d'ailleurs que du ballon
        await ev("()=>{TG.api.startTuto(3,null,2);TG.G.paused=false;for(let i=0;i<60;i++)TG.api.tick(1/60);const s=TG.G.sim,b=TG.api.toScreen(s.b.x,s.b.y,s.b.z);document.getElementById('cv').dispatchEvent(new PointerEvent('pointerdown',{pointerId:5,clientX:b.x-120,clientY:b.y-110,bubbles:true}))}"); await pg.wait_for_timeout(250); print('ailleurs :',(await ev(JS,'tip'))[3]); assert 'sur le ballon' in (await ev(JS,'tip'))[3]; await ph(C)
        # l'inverse, étape Déplacement : le doigt est trop près du ballon
        await ev("()=>{TG.api.startTuto(0,null,2);TG.G.paused=false;for(let i=0;i<60;i++)TG.api.tick(1/60);const s=TG.G.sim,b=TG.api.toScreen(s.b.x,s.b.y,s.b.z);document.getElementById('cv').dispatchEvent(new PointerEvent('pointerdown',{pointerId:5,clientX:b.x+40,clientY:b.y+20,bubbles:true}))}"); await pg.wait_for_timeout(250); print('trop près :',(await ev(JS,'tip'))[3]); assert 'plus loin' in (await ev(JS,'tip'))[3]; await ph(C)
        # leçon ratée : la raison, puis quoi faire
        await ev("()=>{TG.api.startTuto(3,null,2);const G=TG.G;for(let i=0;i<30;i++)TG.api.tick(1/60);G.acted=true;G.sim.fail('interception',5);for(let i=0;i<200&&!G.tw;i++)TG.api.tick(1/60)}"); await pg.wait_for_timeout(60); assert 'trait' in (await ev(JS,'tip'))[3]; print('ratée :',(await ev(JS,'tip'))[3]); await ph(C)
        for nom,js in (('fin du tutoriel','()=>TG.api.tutoCard()'),('comment jouer','()=>TG.api.aide(()=>0)'),('liste','()=>TG.api.tutoList()')):
            await ev(js); await pg.wait_for_timeout(450); r=await ev("()=>{const c=document.getElementById('card');return [c.clientHeight,c.scrollHeight]}"); print(nom,r,'hauteur visible, hauteur totale'); await ph(C)
        # match : raison d'une occasion perdue
        await ev("()=>{const G=TG.G;G.tw=0;G.mode='end';G.n=3;G.score=0;G.seed=5;TG.api.show('hud');TG.api.begin(TG.action(.3,331,{v:3,kind:'place',hero:1}));for(let i=0;i<60;i++)TG.api.tick(1/60)}"); await ph(C); print('consigne :',(await ev(JS,'cons'))[3])
        await ev("()=>{const G=TG.G;G.acted=true;const d=G.sim.P.find(p=>p.team===1&&p.role==='f');G.sim.fail('interception',d.i);for(let i=0;i<14;i++)TG.api.tick(1/60)}"); await pg.wait_for_timeout(250); r=await ev(JS,'cons'); print('perdue :',r[3]); assert 'trait' in r[3]; await ph(C)
        await ev("()=>{TG.api.begin(TG.action(.3,362,{v:1,kind:'relance',hero:1}));for(let i=0;i<60;i++)TG.api.tick(1/60);document.getElementById('bPause').click()}"); await pg.wait_for_timeout(450); await ph(C)
        await ev("()=>document.getElementById('aR').click()"); await pg.wait_for_timeout(450); assert 'Comment jouer' in await ev("()=>document.getElementById('card').innerText"); await ev("()=>document.getElementById('aO').click()"); await pg.wait_for_timeout(200); assert await ev("()=>!!document.getElementById('aP')"),'retour à la pause'
        E=[x[:200] for x in l if x.startswith('ERR')]; print(E); assert not E
        for L,f,c in ((C,'explications.png',4),(K,'explications_lecons.png',7)):
            r=-(-len(L)//c); I=Image.new('RGB',(c*(W+6),r*(H+6))); [I.paste(x,(j%c*(W+6),j//c*(H+6))) for j,x in enumerate(L)]; I.save(f)
        await b.close()
asyncio.run(main())
