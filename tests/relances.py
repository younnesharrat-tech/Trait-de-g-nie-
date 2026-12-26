# Relance (lancer un coéquipier dans la course) en vrai match : doigt posé sur lui, tout de suite ou après un temps, puis trait. Il doit courir, jamais un dribble ; en lancer un autre arrête le premier ; la passe lui arrive. Capture re_*.png
# python3 relances.py [graines=3]
import asyncio
from shot import *
from suivi import GO
JS="""([kind,sd,att])=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv'),e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));go(TG.action(.3,sd,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)}));for(let i=0;i<100;i++)A.tick(1/60);const s=G.sim;if(s.phase!=='aim')return null;A.render();
 /* pas sous une pastille : là, on fait la passe */const libres=()=>s.P.filter(p=>!p.team&&p.i!==s.c&&!p.g).map(p=>({p,q:A.toScreen(p.x,.9,p.z),b:A.toScreen(s.b.x,s.b.y,s.b.z)})).filter(o=>o.q.v&&o.q.x>25&&o.q.x<innerWidth-25&&o.q.y>150&&o.q.y<innerHeight-60&&Math.hypot(o.q.x-o.b.x,o.q.y-o.b.y)>110&&![...document.querySelectorAll('.ep.on,#gb.on')].some(E=>{const r=E.getBoundingClientRect();return o.q.x>r.left-14&&o.q.x<r.right+14&&o.q.y>r.top-14&&o.q.y<r.bottom+44})&&s.P.every(z=>z===o.p||z.team||Math.hypot(z.x-o.p.x,z.z-o.p.z)>4));
 const lance=o=>{const p=o.p,q=A.toScreen(p.x,.9,p.z),x0=p.x,z0=p.z;e('pointerdown',q);const k=G.draw&&G.draw.k;for(let i=0;i<att*60;i++)A.tick(1/60);const r=A.toScreen(p.x*.7,.1,Math.max(3,p.z-7));let mot='';for(let i=1;i<16;i++){e('pointermove',{x:q.x+(r.x-q.x)*i/15,y:q.y+(r.y-q.y)*i/15});A.tick(1/60)}mot=document.getElementById('geste').textContent;A.render();const dri=!!(G.draw&&G.draw.dri);e('pointerup',r);A.tick(1/60);return {k,mot,dri,court:!!p.run,i:p.i,x0,z0}};
 let L=libres();if(!L.length)return null;const a=lance(L[0]);window.__cap=1;for(let i=0;i<20;i++)A.tick(1/60);if(s.phase!=='aim')return [a,s.phase];A.render();let b=null;L=libres().filter(o=>o.p.i!==a.i);if(L.length){b=lance(L[0]);b.premier=!!s.P[a.i].run||!!s.P[a.i].hold}
 const f=b||a,p=s.P[f.i];for(let i=0;i<70&&s.phase==='aim';i++)A.tick(1/60);const d=Math.hypot(p.x-f.x0,p.z-f.z0);A.render();return [a,b,s.phase,+d.toFixed(1),s.why]}"""
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,storage={'seen':{'av':1}}); await pg.evaluate(GO); ko=0; n=0; N=int(([x[8:] for x in sys.argv if x.startswith('graines=')] or [3])[0])
        for kind in ('place','loin','contre','aile'):
            for sd in range(N):
                for att in (0,.7):
                    r=await pg.evaluate(JS,[kind,41+sd*7,att])
                    if not r: print('   ',kind,sd,att,'personne à lancer à l’image'); continue
                    n+=1; T=[x for x in r[:2] if isinstance(x,dict)]; ok=all(x['k']=='run' and x['court'] and not x['dri'] and x['mot']=='Relance' for x in T) and not (len(T)>1 and T[1]['premier']); ko+=not ok; print('ok ' if ok else 'KO ',kind,sd,'attend',att,r,flush=True)
                    if sd==0: await pg.screenshot(path=f're_{kind}.png')
        print('relances',n,'erreurs',ko,[x[:300] for x in logs if x.startswith('ERR')]); await b.close(); sys.exit(1 if ko or not n else 0)
if __name__=="__main__": asyncio.run(main())
