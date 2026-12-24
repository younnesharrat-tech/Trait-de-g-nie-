# Contre adverse : une vraie séquence de match. Occasion perdue, contre, plongeon tracé au doigt, relance, contre-attaque. Captures e_*.png (portrait), ep_*.png (paysage : contre.py 780 360)
import asyncio
from shot import *
from gestes import *
PT="([t,x,y])=>document.getElementById('cv').dispatchEvent(new PointerEvent(t,{pointerId:3,clientX:x,clientY:y,bubbles:true}))"
SC="([x,y,z])=>{const q=TG.api.toScreen(x,y,z);return [q.x,q.y]}"
async def main():
    async with async_playwright() as p:
        w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740); K=[int(x) for x in sys.argv[3:]] or [0,1,2] # contre.py 360 740 1 : la 2e occasion seule
        b,pg,logs=await boot(p,w,h,dpr=1,storage={'seen':{'av':1}}); ev=pg.evaluate; N=0
        async def shot(k): await pg.wait_for_timeout(30); await pg.screenshot(path=f"{'ep' if w>h else 'e'}_{k}.png")
        # un match où la première occasion est perdue et donne un contre
        await ev("K=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);TG.api.save.car=c;TG.UI.hub('Match');const o=TG.Car.plan;TG.Car.plan=(a,b)=>{const P=o(a,b);P.ct=P.ct.map(()=>true);P.ev=P.ev.filter(e=>e.k==='act').slice(0,3).filter((e,i)=>K.includes(i));return P};document.getElementById('cPl').click()}",K)
        async def until(f,ms=9000,step=4):
            for _ in range(ms//25):
                if await ev(f): return True
                await ev(STEP,step); await pg.wait_for_timeout(12)
            return False
        for k in K:
            ok=await until("()=>TG.G.scr==='hud'&&TG.G.sim&&TG.G.sim.phase==='aim'&&!TG.G.fly&&TG.G.L.kind!=='def'"); lab=await ev("()=>TG.G.L.label"); print('occasion',k,ok,lab); await ev(STEP,30)
            if lab=='Contre-attaque': await shot(f'bis{k}')
            await ev("()=>{TG.G.sim.fail('interception',TG.G.sim.press>=0?TG.G.sim.press:-1)}"); ok=await until("()=>TG.G.scr==='mt'&&/part en contre/.test(document.getElementById('fd').textContent)"); await shot(f'annonce{k}')
            ok=await until("()=>TG.G.L.kind==='def'&&TG.G.scr==='hud'"); print(' contre lancé',ok,await ev("()=>[TG.G.sim.P[TG.G.sim.k].nm,TG.G.L.ai.to]")); await ev(STEP,34); await shot(f'c{k}_0')
            ok=await until("()=>!TG.G.sim||TG.G.sim.ai.w>0||TG.G.sim.phase==='fail'",step=1); await ev(STEP,8); await shot(f'c{k}_1'); ok=await until("()=>!TG.G.sim||TG.G.sim.phase==='fly'&&TG.G.sim.path.shot||TG.G.sim.phase==='fail'",step=1); await ev(STEP,10); await shot(f'c{k}_2')
            if await ev("()=>!TG.G.sim||TG.G.sim.phase!=='fly'"): print(' pas de tir',await ev("()=>TG.G.sim&&[TG.G.sim.phase,TG.G.sim.why]")); await until("()=>TG.G.scr==='mt'"); continue
            q=await ev("()=>{const s=TG.G.sim,k=s.P[s.k];return [k.x,k.z,s.path.ex,s.path.ey]}"); a=await ev(SC,[q[0],1.05,q[1]]); z=await ev(SC,[q[2],q[3],0] if k<2 else [-q[2],q[3],0])
            if k==1: await ev(PT,['pointerdown',*z]); await ev(PT,['pointerup',*z]) # simple appui dans la cage
            else:
                await ev(PT,['pointerdown',*a])
                for i in range(1,9): await ev(PT,['pointermove',a[0]+(z[0]-a[0])*i/8,a[1]+(z[1]-a[1])*i/8]); await ev(STEP,1)
                await shot(f'c{k}_3'); await ev(PT,['pointerup',*z])
            print(' choix',await ev("()=>[TG.G.sim.dv,TG.G.sim.P[TG.G.sim.k].commit,TG.G.sim.path&&+(TG.G.sim.path.dur-TG.G.sim.ft).toFixed(2)]"))
            for i in range(4,12):
                await ev(STEP,9); await shot(f'c{k}_{i}')
            print(' résultat',await ev("()=>[TG.G.sim&&TG.G.sim.phase,TG.G.sim&&TG.G.sim.why,TG.G.sim&&TG.G.sim.held,TG.G.sim&&TG.G.sim.S.saves,TG.G.match.us,TG.G.match.them]"))
            ok=await until("()=>TG.G.scr==='mt'||TG.G.scr==='sheet'"); await ev(STEP,20); await shot(f'texte{k}'); print(' ',await ev("()=>document.getElementById('fd').textContent.slice(-160)"),await ev("()=>[TG.G.match.us,TG.G.match.them,TG.G.match.sv]"))
        ok=await until("()=>TG.G.scr==='sheet'"); await pg.wait_for_timeout(300); await shot(f'fin{K[-1]}'); print('feuille',ok,await ev("()=>/ton gardien/.test(document.body.innerText)"))
        await b.close(); print('\n'.join(x[:300] for x in logs if 'GPU' not in x and 'deprec' not in x))
asyncio.run(main())
