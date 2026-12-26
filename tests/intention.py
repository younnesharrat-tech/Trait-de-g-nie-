# Un trait qui part du ballon envoie-t-il toujours le ballon ? Doigt imité vers la cage ou un coéquipier, levé avant d'arriver, dans les trois vues.
# python3 intention.py [vue 0|1|2] [graines=3] : vue 1 = auto, 0 = large, 2 = de dos. Le trait doit donner un tir ou une passe à celui qu'on visait, jamais un dribble.
import asyncio
from shot import *
from suivi import GO
from annuler import AIM
JS="""([f,d0])=>{const A=TG.api,G=TG.G,s=G.sim,cv=document.getElementById('cv'),R=[],b=A.toScreen(s.b.x,s.b.y,s.b.z),W=innerWidth,H=innerHeight,cage=s.b.z<25&&Math.atan2(Math.abs(s.b.x),s.b.z)<.95;
const C=[];if(cage)for(const x of [-2.6,2.6])C.push(['cage',A.toScreen(x,.8,0),-1]);for(const p of s.P)if(!p.team&&!p.g&&p.i!==s.c){const q=A.toScreen(p.x,.1,p.z);if(q.v&&q.x>8&&q.x<W-8&&q.y>70&&q.y<H-20&&Math.hypot(q.x-b.x,q.y-b.y)>70)C.push(['coequipier',q,p.i])}
for(const [k,q,i] of C){const e=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true}));let x=b.x+d0,y=b.y+18;const x0=x,y0=y;e('pointerdown',x,y);const g=!!G.gd;for(let j=1;j<=14;j++){const u=j/14*f;e('pointermove',x0+(q.x-x0)*u+Math.sin(j*2.1)*1.5,y0+(q.y-y0)*u)}
 const k0=s.strike;let P=null;s.strike=o=>{P=o};const mot=document.getElementById('geste').textContent;if(g)e('pointercancel',x,y);else e('pointerup',x0+(q.x-x0)*f,y0+(q.y-y0)*f);s.strike=k0;G.pend=null;G.draw=null;G.gd=null;G.acted=false;
 let r='rien';if(g)r='doigt ailleurs';else if(P)r=P.shot?'tir':s.conduit(P)?'DRIBBLE':(()=>{const n=s.findReceiver(P);return n===i?'passe a lui':n>=0&&n!==s.c?'passe a un autre':'passe dans le vide'})();R.push([k,r,mot])}
return R}"""
async def main():
    a=[x for x in sys.argv[1:] if '=' not in x]; o=dict(x.split('=') for x in sys.argv[1:] if '=' in x); ko=0
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,storage={'seen':{'av':1,'tuto':1,'cash':9,'cam':9}}); ev=pg.evaluate; await ev(GO)
        for vt in [int(x) for x in a] or [1,0,2]:
            T={}
            await ev("v=>{TG.api.save.vt=v}",vt)
            for k in ['place','duel','tir','bas','aile','deuxun','dedouble','vol']:
                for sd in range(int(o.get('graines',3))):
                    await ev(AIM,[k,5+sd*13]); await ev("()=>{for(let i=0;i<30;i++)TG.api.tick(1/60)}")
                    for f in (.45,.7,1):
                        for q,r,n in await ev(JS,[f,0]): t=T.setdefault((q,f),{}); t[r]=t.get(r,0)+1
            for (q,f),t in sorted(T.items()):
                n=sum(t.values()); d=100*t.get('DRIBBLE',0)/n; ko+=d>3; print(f"{['large','auto','de dos'][vt]:7s} vers {q:10s} trait à {100*f:3.0f} %  dribble {d:3.0f} %  "+'  '.join(f'{r} {100*v/n:.0f} %' for r,v in sorted(t.items(),key=lambda e:-e[1]) if r!='DRIBBLE')+f'  ({n})')
        print('erreurs',ko,[x[:200] for x in logs if x.startswith('ERR')]); await b.close(); sys.exit(1 if ko else 0)
if __name__=='__main__': asyncio.run(main())
