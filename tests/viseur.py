# Aide à la visée au vrai écran : trait qui finit à côté du poteau, au-dessus de la barre, juste devant la cage, et trait franchement raté
import asyncio
from shot import *
from gestes import *
PT="([t,x,y])=>document.getElementById('cv').dispatchEvent(new PointerEvent(t,{pointerId:3,clientX:x,clientY:y,bubbles:true}))"
SC="([x,y,z])=>{const q=TG.api.toScreen(x,y,z);return [q.x,q.y]}"
async def main():
    async with async_playwright() as p:
        b,pg,logs=await boot(p,360,740,storage={'seen':{'av':1}}); ev=pg.evaluate
        for nom,fin,attendu in (('poteau',(4.6,.8,0),True),('barre',(2.6,3.1,0),True),('court',(2.6,.1,2.5),True),('rate',(6.6,.8,0),False)):
            await ev("()=>{TG.G.bg=false;TG.G.fly=0;TG.api.show('hud');TG.G.mode='career';TG.api.startLevel(0)}"); await ev(STEP,90)
            o=await ev("()=>{const b=TG.G.sim.b;return [b.x,b.y,b.z]}"); a=await ev(SC,o); z=await ev(SC,fin)
            await ev(PT,['pointerdown',*a])
            for i in range(1,13): await ev(PT,['pointermove',a[0]+(z[0]-a[0])*i/12,a[1]+(z[1]-a[1])*i/12])
            P=await ev("()=>{const P=TG.G.draw.path;return [P.shot,+P.ex.toFixed(2),+P.ey.toFixed(2),+P.pw.toFixed(2)]}"); await ev(PT,['pointerup',*z]); await ev(STEP,8); await pg.screenshot(path=f'vi_{nom}.png'); await ev(STEP,60)
            cadre=P[0] and abs(P[1])<3.7 and P[2]<2.4; print(nom,P,'cadré',cadre,await ev("()=>[TG.G.sim.phase,TG.G.sim.why]")); assert cadre==attendu
        await b.close(); print('\n'.join(x[:300] for x in logs if 'GPU' not in x and 'deprec' not in x))
asyncio.run(main())
