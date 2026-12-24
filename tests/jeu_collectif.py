# Filme des actions de match (attaque, débordement, contre) : construction, zoom près du but, tracé, frappe, ballon perdu. Captures j_*.png
import asyncio
from shot import *
from gestes import *
PT="([t,x,y])=>document.getElementById('cv').dispatchEvent(new PointerEvent(t,{pointerId:3,clientX:x,clientY:y,bubbles:true}))"
SC="([x,y,z])=>{const q=TG.api.toScreen(x,y,z);return [q.x,q.y]}"
async def main():
    async with async_playwright() as p:
        w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740)
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1}}); ev=pg.evaluate
        await ev("""()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);TG.api.save.car=c;const n=TG.Car.next(c),A=TG.api,K=TG.Car,us=K.club(c,c.club),op=K.club(c,n.opp);
          window.go=(lab,h,sd)=>{let L;for(let s=sd;s<500;s++){L=TG.action(h,s*31,{v:3,kinds:1,hero:1,pk:TG.perks(c.at)});if(L.label===lab&&L.hero===0)break}TG.G.bg=false;TG.G.fly=0;TG.G.flow=0;TG.G.mode='match';TG.G.match={n,P:{seed:5,n:1,h:[.4],ev:[{m:12,k:'act',i:0}]},oc:[],i:1,us:0,them:0,g:0,a:0,miss:0,style:0,vars:0,usC:us,oppC:op,v:3,kits:TG.kits(us,op),seed:900,min:12,log:[],pk:TG.perks(c.at)};A.show('hud');A.begin(L)}}""")
        for k,l,sd in (('p','Attaque placée',3),('d','Débordement',9),('c','Contre-attaque',20)):
            await ev("([l,h,s])=>go(l,h,s)",[l,.3,sd]); await ev(STEP,20); n=0
            async def shot():
                nonlocal n
                await pg.wait_for_timeout(40); await pg.screenshot(path=f'j_{k}{n}.png'); n+=1
            await ev(STEP,60); await shot()
            for tour in range(3):
                if await ev("()=>TG.G.sim.phase")!='aim': break
                # passe vers l'avant si on est loin, sinon frappe dans le coin le plus ouvert, tracée au doigt
                q=await ev("""()=>{const s=TG.G.sim,os=TG.options(s);let best=null,bv=-1e9;for(const o of os){const c=s.clone();c.kick(o.path);const f=TG.runOut(c),v=f==='goal'?(s.b.z<17?90:20):f==='aim'?40-c.b.z:-50;if(v>bv){bv=v;best=o}}const P=best.path;return {shot:P.shot,o:[s.b.x,s.b.y,s.b.z],e:[P.ex,P.ey,P.ez],m:[1,2,3,4,5].map(i=>[P.X[i*8],.15,P.Z[i*8]]),bv,z:s.b.z}}""")
                a=await ev(SC,q['o']); await ev(PT,['pointerdown',*a]); await ev("()=>{if(TG.G.draw)TG.G.draw.fs=.55}")
                for m in q['m']+([[q['e'][0],q['e'][1],0]] if q['shot'] else [q['e']]):
                    z=await ev(SC,m); await ev(PT,['pointermove',*z]); await ev(STEP,3)
                await shot(); g=await ev("()=>{const P=TG.G.draw&&TG.G.draw.path;return P&&[P.shot,+P.pw.toFixed(2),+P.len.toFixed(1)]}"); await ev(PT,['pointerup',*z]); await ev(STEP,12); await shot()
                await ev("()=>{const s=TG.G.sim;for(let i=0;i<150&&['fly','loose'].includes(s.phase);i++)TG.api.tick(1/60);TG.G.over=false}"); await ev(STEP,30); await shot()
                print(l,'ballon à',round(q['z'],1),'tir' if q['shot'] else 'passe',g,'->',await ev("()=>[TG.G.sim.phase,TG.G.sim.why]"))
                await ev(STEP,40)
            # ballon perdu volontairement : la suite doit rester cohérente
            await ev("([l,h,s])=>go(l,h,s)",[l,.6,sd+3]); await ev(STEP,70); await ev("()=>{const s=TG.G.sim;for(const o of TG.options(s,true)){const c=s.clone();c.kick(o.path);TG.runOut(c);if(c.why==='interception'){s.kick(o.path);TG.G.acted=true;return}}}"); await ev("()=>{const s=TG.G.sim;for(let i=0;i<150&&s.phase!=='fail';i++)TG.api.tick(1/60);TG.G.over=false}"); await ev(STEP,24); n=9; await shot(); print(l,'perdu :',await ev("()=>{const s=TG.G.sim,w=s.P[s.win];return [s.phase,s.why,w&&+Math.hypot(w.x-s.b.x,w.z-s.b.z).toFixed(2)]}"))
        await b.close(); print('\n'.join(x[:300] for x in logs if 'GPU' not in x and 'deprec' not in x))
asyncio.run(main())
