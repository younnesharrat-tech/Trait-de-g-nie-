# Actions à onze contre onze : longue action, attaque, contre, coup franc, penalty (4 placements du gardien), hors-jeu et penalty adverse défendu au doigt. Captures o_*.png
import asyncio
from shot import *
from gestes import *
async def main():
    async with async_playwright() as p:
        w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (360,740); tag='o_' if w<h else 'op_'
        b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1}}); ev=pg.evaluate
        async def shot(n): await pg.wait_for_timeout(60); await pg.screenshot(path=tag+n+'.png')
        await ev("""()=>{const c=TG.Car.create(5);c.seed=31;TG.Car.start(c);TG.api.save.car=c;const n=TG.Car.next(c),A=TG.api,K=TG.Car,us=K.club(c,c.club),op=K.club(c,n.opp);
          window.go=L=>{TG.G.bg=false;TG.G.fly=0;TG.G.flow=0;TG.G.mode='match';const k=TG.kits(us,op);TG.G.match={n,P:{seed:5,n:1,h:[.4],ev:[{m:12,k:'act',i:0}]},oc:[],i:1,us:0,them:0,g:0,a:0,miss:0,style:0,vars:0,usC:us,oppC:op,v:3,kits:k,seed:900,min:12,log:[],pk:TG.perks(c.at)};A.show('hud');const t=performance.now();A.begin(L);return performance.now()-t}
          window.act=(lab,h,s0)=>{for(let s=s0;s<s0+400;s++){const L=TG.action(h,s*31,{v:3,kinds:1,pen:1,hero:1,pk:TG.perks(c.at)});if(L.label===lab)return L}}}""")
        for n,l,hh in (('longue','Longue action',.4),('attaque','Attaque placée',.5),('contre','Contre-attaque',.4),('cf','Coup franc',.4)):
            t=await ev("([l,h])=>go(act(l,h,3))",[l,hh]); await ev(STEP,60); await shot(n)
            print(n,'ms',round(t),await ev("()=>{const s=TG.G.sim,i=TG.api.R.info.render;return [s.P.length,s.b.z.toFixed(1),s.P.filter(p=>p.team===0&&p.z<s.offLine()&&p.i!==s.c).length,i&&[i.calls,i.triangles]]}"))
            await ev(STEP,60); await ev("()=>{const s=TG.G.sim;if(s.phase!=='aim')return;const os=TG.options(s).filter(o=>o.k==='passe');for(const o of os){const c=s.clone();c.kick(o.path);if(TG.runOut(c)==='aim'){s.kick(o.path);TG.G.acted=true;TG.G.cam=TG.G.cam;return}}}"); await ev(STEP,16); await shot(n+'_2'); await ev(STEP,70); await shot(n+'_3')
        for i,s in enumerate((1,40,80,120)):
            await ev("s=>{let L,k=s;do L=TG.action(.4,k++*17,{v:3,kind:'pen',hero:1});while(TG.__kp&&TG.__kp.includes(Math.round(L.kp[1]*3)+'/'+Math.round(L.kp[0]*2)));(TG.__kp=TG.__kp||[]).push(Math.round(L.kp[1]*3)+'/'+Math.round(L.kp[0]*2));go(L)}",s); await ev(STEP,70); await shot(f'pen{i}')
        # hors-jeu : un coéquipier placé derrière la ligne
        await ev("()=>{const L=act('Attaque placée',.3,9);go(L)}"); await ev(STEP,50)
        print('hors-jeu',await ev("()=>{const s=TG.G.sim,p=s.P[1];p.x=5;p.z=Math.max(2.5,s.offLine()-2);for(const q of s.P)if(q.team===1&&q.role!=='k'&&q.x>1)q.x-=9;TG.api.render();s.kick(TG.geste(s,{pts:[{x:p.x*.5+s.b.x*.5,z:(p.z+s.b.z)/2},{x:p.x,z:p.z}],pw:.8}));for(let i=0;i<90;i++)TG.api.tick(1/60);TG.api.render();return [s.phase,s.why]}")); await shot('horsjeu')
        await b.close(); print('\n'.join(x[:500] for x in logs if 'GPU' not in x and 'deprec' not in x))
asyncio.run(main())
