# Tracer la suite pendant que la passe arrive : le doigt part du point d'arrivée, le receveur joue sans contrôle (passe, remise ou reprise). Captures k_*.png
# python3 une_touche.py [largeur hauteur] [situations…] [graine=5]
import asyncio
from shot import *
from suivi import GO
T_="(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/60);TG.api.render()}"
PASSER="""([k,sd,fo])=>{const A=TG.api,G=TG.G;go(TG.action(fo,sd*31,{v:3,kind:k,hero:1,pk:{tir:1,eff:1,effv:3,vis:1.1,vit:1,enc:1}}));let n=0;while(G.sim.phase!=='aim'&&n++<200)A.tick(1/60);for(n=0;n<70;n++)A.tick(1/60);const s=G.sim;if(s.phase!=='aim')return 'pas de visée';
 let P=null,bv=-1e9;for(const o of TG.options(s)){if(o.path.shot||o.path.len<9)continue;const j=new TG.Prevu(s,o.path);j.pas(1e3);const v=j.r!=='ok'?-50:20-Math.hypot(o.path.ex,o.path.ez-12);if(v>bv){bv=v;P=o.path}}if(!P)return 'pas de passe';s.strike(P);G.pend={P};G.acted=true;n=0;while(s.phase==='aim'&&n++<120)A.tick(1/60);return s.phase==='fly'?'ok':s.phase}"""
VOL="""([tir])=>{const A=TG.api,G=TG.G,s=G.sim,cv=document.getElementById('cv');let n=0;while(s.phase==='fly'&&s.ft<.22&&n++<90)A.tick(1/60);const F=s.futur();if(!F)return 'pas de receveur '+s.phase;
 let P=null,bv=-1e9;for(const o of TG.options(F)){if(!!o.path.shot!==!!tir)continue;const j=new TG.Prevu(s,o.path);j.pas(1e3);const v=j.r!=='ok'?-50:(o.path.shot?30-Math.abs(o.path.ex):j.note(F));if(v>bv){bv=v;P=o.path}}if(!P)return 'pas de suite';
 A.render();const X=[A.toScreen(F.b.x,F.b.y,F.b.z)];for(let i=3;i<P.X.length;i+=3)X.push(A.toScreen(P.X[i],P.shot?P.Y[i]:.15,P.Z[i]));const e=(t,q)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:q.x,clientY:q.y,bubbles:true}));
 e('pointerdown',X[0]);if(!G.draw)return 'tracé refusé';for(const q of X.slice(1)){e('pointermove',q);A.tick(1/60)}window.__fin=X[X.length-1];A.render();return [s.phase,document.getElementById('geste').textContent,G.pv&&G.pv.r]}"""
LACHE="""()=>{const A=TG.api,G=TG.G,s=G.sim;document.getElementById('cv').dispatchEvent(new PointerEvent('pointerup',{pointerId:6,clientX:__fin.x,clientY:__fin.y,bubbles:true}));window.__cash=s.S.cash|0;return [!!s.cash,s.cash&&!!s.cash.K]}"""
async def main():
    a=sys.argv[1:]; g=[int(x[7:]) for x in a if x.startswith('graine=')]; a=[x for x in a if '=' not in x]; w,h=(int(a[0]),int(a[1])) if len(a)>1 and a[0].isdigit() else (360,740); K=[x for x in a if not x.isdigit()] or ['tir','place','deuxun','vite']
    async with async_playwright() as p:
        b,pg,logs=await boot(p,w,h,storage={'seen':{'cash':0}}); ev=pg.evaluate; await ev(GO); tag='k_' if w<h else 'kp_'; bon=0
        for i,k in enumerate(K):
            for tir in (0,1):
                r=await ev(PASSER,[k,(g or [5])[0]+i*7,.3])
                if r!='ok': print(k,'tir' if tir else 'passe',r); continue
                v=await ev(VOL,[tir]); await pg.wait_for_timeout(150); n=f'{tag}{k}_{"tir" if tir else "passe"}'; await pg.screenshot(path=n+'1.png')
                if isinstance(v,str): print(k,'tir' if tir else 'passe',v); continue
                l=await ev(LACHE)
                for q in range(2,8): await ev(T_,14); await pg.wait_for_timeout(60); await pg.screenshot(path=f'{n}{q}.png')
                f=await ev("()=>{const s=TG.G.sim;return [s.phase,s.why,s.S.cash|0,[...document.querySelectorAll('.call')].map(d=>d.textContent).join(',')]}"); print(k,'tir' if tir else 'passe',v,'ordre',l,'→',f); bon+=f[2]>0
        print('joués en une touche',bon); print([x[:300] for x in logs if x.startswith('ERR')]); await b.close()
if __name__=="__main__": asyncio.run(main())
