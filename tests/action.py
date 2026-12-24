# Filme une action entière de chaque situation, passe et tir tracés au doigt, une image tous les 1/12 s. Planche action_<situation>.png
# python3 action.py [largeur hauteur] [situations : place bas corner relance…]  [force=.4] [graine=60]. À regarder après tout changement de caméra ou de mouvement.
import asyncio,io
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
JS="""([kind,sd,fo])=>{const A=TG.api,G=TG.G,cv=document.getElementById('cv');const L=TG.action(fo,sd*31,{v:3,kind,hero:1,pk:TG.perks(A.save.car.at)});go(L);window.__L=L;
 const PT=(t,p)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:3,clientX:p.x,clientY:p.y,bubbles:true}));let q=null,wait=100,tour=0,end=0;
 window.tic=n=>{for(let i=0;i<n;i++){const s=G.sim;if(!s)return 'fin';if(s.phase==='aim'&&!G.pend){if(q){if(i%2===0){const z=A.toScreen(...q.shift());PT('pointermove',z);if(!q.length){PT('pointerup',z);q=null;wait=24;tour++}}}
   else if(--wait<0){let best=null,bv=-1e9;for(const o of TG.options(s)){const c=s.clone();c.kick(o.path);const e=TG.runOut(c),v=e==='goal'?(s.b.z<17||tour>1?90:20):e==='aim'?45-c.b.z*.5-tour*10:-50+(o.path.shot?10:0);if(v>bv){bv=v;best=o}}
     const P=best.path;q=[];for(let i=1;i<=12;i++){const k=Math.min(TG.N-1,Math.round(i/12*(TG.N-1)));q.push([P.X[k],P.shot&&i===12?P.ey:.15,P.Z[k]])}PT('pointerdown',A.toScreen(s.b.x,s.b.y,s.b.z));if(G.draw)G.draw.fs=.5}}
  G.over=false;A.tick(1/60)}if(['goal','fail'].includes(G.sim.phase))end++;A.render();return [G.sim.phase,G.draw?'trait':'',end]}}"""
async def film(p,w,h,k,fo,sd):
    b,pg,logs=await boot(p,w,h,storage={'seen':{'av':1}}); await pg.evaluate(GO); await pg.evaluate(JS,[k,sd,fo]); await pg.evaluate("()=>tic(50)"); F=[];last='';att=0
    for i in range(400):
        r=await pg.evaluate("()=>tic(5)")
        if r=='fin' or r[2]>(40 if r[0]=='goal' else 16): break
        if r[0]=='aim' and not r[1] and last=='aim' and i%3: continue # l'attente est résumée
        last=r[0] if not r[1] else 'trait'
        if (last=='trait' or r[2]>14) and i%2: continue
        F.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
        if len(F)>=(80 if w<h else 60): break
    H=200 if w>h else 300; W=int(w*H/h); c=2000//(W+4); o=Image.new('RGB',(c*(W+4),-(-len(F)//c)*(H+4)))
    for i,f in enumerate(F): o.paste(f.resize((W,H)),(i%c*(W+4),i//c*(H+4)))
    o.save(f"action{'_l' if w>h else ''}_{k}.png"); print(k,await pg.evaluate("()=>[__L.label,__L.txt,TG.G.sim&&TG.G.sim.phase,TG.G.sim&&TG.G.sim.why]"),len(F),'images',[x[:300] for x in logs if x.startswith('ERR')]); await b.close()
async def main():
    a=sys.argv[1:]; w,h=(int(a.pop(0)),int(a.pop(0))) if a and a[0].isdigit() else (360,740); O=dict(x.split('=') for x in a if '=' in x); N=[x for x in a if '=' not in x] or 'place bas corner centre dos vol second duel'.split()
    async with async_playwright() as p: await asyncio.gather(*[film(p,w,h,n,float(O.get('force',.4)),int(O.get('graine',60))) for n in N])
if __name__=="__main__": asyncio.run(main())
