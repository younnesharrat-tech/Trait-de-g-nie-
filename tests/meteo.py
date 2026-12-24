"""Pluie et nocturne dans les cinq stades : une occasion en cours, puis la fête d'un but. Vérifie aussi que rien ne reste au retour au menu.
`meteo.py` = portrait ; `meteo.py 800 390` = paysage ; `meteo.py 390 800 0` = qualité « Fluide »."""
import asyncio, io, sys
from PIL import Image
from shot import *
from suivi import GO
W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 800)
Q = int(sys.argv[3]) if len(sys.argv) > 3 else None
CAS = [(0, 1, 'place'), (0, 2, 'cf'), (1, 2, 'duel'), (2, 2, 'place'), (3, 1, 'cf'), (4, 1, 'corner')]  # stade, temps, situation
JEU = """([v,mt,kind,q])=>{const A=TG.api,G=TG.G;if(q!==null)A.quality(q,true);go(TG.action(.4,60,{v,kind,hero:1}));G.match.mt=mt;A.stage(v);
  for(let i=0;i<70;i++)A.tick(1/40);A.render();return {temps:A.world.mt,appels:A.R.info.render.calls,triangles:A.R.info.render.triangles}}"""
BUT = """()=>{const A=TG.api,G=TG.G,s=G.sim;s.last=s.c;s.b.x=1;s.b.y=1;s.b.z=-.5;s.prep=null;G.pend=null;s.score();for(let i=0;i<78;i++)A.tick(1/40);A.render()}"""

async def part(p, L):
    b, pg, logs = await boot(p, W, H, storage={'seen': {'av': 1, 'tuto': 1}}); await pg.evaluate(GO); out = []
    for c in L:
        r = await pg.evaluate(JEU, [*c, Q]); assert r['temps'] == c[1], c; print(c, r)
        x = [Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')]
        await pg.evaluate(BUT); x.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')); out.append(x)
    fin = await pg.evaluate("()=>{const A=TG.api,G=TG.G;G.mode='career';A.stage(0);const w=A.world;return [w.mt,w.wet.value,w.gr.value,!!(w.rain&&w.rain.visible),!!(w.mats&&w.mats.visible)]}")
    assert fin == [0, 0, 0, False, False], fin
    err = [l[:300] for l in logs if l.startswith('ERR')]; assert not err, err
    await b.close(); return out

async def main():
    async with async_playwright() as p:
        R = await asyncio.gather(*[part(p, CAS[i::3]) for i in range(3)])
    L = [R[i % 3][i // 3] for i in range(len(CAS))]; im = Image.new('RGB', (len(L) * (W + 4), 2 * (H + 4))) if H > W else Image.new('RGB', (4 * (W + 4), 3 * (H + 4)))
    for i, x in enumerate(L):
        for j, y in enumerate(x): im.paste(y, (i * (W + 4), j * (H + 4)) if H > W else ((i % 2 * 2 + j) * (W + 4), i // 2 * (H + 4)))
    im.save('meteo.png'); print('meteo.png')
asyncio.run(main())
