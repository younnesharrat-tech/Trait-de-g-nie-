# Vitesse réelle du doigt : le même trait sur un défenseur, lent (ballon levé) puis vif (tendu au sol).
import asyncio
from shot import *
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,storage={'seen':{'av':1}})
        for lv,pts in ((2,[[0,26],[.6,19],[1,11.5]]),(0,[[0,16],[1.5,9],[3.4,.4]])):
            for ms in (900,450,130):
                await pg.evaluate("n=>{TG.G.bg=false;TG.api.startLevel(n)}",lv);await pg.evaluate(STEP,70)
                r=await pg.evaluate("""async([pts,ms])=>{const A=TG.api,s=TG.G.sim,cv=document.getElementById('cv'),q=[[s.b.x,s.b.z],...pts].map(p=>A.toScreen(p[0],p[1]<1?1:.2,Math.max(0,p[1])));const n=12,S=[];for(let i=0;i<=n;i++){const u=i/n*(q.length-1),k=Math.min(q.length-2,u|0),f=u-k;S.push({x:q[k].x+(q[k+1].x-q[k].x)*f,y:q[k].y+(q[k+1].y-q[k].y)*f})}
 const ev=(t,p)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:p.x,clientY:p.y,bubbles:true})),t0=performance.now();ev('pointerdown',S[0]);for(let i=1;i<=n;i++){while(performance.now()-t0<ms*i/n);ev('pointermove',S[i])}const P=TG.G.draw&&TG.G.draw.path;const o=[P&&TG.nomGeste(P),P&&+P.pw.toFixed(2)];ev('pointerup',S[n]);return [...o,s.phase]}""",[pts,ms])
                print('niveau',lv+1,ms,'ms',r)
        print([x[:300] for x in logs if 'GPU' not in x and 'deprec' not in x]);await b.close()
asyncio.run(main())
