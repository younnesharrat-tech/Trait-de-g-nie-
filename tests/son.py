"""Sons de la tribune : fabriqués en tâche de fond, sans saturation ni valeur folle, et l'ambiance suit le stade."""
import asyncio
from shot import *

async def main():
    async with async_playwright() as p:
        b, pg, logs = await boot(p, 390, 800, storage={'seen': {'av': 1, 'tuto': 1}})
        await pg.evaluate("()=>{TG.snd.start()}"); n = 0
        for _ in range(60):
            n = await pg.evaluate("()=>Object.keys(TG.snd.tribune).length")
            if n >= 6: break
            await pg.wait_for_timeout(500)
        assert n == 6, n
        for r in await pg.evaluate("""()=>Object.entries(TG.snd.tribune).map(([k,b])=>{const d=b.getChannelData(0);let p=0,s=0,nan=0;for(const v of d){if(v!==v)nan++;p=Math.max(p,Math.abs(v));s+=v*v}
            return {chant:k,duree:+b.duration.toFixed(2),crete:+p.toFixed(2),niveau:+Math.sqrt(s/d.length).toFixed(3),nan}})"""):
            print(r); assert not r['nan'] and .5 < r['crete'] < 1 and .03 < r['niveau'] < .4, r
        for a in [(-1, 0, 0, False), (1, 2, 0, False), (3, 1, .8, True), (4, 0, 0, False)]:
            await pg.evaluate("a=>TG.snd.vie(...a)", a); await pg.wait_for_timeout(150)
        for k in ['goal', 'ooh', 'kick', 'save']: await pg.evaluate("k=>TG.snd.play(k)", k)
        await pg.wait_for_timeout(300); err = [l[:300] for l in logs if l.startswith('ERR')]; assert not err, err; print('OK'); await b.close()
asyncio.run(main())
