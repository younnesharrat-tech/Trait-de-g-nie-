# Les 3 vues et le zoom à deux doigts, en match et en niveau ; un trait en cours n'est pas coupé. Captures v_*.png
import asyncio
from shot import *
from gestes import *
PT="([t,i,x,y])=>document.getElementById('cv').dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:x,clientY:y,bubbles:true}))"
async def main():
    async with async_playwright() as p:
        w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740); tag='v_' if w<h else 'vp_'
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1}}); ev=pg.evaluate
        await ev("""()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);TG.api.save.car=c;const n=TG.Car.next(c),A=TG.api,K=TG.Car,us=K.club(c,c.club),op=K.club(c,n.opp);
          window.go=(lab,h)=>{let L;for(let s=3;s<400;s++){L=TG.action(h,s*31,{v:3,kinds:1,hero:1,pk:TG.perks(c.at)});if(L.label===lab)break}TG.G.bg=false;TG.G.fly=0;TG.G.flow=0;TG.G.mode='match';TG.G.match={n,P:{seed:5,n:1,h:[.4],ev:[{m:12,k:'act',i:0}]},oc:[],i:1,us:0,them:0,g:0,a:0,miss:0,style:0,vars:0,usC:us,oppC:op,v:3,kits:TG.kits(us,op),seed:900,min:12,log:[],pk:TG.perks(c.at)};A.show('hud');A.begin(L)}}""")
        async def shot(n): await pg.wait_for_timeout(60); await pg.screenshot(path=tag+n+'.png')
        BALL="()=>{const s=TG.G.sim,q=TG.api.toScreen(s.b.x,0,s.b.z);return [Math.round(q.x),Math.round(q.y)]}"
        for k,l in (('a','Attaque placée'),('l','Longue action'),('f','Coup franc')):
            await ev("l=>go(l,.4)",l)
            for v in range(3):
                await ev("v=>{TG.api.save.vue=v;TG.api.setZoom(1);TG.G.playT=0}",v); await ev(STEP,75); print(l,v,await ev(BALL),await ev("()=>{const c=TG.api.R.info.render;return [c.calls,c.triangles]}")); await shot(f'{k}{v}')
        await ev("()=>{go('Attaque placée',.4);TG.api.save.vue=0}"); await ev(STEP,60); a=await ev(BALL)
        await ev(PT,['pointerdown',1,w*.45,h*.5]); await ev(PT,['pointerdown',2,w*.55,h*.5]); await ev(PT,['pointermove',2,w*.62,h*.5]); await ev(PT,['pointermove',1,w*.38,h*.5]); await ev(STEP,40)
        z=await ev("()=>TG.api.zoom()"); await ev(PT,['pointerup',1,0,0]); await ev(PT,['pointerup',2,0,0]); await shot('zoom'); print('zoom',z,'ballon',a,await ev(BALL),'trait',await ev("()=>!!TG.G.draw")); assert z>1.5
        await ev(PT,['pointerdown',1,w*.2,h*.5]); await ev(PT,['pointerdown',2,w*.8,h*.5]); await ev(PT,['pointermove',2,w*.4,h*.5]); await ev(STEP,40); await ev(PT,['pointerup',1,0,0]); await ev(PT,['pointerup',2,0,0]); await shot('dezoom'); print('dézoom',await ev("()=>TG.api.zoom()"))
        for v in range(3):
            await ev("v=>{TG.api.save.vue=v;TG.api.setZoom(1);TG.G.mode='career';TG.api.startLevel(0)}",v); await ev(STEP,70)
            r=await ev(DRAG,['ball',[[1.5,9]],[3.2,.8],False,False]); await ev(PT,['pointerdown',9,20,h-30]); k=await ev("()=>!!TG.G.draw&&TG.G.draw.path.shot"); await ev(PT,['pointerup',9,20,h-30]); await ev("()=>window.__rel()"); await ev(STEP,12); await shot(f'tir{v}'); await ev(STEP,30); print('tir vue',v,r,'gardé',k,await ev("()=>[TG.G.sim.phase,TG.G.sim.why]"))
        n=await ev("()=>{const a=TG.api.save.vue;TG.api.startLevel(1);document.getElementById('bCam').click();return [a,TG.api.save.vue]}"); await ev(STEP,50); await shot('bouton'); print('bouton',n)
        await ev("()=>{TG.api.setZoom(1.4);TG.api.home();document.getElementById('bSet').click()}"); await pg.wait_for_timeout(500); await shot('reglages')
        await b.close(); print('\n'.join(x[:500] for x in logs if 'GPU' not in x and 'deprec' not in x))
asyncio.run(main())
