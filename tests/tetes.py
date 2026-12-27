# Les têtes sur centre, filmées et jouées au doigt : le ralenti, la vue, le tracé, l'impact, la suite. Captures tete_*.png
# python3 tetes.py [largeur hauteur] [corner cfx centre aile] [graine=5] [force=.3]
import asyncio
from PIL import Image
from shot import *
from suivi import GO
CENTRE="""([k,sd,fo])=>{const A=TG.api,G=TG.G;go(TG.action(fo,sd*31,{v:3,kind:k,hero:1,pk:{tir:1,eff:1,effv:3,vis:1.1,vit:1,enc:1}}));let n=0;const s=G.sim;if(k==='centre'){if(!s.path||!s.path.te)return 'pas une tête'}
 else{while(s.phase!=='aim'&&n++<200)A.tick(1/60);for(n=0;n<70;n++)A.tick(1/60);if(s.phase!=='aim')return 'pas prêt';let P=null,bv=-1e9;for(const o of TG.options(s)){if(o.path.shot||!o.path.te)continue;const j=new TG.Prevu(s,o.path);j.pas(1e3);const v=(j.r!=='ok'?-50:20)-Math.hypot(o.path.ex,o.path.ez);if(v>bv){bv=v;P=o.path}}if(!P)return 'pas de centre';s.strike(P);G.pend={P};G.acted=true}
 n=0;while(!TG.tt.on&&n++<400&&s.phase!=='fail'&&!(s.phase==='aim'&&!s.prep))A.tick(1/60);if(!TG.tt.on)return 'pas de ralenti : '+s.phase+' '+s.why;for(n=0;n<45;n++)A.tick(1/60);A.render();
 const F=s.futur(),q=A.toScreen(F.b.x,F.b.y,F.b.z),V=(x,y,z)=>{const e=A.toScreen(x,y,z);return e.v&&e.x>=0&&e.x<=innerWidth&&e.y>=0&&e.y<=innerHeight},r=s.P[s.recv];return {q:+TG.tt.q.toFixed(2),ballon:V(s.b.x,s.b.y,s.b.z),joueur:V(r.x,0,r.z)&&V(r.x,2,r.z),cage:V(-3.9,0,0)&&V(3.9,0,0)&&V(-3.9,2.6,0)&&V(3.9,2.6,0),largeur:Math.round(A.toScreen(3.9,1,0).x-A.toScreen(-3.9,1,0).x),d:+Math.hypot(F.b.x,F.b.z).toFixed(1),mot:[...document.querySelectorAll('.call')].map(d=>d.textContent).join(','),bas:document.getElementById('cons').textContent}}"""
DOIGT="""()=>{const A=TG.api,G=TG.G,s=G.sim,cv=document.getElementById('cv'),F=s.futur(),kx=F.P[F.k].x,e=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:6,clientX:x,clientY:y,bubbles:true}));let B=null;
 for(const [x,y] of [[kx>0?-3:3,.8],[kx>0?-3:3,1.9],[kx>0?3:-3,.8],[kx>0?3:-3,1.9]]){const P=TG.geste(F,{pts:[],goal:{x,y},pw:.5,volley:true});if(!P)continue;const j=new TG.Prevu(s,P);j.pas(1e3);B=B||[x,y];if(j.r!=='coupe'){B=[x,y];break}}
 const a=A.toScreen(F.b.x,F.b.y,F.b.z),b=A.toScreen(B[0],B[1],0);e('pointerdown',a.x,a.y+20);if(!G.draw)return 'tracé refusé';for(let i=1;i<=16;i++){e('pointermove',a.x+(b.x-a.x)*i/16,a.y+20+(b.y-a.y-20)*i/16);A.tick(1/60)}window.__f=b;A.render();return [document.getElementById('geste').textContent,G.draw&&G.draw.path&&G.draw.path.shot,TG.G.pv&&TG.G.pv.r]}"""
T_="(n)=>{for(let i=0;i<n;i++)TG.api.tick(1/60);TG.api.render()}"
async def main():
    a=sys.argv[1:]; o=dict(x.split('=') for x in a if '=' in x); a=[x for x in a if '=' not in x]; w,h=(int(a[0]),int(a[1])) if len(a)>1 and a[0].isdigit() else (360,740); K=[x for x in a if not x.isdigit()] or ['corner','cfx','centre','aile']; g=int(o.get('graine',5))
    async with async_playwright() as p:
        b,pg,logs=await boot(p,w,h,storage={'seen':{'cash':9,'dri':9,'cam':9}}); ev=pg.evaluate; await ev(GO); L=[]
        for k in K:
            r='rien'; i=0
            while isinstance(r,str) and i<12: r=await ev(CENTRE,[k,g+i*7,float(o.get('force',.3))]); i+=1
            print(k,'graine',g+(i-1)*7,r)
            if isinstance(r,str): continue
            V=[]
            async def cap(n):
                await pg.wait_for_timeout(60); f=f'tete_{k}_{n}.png'; await pg.screenshot(path=f); V.append(Image.open(f).convert('RGB'))
            await cap(0); print('   doigt',await ev(DOIGT)); await cap(1); print('   lâché',await ev("()=>{const s=TG.G.sim;document.getElementById('cv').dispatchEvent(new PointerEvent('pointerup',{pointerId:6,clientX:__f.x,clientY:__f.y,bubbles:true}));return [!!s.cash,s.cash&&s.cash.K&&s.cash.K.st]}"))
            for n,t in enumerate((12,8,8,10,26,50)): await ev(T_,t); await cap(2+n)
            print('   →',await ev("()=>{const s=TG.G.sim;return [s.phase,s.why,s.S.tete,[...document.querySelectorAll('.call')].map(d=>d.textContent).join(',')]}")); L.append(V)
        if L:
            m=Image.new('RGB',(180*8,int(180*h/w)*len(L)));
            for y,V in enumerate(L):
                for x,im in enumerate(V): m.paste(im.resize((180,int(180*h/w))),(x*180,y*int(180*h/w)))
            m.save('tetes.png')
        print([x[:300] for x in logs if x.startswith('ERR')]); await b.close()
if __name__=="__main__": asyncio.run(main())
