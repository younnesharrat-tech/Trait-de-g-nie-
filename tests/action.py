# Filme une action de match entière, passe et tir tracés au doigt, une image tous les 1/12 s. Planche action_N.png
# python3 action.py [largeur hauteur] [actions 0-3…]. À regarder après tout changement de caméra ou de mouvement.
import asyncio,io
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
A=[('Attaque placée',60),('Débordement',60),('Contre-attaque',120),('Longue action',40)]
JS="""([kind,sd])=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv');let L;for(let s=sd;s<900;s++){L=TG.action(.4,s*31,{v:3,kinds:1,hero:1,pk:TG.perks(A.save.car.at)});if(L.label===kind)break}go(L);
 const PT=(t,p)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:3,clientX:p.x,clientY:p.y,bubbles:true}));let q=null,wait=100,tour=0,end=0;
 window.tic=n=>{for(let i=0;i<n;i++){const s=G.sim;if(!s)return 'fin';if(s.phase==='aim'&&!G.pend){if(q){if(i%2===0){const z=A.toScreen(...q.shift());PT('pointermove',z);if(!q.length){PT('pointerup',z);q=null;wait=24;tour++}}}
   else if(--wait<0){let best=null,bv=-1e9;for(const o of TG.options(s)){const c=s.clone();c.kick(o.path);const e=TG.runOut(c),v=e==='goal'?(s.b.z<17||tour>1?90:20):e==='aim'?45-c.b.z*.5-tour*10:-50+(o.path.shot?10:0);if(v>bv){bv=v;best=o}}
     const P=best.path;q=[];for(let i=1;i<=12;i++){const k=Math.min(TG.N-1,Math.round(i/12*(TG.N-1)));q.push([P.X[k],P.shot&&i===12?P.ey:.15,P.Z[k]])}PT('pointerdown',A.toScreen(s.b.x,s.b.y,s.b.z));if(G.draw)G.draw.fs=.5}}
  G.over=false;A.tick(1/60)}if(['goal','fail'].includes(G.sim.phase))end++;A.render();return [G.sim.phase,G.draw?'trait':'',end]}}"""
async def film(p,w,h,n):
    b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1}}); await pg.evaluate(GO); await pg.evaluate(JS,list(A[n])); await pg.evaluate("()=>tic(70)"); F=[];last=''
    for i in range(400):
        r=await pg.evaluate("()=>tic(5)")
        if r=='fin' or r[2]>(40 if r[0]=='goal' else 16): break
        if r[0]=='aim' and not r[1] and last=='aim' and i%3: continue # l'attente est résumée
        last=r[0] if not r[1] else 'trait'
        if (last=='trait' or r[2]>14) and i%2: continue
        im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); F.append(im)
    H=200 if w>h else 300; W=int(w*H/h); c=2000//(W+4); F=F[:c*(10 if w>h else 5)]; o=Image.new('RGB',(c*(W+4),-(-len(F)//c)*(H+4)))
    for i,f in enumerate(F): o.paste(f.resize((W,H)),(i%c*(W+4),i//c*(H+4)))
    o.save(f"action{'_l' if w>h else ''}_{n}.png"); print(A[n][0],len(F),'images',[x[:300] for x in logs if x.startswith('ERR')]); await b.close()
async def main():
    a=[int(x) for x in sys.argv[1:]]; w,h=(a[0],a[1]) if len(a)>1 else (360,740); N=a[2:] or [0,1,2,3]
    async with async_playwright() as p: await asyncio.gather(*[film(p,w,h,n) for n in N])
if __name__=="__main__": asyncio.run(main())
