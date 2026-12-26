# Dribble au doigt posé n'importe où : le joueur suit-il le doigt, sans gêner les passes, les tirs, le zoom ? Au doigt imité, avec captures mc_*.png (mcp_ en paysage)
# python3 manche.py [largeur hauteur]
import asyncio
from shot import *
from suivi import GO
from annuler import AIM
# trajet du doigt en pixels depuis l'endroit posé : [dx, dy, durée en s] ; rend l'état du joueur
JS="""([x,y,L,fin,id])=>{const A=TG.api,G=TG.G,s=G.sim,cv=document.getElementById('cv'),e=(t,X,Y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:id||7,clientX:X,clientY:Y,bubbles:true}));let u=x,v=y;const z0=s.b.z,x0=s.b.x,O={};e('pointerdown',u,v);A.tick(1/60);O.pris=G.gd?'manche':G.draw?G.draw.k:'rien';for(const [dx,dy,t] of L){const n=Math.max(1,Math.round(t*60)),a=u,b=v;for(let i=1;i<=n;i++){u=a+dx*i/n;v=b+dy*i/n;if(dx||dy)e('pointermove',u,v);A.tick(1/60)}}A.render();O.trait=!!G.draw;O.dirige=!!(s.porte&&s.porte.lib);O.vit=+s.P[s.c].v.toFixed(1);if(fin)e('pointerup',u,v);O.av=+(z0-s.b.z).toFixed(1);O.cote=+(s.b.x-x0).toFixed(1);O.phase=s.phase;O.tir=!!(G.pend&&G.pend.P.shot);O.joue=!!G.pend;O.f=s.S.feinte|0;return O}"""
ECR="()=>{const A=TG.api,b=TG.G.sim.b,q=A.toScreen(b.x,b.y,b.z),g=A.toScreen(0,1,0),m=TG.G.sim.P.filter(p=>!p.team&&!p.g&&p.i!==TG.G.sim.c).map(p=>{const q=A.toScreen(p.x,1,p.z);return [p.i,q.x,q.y]}).filter(q=>q[1]>30&&q[1]<innerWidth-30&&q[2]>90&&q[2]<innerHeight-60);return {b:[q.x,q.y],g:[g.x,g.y],m}}"
async def main():
    a=[int(x) for x in sys.argv[1:]]; w,h=(a+[390,780])[:2] if len(a)>1 else (390,780); ko=0; t='mc_' if w<h else 'mcp_'
    async with async_playwright() as p:
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1,'cash':9}}); ev=pg.evaluate; await ev(GO)
        async def pret(k='place',sd=5): await ev(AIM,[k,sd]); return await ev(ECR)
        def dit(n,bon,*r):
            nonlocal ko; ko+=not bon; print('ok ' if bon else 'KO ',n,*r)
        async def photo(n): await pg.wait_for_timeout(100); await pg.screenshot(path=t+n+'.png')
        bas=lambda q:(q['b'][0]+(w*.2 if q['b'][0]<w/2 else -w*.2),min(h-40,q['b'][1]+130) if w<h else min(h-30,q['b'][1]+95))
        q=await pret(); x,y=bas(q); r=await ev(JS,[x,y,[[0,-60,.15],[0,0,.5]],0]); await photo('avance'); dit('avancer',r['pris']=='manche' and r['dirige'] and r['av']>1.2,r,'posé à',round(((x-q['b'][0])**2+(y-q['b'][1])**2)**.5),'px du ballon')
        await ev("()=>document.getElementById('cv').dispatchEvent(new PointerEvent('pointerup',{pointerId:7,clientX:9,clientY:9,bubbles:true}))"); r=await ev("()=>{const s=TG.G.sim,A=TG.api;for(let i=0;i<4;i++)A.tick(1/60);return [!!s.porte,s.phase,TG.G.ts]}"); dit('lever le doigt : il garde le ballon',not r[0] and r[1]=='aim',r)
        for sd,n in ((1,'à droite'),(-1,'à gauche')): q=await pret(); x,y=bas(q); r=await ev(JS,[w/2,y,[[sd*60,0,.12],[0,0,.45]],1]); dit('glisser '+n,r['cote']*sd>.8 and not r['joue'],r)
        q=await pret('duel',7); x,y=bas(q); r=await ev(JS,[x,y,[[0,-60,.15],[0,0,.35],[-60,0,.07],[0,0,.3]],1]); dit('coup de doigt de côté : il change de direction',r['cote']<-.6,r)
        q=await pret(); x=q['b'][0]+8; y=min(h-25,q['b'][1]+92); g=q['g']; r=await ev(JS,[x,y,[[g[0]-x+14,g[1]-y,.22]],1]); dit('trait rapide parti sous le ballon, vers la cage : tir',r['tir'],r)
        q=await pret(); m=min(q['m'],key=lambda m:abs(m[1]-q['b'][0])+abs(m[2]-q['b'][1])*.3) if q['m'] else None
        if m and ((m[1]-x)**2+(m[2]-y)**2)**.5>125: r=await ev(JS,[x,y,[[m[1]-x,m[2]-y,.25]],1]); dit('trait rapide vers un coéquipier : passe',r['joue'] and not r['tir'],r)
        q=await pret(); r=await ev(JS,[q['b'][0]+20,q['b'][1]+20,[[0,-150,.3]],0]); dit('posé sur le ballon : un trait, comme avant',r['trait'] and not r['dirige'],r); await ev("()=>TG.api.dropDraw&&TG.api.dropDraw()")
        q=await pret(); x,y=bas(q); r=await ev(JS,[x,y,[[0,-60,.15],[0,0,.3]],0]); q=await ev(ECR); r=await ev(JS,[q['b'][0],q['b'][1],[[g[0]-q['b'][0],g[1]-q['b'][1],.3]],1,8]); dit('un deuxième doigt trace depuis le ballon',r['tir'],r)
        q=await pret(); r=await ev("""([w,h])=>{const A=TG.api,cv=document.getElementById('cv'),e=(t,i,d)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:w/2+d,clientY:h*.8,bubbles:true}));const z=A.zoom();e('pointerdown',4,40);A.tick(1/60);e('pointerdown',5,-40);for(let i=1;i<=20;i++){e('pointermove',4,40+i*3);e('pointermove',5,-40-i*3);A.tick(1/60)}e('pointerup',4,100);e('pointerup',5,-100);const r=[z,A.zoom(),!!TG.G.gd];TG.api.save.zm=1;return r}""",[w,h]); dit('deux doigts : le zoom marche encore',r[1]>r[0]+.2 and not r[2],r)
        q=await pret('place',9); r=await ev("""([w,h])=>{const A=TG.api,G=TG.G,s=G.sim,cv=document.getElementById('cv'),e=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:3,clientX:x,clientY:y,bubbles:true}));let P=null;for(const o of TG.options(s))if(!o.path.shot){const c=s.clone();c.strike(o.path);if(TG.runOut(c)==='aim'&&c.c!==s.c&&!c.P[c.c].g){P=o.path;break}}if(!P)return 'pas de passe';s.strike(P);G.pend={P};G.acted=true;for(let i=0;i<22;i++)A.tick(1/60);const p0=s.phase;e('pointerdown',w*.7,h*.88);e('pointermove',w*.7,h*.88-30);e('pointermove',w*.7,h*.88-60);let n=0,k=0;while(n++<260&&s.phase!=='fail'&&!(k=s.porte&&s.porte.lib&&s.porte.t>.3))A.tick(1/60);A.render();return [p0,s.phase,!!k,n]}""",[w,h]); await photo('receveur'); dit('doigt posé pendant une passe : il prend le receveur',r[2],r)
        print('erreurs',ko,[x[:300] for x in logs if x.startswith('ERR')]); await b.close(); sys.exit(1 if ko else 0)
if __name__=='__main__': asyncio.run(main())
