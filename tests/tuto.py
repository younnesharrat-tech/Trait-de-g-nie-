# Tutoriel : proposition au premier match, les 20 leçons au doigt (avec un geste raté), carte de fin, liste des leçons, puis pastille des points dans « Mon joueur ». Captures u_*.png
# python3 tuto.py [largeur hauteur] [première dernière] pour ne jouer qu'une partie des leçons
import asyncio
from shot import *
from gestes import *
T_="(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/60);TG.api.render()}"
GLISSE="""()=>{const A=TG.api,cv=document.getElementById('cv'),e=(t,x)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:9,clientX:x,clientY:innerHeight*.7,bubbles:true}));let n=0;while(TG.G.sim.phase!=='fly'&&n++<60)A.tick(1/60);A.tick(1/60);e('pointerdown',innerWidth*.4);for(let i=1;i<14;i++){e('pointermove',innerWidth*(.4+i*.035));A.tick(1/60)}A.render();e('pointerup',innerWidth*.85)}"""
PINCE="""([a,b])=>{const A=TG.api,cv=document.getElementById('cv'),x=innerWidth/2,y=innerHeight*.55,e=(t,i,d)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:x+d,clientY:y,bubbles:true}));e('pointerdown',4,a);e('pointerdown',5,-a);for(let i=1;i<=20;i++){const d=a+(b-a)*i/20;e('pointermove',4,d);e('pointermove',5,-d);A.tick(1/60)}e('pointerup',4,b);e('pointerup',5,-b);for(let i=0;i<30;i++)A.tick(1/60);A.render();return [A.zoom(),TG.G.tz,document.getElementById('tip').textContent]}"""
JOUE="""()=>{const A=TG.api,G=TG.G;for(let t=0;t<4;t++){const s=G.sim;if(s.phase!=='aim')break;let best=null,bv=-1e9;for(const o of TG.options(s)){const c=s.clone();c.kick(o.path);const e=TG.runOut(c),v=e==='goal'?(s.b.z<17||t>1?90:20):e==='aim'?45-c.b.z*.5-t*10:-50;if(v>bv){bv=v;best=o}}s.kick(best.path);G.acted=true;let n=0;while((s.phase==='fly'||s.phase==='loose')&&n++<400)A.tick(1/60);for(let i=0;i<30&&s.phase==='aim';i++)A.tick(1/60)}A.render();return [G.sim.phase,G.sim.why]}"""
MONTRE="()=>{const A=TG.api,G=TG.G;let n=0;while(G.sim.phase!=='aim'&&n++<400)A.tick(1/60);for(n=0;n<45;n++)A.tick(1/60);A.render();const P=G.dem&&G.dem.s===G.sim&&G.dem.P;if(!P)return 'pas de démonstration';G.sim.strike(P);G.pend={P};G.acted=true;return [G.sim.P[G.sim.c].ax,G.L.kind,G.sim.S.dos]}"
# le doigt suit le geste montré, écran contre écran
DOIGT="""()=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv');let n=0;while(G.sim.phase!=='aim'&&n++<400)A.tick(1/60);for(n=0;n<60;n++)A.tick(1/60);const P=G.dem&&G.dem.P;if(!P)return 'pas de démonstration';A.render();const e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true})),b=G.sim.b,p0=A.toScreen(b.x,b.y,b.z),X=[];for(let i=2;i<49;i+=2){const q=A.toScreen(P.X[i],0,P.Z[i]);X.push({x:q.x,y:q.y})}e('pointerdown',{x:p0.x,y:p0.y});for(const q of X){e('pointermove',q);A.tick(1/60);A.tick(1/60)}const g=document.getElementById('geste').textContent;A.render();e('pointerup',X[X.length-1]);return g}"""
GB="()=>{const A=TG.api,cv=document.getElementById('cv');for(let i=0;i<80;i++)A.tick(1/60);A.render();const e=document.getElementById('gb'),r=e.getBoundingClientRect(),h=document.getElementById('hand');if(!e.classList.contains('on'))return 'pas de pastille';const o={pointerId:3,clientX:r.left+r.width/2,clientY:r.top+r.height/2,bubbles:true};cv.dispatchEvent(new PointerEvent('pointerdown',o));cv.dispatchEvent(new PointerEvent('pointerup',o));return [r.height,h.style.display,!!TG.G.sim.prep]}"
# la passe montrée, puis la suite tracée pendant qu'elle roule
CASH="""()=>{const A=TG.api,G=TG.G;let n=0;for(;n<60;n++)A.tick(1/60);const P=G.dem&&G.dem.P;if(!P)return 'pas de démonstration';G.sim.strike(P);G.pend={P};G.acted=true;for(n=0;n<200&&!(G.sim.phase==='fly'&&G.dem&&G.dem.v===G.sim.path);n++)A.tick(1/60);for(n=0;n<14;n++)A.tick(1/60);
 const Q=G.dem&&G.dem.P,F=G.sim.futur();if(!Q||!F)return 'pas de démonstration en vol '+G.sim.phase;A.render();const cv=document.getElementById('cv'),e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));const X=[];for(let i=3;i<Q.X.length;i+=3)X.push(A.toScreen(Q.X[i],Q.Y[i],Q.Z[i]));const h=document.getElementById('hand').style.display;e('pointerdown',A.toScreen(F.b.x,F.b.y,F.b.z));for(const q of X){e('pointermove',q);A.tick(1/60)}window.__fin=X[X.length-1];A.render();return [h,G.sim.phase,document.getElementById('geste').textContent]}"""
