"""Vignettes de coiffures (jeu/img/tetes.webp) photographiées dans le jeu : ce qu'on choisit est ce qu'on obtient. À relancer après cheveux.py."""
import asyncio, io, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(ICI)); sys.path.insert(0, R + '/tests')
from shot import *
from PIL import Image
N = 220
async def main():
    async with async_playwright() as p:
        b, pg, logs = await boot(p, dpr=3, storage={'seen': {'av': 1}}); await pg.evaluate("()=>document.getElementById('bAv').click()"); await pg.evaluate(STEP, 60)
        await pg.evaluate("""()=>{const A=TG.api,w=A.world,s=w.sky.parent;s.children.forEach(o=>{if(o.isLight||o===A.squad.group||o.isBone||o.type==='Object3D')return;o.userData.v=o.visible;o.visible=false});A.squad.group.visible=true;s.background=new THREE.Color('#f0dfb8');s.fog=null;A.world.hemi.color.set('#fff6ea');A.world.hemi.intensity=2;A.world.sun.color.set('#fff3e2')}""")
        im = Image.new('RGB', (4 * N, 4 * N), '#f0dfb8')
        for i in range(13):
            await pg.evaluate("h=>{const a=TG.api.save.av;Object.assign(a,{skin:3,hair:h,hc:0,brow:1,beard:0,eye:0,jaw:.5,nose:.5,hb:0,f:0});TG.api.dressHome();TG.G.pv.yaw=h===12?.7:.45}", i); await pg.evaluate(STEP, 6)
            q = Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=82 if i == 12 else 93, y=128, width=192, height=192)))).convert('RGB').resize((N, N), Image.LANCZOS); im.paste(q, (i % 4 * N, i // 4 * N))
        im.save(R + '/jeu/img/tetes.webp', quality=88, method=6)
        print([l[:300] for l in logs if l.startswith('ERR')]); await b.close()
asyncio.run(main())
