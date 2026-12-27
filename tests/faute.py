# Faute sur nous : l'occasion doit s'enchaîner sur un coup franc, ou un penalty (match à élimination directe, sans fin ; jamais en championnat ni en groupes), au même endroit. Capture fa_N.png
import asyncio
from shot import *
from suivi import GO
JS="""([x,z,t,fin])=>{const A=TG.api,G=TG.G;if(!fin)go(TG.action(.4,77,{v:3,kind:'place',hero:1,pk:TG.perks(A.save.car.at)}));const M=G.match;if(M){M.n=Object.assign({},M.n,{t:t[0],ko:t==='C'?1:0});M.P.seed=5;G.L.faute=1;G.sim.L.faute=TG.Car.peno(M.n)?2:1}
 for(let i=0;i<40;i++)A.tick(1/60);const s=G.sim;s.b.x=x;s.b.z=z;const c=s.P[s.c];c.x=x;c.z=z+.8;s.play(c,'fall');s.ev('faute',{box:z<14.5&&Math.abs(x)<16.5});s.fail('faute',s.k+1);return [s.phase,s.why,s.L.faute]}"""
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,storage={'seen':{'av':1}}); await pg.evaluate(GO); ko=0
        for i,(x,z,t,attendu) in enumerate(((4,22,'L','Coup franc'),(-18,12,'L','Coup franc excentré'),(3,9,'L',None),(3,9,'C','Penalty'),(3,9,'E groupe',None))):
            r=await pg.evaluate(JS,[x,z,t,0]); await pg.evaluate("()=>{for(let i=0;i<150;i++)TG.api.tick(1/60)}"); await pg.wait_for_timeout(900)
            await pg.evaluate("()=>{for(let i=0;i<90;i++)TG.api.tick(1/60);TG.api.render()}"); q=await pg.evaluate("()=>[TG.G.L.label,TG.G.sim.phase,+TG.G.sim.b.x.toFixed(1),+TG.G.sim.b.z.toFixed(1),TG.G.scr,TG.G.match.miss]")
            ok=attendu is None and q[0]!='Penalty' or q[0]==attendu; ko+=not ok; print('ok ' if ok else 'KO ',t,(x,z),r,q); await pg.screenshot(path=f'fa_{i}.png')
        print([x[:400] for x in logs if x.startswith('ERR')],'erreurs' if ko else 'tout est bon'); await b.close()
if __name__=="__main__": asyncio.run(main())
