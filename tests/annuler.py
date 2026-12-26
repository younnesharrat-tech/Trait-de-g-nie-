# Ramener le doigt sur le ballon annule le trait (vu sur la vidéo d'un joueur : sur un corner, le jeu tirait quand même). Au doigt, sur ballon arrêté, en jeu et pendant une passe.
# Vérifie aussi que le centre d'un corner part en l'air et que rien n'est écrit sur la cage. Captures an_*.png
# python3 annuler.py [largeur hauteur]
import asyncio
from shot import *
from suivi import GO
from une_touche import PASSER
AIM="""([k,sd])=>{const A=TG.api,G=TG.G;go(TG.action(.3,sd*31,{v:3,kind:k,hero:1,pk:{tir:1,eff:1,effv:3,vis:1.1,vit:1,enc:1}}));let n=0;while(G.sim.phase!=='aim'&&n++<200)A.tick(1/60);for(n=0;n<110;n++)A.tick(1/60);A.render();return G.sim.phase}"""
# trace vers un point du terrain, puis revient près du ballon (à r px de lui) ; lâche ou repart
JS="""([x,z,r,fin])=>{const A=TG.api,G=TG.G,s=G.sim,cv=document.getElementById('cv'),B=()=>{const q=s.phase==='fly'?s.futur().b:s.b;return A.toScreen(q.x,q.y,q.z)},e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:q.x,clientY:q.y,bubbles:true})),b=B(),c=A.toScreen(x,.1,z),mot=()=>{const e=document.getElementById('geste');return e.classList.contains('on')?e.textContent:''},O={};
 e('pointerdown',b);for(let i=1;i<=14;i++){e('pointermove',{x:b.x+(c.x-b.x)*i/14,y:b.y+(c.y-b.y)*i/14});A.tick(1/240)}O.aller=mot();O.haut=!!(G.draw&&G.draw.path&&G.draw.path.high);if(fin==='tire'){A.render();e('pointerup',c);return O}
 const d={x:b.x+r*.7,y:b.y+r*.7};for(let i=1;i<=14;i++){e('pointermove',{x:c.x+(d.x-c.x)*i/14,y:c.y+(d.y-c.y)*i/14});A.tick(1/240)}O.retour=mot();A.render();O.phase0=s.phase;
 if(fin==='repart'){for(let i=1;i<=14;i++){e('pointermove',{x:d.x+(c.x-d.x)*i/14,y:d.y+(c.y-d.y)*i/14});A.tick(1/240)}O.repart=mot();A.render();e('pointerup',c)}else e('pointerup',d);O.parti=!!(G.pend||s.prep||s.cash||s.suite);O.mot=mot();return O}"""
async def main():
    a=[int(x) for x in sys.argv[1:]]; w,h=(a+[390,780])[:2] if len(a)>1 else (390,780); ko=0
    async with async_playwright() as p:
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1,'cash':9}}); ev=pg.evaluate; await ev(GO); t='an_' if w<h else 'anp_'
        for n,k,sd,q,parti in (('corner','corner',5,[-1,6,42,'lache'],0),('corner_repart','corner',5,[-1,6,30,'repart'],1),('corner_tire','corner',5,[-1,6,0,'tire'],1),('vers la cage : feinte','place',5,[0,3,44,'lache'],0),('cfx','cfx',5,[0,7,40,'lache'],0)):
            f=await ev(AIM,[k,sd]); r=await ev(JS,q); await pg.wait_for_timeout(120); await pg.screenshot(path=f'{t}{n[:13].strip()}.png')
            if q[3]=='tire': r['parti']=await ev("()=>!!TG.G.pend")
            bon=r['parti']==bool(parti) and (q[3]!='lache' or ('feinte' if k=='place' else 'annuler') in r['retour']) and (k!='corner' or r['haut']); ko+=not bon; print('ok ' if bon else 'KO ',n,f,r)
        r=await ev(PASSER,['tir',5,.3]); await ev("()=>{const A=TG.api,s=TG.G.sim;let n=0;while(s.phase==='fly'&&s.ft<.15&&n++<60)A.tick(1/60);A.render()}"); r=await ev(JS,[13,14,40,'lache']); bon=not r['parti']; ko+=not bon; print('ok ' if bon else 'KO ','pendant la passe',r)
        c=await ev("()=>{const A=TG.api;A.call('Dans le vent !');A.call('Intercepté');const q=[...document.querySelectorAll('.call')],r=q[q.length-1].getBoundingClientRect(),u=A.toScreen(0,2.6,0);return [q.length,Math.round(r.top),Math.round(r.bottom),Math.round(u.y)]}"); print('mots affichés',c[0],'de',c[1],'à',c[2],'px, barre de la cage à',c[3]); await pg.wait_for_timeout(200); await pg.screenshot(path=t+'mot.png')
        print('erreurs',ko,[x[:300] for x in logs if x.startswith('ERR')]); await b.close()
if __name__=='__main__': asyncio.run(main())
