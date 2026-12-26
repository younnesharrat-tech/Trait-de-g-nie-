# Aux abords de la surface, la caméra est-elle toujours juste derrière le joueur, quel que soit le jeu ? Chaque situation de match puis les 25 niveaux, au moment de tracer.
# python3 derriere.py [largeur hauteur] [vue=0] [graine=11] -> derriere.png (situations), derriere_niveaux.png. f : 1 = juste derrière. Échoue si f < .9 à moins de 4 m de la surface.
import asyncio,base64,io,sys
from shot import *
from suivi import GO
from PIL import Image,ImageDraw
JS="""([k,sd,vue])=>{const A=TG.api,G=TG.G;A.save.vue=vue;if(typeof k==='string')go(TG.action(.3,sd,{v:3,kind:k,hero:1}));else{G.match=null;G.mode='career';G.lv=k;A.show('hud');A.begin(TG.LEVELS[k])}let n=0;while(G.sim.phase!=='aim'&&n++<300)A.tick(1/60);if(G.sim.phase!=='aim')return null;for(n=0;n<120&&G.sim.phase==='aim';n++)A.tick(1/60);A.render();const s=G.sim,b=s.b,c=s.P[s.c],h=A.toScreen(c.x,0,c.z).y-A.toScreen(c.x,1.85,c.z).y,q=A.toScreen(b.x,0,b.z),V=s.P.filter(p=>!p.team&&!p.g&&p.i!==s.c&&!p.bg&&Math.hypot(p.x-b.x,p.z-b.z)<26),v=V.filter(p=>{const q=A.toScreen(p.x,1,p.z);return q.x>8&&q.x<innerWidth-8&&q.y>60&&q.y<innerHeight-20}).length;
 return {im:document.getElementById('cv').toDataURL('image/jpeg',.85),x:b.x,z:b.z,f:G.cam.f||0,h,q:Math.hypot(Math.max(0,Math.abs(b.x)-16.5),Math.max(0,b.z-16.5)),n:s.L.n||s.L.label,v:v+'/'+V.length,by:q.y/innerHeight,m:s.mort()||s.main(),ph:s.phase}}"""
async def main():
    a=[x for x in sys.argv[1:] if '=' not in x]; o=dict(x.split('=') for x in sys.argv[1:] if '=' in x); w,h=(int(a[0]),int(a[1])) if len(a)>1 else (390,780); sd=int(o.get('graine',11)); vue=int(o.get('vue',0))
    async with async_playwright() as p:
        KK=[]; R={}
        async def lot(j):
            b,pg,l=await boot(p,w,h,storage={'seen':{'av':1,'tuto':1,'dri':9}}); await pg.evaluate(GO); K=await pg.evaluate("()=>[...Object.keys(TG.SIT),...TG.LEVELS.map((x,i)=>i)]"); KK[:]=K
            for i in range(j,len(K),4): R[i]=await pg.evaluate(JS,[K[i],sd+i*7,vue])
            e=[x[:300] for x in l if x.startswith('ERR')]; await b.close(); return e
        E=await asyncio.gather(*[lot(j) for j in range(4)]); print([e for e in E if e])
    mal=[]
    for L,f in (([i for i,k in enumerate(KK) if isinstance(k,str)],'derriere.png'),([i for i,k in enumerate(KK) if not isinstance(k,str)],'derriere_niveaux.png')):
        n=9; tw=210; th=tw*h//w; S=Image.new('RGB',(n*(tw+3),-(-len(L)//n)*(th+3))); d=ImageDraw.Draw(S)
        for j,i in enumerate(L):
            r=R[i]; k=KK[i]
            if not r: continue
            im=Image.open(io.BytesIO(base64.b64decode(r['im'].split(',')[1]))).convert('RGB').resize((tw,th)); X,Y=j%n*(tw+3),j//n*(th+3); S.paste(im,(X,Y)); t=f"{k if isinstance(k,str) else k+1} f{r['f']:.2f} {r['x']:.0f},{r['z']:.0f}"; d.rectangle((X,Y,X+tw,Y+13),fill=(0,0,0)); d.text((X+3,Y+1),t,fill=(255,255,255))
            ok=r['q']>4 and not r['m'] or r['f']>=.9 or r['ph']!='aim'; mal+=[] if ok else [k]
            print('ok ' if ok else 'NON',str(k if isinstance(k,str) else k+1).ljust(9),f"ballon {r['x']:5.1f} {r['z']:5.1f} à {r['q']:4.1f} m de la surface, derrière {r['f']:.2f}, joueur {r['h']:3.0f} px, ballon à {r['by']*100:.0f} % de la hauteur, coéquipiers visibles {r['v']}")
        S.save(f)
    print('pas derrière :',mal); assert not mal or o.get('voir')
asyncio.run(main())
