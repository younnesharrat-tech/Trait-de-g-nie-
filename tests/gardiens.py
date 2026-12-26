# Les gardiens et le dribble au doigt, filmés : 1 = le nôtre part balle au pied et esquive, 2 = on efface le leur, puis cage vide. python3 gardiens.py [1|2] [graine] -> gardiens_1.png, gardiens_2.png
import asyncio, io, sys
from PIL import Image
from shot import *
from suivi import GO
N=int(sys.argv[1]) if len(sys.argv)>1 else 1; G=int(sys.argv[2]) if len(sys.argv)>2 else (731 if N==1 else 331)
async def main():
    async with async_playwright() as p:
        b,pg,l=await boot(p,390,780); ev=pg.evaluate; await ev(GO); I=[]
        async def ph(): await ev("()=>TG.api.render()"); await pg.wait_for_timeout(40); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((260,520)))
        await ev("([N,g])=>{go(TG.action(.3,g,{v:N===1?3:4,kind:N===1?'relance':'duel',hero:1}));for(let i=0;i<60;i++)TG.api.tick(1/60);const cv=document.getElementById('cv');window.D={x:290,y:700,n:0,c:0,f:0};window.E=t=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:D.x,clientY:D.y,bubbles:true}));E('pointerdown')}",[N,G]); await ph()
        for k in range(13 if N==1 else 27):
            r=await ev("""N=>{const s=TG.G.sim,A=TG.api;for(let i=0;i<9;i++){if(s.phase==='aim'&&!s.prep&&!D.fin){const c=s.P[s.c],q=N===1?s.P[s.press]:s.P[s.k],b=s.b,d=q?Math.hypot(q.x-b.x,q.z-b.z):9;let a=N===1?0:Math.atan2(-b.x,b.z);
              if(D.c>0){D.c--;a=D.a}else if(D.f<2&&d<(N===1?2.6:3)&&(N===2||q.z<b.z)){let g=null,e=9;for(const p of s.P)if(p.team===1&&p.role==='f'){const h=Math.hypot(p.x-b.x,p.z-b.z);if(h<e){e=h;g=p}}const lat=q.vx;D.a=(N===2&&g?(g.x>b.x?-1:1):Math.abs(lat)>.4?(lat>0?-1:1):b.x>0?1:-1)*1.25;D.c=11;D.f++;a=D.a}
              const v=D.c>0?16:5;if(D.y>330||D.c>0){D.x=Math.max(20,Math.min(370,D.x+Math.sin(a)*v));D.y-=Math.cos(a)*v}E('pointermove');
              if(N===2&&D.f&&D.c===0&&s.S.battu){D.fin=1;E('pointerup');const P=TG.geste(s,{pts:[],goal:{x:b.x>0?1.6:-1.6,y:.4},pw:.4});if(P){s.strike(P);TG.G.pend={P}}}}
              A.tick(1/60)}const c=s.P[s.c];return [s.phase,s.why||'',+c.x.toFixed(1),+c.z.toFixed(1),c.g?'gardien':'',s.S.feinte|0,s.S.battu|0]}""",N); print(r); await ph()
            if N==2 and k<13: del I[1:]
        print([x[:200] for x in l if x.startswith('ERR')]); W=Image.new('RGB',(7*264,-(-len(I)//7)*524)); [W.paste(i,(j%7*264,j//7*524)) for j,i in enumerate(I)]; W.save(f'gardiens_{N}.png'); await b.close()
asyncio.run(main())
