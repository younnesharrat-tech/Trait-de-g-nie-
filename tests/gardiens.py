# Les gardiens et le dribble, filmés, au doigt imité (appui long, puis trait) : 1 = le nôtre part balle au pied, 2 = on efface le leur, puis cage vide. python3 gardiens.py [1|2] [graine] -> gardiens_1.png, gardiens_2.png
import asyncio, io, sys
from PIL import Image
from shot import *
from suivi import GO
N=int(sys.argv[1]) if len(sys.argv)>1 else 1; G=int(sys.argv[2]) if len(sys.argv)>2 else (731 if N==1 else 331)
# cherche un trait que l'écran annonce bon (pas de croix, et pour le gardien : « ça passe ! »), puis le trace au doigt
TRACE="""N=>{const A=TG.api,s=TG.G.sim,b=s.b,k=s.P[s.k],cv=document.getElementById('cv'),voie=L=>{const o=[];let x=b.x,z=b.z;for(const [a,l] of L){const m=Math.ceil(l/.3);for(let j=0;j<m;j++){x+=Math.sin(a)*l/m;z+=Math.cos(a)*l/m;o.push({x,z})}}return o};if(s.phase!=='aim'||s.porte)return 0;const C=[],a=Math.atan2(k.x-b.x,k.z-b.z);
 if(N===1)for(const e of [0,.5,-.5,1,-1,1.4,-1.4])C.push(voie([[Math.PI+e,6.5]]));else for(const l of [7.8,7,8.6,6.2,5.4,9.4])for(const w of [1,-1])C.push(voie([[a,l],[a+w*1.25,2.4],[a-w*.1,1.6]]));
 for(const pts of C){const P=TG.geste(s,{pts,pw:.4,dri:1});if(!P)continue;const V=new TG.Prevu(s,P);let n=0;while(!V.pas(80)&&n++<9);if(V.r!=='ok'||N===2&&!V.k.S.battu)continue;const e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true})),X=[b].concat(pts).map(p=>A.toScreen(p.x,.1,p.z));e('pointerdown',X[0]);for(let i=0;i<24;i++)A.tick(1/60);for(const q of X.slice(1)){e('pointermove',q);A.tick(1/60)}window.UP=()=>e('pointerup',X[X.length-1]);return document.getElementById('geste').textContent}return 0}"""
async def main():
    async with async_playwright() as p:
        b,pg,l=await boot(p,390,780); ev=pg.evaluate; await ev(GO); I=[]
        async def ph(): await ev("()=>TG.api.render()"); await pg.wait_for_timeout(40); I.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((260,520)))
        m=0
        for g in range(G,G+400,31): # une situation où un tel trait existe
            await ev("([N,g])=>{go(TG.action(.3,g,{v:N===1?3:4,kind:N===1?'relance':'duel',hero:1}));for(let i=0;i<60;i++)TG.api.tick(1/60);const s=TG.G.sim;if(N===2&&s.phase==='aim'&&s.b.z>16.5){const b=s.b,P=TG.geste(s,{pts:[1,2,3,4].map(i=>({x:b.x*(1-i*.08),z:b.z+(15-b.z)*i/4})),pw:.4,dri:1});if(P)s.strike(P);for(let i=0;i<200&&s.porte;i++)TG.api.tick(1/60)}}",[N,g]); m=await ev(TRACE,N)
            if m: print('graine',g); break
        for t in range(3 if N==1 else 1):
            if t: m=await ev(TRACE,N)
            print('trait',m); await ph()
            if not m: break
            await ev("()=>UP()")
            for k in range(9 if N==1 else 13):
                r=await ev("""()=>{const s=TG.G.sim,A=TG.api;for(let i=0;i<10;i++)A.tick(1/60);const c=s.P[s.c];return [s.phase,s.why||'',+c.x.toFixed(1),+c.z.toFixed(1),c.g?'gardien':'',s.S.feinte|0,s.S.battu|0,!!s.porte]}"""); print(r); await ph()
                if not r[-1]: break
        if N==2 and r[0]=='aim':
            await ev("()=>{const s=TG.G.sim,P=TG.geste(s,{pts:[],goal:{x:s.b.x>0?1.6:-1.6,y:.4},pw:.4});if(P){s.strike(P);TG.G.pend={P}}}")
            for k in range(8): print(await ev("()=>{for(let i=0;i<9;i++)TG.api.tick(1/60);return [TG.G.sim.phase,TG.G.sim.why||'']}")); await ph()
        print([x[:200] for x in l if x.startswith('ERR')]); W=Image.new('RGB',(7*264,-(-len(I)//7)*524)); [W.paste(i,(j%7*264,j//7*524)) for j,i in enumerate(I)]; W.save(f'gardiens_{N}.png'); await b.close()
asyncio.run(main())