# il trace vers un coéquipier, revient sur le ballon et lâche
ANNULE="""()=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv'),P=G.dem&&G.dem.P;if(!P)return 'pas de démonstration';A.render();const e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true})),b=G.sim.b,X=[A.toScreen(b.x,b.y,b.z)];for(let i=4;i<49;i+=4)X.push(A.toScreen(P.X[i],0,P.Z[i]));e('pointerdown',X[0]);for(const q of [...X.slice(1),...X.slice(1,-1).reverse(),{x:X[0].x+25,y:X[0].y+20}]){e('pointermove',q);A.tick(1/60)}const g=document.getElementById('geste').textContent;A.render();e('pointerup',{x:X[0].x+25,y:X[0].y+20});return [g,G.sim.phase,!!G.sim.prep]}"""
LACHE="""()=>document.getElementById('cv').dispatchEvent(new PointerEvent('pointerup',{pointerId:6,clientX:__fin.x,clientY:__fin.y,bubbles:true}))"""
async def main():
    if len(sys.argv)==3 and int(sys.argv[1])<20: sys.argv[1:1]=['360','740'] # « tuto.py 1 5 » : seulement des leçons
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
        L=[('ball',[[0,19],[3.8,14.3]],None,.5),('ball',[[1.5,9]],[3.4,.5],.95),('ball',[[-1,10]],[-3.1,.8],.95),('ball',[[3.4,17],[5.6,12.5],[5,6]],[2.8,.9],.5),('ball',[[.6,19],[1,12]],None,.3),'appel','effet','zoom','vue','montre','montre','montre','cond','cote','cash','gb','montre','montre','annule','action']
        a=[int(x) for x in sys.argv[3:5]] or [1,20]
        if a[0]>1: await ev("i=>TG.api.startTuto(i)",a[0]-1); await pg.wait_for_timeout(300)
        for i in range(a[0]-1,a[1]):
            g=L[i]; await ev(T_,40 if i==10 else 150); await shot(f'lecon{i+1}'); k=0; z0=await ev("()=>[TG.G.z0,TG.api.save.vue|0]")
            while k<5:
                k+=1
                if i==1 and k==1: await geste('ball',[[0,9]],[0,1])
                elif g=='appel': await geste(1,[[-8.5,17],[-7,10.5]]); await ev(T_,40); await geste('ball',[[-3,17],[-7.2,11.5]])
                elif g=='effet':
                    await geste('ball',[[1,12]],[2.2,.9]); await ev(GLISSE)
                elif g=='zoom':
                    print('zoom écarté',await ev(PINCE,[60,110])); await shot('zoom1'); print('zoom resserré',await ev(PINCE,[150,70])); await shot('zoom2')
                elif g=='vue':
                    for _ in range(3): await pg.click('#bCam',force=True); await ev(T_,40); await shot('vue%d'%_)
                elif g=='montre': print('geste montré',await ev(MONTRE)); await shot(f'geste{i+1}')
                elif g in('cond','cote'): print(g,await ev(DOIGT)); await shot(f'geste{i+1}'); await ev(T_,60)
                elif g=='gb': print('pastille',await ev(GB))
                elif g=='cash': print('une touche',await ev(CASH)); await shot('cash1'); await ev(LACHE); await ev(T_,30); await shot('cash2')
                elif g=='annule': print('annulé',await ev(ANNULE)); await shot('annule')
                elif g=='action': print('action',await ev(JOUE))
                else: await geste(*g)
                await fin(14)
                if i==1 and k==1: await shot('rate')
                await pg.wait_for_timeout(2000); await ev(T_,100)
                if await ev("i=>TG.G.scr==='sheet'||TG.G.lv!==i",i): break
            r=await ev("()=>[TG.G.mode,TG.G.lv,TG.G.scr,TG.api.save.seen.tl,TG.api.save.zm,TG.api.save.vue|0]"); print('leçon',i+1,'essais',k,z0,r); assert (r[3] or 0)>>([12,13,14,17,18,20,15,19,16,21,11][i-9] if i>8 else i)&1,'leçon pas validée'
        if a[1]<20: await b.close(); print([x[:300] for x in logs if x.startswith('ERR')]); return
        await shot('fin'); await ev("()=>document.getElementById('aO').click()"); await pg.wait_for_timeout(900); print('après',await ev("()=>[TG.G.scr,TG.G.mode,!!TG.G.match,TG.G.flow]"))
        await ev("()=>{TG.G.match=null;TG.G.flow=0;TG.api.home();document.getElementById('bHelp').click()}"); await shot('liste'); print('liste',await ev("()=>[document.querySelectorAll('.lec button').length,document.querySelectorAll('.lec .ok').length,Math.min(...[...document.querySelectorAll('.lec button')].map(b=>b.offsetHeight)),document.getElementById('card').scrollHeight-document.getElementById('card').clientHeight]"))
        await b.close(); print('\n'.join(x[:500] for x in logs if 'GPU' not in x and 'deprec' not in x))
asyncio.run(main())
